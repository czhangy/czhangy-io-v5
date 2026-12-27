import styles from './ProjectStamp.module.scss';

type ProjectStampProps = {
    status: string;
};

const ProjectStamp: React.FC<ProjectStampProps> = ({ status }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const STAMPS: Record<string, { label: string; modifier: string }> = {
        Live: { label: 'LIVE', modifier: styles['stamp--live'] },
        'In Development': {
            label: 'WIP',
            modifier: styles['stamp--wip'],
        },
        Archived: { label: 'SCRAPPED', modifier: styles['stamp--scrapped'] },
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const stamp = STAMPS[status];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return stamp ? (
        <span className={`${styles.stamp} ${stamp.modifier}`}>
            {stamp.label}
        </span>
    ) : null;
};

export default ProjectStamp;
