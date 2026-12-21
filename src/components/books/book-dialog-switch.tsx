'use client';

import { useBookDialogTemplate } from '@/context/book-dialog-template-context';
import { BookDialogSimple } from './book-dialog';
import { BookDialogEditorial } from './book-dialog-editorial';
import type { BookDialogProps } from './use-book-dialog';

/**
 * Book dialog in the template chosen in /admin/pages ("Template dei racconti").
 * Use this instead of a specific template wherever a published book is opened.
 */
export function BookDialogSwitch(props: BookDialogProps) {
    const { template } = useBookDialogTemplate();

    return template === 'editorial'
        ? <BookDialogEditorial {...props} />
        : <BookDialogSimple {...props} />;
}
