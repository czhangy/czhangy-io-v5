import styles from './Confetti.module.scss';

const Confetti: React.FC = () => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Must match $piece-count in the stylesheet
    const PIECE_COUNT: number = 24;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles.confetti} aria-hidden="true">
            {Array.from({ length: PIECE_COUNT }, (_: unknown, i: number) => (
                <span key={i} className={styles.piece} />
            ))}
        </div>
    );
};

export default Confetti;
