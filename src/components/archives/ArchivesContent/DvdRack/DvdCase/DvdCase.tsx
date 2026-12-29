import DvdCover from '@/components/archives/ArchivesContent/DvdCover/DvdCover';
import { Content } from '@/lib/static/types';
import styles from './DvdCase.module.scss';

type DvdCaseProps = {
    entry: Content;
    isNewRelease: boolean;
};

const DvdCase: React.FC<DvdCaseProps> = ({ entry, isNewRelease }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={styles['dvd-case']}>
            <DvdCover entry={entry} isNewRelease={isNewRelease} />
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.side} ${styles[`side--${side}`]}`}
                    aria-hidden
                />
            ))}
        </span>
    );
};

export default DvdCase;
