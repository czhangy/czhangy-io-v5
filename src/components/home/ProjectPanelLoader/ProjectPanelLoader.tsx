import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import HammerIcon from '@/lib/icons/HammerIcon';
import ProjectPanelData from './ProjectPanelData/ProjectPanelData';

type ProjectPanelLoaderProps = {
    cols: number;
    mobileOrder: number;
    isLoading: boolean;
};

const ProjectPanelLoader: React.FC<ProjectPanelLoaderProps> = ({
    cols,
    mobileOrder,
    isLoading,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const LABEL: string = 'BUILDING';
    const ICON: React.ReactNode = <HammerIcon />;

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
        <ProjectPanelData
            label={LABEL}
            icon={ICON}
            cols={cols}
            mobileOrder={mobileOrder}
        />
    );
};

export default ProjectPanelLoader;
