import { notFound } from 'next/navigation';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { prisma } from '@/lib/static/prisma';
import { FileEntry } from '@/lib/static/types';
import FileHelpers from '@/lib/utils/FileHelpers';
import EditFileForm from './EditFileForm/EditFileForm';
import styles from './EditFilePage.module.scss';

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
        <div className={styles['edit-file-page']}>
            <div className={styles.content}>
                <GlitchText text="EDIT FILE" className={styles.title} />
                <EditFileForm entry={entry} />
            </div>
        </div>
    );
};

export default EditFilePage;
