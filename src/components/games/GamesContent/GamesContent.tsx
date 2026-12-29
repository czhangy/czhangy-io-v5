'use client';

import { useState } from 'react';
import Controls from '@/components/common/Controls/Controls';
import Pagination from '@/components/common/Pagination/Pagination';
import { useSession } from '@/lib/context/SessionContext';
import { Game } from '@/lib/static/types';
import GameHelpers from '@/lib/utils/GameHelpers';
import StringHelpers from '@/lib/utils/StringHelpers';
import AddGameModal from './AddGameModal/AddGameModal';
import EditGameModal from './EditGameModal/EditGameModal';
import GameListItem from './GameListItem/GameListItem';
import styles from './GamesContent.module.scss';

type GamesContentProps = {
    initialGames: Game[];
    highlightedGame: Game | null;
};

const GamesContent: React.FC<GamesContentProps> = ({
    initialGames,
    highlightedGame,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const ITEMS_PER_PAGE: number = 10;
    const HIGHLIGHT_LABEL: string = 'CURRENTLY PLAYING';

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [games, setGames] = useState<Game[]>(initialGames);
    const [page, setPage] = useState<number>(1);
    const [editingGame, setEditingGame] = useState<Game | null>(null);
    const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [highlightedId, setHighlightedId] = useState<number | null>(
        highlightedGame?.id ?? null
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleAdd = (game: Game): void => {
        const nextGames = [...games, game].sort((a, b) => {
            const ratingDiff = b.rating - a.rating;
            return ratingDiff !== 0 ? ratingDiff : a.name.localeCompare(b.name);
        });
        const index = nextGames.findIndex((g) => g.id === game.id);
        setGames(nextGames);
        setPage(Math.floor(index / ITEMS_PER_PAGE) + 1);
    };

    const handleUpdate = (updated: Game): void => {
        setGames((prev) =>
            prev
                .map((g) => (g.id === updated.id ? updated : g))
                .sort((a, b) => {
                    const ratingDiff = b.rating - a.rating;
                    return ratingDiff !== 0
                        ? ratingDiff
                        : a.name.localeCompare(b.name);
                })
        );
        setEditingGame(null);
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await GameHelpers.delete(id);
        if (!success) return;
        const nextGames = games.filter((g) => g.id !== id);
        const newTotalPages = Math.max(
            1,
            Math.ceil(filterGames(nextGames).length / ITEMS_PER_PAGE)
        );
        setGames(nextGames);
        setPage((p) => Math.min(p, newTotalPages));
        if (id === highlightedId) setHighlightedId(null);
    };

    const handleSearchChange = (value: string): void => {
        setSearchQuery(value);
        setPage(1);
    };

    const handlePrevPage = (): void => {
        setPage((p) => p - 1);
    };

    const handleNextPage = (): void => {
        setPage((p) => p + 1);
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const filterGames = (list: Game[]): Game[] => {
        const foldedQuery = StringHelpers.foldForSearch(searchQuery);
        return list.filter(
            (g) =>
                g.id !== highlightedId &&
                StringHelpers.foldForSearch(g.name).includes(foldedQuery)
        );
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    const spotlightGame: Game | null =
        games.find((g) => g.id === highlightedId) ?? null;

    const filteredGames: Game[] = filterGames(games);

    const totalPages: number = Math.max(
        1,
        Math.ceil(filteredGames.length / ITEMS_PER_PAGE)
    );

    const paginatedGames: Game[] = filteredGames.slice(
        (page - 1) * ITEMS_PER_PAGE,
        page * ITEMS_PER_PAGE
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['games-content']}>
            <Controls
                backLink={{ href: '/', label: '← Back to Home' }}
                search={{
                    value: searchQuery,
                    placeholder: 'Search games...',
                    onChange: handleSearchChange,
                }}
                add={{
                    label: 'Add Game',
                    isAdmin,
                    onClick: () => setIsAddOpen(true),
                }}
                pagination={{
                    page,
                    totalPages,
                    onPrev: handlePrevPage,
                    onNext: handleNextPage,
                }}
            >
                {isAddOpen ? (
                    <AddGameModal
                        onClose={() => setIsAddOpen(false)}
                        onAdd={handleAdd}
                    />
                ) : null}
            </Controls>
            {spotlightGame ? (
                <ul className={styles.spotlight}>
                    <GameListItem
                        game={spotlightGame}
                        searchQuery={searchQuery}
                        isAdmin={isAdmin}
                        onEdit={() => setEditingGame(spotlightGame)}
                        onDelete={() => handleDelete(spotlightGame.id)}
                        highlightLabel={HIGHLIGHT_LABEL}
                    />
                </ul>
            ) : null}
            <ul className={styles.list}>
                {paginatedGames.map((game) => (
                    <GameListItem
                        key={game.id}
                        game={game}
                        searchQuery={searchQuery}
                        isAdmin={isAdmin}
                        onEdit={() => setEditingGame(game)}
                        onDelete={() => handleDelete(game.id)}
                    />
                ))}
            </ul>
            <div className={styles.pagination}>
                <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPrev={handlePrevPage}
                    onNext={handleNextPage}
                />
            </div>
            {editingGame ? (
                <EditGameModal
                    game={editingGame}
                    onClose={() => setEditingGame(null)}
                    onEdit={handleUpdate}
                />
            ) : null}
        </div>
    );
};

export default GamesContent;
