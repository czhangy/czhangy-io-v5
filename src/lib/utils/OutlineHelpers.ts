import { WallSegment } from '@/lib/static/types';

export default class OutlineHelpers {
    // -------------------------------------------------------------------------
    // PRIVATE
    // -------------------------------------------------------------------------

    private static round = (value: number): number =>
        Math.round(value * 1000) / 1000;

    private static heading = (from: number[], to: number[]): number =>
        (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;

    // Points along a Bezier curve, more of them the further it turns
    private static sample = (
        controls: number[][],
        maxTurn: number
    ): number[][] => {
        const headings = controls
            .slice(1)
            .map((point, i) => OutlineHelpers.heading(controls[i], point));
        const turn = headings.slice(1).reduce((total, heading, i) => {
            const change = Math.abs(heading - headings[i]) % 360;
            return total + Math.min(change, 360 - change);
        }, 0);
        const count = Math.max(1, Math.ceil(turn / maxTurn));
        return Array.from({ length: count }, (_, step) => {
            const t = (step + 1) / count;
            let points = controls;
            while (points.length > 1) {
                points = points
                    .slice(1)
                    .map((point, i) => [
                        points[i][0] + (point[0] - points[i][0]) * t,
                        points[i][1] + (point[1] - points[i][1]) * t,
                    ]);
            }
            return points[0];
        });
    };

    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

    // Breaks a clockwise path of absolute M, L, H, V, C and Z commands into
    // straight runs, none turning more than maxTurn degrees along a curve
    static toSegments = (path: string, maxTurn: number): WallSegment[] => {
        const points: number[][] = [];
        for (const [, command, args] of path.matchAll(
            /([MLHVCZ])([^MLHVCZ]*)/g
        )) {
            const values = args
                .trim()
                .split(/[\s,]+/)
                .map(Number);
            const last = points[points.length - 1];
            if (command === 'M' || command === 'L') points.push(values);
            else if (command === 'H') points.push([values[0], last[1]]);
            else if (command === 'V') points.push([last[0], values[0]]);
            else if (command === 'Z') points.push(points[0]);
            else {
                const controls = [last];
                for (let i = 0; i < values.length; i += 2) {
                    controls.push([values[i], values[i + 1]]);
                }
                points.push(...OutlineHelpers.sample(controls, maxTurn));
            }
        }

        return points.slice(1).flatMap((end, i) => {
            const start = points[i];
            const dx = end[0] - start[0];
            const dy = end[1] - start[1];
            const length = Math.hypot(dx, dy);
            if (length === 0) return [];
            // Rounded so that server and client renders match
            return {
                x: OutlineHelpers.round(start[0]),
                y: OutlineHelpers.round(start[1]),
                length: OutlineHelpers.round(length),
                angle: OutlineHelpers.round(OutlineHelpers.heading(start, end)),
                // 1 for a wall facing up, -1 for one facing down
                facing: OutlineHelpers.round(dx / length),
            };
        });
    };
}
