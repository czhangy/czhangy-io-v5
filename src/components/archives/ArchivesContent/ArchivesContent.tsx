'use client';

import { useState } from 'react';
import AlertModal from '@/components/common/AlertModal/AlertModal';
import Controls from '@/components/common/Controls/Controls';
import { useSession } from '@/lib/context/SessionContext';
import { Content } from '@/lib/static/types';
import ContentHelpers from '@/lib/utils/ContentHelpers';
import StringHelpers from '@/lib/utils/StringHelpers';
import AddContentModal from './AddContentModal/AddContentModal';
import styles from './ArchivesContent.module.scss';
import TapeRack from './TapeRack/TapeRack';
import TapeViewer from './TapeViewer/TapeViewer';

type ArchivesContentProps = {
    initialEntries: Content[];
};

const ArchivesContent: React.FC<ArchivesContentProps> = ({
    initialEntries,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // Four faces of the rack, with six pockets each
    const SLOTS_PER_PAGE: number = 24;
    const SLOTS_PER_FACE: number = 6;
    // As many as the home panel shows
    const NEW_RELEASE_COUNT: number = 5;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [entries, setEntries] = useState<Content[]>(initialEntries);
    const [page, setPage] = useState<number>(1);
    const [turn, setTurn] = useState<number>(0);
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

    const handleAdd = (entry: Content): void => {
        const filtered = entries.filter((e) => e.id !== entry.id);
        const nextEntries = [...filtered, entry].sort((a, b) =>
            a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        );
        const index = nextEntries.findIndex((e) => e.id === entry.id);
        setEntries(nextEntries);
        setSearchQuery('');
        setPage(Math.floor(index / SLOTS_PER_PAGE) + 1);
        turnToFace(Math.floor((index % SLOTS_PER_PAGE) / SLOTS_PER_FACE));
    };

    const handleFeature = async (entry: Content): Promise<void> => {
        const updated = await ContentHelpers.upsert({
            name: entry.name,
            mediaType: entry.mediaType,
            poster: entry.poster,
            genres: entry.genres,
        });
        if (!updated) return;
        setEntries((prev) =>
            prev.map((e) => (e.id === updated.id ? updated : e))
        );
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await ContentHelpers.delete(id);
        if (!success) return;
        setPicked(null);
        setEntries((prev) => prev.filter((e) => e.id !== id));
    };

    const handleSearchChange = (value: string): void => {
        setSearchQuery(value);
        setPage(1);
        turnToFace(0);
    };

    const handlePick = (entry: Content, origin: DOMRect): void => {
        setPicked({ id: entry.id, origin });
    };

    const handlePutBack = (): void => {
        setPicked(null);
    };

    const handleAddError = (message: string): void => {
        setIsAddOpen(false);
        setErrorMessage(message);
    };

    const handleErrorClose = (): void => {
        setErrorMessage('');
    };

    const handlePrevPage = (): void => {
        setPage(currentPage - 1);
        turnToFace(0);
    };

    const handleNextPage = (): void => {
        setPage(currentPage + 1);
        turnToFace(0);
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    // Spins the shortest way round to one of the four faces
    const turnToFace = (face: number): void => {
        setTurn((prev) => prev + ((((face - prev + 2) % 4) + 4) % 4) - 2);
    };

    const isMatch = (entry: Content): boolean =>
        StringHelpers.foldForSearch(entry.name).includes(
            StringHelpers.foldForSearch(searchQuery.trim())
        );

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    // Search matches come to the front of the rack, ahead of the rest
    const orderedEntries: Content[] = [
        ...entries.filter(isMatch),
        ...entries.filter((e) => !isMatch(e)),
    ];

    // Old entries are dated to the epoch, so they are never new
    const newReleaseIds: number[] = entries
        .filter((e) => Date.parse(e.addedAt) > 0)
        .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))
        .slice(0, NEW_RELEASE_COUNT)
        .map((e) => e.id);

    // Admins have the blank tape taking up a pocket at the end
    const totalPages: number = Math.max(
        1,
        Math.ceil((entries.length + (isAdmin ? 1 : 0)) / SLOTS_PER_PAGE)
    );
    // Deleting can leave the last page with nothing on it
    const currentPage: number = Math.min(page, totalPages);

    const pageEntries: Content[] = orderedEntries.slice(
        (currentPage - 1) * SLOTS_PER_PAGE,
        currentPage * SLOTS_PER_PAGE
    );

    const pickedEntry: Content | undefined = entries.find(
        (e) => e.id === picked?.id
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div className={styles['archives-content']}>
            <TapeRack
                entries={pageEntries}
                turn={turn}
                onTurn={setTurn}
                searchQuery={searchQuery}
                isMatch={isMatch}
                newReleaseIds={newReleaseIds}
                pickedId={picked?.id ?? null}
                onPick={handlePick}
                onAdd={
                    isAdmin && currentPage === totalPages
                        ? () => setIsAddOpen(true)
                        : undefined
                }
            />
            <Controls
                search={{
                    value: searchQuery,
                    placeholder: 'Search content...',
                    onChange: handleSearchChange,
                }}
                pagination={{
                    page: currentPage,
                    totalPages,
                    onPrev: handlePrevPage,
                    onNext: handleNextPage,
                }}
            />
            {picked && pickedEntry ? (
                <TapeViewer
                    entry={pickedEntry}
                    isNewRelease={newReleaseIds.includes(pickedEntry.id)}
                    isAdmin={isAdmin}
                    originRect={picked.origin}
                    onFeature={() => handleFeature(pickedEntry)}
                    onDelete={() => handleDelete(pickedEntry.id)}
                    onClose={handlePutBack}
                />
            ) : null}
            {isAddOpen ? (
                <AddContentModal
                    onClose={() => setIsAddOpen(false)}
                    onAdd={handleAdd}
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

export default ArchivesContent;
