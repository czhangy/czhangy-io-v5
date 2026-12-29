import Image from 'next/image';
import HighlightMatch from '@/components/common/HighlightMatch/HighlightMatch';
import { Content } from '@/lib/static/types';
import styles from './Tape.module.scss';

type TapeProps = {
    entry: Content;
    isNewRelease: boolean;
    searchQuery?: string;
};

const Tape: React.FC<TapeProps> = ({
    entry,
    isNewRelease,
    searchQuery = '',
}) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isBoxSet: boolean = entry.mediaType === 'tv';

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span
            className={`${styles.tape}${isBoxSet ? ` ${styles['tape--box-set']}` : ''}`}
        >
            <span className={styles.cover}>
                <Image
                    className={styles.poster}
                    src={entry.poster}
                    alt=""
                    width={288}
                    height={432}
                    draggable={false}
                />
                {isNewRelease ? (
                    <span className={styles.sticker}>NEW RELEASE</span>
                ) : null}
            </span>
            <span className={styles.name}>
                <HighlightMatch text={entry.name} query={searchQuery} />
            </span>
        </span>
    );
};

export default Tape;
