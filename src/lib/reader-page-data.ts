import { notFound } from 'next/navigation';
import { getBookById, getBookmarksForBook } from '@/lib/db';
import { getCurrentSessionUser } from '@/lib/auth-utils';
import { canAccessReading } from '@/lib/book-visibility';
import { getBookAccessSettings } from '@/lib/db/queries/book-access-settings';
import type { BookGenre } from '@/lib/book-genres';

async function getInitialReaderPage(bookId: string, totalPages: number): Promise<number> {
    try {
        const user = await getCurrentSessionUser();
        if (!user) return 1;
        const bookmarks = await getBookmarksForBook(user.id, bookId);
        const pageNumber = bookmarks.reader?.pageNumber;

        if (!pageNumber || pageNumber < 1) return 1;
        return Math.min(pageNumber, totalPages);
    } catch (error) {
        console.error('Failed to resolve initial reader bookmark:', error);
        return 1;
    }
}

/** Shared access checks for the general and kids reader routes; calls notFound() when denied. */
export async function loadReaderPageData(bookId: string, requiredGenre?: BookGenre) {
    if (typeof bookId !== 'string' || bookId.length < 6 || !bookId.startsWith('book-')) {
        notFound();
    }

    const [book, user, bookAccess] = await Promise.all([
        getBookById(bookId),
        getCurrentSessionUser(),
        getBookAccessSettings(),
    ]);
    if (
        !book
        || !canAccessReading(book, !!user?.isAdmin)
        || (bookAccess.requireAuthenticationForBookAccess && !user)
        || (requiredGenre && !book.genres?.includes(requiredGenre))
    ) {
        notFound();
    }
    const initialPage = await getInitialReaderPage(bookId, book.pagesCount || 1);
    return { book, bookId, initialPage };
}
