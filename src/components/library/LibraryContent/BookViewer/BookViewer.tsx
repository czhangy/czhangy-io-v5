'use client';

import { useState } from 'react';
import Image from 'next/image';
import AdminActions from '@/components/common/AdminActions/AdminActions';
import ItemViewer from '@/components/common/ItemViewer/ItemViewer';
import { Book } from '@/lib/static/types';
import styles from './BookViewer.module.scss';

type BookViewerProps = {
    book: Book;
    isAdmin: boolean;
    // The place on the shelf the book comes out of
    originRect: DOMRect;
    onFeature: () => void;
    onDelete: () => void;
    onClose: () => void;
};

const BookViewer: React.FC<BookViewerProps> = ({
    book,
    isAdmin,
    originRect,
    onFeature,
    onDelete,
    onClose,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    // The sides away from the spine, where the pages and covers show their edges
    const EDGES: string[] = ['top', 'right', 'bottom'];
    // The spine stands clear of the rest, so it shows all of its own
    const SPINE_EDGES: string[] = [...EDGES, 'left'];

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [isOpen, setIsOpen] = useState<boolean>(false);

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleToggleOpen = (): void => {
        setIsOpen((prev) => !prev);
    };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const renderRims = (className: string): React.ReactNode => (
        <span className={`${styles.rims} ${className}`} aria-hidden>
            {EDGES.map((edge) => (
                <span
                    key={edge}
                    className={`${styles.rim} ${styles[`rim--${edge}`]}`}
                />
            ))}
        </span>
    );

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <ItemViewer
            label={book.name}
            originRect={originRect}
            onClose={onClose}
            onDelete={onDelete}
        >
            {({ isClosing, remove }) => (
                <div
                    className={[
                        styles.book,
                        isOpen && !isClosing ? styles['book--open'] : '',
                        isClosing ? styles['book--closing'] : '',
                    ].join(' ')}
                >
                    <div className={styles.page}>
                        <span className={styles.title}>{book.name}</span>
                        <span className={styles.author}>{book.author}</span>
                        <div className={styles.genres}>
                            {book.genres.map((genre) => (
                                <span key={genre} className={styles.genre}>
                                    {genre}
                                </span>
                            ))}
                        </div>
                        {isAdmin ? (
                            <AdminActions
                                className={styles.actions}
                                isOnLight
                                entryName={book.name}
                                onHighlight={onFeature}
                                onDelete={remove}
                            />
                        ) : null}
                    </div>
                    {EDGES.map((edge) => (
                        <span
                            key={edge}
                            className={`${styles.edge} ${styles[`edge--${edge}`]}`}
                            aria-hidden
                        />
                    ))}
                    <span className={styles.spine}>
                        <span className={styles.lettering}>{book.name}</span>
                        {SPINE_EDGES.map((edge) => (
                            <span
                                key={edge}
                                className={`${styles.rim} ${styles[`rim--${edge}`]}`}
                                aria-hidden
                            />
                        ))}
                    </span>
                    <span className={styles.board} aria-hidden />
                    {renderRims(styles['rims--back'])}
                    <div className={styles.lid} onClick={handleToggleOpen}>
                        <div className={styles.front}>
                            <Image
                                className={styles.cover}
                                src={book.cover}
                                alt={`${book.name} cover`}
                                width={360}
                                height={540}
                                draggable={false}
                            />
                        </div>
                        {renderRims(styles['rims--front'])}
                        <div className={styles.inside}>
                            <span className={styles.endpaper} />
                        </div>
                    </div>
                </div>
            )}
        </ItemViewer>
    );
};

export default BookViewer;
