'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GlitchText from '@/components/common/GlitchText/GlitchText';
import PanelGlow from '@/components/common/PanelGlow/PanelGlow';
import { useSession } from '@/lib/context/SessionContext';
import HomeIcon from '@/lib/icons/HomeIcon';
import { Key } from '@/lib/static/enums';
import { NavItem } from '@/lib/static/types';
import AuthHelpers from '@/lib/utils/AuthHelpers';
import styles from './Navbar.module.scss';

const Navbar: React.FC = () => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const containerRef = useRef<HTMLDivElement>(null);
    const { isLoggedIn, role, isPreviewing } = useSession();
    const pathname = usePathname();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isOpen, setIsOpen] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    // A full reload so no component keeps state from the previous view
    const handleBadgeClick = (): void => {
        AuthHelpers.setPreview(!isPreviewing);
        window.location.reload();
    };

    const handleMenuToggleClick = (): void => {
        setIsOpen((prev) => !prev);
    };

    const handleMenuItemClick = (): void => {
        setIsOpen(false);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const allItems: NavItem[] = AuthHelpers.computeNavItems(
        isLoggedIn,
        role,
        pathname
    );

    const isAdmin: boolean = isPreviewing || role === 'ADMIN';
    const badgeLabel: string | null = isAdmin
        ? 'ADMIN'
        : isLoggedIn
          ? 'USER'
          : null;

    const badge: React.ReactNode = badgeLabel ? (
        <GlitchText
            as="span"
            text={badgeLabel}
            className={styles['session-badge']}
        />
    ) : null;

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        if (!isOpen) return;

        const handleOutsideClick = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === Key.Escape) setIsOpen(false);
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles.navbar}>
            <div className={styles['home-button']}>
                <Link href="/" className={styles.face} aria-label="Home">
                    <HomeIcon />
                </Link>
                <PanelGlow />
            </div>
            {badge ? (
                <div className={styles['session-tile']}>
                    {isAdmin ? (
                        <button
                            type="button"
                            className={`${styles.face} ${isPreviewing ? styles['face--previewing'] : ''}`}
                            onClick={handleBadgeClick}
                            aria-label="Preview logged out site"
                            aria-pressed={isPreviewing}
                        >
                            {badge}
                        </button>
                    ) : (
                        badge
                    )}
                    <PanelGlow />
                </div>
            ) : null}
            <div ref={containerRef} className={styles['global-nav']}>
                <div className={styles['nav-wrapper']}>
                    <div className={styles['nav-button']}>
                        <button
                            type="button"
                            className={`${styles.face} ${styles['nav-toggle']} ${isOpen ? styles['nav-toggle--open'] : ''}`}
                            onClick={handleMenuToggleClick}
                            aria-expanded={isOpen}
                            aria-label="Menu"
                        >
                            <span className={styles.bar} />
                            <span className={styles.bar} />
                            <span className={styles.bar} />
                        </button>
                        <PanelGlow />
                    </div>
                    <nav
                        className={`${styles.menu} ${isOpen ? styles['menu--open'] : ''}`}
                    >
                        {allItems.map((item: NavItem) => {
                            const isDisabled: boolean =
                                !isLoggedIn &&
                                AuthHelpers.isProtectedRoute(item.href);
                            const isSeparated: boolean =
                                item.href === '/register';

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`${styles['menu-item']}${isDisabled ? ` ${styles['menu-item--disabled']}` : ''}${isSeparated ? ` ${styles['menu-item--separated']}` : ''}`}
                                    onClick={handleMenuItemClick}
                                >
                                    {item.label.toUpperCase()}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
