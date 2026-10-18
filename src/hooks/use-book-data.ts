import type { BookGenre } from '@/lib/book-genres';
import { useState, useEffect, useCallback, useRef } from 'react';
import type { Book, BookResponse } from '@/types';
import type { BookSortPreset } from '@/lib/book-sort';
import { bookApiService } from '@/lib/services/book-api-service';

export interface UseBookDataParams {
  genre?: BookGenre;
  displayPreviews: number;
  sortPreset: BookSortPreset;
  initialBooks?: Book[];
  initialBooksLoadedVersion?: number;
  booksCacheVersion?: number;
  onBooksLoaded?: (books: Book[], loadedVersion: number) => void;
  onError?: (message: string) => void;
}

export interface UseBookDataReturn {
  books: Book[];
  isLoading: boolean;
  isInitialLoad: boolean;
  error: Error | null;
  pagination: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
  retry: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Custom hook for managing book data fetching, pagination, and error handling.
 * 
 * @param params - Configuration object containing display preferences, filters, sort, and pagination settings
 * @returns Object containing books data, loading states, pagination info, and action handlers
 * 
 * @example
 * ```tsx
 * const { books, isLoading, loadMore, retry } = useBookData({
 *   displayPreviews: 0,
 *   filters: { search: 'fantasy', hasAudio: true },
 *   sort: { by: 'title', order: 'asc' },
 *   perPage: 10,
 *   onError: (msg) => toast({ title: 'Error', description: msg })
 * });
 * ```
 */
export function useBookData({
  genre,
  displayPreviews,
  sortPreset,
  initialBooks = [],
  initialBooksLoadedVersion = 0,
  booksCacheVersion = 0,
  onBooksLoaded,
  onError,
}: UseBookDataParams): UseBookDataReturn {
  const hasInitialBooks = initialBooks.length > 0 && initialBooksLoadedVersion >= booksCacheVersion;
  const [books, setBooks] = useState<Book[]>(hasInitialBooks ? initialBooks : []);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(!hasInitialBooks);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    perPage: 10,
    total: 0,
    totalPages: 0,
  });

  const activeRequestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const seededFromCacheRef = useRef(hasInitialBooks);
  useEffect(() => () => { activeRequestIdRef.current++; controllerRef.current?.abort(); }, []);

  /**
   * Fetches books from the API using the book API service
   */
  const fetchBooks = useCallback(
    async () => {
      const requestId = ++activeRequestIdRef.current;
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      const loadedVersion = booksCacheVersion;

      try {
        setIsLoading(true);

        // Use the centralized API service
        const data: BookResponse = await bookApiService.fetchBooks({
          page: 1,
          perPage: -1,
          sortPreset,
          displayPreviews,
          genre,
        }, controller.signal);

        if (requestId !== activeRequestIdRef.current) {
          return;
        }

        setBooks(data.books);
        onBooksLoaded?.(data.books, loadedVersion);

        if (data.pagination) {
          setPagination({
            page: data.pagination.page,
            perPage: data.pagination.perPage,
            total: data.pagination.total,
            totalPages:
              data.pagination.totalPages ||
              Math.ceil(data.pagination.total / data.pagination.perPage),
          });
        }

        setError(null);
      } catch (err) {
        if (requestId !== activeRequestIdRef.current) {
          return;
        }

        const errorObj = err instanceof Error ? err : new Error('Failed to fetch books');
        setError(errorObj);
        if (onError) {
          onError('Failed to load books. Please try again.');
        }
      } finally {
        if (requestId === activeRequestIdRef.current) {
          setIsLoading(false);
          setIsInitialLoad(false);
        }
      }
    },
    [booksCacheVersion, displayPreviews, genre, sortPreset, onBooksLoaded, onError]
  );

  /**
   * Retry loading books after an error
   */
  const retry = useCallback(async () => {
    setError(null);
    await fetchBooks();
  }, [fetchBooks]);

  const refresh = useCallback(async () => {
    await fetchBooks();
  }, [fetchBooks]);

  // Initial load and reload when dependencies change
  useEffect(() => {
    // Skip fetch on server-side rendering
    if (typeof window === 'undefined') return;

    if (seededFromCacheRef.current) {
      seededFromCacheRef.current = false;
      return;
    }

    fetchBooks();
    return () => { activeRequestIdRef.current++; controllerRef.current?.abort(); };
  }, [booksCacheVersion, displayPreviews, sortPreset, fetchBooks]);

  return {
    books,
    isLoading,
    isInitialLoad,
    error,
    pagination,
    retry,
    refresh,
  };
}
