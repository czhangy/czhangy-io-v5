import DriftingBackground from '@/components/common/DriftingBackground/DriftingBackground';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import styles from './FilesLayout.module.scss';

type FilesLayoutProps = {
    title: string;
    children: React.ReactNode;
};

const FilesLayout: React.FC<FilesLayoutProps> = ({ title, children }) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['files-layout']}>
            <DriftingBackground className={styles.documents} />
            <div className={styles.content}>
                <GlitchText text={title} className={styles.title} />
                <div className={styles.body}>{children}</div>
            </div>
        </div>
    );
};

export default FilesLayout;
