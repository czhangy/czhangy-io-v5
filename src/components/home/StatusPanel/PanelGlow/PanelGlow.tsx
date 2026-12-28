'use client';

import { useEffect, useRef } from 'react';
import styles from './PanelGlow.module.scss';

const PanelGlow: React.FC = () => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const glowRef = useRef<HTMLDivElement>(null);

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        const glow = glowRef.current;
        if (!glow) return;

        // Last known cursor position, kept so scrolling can move the glow too
        let pointer: { x: number; y: number } | null = null;

        const updateGlow = () => {
            if (!pointer) return;

            const { left, top } = glow.getBoundingClientRect();
            glow.style.setProperty('--glow-x', `${pointer.x - left}px`);
            glow.style.setProperty('--glow-y', `${pointer.y - top}px`);
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;

            pointer = { x: event.clientX, y: event.clientY };
            updateGlow();
        };

        const handlePointerLeave = () => {
            pointer = null;
            glow.style.removeProperty('--glow-x');
            glow.style.removeProperty('--glow-y');
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('scroll', updateGlow, { passive: true });
        document.documentElement.addEventListener(
            'pointerleave',
            handlePointerLeave
        );

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('scroll', updateGlow);
            document.documentElement.removeEventListener(
                'pointerleave',
                handlePointerLeave
            );
        };
    }, []);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return <div ref={glowRef} className={styles.glow} aria-hidden="true" />;
};

export default PanelGlow;
