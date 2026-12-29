import Tape from '@/components/archives/ArchivesContent/Tape/Tape';
import { Content } from '@/lib/static/types';
import styles from './TapeCase.module.scss';

type TapeCaseProps = {
    entry: Content;
    isNewRelease: boolean;
    searchQuery: string;
};

const TapeCase: React.FC<TapeCaseProps> = ({
    entry,
    isNewRelease,
    searchQuery,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // The edges that show when turned
    const SIDES: string[] = ['top', 'left'];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={styles.case}>
            <span className={styles.box}>
                <Tape
                    entry={entry}
                    isNewRelease={isNewRelease}
                    searchQuery={searchQuery}
                />
                {SIDES.map((side) => (
                    <span
                        key={side}
                        className={`${styles.side} ${styles[`side--${side}`]}`}
                        aria-hidden
                    />
                ))}
            </span>
        </span>
    );
};

export default TapeCase;
