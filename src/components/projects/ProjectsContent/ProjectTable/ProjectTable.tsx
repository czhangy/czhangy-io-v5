import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import styles from './ProjectTable.module.scss';

type ProjectTableProps = {
    children: React.ReactNode;
};

const ProjectTable: React.FC<ProjectTableProps> = ({ children }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <OrbitStage defaultPitch={30} className={styles.table}>
            {children}
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.side} ${styles[`side--${side}`]}`}
                    aria-hidden
                />
            ))}
            <span className={styles.underside} aria-hidden>
                <Polaroid
                    src="/img/blackberries.jpg"
                    className={styles.photo}
                />
            </span>
        </OrbitStage>
    );
};

export default ProjectTable;
