import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import HeadphonesIcon from '@/lib/icons/HeadphonesIcon';
import SpotifyPanelData from './SpotifyPanelData/SpotifyPanelData';

type SpotifyPanelProps = {
    cols: number;
    rows?: number;
    isLoading: boolean;
};

const SpotifyPanel: React.FC<SpotifyPanelProps> = ({
    cols,
    rows,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'BLASTING';
    const ICON: React.ReactNode = <HeadphonesIcon />;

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
        <SpotifyPanelData label={LABEL} icon={ICON} cols={cols} rows={rows} />
    );
};

export default SpotifyPanel;
