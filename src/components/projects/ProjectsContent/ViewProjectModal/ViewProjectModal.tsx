'use client';

import AdminActions from '@/components/common/AdminActions/AdminActions';
import Modal from '@/components/common/Modal/Modal';
import ProjectStamp from '@/components/projects/ProjectsContent/ProjectStamp/ProjectStamp';
import PageLinkIcon from '@/lib/icons/PageLinkIcon';
import { Project } from '@/lib/static/types';
import styles from './ViewProjectModal.module.scss';

type ViewProjectModalProps = {
    project: Project;
    isAdmin: boolean;
    originRect: DOMRect;
    onClose: () => void;
    onCloseStart: () => void;
    onEdit: () => void;
    onDelete: () => void;
};

const ViewProjectModal: React.FC<ViewProjectModalProps> = ({
    project,
    isAdmin,
    originRect,
    onClose,
    onCloseStart,
    onEdit,
    onDelete,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <Modal
            title="PROJECT SUMMARY"
            onClose={onClose}
            originRect={originRect}
            onCloseStart={onCloseStart}
            variant="blueprint"
        >
            <div className={styles.drawing}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={project.icon}
                    alt={`${project.name} icon`}
                    width={72}
                    height={72}
                    className={styles.icon}
                />
                <h2 className={styles.name}>{project.name}</h2>
                <ProjectStamp status={project.status} />
                <p className={styles.description}>{project.description}</p>
            </div>
            <div className={styles.footer}>
                <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.visit}
                    aria-label={`Visit ${project.name}`}
                >
                    <PageLinkIcon />
                </a>
                {isAdmin ? (
                    <AdminActions
                        entryName={project.name}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                ) : null}
            </div>
        </Modal>
    );
};

export default ViewProjectModal;
