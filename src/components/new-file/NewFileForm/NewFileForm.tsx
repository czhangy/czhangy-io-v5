'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import FileForm from '@/components/files/FileForm/FileForm';
import { CreateFileParams } from '@/lib/static/types';
import FileHelpers from '@/lib/utils/FileHelpers';

type NewFileFormProps = {
    initialValues?: Partial<CreateFileParams>;
};

const NewFileForm: React.FC<NewFileFormProps> = ({ initialValues }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const AUTOSAVE_INTERVAL_MS = 60 * 1000;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const router = useRouter();

    const draftRef = useRef<CreateFileParams>({
        title: initialValues?.title ?? '',
        tags: initialValues?.tags ?? [],
        body: initialValues?.body ?? '',
    });

    const handleChange = useCallback((values: CreateFileParams): void => {
        draftRef.current = values;
    }, []);

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        const intervalId = setInterval(() => {
            const { title, body } = draftRef.current;
            if (!title.trim() && !body.trim()) return;

            void FileHelpers.saveDraft(draftRef.current);
        }, AUTOSAVE_INTERVAL_MS);

        return () => clearInterval(intervalId);
    }, [AUTOSAVE_INTERVAL_MS]);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleSubmit = async (values: CreateFileParams): Promise<void> => {
        await FileHelpers.create(values);
        await FileHelpers.deleteDraft();
        router.push('/files');
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <FileForm
            submitLabel="Publish"
            backHref="/files"
            initialValues={initialValues}
            onSubmit={handleSubmit}
            onChange={handleChange}
        />
    );
};

export default NewFileForm;
