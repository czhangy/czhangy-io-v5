export default class MediaHelpers {
    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

    // Calls back whenever the query starts or stops matching, until the returned
    // function is called
    static subscribeToQuery = (
        query: string,
        onChange: () => void
    ): (() => void) => {
        const list = window.matchMedia(query);
        list.addEventListener('change', onChange);
        return () => list.removeEventListener('change', onChange);
    };

    // Sets --from-x, --from-y and --from-scale, so that an animation can grow the
    // element out of originRect
    static setGrowOrigin = (
        element: HTMLElement,
        originRect: DOMRect
    ): void => {
        // Offsets ignore a running animation's transform, unlike client rects
        const x =
            originRect.left +
            originRect.width / 2 -
            (element.offsetLeft + element.offsetWidth / 2);
        const y =
            originRect.top +
            originRect.height / 2 -
            (element.offsetTop + element.offsetHeight / 2);
        element.style.setProperty('--from-x', `${x}px`);
        element.style.setProperty('--from-y', `${y}px`);
        element.style.setProperty(
            '--from-scale',
            String(originRect.width / element.offsetWidth)
        );
    };

    static prefersReducedMotion = (): boolean => {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
}
