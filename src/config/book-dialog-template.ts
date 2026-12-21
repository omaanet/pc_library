export type BookDialogTemplate = 'classic' | 'editorial';

export const DEFAULT_BOOK_DIALOG_TEMPLATE: BookDialogTemplate = 'classic';

export const BOOK_DIALOG_TEMPLATE_OPTIONS: ReadonlyArray<{
    value: BookDialogTemplate;
    label: string;
    description: string;
}> = [
    {
        value: 'classic',
        label: 'Classico',
        description: 'Il template attuale: copertina centrata, pulsanti colorati, estratto breve.',
    },
    {
        value: 'editorial',
        label: 'Editoriale',
        description: 'Nello stile delle anteprime: testata a banda, estratto completo in colonna di lettura.',
    },
];

export function isBookDialogTemplate(value: unknown): value is BookDialogTemplate {
    return value === 'classic' || value === 'editorial';
}
