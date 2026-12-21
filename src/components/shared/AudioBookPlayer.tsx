import { useCallback, useEffect, useRef, useState } from "react";
import HTML5Player from "@/components/audio/HTML5Player";
import { Skeleton } from '@/components/ui/skeleton';
import { Book, AudioBook } from "@/types";
import type { AudioPlayerState } from "@/components/audio/types";
import { isAudioAvailable } from "@/lib/book-visibility";
import { useAuth } from '@/context/auth-context';
import { useBookmarks } from '@/hooks/use-bookmarks';
import { SITE_CONFIG } from '@/config/site-config';
import { useBookAccess } from '@/context/book-access-context';
import { useAudioAnalytics } from '@/hooks/use-vercel-book-tracking';

export interface AudioBookPlayerProps {
    book: Book | null;
    autoPlay?: boolean;
    isActive?: boolean;
    playerKey?: string; // Optional: for React keying if needed
    variant?: 'general' | 'kids';
    /** Replaces the default container styling of the `general` variant. */
    className?: string;
}

interface ResumeTarget {
    key: string;
    initialTrackIndex: number;
    initialTime: number;
}

const AudioBookPlayer = ({ book, autoPlay = false, isActive = true, variant = 'general', className }: AudioBookPlayerProps) => {
    const [audiobook, setAudiobook] = useState<AudioBook | null>(null);
    const [audiobookBookId, setAudiobookBookId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [isSavingAudioBookmark, setIsSavingAudioBookmark] = useState(false);
    const [resumeTarget, setResumeTarget] = useState<ResumeTarget | null>(null);
    const { state: authState } = useAuth();
    const { requireAuthenticationForBookAccess } = useBookAccess();
    const allowAnonymousBookmarks = !requireAuthenticationForBookAccess;
    const {
        bookmarks,
        initialized: bookmarksInitialized,
        error: bookmarksError,
        canWrite: bookmarksCanWrite,
        saveBookmark,
        deleteBookmark,
    } = useBookmarks(book?.id, {
        authenticated: Boolean(authState.user?.id),
        allowAnonymous: allowAnonymousBookmarks,
        audioMediaId: audiobook?.media_id ?? null,
    });
    const pendingAudioSaveRef = useRef<number | null>(null);
    const lastAutoSavedSecondRef = useRef<{ key: string; second: number | null } | null>(null);
    const latestMainAudioSecondRef = useRef<{ key: string; second: number } | null>(null);
    const audioAutoSaveSuspendedRef = useRef(false);
    const bookmarkWriteStateRef = useRef({
        canWrite: false,
        playerKey: null as string | null,
        saveBookmark,
        autoSaveSuspended: false,
    });

    useEffect(() => {
        if (!book || !isAudioAvailable(book)) {
            setAudiobook(null);
            setAudiobookBookId(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        setLoading(true);
        setAudiobook(null);
        setAudiobookBookId(null);
        fetch(`/api/audiobooks/${book.id}`, { signal: controller.signal })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                setAudiobook(data && data.media_id ? data : null);
                setAudiobookBookId(book.id);
                setLoading(false);
            })
            .catch((error) => {
                // Ignore abort errors (component unmounted)
                if (error.name === 'AbortError') return;
                setAudiobook(null);
                setAudiobookBookId(book.id);
                setLoading(false);
            });

        // Cleanup function
        return () => {
            controller.abort();
        };
    }, [book]);

    const activeAudiobook = book && audiobookBookId === book.id ? audiobook : null;
    const playerKey = book && activeAudiobook?.media_id
        ? `${book.id}:${activeAudiobook.media_id}`
        : null;

    useEffect(() => {
        if (pendingAudioSaveRef.current !== null) {
            window.clearTimeout(pendingAudioSaveRef.current);
            pendingAudioSaveRef.current = null;
        }

        latestMainAudioSecondRef.current = null;
        lastAutoSavedSecondRef.current = null;
        audioAutoSaveSuspendedRef.current = false;
    }, [playerKey]);

    useEffect(() => {
        if (!bookmarksInitialized || !playerKey) return;
        lastAutoSavedSecondRef.current = {
            key: playerKey,
            second: bookmarks.audio?.audioTimeSeconds ?? null,
        };
    }, [bookmarks.audio?.audioTimeSeconds, bookmarksInitialized, playerKey]);

    useEffect(() => {
        return () => {
            if (pendingAudioSaveRef.current !== null) {
                window.clearTimeout(pendingAudioSaveRef.current);
            }

            const latest = latestMainAudioSecondRef.current;
            const {
                autoSaveSuspended,
                canWrite,
                playerKey: latestPlayerKey,
                saveBookmark: saveLatestBookmark,
            } = bookmarkWriteStateRef.current;
            if (autoSaveSuspended || !canWrite || !latest || latest.key !== latestPlayerKey) return;

            void saveLatestBookmark({ kind: 'audio', audioTimeSeconds: latest.second });
        };
    }, []);

    useEffect(() => {
        bookmarkWriteStateRef.current = {
            canWrite: bookmarksCanWrite,
            playerKey,
            saveBookmark,
            autoSaveSuspended: audioAutoSaveSuspendedRef.current,
        };
    }, [bookmarksCanWrite, playerKey, saveBookmark]);

    const saveLatestAudioBookmark = useCallback(() => {
        const latest = latestMainAudioSecondRef.current;
        if (
            audioAutoSaveSuspendedRef.current ||
            !bookmarksCanWrite ||
            !latest ||
            latest.key !== playerKey
        ) return;

        void saveBookmark({ kind: 'audio', audioTimeSeconds: latest.second })
            .then((bookmark) => {
                if (bookmark) {
                    lastAutoSavedSecondRef.current = {
                        key: latest.key,
                        second: latest.second,
                    };
                }
            })
            .catch((error) => {
                console.error('Failed to save audio bookmark on close:', error);
            });
    }, [bookmarksCanWrite, playerKey, saveBookmark]);

    useEffect(() => {
        if (isActive) return;

        if (pendingAudioSaveRef.current !== null) {
            window.clearTimeout(pendingAudioSaveRef.current);
            pendingAudioSaveRef.current = null;
        }

        saveLatestAudioBookmark();
    }, [isActive, saveLatestAudioBookmark]);

    const shouldIncludeDefaultIntroTrack = false;
    const defaultIntroTitle = 'Nota per la beneficenza';
    const introAudioId = activeAudiobook?.intro_audio_id?.trim() ?? '';
    const introAudioTitle = activeAudiobook?.intro_audio_title?.trim() || defaultIntroTitle;

    const introTrack = introAudioId
        ? {
            title: introAudioTitle,
            url: `${SITE_CONFIG.DEFAULT_CDN}/${introAudioId}`,
            kind: 'intro' as const
        }
        : shouldIncludeDefaultIntroTrack
            ? {
                title: defaultIntroTitle,
                url: `${SITE_CONFIG.DEFAULT_CDN}/Nota per la beneficenza.mp3`,
                kind: 'intro' as const
            }
            : null;

    const tracks = book && activeAudiobook?.media_id
        ? [
            ...(introTrack ? [introTrack] : []),
            {
                title: book.title || '',
                url: `${SITE_CONFIG.DEFAULT_CDN}/${activeAudiobook.media_id}`,
                kind: 'main' as const
            },
        ]
        : [];

    const audioBookmark = bookmarks.audio;
    const canResumeAudio = Boolean(
        bookmarksInitialized &&
        !bookmarksError &&
        audioBookmark?.audioTimeSeconds !== null &&
        audioBookmark?.audioTimeSeconds !== undefined &&
        activeAudiobook?.media_id &&
        (!audioBookmark.audioMediaId || audioBookmark.audioMediaId === activeAudiobook.media_id)
    );

    useEffect(() => {
        if (!playerKey) {
            setResumeTarget(null);
            return;
        }

        if (!bookmarksInitialized) return;

        setResumeTarget((currentTarget) => {
            if (currentTarget?.key === playerKey) {
                if (!canResumeAudio || currentTarget.initialTime > 0) return currentTarget;

                return {
                    key: playerKey,
                    initialTrackIndex: introTrack ? 1 : 0,
                    initialTime: Math.max(0, audioBookmark?.audioTimeSeconds ?? 0),
                };
            }

            return {
                key: playerKey,
                initialTrackIndex: canResumeAudio && introTrack ? 1 : 0,
                initialTime: canResumeAudio ? Math.max(0, audioBookmark?.audioTimeSeconds ?? 0) : 0,
            };
        });
    }, [audioBookmark?.audioTimeSeconds, bookmarksInitialized, canResumeAudio, introTrack, playerKey]);

    const activeResumeTarget = resumeTarget?.key === playerKey ? resumeTarget : null;

    const saveAudioBookmark = useCallback(async (audioTimeSeconds: number) => {
        if (!bookmarksCanWrite) return;

        setIsSavingAudioBookmark(true);
        try {
            await saveBookmark({
                kind: 'audio',
                audioTimeSeconds: Math.max(0, Math.floor(audioTimeSeconds)),
            });
        } catch (error) {
            console.error('Failed to save audio bookmark:', error);
        } finally {
            setIsSavingAudioBookmark(false);
        }
    }, [bookmarksCanWrite, saveBookmark]);

    const handleAudioProgress = useCallback((state: AudioPlayerState) => {
        if (state.resumeStatus === 'pending') return;

        if (state.track.kind === 'main') {
            const latestSecond = Math.floor(state.currentTime);
            if (playerKey && Number.isFinite(latestSecond) && latestSecond >= 1) {
                latestMainAudioSecondRef.current = {
                    key: playerKey,
                    second: latestSecond,
                };
            }
        }

        if (
            audioAutoSaveSuspendedRef.current ||
            !isActive ||
            !bookmarksCanWrite ||
            bookmarksError ||
            state.track.kind !== 'main'
        ) return;
        if (!state.isPlaying) {
            if (pendingAudioSaveRef.current !== null) {
                window.clearTimeout(pendingAudioSaveRef.current);
                pendingAudioSaveRef.current = null;
            }
            return;
        }

        const nextSecond = Math.floor(state.currentTime);
        if (!Number.isFinite(nextSecond) || nextSecond < 1) return;

        const lastSavedSecond = lastAutoSavedSecondRef.current?.key === playerKey
            ? lastAutoSavedSecondRef.current.second
            : null;
        if (lastSavedSecond !== null && Math.abs(nextSecond - lastSavedSecond) < 10) return;

        if (pendingAudioSaveRef.current !== null) {
            window.clearTimeout(pendingAudioSaveRef.current);
        }

        const progressPlayerKey = playerKey;
        pendingAudioSaveRef.current = window.setTimeout(() => {
            saveBookmark({ kind: 'audio', audioTimeSeconds: nextSecond })
                .then(() => {
                    if (progressPlayerKey) {
                        lastAutoSavedSecondRef.current = {
                            key: progressPlayerKey,
                            second: nextSecond,
                        };
                    }
                })
                .catch((error) => {
                    console.error('Failed to auto-save audio bookmark:', error);
                })
                .finally(() => {
                    pendingAudioSaveRef.current = null;
                });
        }, 500);
    }, [bookmarksCanWrite, bookmarksError, isActive, playerKey, saveBookmark]);

    const isAudioBookmarkActive = useCallback((state: AudioPlayerState) => {
        if (state.track.kind !== 'main' || audioBookmark?.audioTimeSeconds === null || audioBookmark?.audioTimeSeconds === undefined) {
            return false;
        }

        return Math.abs(Math.floor(state.currentTime) - audioBookmark.audioTimeSeconds) <= 1;
    }, [audioBookmark]);

    const handleManualAudioBookmark = useCallback(async (state: AudioPlayerState) => {
        if (state.resumeStatus === 'pending') return;
        if (state.track.kind !== 'main') return;

        if (isAudioBookmarkActive(state)) {
            if (pendingAudioSaveRef.current !== null) {
                window.clearTimeout(pendingAudioSaveRef.current);
                pendingAudioSaveRef.current = null;
            }

            audioAutoSaveSuspendedRef.current = true;
            bookmarkWriteStateRef.current.autoSaveSuspended = true;
            latestMainAudioSecondRef.current = null;
            await deleteBookmark('audio');
            return;
        }

        audioAutoSaveSuspendedRef.current = false;
        bookmarkWriteStateRef.current.autoSaveSuspended = false;
        await saveAudioBookmark(state.currentTime);
    }, [deleteBookmark, isAudioBookmarkActive, saveAudioBookmark]);

    const trackingBookId = book?.id ?? null;
    const trackingMediaId = activeAudiobook?.media_id ?? null;
    const analytics = useAudioAnalytics(trackingBookId || undefined, trackingMediaId || undefined, 'library');

    const handleFirstPlay = useCallback(() => {
        if (!trackingBookId || !trackingMediaId) return;

        void fetch('/api/statistics/audio-play', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                bookId: trackingBookId,
                mediaId: trackingMediaId,
            }),
        }).then(async (response) => {
            if (response.ok) return;

            const responseBody = await response.text().catch(() => '');
            console.error('Failed to track audio play:', response.status, responseBody);
        }).catch((error) => {
            console.error('Failed to track audio play:', error);
        });
    }, [trackingBookId, trackingMediaId]);

    if (!book || !isAudioAvailable(book)) return null;

    if (loading || authState.isLoading || !bookmarksInitialized) {
        return (
            <div className={className ? 'w-full' : 'w-full text-center p-0 rounded-md mt-2 mb-0'}>
                <Skeleton className="w-full rounded-md" style={{ minHeight: 120 }} />
            </div>
        );
    }
    if (!activeAudiobook || !activeAudiobook.media_id || !playerKey || !activeResumeTarget) return null;

    return (
        <div className={variant === 'kids' ? 'w-full' : className ?? 'w-full text-center py-3 px-5 rounded-md mt-2 mb-0 mx-auto bg-muted/40'}>
            <HTML5Player
                key={activeResumeTarget.key}
                tracks={tracks}
                autoPlay={autoPlay}
                initialTrackIndex={activeResumeTarget.initialTrackIndex}
                initialTime={activeResumeTarget.initialTime}
                onProgress={handleAudioProgress}
                onFirstPlay={(state) => { analytics.start(state.track.kind); handleFirstPlay(); }}
                onPlaybackCoverage={(state, seconds) => analytics.coverage(state.track.kind, seconds, state.duration)}
                onBookmark={bookmarksCanWrite && isActive ? handleManualAudioBookmark : undefined}
                isBookmarkActive={isAudioBookmarkActive}
                isBookmarkSaving={isSavingAudioBookmark}
                showBookmarkControl={Boolean(authState.user?.id || allowAnonymousBookmarks)}
                isBookmarkDisabled={!bookmarksCanWrite || !isActive}
                variant={variant}
            />
        </div>
    );
};

export default AudioBookPlayer;
