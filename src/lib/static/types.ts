// Models
export type Move = {
    id: number;
    name: string;
    type: string;
    tutorial: string;
    notes: string;
    count: number;
    createdAt: string;
};

export type Game = {
    id: number;
    name: string;
    genre: string;
    icon: string;
    rating: number;
};

export type Book = {
    id: number;
    name: string;
    author: string;
    cover: string;
    genres: string[];
    addedAt: string;
};

export type Content = {
    id: number;
    name: string;
    mediaType: 'movie' | 'tv';
    poster: string;
    genres: string[];
    // Zero, with the details below empty, until looked up on TMDB
    tmdbId: number;
    summary: string;
    tagline: string;
    logo: string;
    addedAt: string;
};

export type FileEntry = {
    id: number;
    slug: string;
    title: string;
    tags: string[];
    body: string;
    createdAt: string;
    updatedAt: string;
};

// External API responses
export type SpotifyResponse = {
    name: string;
    artist: string;
    albumArt: string;
    url: string;
};

export type TMDBResponse = {
    tmdbId: number;
    name: string;
    note: string | null;
    mediaType: 'movie' | 'tv';
    poster: string | null;
    genres: string[];
};

export type NBATeamResponse = {
    abbreviation: string;
    displayName: string;
    logo: string;
    score: string;
    record: string;
    streak: string;
    standing: string;
    isWinner: boolean;
    isHome: boolean;
    isWarriors: boolean;
};

export type NBAGameResponse = {
    date: string;
    boxScoreUrl: string;
    away: NBATeamResponse;
    home: NBATeamResponse;
};

export type GoogleBooksResponse = {
    googleBooksId: string;
    name: string;
    author: string | null;
    note: string | null;
    cover: string | null;
    genres: string[];
};

// App
export type UserRole = 'ADMIN' | 'USER';

export type NavItem = {
    href: string;
    label: string;
};

export type Project = {
    id: number;
    name: string;
    description: string;
    icon: string;
    status: string;
    url: string;
};

export type CreateGameParams = Omit<Game, 'id'>;

export type CreateProjectParams = Omit<Project, 'id'>;

export type CreateFileParams = {
    title: string;
    tags: string[];
    body: string;
};

export type SelectOutcome<TSaved> = { saved: TSaved } | { error: string };

export type Track = {
    title: string;
    source: string;
    file: string;
};

export type WallSegment = {
    x: number;
    y: number;
    length: number;
    angle: number;
    facing: number;
};
