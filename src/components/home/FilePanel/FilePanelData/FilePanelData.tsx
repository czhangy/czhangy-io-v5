import Link from 'next/link';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import { prisma } from '@/lib/static/prisma';
import DateHelpers from '@/lib/utils/DateHelpers';
import styles from './FilePanelData.module.scss';

type FilePanelDataProps = {
    label: string;
    icon: React.ReactNode;
    cols: number;
    mobileOrder: number;
};

const FilePanelData = async ({
    label,
    icon,
    cols,
    mobileOrder,
}: FilePanelDataProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    // Files are private: HomePage only renders this panel for logged in users
    const file = await prisma.files.findFirst({
        orderBy: { createdAt: 'desc' },
        select: {
            slug: true,
            title: true,
            tags: true,
            createdAt: true,
        },
    });

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <StatusPanel
            label={label}
            icon={icon}
            href="/files"
            cols={cols}
            mobileOrder={mobileOrder}
        >
            {file ? (
                <Link href={`/files?file=${file.slug}`} className={styles.file}>
                    <span className={styles['top-row']}>
                        <span className={styles.title}>{file.title}</span>
                        <span className={styles.date}>
                            {DateHelpers.getHumanReadableDate(
                                file.createdAt.toISOString()
                            )}
                        </span>
                    </span>
                    {file.tags.length > 0 ? (
                        <span className={styles.tags}>
                            {file.tags.map((tag: string) => (
                                <span key={tag} className={styles['tag-pill']}>
                                    {tag}
                                </span>
                            ))}
                        </span>
                    ) : null}
                </Link>
            ) : (
                <p className={styles.empty}>No files yet</p>
            )}
        </StatusPanel>
    );
};

export default FilePanelData;
