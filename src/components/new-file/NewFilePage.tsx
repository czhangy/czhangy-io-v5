import FilesLayout from '@/components/files/FilesLayout/FilesLayout';
import { FILE_DRAFT_ID } from '@/lib/static/constants';
import { prisma } from '@/lib/static/prisma';
import { CreateFileParams } from '@/lib/static/types';
import NewFileForm from './NewFileForm/NewFileForm';

const NewFilePage = async () => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const draft = await prisma.fileDraft.findUnique({
        where: { id: FILE_DRAFT_ID },
    });

    const initialValues: Partial<CreateFileParams> | undefined = draft
        ? { title: draft.title, tags: draft.tags, body: draft.body }
        : undefined;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <FilesLayout title="NEW FILE">
            <NewFileForm initialValues={initialValues} />
        </FilesLayout>
    );
};

export default NewFilePage;
