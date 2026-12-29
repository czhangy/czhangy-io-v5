import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import Walls from '@/components/common/Walls/Walls';
import MuteIcon from '@/lib/icons/MuteIcon';
import PowerIcon from '@/lib/icons/PowerIcon';
import SoundIcon from '@/lib/icons/SoundIcon';
import { CIRCLE_OUTLINE } from '@/lib/static/constants';
import { Game } from '@/lib/static/types';
import ConsoleBack from './ConsoleBack/ConsoleBack';
import GameScreen from './GameScreen/GameScreen';
import styles from './Handheld.module.scss';

type HandheldProps = {
    game: Game | null;
    isAdmin: boolean;
    isMuted: boolean;
    isOn: boolean;
    onTogglePower: () => void;
    onStep: (step: number) => void;
    onToggleMute: () => void;
    onEdit: () => void;
    onDelete: () => void;
};

const Handheld: React.FC<HandheldProps> = ({
    game,
    isAdmin,
    isMuted,
    isOn,
    onTogglePower,
    onStep,
    onToggleMute,
    onEdit,
    onDelete,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // The front and back of the case, joined by walls
    const FACES: string[] = ['front', 'rear'];
    // Flat on top and bottom with straight sides, rounder at the lower corners
    const OUTLINE: string =
        'M80 38C300 32 700 32 920 38C964 40 992 62 993 106L996 420C996 490 955 528 880 534C700 548 300 548 120 534C45 528 4 490 4 420L7 106C8 62 36 40 80 38Z';
    // The window around the screen, tapering slightly toward its foot
    const LENS: string =
        'M236 56C360 52 640 52 764 56C784 57 795 68 794 86L778 482C777 501 764 512 744 513C590 520 410 520 256 513C236 512 223 501 222 482L206 86C205 68 216 57 236 56Z';
    const DIRECTIONS: { name: string; label: string; step: number }[] = [
        { name: 'up', label: 'Previous game', step: -1 },
        { name: 'left', label: 'Previous game', step: -1 },
        { name: 'right', label: 'Next game', step: 1 },
        { name: 'down', label: 'Next game', step: 1 },
    ];

    const CROSS: string = 'M1 0H2V1H3V2H2V3H1V2H0V1H1Z';
    const PILL: string =
        'M10 0H42C47.5 0 52 4.5 52 10C52 15.5 47.5 20 42 20H10C4.5 20 0 15.5 0 10C0 4.5 4.5 0 10 0Z';
    // How far the controls stand off the face
    const LIFT: string = '0.6rem';
    // How far back the case reaches
    const DEPTH: string = '2rem';
    // The case is a plain rounded box on phones, where the outline above would
    // be stretched out of shape
    const EDGES: string[] = ['top', 'right', 'bottom', 'left'];
    const CORNERS: { name: string; outline: string }[] = [
        { name: 'top-left', outline: 'M0 100C0 45 45 0 100 0' },
        { name: 'top-right', outline: 'M0 0C55 0 100 45 100 100' },
        { name: 'bottom-right', outline: 'M100 0C100 55 55 100 0 100' },
        { name: 'bottom-left', outline: 'M100 100C45 100 0 55 0 0' },
    ];
    // Only there to look and press like the real thing
    const FACE_BUTTONS: string[] = ['b', 'a'];

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const options = [
        {
            name: 'sound',
            label: 'Sound',
            isPressed: !isMuted,
            icon: isMuted ? <MuteIcon /> : <SoundIcon />,
            onClick: onToggleMute,
        },
        {
            name: 'power',
            label: 'Power',
            isPressed: isOn,
            icon: <PowerIcon />,
            onClick: onTogglePower,
        },
    ];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <OrbitStage defaultPitch={0} className={styles.handheld}>
            <span className={styles.shell} aria-hidden>
                {FACES.map((face) => (
                    <span
                        key={face}
                        className={`${styles.layer} ${styles[`layer--${face}`]}`}
                    >
                        <svg viewBox="0 0 1000 560" preserveAspectRatio="none">
                            <path className={styles.outline} d={OUTLINE} />
                            {face === 'front' ? (
                                <path className={styles.lens} d={LENS} />
                            ) : null}
                        </svg>
                    </span>
                ))}
                <Walls
                    outline={OUTLINE}
                    width={1000}
                    height={560}
                    depth={DEPTH}
                    maxTurn={12}
                    className={styles['case-walls']}
                />
                {EDGES.map((edge) => (
                    <span
                        key={edge}
                        className={`${styles.edge} ${styles[`edge--${edge}`]}`}
                    />
                ))}
                {CORNERS.map(({ name, outline }) => (
                    <span
                        key={name}
                        className={`${styles.corner} ${styles[`corner--${name}`]}`}
                    >
                        <Walls
                            outline={outline}
                            width={100}
                            height={100}
                            depth={DEPTH}
                            maxTurn={24}
                            className={styles['case-walls']}
                        />
                    </span>
                ))}
            </span>
            <span
                className={`${styles.light}${isOn ? ` ${styles['light--on']}` : ''}`}
                aria-hidden
            >
                POWER
            </span>
            <div className={styles.bezel}>
                <div className={styles.screen} aria-live="polite">
                    {!isOn ? null : game ? (
                        <GameScreen
                            key={game.id}
                            game={game}
                            isAdmin={isAdmin}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ) : (
                        <span className={styles.empty}>INSERT CARTRIDGE</span>
                    )}
                </div>
                <span className={styles.brand} aria-hidden>
                    CZ-POCKET
                </span>
            </div>
            <div className={styles.dpad}>
                <Walls
                    outline={CROSS}
                    width={3}
                    height={3}
                    depth={LIFT}
                    className={styles['control-walls']}
                />
                <span className={styles.hub} aria-hidden />
                {DIRECTIONS.map(({ name, label, step }) => (
                    <button
                        key={name}
                        type="button"
                        className={`${styles.arm} ${styles[`arm--${name}`]}`}
                        aria-label={label}
                        onClick={() => onStep(step)}
                        data-no-orbit
                    />
                ))}
            </div>
            <div className={styles.buttons}>
                {FACE_BUTTONS.map((name) => (
                    <button
                        key={name}
                        type="button"
                        className={`${styles.round} ${styles[`round--${name}`]}`}
                        tabIndex={-1}
                        aria-hidden
                        data-no-orbit
                    >
                        <Walls
                            outline={CIRCLE_OUTLINE}
                            width={100}
                            height={100}
                            depth={LIFT}
                            maxTurn={24}
                            className={styles['control-walls']}
                        />
                        {name.toUpperCase()}
                    </button>
                ))}
            </div>
            {options.map(({ name, label, isPressed, icon, onClick }) => (
                <button
                    key={name}
                    type="button"
                    className={`${styles.option} ${styles[name]}`}
                    aria-label={label}
                    aria-pressed={isPressed}
                    onClick={onClick}
                    data-no-orbit
                >
                    <span className={styles.pill}>
                        <Walls
                            outline={PILL}
                            width={52}
                            height={20}
                            depth={LIFT}
                            className={styles['control-walls']}
                        />
                        {icon}
                    </span>
                </button>
            ))}
            <span className={styles.speaker} aria-hidden />
            <span className={styles.rear}>
                <ConsoleBack />
            </span>
        </OrbitStage>
    );
};

export default Handheld;
