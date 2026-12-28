'use client';

import { useEffect, useRef, useState } from 'react';
import { Move } from '@/lib/static/types';
import styles from './CardSpring.module.scss';

type CardSpringProps = {
    moves: Move[];
    // Faces the viewer on arrival
    initialId: number | null;
    renderCard: (
        move: Move,
        isFocused: boolean,
        distance: number
    ) => React.ReactNode;
    // Ends the spring with a blank card for adding another
    renderAddCard?: (isFocused: boolean) => React.ReactNode;
};

const CardSpring: React.FC<CardSpringProps> = ({
    moves,
    initialId,
    renderCard,
    renderAddCard,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Cards further than this from the front are out of sight
    const VISIBLE_DISTANCE: number = 8;
    const PX_PER_CARD: number = 50;
    // Movement below this is still a click
    const DRAG_THRESHOLD_PX: number = 6;
    // Never taken by a move
    const ADD_CARD_ID: number = -1;

    type Entry = {
        id: number;
        name: string;
        render: (isFocused: boolean, distance: number) => React.ReactNode;
    };

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const stageRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{
        x: number;
        index: number;
        isDragging: boolean;
    } | null>(null);
    const wheelRef = useRef<number>(0);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [focusedId, setFocusedId] = useState<number | null>(initialId);

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const entries: Entry[] = moves.map((move) => ({
        id: move.id,
        name: move.name,
        render: (isFocused: boolean, distance: number) =>
            renderCard(move, isFocused, distance),
    }));
    if (renderAddCard) {
        entries.push({
            id: ADD_CARD_ID,
            name: 'Add Move',
            render: renderAddCard,
        });
    }

    // Falls back to the first card once a search has filtered out the last one
    const focusedIndex: number = Math.max(
        0,
        entries.findIndex((entry) => entry.id === focusedId)
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleKeyDown = (e: React.KeyboardEvent): void => {
        if (
            !e.currentTarget.contains(e.target as Node) ||
            (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')
        ) {
            return;
        }
        e.preventDefault();
        focusIndex(focusedIndex + (e.key === 'ArrowRight' ? 1 : -1));
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
        // Modals opened from a card bubble events here from outside the stage
        if (e.button !== 0 || !e.currentTarget.contains(e.target as Node)) {
            return;
        }
        dragRef.current = {
            x: e.clientX,
            index: focusedIndex,
            isDragging: false,
        };
    };

    const handlePointerMove = (e: React.PointerEvent): void => {
        const drag = dragRef.current;
        if (!drag) return;
        if (e.buttons === 0) {
            handlePointerRelease();
            return;
        }
        const dx: number = e.clientX - drag.x;
        if (!drag.isDragging) {
            if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
            // Capturing also keeps the drag from ending in a click
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.isDragging = true;
        }
        focusIndex(drag.index - Math.round(dx / PX_PER_CARD));
    };

    const handlePointerRelease = (): void => {
        dragRef.current = null;
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const focusIndex = (index: number): void => {
        const clamped: number = Math.max(
            0,
            Math.min(entries.length - 1, index)
        );
        setFocusedId(entries[clamped]?.id ?? null);
    };

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    // Attached by hand, as React's wheel listener can't stop the page scrolling.
    // Reattached each render so that it always sees the current cards
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;

        const handleWheel = (e: WheelEvent): void => {
            e.preventDefault();
            wheelRef.current +=
                Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            const steps: number = Math.trunc(wheelRef.current / PX_PER_CARD);
            if (steps === 0) return;
            wheelRef.current -= steps * PX_PER_CARD;
            focusIndex(focusedIndex + steps);
        };

        stage.addEventListener('wheel', handleWheel, { passive: false });
        return () => stage.removeEventListener('wheel', handleWheel);
    });

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            ref={stageRef}
            className={styles.stage}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerRelease}
            onPointerCancel={handlePointerRelease}
        >
            <ul className={styles.cards}>
                {entries.map((entry, index) => {
                    const offset: number = index - focusedIndex;
                    const distance: number = Math.abs(offset);

                    return (
                        <li
                            key={entry.id}
                            className={`${styles.slot}${distance > VISIBLE_DISTANCE ? ` ${styles['slot--hidden']}` : ''}`}
                            style={
                                {
                                    '--offset': offset,
                                    '--side': Math.sign(offset),
                                    '--distance': Math.min(
                                        distance,
                                        VISIBLE_DISTANCE + 1
                                    ),
                                } as React.CSSProperties
                            }
                        >
                            {entry.render(offset === 0, distance)}
                            {offset === 0 ? null : (
                                <button
                                    type="button"
                                    className={styles.pick}
                                    aria-label={`Show ${entry.name}`}
                                    tabIndex={-1}
                                    onClick={() => focusIndex(index)}
                                />
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default CardSpring;
