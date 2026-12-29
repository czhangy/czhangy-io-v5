import { notFound } from 'next/navigation';
import FilesLayout from '@/components/files/FilesLayout/FilesLayout';
import { prisma } from '@/lib/static/prisma';
import { FileEntry } from '@/lib/static/types';
import FileHelpers from '@/lib/utils/FileHelpers';
import EditFileForm from './EditFileForm/EditFileForm';

type EditFilePageProps = {
    slug: string;
};

const EditFilePage = async ({ slug }: EditFilePageProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const record = await prisma.files.findUnique({ where: { slug } });

    if (!record) notFound();

    const entry: FileEntry = FileHelpers.fromRecord(record);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <FilesLayout title="EDIT FILE">
            <EditFileForm entry={entry} />
        </FilesLayout>
    );
};

export default EditFilePage;
