import Link from 'next/link';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import { prisma } from '@/lib/static/prisma';
import DateHelpers from '@/lib/utils/DateHelpers';
import styles from './LogPanelData.module.scss';

type LogPanelDataProps = {
    label: string;
    icon: React.ReactNode;
    cols: number;
    mobileOrder: number;
};

const LogPanelData = async ({
    label,
    icon,
    cols,
    mobileOrder,
}: LogPanelDataProps) => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    // Logs are private: HomePage only renders this panel for logged in users
    const log = await prisma.logs.findFirst({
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
            href="/logs"
            cols={cols}
            mobileOrder={mobileOrder}
        >
            {log ? (
                <Link href={`/logs/${log.slug}`} className={styles.log}>
                    <span className={styles['top-row']}>
                        <span className={styles.title}>{log.title}</span>
                        <span className={styles.date}>
                            {DateHelpers.getHumanReadableDate(
                                log.createdAt.toISOString()
                            )}
                        </span>
                    </span>
                    {log.tags.length > 0 ? (
                        <span className={styles.tags}>
                            {log.tags.map((tag: string) => (
                                <span key={tag} className={styles['tag-pill']}>
                                    {tag}
                                </span>
                            ))}
                        </span>
                    ) : null}
                </Link>
            ) : (
                <p className={styles.empty}>No logs yet</p>
            )}
        </StatusPanel>
    );
};

export default LogPanelData;
