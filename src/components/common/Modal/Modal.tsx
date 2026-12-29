'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import styles from './Modal.module.scss';

type ModalProps = {
    title: string;
    children: React.ReactNode;
    onClose: () => void;
    variant?: 'blueprint' | 'playing-card';
    // Where on screen the modal grows from, and shrinks back to
    originRect?: DOMRect;
    // Fires as the closing animation begins, ahead of onClose
    onCloseStart?: () => void;
};

const Modal: React.FC<ModalProps> = ({
    title,
    children,
    onClose,
    variant,
    originRect,
    onCloseStart,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const modalRef = useRef<HTMLDivElement>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isClosing, setIsClosing] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        const scrollY = window.scrollY;
        const { overflow, position, top, width } = document.body.style;

        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = '100%';

        return () => {
            document.body.style.overflow = overflow;
            document.body.style.position = position;
            document.body.style.top = top;
            document.body.style.width = width;
            window.scrollTo(0, scrollY);
        };
    }, []);

    useLayoutEffect(() => {
        const modal = modalRef.current;
        if (!modal || !originRect) return;
        MediaHelpers.setGrowOrigin(modal, originRect);
    }, [originRect]);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleStartClose = (): void => {
        if (MediaHelpers.prefersReducedMotion()) {
            onClose();
        } else {
            setIsClosing(true);
            onCloseStart?.();
        }
    };

    const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>): void => {
        if (e.target === e.currentTarget) handleStartClose();
    };

    const handleAnimationEnd = (
        e: React.AnimationEvent<HTMLDivElement>
    ): void => {
        if (isClosing && e.target === e.currentTarget) onClose();
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return createPortal(
        <div
            className={`${styles.overlay} ${isClosing ? `${styles['overlay--closing']}` : ''}`}
            onClick={handleOverlayClick}
            onAnimationEnd={handleAnimationEnd}
        >
            <div
                ref={modalRef}
                // Repeated upside down in a playing card's other corner
                data-title={title}
                className={`${styles.modal}${variant ? ` ${styles[`modal--${variant}`]}` : ''}${originRect ? ` ${styles['modal--grows']}` : ''}`}
            >
                <div className={styles.header}>
                    <span className={styles.title}>{title}</span>
                    <button
                        className={styles['close-button']}
                        type="button"
                        onClick={handleStartClose}
                    >
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
