'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SearchInput from '@/components/common/SearchInput/SearchInput';
import EditButton from '@/components/home/EditButton/EditButton';
import StatusPanel from '@/components/home/StatusPanel/StatusPanel';
import { Book, GoogleBooksResponse } from '@/lib/static/types';
import BookHelpers from '@/lib/utils/BookHelpers';
import GoogleBooksHelpers from '@/lib/utils/GoogleBooksHelpers';
import styles from './BooksPanel.module.scss';

type BooksPanelProps = {
    initialEntries: Book[];
    label: string;
    icon: React.ReactNode;
    cols: number;
    rows?: number;
    limit: number;
    mobileOrder?: number;
};

const BooksPanel: React.FC<BooksPanelProps> = ({
    initialEntries,
    label,
    icon,
    cols,
    rows,
    limit,
    mobileOrder,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [entries, setEntries] = useState<Book[]>(initialEntries);
    const [isAdding, setIsAdding] = useState<boolean>(false);
    const [query, setQuery] = useState<string>('');
    const [searchResults, setSearchResults] = useState<GoogleBooksResponse[]>(
        []
    );
    const [isSearching, setIsSearching] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleStartAdd = (): void => {
        setIsAdding(true);
        setQuery('');
        setSearchResults([]);
    };

    const handleCancel = (): void => {
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        setIsAdding(false);
        setQuery('');
        setSearchResults([]);
        setIsSearching(false);
    };

    const handleQueryChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ): void => {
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

    const handleSelectResult = async (id: string | number): Promise<void> => {
        const result = searchResults.find((r) => r.googleBooksId === id);
        if (!result) return;
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        const saved = await BookHelpers.upsert({
            name: result.name,
            author: result.author ?? '',
            cover: result.cover ?? '',
            genres: result.genres,
        });
        if (!saved) return;
        const filtered = entries.filter((e) => e.id !== saved.id);
        setEntries([saved, ...filtered].slice(0, limit));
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
        const results = await GoogleBooksHelpers.search(q);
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
            href="/status/library"
            mobileOrder={mobileOrder}
        >
            <div className={styles.content}>
                {isAdding ? (
                    <div className={styles['add-form']}>
                        <SearchInput
                            value={query}
                            placeholder="Search books..."
                            isSearching={isSearching}
                            results={searchResults.map((r) => ({
                                ...r,
                                id: r.googleBooksId,
                                note: r.note ?? undefined,
                                image: r.cover ?? undefined,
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
                                href={`/status/library?book=${entry.id}`}
                            >
                                <Image
                                    className={styles.cover}
                                    src={entry.cover}
                                    alt={`${entry.name} cover`}
                                    width={43}
                                    height={60}
                                />
                                <div className={styles.info}>
                                    <span className={styles.title}>
                                        {entry.name}
                                    </span>
                                    <span className={styles.author}>
                                        {entry.author}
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

export default BooksPanel;
