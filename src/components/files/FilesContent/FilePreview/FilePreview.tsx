import AdminActions from '@/components/common/AdminActions/AdminActions';
import { FileEntry } from '@/lib/static/types';
import DateHelpers from '@/lib/utils/DateHelpers';
import styles from './FilePreview.module.scss';

type FilePreviewProps = {
    entry: FileEntry;
    isAdmin: boolean;
    onEdit: () => void;
    onDelete: () => void;
};

const FilePreview: React.FC<FilePreviewProps> = ({
    entry,
    isAdmin,
    onEdit,
    onDelete,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <section className={styles['file-preview']} aria-label="File preview">
            <div className={styles.header}>
                <div className={styles.meta}>
                    <h2 className={styles.title}>{entry.title}</h2>
                    <span className={styles.details}>
                        {DateHelpers.getHumanReadableDate(entry.createdAt)}
                        {entry.tags.length > 0
                            ? ` // ${entry.tags.join(', ')}`
                            : ''}
                    </span>
                </div>
                {isAdmin ? (
                    <AdminActions
                        entryName={entry.title}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                ) : null}
            </div>
            <div
                className={styles.body}
                dangerouslySetInnerHTML={{ __html: entry.body }}
            />
        </section>
    );
};

export default FilePreview;
