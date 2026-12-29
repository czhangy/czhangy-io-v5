'use client';

import { useRouter } from 'next/navigation';
import FileForm from '@/components/files/FileForm/FileForm';
import { CreateFileParams, FileEntry } from '@/lib/static/types';
import FileHelpers from '@/lib/utils/FileHelpers';

type EditFileFormProps = {
    entry: FileEntry;
};

const EditFileForm: React.FC<EditFileFormProps> = ({ entry }) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const router = useRouter();

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleSubmit = async (values: CreateFileParams): Promise<void> => {
        await FileHelpers.update(entry.id, values);
        router.push(`/files?file=${entry.slug}`);
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <FileForm
            submitLabel="Save"
            backHref={`/files?file=${entry.slug}`}
            initialValues={{
                title: entry.title,
                tags: entry.tags,
                body: entry.body,
            }}
            onSubmit={handleSubmit}
        />
    );
};

export default EditFileForm;
