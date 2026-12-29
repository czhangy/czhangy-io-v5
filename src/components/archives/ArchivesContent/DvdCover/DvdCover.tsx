import Image from 'next/image';
import { Content } from '@/lib/static/types';
import styles from './DvdCover.module.scss';

type DvdCoverProps = {
    entry: Content;
    isNewRelease: boolean;
};

const DvdCover: React.FC<DvdCoverProps> = ({ entry, isNewRelease }) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={styles['dvd-cover']}>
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
    );
};

export default DvdCover;
