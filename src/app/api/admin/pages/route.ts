import { isLibraryMaintenance } from '@/config/library-maintenance';
import { getLibraryMaintenance, updateLibraryMaintenance } from '@/lib/db/queries/library-maintenance';
import { NextRequest, NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/admin-auth';
import { getManagedPages, updateManagedPages, validateManagedPageUpdates } from '@/lib/db/queries/managed-pages';
import { ApiError, handleApiError, HttpStatus } from '@/lib/api-error-handler';
import { withCSRFProtection } from '@/lib/csrf-middleware';
import { isBookAccessSettings } from '@/config/book-access';
import {
    getBookAccessSettings,
    updateBookAccessSettings,
} from '@/lib/db/queries/book-access-settings';
import { isBookDialogTemplate } from '@/config/book-dialog-template';
import {
    getBookDialogTemplate,
    updateBookDialogTemplate,
} from '@/lib/db/queries/book-dialog-template';
import {
    getKidsLibraryEnabled,
    updateKidsLibraryEnabled,
} from '@/lib/db/queries/kids-library-setting';

export async function GET() {
    try {
        await requireSuperAdmin();
        const [pages, bookAccess, bookDialogTemplate, kidsLibraryEnabled, libraryMaintenance] = await Promise.all([
            getManagedPages(),
            getBookAccessSettings(),
            getBookDialogTemplate(),
            getKidsLibraryEnabled(),
            getLibraryMaintenance(),
        ]);
        return NextResponse.json(
            { pages, bookAccess, bookDialogTemplate, kidsLibraryEnabled, libraryMaintenance },
            { headers: { 'Cache-Control': 'private, no-store' } }
        );
    } catch (error) {
        return handleApiError(error, 'Impossibile caricare le pagine', HttpStatus.INTERNAL_SERVER_ERROR);
    }
}

export const PATCH = withCSRFProtection(async function PATCH(request: NextRequest) {
    try {
        await requireSuperAdmin();
        const body = await request.json();
        const updates = validateManagedPageUpdates(body?.pages);
        if (
            !updates
            || !isBookAccessSettings(body?.bookAccess)
            || !isBookDialogTemplate(body?.bookDialogTemplate)
            || !isLibraryMaintenance(body?.libraryMaintenance)
            || typeof body?.kidsLibraryEnabled !== 'boolean'
        ) {
            throw new ApiError(HttpStatus.BAD_REQUEST, 'Configurazione pagine non valida');
        }
        const libraryMaintenance = await updateLibraryMaintenance(body.libraryMaintenance);
        const pages = await updateManagedPages(updates);
        const bookAccess = await updateBookAccessSettings(body.bookAccess);
        const bookDialogTemplate = await updateBookDialogTemplate(body.bookDialogTemplate);
        const kidsLibraryEnabled = await updateKidsLibraryEnabled(body.kidsLibraryEnabled);
        return NextResponse.json({ pages, bookAccess, bookDialogTemplate, kidsLibraryEnabled, libraryMaintenance });
    } catch (error) {
        return handleApiError(error, 'Impossibile salvare le pagine', HttpStatus.INTERNAL_SERVER_ERROR);
    }
});
