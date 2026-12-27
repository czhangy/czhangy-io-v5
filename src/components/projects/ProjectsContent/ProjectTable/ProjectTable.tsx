'use client';

import { useRef, useState } from 'react';
import styles from './ProjectTable.module.scss';

type ProjectTableProps = {
    children: React.ReactNode;
};

const ProjectTable: React.FC<ProjectTableProps> = ({ children }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    type View = {
        pitch: number;
        yaw: number;
    };

    // Pitch tips the table away from the viewer; yaw spins it like a turntable
    const DEFAULT_VIEW: View = { pitch: 30, yaw: 0 };
    const DEGREES_PER_PX: number = 0.4;
    const MOBILE_MAX_WIDTH_PX: number = 768;
    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const dragRef = useRef<{ x: number; y: number; view: View } | null>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [view, setView] = useState<View>(DEFAULT_VIEW);
    const [isDragging, setIsDragging] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
        // Cards handle their own dragging, and mobile keeps a flat table
        if (
            e.pointerType !== 'mouse' ||
            e.button !== 0 ||
            window.innerWidth <= MOBILE_MAX_WIDTH_PX ||
            (e.target as Element).closest('[data-no-orbit]')
        ) {
            return;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { x: e.clientX, y: e.clientY, view };
        setIsDragging(true);
    };

    const handlePointerMove = (e: React.PointerEvent): void => {
        const drag = dragRef.current;
        if (!drag) return;
        setView({
            pitch: drag.view.pitch - (e.clientY - drag.y) * DEGREES_PER_PX,
            yaw: drag.view.yaw - (e.clientX - drag.x) * DEGREES_PER_PX,
        });
    };

    const handlePointerRelease = (): void => {
        dragRef.current = null;
        setIsDragging(false);
    };

    const handleReset = (): void => {
        // Returns by the shortest way round rather than unwinding every spin
        setView((prev) => ({
            pitch:
                DEFAULT_VIEW.pitch +
                360 * Math.round((prev.pitch - DEFAULT_VIEW.pitch) / 360),
            yaw: 360 * Math.round(prev.yaw / 360),
        }));
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isTurned: boolean =
        (view.pitch - DEFAULT_VIEW.pitch) % 360 !== 0 || view.yaw % 360 !== 0;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            className={`${styles.stage}${isDragging ? ` ${styles['stage--dragging']}` : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerRelease}
            onPointerCancel={handlePointerRelease}
        >
            {isTurned ? (
                <button
                    type="button"
                    className={styles.reset}
                    onClick={handleReset}
                    data-no-orbit
                >
                    RESET VIEW
                </button>
            ) : null}
            <div
                className={styles.table}
                style={
                    {
                        '--pitch': `${view.pitch}deg`,
                        '--yaw': `${view.yaw}deg`,
                    } as React.CSSProperties
                }
            >
                {children}
                {SIDES.map((side) => (
                    <span
                        key={side}
                        className={`${styles.side} ${styles[`side--${side}`]}`}
                        aria-hidden
                    />
                ))}
                <span className={styles.underside} aria-hidden>
                    <span className={styles.polaroid}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            className={styles.photo}
                            src="/img/blackberries.jpg"
                            alt=""
                            draggable={false}
                        />
                        <span className={styles.caption}>{'vicko <3'}</span>
                    </span>
                </span>
            </div>
        </div>
    );
};

export default ProjectTable;
