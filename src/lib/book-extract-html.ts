export interface BookExtractParts {
    /** Inner HTML of an all-italic opening line (place/date), or null. */
    dateline: string | null;
    /** The remaining extract as HTML made of block elements. '' when empty. */
    bodyHtml: string;
}

const BLOCK_TAG_RE = /<(?:p|h[2-6]|ul|ol|blockquote|hr)(?=[\s>/])/i;
const BR_RE = /<br\s*\/?>/gi;
const NEWLINES_RE = /\n+/;
// <p> whose whole content is one <em> or <i> (attributes allowed), followed by anything.
const ITALIC_PARAGRAPH_RE = /^\s*<p(?:\s[^>]*)?>\s*<(em|i)(?:\s[^>]*)?>((?:(?!<\1(?=[\s>/]))[\s\S])*?)<\/\1>\s*<\/p>/i;
// Bare <em>/<i> opening the extract on a line of its own, or right before a block-level
// tag. This is how the library's extracts are authored (`<i style="float:right">Luogo, anno</i>` then
// `<p>`); some close the italic with a second opening tag by mistake, so that is accepted too.
// Matched on the raw text, before plain lines are wrapped: left in place, an unclosed
// italic would spill over every following paragraph.
const ITALIC_BARE_RE = /^\s*<(em|i)(?:\s[^>]*)?>((?:(?!<\/?\1(?=[\s>/]))[\s\S])*?)<\/?\1>[ \t]*(?:\n\s*|(?=<(?:p|h[2-6]|ul|ol|blockquote|hr)(?=[\s>/])))/i;

function toBlocks(text: string): string {
    if (BLOCK_TAG_RE.test(text)) return text.trim();

    return text
        .replace(BR_RE, '\n')
        .split(NEWLINES_RE)
        .map((line) => line.trim())
        .filter((line) => line !== '')
        .map((line) => `<p>${line}</p>`)
        .join('');
}

export function splitBookExtract(extract: string | null | undefined): BookExtractParts {
    if (typeof extract !== 'string' || extract.trim() === '') {
        return { dateline: null, bodyHtml: '' };
    }

    const normalized = extract.replace(/\r\n/g, '\n').trim();

    const bareMatch = ITALIC_BARE_RE.exec(normalized);
    if (bareMatch) {
        const dateline = bareMatch[2].trim();
        const rest = normalized.slice(bareMatch[0].length);
        if (dateline !== '' && rest.trim() !== '') {
            return { dateline, bodyHtml: toBlocks(rest) };
        }
    }

    const html = toBlocks(normalized);
    const paragraphMatch = ITALIC_PARAGRAPH_RE.exec(html);
    if (paragraphMatch) {
        const dateline = paragraphMatch[2].trim();
        const rest = html.slice(paragraphMatch[0].length);
        if (dateline !== '' && rest.trim() !== '') {
            return { dateline, bodyHtml: rest.trim() };
        }
    }

    return { dateline: null, bodyHtml: html };
}
