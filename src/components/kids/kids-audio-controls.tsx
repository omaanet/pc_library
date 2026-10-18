'use client';

import { Bookmark, BookmarkCheck, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { formatTime } from '@/components/audio/utils/formatTime';

interface KidsAudioControlsProps {
    title: string;
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    trackIndex: number;
    trackCount: number;
    volume: number;
    muted: boolean;
    onPlayPause: () => void;
    onPrev: () => void;
    onNext: () => void;
    onSeek: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onVolumeChange: (value: number) => void;
    onToggleMute: () => void;
    bookmark?: { active: boolean; disabled: boolean; onToggle: () => void };
}

/** Child-friendly audio controls: one big play button, a path-like progress bar, few extras. */
export function KidsAudioControls({
    title, isPlaying, currentTime, duration, trackIndex, trackCount, volume, muted,
    onPlayPause, onPrev, onNext, onSeek, onVolumeChange, onToggleMute, bookmark,
}: KidsAudioControlsProps) {
    const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
    const silent = muted || volume === 0;

    return (
        <div className="kids-audio" role="group" aria-label="Ascolta il racconto">
            <p className="kids-audio-title">{title}</p>
            <div className="kids-audio-path">
                <input
                    type="range"
                    className="kids-audio-seek"
                    min={0}
                    max={duration || 0}
                    step={0.01}
                    value={currentTime}
                    onChange={onSeek}
                    aria-label="Posizione nell'ascolto"
                    style={{ ['--kids-progress' as string]: `${progress}%` }}
                />
                <div className="kids-audio-times" aria-hidden="true">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                </div>
            </div>
            <div className="kids-audio-buttons">
                <button type="button" className="kids-audio-small" onClick={onPrev} disabled={trackCount <= 1 || trackIndex <= 0} aria-label="Traccia precedente">
                    <SkipBack aria-hidden="true" />
                </button>
                <button type="button" className="kids-audio-play" onClick={onPlayPause} aria-label={isPlaying ? 'Pausa' : 'Ascolta'}>
                    {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                </button>
                <button type="button" className="kids-audio-small" onClick={onNext} disabled={trackCount <= 1 || trackIndex >= trackCount - 1} aria-label="Traccia successiva">
                    <SkipForward aria-hidden="true" />
                </button>
            </div>
            <div className="kids-audio-extras">
                <button type="button" className="kids-audio-small kids-audio-tiny" onClick={onToggleMute} aria-label={silent ? 'Riattiva il volume' : 'Silenzia'} aria-pressed={silent}>
                    {silent ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                </button>
                <input
                    type="range"
                    className="kids-audio-volume"
                    min={0}
                    max={1}
                    step={0.05}
                    value={silent ? 0 : volume}
                    onChange={(e) => onVolumeChange(Number(e.target.value))}
                    aria-label="Volume"
                />
                {bookmark && (
                    <button type="button" className="kids-audio-small kids-audio-tiny" onClick={bookmark.onToggle} disabled={bookmark.disabled} aria-label={bookmark.active ? 'Togli il segnalibro' : 'Metti un segnalibro'}>
                        {bookmark.active ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
                    </button>
                )}
            </div>
        </div>
    );
}
