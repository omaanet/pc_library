import { DEFAULT_LIBRARY_MAINTENANCE, type LibraryMaintenance } from '@/config/library-maintenance';
import { getNeonClient } from '@/lib/db/client';
import { extractRows } from '@/lib/db/utils';
import { isMissingTableOrColumnError } from '@/types/database';

const KEY = 'library_maintenance';

export async function getLibraryMaintenance(): Promise<LibraryMaintenance> {
    try {
        const rows = extractRows<LibraryMaintenance>(await getNeonClient().query(
            `SELECT boolean_value AS enabled, COALESCE(text_value, '') AS message
             FROM site_settings WHERE setting_key = $1`,
            [KEY]
        ));
        return rows[0] ?? DEFAULT_LIBRARY_MAINTENANCE;
    } catch (error) {
        if (isMissingTableOrColumnError(error)) return DEFAULT_LIBRARY_MAINTENANCE;
        throw error;
    }
}

export async function updateLibraryMaintenance({ enabled, message }: LibraryMaintenance) {
    const text = message.trim();
    try {
        await getNeonClient().query(
            `INSERT INTO site_settings (setting_key, boolean_value, text_value)
             VALUES ($1, $2, $3)
             ON CONFLICT (setting_key) DO UPDATE SET
                boolean_value = EXCLUDED.boolean_value,
                text_value = EXCLUDED.text_value,
                updated_at = CURRENT_TIMESTAMP`,
            [KEY, enabled, text]
        );
        return { enabled, message: text };
    } catch (error) {
        // Keep unrelated page settings editable during migration rollout.
        if (!enabled && !text && isMissingTableOrColumnError(error)) return DEFAULT_LIBRARY_MAINTENANCE;
        throw error;
    }
}
