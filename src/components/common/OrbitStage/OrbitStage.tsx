'use client';

import { useRef, useState } from 'react';
import styles from './OrbitStage.module.scss';

type OrbitStageProps = {
    // Pitch tips the object away from the viewer; yaw spins it
    defaultPitch: number;
    // Styles the rotating object, which turns it using --pitch and --yaw
    className: string;
    // Adjusts the viewpoint and spacing around the object
    stageClassName?: string;
    // Also turns by touch and on narrow screens, where objects otherwise stay
    // flat. The caller has to set touch-action and any perspective there
    turnsOnTouch?: boolean;
    children: React.ReactNode;
};

const OrbitStage: React.FC<OrbitStageProps> = ({
    defaultPitch,
    className,
    stageClassName = '',
    turnsOnTouch = false,
    children,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    type View = {
        pitch: number;
        yaw: number;
    };

    const DEFAULT_VIEW: View = { pitch: defaultPitch, yaw: 0 };
    const DEGREES_PER_PX: number = 0.4;
    // Movement below this is still a click
    const DRAG_THRESHOLD_PX: number = 4;
    const MOBILE_MAX_WIDTH_PX: number = 768;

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
        const isFlat: boolean =
            !turnsOnTouch &&
            (e.pointerType !== 'mouse' ||
                window.innerWidth <= MOBILE_MAX_WIDTH_PX);
        // Some content handles its own pointer. Portals such as modals bubble
        // events here without being inside the stage
        if (
            isFlat ||
            !e.currentTarget.contains(e.target as Node) ||
            e.button !== 0 ||
            (e.target as Element).closest('[data-no-orbit]') ||
            isOnScrollbar(e)
        ) {
            return;
        }
        dragRef.current = { x: e.clientX, y: e.clientY, view };
    };

    const handlePointerMove = (e: React.PointerEvent): void => {
        const drag = dragRef.current;
        if (!drag) return;
        // The button was let go outside the stage, before a drag began
        if (e.buttons === 0) {
            handlePointerRelease();
            return;
        }
        if (!isDragging) {
            const distance: number = Math.hypot(
                e.clientX - drag.x,
                e.clientY - drag.y
            );
            if (distance < DRAG_THRESHOLD_PX) return;
            // Capturing also keeps the drag from ending in a click
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsDragging(true);
        }
        setView({
            pitch: drag.view.pitch - (e.clientY - drag.y) * DEGREES_PER_PX,
            yaw: drag.view.yaw - (e.clientX - drag.x) * DEGREES_PER_PX,
        });
    };

    const handlePointerRelease = (): void => {
        dragRef.current = null;
        setIsDragging(false);
    };

    // Stops links being dragged away instead of turning the object
    const handleDragStart = (e: React.DragEvent): void => {
        e.preventDefault();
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
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const isOnScrollbar = (e: React.PointerEvent): boolean => {
        const target = e.target as HTMLElement;
        return (
            target.scrollHeight > target.clientHeight &&
            e.nativeEvent.offsetX > target.clientWidth
        );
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
            className={`${styles.stage} ${stageClassName}${isDragging ? ` ${styles['stage--dragging']}` : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerRelease}
            onPointerCancel={handlePointerRelease}
            onDragStart={handleDragStart}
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
                className={`${styles.object} ${className}`}
                style={
                    {
                        '--pitch': `${view.pitch}deg`,
                        '--yaw': `${view.yaw}deg`,
                    } as React.CSSProperties
                }
            >
                {children}
            </div>
        </div>
    );
};

export default OrbitStage;
