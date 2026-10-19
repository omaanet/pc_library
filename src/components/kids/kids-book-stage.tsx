'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Headphones, X } from 'lucide-react';
import type { Book } from '@/types';
import { BookCoverPresentation } from '@/components/books/book-cover-presentation';
import AudioBookPlayer from '@/components/shared/AudioBookPlayer';
import { useBookAccess } from '@/context/book-access-context';
import { getBookPresentationMode } from '@/lib/book-visibility';
import { sanitizePlainText } from '@/lib/sanitization';
import { formatAudioLength } from '@/lib/utils';
import { KIDS_ROUTES } from '@/config/kids';

const SPARKS = [0, 40, 80, 120, 160, 200, 240, 280, 320].map((a, i) => ({ a, r: 110 + (i % 3) * 26 }));

interface KidsBookStageProps {
    book: Book;
    isAuthenticated: boolean;
    onClose: () => void;
    onLogin: () => void;
}

/** Book detail for the kids library: the chosen story "lands" in the middle of the world. */
export function KidsBookStage({ book, isAuthenticated, onClose, onLogin }: KidsBookStageProps) {
    const { requireAuthenticationForBookAccess } = useBookAccess();
    const [listening, setListening] = useState(false);
    const closeRef = useRef<HTMLButtonElement>(null);
    const mode = getBookPresentationMode(book);
    const canRead = mode === 'reading-only' || mode === 'reading-and-audio';
    const canListen = mode === 'audio-only' || mode === 'reading-and-audio';
    const unlocked = isAuthenticated || !requireAuthenticationForBookAccess;
    const description = sanitizePlainText(book.summary || book.extract || '');

    useEffect(() => {
        const previous = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeRef.current?.focus();
        const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = overflow;
            window.removeEventListener('keydown', onKey);
            previous?.focus?.();
        };
    }, [onClose]);

    return (
        <div className="kids-stage-layer kids-world" role="dialog" aria-modal="true" aria-labelledby="kids-stage-title">
            <div className="kids-stage-backdrop" onClick={onClose} />
            <div className="kids-stage">
                <button ref={closeRef} type="button" className="kids-stage-close" onClick={onClose} aria-label="Chiudi">
                    <X aria-hidden="true" />
                </button>

                <div className="kids-stage-cover">
                    <span className="kids-stage-sparks" aria-hidden="true">
                        {SPARKS.map((spark, i) => (
                            <span key={i} style={{ ['--a' as string]: `${spark.a}deg`, ['--r' as string]: `${spark.r}px` }} />
                        ))}
                    </span>
                    <BookCoverPresentation
                        book={book}
                        size="dialog"
                        preserveAspectRatio
                        alt={`Copertina di ${book.title}`}
                        showBadges={false}
                        imageClassName="h-auto w-auto max-w-full"
                    />
                </div>

                <div className="kids-stage-body">
                    <h2 id="kids-stage-title" className="kids-stage-title">{book.title}</h2>
                    {canListen && book.audioLength ? (
                        <p className="kids-stage-meta"><Headphones aria-hidden="true" /> {formatAudioLength(book.audioLength)} da ascoltare</p>
                    ) : null}
                    {/* Sanitized by sanitizePlainText (same path as BookExtract). */}
                    {description && <p className="kids-stage-text" dangerouslySetInnerHTML={{ __html: description }} />}

                    {!unlocked ? (
                        <div className="kids-stage-actions">
                            <button type="button" className="kids-bubble kids-bubble-sun" onClick={onLogin}>
                                Accedi per iniziare
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="kids-stage-actions">
                                {canRead && (
                                    <Link href={KIDS_ROUTES.reader(book.id)} className="kids-bubble kids-bubble-leaf">
                                        <BookOpen aria-hidden="true" /> Leggi
                                    </Link>
                                )}
                                {canListen && (
                                    <button
                                        type="button"
                                        className="kids-bubble kids-bubble-sky"
                                        aria-pressed={listening}
                                        onClick={() => setListening(value => !value)}
                                    >
                                        <Headphones aria-hidden="true" /> Ascolta
                                    </button>
                                )}
                            </div>
                            {canListen && listening && (
                                <div className="kids-stage-audio">
                                    <AudioBookPlayer book={book} isActive variant="kids" />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
