import Cartridge from '@/components/games/GamesContent/Cartridge/Cartridge';
import { Game } from '@/lib/static/types';
import styles from './CartridgeRack.module.scss';

type CartridgeRackProps = {
    games: Game[];
    insertedId: number | null;
    searchQuery: string;
    isMatch: (game: Game) => boolean;
    onInsert: (game: Game) => void;
    // Ends the rack with a blank cartridge for adding another
    onAdd?: () => void;
};

const CartridgeRack: React.FC<CartridgeRackProps> = ({
    games,
    insertedId,
    searchQuery,
    isMatch,
    onInsert,
    onAdd,
}) => {
    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <ul className={styles.rack}>
            {games.map((game) => (
                <li
                    key={game.id}
                    className={`${styles.slot}${isMatch(game) ? '' : ` ${styles['slot--dimmed']}`}${game.id === insertedId ? ` ${styles['slot--inserted']}` : ''}`}
                >
                    <button
                        type="button"
                        className={styles.pick}
                        aria-label={`${game.id === insertedId ? 'Eject' : 'Play'} ${game.name}`}
                        onClick={() => onInsert(game)}
                    >
                        <Cartridge game={game} searchQuery={searchQuery} />
                    </button>
                </li>
            ))}
            {onAdd ? (
                <li className={styles.slot}>
                    <button
                        type="button"
                        className={styles.blank}
                        onClick={onAdd}
                    >
                        + ADD GAME
                    </button>
                </li>
            ) : null}
        </ul>
    );
};

export default CartridgeRack;
