'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import DvdCover from '@/components/archives/ArchivesContent/DvdCover/DvdCover';
import AdminActions from '@/components/common/AdminActions/AdminActions';
import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import Walls from '@/components/common/Walls/Walls';
import { CIRCLE_OUTLINE } from '@/lib/static/constants';
import { Key } from '@/lib/static/enums';
import { Content } from '@/lib/static/types';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import CaseHalf from './CaseHalf/CaseHalf';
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

    // A press that travels further than this is a drag, not a click
    const CLICK_SLOP_PX: number = 6;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const heldRef = useRef<HTMLDivElement>(null);
    // Where a press that could close the view began
    const pressRef = useRef<{ x: number; y: number } | null>(null);
    // Deletes once the case is back, so that it has somewhere to return to
    const isDeletingRef = useRef<boolean>(false);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [isClosing, setIsClosing] = useState<boolean>(false);
    const [isSpinning, setIsSpinning] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleToggleOpen = (): void => {
        setIsOpen((prev) => !prev);
    };

    // The tray around the disc is what shuts the case
    const handleDiscClick = (e: React.MouseEvent): void => {
        e.stopPropagation();
        setIsSpinning(true);
    };

    const handleSpinEnd = (): void => {
        setIsSpinning(false);
    };

    const handleDelete = (): void => {
        isDeletingRef.current = true;
        startClose();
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
        if (isClosing && e.target === e.currentTarget) finishClose();
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const finishClose = (): void => {
        if (isDeletingRef.current) onDelete();
        onClose();
    };

    // Sends the case back to its pocket before closing
    const startClose = (): void => {
        setIsOpen(false);
        if (MediaHelpers.prefersReducedMotion()) {
            finishClose();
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
                // Takes focus from the pocket while the case is out
                tabIndex={-1}
            >
                <OrbitStage
                    defaultPitch={0}
                    className={styles.box}
                    stageClassName={styles.stage}
                    tipsOnTouch
                >
                    <div
                        className={`${styles.case}${isOpen ? ` ${styles['case--open']}` : ''}`}
                    >
                        <CaseHalf
                            className={styles.base}
                            title={entry.name}
                            hingeSide="left"
                            outer={
                                <div className={styles.back}>
                                    {entry.tagline ? (
                                        <span className={styles.tagline}>
                                            {entry.tagline}
                                        </span>
                                    ) : null}
                                    <div className={styles.genres}>
                                        {entry.genres.map((genre) => (
                                            <span
                                                key={genre}
                                                className={styles.genre}
                                            >
                                                {genre}
                                            </span>
                                        ))}
                                    </div>
                                    {entry.summary ? (
                                        <p className={styles.summary}>
                                            {entry.summary}
                                        </p>
                                    ) : null}
                                    {isAdmin ? (
                                        <AdminActions
                                            className={styles.actions}
                                            entryName={entry.name}
                                            onHighlight={onFeature}
                                            onDelete={handleDelete}
                                        />
                                    ) : null}
                                </div>
                            }
                        >
                            <div
                                className={styles.tray}
                                onClick={handleToggleOpen}
                            >
                                <div
                                    className={`${styles.disc}${isSpinning ? ` ${styles['disc--spinning']}` : ''}`}
                                    onClick={handleDiscClick}
                                    onAnimationEnd={handleSpinEnd}
                                >
                                    <Walls
                                        outline={CIRCLE_OUTLINE}
                                        width={100}
                                        height={100}
                                        depth="0.2rem"
                                        maxTurn={12}
                                        className={styles['disc-walls']}
                                    />
                                    {entry.logo ? (
                                        <Image
                                            className={styles.title}
                                            src={entry.logo}
                                            alt={entry.name}
                                            width={500}
                                            height={200}
                                            draggable={false}
                                        />
                                    ) : (
                                        <span className={styles.title}>
                                            {entry.name}
                                        </span>
                                    )}
                                    <span className={styles.hub}>
                                        <Walls
                                            outline={CIRCLE_OUTLINE}
                                            width={100}
                                            height={100}
                                            depth="0.15rem"
                                            maxTurn={24}
                                            className={styles['hub-walls']}
                                        />
                                    </span>
                                </div>
                            </div>
                        </CaseHalf>
                        <div className={styles.lid} onClick={handleToggleOpen}>
                            <CaseHalf
                                className={styles.cover}
                                title={entry.name}
                                hingeSide="right"
                                outer={
                                    <DvdCover
                                        entry={entry}
                                        isNewRelease={isNewRelease}
                                    />
                                }
                            >
                                <Polaroid
                                    src="/img/red-sweater.jpg"
                                    className={styles.photo}
                                />
                            </CaseHalf>
                        </div>
                    </div>
                </OrbitStage>
            </div>
        </div>,
        document.body
    );
};

export default DvdViewer;
