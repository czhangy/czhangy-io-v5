import { useEffect, useState } from 'react';
import { getImageProps } from 'next/image';
import { Book } from '@/lib/static/types';
import styles from './BookSpine.module.scss';

type BookSpineProps = {
    book: Book;
    isNewRelease: boolean;
};

const BookSpine: React.FC<BookSpineProps> = ({ book, isNewRelease }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    const SIDES: string[] = ['top', 'right', 'left'];

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------

    const [color, setColor] = useState<string | null>(null);

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    // One flat color, as painting the cover itself on every face made the
    // shelf slow to turn
    const sampleColor = (image: HTMLImageElement): string => {
        const canvas: HTMLCanvasElement = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const context: CanvasRenderingContext2D = canvas.getContext('2d')!;
        // Averages a small patch near the cover's left edge, clear of most
        // lettering
        const width: number = image.naturalWidth / 20;
        const height: number = image.naturalHeight / 20;
        context.drawImage(
            image,
            (image.naturalWidth - width) * 0.1,
            (image.naturalHeight - height) * 0.3,
            width,
            height,
            0,
            0,
            1,
            1
        );
        const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
        return `rgb(${red} ${green} ${blue})`;
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    // A small copy from this site's own origin, so a canvas may read it
    const { props: cover } = getImageProps({
        src: book.cover,
        alt: '',
        width: 96,
        height: 144,
    });

    // Varies from book to book, but stays the same for each
    const size = {
        '--color': color ?? undefined,
        '--thickness': `${2.1 + ((book.id * 3) % 4) * 0.15}rem`,
        '--height': `${8.5 + ((book.id * 7) % 5) * 0.35}rem`,
    } as React.CSSProperties;

    // -------------------------------------------------------------------------
    // EFFECTS
    // -------------------------------------------------------------------------

    useEffect(() => {
        const image: HTMLImageElement = new Image();
        image.onload = (): void => setColor(sampleColor(image));
        image.src = cover.src;
        return () => {
            image.onload = null;
        };
    }, [cover.src]);

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <span className={styles['book-spine']} style={size}>
            <span className={styles.spine}>
                <span className={styles.title}>{book.name}</span>
            </span>
            {SIDES.map((side) => (
                <span
                    key={side}
                    className={`${styles.side} ${styles[`side--${side}`]}`}
                    aria-hidden
                />
            ))}
            {isNewRelease ? (
                <span className={styles.ribbon} title="New release" />
            ) : null}
        </span>
    );
};

export default BookSpine;
