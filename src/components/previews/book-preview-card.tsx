'use client';

import dynamic from 'next/dynamic';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import type { PublicBookPreview } from '@/types/book-preview';
import { publicationAnnouncement } from '@/lib/book-preview';
import { sanitizePreviewHtml } from '@/lib/preview-html';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PreviewExtractReader } from './preview-extract-reader';
import {
    COVER_ELEVATION,
    EDITORIAL_HEADER_CLASSES,
    EDITORIAL_KICKER_CLASSES,
    EDITORIAL_OVERLAY_CLASSES,
    EDITORIAL_SCROLL_FADE_CLASSES,
    EDITORIAL_TITLE_CLASSES,
    PREVIEW_EXTRACT_CLASSES as EXTRACT_CLASSES,
} from '@/components/books/editorial-styles';
import { DEFAULT_COVER_SIZES } from '@/types/images';

const MuxPlayer = dynamic(() => import('@mux/mux-player-react'), { ssr: false });

function Cover({ url, title, compact = false, className }: { url: string; title: string; compact?: boolean; className?: string }) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={`Copertina di ${title}`} className={cn('mx-auto max-h-80 max-w-full rounded object-contain', className)} style={compact ? DEFAULT_COVER_SIZES.list : undefined} />;
}

export function PreviewHtmlExtract({ html }: { html: string }) {
    // The publication footer is authored inside the extract HTML.
    const sanitizedHtml = sanitizePreviewHtml(html).replace(/<p\b[^>]*>((?:(?!<p\b)[\s\S])*)<\/p>\s*$/i, (paragraph, content: string) => {
        const text = content.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim();
        return /^Pubblicazione(?: sul sito)? entro(?: il)? 31 dicembre 2026\.?$/i.test(text)
            ? '<p>Prossima Pubblicazione</p>'
            : paragraph;
    });
    return <div className={EXTRACT_CLASSES} dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
}

export function BookPreviewDialogContent({ preview }: { preview: PublicBookPreview }) {
    const title = useRef<HTMLHeadingElement>(null);
    const player = useRef<ComponentRef<typeof import('@mux/mux-player-react').default>>(null);
    const attachPlayer = useCallback((element: ComponentRef<typeof import('@mux/mux-player-react').default> | null) => {
        if (!element) player.current?.pause();
        player.current = element;
    }, []);
    return <DialogContent className={'max-w-5xl outline-none'} overlayClassName={EDITORIAL_OVERLAY_CLASSES} aria-describedby={undefined}
        onOpenAutoFocus={event => {
            // Start at the title instead of outlining the reader or close button.
            event.preventDefault();
            title.current?.focus({ preventScroll: true });
        }}>
        {/* Padding is restated at every breakpoint the primitive defines: unprefixed
            utilities are emitted before each media block, so a bare pr-* would lose to
            the header's own sm:/md: padding and let the title slide under the close button. */}
        <DialogHeader className={EDITORIAL_HEADER_CLASSES}>
            <DialogTitle ref={title} tabIndex={-1} className={EDITORIAL_TITLE_CLASSES}>{preview.title}</DialogTitle>
            {preview.expectedPublicationDate && <p className={EDITORIAL_KICKER_CLASSES}>{publicationAnnouncement(preview.expectedPublicationDate)}</p>}
        </DialogHeader>
        <div className="relative min-h-0 overflow-y-auto overscroll-contain outline-none">
            {(preview.coverUrl || preview.video) && <div className="flex flex-wrap items-start justify-center gap-6 border-b border-border/70 bg-muted/40 px-4 py-6 dark:border-white/10 dark:bg-muted/20 sm:px-6">
                {preview.coverUrl && <Cover url={preview.coverUrl} title={preview.title} className={COVER_ELEVATION} />}
                {preview.video && <div className="w-full min-w-0 max-w-xl"><MuxPlayer ref={attachPlayer} playbackId={preview.video.playbackId} preload="none" metadata={{ video_title: preview.video.title, viewer_user_id: preview.video.viewerUid || undefined }} /></div>}
            </div>}
            {/* p-4 sm:p-6 repeats what the scroll container used to carry, so the image
                reader still measures exactly the width it did before. */}
            {preview.extract && <section aria-label="Estratto" className="p-4 sm:p-6">
                {preview.extract.source === 'text' ? <PreviewHtmlExtract html={preview.extract.html} /> : <PreviewExtractReader images={preview.extract.images} title={preview.title} />}
            </section>}
        </div>
        {/* Absolute, not sticky: a sticky child stays in flow, adds height and jitters
            against overscroll-contain. Text extracts only, so it never tints the video
            controls or the reader's hint line. */}
        {preview.extract?.source === 'text' && <div aria-hidden="true" className={EDITORIAL_SCROLL_FADE_CLASSES} />}
    </DialogContent>;
}

export function BookPreviewCard({ preview }: { preview: PublicBookPreview }) {
    const [open, setOpen] = useState(false);
    const player = useRef<ComponentRef<typeof import('@mux/mux-player-react').default>>(null);
    const hasContent = !!(preview.video || preview.extract);
    return <Dialog open={open} onOpenChange={value => { if (value) player.current?.pause(); setOpen(value); }}>
        <article className="relative isolate min-w-0 max-w-full rounded-lg p-3 text-center transition-colors duration-200 hover:bg-accent/50 focus-within:bg-accent/50 motion-reduce:transition-none">
            <div className={`flex flex-col items-center justify-center gap-4 ${preview.video?.placement === 'left' ? 'sm:flex-row-reverse sm:items-start' : 'sm:flex-row sm:items-start'}`}>
                <div className="min-w-0 max-w-full space-y-2" style={{ width: DEFAULT_COVER_SIZES.list.width }}>
                    {preview.coverUrl && <Cover url={preview.coverUrl} title={preview.title} compact />}
                    {/* Stretch the single trigger across the card, keeping video controls above it. */}
                    <h3 className="min-h-10 break-words text-sm font-semibold leading-5" title={preview.title}>{hasContent ? <DialogTrigger asChild><button type="button" aria-label={`Apri anteprima di ${preview.title}`} className="w-full no-underline outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"><span className="line-clamp-2">{preview.title}</span></button></DialogTrigger> : <span className="line-clamp-2">{preview.title}</span>}</h3>
                    {preview.expectedPublicationDate && <p className="text-sm text-muted-foreground">{publicationAnnouncement(preview.expectedPublicationDate)}</p>}
                </div>
                {preview.video && <div className="relative z-10 max-w-full min-w-0" style={{ width: DEFAULT_COVER_SIZES.video.width }}><MuxPlayer ref={player} style={{ width: '100%', height: DEFAULT_COVER_SIZES.video.height }} playbackId={preview.video.playbackId} preload="none" metadata={{ video_title: preview.video.title, viewer_user_id: preview.video.viewerUid || undefined }} /></div>}
            </div>
        </article>
        {open && <BookPreviewDialogContent preview={preview} />}
    </Dialog>;
}
