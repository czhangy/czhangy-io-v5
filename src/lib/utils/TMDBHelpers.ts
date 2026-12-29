import { Content, TMDBResponse } from '@/lib/static/types';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w780';
const LOGO_BASE = 'https://image.tmdb.org/t/p/w500';

type TMDBMultiResult = {
    id: number;
    media_type: string;
    title?: string;
    name?: string;
    release_date?: string;
    first_air_date?: string;
    poster_path?: string | null;
    genre_ids?: number[];
    popularity?: number;
};

type TMDBMultiResponse = {
    results: TMDBMultiResult[];
};

type TMDBDetails = {
    overview?: string;
    tagline?: string;
    images?: { logos: { file_path: string; iso_639_1: string | null }[] };
};

export default class TMDBHelpers {
    // -------------------------------------------------------------------------
    // PRIVATE
    // -------------------------------------------------------------------------

    private static readonly apiKey = process.env.TMDB_API_KEY;

    private static readonly MOVIE_GENRES: Record<number, string> = {
        28: 'Action',
        12: 'Adventure',
        16: 'Animation',
        35: 'Comedy',
        80: 'Crime',
        99: 'Documentary',
        18: 'Drama',
        10751: 'Family',
        14: 'Fantasy',
        36: 'History',
        27: 'Horror',
        10402: 'Music',
        9648: 'Mystery',
        10749: 'Romance',
        878: 'Science Fiction',
        10770: 'TV Movie',
        53: 'Thriller',
        10752: 'War',
        37: 'Western',
    };

    private static readonly TV_GENRES: Record<number, string> = {
        10759: 'Action & Adventure',
        16: 'Animation',
        35: 'Comedy',
        80: 'Crime',
        99: 'Documentary',
        18: 'Drama',
        10751: 'Family',
        10762: 'Kids',
        9648: 'Mystery',
        10763: 'News',
        10764: 'Reality',
        10765: 'Sci-Fi & Fantasy',
        10766: 'Soap',
        10767: 'Talk',
        10768: 'War & Politics',
        37: 'Western',
    };

    private static resolveGenres(
        genreIds: number[],
        mediaType: 'movie' | 'tv'
    ): string[] {
        const table =
            mediaType === 'movie' ? this.MOVIE_GENRES : this.TV_GENRES;
        return genreIds
            .map((id) => table[id])
            .filter((name): name is string => name !== undefined);
    }

    private static compareRelevance(
        a: TMDBMultiResult,
        b: TMDBMultiResult,
        normalizedQuery: string
    ): number {
        const aExact =
            (a.title ?? a.name ?? '').toLowerCase() === normalizedQuery;
        const bExact =
            (b.title ?? b.name ?? '').toLowerCase() === normalizedQuery;
        if (aExact !== bExact) return aExact ? -1 : 1;
        return (b.popularity ?? 0) - (a.popularity ?? 0);
    }

    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

    static search = async (query: string): Promise<TMDBResponse[]> => {
        const res = await fetch(
            `/api/tmdb/search?q=${encodeURIComponent(query)}`
        );
        return res.ok ? ((await res.json()) as TMDBResponse[]) : [];
    };

    static async searchMedia(query: string): Promise<TMDBResponse[]> {
        if (!query.trim() || !this.apiKey) return [];
        const res = await fetch(
            `${BASE_URL}/search/multi?api_key=${this.apiKey}&query=${encodeURIComponent(query)}`,
            { cache: 'no-store' }
        );
        if (!res.ok) return [];
        const data = (await res.json()) as TMDBMultiResponse;
        const normalizedQuery = query.trim().toLowerCase();
        return data.results
            .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
            .filter((r) => (r.release_date ?? r.first_air_date)?.slice(0, 4))
            .filter((r) => r.poster_path)
            .filter((r) => r.genre_ids?.length)
            .sort((a, b) => this.compareRelevance(a, b, normalizedQuery))
            .slice(0, 12)
            .map((r) => ({
                tmdbId: r.id,
                name: r.title ?? r.name ?? '',
                note: (r.release_date ?? r.first_air_date)?.slice(0, 4) ?? null,
                mediaType: r.media_type as 'movie' | 'tv',
                poster: r.poster_path ? `${IMAGE_BASE}${r.poster_path}` : null,
                genres: this.resolveGenres(
                    r.genre_ids ?? [],
                    r.media_type as 'movie' | 'tv'
                ),
            }));
    }

    // Null if TMDB can't be asked, so that saved details are left as they are
    static async fetchDetails(
        tmdbId: number,
        mediaType: 'movie' | 'tv'
    ): Promise<Pick<
        Content,
        'tmdbId' | 'summary' | 'tagline' | 'logo'
    > | null> {
        if (!tmdbId || !this.apiKey) return null;
        const res = await fetch(
            `${BASE_URL}/${mediaType}/${tmdbId}?api_key=${this.apiKey}&append_to_response=images&include_image_language=en,null`,
            { cache: 'no-store' }
            // The title can still be saved without them
        ).catch(() => null);
        if (!res?.ok) return null;
        const data = (await res.json()) as TMDBDetails;
        // Vector logos are passed over, as next/image won't serve them
        const logos = (data.images?.logos ?? []).filter(
            (l) => !l.file_path.endsWith('.svg')
        );
        const logo = logos.find((l) => l.iso_639_1 === 'en') ?? logos[0];

        return {
            tmdbId,
            summary: data.overview ?? '',
            tagline: data.tagline ?? '',
            logo: logo ? `${LOGO_BASE}${logo.file_path}` : '',
        };
    }
}
