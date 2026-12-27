import { Suspense } from 'react';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import QuoteMarksIcon from '@/lib/icons/QuoteMarksIcon';
import LogPanelData from './LogPanelData/LogPanelData';

type LogPanelProps = {
    cols: number;
    mobileOrder: number;
};

const LogPanel: React.FC<LogPanelProps> = ({ cols, mobileOrder }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'BRAINDUMPING';
    const ICON: React.ReactNode = <QuoteMarksIcon />;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <Suspense
            fallback={
                <StatusPanel
                    label={LABEL}
                    icon={ICON}
                    cols={cols}
                    mobileOrder={mobileOrder}
                    isLoading
                />
            }
        >
            <LogPanelData
                label={LABEL}
                icon={ICON}
                cols={cols}
                mobileOrder={mobileOrder}
            />
        </Suspense>
    );
};

export default LogPanel;
