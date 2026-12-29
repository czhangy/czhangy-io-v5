export default class MediaHelpers {
    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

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

    // The latest few added. Old entries are dated to the epoch, so never count
    static findNewReleaseIds = (
        entries: { id: number; addedAt: string }[],
        count: number
    ): number[] =>
        entries
            .filter((e) => Date.parse(e.addedAt) > 0)
            .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))
            .slice(0, count)
            .map((e) => e.id);

    static prefersReducedMotion = (): boolean => {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
}
