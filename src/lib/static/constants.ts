import { NavItem } from './types';

export const SESSION_COOKIE = 'session';
export const PREVIEW_COOKIE = 'preview-logged-out';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;
export const SESSION_REFRESH_AFTER = 60 * 60 * 24;
export const FILE_DRAFT_ID = 'draft';

// Projects
export const PROJECT_STATUSES: string[] = [
    'Live',
    'In Development',
    'Archived',
];

// Games
export const GAME_GENRES: string[] = [
    'ARPG',
    'Action Adventure',
    'Adventure',
    'Adventure Platformer',
    'Battle Royale',
    "Beat 'Em Up",
    'Education',
    'FPS',
    'Graphic Adventure',
    'Hero Shooter',
    'Horror',
    'Idle',
    'Looter Shooter',
    'MMORPG',
    'Management Sim',
    'Metroidvania',
    'Narrative',
    'Party',
    'Platformer',
    'Point-and-Click',
    'Psychological Thriller',
    'Puzzle',
    'Puzzle Adventure',
    'Puzzle Platformer',
    'RPG',
    'Racing',
    'Roguelike',
    'Roguelike Deckbuilder',
    'Sandbox',
    'Simulator',
    'Soulslike',
    'Survival',
    'Tower Defense',
    'Rhythm',
].sort();

// Cardistry
export const CARDISTRY_MOVE_TYPES: string[] = [
    '1H Cut',
    '2H Cut',
    'Twirl',
    'Aerial',
    'Spread',
    'Isolation',
    'Display',
    'Shuffle',
    'Flourish',
    'Sleight',
    'Combo',
    'Control',
    'False Cut',
    'False Shuffle',
    'Force',
    'Routine',
].sort();
export const ROUTINE_TYPE: string = 'Routine';

// Routes
export const AUTH_ROUTES = ['/files'];
export const ADMIN_ROUTES = ['/register', '/files/new'];
export const ADMIN_ROUTE_PATTERNS = [/^\/files\/[^/]+\/edit$/];
export const NAV_ITEMS: NavItem[] = [
    { href: '/status/archives', label: 'Archives' },
    { href: '/status/carding', label: 'Carding' },
    { href: '/status/games', label: 'Games' },
    { href: '/status/library', label: 'Library' },
    { href: '/files', label: 'Files' },
    { href: '/projects', label: 'Projects' },
];
export const LOGGED_OUT_NAV_ITEMS: NavItem[] = [
    ...NAV_ITEMS,
    { href: '/login', label: 'Log In' },
].sort((a: NavItem, b: NavItem) => a.label.localeCompare(b.label));
export const ADMIN_NAV_ITEMS: NavItem[] = [
    ...NAV_ITEMS,
    { href: '/register', label: 'Register' },
];

// Silhouette for the walls of round 3D parts, in a 100 by 100 box
export const CIRCLE_OUTLINE: string =
    'M50 0C77.6 0 100 22.4 100 50C100 77.6 77.6 100 50 100C22.4 100 0 77.6 0 50C0 22.4 22.4 0 50 0Z';
