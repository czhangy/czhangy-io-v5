import type { Metadata } from 'next';
import ProjectsPage from '@/components/projects/ProjectsPage';

export const metadata: Metadata = { title: 'Projects' };

type ProjectsProps = {
    searchParams: Promise<{ project?: string }>;
};

const Projects = async ({ searchParams }: ProjectsProps) => {
    const { project } = await searchParams;

    return <ProjectsPage openId={project ? Number(project) : null} />;
};

export default Projects;
