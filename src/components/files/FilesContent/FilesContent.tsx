'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import HighlightMatch from '@/components/common/HighlightMatch/HighlightMatch';
import { useSession } from '@/lib/context/SessionContext';
import { FileEntry } from '@/lib/static/types';
import DateHelpers from '@/lib/utils/DateHelpers';
import FileHelpers from '@/lib/utils/FileHelpers';
import CrtMonitor from './CrtMonitor/CrtMonitor';
import FilePreview from './FilePreview/FilePreview';
import styles from './FilesContent.module.scss';

type FilesContentProps = {
    initialEntries: FileEntry[];
    initialSlug?: string;
};

const FilesContent: React.FC<FilesContentProps> = ({
    initialEntries,
    initialSlug,
}) => {
    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [entries, setEntries] = useState<FileEntry[]>(initialEntries);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [tagFilter, setTagFilter] = useState<string>('');
    const [selectedId, setSelectedId] = useState<number | null>(
        () => initialEntries.find((e) => e.slug === initialSlug)?.id ?? null
    );

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleDelete = async (id: number): Promise<void> => {
        const success = await FileHelpers.delete(id);
        if (!success) return;
        setEntries((prev) => prev.filter((e) => e.id !== id));
    };

    const handleSearchChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ): void => {
        setSearchQuery(e.target.value);
        setSelectedId(null);
    };

    const handleTagClick = (tag: string): void => {
        setTagFilter((prev) => (prev === tag ? '' : tag));
        setSelectedId(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent): void => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            moveSelection(e.key === 'ArrowDown' ? 1 : -1);
        } else if (e.key === 'Escape') {
            setSearchQuery('');
            setTagFilter('');
            setSelectedId(null);
        }
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const moveSelection = (step: number): void => {
        if (!selectedEntry) return;
        const count: number = filteredEntries.length;
        const current: number = filteredEntries.indexOf(selectedEntry);
        const next: number = (current + step + count) % count;
        setSelectedId(filteredEntries[next].id);
        const row = listRef.current?.children[next];
        row?.scrollIntoView({ block: 'nearest' });
        // Focus follows the selection, unless the search prompt is in use
        if (document.activeElement !== inputRef.current) {
            row?.querySelector('button')?.focus();
        }
    };

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        // Skipped on touch devices, where focusing would open the keyboard
        if (window.matchMedia('(pointer: fine)').matches) {
            inputRef.current?.focus({ preventScroll: true });
        }
        // Brings a file linked to from elsewhere into view in the list
        listRef.current
            ?.querySelector('[aria-current="true"]')
            ?.scrollIntoView({ block: 'nearest' });
    }, []);

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    const allTags: string[] = [
        ...new Set(entries.flatMap((e) => e.tags)),
    ].sort();

    const filteredEntries: FileEntry[] = entries
        .filter((e) =>
            e.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
        )
        .filter((e) => (tagFilter ? e.tags.includes(tagFilter) : true));

    const selectedEntry: FileEntry | undefined =
        filteredEntries.find((e) => e.id === selectedId) ?? filteredEntries[0];

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['files-content']}>
            <CrtMonitor>
                <div className={styles.terminal}>
                    <div className={styles.status}>
                        <Link href="/" className={styles.action}>
                            ← EXIT
                        </Link>
                        {isAdmin ? (
                            <Link href="/files/new" className={styles.action}>
                                + NEW
                            </Link>
                        ) : null}
                    </div>
                    <label className={styles.prompt}>
                        <span className={styles.command}>&gt; find</span>
                        <input
                            ref={inputRef}
                            data-no-orbit
                            className={styles.input}
                            type="text"
                            value={searchQuery}
                            onChange={handleSearchChange}
                            onKeyDown={handleKeyDown}
                            placeholder="type to search..."
                            aria-label="Search files"
                            autoComplete="off"
                            spellCheck={false}
                        />
                    </label>
                    {allTags.length > 0 ? (
                        <div className={styles.flags}>
                            {allTags.map((tag) => (
                                <button
                                    key={tag}
                                    type="button"
                                    className={`${styles.flag}${tag === tagFilter ? ` ${styles['flag--active']}` : ''}`}
                                    aria-pressed={tag === tagFilter}
                                    onClick={() => handleTagClick(tag)}
                                >
                                    --{tag}
                                </button>
                            ))}
                        </div>
                    ) : null}
                    {selectedEntry ? (
                        <div className={styles.screen}>
                            <ul
                                ref={listRef}
                                className={styles.files}
                                onKeyDown={handleKeyDown}
                            >
                                {filteredEntries.map((entry, index) => {
                                    const isSelected: boolean =
                                        entry.id === selectedEntry.id;

                                    return (
                                        <li
                                            key={entry.id}
                                            className={`${styles.file}${isSelected ? ` ${styles['file--selected']}` : ''}`}
                                            style={
                                                {
                                                    '--index': Math.min(
                                                        index,
                                                        15
                                                    ),
                                                } as React.CSSProperties
                                            }
                                        >
                                            <button
                                                type="button"
                                                className={styles.row}
                                                aria-current={isSelected}
                                                onClick={() =>
                                                    setSelectedId(entry.id)
                                                }
                                            >
                                                <span className={styles.name}>
                                                    <HighlightMatch
                                                        text={entry.title}
                                                        query={searchQuery}
                                                    />
                                                </span>
                                                <span className={styles.date}>
                                                    {DateHelpers.getHumanReadableDate(
                                                        entry.createdAt
                                                    )}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                            <FilePreview
                                key={selectedEntry.id}
                                entry={selectedEntry}
                                isAdmin={isAdmin}
                                onEdit={() =>
                                    router.push(
                                        `/files/${selectedEntry.slug}/edit`
                                    )
                                }
                                onDelete={() => handleDelete(selectedEntry.id)}
                            />
                        </div>
                    ) : (
                        <p className={styles.empty}>&gt; no files found_</p>
                    )}
                    <div className={styles.footer}>
                        <div className={styles.hints}>
                            <span>↑↓ select</span>
                            <span>esc clear</span>
                        </div>
                        <span className={styles.count} aria-live="polite">
                            {filteredEntries.length}/{entries.length} FILES
                        </span>
                    </div>
                </div>
            </CrtMonitor>
        </div>
    );
};

export default FilesContent;
