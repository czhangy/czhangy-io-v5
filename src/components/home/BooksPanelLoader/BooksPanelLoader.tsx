import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import BookIcon from '@/lib/icons/BookIcon';
import BooksPanelData from './BooksPanelData/BooksPanelData';

type BooksPanelLoaderProps = {
    cols: number;
    rows?: number;
    limit: number;
    mobileOrder?: number;
    isLoading: boolean;
};

const BooksPanelLoader: React.FC<BooksPanelLoaderProps> = ({
    cols,
    rows,
    limit,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'READING';
    const ICON: React.ReactNode = <BookIcon />;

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
        <BooksPanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            rows={rows}
            limit={limit}
            mobileOrder={mobileOrder}
        />
    );
};

export default BooksPanelLoader;
