import CardSides from '@/components/projects/ProjectsContent/CardSides/CardSides';
import styles from './AddProjectCard.module.scss';

type AddProjectCardProps = {
    tilt: number;
    onClick: () => void;
};

const AddProjectCard: React.FC<AddProjectCardProps> = ({ tilt, onClick }) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            className={styles['add-card']}
            data-no-orbit
            style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}
        >
            <CardSides className={styles.side} />
            <span className={styles.plus} aria-hidden>
                +
            </span>
            <button type="button" className={styles.label} onClick={onClick}>
                NEW PROJECT
            </button>
        </div>
    );
};

export default AddProjectCard;
