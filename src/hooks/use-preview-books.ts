'use client';
import { useQuery } from '@tanstack/react-query';
import type { BookGenre } from '@/lib/book-genres';
import { fetchPreviews } from '@/lib/services/preview-api-service';

export function usePreviewBooks(genre?: BookGenre) {
    const query = useQuery({ queryKey: ['book-previews', genre ?? 'all'], queryFn: ({ signal }) => fetchPreviews(signal, genre), staleTime: 0 });
    return { previews: query.data || [], loading: query.isPending, error: query.error?.message, retry: () => query.refetch() };
}
