'use client';

import { useState } from 'react';
import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import PowerIcon from '@/lib/icons/PowerIcon';
import styles from './CrtMonitor.module.scss';

type CrtMonitorProps = {
    children: React.ReactNode;
};

const CrtMonitor: React.FC<CrtMonitorProps> = ({ children }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];
    // The solid blocks of the swivel stand, from the top down
    const STAND_BLOCKS: string[] = ['neck', 'base'];

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isOn, setIsOn] = useState<boolean>(true);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handlePowerClick = (): void => {
        setIsOn((prev) => !prev);
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <OrbitStage
            defaultPitch={0}
            className={styles.monitor}
            stageClassName={styles.viewpoint}
        >
            <div className={styles.screen}>
                {/* Hidden rather than unmounted, so it comes back as it was */}
                <div className={isOn ? undefined : styles.off}>{children}</div>
            </div>
            <div className={styles.chin}>
                <span className={styles.speaker} aria-hidden />
                <span className={styles.brand} aria-hidden>
                    CZ-2001
                </span>
                <span className={styles.controls}>
                    <span
                        className={`${styles.light}${isOn ? '' : ` ${styles['light--off']}`}`}
                        aria-hidden
                    />
                    <button
                        type="button"
                        className={styles.power}
                        aria-label="Power"
                        aria-pressed={isOn}
                        onClick={handlePowerClick}
                        data-no-orbit
                    >
                        <PowerIcon />
                    </button>
                </span>
            </div>
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.side} ${styles[`side--${side}`]}`}
                    aria-hidden
                >
                    {side === 'bottom' ? (
                        <span className={styles.serial}>
                            SERIAL NO. CZ-2001-0001
                        </span>
                    ) : null}
                </span>
            ))}
            <span className={styles.back} aria-hidden />
            <span className={styles.tube} aria-hidden>
                {SIDES.map((side) => (
                    <span
                        key={side}
                        className={`${styles.wall} ${styles[`wall--${side}`]}`}
                    />
                ))}
                <span className={styles.rear}>
                    <span className={styles.vents} />
                    <Polaroid
                        src="/img/red-turtleneck.jpg"
                        className={styles.photo}
                    />
                    <span className={styles.cable} />
                </span>
            </span>
            {STAND_BLOCKS.map((block) => (
                <span
                    key={block}
                    className={`${styles.block} ${styles[block]}`}
                    aria-hidden
                >
                    {[...SIDES, 'back'].map((face) => (
                        <span
                            key={face}
                            className={`${styles.face} ${styles[`face--${face}`]}`}
                        />
                    ))}
                </span>
            ))}
        </OrbitStage>
    );
};

export default CrtMonitor;
