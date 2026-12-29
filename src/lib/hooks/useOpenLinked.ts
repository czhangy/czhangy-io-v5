'use client';

import { useEffect, useRef } from 'react';

// Picks the entry a link asked for, by clicking it where it sits so that it
// comes out just as it would by hand. Returns a ref for the element holding it
const useOpenLinked = (
    linkedId: number | null
): React.RefObject<HTMLDivElement | null> => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (linkedId === null) return;
        // Waits a frame for the layout to settle
        const frame: number = requestAnimationFrame(() =>
            ref.current
                ?.querySelector<HTMLButtonElement>(
                    `[data-entry-id="${linkedId}"]`
                )
                ?.click()
        );
        return () => cancelAnimationFrame(frame);
    }, [linkedId]);

    return ref;
};

export default useOpenLinked;
