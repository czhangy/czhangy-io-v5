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

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const heldRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLButtonElement>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isFlipped, setIsFlipped] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleFlip = (): void => {
        setIsFlipped((prev) => !prev);
    };

    const handleOverlayClick = (e: React.MouseEvent): void => {
        if (e.target === e.currentTarget) onClose();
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
        flipRef.current?.focus({ preventScroll: true });
        return () => opener?.focus({ preventScroll: true });
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent): void => {
            if (e.key === Key.Escape) onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return createPortal(
        <div
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label={entry.name}
            onClick={handleOverlayClick}
        >
            <div ref={heldRef} className={styles.held}>
                <OrbitStage
                    defaultPitch={0}
                    className={`${styles.box}${isFlipped ? ` ${styles['box--flipped']}` : ''}`}
                    stageClassName={styles.stage}
                >
                    <div className={styles.front} onClick={handleFlip}>
                        <DvdCover entry={entry} isNewRelease={isNewRelease} />
                    </div>
                    <div className={styles.back} onClick={handleFlip}>
                        <span className={styles.name}>{entry.name}</span>
                        <div className={styles.genres}>
                            {entry.genres.map((genre) => (
                                <span key={genre} className={styles.genre}>
                                    {genre}
                                </span>
                            ))}
                        </div>
                        <span className={styles.slogan}>DVD VIDEO</span>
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
            <div className={styles.buttons}>
                <button
                    ref={flipRef}
                    type="button"
                    className={styles.button}
                    onClick={handleFlip}
                >
                    FLIP
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={onClose}
                >
                    PUT BACK
                </button>
                {isAdmin ? (
                    <AdminActions
                        entryName={entry.name}
                        onHighlight={onFeature}
                        onDelete={onDelete}
                    />
                ) : null}
            </div>
        </div>,
        document.body
    );
};

export default DvdViewer;
