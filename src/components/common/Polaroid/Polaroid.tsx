import styles from './Polaroid.module.scss';

type PolaroidProps = {
    src: string;
    // Places and turns the photo on whatever it is taped to
    className: string;
};

const Polaroid: React.FC<PolaroidProps> = ({ src, className }) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={`${styles.polaroid} ${className}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.photo} src={src} alt="" draggable={false} />
            <span className={styles.caption}>{'vicko <3'}</span>
        </span>
    );
};

export default Polaroid;
