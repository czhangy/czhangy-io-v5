import DriftingBackground from '@/components/common/DriftingBackground/DriftingBackground';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { prisma } from '@/lib/static/prisma';
import { Game } from '@/lib/static/types';
import GamesContent from './GamesContent/GamesContent';
import styles from './GamesPage.module.scss';

type GamesPageProps = {
    // The game to arrive with in the console
    linkedId: number | null;
};

const GamesPage = async ({ linkedId }: GamesPageProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const records = await prisma.games.findMany({
        orderBy: [{ rating: 'desc' }, { name: 'asc' }],
    });
    const games: Game[] = records.map((g) => ({
        id: g.id,
        name: g.name,
        genre: g.genre,
        icon: g.icon,
        rating: g.rating,
    }));

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['games-page']}>
            <DriftingBackground className={styles.icons} />
            <div className={styles.content}>
                <GlitchText text="GAMES" className={styles.title} />
                <GamesContent initialGames={games} linkedId={linkedId} />
            </div>
        </div>
    );
};

export default GamesPage;
