'use client';

import { useMemo, useRef } from 'react';
import { BookOpen, Headphones, Loader2, LogIn, MailOpen, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/LinkButton';
import AudioBookPlayer from '@/components/shared/AudioBookPlayer';
import { splitBookExtract } from '@/lib/book-extract-html';
import { sanitizePreviewHtml } from '@/lib/preview-html';
import { cn, formatAudioLength, isBookEffectivelyNew } from '@/lib/utils';
import { BookAuthorMessageDialog } from './book-author-message-dialog';
import { BookCoverLightbox } from './book-cover-lightbox';
import { BookCoverPresentation } from './book-cover-presentation';
import { BookExtractRegion } from './book-extract-region';
import { getBookDialogMetadata, getLoginLabel } from './book-dialog';
import {
    BOOK_EXTRACT_CLASSES,
    COVER_SHADOW,
    EDITORIAL_HEADER_CLASSES,
    EDITORIAL_KICKER_CLASSES,
    EDITORIAL_OVERLAY_CLASSES,
    EDITORIAL_SCROLL_FADE_CLASSES,
    EDITORIAL_TITLE_CLASSES,
} from './editorial-styles';
import { useBookDialog, type BookDialogProps } from './use-book-dialog';

// One neutral button language instead of the classic template's three tints: a
// single solid primary, everything else outlined. min-h-11 keeps a 44px touch target.
const ACTION_BASE = 'h-auto min-h-11 flex-1 basis-[9.25rem] gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';
const ACTION_PRIMARY = cn(ACTION_BASE, 'bg-foreground text-background shadow-none hover:bg-foreground/85');
const ACTION_SECONDARY = cn(ACTION_BASE, 'border border-border bg-background text-foreground shadow-none hover:bg-accent hover:text-accent-foreground dark:border-white/15');

/**
 * Book dialog in the style of the preview dialog: header band, cover band and a
 * serif reading column. Same features and access rules as `BookDialogSimple`.
 */
export function BookDialogEditorial(props: BookDialogProps) {
    const { book, open, onLoginClick, detail } = props;
    const {
        presentationMode,
        hasVisibleReading,
        hasVisibleAudio,
        canAccessBookFeatures,
        isPdfRequesting,
        requestPdf,
        authorMessage,
        isCoverZoomOpen,
        openCoverZoom,
        handleCoverZoomOpenChange,
        coverZoomTriggerRef,
        handleReaderNavigation,
        handleDialogOpenChange,
    } = useBookDialog(props);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const rawExtract = book?.extract;
    const extract = useMemo(() => {
        const parts = splitBookExtract(rawExtract);
        return {
            dateline: parts.dateline ? sanitizePreviewHtml(parts.dateline) : '',
            bodyHtml: sanitizePreviewHtml(parts.bodyHtml),
        };
    }, [rawExtract]);

    if (!book) return null;

    const { pagesCount, audioLength } = getBookDialogMetadata(book, hasVisibleReading, hasVisibleAudio);
    const isNew = isBookEffectivelyNew(book);
    const hasPlayer = canAccessBookFeatures && hasVisibleAudio;
    const needsLogin = !canAccessBookFeatures && presentationMode !== 'unavailable';
    const hasExtract = extract.bodyHtml.length > 0;

    return (
        <>
            <Dialog open={open} onOpenChange={handleDialogOpenChange}>
                <DialogContent
                    className="max-w-5xl outline-none"
                    overlayClassName={EDITORIAL_OVERLAY_CLASSES}
                    aria-describedby={undefined}
                    onOpenAutoFocus={(event) => {
                        // Start at the title instead of outlining the cover or the close button.
                        event.preventDefault();
                        titleRef.current?.focus({ preventScroll: true });
                    }}
                >
                    <DialogHeader className={EDITORIAL_HEADER_CLASSES}>
                        <DialogTitle ref={titleRef} tabIndex={-1} className={EDITORIAL_TITLE_CLASSES}>
                            {book.title}
                        </DialogTitle>
                        {(isNew || pagesCount !== null || audioLength !== null) && (
                            <p className={cn(EDITORIAL_KICKER_CLASSES, 'flex flex-wrap items-center gap-x-4 gap-y-1')}>
                                {isNew && (
                                    <span className="rounded-sm bg-foreground px-1.5 py-0.5 text-background">
                                        Novità
                                    </span>
                                )}
                                {pagesCount !== null && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                                        {pagesCount} {pagesCount === 1 ? 'pagina' : 'pagine'}
                                    </span>
                                )}
                                {audioLength !== null && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Headphones className="h-3 w-3" aria-hidden="true" />
                                        {formatAudioLength(audioLength)}
                                    </span>
                                )}
                            </p>
                        )}
                    </DialogHeader>

                    <div className="relative min-h-0 overflow-y-auto overscroll-contain outline-none">
                        {/* Cover band. Where a preview shows its video, a published book
                            shows what can be done with it: listen, read, ask, write. */}
                        <div
                            className={cn(
                                'flex flex-col items-center gap-5 bg-muted/40 px-4 py-6 dark:bg-muted/20',
                                'sm:flex-row sm:justify-center sm:gap-8 sm:px-6',
                                (hasExtract || detail || book.summary?.trim()) && 'border-b border-border/70 dark:border-white/10'
                            )}
                        >
                            <button
                                ref={coverZoomTriggerRef}
                                type="button"
                                className="shrink-0 cursor-zoom-in rounded-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                                onClick={openCoverZoom}
                                aria-label={`Ingrandisci la copertina di ${book.title}`}
                            >
                                <BookCoverPresentation
                                    book={book}
                                    size="dialog"
                                    alt={`Copertina di ${book.title}`}
                                    className={cn('flex aspect-[400/567] w-36 overflow-hidden sm:w-44 md:w-48', COVER_SHADOW)}
                                    imageClassName="h-full w-full"
                                    skeletonClassName="rounded-[3px]"
                                    sizes="(max-width: 640px) 9rem, (max-width: 767px) 11rem, 12rem"
                                    showBadges={false}
                                />
                            </button>

                            <div
                                className={cn(
                                    'flex w-full min-w-0 flex-col gap-4',
                                    hasPlayer ? 'max-w-xl sm:flex-1' : 'max-w-sm sm:w-60'
                                )}
                            >
                                {hasPlayer && (
                                    <div className="space-y-2">
                                        <p className={EDITORIAL_KICKER_CLASSES}>Ascolta il racconto</p>
                                        {detail ? (
                                            <div aria-hidden="true" className="h-[120px] rounded-md bg-background" />
                                        ) : (
                                            <AudioBookPlayer
                                                book={book}
                                                isActive={open}
                                                className="w-full rounded-md border border-border/70 bg-background px-4 py-3 text-center dark:border-white/10"
                                            />
                                        )}
                                    </div>
                                )}

                                <div
                                    inert={!!detail}
                                    className="flex flex-wrap gap-2 [&[inert]]:opacity-60"
                                    role="group"
                                    aria-label="Azioni disponibili per il racconto"
                                >
                                    {needsLogin && (
                                        <Button type="button" onClick={onLoginClick} className={ACTION_PRIMARY}>
                                            <LogIn className="!h-4 !w-4" aria-hidden="true" />
                                            {getLoginLabel(presentationMode)}
                                        </Button>
                                    )}

                                    {canAccessBookFeatures && hasVisibleReading && (
                                        <LinkButton
                                            url={`/read-book/${book.id}`}
                                            icon={BookOpen}
                                            iconSize="h-4 w-4 !mr-0"
                                            onClick={handleReaderNavigation}
                                            className={ACTION_PRIMARY}
                                        >
                                            Leggi online
                                        </LinkButton>
                                    )}

                                    {hasVisibleReading && (
                                        <Button
                                            type="button"
                                            onClick={requestPdf}
                                            disabled={isPdfRequesting}
                                            className={ACTION_SECONDARY}
                                        >
                                            {isPdfRequesting ? (
                                                <Loader2 className="!h-4 !w-4 animate-spin" aria-hidden="true" />
                                            ) : (
                                                <MailOpen className="!h-4 !w-4" aria-hidden="true" />
                                            )}
                                            {isPdfRequesting ? 'Invio...' : 'Richiedi PDF'}
                                        </Button>
                                    )}

                                    <Button
                                        type="button"
                                        onClick={() => authorMessage.setOpen(true)}
                                        className={ACTION_SECONDARY}
                                    >
                                        <MessageSquare className="!h-4 !w-4" aria-hidden="true" />
                                        Scrivi all'autore
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {book.summary?.trim() && (
                            <p className="mx-auto max-w-[66ch] px-4 py-4 text-sm text-muted-foreground">{book.summary}</p>
                        )}
                        <BookExtractRegion detail={detail}>
                            {hasExtract && (
                                <section aria-label="Estratto" className="px-4 pt-7 sm:px-6 sm:pt-9">
                                    {extract.dateline && (
                                        <p
                                            className={cn(
                                                EDITORIAL_KICKER_CLASSES,
                                                'mx-auto mb-8 max-w-[66ch] border-b border-border/70 pb-6 text-center leading-relaxed dark:border-white/10'
                                            )}
                                            dangerouslySetInnerHTML={{ __html: extract.dateline }}
                                        />
                                    )}
                                    <div
                                        className={BOOK_EXTRACT_CLASSES}
                                        dangerouslySetInnerHTML={{ __html: extract.bodyHtml }}
                                    />
                                </section>
                            )}
                        </BookExtractRegion>
                    </div>

                    {hasExtract && <div aria-hidden="true" className={EDITORIAL_SCROLL_FADE_CLASSES} />}
                </DialogContent>
            </Dialog>

            <BookAuthorMessageDialog bookTitle={book.title} state={authorMessage} />

            <BookCoverLightbox
                book={book}
                open={isCoverZoomOpen}
                onOpenChange={handleCoverZoomOpenChange}
            />
        </>
    );
}
