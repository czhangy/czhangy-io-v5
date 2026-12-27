import { Suspense } from 'react';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import HammerIcon from '@/lib/icons/HammerIcon';
import ProjectPanelData from './ProjectPanelData/ProjectPanelData';

type ProjectPanelLoaderProps = {
    cols: number;
    mobileOrder: number;
};

const ProjectPanelLoader: React.FC<ProjectPanelLoaderProps> = ({
    cols,
    mobileOrder,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'BUILDING';
    const ICON: React.ReactNode = <HammerIcon />;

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
            <ProjectPanelData
                label={LABEL}
                icon={ICON}
                cols={cols}
                mobileOrder={mobileOrder}
            />
        </Suspense>
    );
};

export default ProjectPanelLoader;
