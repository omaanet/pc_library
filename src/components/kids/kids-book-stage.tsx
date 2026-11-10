'use client';

import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import Link from 'next/link';
import { BookOpen, Compass, Headphones, X } from 'lucide-react';
import type { Book } from '@/types';
import { BookCoverPresentation } from '@/components/books/book-cover-presentation';
import AudioBookPlayer from '@/components/shared/AudioBookPlayer';
import { useBookAccess } from '@/context/book-access-context';
import { getBookPresentationMode } from '@/lib/book-visibility';
import { sanitizePlainText } from '@/lib/sanitization';
import { formatAudioLength } from '@/lib/utils';
import { KIDS_ROUTES } from '@/config/kids';
import { kidsFont } from '@/config/fonts';
import '@/styles/kids-journal.css';

interface KidsBookStageProps {
    book: Book;
    isAuthenticated: boolean;
    onClose: () => void;
    onLogin: () => void;
    onCloseAutoFocus?: (event: Event) => void;
}

/** The chosen story opens in Cornelio's travel journal. */
export function KidsBookStage({ book, isAuthenticated, onClose, onLogin, onCloseAutoFocus }: KidsBookStageProps) {
    const { requireAuthenticationForBookAccess } = useBookAccess();
    const [listening, setListening] = useState(false);
    const previousFocusRef = useRef<HTMLElement | null>(typeof document === 'undefined' ? null : document.activeElement as HTMLElement | null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const audioContainerRef = useRef<HTMLDivElement>(null);
    const mode = getBookPresentationMode(book);
    const canRead = mode === 'reading-only' || mode === 'reading-and-audio';
    const canListen = mode === 'audio-only' || mode === 'reading-and-audio';
    const unlocked = isAuthenticated || !requireAuthenticationForBookAccess;
    const description = sanitizePlainText(book.summary || book.extract || '');

    useEffect(() => {
        const container = audioContainerRef.current;
        return () => {
            // Detached media can keep playing; stop this story when its player closes.
            container?.querySelectorAll('audio').forEach(audio => audio.pause());
        };
    }, [listening]);

    return (
        <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
            <Dialog.Portal>
                <Dialog.Overlay className="kids-journal-overlay" />
                <Dialog.Content
                    className={`${kidsFont.variable} kids-world kids-journal`}
                    aria-describedby={undefined}
                    onOpenAutoFocus={event => {
                        event.preventDefault();
                        closeRef.current?.focus();
                    }}
                    onCloseAutoFocus={event => {
                        if (onCloseAutoFocus) {
                            onCloseAutoFocus(event);
                        } else {
                            event.preventDefault();
                            previousFocusRef.current?.focus();
                        }
                    }}
                >
                    <Dialog.Close ref={closeRef} className="kids-journal-close" aria-label="Chiudi la storia">
                        <X aria-hidden="true" />
                    </Dialog.Close>
                    <div className="kids-journal-cover-page">
                        <span className="kids-journal-eyebrow"><Compass aria-hidden="true" /> Il diario di Cornelio</span>
                        <div className="kids-journal-cover">
                            <BookCoverPresentation
                                book={book}
                                size="dialog"
                                preserveAspectRatio
                                alt={`Copertina di ${book.title}`}
                                showBadges={false}
                                loading="eager"
                                className="block"
                                imageClassName="h-auto w-auto max-w-full"
                            />
                        </div>
                        <p className="kids-journal-note">Ogni storia è un viaggio.<br />La prossima tappa la scegli tu!</p>
                    </div>
                    <div className="kids-journal-story-page">
                        <span className="kids-journal-eyebrow">Una nuova avventura</span>
                        <Dialog.Title className="kids-journal-title">{book.title}</Dialog.Title>
                        {canListen && book.audioLength ? (
                            <p className="kids-journal-meta"><Headphones aria-hidden="true" /> {formatAudioLength(book.audioLength)} da ascoltare</p>
                        ) : null}
                        {description && <div className="kids-journal-text" dangerouslySetInnerHTML={{ __html: description }} />}
                        {!unlocked ? (
                            <div className="kids-journal-actions">
                                <button type="button" className="kids-journal-action kids-journal-action-read" onClick={onLogin}>
                                    <BookOpen aria-hidden="true" /> Accedi per iniziare
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="kids-journal-actions">
                                    {canRead && (
                                        <Link href={KIDS_ROUTES.reader(book.id)} className="kids-journal-action kids-journal-action-read">
                                            <BookOpen aria-hidden="true" /> Leggi
                                        </Link>
                                    )}
                                    {canListen && (
                                        <button
                                            type="button"
                                            className="kids-journal-action kids-journal-action-listen"
                                            aria-pressed={listening}
                                            aria-expanded={listening}
                                            aria-controls="kids-journal-audio"
                                            onClick={() => setListening(value => !value)}
                                        >
                                            <Headphones aria-hidden="true" /> Ascolta
                                        </button>
                                    )}
                                </div>
                                {canListen && listening && (
                                    <div ref={audioContainerRef} id="kids-journal-audio" className="kids-journal-audio">
                                        <AudioBookPlayer book={book} isActive variant="kids" />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
