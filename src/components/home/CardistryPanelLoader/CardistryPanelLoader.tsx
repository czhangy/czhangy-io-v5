import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import CardsIcon from '@/lib/icons/CardsIcon';
import CardistryPanelData from './CardistryPanelData/CardistryPanelData';

type CardistryPanelLoaderProps = {
    cols: number;
    rows?: number;
    isLoading: boolean;
};

const CardistryPanelLoader: React.FC<CardistryPanelLoaderProps> = ({
    cols,
    rows,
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
        />
    ) : (
        <CardistryPanelData label={LABEL} icon={ICON} cols={cols} rows={rows} />
    );
};

export default CardistryPanelLoader;
