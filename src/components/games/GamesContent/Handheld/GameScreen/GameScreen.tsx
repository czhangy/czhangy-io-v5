import AdminActions from '@/components/common/AdminActions/AdminActions';
import { Game } from '@/lib/static/types';
import styles from './GameScreen.module.scss';

type GameScreenProps = {
    game: Game;
    isAdmin: boolean;
    onEdit: () => void;
    onDelete: () => void;
};

const GameScreen: React.FC<GameScreenProps> = ({
    game,
    isAdmin,
    onEdit,
    onDelete,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const STARS: number[] = [1, 2, 3, 4, 5];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles.game}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                className={styles.art}
                src={game.icon}
                alt={`${game.name} icon`}
                referrerPolicy="no-referrer"
                draggable={false}
            />
            <div className={styles.details}>
                <span className={styles.name}>{game.name}</span>
                <span className={styles.genre}>{game.genre}</span>
                <span
                    className={styles.rating}
                    role="img"
                    aria-label={`Rated ${game.rating} out of 5`}
                >
                    {STARS.map((star) => (
                        <span
                            key={star}
                            className={`${styles.star}${game.rating >= star ? ` ${styles['star--full']}` : game.rating >= star - 0.5 ? ` ${styles['star--half']}` : ''}`}
                        >
                            ★
                        </span>
                    ))}
                </span>
                {isAdmin ? (
                    <div className={styles.admin} data-no-orbit>
                        <AdminActions
                            entryName={game.name}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default GameScreen;
