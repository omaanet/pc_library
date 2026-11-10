'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import Link from 'next/link';
import { BookOpen, Compass, Headphones, Sparkles, X } from 'lucide-react';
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
    source: HTMLButtonElement | null;
    night: number;
    isAuthenticated: boolean;
    onClose: () => void;
    onLogin: () => void;
    onCloseAutoFocus?: (event: Event) => void;
}

/** The chosen story opens in Cornelio's travel journal. */
export function KidsBookStage({ book, source, night, isAuthenticated, onClose, onLogin, onCloseAutoFocus }: KidsBookStageProps) {
    const { requireAuthenticationForBookAccess } = useBookAccess();
    const [listening, setListening] = useState(false);
    const previousFocusRef = useRef<HTMLElement | null>(typeof document === 'undefined' ? null : document.activeElement as HTMLElement | null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const audioContainerRef = useRef<HTMLDivElement>(null);
    const [content, setContent] = useState<HTMLDivElement | null>(null);
    const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
    const animationsRef = useRef<Animation[]>([]);
    const updateReturnPathRef = useRef<(() => void) | null>(null);
    const closingRef = useRef(false);
    const mode = getBookPresentationMode(book);
    const canRead = mode === 'reading-only' || mode === 'reading-and-audio';
    const canListen = mode === 'audio-only' || mode === 'reading-and-audio';
    const unlocked = isAuthenticated || !requireAuthenticationForBookAccess;
    const description = sanitizePlainText(book.summary || book.extract || '');

    useLayoutEffect(() => {
        const image = source?.querySelector<HTMLImageElement>('.atlas-book-cover img');
        if (!image || !content || !overlay || !image.naturalWidth || !image.naturalHeight) return;
        const rect = image.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const ratio = image.naturalWidth / image.naturalHeight;
        const pageHeight = Math.min(window.innerHeight - 32, (window.innerWidth - 32) / (2 * ratio), 720);
        const pageWidth = pageHeight * ratio;
        content.style.width = `${pageWidth * 2}px`;
        content.style.height = `${pageHeight}px`;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const proxy = document.createElement('div');
        proxy.className = `${kidsFont.variable} kids-world kids-opening-proxy`;
        proxy.style.setProperty('--journal-night', content.style.getPropertyValue('--journal-night'));
        proxy.setAttribute('aria-hidden', 'true');
        const width = image.offsetWidth;
        const height = image.offsetHeight;
        if (!width || !height) return;
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;
        // Lay out the turning page at its final resolution and scale it down at
        // the start. This keeps its text and cover sharp as the book approaches.
        Object.assign(proxy.style, { left: `${originX - pageWidth / 2}px`, top: `${originY - pageHeight / 2}px`, width: `${pageWidth}px`, height: `${pageHeight}px` });
        const leaf = document.createElement('div');
        leaf.className = 'kids-opening-leaf';
        const front = document.createElement('div');
        front.className = 'kids-opening-front';
        const cover = document.createElement('img');
        cover.src = image.currentSrc || image.src;
        cover.alt = '';
        front.appendChild(cover);
        const innerPage = document.createElement('div');
        innerPage.className = 'kids-opening-inner-page';
        front.appendChild(innerPage);
        const back = document.createElement('div');
        back.className = 'kids-opening-back';
        // The back face's left edge becomes the outer edge of the opened page.
        // The proxy is laid out at the same size as the finished journal.
        const corner = parseFloat(getComputedStyle(content).borderTopLeftRadius);
        back.style.borderRadius = `${corner}px 0 0 ${corner}px`;
        const leftPage = content.querySelector<HTMLElement>('.kids-journal-cover-page');
        if (leftPage) {
            const pageCopy = leftPage.cloneNode(true) as HTMLElement;
            pageCopy.classList.add('kids-opening-page-copy');
            pageCopy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
            pageCopy.querySelectorAll('.animate-pulse').forEach(element => element.remove());
            const copiedImage = pageCopy.querySelector('img');
            if (copiedImage) {
                copiedImage.classList.remove('opacity-0');
                copiedImage.classList.add('opacity-100');
            }
            Object.assign(pageCopy.style, {
                width: `${leftPage.offsetWidth}px`, height: `${leftPage.offsetHeight}px`,
                transform: `translate(${getComputedStyle(content).borderLeftWidth}, ${getComputedStyle(content).borderTopWidth})`,
            });
            back.appendChild(pageCopy);
        }
        leaf.append(front, back);
        proxy.appendChild(leaf);
        document.body.appendChild(proxy);
        image.style.visibility = 'hidden';
        const destinationX = window.innerWidth / 2 + pageWidth / 2 - originX;
        const destinationY = window.innerHeight / 2 - originY;
        const sourcePosition = () => {
            const current = image.getBoundingClientRect();
            const coverElement = image.closest<HTMLElement>('.atlas-book-cover');
            const transform = coverElement ? getComputedStyle(coverElement).transform : 'none';
            const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
            const angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
            return { x: current.left + current.width / 2, y: current.top + current.height / 2, angle };
        };
        const sourceTransform = () => {
            const { x, y, angle } = sourcePosition();
            return `translate(${x - originX}px, ${y - originY}px) rotate(${angle}deg) scale(${width / pageWidth})`;
        };
        const spreadStart = () => {
            const { x, y, angle } = sourcePosition();
            const radians = angle * Math.PI / 180;
            return `translate(-50%, -50%) translate(${x - Math.cos(radians) * width / 2 - window.innerWidth / 2}px, ${y - Math.sin(radians) * width / 2 - window.innerHeight / 2}px) rotate(${angle}deg) scale(${width / pageWidth})`;
        };
        const spreadEnd = 'translate(-50%, -50%) rotate(0deg) scale(1)';
        const destinationTransform = `translate(${destinationX}px, ${destinationY}px) rotate(0deg) scale(1)`;
        const options: KeyframeAnimationOptions = { duration: 900, fill: 'both', easing: 'cubic-bezier(.4, 0, .2, 1)' };
        const travel = proxy.animate([
            { transform: sourceTransform() },
            { transform: destinationTransform },
        ], options);
        const opening = leaf.animate([
            { transform: 'perspective(1600px) rotateY(0deg)', offset: 0 },
            { transform: 'perspective(1600px) rotateY(-8deg)', offset: .18 },
            { transform: 'perspective(1600px) rotateY(-180deg)', offset: 1 },
        ], options);
        const coverPage = innerPage.animate([
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: .12 },
            { opacity: 1, offset: .2 },
            { opacity: 1, offset: 1 },
        ], options);
        const spread = content.animate([{ transform: spreadStart() }, { transform: spreadEnd }], options);
        const reveal = content.animate([
            { clipPath: 'inset(0 0 0 50%)', offset: 0 },
            // The turning leaf already carries the left page. Keep its stationary
            // counterpart hidden until the leaf lies flat to avoid doubling it.
            { clipPath: 'inset(0 0 0 50%)', offset: .999 },
            { clipPath: 'inset(0 0 0 0)', offset: 1 },
        ], { ...options, easing: 'linear' });
        updateReturnPathRef.current = () => {
            (travel.effect as KeyframeEffect).setKeyframes([{ transform: sourceTransform() }, { transform: destinationTransform }]);
            (spread.effect as KeyframeEffect).setKeyframes([{ transform: spreadStart() }, { transform: spreadEnd }]);
        };
        const veil = overlay.animate([{ opacity: 0 }, { opacity: 1 }], options);
        const hideProxy = proxy.animate([{ visibility: 'visible', offset: 0 }, { visibility: 'hidden', offset: 1 }], options);
        animationsRef.current = [travel, opening, coverPage, spread, reveal, veil, hideProxy];
        return () => {
            animationsRef.current.forEach(animation => animation.cancel());
            animationsRef.current = [];
            updateReturnPathRef.current = null;
            image.style.visibility = '';
            proxy.remove();
        };
    }, [source, book.id, content, overlay]);

    function closeJournal() {
        if (closingRef.current) return;
        const animations = animationsRef.current;
        if (!animations.length) { onClose(); return; }
        closingRef.current = true;
        audioContainerRef.current?.querySelectorAll('audio').forEach(audio => audio.pause());
        updateReturnPathRef.current?.();
        animations.forEach(animation => animation.reverse());
        void Promise.all(animations.map(animation => animation.finished.catch(() => undefined))).then(onClose);
    }

    useEffect(() => {
        const container = audioContainerRef.current;
        return () => {
            // Detached media can keep playing; stop this story when its player closes.
            container?.querySelectorAll('audio').forEach(audio => audio.pause());
        };
    }, [listening]);

    return (
        <Dialog.Root open onOpenChange={open => { if (!open) closeJournal(); }}>
            <Dialog.Portal>
                <Dialog.Overlay ref={setOverlay} className="kids-journal-overlay" style={{ '--journal-night': night } as CSSProperties} />
                <Dialog.Content
                    ref={setContent}
                    style={{ '--journal-night': night } as CSSProperties}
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
                        <span className="kids-journal-eyebrow kids-journal-signature"><Compass aria-hidden="true" /> Il diario di Cornelio</span>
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
                        <div className="kids-journal-cover-caption">
                            <span className="kids-journal-ornament" aria-hidden="true">✦</span>
                            <p className="kids-journal-note">Ogni storia è un viaggio.<br />La prossima tappa la scegli tu!</p>
                        </div>
                    </div>
                    <div className="kids-journal-story-page">
                        <span className="kids-journal-eyebrow kids-journal-story-label"><Sparkles aria-hidden="true" /> Una nuova avventura</span>
                        <Dialog.Title className="kids-journal-title">{book.title}</Dialog.Title>
                        <div className="kids-journal-divider" aria-hidden="true"><span>✦</span></div>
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
                        <div className="kids-journal-story-footer" aria-hidden="true">
                            <div className="kids-journal-trail"><span>✧</span><i /><span>✦</span><i /><Compass /></div>
                            <span>Con Cornelio, verso nuovi mondi</span>
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
