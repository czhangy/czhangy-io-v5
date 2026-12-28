import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import TVIcon from '@/lib/icons/TVIcon';
import ContentPanelData from './ContentPanelData/ContentPanelData';

type ContentPanelLoaderProps = {
    cols: number;
    rows?: number;
    mobileOrder?: number;
    isLoading: boolean;
};

const ContentPanelLoader: React.FC<ContentPanelLoaderProps> = ({
    cols,
    rows,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'WATCHING';
    const ICON: React.ReactNode = <TVIcon />;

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
        <ContentPanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            rows={rows}
            mobileOrder={mobileOrder}
        />
    );
};

export default ContentPanelLoader;
