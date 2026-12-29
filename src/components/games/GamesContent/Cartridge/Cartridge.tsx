import HighlightMatch from '@/components/common/HighlightMatch/HighlightMatch';
import { GAME_GENRES } from '@/lib/static/constants';
import { Game } from '@/lib/static/types';
import styles from './Cartridge.module.scss';

type CartridgeProps = {
    game: Game;
    searchQuery: string;
};

const Cartridge: React.FC<CartridgeProps> = ({ game, searchQuery }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Spreads neighbouring genres far apart around the color wheel
    const HUE_STEP: number = 137.5;
    // Slices of the outline stacked from front to back to give it thickness
    const LAYERS: number[] = Array.from({ length: 3 }, (_, i) => i);
    // A full-width grip lip over a slightly narrower body
    const OUTLINE: string =
        'M5 0H95Q100 0 100 5V14L97 17V59Q97 62 94 62H6Q3 62 3 59V17L0 14V5Q0 0 5 0Z';

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const hue: number = (GAME_GENRES.indexOf(game.genre) * HUE_STEP) % 360;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span
            className={styles.cartridge}
            style={{ '--shell': `hsl(${hue} 45% 42%)` } as React.CSSProperties}
        >
            <span className={styles.body}>
                {LAYERS.map((layer) => (
                    <span
                        key={layer}
                        className={`${styles.layer}${layer === 0 ? ` ${styles['layer--front']}` : ''}`}
                        style={{ '--layer': layer } as React.CSSProperties}
                        aria-hidden
                    >
                        <svg viewBox="0 0 100 62" preserveAspectRatio="none">
                            <path d={OUTLINE} />
                        </svg>
                    </span>
                ))}
                <span className={styles.face}>
                    <span className={styles.grip} aria-hidden>
                        CZ-POCKET
                    </span>
                    <span className={styles.label}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            className={styles.art}
                            src={game.icon}
                            alt=""
                            // Hosts like Bulbagarden refuse hotlinked images that
                            // name the page requesting them
                            referrerPolicy="no-referrer"
                            draggable={false}
                        />
                        <span className={styles.name}>
                            <HighlightMatch
                                text={game.name}
                                query={searchQuery}
                            />
                        </span>
                    </span>
                    <span className={styles.arrow} aria-hidden>
                        ▼
                    </span>
                </span>
            </span>
        </span>
    );
};

export default Cartridge;
