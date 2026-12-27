import styles from './CardSides.module.scss';

type CardSidesProps = {
    className: string;
};

const CardSides: React.FC<CardSidesProps> = ({ className }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return SIDES.map((side) => (
        <span
            key={side}
            className={`${styles.side} ${styles[`side--${side}`]} ${className}`}
            aria-hidden
        />
    ));
};

export default CardSides;
