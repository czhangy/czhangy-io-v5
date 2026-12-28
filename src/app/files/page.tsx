import type { Metadata } from 'next';
import FilesPage from '@/components/files/FilesPage';

export const metadata: Metadata = { title: 'Files' };

type FilesProps = {
    searchParams: Promise<{ file?: string }>;
};

export default async function Files({ searchParams }: FilesProps) {
    const { file } = await searchParams;
    return <FilesPage file={file} />;
}
