import styles from './ResetViewButton.module.scss';

type ResetViewButtonProps = {
    // Places the button around the object it squares back up
    className: string;
    onClick: () => void;
};

const ResetViewButton: React.FC<ResetViewButtonProps> = ({
    className,
    onClick,
}) => {
    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    // Keeps the press from dragging whatever is underneath
    const handlePointerDown = (e: React.PointerEvent): void => {
        e.stopPropagation();
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <button
            type="button"
            className={`${styles.reset} ${className}`}
            onClick={onClick}
            onPointerDown={handlePointerDown}
        >
            RESET VIEW
        </button>
    );
};

export default ResetViewButton;
