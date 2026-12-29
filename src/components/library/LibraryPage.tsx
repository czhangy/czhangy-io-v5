import DriftingBackground from '@/components/common/DriftingBackground/DriftingBackground';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { prisma } from '@/lib/static/prisma';
import { Book } from '@/lib/static/types';
import LibraryContent from './LibraryContent/LibraryContent';
import styles from './LibraryPage.module.scss';

type LibraryPageProps = {
    // The entry to open on arrival
    linkedId: number | null;
};

const LibraryPage = async ({ linkedId }: LibraryPageProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const records = await prisma.books.findMany({
        orderBy: { name: 'asc' },
    });

    const entries: Book[] = records
        .map((r) => ({
            id: r.id,
            name: r.name,
            author: r.author,
            cover: r.cover,
            genres: r.genres,
            addedAt: r.addedAt.toISOString(),
        }))
        .sort((a, b) =>
            a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['library-page']}>
            <DriftingBackground className={styles.books} />
            <div className={styles.content}>
                <GlitchText text="LIBRARY" className={styles.title} />
                <LibraryContent initialEntries={entries} linkedId={linkedId} />
            </div>
        </div>
    );
};

export default LibraryPage;
