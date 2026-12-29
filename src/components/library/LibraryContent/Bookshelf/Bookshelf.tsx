import OrbitStage from '@/components/common/OrbitStage/OrbitStage';
import Polaroid from '@/components/common/Polaroid/Polaroid';
import { Book } from '@/lib/static/types';
import styles from './Bookshelf.module.scss';
import BookSpine from './BookSpine/BookSpine';

type BookshelfProps = {
    // The books on this page, in shelf order
    books: Book[];
    shelfCount: number;
    booksPerShelf: number;
    newReleaseIds: number[];
    // The book that has been taken out, if any
    pickedId: number | null;
    onPick: (book: Book, originRect: DOMRect) => void;
    // Leaves a gap after the last book to add to
    onAdd?: () => void;
};

const Bookshelf: React.FC<BookshelfProps> = ({
    books,
    shelfCount,
    booksPerShelf,
    newReleaseIds,
    pickedId,
    onPick,
    onAdd,
}) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'bottom', 'left'];

    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handlePick = (
        e: React.MouseEvent<HTMLButtonElement>,
        book: Book
    ): void => {
        const spine: DOMRect = e.currentTarget.getBoundingClientRect();
        // As wide as the cover the spine belongs to, so it grows at that size
        const width: number = (spine.height * 2) / 3;
        onPick(
            book,
            new DOMRect(
                spine.x + (spine.width - width) / 2,
                spine.y,
                width,
                spine.height
            )
        );
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <OrbitStage defaultPitch={0} className={styles.bookshelf}>
            {Array.from({ length: shelfCount }, (_, shelf) => {
                const start: number = shelf * booksPerShelf;
                const hasGap: boolean =
                    Boolean(onAdd) &&
                    books.length >= start &&
                    books.length < start + booksPerShelf;

                return (
                    <ul key={shelf} className={styles.shelf}>
                        {books
                            .slice(start, start + booksPerShelf)
                            .map((book) => (
                                <li key={book.id}>
                                    <button
                                        type="button"
                                        data-entry-id={book.id}
                                        className={`${styles.pick}${book.id === pickedId ? ` ${styles['pick--picked']}` : ''}`}
                                        aria-label={`${book.name} by ${book.author}`}
                                        onClick={(
                                            e: React.MouseEvent<HTMLButtonElement>
                                        ) => handlePick(e, book)}
                                    >
                                        <BookSpine
                                            book={book}
                                            isNewRelease={newReleaseIds.includes(
                                                book.id
                                            )}
                                        />
                                    </button>
                                </li>
                            ))}
                        {hasGap ? (
                            <li>
                                <button
                                    type="button"
                                    className={styles.blank}
                                    aria-label="Add book"
                                    onClick={onAdd}
                                >
                                    +
                                </button>
                            </li>
                        ) : null}
                        <li className={styles.plank} aria-hidden />
                    </ul>
                );
            })}
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.side} ${styles[`side--${side}`]}`}
                    aria-hidden
                />
            ))}
            <span className={styles.back} aria-hidden />
            <div className={styles.rear}>
                <Polaroid src="/img/argyle-vest.jpg" className={styles.photo} />
            </div>
        </OrbitStage>
    );
};

export default Bookshelf;
