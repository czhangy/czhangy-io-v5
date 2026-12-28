import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import QuoteMarksIcon from '@/lib/icons/QuoteMarksIcon';
import FilePanelData from './FilePanelData/FilePanelData';

type FilePanelProps = {
    cols: number;
    mobileOrder: number;
    isLoading: boolean;
};

const FilePanel: React.FC<FilePanelProps> = ({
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
        <FilePanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            mobileOrder={mobileOrder}
        />
    );
};

export default FilePanel;
