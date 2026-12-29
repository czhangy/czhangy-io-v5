import Link from 'next/link';
import PanelGlow from '@/components/common/PanelGlow/PanelGlow';
import styles from './StatusPanel.module.scss';

type StatusPanelProps = {
    label: string;
    cols: number;
    icon?: React.ReactNode;
    children?: React.ReactNode;
    headerAction?: React.ReactNode;
    rows?: number;
    isLoading?: boolean;
    noPadding?: boolean;
    mobileOrder?: number;
    href?: string;
};

const StatusPanel: React.FC<StatusPanelProps> = ({
    label,
    cols,
    icon,
    children,
    headerAction,
    rows = 1,
    isLoading = false,
    noPadding = false,
    mobileOrder,
    href,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div
            data-panel
            className={styles.panel}
            style={
                {
                    '--cols': cols,
                    '--cols-tablet': Math.min(cols, 4),
                    '--rows': rows,
                    ...(mobileOrder !== undefined
                        ? { '--mobile-order': mobileOrder }
                        : {}),
                } as React.CSSProperties
            }
        >
            <div className={styles.header}>
                {href ? (
                    <Link
                        href={href}
                        className={styles['header-link']}
                        aria-label={`Open ${label.toLowerCase()} page`}
                    />
                ) : null}
                <div className={styles['header-left']}>
                    {icon ? <span className={styles.icon}>{icon}</span> : null}
                    <span className={styles.label}>{label}</span>
                </div>
                {headerAction ? (
                    <div className={styles['header-action']}>
                        {headerAction}
                    </div>
                ) : null}
            </div>
            <div
                data-panel-body
                className={`${styles.body}${noPadding ? ` ${styles['body--no-padding']}` : ''}`}
            >
                {isLoading ? (
                    <div className={styles['loading-shimmer']} />
                ) : (
                    children
                )}
            </div>
            <PanelGlow />
        </div>
    );
};

export default StatusPanel;
