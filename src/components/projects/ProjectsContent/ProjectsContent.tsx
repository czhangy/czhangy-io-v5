'use client';

import { useState } from 'react';
import { useSession } from '@/lib/context/SessionContext';
import { Project } from '@/lib/static/types';
import ProjectHelpers from '@/lib/utils/ProjectHelpers';
import AddProjectCard from './AddProjectCard/AddProjectCard';
import AddProjectModal from './AddProjectModal/AddProjectModal';
import EditProjectModal from './EditProjectModal/EditProjectModal';
import ProjectCard from './ProjectCard/ProjectCard';
import styles from './ProjectsContent.module.scss';
import ProjectTable from './ProjectTable/ProjectTable';
import ViewProjectModal from './ViewProjectModal/ViewProjectModal';

type ProjectsContentProps = {
    projects: Project[];
    openId: number | null;
};

const ProjectsContent: React.FC<ProjectsContentProps> = ({
    projects: initialProjects,
    openId,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Order the cards are laid out on the table
    const STATUS_ORDER: string[] = ['In Development', 'Live', 'Archived'];

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [projects, setProjects] = useState<Project[]>(initialProjects);
    const [viewing, setViewing] = useState<{
        id: number;
        originRect: DOMRect;
        isClosing: boolean;
    } | null>(null);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [isAddOpen, setIsAddOpen] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleAdd = (project: Project): void => {
        setProjects((prev) => [...prev, project]);
    };

    const handleUpdate = (updated: Project): void => {
        setProjects((prev) =>
            prev.map((p) => (p.id === updated.id ? updated : p))
        );
        setEditingProject(null);
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await ProjectHelpers.delete(id);
        if (!success) return;
        setProjects((prev) => prev.filter((p) => p.id !== id));
    };

    const handleEditViewed = (project: Project): void => {
        setViewing(null);
        setEditingProject(project);
    };

    const handleViewCloseStart = (): void => {
        setViewing((prev) => (prev ? { ...prev, isClosing: true } : null));
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    // Scattered but repeatable, so server and client renders match
    const getTilt = (index: number): number => ((index * 5 + 2) % 7) - 3;

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    const viewingProject: Project | undefined = projects.find(
        (p) => p.id === viewing?.id
    );

    const sortedProjects: Project[] = [...projects].sort(
        (a, b) =>
            STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
            a.name.localeCompare(b.name)
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['projects-content']}>
            <ProjectTable>
                <div className={styles.top}>
                    {sortedProjects.map((project, index) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            tilt={getTilt(index)}
                            opensOnArrival={project.id === openId}
                            isOpen={
                                viewing?.id === project.id && !viewing.isClosing
                            }
                            onSelect={(originRect: DOMRect) =>
                                setViewing({
                                    id: project.id,
                                    originRect,
                                    isClosing: false,
                                })
                            }
                        />
                    ))}
                    {isAdmin ? (
                        <AddProjectCard
                            tilt={getTilt(sortedProjects.length)}
                            onClick={() => setIsAddOpen(true)}
                        />
                    ) : null}
                </div>
            </ProjectTable>
            {isAddOpen ? (
                <AddProjectModal
                    onClose={() => setIsAddOpen(false)}
                    onAdd={handleAdd}
                />
            ) : null}
            {viewing && viewingProject ? (
                <ViewProjectModal
                    project={viewingProject}
                    isAdmin={isAdmin}
                    originRect={viewing.originRect}
                    onClose={() => setViewing(null)}
                    onCloseStart={handleViewCloseStart}
                    onEdit={() => handleEditViewed(viewingProject)}
                    onDelete={() => handleDelete(viewingProject.id)}
                />
            ) : null}
            {editingProject ? (
                <EditProjectModal
                    project={editingProject}
                    onClose={() => setEditingProject(null)}
                    onEdit={handleUpdate}
                />
            ) : null}
        </div>
    );
};

export default ProjectsContent;
