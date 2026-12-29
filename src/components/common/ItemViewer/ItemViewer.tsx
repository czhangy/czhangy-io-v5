'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import { Key } from '@/lib/static/enums';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import styles from './ItemViewer.module.scss';

type ItemViewerProps = {
    label: string;
    // The place the item comes out of
    originRect: DOMRect;
    onClose: () => void;
    // Deletes once the item is back, so that it has somewhere to return to
    onDelete: () => void;
    children: (viewer: {
        isClosing: boolean;
        remove: () => void;
    }) => React.ReactNode;
};

const ItemViewer: React.FC<ItemViewerProps> = ({
    label,
    originRect,
    onClose,
    onDelete,
    children,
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

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    // Null until the item is on its way back
    const [closing, setClosing] = useState<{ isDelete: boolean } | null>(null);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handlePointerDown = (e: React.PointerEvent): void => {
        const target = e.target as Element;
        // Confirmation modals bubble events here from outside the view
        const isOutside: boolean =
            e.currentTarget.contains(target) &&
            !target.closest(`.${styles.box}, button`);
        pressRef.current = isOutside ? { x: e.clientX, y: e.clientY } : null;
    };

    // Turning the item also ends in a click, which mustn't close the view
    const handleClick = (e: React.MouseEvent): void => {
        const press = pressRef.current;
        pressRef.current = null;
        if (!press) return;
        const travelled: number = Math.hypot(
            e.clientX - press.x,
            e.clientY - press.y
        );
        if (travelled < CLICK_SLOP_PX) startClose(false);
    };

    const handleRemove = (): void => {
        startClose(true);
    };

    const handleAnimationEnd = (e: React.AnimationEvent): void => {
        if (closing && e.target === e.currentTarget) {
            finishClose(closing.isDelete);
        }
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const finishClose = (isDelete: boolean): void => {
        if (isDelete) onDelete();
        onClose();
    };

    // Sends the item back to its place before closing
    const startClose = (isDelete: boolean): void => {
        if (MediaHelpers.prefersReducedMotion()) {
            finishClose(isDelete);
        } else {
            setClosing({ isDelete });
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
            if (e.key === Key.Escape) startClose(false);
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    });

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return createPortal(
        <div
            className={`${styles.overlay}${closing ? ` ${styles['overlay--closing']}` : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            onAnimationEnd={handleAnimationEnd}
        >
            <div
                ref={heldRef}
                className={styles.held}
                // Takes focus from the place the item left
                tabIndex={-1}
            >
                <OrbitStage
                    defaultPitch={0}
                    className={styles.box}
                    stageClassName={styles.stage}
                    tipsOnTouch
                >
                    {children({
                        isClosing: closing !== null,
                        remove: handleRemove,
                    })}
                </OrbitStage>
            </div>
        </div>,
        document.body
    );
};

export default ItemViewer;
