// src/config/kids.ts
import type { BookGenre } from '@/lib/book-genres';

/** Genre that places a book in the kids library (`/bambini`). */
export const KIDS_GENRE: BookGenre = 'Racconti per bambini';

/** Corneli Giramondo artwork. Replace this file (or the path) with the final illustration. */
export const CORNELI_IMAGE = '/bambini/corneli.svg';

export const KIDS_ROUTES = {
    library: '/bambini',
    reader: (bookId: string) => `/bambini/read-book/${bookId}`,
} as const;
