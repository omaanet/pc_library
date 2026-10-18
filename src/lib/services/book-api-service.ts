import type { BookGenre } from '@/lib/book-genres';
import type { BookResponse } from '@/types';
import type { LibraryFilters } from '@/types/context';
import type { BookSortPreset } from '@/lib/book-sort';
import { SITE_CONFIG } from '@/config/site-config';

export interface FetchBooksParams {
  genre?: BookGenre;
  page?: number;
  perPage: number;
  sortPreset?: BookSortPreset;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  displayPreviews: number;
  filters?: LibraryFilters;
}

/**
 * Service layer for book API operations.
 * Centralizes all /api/books API calls and URL parameter construction.
 */
export const bookApiService = {
  /**
   * Builds URL search parameters for book API requests
   */
  buildParams(params: FetchBooksParams): URLSearchParams {
    const {
      page = SITE_CONFIG.PAGINATION.DEFAULT_PAGE,
      perPage,
      sortPreset,
      sortBy,
      sortOrder,
      displayPreviews,
      filters = {},
    } = params;

    const urlParams = new URLSearchParams({
      page: page.toString(),
      perPage: perPage.toString(),
      displayPreviews: displayPreviews.toString(),
      isVisible: '1',
    });
    if (params.genre) urlParams.set('genre', params.genre);

    if (sortPreset) {
      urlParams.set('sortPreset', sortPreset);
    }
    if (sortBy) {
      urlParams.set('sortBy', sortBy);
    }
    if (sortOrder) {
      urlParams.set('sortOrder', sortOrder);
    }

    // Add filter parameters if they exist
    if (filters.search) {
      urlParams.append('search', filters.search);
    }
    if (filters.hasAudio !== undefined) {
      urlParams.append('hasAudio', filters.hasAudio.toString());
    }

    return urlParams;
  },

  /**
   * Fetches books from the API
   * 
   * @param params - Request parameters
   * @returns Promise resolving to BookResponse
   * @throws Error if the request fails
   */
  async fetchBooks(params: FetchBooksParams, signal?: AbortSignal): Promise<BookResponse> {
    const urlParams = this.buildParams(params);
    const response = await fetch(`/api/books?${urlParams}`, { cache: 'no-store', signal });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Searches for books with a specific search term
   * 
   * @param params - Request parameters including search term in filters
   * @returns Promise resolving to BookResponse
   */
  async searchBooks(params: FetchBooksParams): Promise<BookResponse> {
    return this.fetchBooks({ ...params, page: 1 });
  },

  /**
   * Loads more books for pagination
   * 
   * @param params - Request parameters with incremented page number
   * @returns Promise resolving to BookResponse
   */
  async loadMoreBooks(params: FetchBooksParams): Promise<BookResponse> {
    return this.fetchBooks(params);
  },

};
