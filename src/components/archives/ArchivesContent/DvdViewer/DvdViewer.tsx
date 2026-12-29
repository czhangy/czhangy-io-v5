'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DvdCover from '@/components/archives/ArchivesContent/DvdCover/DvdCover';
import AdminActions from '@/components/common/AdminActions/AdminActions';
import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import { Key } from '@/lib/static/enums';
import { Content } from '@/lib/static/types';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import styles from './DvdViewer.module.scss';

type DvdViewerProps = {
    entry: Content;
    isNewRelease: boolean;
    isAdmin: boolean;
    // The pocket the case comes out of
    originRect: DOMRect;
    onFeature: () => void;
    onDelete: () => void;
    onClose: () => void;
};

const DvdViewer: React.FC<DvdViewerProps> = ({
    entry,
    isNewRelease,
    isAdmin,
    originRect,
    onFeature,
    onDelete,
    onClose,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // The edges of the case, with the title down its hinge
    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];
    // A press that travels further than this is a drag, not a click
    const CLICK_SLOP_PX: number = 6;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const heldRef = useRef<HTMLDivElement>(null);
    // Where a press that could close the view began
    const pressRef = useRef<{ x: number; y: number } | null>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isFlipped, setIsFlipped] = useState<boolean>(false);
    const [isClosing, setIsClosing] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleFlip = (): void => {
        setIsFlipped((prev) => !prev);
    };

    const handleBackClick = (e: React.MouseEvent): void => {
        const target = e.target as Element;
        // Admin buttons and their modals do their own thing
        if (e.currentTarget.contains(target) && !target.closest('button')) {
            handleFlip();
        }
    };

    const handleCaseKeyDown = (e: React.KeyboardEvent): void => {
        if (e.target !== e.currentTarget) return;
        if (e.key === Key.Enter || e.key === Key.Space) {
            e.preventDefault();
            handleFlip();
        }
    };

    const handlePointerDown = (e: React.PointerEvent): void => {
        const target = e.target as Element;
        // Confirmation modals bubble events here from outside the view
        const isOutside: boolean =
            e.currentTarget.contains(target) &&
            !target.closest(`.${styles.box}, button`);
        pressRef.current = isOutside ? { x: e.clientX, y: e.clientY } : null;
    };

    // Turning the case also ends in a click, which mustn't close the view
    const handleClick = (e: React.MouseEvent): void => {
        const press = pressRef.current;
        pressRef.current = null;
        if (!press) return;
        const travelled: number = Math.hypot(
            e.clientX - press.x,
            e.clientY - press.y
        );
        if (travelled < CLICK_SLOP_PX) startClose();
    };

    const handleAnimationEnd = (e: React.AnimationEvent): void => {
        if (isClosing && e.target === e.currentTarget) onClose();
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    // Sends the case back to its pocket before closing
    const startClose = (): void => {
        if (MediaHelpers.prefersReducedMotion()) {
            onClose();
        } else {
            setIsClosing(true);
        }
    };

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useLayoutEffect(() => {
        const held = heldRef.current;
        if (!held) return;
        MediaHelpers.setGrowOrigin(held, originRect);
    }, [originRect]);

    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null;
        heldRef.current?.focus({ preventScroll: true });
        return () => opener?.focus({ preventScroll: true });
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent): void => {
            if (e.key === Key.Escape) startClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    });

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return createPortal(
        <div
            className={`${styles.overlay}${isClosing ? ` ${styles['overlay--closing']}` : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={entry.name}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            onAnimationEnd={handleAnimationEnd}
        >
            <div
                ref={heldRef}
                className={styles.held}
                tabIndex={0}
                aria-label="Turn the case over"
                onKeyDown={handleCaseKeyDown}
            >
                <OrbitStage
                    defaultPitch={0}
                    className={`${styles.box}${isFlipped ? ` ${styles['box--flipped']}` : ''}`}
                    stageClassName={styles.stage}
                >
                    <div className={styles.front} onClick={handleFlip}>
                        <DvdCover entry={entry} isNewRelease={isNewRelease} />
                    </div>
                    <div className={styles.back} onClick={handleBackClick}>
                        <span className={styles.name}>{entry.name}</span>
                        <div className={styles.genres}>
                            {entry.genres.map((genre) => (
                                <span key={genre} className={styles.genre}>
                                    {genre}
                                </span>
                            ))}
                        </div>
                        <span className={styles.slogan}>DVD VIDEO</span>
                        {isAdmin ? (
                            <AdminActions
                                className={styles.actions}
                                entryName={entry.name}
                                onHighlight={onFeature}
                                onDelete={onDelete}
                            />
                        ) : null}
                    </div>
                    {SIDES.map((side) => (
                        <span
                            key={side}
                            className={`${styles.side} ${styles[`side--${side}`]}`}
                            aria-hidden
                        >
                            {side === 'left' ? entry.name : null}
                        </span>
                    ))}
                </OrbitStage>
            </div>
        </div>,
        document.body
    );
};

export default DvdViewer;
