import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    reactCompiler: true,
    logging: false,
    devIndicators: false,
    turbopack: {},
    redirects: async () => [
        { source: '/status', destination: '/', permanent: false },
        // Files used to be called logs, each with a page of its own. "new" is
        // still a separate page, so it is not a file to select
        { source: '/logs', destination: '/files', permanent: true },
        {
            source: '/logs/:slug((?!new$)[^/]+)',
            destination: '/files?file=:slug',
            permanent: true,
        },
    ],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'i.scdn.co',
            },
            {
                protocol: 'https',
                hostname: 'image.tmdb.org',
            },
            {
                protocol: 'https',
                hostname: 'books.google.com',
            },
            {
                protocol: 'https',
                hostname: 'a.espncdn.com',
            },
        ],
    },
};

export default nextConfig;
