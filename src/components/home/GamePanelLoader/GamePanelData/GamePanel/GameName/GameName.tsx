'use client';

import { useLayoutEffect, useRef } from 'react';
import styles from './GameName.module.scss';

type GameNameProps = {
    name: string;
};

const GameName: React.FC<GameNameProps> = ({ name }) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const nameRef = useRef<HTMLSpanElement>(null);

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    // CSS leaves a wrapped name's box at the full available width, which pushes
    // the content off center, so the box is sized to its longest line instead
    useLayoutEffect(() => {
        const element = nameRef.current;
        const container = element?.closest('[data-panel-body]');
        if (!element || !container) return;

        const fitToText = () => {
            // Cleared first so the text wraps against the available width
            element.style.width = '';
            const range = document.createRange();
            range.selectNodeContents(element);
            const { width } = range.getBoundingClientRect();
            element.style.width = `${Math.ceil(width)}px`;
        };

        const observer = new ResizeObserver(fitToText);
        observer.observe(container);
        // A late web font changes the text width without resizing the panel
        document.fonts.ready.then(fitToText);

        return () => observer.disconnect();
    }, [name]);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span ref={nameRef} className={styles.name}>
            {name}
        </span>
    );
};

export default GameName;
