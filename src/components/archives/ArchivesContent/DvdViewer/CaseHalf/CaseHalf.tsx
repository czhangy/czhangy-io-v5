import styles from './CaseHalf.module.scss';

type CaseHalfProps = {
    className: string;
    // Covers the outside of this half
    outer: React.ReactNode;
    // Rests on the floor inside
    children: React.ReactNode;
};

const CaseHalf: React.FC<CaseHalfProps> = ({ className, outer, children }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={`${styles['case-half']} ${className}`}>
            <div className={styles.outer}>{outer}</div>
            <div className={styles.floor}>{children}</div>
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.wall} ${styles[`wall--${side}`]}`}
                    aria-hidden
                />
            ))}
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.liner} ${styles[`liner--${side}`]}`}
                    aria-hidden
                />
            ))}
            <span className={styles.rim} aria-hidden />
        </div>
    );
};

export default CaseHalf;
