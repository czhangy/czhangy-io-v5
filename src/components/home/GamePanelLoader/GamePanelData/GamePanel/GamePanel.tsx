'use client';

import { useState } from 'react';
import Link from 'next/link';
import EditButton from '@/components/home/EditButton/EditButton';
import PanelDropdown from '@/components/home/PanelDropdown/PanelDropdown';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import usePanelEdit from '@/components/home/usePanelEdit';
import { Game } from '@/lib/static/types';
import GameHelpers from '@/lib/utils/GameHelpers';
import HighlightHelpers from '@/lib/utils/HighlightHelpers';
import GameName from './GameName/GameName';
import styles from './GamePanel.module.scss';

type GamePanelProps = {
    initialGame: Game | null;
    label: string;
    icon: React.ReactNode;
    cols: number;
    rows?: number;
};

const GamePanel: React.FC<GamePanelProps> = ({
    initialGame,
    label,
    icon,
    cols,
    rows,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { editFormRef, isEditing, setIsEditing } = usePanelEdit();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [game, setGame] = useState<Game | null>(initialGame);
    const [games, setGames] = useState<Game[]>([]);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleEdit = async (): Promise<void> => {
        setIsEditing(true);
        const games = await GameHelpers.list();
        if (games) setGames(games);
    };

    const handleCancel = (): void => {
        setIsEditing(false);
        setGames([]);
    };

    const handleDropdownChange = async (value: string): Promise<void> => {
        const selected = games.find((g) => g.name === value);
        if (!selected) return;
        await HighlightHelpers.set('game', String(selected.id));
        setGame(selected);
        handleCancel();
    };

    const handleToggleEdit = async (): Promise<void> => {
        if (isEditing) {
            handleCancel();
            return;
        }
        await handleEdit();
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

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
            href="/status/games"
        >
            {isEditing ? (
                <div ref={editFormRef} className={styles['edit-form']}>
                    <PanelDropdown
                        value={game?.name ?? ''}
                        onChange={handleDropdownChange}
                        options={games.map((g) => g.name)}
                        placeholder="— Select a game —"
                    />
                </div>
            ) : (
                // The games page arrives with this game in the console
                <Link
                    href={
                        game ? `/status/games?game=${game.id}` : '/status/games'
                    }
                    className={styles.content}
                >
                    {game ? (
                        <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                className={styles.icon}
                                src={game.icon}
                                alt={`${game.name} icon`}
                                width={56}
                                height={56}
                            />
                            <div className={styles.info}>
                                <GameName name={game.name} />
                                <span className={styles['genre-tag']}>
                                    {game.genre}
                                </span>
                            </div>
                        </>
                    ) : (
                        <span className={styles.empty}>—</span>
                    )}
                </Link>
            )}
        </StatusPanel>
    );
};

export default GamePanel;
