import type { Metadata } from 'next';
import EditFilePage from '@/components/edit-file/EditFilePage';

export const metadata: Metadata = { title: 'Edit File' };

type EditFileRouteProps = {
    params: Promise<{ slug: string }>;
};

export default async function EditFile({ params }: EditFileRouteProps) {
    const { slug } = await params;
    return <EditFilePage slug={slug} />;
}
