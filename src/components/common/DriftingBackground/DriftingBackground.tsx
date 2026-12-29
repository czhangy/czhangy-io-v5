import styles from './DriftingBackground.module.scss';

type DriftingBackgroundProps = {
    // Gives the pattern its shapes, as a mask-image of a tile 160px or 240px
    // wide and 160px tall
    className: string;
};

const DriftingBackground: React.FC<DriftingBackgroundProps> = ({
    className,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['drifting-background']} aria-hidden>
            <div className={`${styles.pattern} ${className}`} />
        </div>
    );
};

export default DriftingBackground;
