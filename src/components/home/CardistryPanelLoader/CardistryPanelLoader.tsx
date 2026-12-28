import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import CardsIcon from '@/lib/icons/CardsIcon';
import CardistryPanelData from './CardistryPanelData/CardistryPanelData';

type CardistryPanelLoaderProps = {
    cols: number;
    rows?: number;
    mobileOrder: number;
    isLoading: boolean;
};

const CardistryPanelLoader: React.FC<CardistryPanelLoaderProps> = ({
    cols,
    rows,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'PRACTICING';
    const ICON: React.ReactNode = <CardsIcon />;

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
        <CardistryPanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            rows={rows}
            mobileOrder={mobileOrder}
        />
    );
};

export default CardistryPanelLoader;
