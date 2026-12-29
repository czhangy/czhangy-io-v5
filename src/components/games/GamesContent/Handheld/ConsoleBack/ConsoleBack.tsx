import { Fragment } from 'react';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import Walls from '@/components/games/GamesContent/Handheld/Walls/Walls';
import { CIRCLE_OUTLINE } from '@/lib/static/constants';
import styles from './ConsoleBack.module.scss';

const ConsoleBack: React.FC = () => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Matched by the corner radii of each grip's face
    const GRIPS: { name: string; outline: string }[] = [
        {
            name: 'grip-left',
            outline:
                'M58 0H111C121 0 130 8 130 18V240C130 250 121 258 111 258H58C26 258 0 232 0 201V57C0 26 26 0 58 0Z',
        },
        {
            name: 'grip-right',
            outline:
                'M19 0H72C104 0 130 26 130 57V201C130 232 104 258 72 258H19C9 258 0 250 0 240V18C0 8 9 0 19 0Z',
        },
    ];
    // How far the grips and screw collars stand off the back
    const RAISE: string = '0.5rem';
    const SCREWS: string[] = [
        'top-left',
        'top-right',
        'bottom-left',
        'bottom-right',
    ];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={styles.back} aria-hidden>
            <Polaroid src="/img/white-sweater.jpg" className={styles.photo} />
            {GRIPS.map(({ name, outline }) => (
                <span key={name} className={`${styles.grip} ${styles[name]}`}>
                    <Walls
                        outline={outline}
                        width={130}
                        height={258}
                        depth={RAISE}
                        maxTurn={24}
                        className={styles.walls}
                    />
                </span>
            ))}
            {SCREWS.map((screw) => (
                <Fragment key={screw}>
                    <span className={`${styles.head} ${styles[screw]}`} />
                    <span className={`${styles.collar} ${styles[screw]}`}>
                        <Walls
                            outline={CIRCLE_OUTLINE}
                            width={100}
                            height={100}
                            depth={RAISE}
                            className={styles.walls}
                        />
                        <span className={styles.rim} />
                        <span className={styles.well}>
                            <Walls
                                outline={CIRCLE_OUTLINE}
                                width={100}
                                height={100}
                                depth={RAISE}
                                className={styles.walls}
                            />
                        </span>
                    </span>
                </Fragment>
            ))}
        </span>
    );
};

export default ConsoleBack;
