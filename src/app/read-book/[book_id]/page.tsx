import ClientReadBookPage from './ClientReadBookPage';
import { loadReaderPageData } from '@/lib/reader-page-data';

export default async function ReadBookPage({ params }: { params: Promise<{ book_id: string }> }) {
    const { book_id } = await params;
    const { book, bookId, initialPage } = await loadReaderPageData(book_id);

    return <ClientReadBookPage book={book} bookId={bookId} initialPage={initialPage} />;
}
