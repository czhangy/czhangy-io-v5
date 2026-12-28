'use client';

import { useEffect, useRef, useState } from 'react';
import EditButton from '@/components/home/EditButton/EditButton';
import PanelDropdown from '@/components/home/PanelDropdown/PanelDropdown';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import { Move } from '@/lib/static/types';
import CardistryHelpers from '@/lib/utils/CardistryHelpers';
import MoveHelpers from '@/lib/utils/MoveHelpers';
import styles from './CardistryPanel.module.scss';

type CardistryPanelProps = {
    initialMove: Move | null;
    label: string;
    icon: React.ReactNode;
    cols: number;
    rows?: number;
    mobileOrder: number;
};

const CardistryPanel: React.FC<CardistryPanelProps> = ({
    initialMove,
    label,
    icon,
    cols,
    rows,
    mobileOrder,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const editFormRef = useRef<HTMLDivElement>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [activeMove, setActiveMove] = useState<Move | null>(initialMove);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [moves, setMoves] = useState<Move[]>([]);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleEdit = async (): Promise<void> => {
        setIsEditing(true);
        const moves = await MoveHelpers.list();
        if (moves) setMoves(moves);
    };

    const handleCancel = (): void => {
        setIsEditing(false);
        setMoves([]);
    };

    const handleSelect = async (move: Move): Promise<void> => {
        const updated = await MoveHelpers.highlight(move.id);
        if (!updated) return;
        setActiveMove(updated);
        handleCancel();
    };

    const handleDropdownChange = async (value: string): Promise<void> => {
        const move = moves.find((m) => m.name === value);
        if (move) await handleSelect(move);
    };

    const handleToggleEdit = async (): Promise<void> => {
        if (isEditing) {
            handleCancel();
            return;
        }
        await handleEdit();
    };

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                editFormRef.current &&
                !editFormRef.current.contains(e.target as Node)
            ) {
                handleCancel();
            }
        };
        if (isEditing) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, [isEditing]);

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const proficiency =
        activeMove && !CardistryHelpers.isRoutine(activeMove.type)
            ? CardistryHelpers.getProficiency(activeMove.count)
            : null;

    const moveDetails: React.ReactNode = (
        <>
            <div className={styles.left}>
                <span className={styles.name}>{activeMove?.name ?? '—'}</span>
                {activeMove?.type ? (
                    <div className={styles.metadata}>
                        <span className={styles['type-tag']}>
                            {CardistryHelpers.getTypeLabel(activeMove.type)}
                        </span>
                    </div>
                ) : null}
            </div>
            {proficiency ? (
                <div className={styles.proficiency}>
                    <div className={styles.pips}>
                        {[0, 1, 2].map((i) => (
                            <span
                                key={i}
                                className={`${styles.pip}${i < proficiency.tier ? ` ${styles['pip--filled']}` : ''}`}
                            />
                        ))}
                    </div>
                    <span className={styles.count}>{proficiency.display}</span>
                </div>
            ) : null}
        </>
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
            rows={rows}
            headerAction={headerAction}
            mobileOrder={mobileOrder}
            href="/status/carding"
        >
            {isEditing ? (
                <div ref={editFormRef} className={styles['edit-form']}>
                    <PanelDropdown
                        value={activeMove?.name ?? ''}
                        onChange={handleDropdownChange}
                        options={moves.map((m) => m.name)}
                        placeholder="— Select a move —"
                    />
                </div>
            ) : activeMove?.tutorial ? (
                <a
                    href={activeMove.tutorial}
                    className={styles.content}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {moveDetails}
                </a>
            ) : (
                <div className={styles.content}>{moveDetails}</div>
            )}
        </StatusPanel>
    );
};

export default CardistryPanel;
