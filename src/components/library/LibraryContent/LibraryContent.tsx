'use client';

import { useState } from 'react';
import AlertModal from '@/components/common/AlertModal/AlertModal';
import Controls from '@/components/common/Controls/Controls';
import { useSession } from '@/lib/context/SessionContext';
import useIsPhone from '@/lib/hooks/useIsPhone';
import useOpenLinked from '@/lib/hooks/useOpenLinked';
import { Book } from '@/lib/static/types';
import BookHelpers from '@/lib/utils/BookHelpers';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import StringHelpers from '@/lib/utils/StringHelpers';
import AddBookModal from './AddBookModal/AddBookModal';
import Bookshelf from './Bookshelf/Bookshelf';
import BookViewer from './BookViewer/BookViewer';
import styles from './LibraryContent.module.scss';

type LibraryContentProps = {
    initialEntries: Book[];
    // The entry to open on arrival
    linkedId: number | null;
};

const LibraryContent: React.FC<LibraryContentProps> = ({
    initialEntries,
    linkedId,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SHELF_COUNT: number = 3;
    // As many as the home panel shows
    const NEW_RELEASE_COUNT: number = 5;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();
    const contentRef = useOpenLinked(linkedId);
    const isPhone: boolean = useIsPhone();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [entries, setEntries] = useState<Book[]>(initialEntries);
    // Null until turned by hand, showing the page with the linked book
    const [page, setPage] = useState<number | null>(null);
    const [picked, setPicked] = useState<{
        id: number;
        origin: DOMRect;
    } | null>(null);
    const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleAdd = (entry: Book, pageSize: number): void => {
        const filtered = entries.filter((e) => e.id !== entry.id);
        const nextEntries = [...filtered, entry].sort((a, b) =>
            a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        );
        const index = nextEntries.findIndex((e) => e.id === entry.id);
        setEntries(nextEntries);
        setSearchQuery('');
        setPage(Math.floor(index / pageSize) + 1);
    };

    const handleFeature = async (entry: Book): Promise<void> => {
        const updated = await BookHelpers.upsert({
            name: entry.name,
            author: entry.author,
            cover: entry.cover,
            genres: entry.genres,
        });
        if (!updated) return;
        const nextEntries = entries.map((e) =>
            e.id === updated.id ? updated : e
        );
        setEntries(nextEntries);
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await BookHelpers.delete(id);
        if (!success) return;
        setEntries((prev) => prev.filter((e) => e.id !== id));
    };

    const handleSearchChange = (value: string): void => {
        setSearchQuery(value);
        setPage(1);
    };

    const handleAddError = (message: string): void => {
        setIsAddOpen(false);
        setErrorMessage(message);
    };

    const handleErrorClose = (): void => {
        setErrorMessage('');
    };

    const handlePick = (book: Book, origin: DOMRect): void => {
        setPicked({ id: book.id, origin });
    };

    const handlePutBack = (): void => {
        setPicked(null);
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';
    const booksPerShelf: number = isPhone ? 7 : 14;
    const booksPerPage: number = SHELF_COUNT * booksPerShelf;

    const matchingEntries: Book[] = entries.filter((e) =>
        StringHelpers.foldForSearch(e.name).includes(
            StringHelpers.foldForSearch(searchQuery.trim())
        )
    );

    const newReleaseIds: number[] = MediaHelpers.findNewReleaseIds(
        entries,
        NEW_RELEASE_COUNT
    );

    // Admins have the gap for a new book taking up a place at the end
    const totalPages: number = Math.max(
        1,
        Math.ceil((matchingEntries.length + (isAdmin ? 1 : 0)) / booksPerPage)
    );
    const linkedPage: number = Math.max(
        1,
        Math.floor(
            matchingEntries.findIndex((e) => e.id === linkedId) / booksPerPage
        ) + 1
    );
    // Deleting can leave the last page with nothing on it
    const currentPage: number = Math.min(page ?? linkedPage, totalPages);

    const pickedEntry: Book | undefined = entries.find(
        (e) => e.id === picked?.id
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div ref={contentRef} className={styles['library-content']}>
            <Bookshelf
                books={matchingEntries.slice(
                    (currentPage - 1) * booksPerPage,
                    currentPage * booksPerPage
                )}
                shelfCount={SHELF_COUNT}
                booksPerShelf={booksPerShelf}
                newReleaseIds={newReleaseIds}
                pickedId={picked?.id ?? null}
                onPick={handlePick}
                onAdd={isAdmin ? () => setIsAddOpen(true) : undefined}
            />
            <div className={styles.toolbar}>
                <Controls
                    search={{
                        value: searchQuery,
                        placeholder: 'Search books...',
                        onChange: handleSearchChange,
                    }}
                    pagination={{
                        page: currentPage,
                        totalPages,
                        onPrev: () => setPage(currentPage - 1),
                        onNext: () => setPage(currentPage + 1),
                    }}
                />
            </div>
            {picked && pickedEntry ? (
                <BookViewer
                    book={pickedEntry}
                    isAdmin={isAdmin}
                    originRect={picked.origin}
                    onFeature={() => handleFeature(pickedEntry)}
                    onDelete={() => {
                        // Stays put if it was the linked book that set the page
                        setPage(currentPage);
                        handleDelete(pickedEntry.id);
                    }}
                    onClose={handlePutBack}
                />
            ) : null}
            {isAddOpen ? (
                <AddBookModal
                    onClose={() => setIsAddOpen(false)}
                    onAdd={(entry: Book) => handleAdd(entry, booksPerPage)}
                    onError={handleAddError}
                />
            ) : null}
            {errorMessage ? (
                <AlertModal
                    title="ERROR"
                    message={errorMessage}
                    onClose={handleErrorClose}
                />
            ) : null}
        </div>
    );
};

export default LibraryContent;
