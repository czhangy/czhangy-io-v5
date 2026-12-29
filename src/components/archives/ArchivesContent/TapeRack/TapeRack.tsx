'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Tape from '@/components/archives/ArchivesContent/Tape/Tape';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import { Key } from '@/lib/static/enums';
import { Content } from '@/lib/static/types';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import styles from './TapeRack.module.scss';

type TapeRackProps = {
    // Fills the pockets face by face, starting from the first
    entries: Content[];
    // Quarter turns from the first face, unbounded so that spins carry on
    turn: number;
    onTurn: (turn: number) => void;
    searchQuery: string;
    isMatch: (entry: Content) => boolean;
    newReleaseIds: number[];
    pickedId: number | null;
    onPick: (entry: Content, origin: DOMRect) => void;
    // Puts a blank tape in the pocket after the last title
    onAdd?: () => void;
};

const TapeRack: React.FC<TapeRackProps> = ({
    entries,
    turn,
    onTurn,
    searchQuery,
    isMatch,
    newReleaseIds,
    pickedId,
    onPick,
    onAdd,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const FACES: number[] = [0, 1, 2, 3];
    const POCKETS_PER_FACE: number = 6;
    const DEGREES_PER_PX: number = 0.35;
    // Movement below this is still a click
    const DRAG_THRESHOLD_PX: number = 6;
    // A drag turning less than this is not taken as a flick
    const FLICK_DEGREES: number = 10;
    const FLAT_QUERY: string = '(width <= 768px)';

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const stageRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ x: number } | null>(null);
    // Phones lay every face out flat, so all of them can be used at once
    const isFlat: boolean = useSyncExternalStore(
        (onChange: () => void) =>
            MediaHelpers.subscribeToQuery(FLAT_QUERY, onChange),
        () => window.matchMedia(FLAT_QUERY).matches,
        () => false
    );

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    // Null unless the rack is being dragged
    const [dragDegrees, setDragDegrees] = useState<number | null>(null);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleKeyDown = (e: React.KeyboardEvent): void => {
        if (e.key !== Key.ArrowLeft && e.key !== Key.ArrowRight) return;
        e.preventDefault();
        // The focused tape may be about to turn out of reach
        stageRef.current?.focus({ preventScroll: true });
        onTurn(turn + (e.key === Key.ArrowRight ? 1 : -1));
    };

    const handlePointerDown = (e: React.PointerEvent): void => {
        if (isFlat || e.button !== 0) return;
        dragRef.current = { x: e.clientX };
    };

    const handlePointerMove = (e: React.PointerEvent): void => {
        const drag = dragRef.current;
        if (!drag) return;
        // The button was let go outside the stage, before a drag began
        if (e.buttons === 0) {
            dragRef.current = null;
            return;
        }
        const dx: number = e.clientX - drag.x;
        if (dragDegrees === null) {
            if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
            // Capturing also keeps the drag from ending in a click
            e.currentTarget.setPointerCapture(e.pointerId);
        }
        setDragDegrees(dx * DEGREES_PER_PX);
    };

    const handlePointerUp = (): void => {
        dragRef.current = null;
        if (dragDegrees === null) return;
        // Settles on the nearest face, though a short flick still moves one on
        const flick: number =
            Math.abs(dragDegrees) > FLICK_DEGREES ? -Math.sign(dragDegrees) : 0;
        const steps: number = Math.round(-dragDegrees / 90) || flick;
        onTurn(turn + steps);
        setDragDegrees(null);
    };

    const handlePointerCancel = (): void => {
        dragRef.current = null;
        setDragDegrees(null);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const frontFace: number =
        ((turn % FACES.length) + FACES.length) % FACES.length;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['tape-rack']}>
            <div className={styles.sign}>
                <GlitchText text="ARCHIVES" className={styles.title} />
            </div>
            <div
                ref={stageRef}
                className={`${styles.stage}${dragDegrees === null ? '' : ` ${styles['stage--dragging']}`}`}
                tabIndex={0}
                role="group"
                aria-label="Tape rack"
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
            >
                <div
                    className={styles.rack}
                    style={
                        {
                            '--spin': `${(dragDegrees ?? 0) - turn * 90}deg`,
                        } as React.CSSProperties
                    }
                >
                    <span
                        className={`${styles.cap} ${styles['cap--top']}`}
                        aria-hidden
                    />
                    {FACES.map((face) => {
                        const start: number = face * POCKETS_PER_FACE;
                        const isTurnedAway: boolean =
                            !isFlat && face !== frontFace;

                        return (
                            <div
                                key={face}
                                className={styles.face}
                                style={
                                    { '--face': face } as React.CSSProperties
                                }
                                // Only the next face along peeks into view
                                onClick={
                                    isTurnedAway
                                        ? () => onTurn(turn + 1)
                                        : undefined
                                }
                            >
                                <ul
                                    className={styles.pockets}
                                    inert={isTurnedAway}
                                >
                                    {Array.from(
                                        { length: POCKETS_PER_FACE },
                                        (_, i) => {
                                            const entry = entries[start + i];
                                            const isBlank: boolean =
                                                start + i === entries.length &&
                                                Boolean(onAdd);
                                            const isEmpty: boolean =
                                                !entry && !isBlank;
                                            const isDimmed: boolean =
                                                Boolean(entry) &&
                                                !isMatch(entry);
                                            const isPicked: boolean =
                                                entry?.id === pickedId;

                                            return (
                                                <li
                                                    key={entry?.id ?? `-${i}`}
                                                    className={`${styles.pocket}${isEmpty ? ` ${styles['pocket--empty']}` : ''}${isDimmed ? ` ${styles['pocket--dimmed']}` : ''}${isPicked ? ` ${styles['pocket--picked']}` : ''}`}
                                                >
                                                    {entry ? (
                                                        <button
                                                            type="button"
                                                            className={
                                                                styles.pick
                                                            }
                                                            aria-label={
                                                                entry.name
                                                            }
                                                            onClick={(
                                                                e: React.MouseEvent<HTMLButtonElement>
                                                            ) =>
                                                                onPick(
                                                                    entry,
                                                                    e.currentTarget.getBoundingClientRect()
                                                                )
                                                            }
                                                        >
                                                            <Tape
                                                                entry={entry}
                                                                isNewRelease={newReleaseIds.includes(
                                                                    entry.id
                                                                )}
                                                                searchQuery={
                                                                    searchQuery
                                                                }
                                                            />
                                                        </button>
                                                    ) : null}
                                                    {isBlank ? (
                                                        <button
                                                            type="button"
                                                            className={
                                                                styles.blank
                                                            }
                                                            onClick={onAdd}
                                                        >
                                                            + ADD CONTENT
                                                        </button>
                                                    ) : null}
                                                </li>
                                            );
                                        }
                                    )}
                                </ul>
                            </div>
                        );
                    })}
                    <span
                        className={`${styles.cap} ${styles['cap--bottom']}`}
                        aria-hidden
                    />
                </div>
            </div>
            <div className={styles.turners}>
                <button
                    type="button"
                    className={styles.turner}
                    onClick={() => onTurn(turn - 1)}
                >
                    ← SPIN
                </button>
                <button
                    type="button"
                    className={styles.turner}
                    onClick={() => onTurn(turn + 1)}
                >
                    SPIN →
                </button>
            </div>
        </div>
    );
};

export default TapeRack;
