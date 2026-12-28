import type { Metadata } from 'next';
import NewFilePage from '@/components/new-file/NewFilePage';

export const metadata: Metadata = { title: 'New File' };

export default function NewFile() {
    return <NewFilePage />;
}
