'use client';

import { useState } from 'react';
import Controls from '@/components/common/Controls/Controls';
import Pagination from '@/components/common/Pagination/Pagination';
import { useSession } from '@/lib/context/SessionContext';
import { Move } from '@/lib/static/types';
import MoveHelpers from '@/lib/utils/MoveHelpers';
import AddMoveModal from './AddMoveModal/AddMoveModal';
import styles from './CardistryContent.module.scss';
import EditMoveModal from './EditMoveModal/EditMoveModal';
import MoveListItem from './MoveListItem/MoveListItem';

type CardistryContentProps = {
    initialMoves: Move[];
    highlightedMove: Move | null;
};

const CardistryContent: React.FC<CardistryContentProps> = ({
    initialMoves,
    highlightedMove,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const ITEMS_PER_PAGE: number = 19;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [moves, setMoves] = useState<Move[]>(initialMoves);
    const [page, setPage] = useState<number>(1);
    const [editingMove, setEditingMove] = useState<Move | null>(null);
    const [incrementingMoves, setIncrementingMoves] = useState<Set<number>>(
        new Set()
    );
    const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [highlightedId, setHighlightedId] = useState<number | null>(
        highlightedMove?.id ?? null
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleAdd = (move: Move): void => {
        const filtered = moves.filter((m) => m.id !== move.id);
        const nextMoves = [...filtered, move].sort(
            (a, b) =>
                new Date(a.createdAt).getTime() -
                new Date(b.createdAt).getTime()
        );
        setMoves(nextMoves);
        setHighlightedId(move.id);
    };

    const handleUpdate = (updated: Move): void => {
        setMoves((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m))
        );
        setEditingMove(null);
    };

    const handleIncrement = async (
        move: Move,
        amount: number
    ): Promise<void> => {
        setIncrementingMoves((prev) => new Set(prev).add(move.id));
        try {
            const updated = await MoveHelpers.update(move.id, {
                name: move.name,
                type: move.type,
                tutorial: move.tutorial,
                notes: move.notes,
                count: move.count + amount,
            });
            setMoves((prev) =>
                prev.map((m) => (m.id === updated.id ? updated : m))
            );
        } catch {
            return;
        } finally {
            setIncrementingMoves((prev) => {
                const next = new Set(prev);
                next.delete(move.id);
                return next;
            });
        }
    };

    const handleHighlight = async (move: Move): Promise<void> => {
        const updated = await MoveHelpers.highlight(move.id);
        if (!updated) return;
        setHighlightedId(updated.id);
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await MoveHelpers.delete(id);
        if (!success) return;

        const nextMoves = moves.filter((m) => m.id !== id);

        let nextHighlightedId = highlightedId;
        if (id === highlightedId) {
            const latestMove = nextMoves.reduce<Move | null>(
                (latest, m) =>
                    !latest ||
                    new Date(m.createdAt).getTime() >
                        new Date(latest.createdAt).getTime()
                        ? m
                        : latest,
                null
            );
            nextHighlightedId = latestMove?.id ?? null;
            if (latestMove) {
                await MoveHelpers.highlight(latestMove.id);
            }
        }

        const nextFiltered = nextMoves.filter(
            (m) =>
                m.id !== nextHighlightedId &&
                m.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        const newTotalPages = Math.max(
            1,
            Math.ceil(nextFiltered.length / ITEMS_PER_PAGE)
        );

        setMoves(nextMoves);
        setHighlightedId(nextHighlightedId);
        setPage((p) => Math.min(p, newTotalPages));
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

    const filterMoves = (list: Move[]): Move[] =>
        list
            .filter(
                (m) =>
                    m.id !== highlightedId &&
                    m.name.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .sort((a, b) => a.name.localeCompare(b.name));

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    const spotlightMove: Move | null =
        moves.find((m) => m.id === highlightedId) ?? null;

    const filteredMoves: Move[] = filterMoves(moves);

    const totalPages: number = Math.max(
        1,
        Math.ceil(filteredMoves.length / ITEMS_PER_PAGE)
    );

    const paginatedMoves: Move[] = filteredMoves.slice(
        (page - 1) * ITEMS_PER_PAGE,
        page * ITEMS_PER_PAGE
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['cardistry-content']}>
            <Controls
                backLink={{ href: '/', label: '← Back to Home' }}
                search={{
                    value: searchQuery,
                    placeholder: 'Search moves...',
                    onChange: handleSearchChange,
                }}
                add={{
                    label: 'Add Move',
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
                    <AddMoveModal
                        onClose={() => setIsAddOpen(false)}
                        onAdd={handleAdd}
                    />
                ) : null}
            </Controls>
            <ul className={styles.list}>
                {spotlightMove ? (
                    <MoveListItem
                        move={spotlightMove}
                        searchQuery={searchQuery}
                        isAdmin={isAdmin}
                        isIncrementing={incrementingMoves.has(spotlightMove.id)}
                        onIncrement={(amount) =>
                            handleIncrement(spotlightMove, amount)
                        }
                        onEdit={() => setEditingMove(spotlightMove)}
                        onDelete={() => handleDelete(spotlightMove.id)}
                        highlighted
                    />
                ) : null}
                {paginatedMoves.map((move) => (
                    <MoveListItem
                        key={move.id}
                        move={move}
                        searchQuery={searchQuery}
                        isAdmin={isAdmin}
                        isIncrementing={incrementingMoves.has(move.id)}
                        onIncrement={(amount) => handleIncrement(move, amount)}
                        onHighlight={() => handleHighlight(move)}
                        onEdit={() => setEditingMove(move)}
                        onDelete={() => handleDelete(move.id)}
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
            {editingMove ? (
                <EditMoveModal
                    move={editingMove}
                    onClose={() => setEditingMove(null)}
                    onEdit={handleUpdate}
                />
            ) : null}
        </div>
    );
};

export default CardistryContent;
