import styles from './Footer.module.scss';
import MusicPlayer from './MusicPlayer/MusicPlayer';

const Footer: React.FC = () => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <footer className={styles.footer}>
            <MusicPlayer />
        </footer>
    );
};

export default Footer;
