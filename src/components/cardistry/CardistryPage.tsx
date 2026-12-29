import DriftingBackground from '@/components/common/DriftingBackground/DriftingBackground';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { prisma } from '@/lib/static/prisma';
import { Move } from '@/lib/static/types';
import CardistryContent from './CardistryContent/CardistryContent';
import styles from './CardistryPage.module.scss';

type CardistryPageProps = {
    // Arrives at the highlighted card rather than the tuck box
    opensOnHighlight: boolean;
};

const CardistryPage = async ({ opensOnHighlight }: CardistryPageProps) => {
    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const fetchHighlightedId = async (): Promise<number | null> => {
        try {
            const item = await prisma.highlights.findUnique({
                where: { key: 'move' },
            });
            return item ? Number(item.value) : null;
        } catch {
            return null;
        }
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const [records, highlightedId] = await Promise.all([
        prisma.moves.findMany({ orderBy: { createdAt: 'asc' } }),
        fetchHighlightedId(),
    ]);

    const moves: Move[] = records.map((r) => ({
        id: r.id,
        name: r.name,
        type: r.type,
        tutorial: r.tutorial,
        notes: r.notes,
        count: r.count,
        createdAt: r.createdAt.toISOString(),
    }));
    const highlightedMove: Move | null =
        moves.find((m) => m.id === highlightedId) ?? null;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['cardistry-page']}>
            <DriftingBackground className={styles.suits} />
            <div className={styles.content}>
                <GlitchText text="CARDING" className={styles.title} />
                <CardistryContent
                    initialMoves={moves}
                    highlightedMove={highlightedMove}
                    opensOnHighlight={opensOnHighlight}
                />
            </div>
        </div>
    );
};

export default CardistryPage;
