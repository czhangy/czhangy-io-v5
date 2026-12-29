'use client';

import { useState } from 'react';
import Image from 'next/image';
import DvdCover from '@/components/archives/ArchivesContent/DvdCover/DvdCover';
import AdminActions from '@/components/common/AdminActions/AdminActions';
import ItemViewer from '@/components/common/ItemViewer/ItemViewer';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import Walls from '@/components/common/Walls/Walls';
import { CIRCLE_OUTLINE } from '@/lib/static/constants';
import { Content } from '@/lib/static/types';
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
    // STATE
    // -------------------------------------------------------------------------

    const [isOpen, setIsOpen] = useState<boolean>(false);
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

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <ItemViewer
            label={entry.name}
            originRect={originRect}
            onClose={onClose}
            onDelete={onDelete}
        >
            {({ isClosing, remove }) => (
                <div
                    className={[
                        styles.case,
                        isOpen && !isClosing ? styles['case--open'] : '',
                        isClosing ? styles['case--closing'] : '',
                    ].join(' ')}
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
                                        onDelete={remove}
                                    />
                                ) : null}
                            </div>
                        }
                    >
                        <div className={styles.tray} onClick={handleToggleOpen}>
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
            )}
        </ItemViewer>
    );
};

export default DvdViewer;
