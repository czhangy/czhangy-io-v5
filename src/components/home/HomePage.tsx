import { cookies } from 'next/headers';
import ListIcon from '@/lib/icons/ListIcon';
import { PREVIEW_COOKIE, SESSION_COOKIE } from '@/lib/static/constants';
import AuthHelpers from '@/lib/utils/AuthHelpers';
import BooksPanelLoader from './BooksPanelLoader/BooksPanelLoader';
import CardistryPanelLoader from './CardistryPanelLoader/CardistryPanelLoader';
import ContentPanelLoader from './ContentPanelLoader/ContentPanelLoader';
import GamePanelLoader from './GamePanelLoader/GamePanelLoader';
import styles from './HomePage.module.scss';
import LocationPanelLoader from './LocationPanelLoader/LocationPanelLoader';
import LogPanel from './LogPanel/LogPanel';
import NavPanel from './NavPanel/NavPanel';
import NBAPanel from './NBAPanel/NBAPanel';
import SpotifyPanel from './SpotifyPanel/SpotifyPanel';
import VickyPanel from './VickyPanel/VickyPanel';

const HomePage = async () => {
    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    const viewRole = AuthHelpers.getViewRole(
        token ? await AuthHelpers.verifyToken(token) : null,
        cookieStore.get(PREVIEW_COOKIE)?.value
    );
    const isLoggedIn: boolean = !!viewRole;

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['home-page']}>
            <div className={styles.grid}>
                <LocationPanelLoader cols={5} />
                <SpotifyPanel cols={5} />
                <ContentPanelLoader cols={6} rows={3} mobileOrder={5} />
                <GamePanelLoader cols={5} />
                <CardistryPanelLoader cols={5} />
                <BooksPanelLoader
                    cols={6}
                    rows={isLoggedIn ? 2 : 3}
                    limit={isLoggedIn ? 3 : 5}
                    mobileOrder={6}
                />
                <VickyPanel cols={4} rows={2} mobileOrder={7} />
                <NBAPanel cols={6} mobileOrder={4} />
                {isLoggedIn ? <LogPanel cols={8} mobileOrder={8} /> : null}
                <NavPanel
                    label="BUILDING"
                    icon={<ListIcon />}
                    href="/projects"
                    action="VIEW PROJECTS"
                    cols={isLoggedIn ? 8 : 10}
                    mobileOrder={9}
                />
            </div>
        </div>
    );
};

export default HomePage;
