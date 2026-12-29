'use client';

import { useRef, useState } from 'react';
import ResetViewButton from '@/components/common/ResetViewButton/ResetViewButton';
import styles from './OrbitStage.module.scss';

type OrbitStageProps = {
    // Pitch tips the object away from the viewer; yaw spins it
    defaultPitch: number;
    // Styles the rotating object, which turns it using --pitch and --yaw
    className: string;
    // Adjusts the viewpoint and spacing around the object
    stageClassName?: string;
    // Lets a finger tip it as well as spin it, where nothing needs to scroll.
    // The caller has to set touch-action
    tipsOnTouch?: boolean;
    children: React.ReactNode;
};

const OrbitStage: React.FC<OrbitStageProps> = ({
    defaultPitch,
    className,
    stageClassName = '',
    tipsOnTouch = false,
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
        // Some content handles its own pointer. Portals such as modals bubble
        // events here without being inside the stage
        if (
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
        // A finger's up and down movement is for scrolling the page
        const isSpinOnly: boolean = e.pointerType === 'touch' && !tipsOnTouch;
        setView({
            pitch: isSpinOnly
                ? drag.view.pitch
                : drag.view.pitch - (e.clientY - drag.y) * DEGREES_PER_PX,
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
                <ResetViewButton
                    className={styles.reset}
                    onClick={handleReset}
                />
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
