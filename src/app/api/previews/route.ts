import { NextResponse } from 'next/server';
import { getPublicPreviews } from '@/lib/db/queries/book-previews';
import { publicPreview } from '@/lib/book-preview';
import { handleApiError, ApiError } from '@/lib/api-error-handler';
import { BOOK_GENRES, type BookGenre } from '@/lib/book-genres';

export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
    try {
        const requested = new URL(request.url).searchParams.get('genre');
        if (requested !== null && !BOOK_GENRES.includes(requested as BookGenre)) throw new ApiError(400, 'Genere non valido');
        const previews = await getPublicPreviews((requested ?? undefined) as BookGenre | undefined);
        return NextResponse.json({ previews: previews.map(publicPreview) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) { return handleApiError(error, 'Impossibile caricare le anteprime'); }
}
