import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { PREVIEW_COOKIE, SESSION_COOKIE } from '@/lib/static/constants';
import AuthHelpers from '@/lib/utils/AuthHelpers';
import BooksPanelLoader from './BooksPanelLoader/BooksPanelLoader';
import CardistryPanelLoader from './CardistryPanelLoader/CardistryPanelLoader';
import ContentPanelLoader from './ContentPanelLoader/ContentPanelLoader';
import FilePanel from './FilePanel/FilePanel';
import GamePanelLoader from './GamePanelLoader/GamePanelLoader';
import styles from './HomePage.module.scss';
import LocationPanelLoader from './LocationPanelLoader/LocationPanelLoader';
import NBAPanel from './NBAPanel/NBAPanel';
import ProjectPanelLoader from './ProjectPanelLoader/ProjectPanelLoader';
import SocialPanel from './SocialPanel/SocialPanel';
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
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    // One shared boundary: every panel stays a skeleton until all have resolved
    const renderPanels = (isLoading: boolean): React.ReactNode => (
        <>
            <LocationPanelLoader isLoading={isLoading} cols={5} />
            <SpotifyPanel isLoading={isLoading} cols={5} />
            <ContentPanelLoader
                isLoading={isLoading}
                cols={6}
                rows={3}
                mobileOrder={7}
            />
            <GamePanelLoader isLoading={isLoading} cols={5} />
            <ProjectPanelLoader isLoading={isLoading} cols={5} />
            <BooksPanelLoader
                isLoading={isLoading}
                cols={6}
                rows={isLoggedIn ? 2 : 3}
                limit={isLoggedIn ? 3 : 5}
                mobileOrder={8}
            />
            <VickyPanel
                isLoading={isLoading}
                cols={4}
                rows={2}
                mobileOrder={9}
            />
            <NBAPanel isLoading={isLoading} cols={6} mobileOrder={6} />
            {isLoggedIn ? (
                <FilePanel isLoading={isLoading} cols={6} mobileOrder={4} />
            ) : null}
            <CardistryPanelLoader
                isLoading={isLoading}
                cols={6}
                mobileOrder={5}
            />
            <SocialPanel isLoading={isLoading} cols={4} mobileOrder={10} />
        </>
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['home-page']}>
            <div className={styles.grid}>
                <Suspense fallback={renderPanels(true)}>
                    {renderPanels(false)}
                </Suspense>
            </div>
        </div>
    );
};

export default HomePage;
