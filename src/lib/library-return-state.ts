'use client';

import type { Book } from '@/types';
import type { LibraryFilters, LibrarySort, ViewMode } from '@/types/context';

const STORAGE_KEY = 'bookLibrary_readerReturnState';
const VISIBLE_COUNT_KEY = 'bookLibrary_generalVisibleCount';

export interface LibraryReturnState {
    scrollY?: number;
    visibleCount?: number;
    selectedBookId: Book['id'];
    filters: LibraryFilters;
    sort: LibrarySort;
    viewMode: ViewMode;
    createdAt: number;
}

export function saveLibraryReturnState(state: Omit<LibraryReturnState, 'createdAt'>): void {
    if (typeof window === 'undefined') return;

    try {
        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                ...state,
                scrollY: window.scrollY,
                visibleCount: Number(sessionStorage.getItem(VISIBLE_COUNT_KEY)) || undefined,
                createdAt: Date.now(),
            })
        );
    } catch {
        // Navigation should still work if storage is unavailable.
    }
}

export function saveLibraryVisibleCount(count: number): void {
    if (typeof window === 'undefined') return;
    try { sessionStorage.setItem(VISIBLE_COUNT_KEY, String(count)); } catch { /* Optional return-state persistence. */ }
}

export function readLibraryReturnState(): LibraryReturnState | null {
    if (typeof window === 'undefined') return null;

    try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (!stored) return null;

        const parsed = JSON.parse(stored) as Partial<LibraryReturnState>;
        if (!parsed.selectedBookId || !parsed.filters || !parsed.sort || !parsed.viewMode) {
            return null;
        }

        return parsed as LibraryReturnState;
    } catch {
        return null;
    }
}

export function clearLibraryReturnState(): void {
    if (typeof window === 'undefined') return;

    try {
        sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignore storage cleanup failures.
    }
}
