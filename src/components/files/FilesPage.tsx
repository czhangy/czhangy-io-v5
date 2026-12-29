import FilesLayout from '@/components/files/FilesLayout/FilesLayout';
import { prisma } from '@/lib/static/prisma';
import { FileEntry } from '@/lib/static/types';
import FileHelpers from '@/lib/utils/FileHelpers';
import FilesContent from './FilesContent/FilesContent';

type FilesPageProps = {
    file?: string;
};

const FilesPage = async ({ file }: FilesPageProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const records = await prisma.files.findMany({
        orderBy: { createdAt: 'desc' },
    });

    const entries: FileEntry[] = records.map(FileHelpers.fromRecord);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <FilesLayout title="FILES">
            <FilesContent initialEntries={entries} initialSlug={file} />
        </FilesLayout>
    );
};

export default FilesPage;
