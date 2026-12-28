import GlitchText from '@/components/common/GlitchText/GlitchText';
import { FILE_DRAFT_ID } from '@/lib/static/constants';
import { prisma } from '@/lib/static/prisma';
import { CreateFileParams } from '@/lib/static/types';
import NewFileForm from './NewFileForm/NewFileForm';
import styles from './NewFilePage.module.scss';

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
        <div className={styles['new-file-page']}>
            <div className={styles.content}>
                <GlitchText text="NEW FILE" className={styles.title} />
                <NewFileForm initialValues={initialValues} />
            </div>
        </div>
    );
};

export default NewFilePage;
