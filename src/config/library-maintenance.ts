export type LibraryMaintenance = {
    enabled: boolean;
    message: string;
};

export const DEFAULT_LIBRARY_MAINTENANCE: LibraryMaintenance = { enabled: false, message: '' };
export const DEFAULT_MAINTENANCE_MESSAGE = 'La biblioteca è in manutenzione. Torna a trovarci presto!';

export function isLibraryMaintenance(value: unknown): value is LibraryMaintenance {
    return typeof value === 'object' && value !== null
        && 'enabled' in value && typeof value.enabled === 'boolean'
        && 'message' in value && typeof value.message === 'string';
}
