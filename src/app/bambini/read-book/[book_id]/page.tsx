import ClientReadBookPage from '@/app/read-book/[book_id]/ClientReadBookPage';
import { loadReaderPageData } from '@/lib/reader-page-data';

export default async function KidsReadBookPage({ params }: { params: Promise<{ book_id: string }> }) {
    const { book_id } = await params;
    const { book, bookId, initialPage } = await loadReaderPageData(book_id, 'Racconti per bambini');

    return <ClientReadBookPage book={book} bookId={bookId} initialPage={initialPage} variant="kids" />;
}
