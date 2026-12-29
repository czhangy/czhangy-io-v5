import DriftingBackground from '@/components/common/DriftingBackground/DriftingBackground';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { prisma } from '@/lib/static/prisma';
import { Content } from '@/lib/static/types';
import ArchivesContent from './ArchivesContent/ArchivesContent';
import styles from './ArchivesPage.module.scss';

type ArchivesPageProps = {
    // The entry to open on arrival
    linkedId: number | null;
};

const ArchivesPage = async ({ linkedId }: ArchivesPageProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const records = await prisma.content.findMany({
        orderBy: { name: 'asc' },
    });

    const entries: Content[] = records
        .map((r) => ({
            ...r,
            mediaType: r.mediaType as 'movie' | 'tv',
            addedAt: r.addedAt.toISOString(),
        }))
        .sort((a, b) =>
            a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['archives-page']}>
            <DriftingBackground className={styles.film} />
            <div className={styles.content}>
                <GlitchText text="ARCHIVES" className={styles.title} />
                <ArchivesContent initialEntries={entries} linkedId={linkedId} />
            </div>
        </div>
    );
};

export default ArchivesPage;
