'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Controls from '@/components/common/Controls/Controls';
import Dropdown from '@/components/common/Dropdown/Dropdown';
import Pagination from '@/components/common/Pagination/Pagination';
import { useSession } from '@/lib/context/SessionContext';
import { Key } from '@/lib/static/enums';
import { Game } from '@/lib/static/types';
import ChimeHelpers from '@/lib/utils/ChimeHelpers';
import GameHelpers from '@/lib/utils/GameHelpers';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import StringHelpers from '@/lib/utils/StringHelpers';
import AddGameModal from './AddGameModal/AddGameModal';
import CartridgeRack from './CartridgeRack/CartridgeRack';
import EditGameModal from './EditGameModal/EditGameModal';
import styles from './GamesContent.module.scss';
import Handheld from './Handheld/Handheld';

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

    const PHONE_QUERY: string = '(width <= 768px)';
    const SORT_BY_RATING: string = 'Top rated';
    const SORT_BY_NAME: string = 'A to Z';

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();
    const consoleRef = useRef<HTMLDivElement>(null);
    const isPhone: boolean = useSyncExternalStore(
        (onChange: () => void) =>
            MediaHelpers.subscribeToQuery(PHONE_QUERY, onChange),
        () => window.matchMedia(PHONE_QUERY).matches,
        () => false
    );

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [games, setGames] = useState<Game[]>(initialGames);
    const [page, setPage] = useState<number>(1);
    const [editingGame, setEditingGame] = useState<Game | null>(null);
    const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isMuted, setIsMuted] = useState<boolean>(false);
    const [isOn, setIsOn] = useState<boolean>(true);
    const [sortBy, setSortBy] = useState<string>(SORT_BY_RATING);
    // The current game starts out in the console
    const [insertedId, setInsertedId] = useState<number | null>(
        highlightedGame?.id ?? null
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleInsert = (game: Game): void => {
        // Picking the cartridge that is already in takes it back out
        if (game.id === insertedId) {
            handleEject();
            return;
        }
        insert(game);
        // The rack can be far enough down that the console is out of view
        consoleRef.current?.scrollIntoView({
            block: 'nearest',
            behavior: MediaHelpers.prefersReducedMotion() ? 'auto' : 'smooth',
        });
    };

    const handleStep = (step: number): void => {
        if (orderedGames.length === 0) return;
        const from: number =
            insertedIndex === -1 && step < 0 ? 0 : insertedIndex;
        const index: number =
            (from + step + orderedGames.length) % orderedGames.length;
        insert(orderedGames[index]);
        setPage(Math.floor(index / slotsPerPage) + 1);
    };

    const handleEject = (): void => {
        setInsertedId(null);
    };

    const handleTogglePower = (): void => {
        setIsOn((prev) => !prev);
        // Booting back up with a game in sounds the same as putting it in
        if (!isOn && insertedId !== null && !isMuted) ChimeHelpers.play();
    };

    const handleToggleMute = (): void => {
        setIsMuted((prev) => !prev);
    };

    const handleKeyDown = (e: React.KeyboardEvent): void => {
        const target = e.target as HTMLElement;
        // Modals bubble events here from outside, and text fields need arrows
        if (!e.currentTarget.contains(target) || target.tagName === 'INPUT') {
            return;
        }
        if (e.key === Key.ArrowLeft || e.key === Key.ArrowRight) {
            e.preventDefault();
            handleStep(e.key === Key.ArrowRight ? 1 : -1);
        } else if (e.key === Key.Escape) {
            handleEject();
        }
    };

    const handleAdd = (game: Game): void => {
        const nextGames = [...games, game];
        const index = sortGames(nextGames).findIndex((g) => g.id === game.id);
        setGames(nextGames);
        setSearchQuery('');
        setPage(Math.floor(index / slotsPerPage) + 1);
        insert(game);
    };

    const handleUpdate = (updated: Game): void => {
        setGames((prev) =>
            prev.map((g) => (g.id === updated.id ? updated : g))
        );
        setEditingGame(null);
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await GameHelpers.delete(id);
        if (!success) return;
        setGames((prev) => prev.filter((g) => g.id !== id));
        setInsertedId((prev) => (prev === id ? null : prev));
    };

    const handleSearchChange = (value: string): void => {
        setSearchQuery(value);
        setPage(1);
    };

    const handleSortChange = (value: string): void => {
        setSortBy(value);
        setPage(1);
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const insert = (game: Game): void => {
        setInsertedId(game.id);
        if (isOn && !isMuted) ChimeHelpers.play();
    };

    const sortGames = (list: Game[]): Game[] =>
        [...list].sort(
            (a, b) =>
                (sortBy === SORT_BY_RATING ? b.rating - a.rating : 0) ||
                a.name.localeCompare(b.name)
        );

    const isMatch = (game: Game): boolean =>
        StringHelpers.foldForSearch(game.name).includes(
            StringHelpers.foldForSearch(searchQuery.trim())
        );

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';
    // Fills two shelves on desktop and three on phones
    const slotsPerPage: number = isPhone ? 6 : 12;

    const sortedGames: Game[] = sortGames(games);
    // Search matches come to the front of the rack, ahead of the rest
    const orderedGames: Game[] = [
        ...sortedGames.filter(isMatch),
        ...sortedGames.filter((g) => !isMatch(g)),
    ];

    const insertedIndex: number = orderedGames.findIndex(
        (g) => g.id === insertedId
    );
    const insertedGame: Game | null = orderedGames[insertedIndex] ?? null;

    // Admins have the blank cartridge taking up a slot at the end
    const totalPages: number = Math.max(
        1,
        Math.ceil((games.length + (isAdmin ? 1 : 0)) / slotsPerPage)
    );
    // Deleting can leave the last page with nothing on it
    const currentPage: number = Math.min(page, totalPages);

    const pageGames: Game[] = orderedGames.slice(
        (currentPage - 1) * slotsPerPage,
        currentPage * slotsPerPage
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['games-content']} onKeyDown={handleKeyDown}>
            <div ref={consoleRef}>
                <Handheld
                    game={insertedGame}
                    isAdmin={isAdmin}
                    isMuted={isMuted}
                    isOn={isOn}
                    onTogglePower={handleTogglePower}
                    onStep={handleStep}
                    onToggleMute={handleToggleMute}
                    onEdit={() => setEditingGame(insertedGame)}
                    onDelete={() => {
                        if (insertedGame) handleDelete(insertedGame.id);
                    }}
                />
            </div>
            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <Controls
                        search={{
                            value: searchQuery,
                            placeholder: 'Search games...',
                            onChange: handleSearchChange,
                        }}
                    />
                </div>
                <div className={styles.sort}>
                    <Dropdown
                        value={sortBy}
                        onChange={handleSortChange}
                        options={[SORT_BY_RATING, SORT_BY_NAME]}
                        variant="control"
                    />
                </div>
                <Pagination
                    page={currentPage}
                    totalPages={totalPages}
                    onPrev={() => setPage(currentPage - 1)}
                    onNext={() => setPage(currentPage + 1)}
                />
            </div>
            <CartridgeRack
                games={pageGames}
                insertedId={insertedId}
                searchQuery={searchQuery}
                isMatch={isMatch}
                onInsert={handleInsert}
                onAdd={
                    isAdmin && currentPage === totalPages
                        ? () => setIsAddOpen(true)
                        : undefined
                }
            />
            {isAddOpen ? (
                <AddGameModal
                    onClose={() => setIsAddOpen(false)}
                    onAdd={handleAdd}
                />
            ) : null}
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
