'use client';

import { useState } from 'react';
import Controls from '@/components/common/Controls/Controls';
import { useSession } from '@/lib/context/SessionContext';
import { Move } from '@/lib/static/types';
import MoveHelpers from '@/lib/utils/MoveHelpers';
import AddCard from './AddCard/AddCard';
import AddMoveModal from './AddMoveModal/AddMoveModal';
import styles from './CardistryContent.module.scss';
import CardSpring from './CardSpring/CardSpring';
import EditMoveModal from './EditMoveModal/EditMoveModal';
import MoveCard from './MoveCard/MoveCard';

type CardistryContentProps = {
    initialMoves: Move[];
    highlightedMove: Move | null;
    opensOnHighlight: boolean;
};

const CardistryContent: React.FC<CardistryContentProps> = ({
    initialMoves,
    highlightedMove,
    opensOnHighlight,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Where a card's modal grows from, and whether it is on its way back
    type CardModal = {
        originRect: DOMRect;
        isClosing: boolean;
    };

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [moves, setMoves] = useState<Move[]>(initialMoves);
    // Null while the modal for editing a move is shut
    const [editing, setEditing] = useState<(CardModal & { move: Move }) | null>(
        null
    );
    const [incrementingMoves, setIncrementingMoves] = useState<Set<number>>(
        new Set()
    );
    // Null while the modal for adding a move is shut
    const [adding, setAdding] = useState<CardModal | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [highlightedId, setHighlightedId] = useState<number | null>(
        highlightedMove?.id ?? null
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleAdd = (move: Move): void => {
        setMoves((prev) => [...prev.filter((m) => m.id !== move.id), move]);
        setHighlightedId(move.id);
    };

    const handleUpdate = (updated: Move): void => {
        setMoves((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m))
        );
        setEditing(null);
    };

    const handleAddCloseStart = (): void => {
        setAdding((prev) => (prev ? { ...prev, isClosing: true } : null));
    };

    const handleEditCloseStart = (): void => {
        setEditing((prev) => (prev ? { ...prev, isClosing: true } : null));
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

        setMoves(nextMoves);
        setHighlightedId(nextHighlightedId);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    const filteredMoves: Move[] = moves
        .filter((m) =>
            m.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
        )
        .sort((a, b) => a.name.localeCompare(b.name));
    // Admins always have the blank card to show
    const hasCards: boolean = isAdmin || filteredMoves.length > 0;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['cardistry-content']}>
            {adding ? (
                <AddMoveModal
                    originRect={adding.originRect}
                    onClose={() => setAdding(null)}
                    onCloseStart={handleAddCloseStart}
                    onAdd={handleAdd}
                />
            ) : null}
            {hasCards ? (
                <CardSpring
                    moves={filteredMoves}
                    initialId={opensOnHighlight ? highlightedId : null}
                    // Gets out of the way of search results
                    hasTuckBox={!searchQuery.trim()}
                    renderCard={(move, isFocused, distance) => (
                        <MoveCard
                            move={move}
                            distance={distance}
                            searchQuery={searchQuery}
                            isAdmin={isAdmin}
                            isFocused={isFocused}
                            isIncrementing={incrementingMoves.has(move.id)}
                            onIncrement={(amount) =>
                                handleIncrement(move, amount)
                            }
                            isOpen={
                                editing?.move.id === move.id &&
                                !editing.isClosing
                            }
                            onEdit={(originRect: DOMRect) =>
                                setEditing({
                                    move,
                                    originRect,
                                    isClosing: false,
                                })
                            }
                            onDelete={() => handleDelete(move.id)}
                        />
                    )}
                    renderAddCard={
                        isAdmin
                            ? (isFocused) => (
                                  <AddCard
                                      isFocused={isFocused}
                                      isOpen={
                                          adding !== null && !adding.isClosing
                                      }
                                      onSelect={(originRect: DOMRect) =>
                                          setAdding({
                                              originRect,
                                              isClosing: false,
                                          })
                                      }
                                  />
                              )
                            : undefined
                    }
                />
            ) : (
                <p className={styles.empty}>No cards found.</p>
            )}
            <div className={styles.search}>
                <Controls
                    search={{
                        value: searchQuery,
                        placeholder: 'Search cards...',
                        onChange: setSearchQuery,
                    }}
                />
            </div>
            {editing ? (
                <EditMoveModal
                    move={editing.move}
                    originRect={editing.originRect}
                    onCloseStart={handleEditCloseStart}
                    onClose={() => setEditing(null)}
                    onEdit={handleUpdate}
                />
            ) : null}
        </div>
    );
};

export default CardistryContent;
