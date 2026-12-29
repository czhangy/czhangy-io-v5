'use client';

import { useState } from 'react';
import AlertModal from '@/components/common/AlertModal/AlertModal';
import Controls from '@/components/common/Controls/Controls';
import { useSession } from '@/lib/context/SessionContext';
import useOpenLinked from '@/lib/hooks/useOpenLinked';
import { Content } from '@/lib/static/types';
import ContentHelpers from '@/lib/utils/ContentHelpers';
import MediaHelpers from '@/lib/utils/MediaHelpers';
import StringHelpers from '@/lib/utils/StringHelpers';
import AddContentModal from './AddContentModal/AddContentModal';
import styles from './ArchivesContent.module.scss';
import DvdRack from './DvdRack/DvdRack';
import DvdViewer from './DvdViewer/DvdViewer';

type ArchivesContentProps = {
    initialEntries: Content[];
    // The entry to open on arrival
    linkedId: number | null;
};

const ArchivesContent: React.FC<ArchivesContentProps> = ({
    initialEntries,
    linkedId,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // A page is one face of the rack
    const SLOTS_PER_FACE: number = 6;
    // As many as the home panel shows
    const NEW_RELEASE_COUNT: number = 5;

    // -------------------------------------------------------------------------
    // HOOKS
    // -------------------------------------------------------------------------

    const { role } = useSession();
    const contentRef = useOpenLinked(linkedId);

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [entries, setEntries] = useState<Content[]>(initialEntries);
    // The face in front, and the quarter turns spun to reach it. A jump across
    // several faces still only spins once
    const [rack, setRack] = useState<{ face: number; turn: number }>(() => {
        // Starts with the linked title in front
        const index: number = initialEntries.findIndex(
            (e) => e.id === linkedId
        );
        return {
            face: Math.max(0, Math.floor(index / SLOTS_PER_FACE)),
            turn: 0,
        };
    });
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
        showFace(Math.floor(index / SLOTS_PER_FACE));
    };

    const handleFeature = async (entry: Content): Promise<void> => {
        const updated = await ContentHelpers.upsert({
            name: entry.name,
            mediaType: entry.mediaType,
            poster: entry.poster,
            genres: entry.genres,
            tmdbId: entry.tmdbId,
        });
        if (!updated) return;
        setEntries((prev) =>
            prev.map((e) => (e.id === updated.id ? updated : e))
        );
    };

    const handleDelete = async (id: number): Promise<void> => {
        const success = await ContentHelpers.delete(id);
        if (!success) return;
        setEntries((prev) => prev.filter((e) => e.id !== id));
    };

    const handleSearchChange = (value: string): void => {
        setSearchQuery(value);
        showFace(0);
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

    const handleStep = (step: number): void => {
        showFace(Math.max(0, Math.min(faceCount - 1, currentFace + step)));
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const showFace = (face: number): void => {
        setRack((prev) => ({
            face,
            turn: prev.turn + Math.sign(face - prev.face),
        }));
    };

    const isMatch = (entry: Content): boolean =>
        StringHelpers.foldForSearch(entry.name).includes(
            StringHelpers.foldForSearch(searchQuery.trim())
        );

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const isAdmin: boolean = role === 'ADMIN';

    const matchingEntries: Content[] = entries.filter(isMatch);

    const newReleaseIds: number[] = MediaHelpers.findNewReleaseIds(
        entries,
        NEW_RELEASE_COUNT
    );

    // Admins have the blank case taking up a pocket at the end
    const faceCount: number = Math.max(
        1,
        Math.ceil((matchingEntries.length + (isAdmin ? 1 : 0)) / SLOTS_PER_FACE)
    );
    // Deleting can leave the last face with nothing on it
    const currentFace: number = Math.min(rack.face, faceCount - 1);

    const pickedEntry: Content | undefined = entries.find(
        (e) => e.id === picked?.id
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <div ref={contentRef} className={styles['archives-content']}>
            <DvdRack
                entries={matchingEntries}
                slotsPerFace={SLOTS_PER_FACE}
                face={currentFace}
                turn={rack.turn}
                onStep={handleStep}
                newReleaseIds={newReleaseIds}
                pickedId={picked?.id ?? null}
                onPick={handlePick}
                onAdd={isAdmin ? () => setIsAddOpen(true) : undefined}
            />
            <div className={styles.toolbar}>
                <Controls
                    search={{
                        value: searchQuery,
                        placeholder: 'Search content...',
                        onChange: handleSearchChange,
                    }}
                    pagination={{
                        page: currentFace + 1,
                        totalPages: faceCount,
                        onPrev: () => handleStep(-1),
                        onNext: () => handleStep(1),
                    }}
                />
            </div>
            {picked && pickedEntry ? (
                <DvdViewer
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
