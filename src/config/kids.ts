// src/config/kids.ts
import type { BookGenre } from '@/lib/book-genres';

/** Genre that places a book in the kids library (`/bambini`). */
export const KIDS_GENRE: BookGenre = 'Racconti per bambini';

/** Used when the `kids_library_enabled` site setting has never been saved. */
export const DEFAULT_KIDS_LIBRARY_ENABLED = true;

/** Optimized, transparent Cornelio Giramondo storybook illustration. */
export const CORNELI_IMAGE = '/bambini/cornelio-giramondo.webp';

/** Head-and-shoulders crop of the same illustration (297x264), used by the Home entrance. */
export const CORNELI_BUST_IMAGE = '/bambini/cornelio-busto.webp';

export const KIDS_ROUTES = {
    library: '/bambini',
    reader: (bookId: string) => `/bambini/read-book/${bookId}`,
} as const;
