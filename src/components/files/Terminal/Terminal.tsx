import Link from 'next/link';
import CrtMonitor from './CrtMonitor/CrtMonitor';
import styles from './Terminal.module.scss';

type TerminalProps = {
    // Status bar link, on the right unless it leads back. No link, no bar
    action?: { href: string; label: string; isBack?: boolean };
    // Lets a drag on the glass select text instead of turning the monitor
    noOrbit?: boolean;
    children: React.ReactNode;
};

const Terminal: React.FC<TerminalProps> = ({
    action,
    noOrbit = false,
    children,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <CrtMonitor>
            <div
                className={styles.terminal}
                data-no-orbit={noOrbit ? true : undefined}
            >
                {action ? (
                    <div className={styles.status}>
                        <Link
                            href={action.href}
                            className={`${styles.action}${action.isBack ? ` ${styles['action--back']}` : ''}`}
                        >
                            {action.label}
                        </Link>
                    </div>
                ) : null}
                {children}
            </div>
        </CrtMonitor>
    );
};

export default Terminal;
