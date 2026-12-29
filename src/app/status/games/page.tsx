import type { Metadata } from 'next';
import GamesPage from '@/components/games/GamesPage';

export const metadata: Metadata = { title: 'Games' };

type GamesProps = {
    searchParams: Promise<{ game?: string }>;
};

export default async function Games({ searchParams }: GamesProps) {
    const { game } = await searchParams;

    return <GamesPage linkedId={game ? Number(game) : null} />;
}
