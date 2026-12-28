import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import LocationIcon from '@/lib/icons/LocationIcon';
import LocationPanelData from './LocationPanelData/LocationPanelData';

type LocationPanelLoaderProps = {
    cols: number;
    rows?: number;
    isLoading: boolean;
};

const LocationPanelLoader: React.FC<LocationPanelLoaderProps> = ({
    cols,
    rows,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'LOCATION';
    const ICON: React.ReactNode = <LocationIcon />;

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
        <LocationPanelData label={LABEL} icon={ICON} cols={cols} rows={rows} />
    );
};

export default LocationPanelLoader;
