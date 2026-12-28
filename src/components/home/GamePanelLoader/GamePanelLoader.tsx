import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import JoystickIcon from '@/lib/icons/JoystickIcon';
import GamePanelData from './GamePanelData/GamePanelData';

type GamePanelLoaderProps = {
    cols: number;
    rows?: number;
    isLoading: boolean;
};

const GamePanelLoader: React.FC<GamePanelLoaderProps> = ({
    cols,
    rows,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'GRINDING';
    const ICON: React.ReactNode = <JoystickIcon />;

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
        <GamePanelData label={LABEL} icon={ICON} cols={cols} rows={rows} />
    );
};

export default GamePanelLoader;
