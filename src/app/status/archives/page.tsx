import type { Metadata } from 'next';
import ArchivesPage from '@/components/archives/ArchivesPage';

export const metadata: Metadata = { title: 'Archives' };

type ArchivesProps = {
    searchParams: Promise<{ title?: string }>;
};

export default async function Archives({ searchParams }: ArchivesProps) {
    const { title } = await searchParams;

    return <ArchivesPage linkedId={title ? Number(title) : null} />;
}
