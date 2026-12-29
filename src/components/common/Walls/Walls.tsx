import OutlineHelpers from '@/lib/utils/OutlineHelpers';
import styles from './Walls.module.scss';

type WallsProps = {
    // Silhouette of the face the walls hang from, in a box of the given size.
    // The parent has to share the box's aspect ratio
    outline: string;
    width: number;
    height: number;
    // How far back the walls reach
    depth: string;
    // Most a curve may turn within one flat wall, in degrees
    maxTurn?: number;
    // Gives the walls their color
    className: string;
};

const Walls: React.FC<WallsProps> = ({
    outline,
    width,
    height,
    depth,
    maxTurn = 45,
    className,
}) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const segments = OutlineHelpers.toSegments(outline, maxTurn);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={`${styles.walls} ${className}`} aria-hidden>
            {segments.map(({ x, y, length, angle, facing }, index) => (
                <span
                    key={index}
                    className={styles.wall}
                    style={
                        {
                            left: `${(x / width) * 100}%`,
                            top: `${(y / height) * 100}%`,
                            // Overlaps the next, so that no seam shows
                            width: `calc(${(length / width) * 100}% + 1px)`,
                            height: depth,
                            '--angle': `${angle}deg`,
                            '--light': `${65 + facing * 30}%`,
                        } as React.CSSProperties
                    }
                />
            ))}
        </span>
    );
};

export default Walls;
