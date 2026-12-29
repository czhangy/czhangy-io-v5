'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Tape from '@/components/archives/ArchivesContent/Tape/Tape';
import AdminActions from '@/components/common/AdminActions/AdminActions';
import { Key } from '@/lib/static/enums';
import { Content } from '@/lib/static/types';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import styles from './TapeViewer.module.scss';

type TapeViewerProps = {
    entry: Content;
    isNewRelease: boolean;
    isAdmin: boolean;
    // The pocket the tape comes out of
    originRect: DOMRect;
    onFeature: () => void;
    onDelete: () => void;
    onClose: () => void;
};

const TapeViewer: React.FC<TapeViewerProps> = ({
    entry,
    isNewRelease,
    isAdmin,
    originRect,
    onFeature,
    onDelete,
    onClose,
}) => {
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

    const handleTapeClick = (e: React.MouseEvent): void => {
        const target = e.target as Element;
        // Admin buttons and their modals do their own thing
        if (!e.currentTarget.contains(target) || target.closest('button')) {
            return;
        }
        handleFlip();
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
            <div
                ref={heldRef}
                className={`${styles.held}${entry.mediaType === 'tv' ? ` ${styles['held--box-set']}` : ''}`}
            >
                <div
                    className={`${styles.box}${isFlipped ? ` ${styles['box--flipped']}` : ''}`}
                    onClick={handleTapeClick}
                >
                    <div className={styles.front} inert={isFlipped}>
                        <Tape entry={entry} isNewRelease={isNewRelease} />
                    </div>
                    <div className={styles.back} inert={!isFlipped}>
                        <span className={styles.name}>{entry.name}</span>
                        <span className={styles.format}>
                            {entry.mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'}
                        </span>
                        <div className={styles.genres}>
                            {entry.genres.map((genre) => (
                                <span key={genre} className={styles.genre}>
                                    {genre}
                                </span>
                            ))}
                        </div>
                        <span className={styles.slogan}>BE KIND, REWIND</span>
                        {isAdmin ? (
                            <AdminActions
                                className={styles.actions}
                                entryName={entry.name}
                                onHighlight={onFeature}
                                onDelete={onDelete}
                            />
                        ) : null}
                    </div>
                    <span
                        className={`${styles.spine} ${styles['spine--left']}`}
                        aria-hidden
                    >
                        {entry.name}
                    </span>
                    <span
                        className={`${styles.spine} ${styles['spine--right']}`}
                        aria-hidden
                    >
                        {entry.name}
                    </span>
                </div>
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
            </div>
        </div>,
        document.body
    );
};

export default TapeViewer;
