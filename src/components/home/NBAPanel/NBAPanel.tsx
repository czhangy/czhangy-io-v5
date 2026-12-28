import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import BasketballIcon from '@/lib/icons/BasketballIcon';
import NBAPanelData from './NBAPanelData/NBAPanelData';

type NBAPanelProps = {
    cols: number;
    rows?: number;
    mobileOrder?: number;
    isLoading: boolean;
};

const NBAPanel: React.FC<NBAPanelProps> = ({
    cols,
    rows,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'BANDWAGONING';
    const ICON: React.ReactNode = <BasketballIcon />;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return isLoading ? (
        <StatusPanel
            label={LABEL}
            icon={ICON}
            cols={cols}
            rows={rows}
            isLoading
            mobileOrder={mobileOrder}
        />
    ) : (
        <NBAPanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            rows={rows}
            mobileOrder={mobileOrder}
        />
    );
};

export default NBAPanel;
