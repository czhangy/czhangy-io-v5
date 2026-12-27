'use client';

import { createContext, useContext } from 'react';
import { UserRole } from '@/lib/static/types';

type SessionContextValue = {
    isLoggedIn: boolean;
    role: UserRole | null;
    isPreviewing: boolean;
};

const SessionContext = createContext<SessionContextValue>({
    isLoggedIn: false,
    role: null,
    isPreviewing: false,
});

export const useSession = () => useContext(SessionContext);

type SessionProviderProps = {
    children: React.ReactNode;
    isLoggedIn: boolean;
    role: UserRole | null;
    isPreviewing: boolean;
};

const SessionProvider: React.FC<SessionProviderProps> = ({
    children,
    isLoggedIn,
    role,
    isPreviewing,
}) => (
    <SessionContext.Provider value={{ isLoggedIn, role, isPreviewing }}>
        {children}
    </SessionContext.Provider>
);

export default SessionProvider;
