import Footer from '@/components/layout/Footer/Footer';
import Navbar from '@/components/layout/Navbar/Navbar';
import SessionProvider from '@/lib/context/SessionContext';
import { PREVIEW_COOKIE, SESSION_COOKIE } from '@/lib/static/constants';
import '@/lib/styles/globals.scss';
import type { Metadata } from 'next';
import { Caveat, Geist, Geist_Mono } from 'next/font/google';
import { cookies } from 'next/headers';
import AuthHelpers from '@/lib/utils/AuthHelpers';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

// Handwriting, used sparingly, so it isn't preloaded on every page
const caveat = Caveat({
    variable: '--font-caveat',
    subsets: ['latin'],
    preload: false,
});

export const metadata: Metadata = {
    title: {
        template: '%s • czhangy.io',
        default: 'czhangy.io',
    },
    description: "Charles Zhang's personal site",
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    const role = token ? await AuthHelpers.verifyToken(token) : null;
    const viewRole = AuthHelpers.getViewRole(
        role,
        cookieStore.get(PREVIEW_COOKIE)?.value
    );

    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable}`}
        >
            <body>
                <SessionProvider
                    isLoggedIn={!!viewRole}
                    role={viewRole}
                    isPreviewing={role !== viewRole}
                >
                    <div className="page-bg" />
                    <Navbar />
                    <main className="page-main">{children}</main>
                    <Footer />
                </SessionProvider>
            </body>
        </html>
    );
}
