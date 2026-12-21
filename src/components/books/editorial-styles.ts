import { readingFontClass } from '@/config/fonts';

// Shared look of the "editorial" dialogs: the preview dialog and the editorial book
// dialog. Kept in one place so the two cannot drift apart.

// A book has crisp corners and casts a real shadow. --radius is 1rem here, so the
// rounded-* scale is far too soft for artwork; dark mode leans on the ring because
// black shadows vanish against a near-black background.
export const COVER_SHADOW = [
    'rounded-[3px] ring-1 ring-black/10 dark:ring-white/10',
    'shadow-[0_1px_2px_rgb(0_0_0/0.12),0_10px_24px_-8px_rgb(0_0_0/0.35),0_28px_48px_-24px_rgb(0_0_0/0.30)]',
    'dark:shadow-[0_1px_2px_rgb(0_0_0/0.6),0_14px_30px_-10px_rgb(0_0_0/0.8)]',
].join(' ');

// Shorter than the card's max-h-80: the dialog has to leave room to actually read.
export const COVER_ELEVATION = `max-h-64 sm:max-h-72 ${COVER_SHADOW}`;

/** Header band shared by the editorial dialogs. Padding is restated at every
 *  breakpoint the DialogHeader primitive defines: unprefixed utilities are emitted
 *  before each media block, so a bare pr-* would lose to the header's own sm:/md:
 *  padding and let the title slide under the close button. */
export const EDITORIAL_HEADER_CLASSES = 'items-start border-b border-border/70 bg-muted/60 px-4 pb-3 pr-12 pt-3 text-left dark:border-white/10 dark:bg-muted/25 sm:px-6 sm:pb-3.5 sm:pr-14 sm:pt-3.5 md:px-7 md:pb-4 md:pr-14 md:pt-4';

export const EDITORIAL_TITLE_CLASSES = 'max-h-24 overflow-auto break-words text-lg font-semibold leading-snug tracking-tight outline-none sm:text-xl md:text-2xl';

/** Small spaced caps used for kickers, metadata and decks. */
export const EDITORIAL_KICKER_CLASSES = 'text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-muted-foreground';

export const EDITORIAL_OVERLAY_CLASSES = 'bg-black/50 backdrop-blur-[2px] dark:bg-black/65';

/** Veil over the last lines of a scrolling text column. Absolute, not sticky: a
 *  sticky child stays in flow, adds height and jitters against overscroll-contain. */
export const EDITORIAL_SCROLL_FADE_CLASSES = 'pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background via-background/70 to-transparent';

// The sanitizers strip class and style, so the wrapper is the only styling surface
// for injected markup. Keep every rule on the wrapper: the same dialogs also render
// plain light-DOM chrome that any descendant selector placed further up the tree
// would catch.
const READING_COLUMN = [
    // Reading column. max-w and the serif face must share one element: ch resolves
    // against that element's own font.
    // pb clears the h-10 scroll fade: at full scroll the gradient then sits over
    // empty margin instead of dimming the closing line, while still veiling text mid-scroll.
    'mx-auto w-full min-w-0 max-w-[66ch] break-words pb-12 text-left sm:pb-16',
    readingFontClass,
    'text-[1.0625rem] leading-[1.75] text-foreground/90 [text-wrap:pretty]',
].join(' ');

// Lead paragraph with a drop cap when the text opens with a bare <p>. min-h keeps
// the floated cap inside its own paragraph when the lead is a single line.
const LEAD_PARAGRAPH = [
    '[&>p:first-child]:min-h-[3rem] sm:[&>p:first-child]:min-h-[4rem]',
    '[&>p:first-child]:text-[1.1875rem] [&>p:first-child]:leading-[1.6] [&>p:first-child]:text-foreground',
    '[&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-[0.35rem]',
    '[&>p:first-child]:first-letter:mt-[0.1rem] [&>p:first-child]:first-letter:text-[3.25rem]',
    'sm:[&>p:first-child]:first-letter:text-[4.5rem]',
    '[&>p:first-child]:first-letter:leading-[0.72] [&>p:first-child]:first-letter:font-medium',
    '[&>p:first-child]:first-letter:text-foreground',
].join(' ');

const BODY_AND_INLINE = [
    // Body blocks. Headings take more space above than below so they bind to what follows.
    '[&_p]:my-5',
    '[&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground',
    '[&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-foreground',
    '[&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-foreground',
    '[&_h5]:mt-6 [&_h5]:mb-2 [&_h5]:text-base [&_h5]:font-semibold [&_h5]:text-foreground',
    '[&_h6]:mt-6 [&_h6]:mb-2 [&_h6]:text-sm [&_h6]:font-semibold [&_h6]:uppercase [&_h6]:tracking-[0.12em] [&_h6]:text-muted-foreground',
    '[&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6',
    '[&_li]:my-2 [&_li]:pl-1 [&_li]:marker:text-muted-foreground',
    '[&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-5',
    '[&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_blockquote_p]:my-2',
    '[&_hr]:mx-auto [&_hr]:my-10 [&_hr]:w-20 [&_hr]:border-t [&_hr]:border-border',

    // Inline. strong reads as a louder tier because the body sits at foreground/90.
    '[&_strong]:font-semibold [&_strong]:text-foreground [&_b]:font-semibold [&_b]:text-foreground',
    '[&_u]:underline [&_u]:decoration-1 [&_u]:underline-offset-2 [&_s]:text-muted-foreground',
    '[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:decoration-primary/40 [&_a]:underline-offset-[3px]',
    '[&_a:hover]:decoration-primary',
].join(' ');

// Preview extracts only: authored title-page structure and closing colophon.
const PREVIEW_STRUCTURE = [
    // A bare <em> first child is the authored standfirst. Kept below the dialog
    // heading in size: it repeats the title, so it reads as a title-page flourish.
    '[&>em:first-child]:mb-2 [&>em:first-child]:block [&>em:first-child]:text-center',
    '[&>em:first-child]:text-xl sm:[&>em:first-child]:text-2xl',
    '[&>em:first-child]:leading-snug [&>em:first-child]:text-foreground',

    // Deck: the paragraph immediately after the standfirst, set small in sans.
    '[&>em:first-child+p]:mt-0 [&>em:first-child+p]:mb-9 [&>em:first-child+p]:pb-7',
    '[&>em:first-child+p]:border-b [&>em:first-child+p]:border-border/70 dark:[&>em:first-child+p]:border-white/10',
    '[&>em:first-child+p]:text-center [&>em:first-child+p]:text-[0.6875rem] [&>em:first-child+p]:font-medium',
    '[&>em:first-child+p]:uppercase [&>em:first-child+p]:tracking-[0.2em] [&>em:first-child+p]:text-muted-foreground',
    '[&>em:first-child+p]:font-[family-name:var(--font-base),ui-sans-serif,system-ui,sans-serif]',

    // Lead paragraph and drop cap after the deck. Mutually exclusive with
    // LEAD_PARAGRAPH, so both can coexist.
    '[&>em:first-child+p+p]:mt-0 [&>em:first-child+p+p]:min-h-[3rem] sm:[&>em:first-child+p+p]:min-h-[4rem]',
    '[&>em:first-child+p+p]:text-[1.1875rem] [&>em:first-child+p+p]:leading-[1.6] [&>em:first-child+p+p]:text-foreground',
    '[&>em:first-child+p+p]:first-letter:float-left [&>em:first-child+p+p]:first-letter:mr-[0.35rem]',
    '[&>em:first-child+p+p]:first-letter:mt-[0.1rem] [&>em:first-child+p+p]:first-letter:text-[3.25rem]',
    'sm:[&>em:first-child+p+p]:first-letter:text-[4.5rem]',
    '[&>em:first-child+p+p]:first-letter:leading-[0.72] [&>em:first-child+p+p]:first-letter:font-medium',
    '[&>em:first-child+p+p]:first-letter:text-foreground',
].join(' ');

// Colophon rule under the closing line. Deliberately mild so an ordinary final
// paragraph still reads acceptably.
const PREVIEW_COLOPHON = [
    '[&>p:last-child]:mt-9 [&>p:last-child]:mb-0 [&>p:last-child]:pt-6',
    '[&>p:last-child]:border-t [&>p:last-child]:border-border/70 dark:[&>p:last-child]:border-white/10',
    '[&>p:last-child]:text-center [&>p:last-child]:text-sm [&>p:last-child]:text-muted-foreground',
].join(' ');

/** Wrapper classes for a preview's authored HTML extract. */
export const PREVIEW_EXTRACT_CLASSES = [READING_COLUMN, PREVIEW_STRUCTURE, LEAD_PARAGRAPH, BODY_AND_INLINE, PREVIEW_COLOPHON].join(' ');

/** Wrapper classes for a published book's extract: same column, drop cap on the
 *  opening paragraph, no title-page structure and no colophon. The lead's top
 *  margin is removed so it sits right under the dateline or the section edge. */
export const BOOK_EXTRACT_CLASSES = [READING_COLUMN, LEAD_PARAGRAPH, BODY_AND_INLINE, '[&>p:first-child]:!mt-0 [&>p:last-child]:!mb-0'].join(' ');
