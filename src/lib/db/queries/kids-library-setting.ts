import { DEFAULT_KIDS_LIBRARY_ENABLED } from '@/config/kids';
import { getNeonClient } from '@/lib/db/client';
import { extractRows } from '@/lib/db/utils';
import { isMissingTableOrColumnError } from '@/types/database';

const KIDS_LIBRARY_SETTING_KEY = 'kids_library_enabled';

type KidsLibrarySettingRow = {
    booleanValue: boolean | null;
};

/** Whether the kids library (`/bambini`) and its Home entrance are open to visitors. */
export async function getKidsLibraryEnabled(): Promise<boolean> {
    try {
        const rows = extractRows<KidsLibrarySettingRow>(await getNeonClient().query(
            `SELECT boolean_value AS "booleanValue"
             FROM site_settings
             WHERE setting_key = $1`,
            [KIDS_LIBRARY_SETTING_KEY]
        ));

        const value = rows[0]?.booleanValue;
        if (value === undefined || value === null) return DEFAULT_KIDS_LIBRARY_ENABLED;
        return Boolean(value);
    } catch (error) {
        if (isMissingTableOrColumnError(error)) return DEFAULT_KIDS_LIBRARY_ENABLED;
        throw error;
    }
}

export async function updateKidsLibraryEnabled(enabled: boolean): Promise<boolean> {
    await getNeonClient().query(
        `INSERT INTO site_settings (setting_key, boolean_value, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (setting_key) DO UPDATE SET
            boolean_value = EXCLUDED.boolean_value,
            updated_at = CURRENT_TIMESTAMP`,
        [KIDS_LIBRARY_SETTING_KEY, enabled]
    );

    return enabled;
}
