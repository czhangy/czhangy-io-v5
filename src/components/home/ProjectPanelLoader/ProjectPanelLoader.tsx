import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import HammerIcon from '@/lib/icons/HammerIcon';
import ProjectPanelData from './ProjectPanelData/ProjectPanelData';

type ProjectPanelLoaderProps = {
    cols: number;
    isLoading: boolean;
};

const ProjectPanelLoader: React.FC<ProjectPanelLoaderProps> = ({
    cols,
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
        <StatusPanel label={LABEL} icon={ICON} cols={cols} isLoading />
    ) : (
        <ProjectPanelData label={LABEL} icon={ICON} cols={cols} />
    );
};

export default ProjectPanelLoader;
