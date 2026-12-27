import Link from 'next/link';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import styles from './NavPanel.module.scss';

type NavPanelProps = {
    label: string;
    href: string;
    action: string;
    cols: number;
    icon: React.ReactNode;
    mobileOrder: number;
};

const NavPanel: React.FC<NavPanelProps> = ({
    label,
    href,
    action,
    cols,
    icon,
    mobileOrder,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <StatusPanel
            label={label}
            icon={icon}
            href={href}
            cols={cols}
            mobileOrder={mobileOrder}
            noPadding
        >
            {/* The header link already covers keyboard and screen readers */}
            <Link
                href={href}
                className={styles.action}
                tabIndex={-1}
                aria-hidden
            >
                {action}
            </Link>
        </StatusPanel>
    );
};

export default NavPanel;
