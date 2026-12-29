'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SearchInput from '@/components/common/SearchInput/SearchInput';
import EditButton from '@/components/home/EditButton/EditButton';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import { Content, TMDBResponse } from '@/lib/static/types';
import ContentHelpers from '@/lib/utils/ContentHelpers';
import TMDBHelpers from '@/lib/utils/TMDBHelpers';
import styles from './ContentPanel.module.scss';

type ContentPanelProps = {
    initialEntries: Content[];
    label: string;
    icon: React.ReactNode;
    cols: number;
    rows?: number;
    mobileOrder?: number;
};

const ContentPanel: React.FC<ContentPanelProps> = ({
    initialEntries,
    label,
    icon,
    cols,
    rows,
    mobileOrder,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const MAX_ENTRIES = 5;

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [entries, setEntries] = useState<Content[]>(initialEntries);
    const [isAdding, setIsAdding] = useState<boolean>(false);
    const [query, setQuery] = useState<string>('');
    const [searchResults, setSearchResults] = useState<TMDBResponse[]>([]);
    const [isSearching, setIsSearching] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleStartAdd = () => {
        setIsAdding(true);
        setQuery('');
        setSearchResults([]);
    };

    const handleCancel = () => {
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        setIsAdding(false);
        setQuery('');
        setSearchResults([]);
        setIsSearching(false);
    };

    const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuery(value);
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        if (!value.trim()) {
            setSearchResults([]);
            return;
        }
        searchTimeoutRef.current = setTimeout(() => {
            performSearch(value);
        }, 1000);
    };

    const handleSelectResult = async (id: string | number) => {
        const result = searchResults.find((r) => r.tmdbId === id);
        if (!result) return;
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        const saved = await ContentHelpers.upsert({
            name: result.name,
            mediaType: result.mediaType,
            poster: result.poster,
            genres: result.genres,
            tmdbId: result.tmdbId,
        });
        if (!saved) return;
        const filtered = entries.filter((e) => e.id !== saved.id);
        setEntries([saved, ...filtered].slice(0, MAX_ENTRIES));
        setIsAdding(false);
        setQuery('');
        setSearchResults([]);
    };

    const handleToggleAdd = (): void => {
        if (isAdding) {
            handleCancel();
            return;
        }
        handleStartAdd();
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const performSearch = async (q: string): Promise<void> => {
        setIsSearching(true);
        setSearchResults([]);
        const results = await TMDBHelpers.search(q);
        setSearchResults(results);
        setIsSearching(false);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const headerAction: React.ReactNode = (
        <EditButton onClick={handleToggleAdd} active={isAdding} />
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <StatusPanel
            label={label}
            icon={icon}
            cols={cols}
            rows={rows}
            headerAction={headerAction}
            href="/status/archives"
            mobileOrder={mobileOrder}
        >
            <div className={styles.content}>
                {isAdding ? (
                    <div className={styles['add-form']}>
                        <SearchInput
                            value={query}
                            placeholder="Search movies & shows..."
                            isSearching={isSearching}
                            results={searchResults.map((r) => ({
                                ...r,
                                id: r.tmdbId,
                                note: r.note ?? undefined,
                                image: r.poster ?? undefined,
                            }))}
                            onChange={handleQueryChange}
                            onClear={handleCancel}
                            onSelectResult={handleSelectResult}
                        />
                    </div>
                ) : null}
                <ul
                    className={`${styles.list}${isAdding ? ` ${styles['list--dimmed']}` : ''}`}
                >
                    {entries.map((entry) => (
                        <li key={entry.id} className={styles.item}>
                            <Link
                                className={styles.link}
                                href={`/status/archives?title=${entry.id}`}
                            >
                                <Image
                                    className={styles.poster}
                                    src={entry.poster}
                                    alt={`${entry.name} poster`}
                                    width={43}
                                    height={60}
                                />
                                <div className={styles.info}>
                                    <span className={styles.title}>
                                        {entry.name}
                                    </span>
                                    {entry.genres.length > 0 ? (
                                        <div className={styles.metadata}>
                                            {entry.genres
                                                .slice(0, 2)
                                                .map((g) => (
                                                    <span
                                                        key={g}
                                                        className={
                                                            styles['genre-tag']
                                                        }
                                                    >
                                                        {g}
                                                    </span>
                                                ))}
                                        </div>
                                    ) : null}
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </StatusPanel>
    );
};

export default ContentPanel;
