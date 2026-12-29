'use client';

import { useRef, useState } from 'react';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import ResetViewButton from '@/components/common/ResetViewButton/ResetViewButton';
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
        // A finger's up and down movement is for scrolling the page
        rotate(
            e.pointerType === 'touch'
                ? 0
                : (pointer.y - e.clientY) * DEG_PER_PX,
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

    const handleResetClick = (): void => {
        // Returns by the shortest way round rather than unwinding every spin
        setRotation((prev) => ({
            pitch: 360 * Math.round(prev.pitch / 360),
            yaw: 360 * Math.round(prev.yaw / 360),
        }));
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const toggleOpen = (): void => {
        setIsOpen((prev) => !prev);
    };

    const rotate = (pitch: number, yaw: number): void => {
        setRotation((prev) => ({
            pitch: prev.pitch + pitch,
            yaw: prev.yaw + yaw,
        }));
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    // Squares back up and shuts while it is away from the front
    const isShowingOpen: boolean = isFocused && isOpen;
    const shownRotation: Rotation = isFocused ? rotation : INITIAL_ROTATION;
    const isTurned: boolean =
        shownRotation.pitch % 360 !== 0 || shownRotation.yaw % 360 !== 0;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles.holder}>
            {isTurned ? (
                <ResetViewButton
                    className={styles.reset}
                    onClick={handleResetClick}
                />
            ) : null}
            <div
                className={[
                    styles['tuck-box'],
                    isDragging ? styles['tuck-box--dragging'] : '',
                    isShowingOpen ? styles['tuck-box--open'] : '',
                ].join(' ')}
                role="button"
                aria-label="Tuck box of playing cards. Press to open or shut it, drag to turn it"
                aria-expanded={isShowingOpen}
                inert={!isFocused}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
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
                            <span className={styles.caption}>
                                PLAYING CARDS
                            </span>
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
                    <div
                        className={`${styles.face} ${styles['face--bottom']}`}
                    />
                </div>
            </div>
        </div>
    );
};

export default TuckBox;
