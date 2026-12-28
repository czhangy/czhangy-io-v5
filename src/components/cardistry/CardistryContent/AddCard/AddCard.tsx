import styles from './AddCard.module.scss';

type AddCardProps = {
    // Only the card at the front can be used
    isFocused: boolean;
    // Its card is the one now showing in the modal
    isOpen: boolean;
    onSelect: (originRect: DOMRect) => void;
};

const AddCard: React.FC<AddCardProps> = ({ isFocused, isOpen, onSelect }) => {
    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
        onSelect(e.currentTarget.getBoundingClientRect());
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <button
            type="button"
            className={`${styles['add-card']}${isOpen ? ` ${styles['add-card--open']}` : ''}`}
            onClick={handleClick}
            inert={!isFocused}
        >
            <span className={styles.plus} aria-hidden>
                +
            </span>
            <span className={styles.label}>ADD MOVE</span>
        </button>
    );
};

export default AddCard;
