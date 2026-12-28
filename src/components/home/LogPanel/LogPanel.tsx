import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import QuoteMarksIcon from '@/lib/icons/QuoteMarksIcon';
import LogPanelData from './LogPanelData/LogPanelData';

type LogPanelProps = {
    cols: number;
    mobileOrder: number;
    isLoading: boolean;
};

const LogPanel: React.FC<LogPanelProps> = ({
    cols,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'BRAINDUMPING';
    const ICON: React.ReactNode = <QuoteMarksIcon />;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return isLoading ? (
        <StatusPanel
            label={LABEL}
            icon={ICON}
            cols={cols}
            mobileOrder={mobileOrder}
            isLoading
        />
    ) : (
        <LogPanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            mobileOrder={mobileOrder}
        />
    );
};

export default LogPanel;
