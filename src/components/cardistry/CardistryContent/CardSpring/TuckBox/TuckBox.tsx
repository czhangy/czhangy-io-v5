'use client';

import { useRef, useState } from 'react';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import styles from './TuckBox.module.scss';

type TuckBoxProps = {
    // Only the box at the front can be turned
    isFocused: boolean;
};

const TuckBox: React.FC<TuckBoxProps> = ({ isFocused }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const DEG_PER_PX: number = 0.6;
    const DEG_PER_KEY: number = 15;
    // Far enough to look square at the top or bottom, without going over
    const MAX_PITCH_DEG: number = 90;
    // Movement below this is a click rather than a turn
    const DRAG_THRESHOLD_PX: number = 6;
    const CLUB: string = '\u2663\uFE0E';

    type Rotation = {
        pitch: number;
        yaw: number;
    };

    // Front on
    const INITIAL_ROTATION: Rotation = { pitch: 0, yaw: 0 };

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    // Where the pointer went down and last was, while it is on the box
    const pointerRef = useRef<{
        startX: number;
        startY: number;
        x: number;
        y: number;
        isDragging: boolean;
    } | null>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [rotation, setRotation] = useState<Rotation>(INITIAL_ROTATION);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [isOpen, setIsOpen] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
        if (e.button !== 0) return;
        // Turns the box rather than riffling the spring
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        pointerRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            x: e.clientX,
            y: e.clientY,
            isDragging: false,
        };
    };

    const handlePointerMove = (e: React.PointerEvent): void => {
        const pointer = pointerRef.current;
        if (!pointer) return;
        if (!pointer.isDragging) {
            const travelled: number = Math.hypot(
                e.clientX - pointer.startX,
                e.clientY - pointer.startY
            );
            if (travelled < DRAG_THRESHOLD_PX) return;
            pointer.isDragging = true;
            setIsDragging(true);
        }
        rotate(
            (pointer.y - e.clientY) * DEG_PER_PX,
            (e.clientX - pointer.x) * DEG_PER_PX
        );
        pointer.x = e.clientX;
        pointer.y = e.clientY;
    };

    const handlePointerUp = (): void => {
        if (pointerRef.current && !pointerRef.current.isDragging) toggleOpen();
        handlePointerCancel();
    };

    const handlePointerCancel = (): void => {
        pointerRef.current = null;
        setIsDragging(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent): void => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!e.repeat) toggleOpen();
            return;
        }
        const steps: Record<string, Rotation> = {
            ArrowUp: { pitch: DEG_PER_KEY, yaw: 0 },
            ArrowDown: { pitch: -DEG_PER_KEY, yaw: 0 },
            ArrowLeft: { pitch: 0, yaw: -DEG_PER_KEY },
            ArrowRight: { pitch: 0, yaw: DEG_PER_KEY },
        };
        const step: Rotation | undefined = steps[e.key];
        if (!step) return;
        e.preventDefault();
        e.stopPropagation();
        rotate(step.pitch, step.yaw);
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const toggleOpen = (): void => {
        setIsOpen((prev) => !prev);
    };

    const rotate = (pitch: number, yaw: number): void => {
        setRotation((prev) => ({
            pitch: Math.max(
                -MAX_PITCH_DEG,
                Math.min(MAX_PITCH_DEG, prev.pitch + pitch)
            ),
            yaw: prev.yaw + yaw,
        }));
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    // Squares back up and shuts while it is away from the front
    const isShowingOpen: boolean = isFocused && isOpen;
    const shownRotation: Rotation = isFocused ? rotation : INITIAL_ROTATION;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            className={[
                styles['tuck-box'],
                isDragging ? styles['tuck-box--dragging'] : '',
                isShowingOpen ? styles['tuck-box--open'] : '',
            ].join(' ')}
            role="button"
            aria-label="Tuck box of playing cards. Press to open or shut it, drag or use the arrow keys to turn it"
            aria-expanded={isShowingOpen}
            tabIndex={0}
            inert={!isFocused}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onKeyDown={handleKeyDown}
        >
            <div
                className={styles.box}
                style={
                    {
                        '--pitch': `${shownRotation.pitch}deg`,
                        '--yaw': `${shownRotation.yaw}deg`,
                    } as React.CSSProperties
                }
            >
                <div className={`${styles.face} ${styles['face--front']}`}>
                    <div className={styles.frame}>
                        <span className={styles.emblem}>{CLUB}</span>
                        <span className={styles.brand}>CZHANGY</span>
                        <span className={styles.caption}>PLAYING CARDS</span>
                    </div>
                </div>
                <div className={`${styles.face} ${styles['face--back']}`}>
                    <span className={styles.notch} />
                    <div className={styles.frame}>
                        <Polaroid
                            src="/img/pink-top.jpg"
                            className={styles.photo}
                        />
                    </div>
                </div>
                <div className={`${styles.face} ${styles['face--left']}`}>
                    <span className={styles.spine}>CZHANGY {CLUB}</span>
                </div>
                <div className={`${styles.face} ${styles['face--right']}`}>
                    <span className={styles.spine}>PLAYING CARDS</span>
                </div>
                <div className={`${styles.face} ${styles['face--top']}`}>
                    <span className={styles.mouth} />
                    <span className={styles.lid}>
                        <span className={styles.tongue} />
                    </span>
                </div>
                <div className={`${styles.face} ${styles['face--bottom']}`} />
            </div>
        </div>
    );
};

export default TuckBox;
