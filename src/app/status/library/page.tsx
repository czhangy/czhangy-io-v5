import type { Metadata } from 'next';
import LibraryPage from '@/components/library/LibraryPage';

export const metadata: Metadata = { title: 'Library' };

type LibraryProps = {
    searchParams: Promise<{ book?: string }>;
};

export default async function Library({ searchParams }: LibraryProps) {
    const { book } = await searchParams;

    return <LibraryPage linkedId={book ? Number(book) : null} />;
}
