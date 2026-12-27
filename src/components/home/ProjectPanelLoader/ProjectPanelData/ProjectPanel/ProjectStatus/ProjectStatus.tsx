import styles from './ProjectStatus.module.scss';

type ProjectStatusProps = {
    status: string;
};

const ProjectStatus: React.FC<ProjectStatusProps> = ({ status }) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const modifierClass: string =
        status === 'Live'
            ? styles['status--live']
            : status === 'In Development'
              ? styles['status--development']
              : '';

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={`${styles.status} ${modifierClass}`}>
            <span className={styles.dot} />
            {status}
        </span>
    );
};

export default ProjectStatus;
