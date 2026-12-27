import { prisma } from '@/lib/static/prisma';
import { Project } from '@/lib/static/types';
import ProjectPanel from './ProjectPanel/ProjectPanel';

type ProjectPanelDataProps = {
    label: string;
    icon: React.ReactNode;
    cols: number;
    mobileOrder: number;
};

const ProjectPanelData = async ({
    label,
    icon,
    cols,
    mobileOrder,
}: ProjectPanelDataProps) => {
    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const fetchProjects = async (): Promise<Project[]> => {
        try {
            const records = await prisma.projects.findMany({
                orderBy: { name: 'asc' },
            });
            return records.map((r) => ({
                id: r.id,
                name: r.name,
                description: r.description,
                icon: r.icon,
                status: r.status,
                url: r.url,
            }));
        } catch {}
        return [];
    };

    const fetchHighlightedId = async (): Promise<number | null> => {
        try {
            const item = await prisma.highlights.findUnique({
                where: { key: 'project' },
            });
            if (item) return Number(item.value);
        } catch {}
        return null;
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const [projects, highlightedId] = await Promise.all([
        fetchProjects(),
        fetchHighlightedId(),
    ]);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <ProjectPanel
            projects={projects}
            initialId={highlightedId}
            label={label}
            icon={icon}
            cols={cols}
            mobileOrder={mobileOrder}
        />
    );
};

export default ProjectPanelData;
