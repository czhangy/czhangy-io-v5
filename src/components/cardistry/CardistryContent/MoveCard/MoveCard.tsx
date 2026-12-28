'use client';

import { useRef, useState } from 'react';
import AdminActions from '@/components/common/AdminActions/AdminActions';
import HighlightMatch from '@/components/common/HighlightMatch/HighlightMatch';
import { Move } from '@/lib/static/types';
import CardistryHelpers from '@/lib/utils/CardistryHelpers';
import styles from './MoveCard.module.scss';

type MoveCardProps = {
    move: Move;
    // Places from the front, which staggers the deal
    distance: number;
    searchQuery: string;
    isAdmin: boolean;
    // Only the card at the front can be used
    isFocused: boolean;
    isIncrementing: boolean;
    // It is the one now showing in the edit modal
    isOpen: boolean;
    onIncrement: (amount: number) => void;
    onEdit: (originRect: DOMRect) => void;
    onDelete: () => void;
};

const MoveCard: React.FC<MoveCardProps> = ({
    move,
    distance,
    searchQuery,
    isAdmin,
    isFocused,
    isIncrementing,
    isOpen,
    onIncrement,
    onEdit,
    onDelete,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const MAX_TILT_DEG: number = 14;
    // Cards past this one are dealt at the same moment
    const MAX_DEAL_STEPS: number = 15;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const cardRef = useRef<HTMLDivElement>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isFlipped, setIsFlipped] = useState<boolean>(false);
    // Null while the pointer is elsewhere
    const [tilt, setTilt] = useState<{ x: number; y: number } | null>(null);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleFlip = (): void => {
        setIsFlipped((prev) => !prev);
    };

    const handleEdit = (): void => {
        if (cardRef.current) onEdit(cardRef.current.getBoundingClientRect());
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
        // Modals opened from the card bubble events here from outside it
        if (
            !isFocused ||
            e.pointerType !== 'mouse' ||
            !e.currentTarget.contains(e.target as Node)
        ) {
            return;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const x: number = (e.clientX - rect.left) / rect.width - 0.5;
        const y: number = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: -y * MAX_TILT_DEG, y: x * MAX_TILT_DEG });
    };

    const handlePointerLeave = (): void => {
        setTilt(null);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const proficiency = CardistryHelpers.getProficiency(move.count);
    const isRoutine: boolean = CardistryHelpers.isRoutine(move.type);
    const typeLabel: string = CardistryHelpers.getTypeLabel(move.type);
    // A card turns face up again while it is away from the front
    const isShowingBack: boolean = isFocused && isFlipped;

    const classNames: string = [
        styles['move-card'],
        isFocused && tilt ? styles['move-card--tilted'] : '',
        isShowingBack ? styles['move-card--flipped'] : '',
        isOpen ? styles['move-card--open'] : '',
    ].join(' ');

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    // Both faces share a layout, differing only in what sits under the name
    const renderFace = (
        isBack: boolean,
        children: React.ReactNode
    ): React.ReactNode => (
        <div
            className={isBack ? styles.back : styles.front}
            inert={isBack !== isShowingBack}
        >
            <button
                type="button"
                className={styles.flip}
                aria-label={`Turn ${isBack ? 'back' : 'over'} ${move.name}`}
                onClick={handleFlip}
            />
            <span className={styles.corner}>{typeLabel}</span>
            <div className={styles.center}>
                <span className={styles.name}>
                    <HighlightMatch text={move.name} query={searchQuery} />
                </span>
                {children}
            </div>
            <span
                className={`${styles.corner} ${styles['corner--bottom']}`}
                aria-hidden
            >
                {typeLabel}
            </span>
        </div>
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            ref={cardRef}
            className={classNames}
            style={
                {
                    '--deal': Math.min(distance, MAX_DEAL_STEPS),
                    '--tilt-x': `${tilt?.x ?? 0}deg`,
                    '--tilt-y': `${tilt?.y ?? 0}deg`,
                } as React.CSSProperties
            }
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            inert={!isFocused}
        >
            <div className={styles.tilt}>
                <div className={styles.flipper}>
                    {renderFace(
                        false,
                        <>
                            {isRoutine ? null : (
                                <>
                                    <span className={styles.pips}>
                                        {[0, 1, 2].map((i) => (
                                            <span
                                                key={i}
                                                className={`${styles.pip}${i < proficiency.tier ? ` ${styles['pip--filled']}` : ''}`}
                                            />
                                        ))}
                                    </span>
                                    <span className={styles.count}>
                                        {proficiency.display}
                                    </span>
                                </>
                            )}
                            {isAdmin && !isRoutine ? (
                                <div className={styles.increments}>
                                    {[1, 10, 25].map((amount) => (
                                        <button
                                            key={amount}
                                            type="button"
                                            className={styles.increment}
                                            disabled={isIncrementing}
                                            onClick={() => onIncrement(amount)}
                                        >
                                            +{amount}
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                        </>
                    )}
                    {renderFace(
                        true,
                        <>
                            {!isRoutine && move.tutorial ? (
                                <a
                                    className={styles.tutorial}
                                    href={move.tutorial}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    TUTORIAL
                                </a>
                            ) : null}
                            {isAdmin ? (
                                <AdminActions
                                    className={styles.actions}
                                    entryName={move.name}
                                    onEdit={handleEdit}
                                    onDelete={onDelete}
                                />
                            ) : null}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MoveCard;
