'use client';

import { useRef, useState } from 'react';
import Tape from '@/components/archives/ArchivesContent/Tape/Tape';
import { Key } from '@/lib/static/enums';
import { Content } from '@/lib/static/types';
import styles from './TapeRack.module.scss';

type TapeRackProps = {
    // Every title, in the order they fill the faces
    entries: Content[];
    slotsPerFace: number;
    // Which face's worth of titles is in front
    face: number;
    // Quarter turns the rack has spun, unbounded so that spins carry on
    turn: number;
    onStep: (step: number) => void;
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
    slotsPerFace,
    face,
    turn,
    onStep,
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

    const SIDES: number[] = [0, 1, 2, 3];
    const DEGREES_PER_PX: number = 0.35;
    // Movement below this is still a click
    const DRAG_THRESHOLD_PX: number = 6;
    // A drag turning less than this springs back
    const SPIN_DEGREES: number = 10;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const stageRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ x: number } | null>(null);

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
        onStep(e.key === Key.ArrowRight ? 1 : -1);
    };

    const handlePointerDown = (e: React.PointerEvent): void => {
        if (e.button !== 0) return;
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
        // One face at a time, however far it was dragged
        if (Math.abs(dragDegrees) > SPIN_DEGREES) {
            onStep(-Math.sign(dragDegrees));
        }
        setDragDegrees(null);
    };

    const handlePointerCancel = (): void => {
        dragRef.current = null;
        setDragDegrees(null);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const frontSide: number =
        ((turn % SIDES.length) + SIDES.length) % SIDES.length;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['tape-rack']}>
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
                    {SIDES.map((side) => {
                        // Counted on from the front: -1 is the previous face,
                        // 1 the next, and 2 is round the back
                        const offset: number = ((side - frontSide + 5) % 4) - 1;
                        const start: number = (face + offset) * slotsPerFace;
                        const isFront: boolean = offset === 0;

                        return (
                            <div
                                key={side}
                                className={`${styles.face}${isFront ? ` ${styles['face--front']}` : ''}`}
                                style={
                                    { '--side': side } as React.CSSProperties
                                }
                                // Only the next face along peeks into view
                                onClick={isFront ? undefined : () => onStep(1)}
                            >
                                <ul className={styles.pockets} inert={!isFront}>
                                    {Array.from(
                                        { length: slotsPerFace },
                                        (_, i) => {
                                            // Nothing comes before the first face
                                            const entry: Content | undefined =
                                                entries[start + i];
                                            const isBlank: boolean =
                                                start + i === entries.length &&
                                                Boolean(onAdd);
                                            const isDimmed: boolean =
                                                Boolean(entry) &&
                                                !isMatch(entry);
                                            const isPicked: boolean =
                                                entry?.id === pickedId;

                                            return (
                                                <li
                                                    key={entry?.id ?? `-${i}`}
                                                    className={`${styles.pocket}${isDimmed ? ` ${styles['pocket--dimmed']}` : ''}${isPicked ? ` ${styles['pocket--picked']}` : ''}`}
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
        </div>
    );
};

export default TapeRack;
