import { prisma } from '@/lib/static/prisma';
import { Book } from '@/lib/static/types';
import BooksPanel from './BooksPanel/BooksPanel';

type BooksPanelDataProps = {
    label: string;
    icon: React.ReactNode;
    cols: number;
    rows?: number;
    limit: number;
    mobileOrder?: number;
};

const BooksPanelData = async ({
    label,
    icon,
    cols,
    rows,
    limit,
    mobileOrder,
}: BooksPanelDataProps) => {
    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const fetchRecentEntries = async (): Promise<Book[]> => {
        try {
            const records = await prisma.books.findMany({
                orderBy: { addedAt: 'desc' },
                take: limit,
            });
            return records.map((r) => ({
                id: r.id,
                name: r.name,
                author: r.author,
                cover: r.cover,
                genres: r.genres,
                addedAt: r.addedAt.toISOString(),
            }));
        } catch {}
        return [];
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const entries: Book[] = await fetchRecentEntries();

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <BooksPanel
            initialEntries={entries}
            label={label}
            icon={icon}
            cols={cols}
            rows={rows}
            limit={limit}
            mobileOrder={mobileOrder}
        />
    );
};

export default BooksPanelData;
