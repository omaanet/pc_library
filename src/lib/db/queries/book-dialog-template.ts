import {
    DEFAULT_BOOK_DIALOG_TEMPLATE,
    type BookDialogTemplate,
} from '@/config/book-dialog-template';
import { getNeonClient } from '@/lib/db/client';
import { extractRows } from '@/lib/db/utils';
import { isMissingTableOrColumnError } from '@/types/database';

const BOOK_DIALOG_TEMPLATE_SETTING_KEY = 'use_editorial_book_dialog';

type BookDialogTemplateRow = {
    booleanValue: boolean;
};

export async function getBookDialogTemplate(): Promise<BookDialogTemplate> {
    try {
        const rows = extractRows<BookDialogTemplateRow>(await getNeonClient().query(
            `SELECT boolean_value AS "booleanValue"
             FROM site_settings
             WHERE setting_key = $1`,
            [BOOK_DIALOG_TEMPLATE_SETTING_KEY]
        ));

        const value = rows[0]?.booleanValue;
        if (value === undefined || value === null) return DEFAULT_BOOK_DIALOG_TEMPLATE;
        return value ? 'editorial' : 'classic';
    } catch (error) {
        if (isMissingTableOrColumnError(error)) return DEFAULT_BOOK_DIALOG_TEMPLATE;
        throw error;
    }
}

export async function updateBookDialogTemplate(template: BookDialogTemplate): Promise<BookDialogTemplate> {
    await getNeonClient().query(
        `INSERT INTO site_settings (setting_key, boolean_value, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (setting_key) DO UPDATE SET
            boolean_value = EXCLUDED.boolean_value,
            updated_at = CURRENT_TIMESTAMP`,
        [BOOK_DIALOG_TEMPLATE_SETTING_KEY, template === 'editorial']
    );

    return template;
}
