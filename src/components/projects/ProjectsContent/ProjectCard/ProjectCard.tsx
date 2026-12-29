'use client';

import { useEffect, useRef, useState } from 'react';
import CardSides from '@/components/projects/ProjectsContent/CardSides/CardSides';
import ProjectStamp from '@/components/projects/ProjectsContent/ProjectStamp/ProjectStamp';
import { Project } from '@/lib/static/types';
import styles from './ProjectCard.module.scss';

type ProjectCardProps = {
    project: Project;
    tilt: number;
    isOpen: boolean;
    opensOnArrival: boolean;
    onSelect: (originRect: DOMRect) => void;
};

const ProjectCard: React.FC<ProjectCardProps> = ({
    project,
    tilt,
    isOpen,
    opensOnArrival,
    onSelect,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const HOLD_DELAY_MS: number = 200;
    const DRAG_THRESHOLD_PX: number = 5;
    const DEGREES_PER_PX: number = 0.3;
    const MAX_ROTATION_DEG: number = 40;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const cardRef = useRef<HTMLDivElement>(null);
    const nameRef = useRef<HTMLButtonElement>(null);
    const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pressRef = useRef<{ x: number; y: number } | null>(null);
    const wasHeldRef = useRef<boolean>(false);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    // Null while the card is resting on the table
    const [rotation, setRotation] = useState<{ x: number; y: number } | null>(
        null
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handlePointerDown = (e: React.PointerEvent): void => {
        // Touch is left alone so that swiping still scrolls the page
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const { pointerId } = e;
        pressRef.current = { x: e.clientX, y: e.clientY };
        wasHeldRef.current = false;
        holdTimeoutRef.current = setTimeout(() => {
            pickUp(pointerId);
        }, HOLD_DELAY_MS);
    };

    const handlePointerMove = (e: React.PointerEvent): void => {
        if (!pressRef.current) return;
        const dx = e.clientX - pressRef.current.x;
        const dy = e.clientY - pressRef.current.y;
        if (!wasHeldRef.current) {
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
            pickUp(e.pointerId);
        }
        setRotation({ x: clampRotation(-dy), y: clampRotation(dx) });
    };

    const handlePointerRelease = (): void => {
        clearHoldTimeout();
        pressRef.current = null;
        setRotation(null);
    };

    const handlePointerLeave = (): void => {
        // A held card has captured the pointer, so it can stray outside
        if (!wasHeldRef.current) handlePointerRelease();
    };

    const handleClick = (e: React.MouseEvent): void => {
        // Letting go of a held card isn't a click. Keyboard clicks have no
        // detail, and always open the card
        if (wasHeldRef.current && e.detail !== 0) return;
        if (cardRef.current) onSelect(cardRef.current.getBoundingClientRect());
    };

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        return () => {
            if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
        };
    }, []);

    // Clicked rather than opened directly, so that the summary grows out of
    // the card as usual
    useEffect(() => {
        if (opensOnArrival) nameRef.current?.click();
    }, [opensOnArrival]);

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const clearHoldTimeout = (): void => {
        if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
    };

    const pickUp = (pointerId: number): void => {
        clearHoldTimeout();
        wasHeldRef.current = true;
        cardRef.current?.setPointerCapture(pointerId);
        setRotation((prev) => prev ?? { x: 0, y: 0 });
    };

    const clampRotation = (distance: number): number =>
        Math.max(
            -MAX_ROTATION_DEG,
            Math.min(MAX_ROTATION_DEG, distance * DEGREES_PER_PX)
        );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            ref={cardRef}
            data-no-orbit
            className={`${styles['project-card']}${rotation ? ` ${styles['project-card--held']}` : ''}${isOpen ? ` ${styles['project-card--open']}` : ''}`}
            style={
                {
                    '--tilt': `${tilt}deg`,
                    '--rotate-x': `${rotation?.x ?? 0}deg`,
                    '--rotate-y': `${rotation?.y ?? 0}deg`,
                } as React.CSSProperties
            }
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerRelease}
            onPointerCancel={handlePointerRelease}
            onPointerLeave={handlePointerLeave}
            onLostPointerCapture={handlePointerRelease}
        >
            <CardSides className={styles.side} />
            <div className={styles.drawing}>
                <div className={styles['icon-frame']}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={project.icon}
                        alt=""
                        width={32}
                        height={32}
                        className={styles.icon}
                        draggable={false}
                    />
                </div>
                <ProjectStamp status={project.status} />
            </div>
            <button
                ref={nameRef}
                type="button"
                className={styles.name}
                onClick={handleClick}
            >
                {project.name}
            </button>
        </div>
    );
};

export default ProjectCard;
