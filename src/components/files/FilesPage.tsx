import DriftingBackground from '@/components/common/DriftingBackground/DriftingBackground';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { prisma } from '@/lib/static/prisma';
import { FileEntry } from '@/lib/static/types';
import FileHelpers from '@/lib/utils/FileHelpers';
import FilesContent from './FilesContent/FilesContent';
import styles from './FilesPage.module.scss';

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
        <div className={styles['files-page']}>
            <DriftingBackground className={styles.documents} />
            <div className={styles.content}>
                <GlitchText text="FILES" className={styles.title} />
                <FilesContent initialEntries={entries} initialSlug={file} />
            </div>
        </div>
    );
};

export default FilesPage;
