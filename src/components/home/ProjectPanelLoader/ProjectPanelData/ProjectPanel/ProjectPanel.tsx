'use client';

import { useState } from 'react';
import Link from 'next/link';
import EditButton from '@/components/home/EditButton/EditButton';
import PanelDropdown from '@/components/home/PanelDropdown/PanelDropdown';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import usePanelEdit from '@/components/home/usePanelEdit';
import { Project } from '@/lib/static/types';
import HighlightHelpers from '@/lib/utils/HighlightHelpers';
import styles from './ProjectPanel.module.scss';
import ProjectStatus from './ProjectStatus/ProjectStatus';

type ProjectPanelProps = {
    projects: Project[];
    initialId: number | null;
    label: string;
    icon: React.ReactNode;
    cols: number;
};

const ProjectPanel: React.FC<ProjectPanelProps> = ({
    projects,
    initialId,
    label,
    icon,
    cols,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { editFormRef, isEditing, setIsEditing } = usePanelEdit();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [highlightedId, setHighlightedId] = useState<number | null>(
        initialId
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleToggleEdit = (): void => {
        setIsEditing((prev) => !prev);
    };

    const handleSelectProject = async (name: string): Promise<void> => {
        const selected = projects.find((p) => p.name === name);
        if (!selected) return;
        await HighlightHelpers.set('project', String(selected.id));
        setHighlightedId(selected.id);
        setIsEditing(false);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const project: Project | undefined = projects.find(
        (p) => p.id === highlightedId
    );

    const headerAction: React.ReactNode = (
        <EditButton onClick={handleToggleEdit} active={isEditing} />
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <StatusPanel
            label={label}
            icon={icon}
            cols={cols}
            headerAction={headerAction}
            href="/projects"
        >
            {isEditing ? (
                <div ref={editFormRef} className={styles['edit-form']}>
                    <PanelDropdown
                        options={projects.map((p) => p.name)}
                        value={project?.name ?? ''}
                        onChange={handleSelectProject}
                        placeholder="Project"
                    />
                </div>
            ) : project ? (
                // The projects page arrives with this project's summary open
                <Link
                    href={`/projects?project=${project.id}`}
                    className={styles.content}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        className={styles.icon}
                        src={project.icon}
                        alt=""
                        width={56}
                        height={56}
                    />
                    <span className={styles.info}>
                        <span className={styles.name}>{project.name}</span>
                        <ProjectStatus status={project.status} />
                    </span>
                </Link>
            ) : (
                <span className={styles.empty}>—</span>
            )}
        </StatusPanel>
    );
};

export default ProjectPanel;
