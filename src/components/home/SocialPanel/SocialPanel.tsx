import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import InstagramIcon from '@/lib/icons/InstagramIcon';
import MegaphoneIcon from '@/lib/icons/MegaphoneIcon';
import TwitterIcon from '@/lib/icons/TwitterIcon';
import styles from './SocialPanel.module.scss';

type SocialPanelProps = {
    cols: number;
    mobileOrder: number;
    isLoading: boolean;
};

const SocialPanel: React.FC<SocialPanelProps> = ({
    cols,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SOCIALS: { name: string; url: string; icon: React.ReactNode }[] = [
        {
            name: 'Twitter',
            url: 'https://x.com/czhangy_',
            icon: <TwitterIcon />,
        },
        {
            name: 'Instagram',
            url: 'https://www.instagram.com/c.zhangg/',
            icon: <InstagramIcon />,
        },
    ];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <StatusPanel
            label="POSTING"
            icon={<MegaphoneIcon />}
            cols={cols}
            noPadding
            isLoading={isLoading}
            mobileOrder={mobileOrder}
        >
            <div className={styles.links}>
                {SOCIALS.map((social) => (
                    <a
                        key={social.name}
                        href={social.url}
                        className={styles.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.name}
                    >
                        {social.icon}
                    </a>
                ))}
            </div>
        </StatusPanel>
    );
};

export default SocialPanel;
