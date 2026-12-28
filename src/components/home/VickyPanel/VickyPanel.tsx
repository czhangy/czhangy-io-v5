import Image from 'next/image';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import HeartIcon from '@/lib/icons/HeartIcon';
import styles from './VickyPanel.module.scss';

type VickyPanelProps = {
    cols: number;
    rows?: number;
    mobileOrder?: number;
    isLoading: boolean;
};

const VickyPanel: React.FC<VickyPanelProps> = ({
    cols,
    rows,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <StatusPanel
            label="VICKO"
            icon={<HeartIcon />}
            cols={cols}
            rows={rows}
            noPadding
            isLoading={isLoading}
            mobileOrder={mobileOrder}
        >
            <div className={styles['image-wrapper']}>
                <Image
                    src="/img/vicky.jpg"
                    alt="Vicky"
                    fill
                    sizes="(max-width: 1024px) 50vw, 18rem"
                    className={styles.image}
                />
            </div>
        </StatusPanel>
    );
};

export default VickyPanel;
