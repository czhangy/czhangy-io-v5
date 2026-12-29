'use client';

import { useSyncExternalStore } from 'react';

// Whether the screen is as narrow as the phone styles. False on the server
const useIsPhone = (): boolean => {
    const QUERY: string = '(width <= 768px)';

    const subscribe = (onChange: () => void): (() => void) => {
        const list = window.matchMedia(QUERY);
        list.addEventListener('change', onChange);
        return () => list.removeEventListener('change', onChange);
    };

    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(QUERY).matches,
        () => false
    );
};

export default useIsPhone;
