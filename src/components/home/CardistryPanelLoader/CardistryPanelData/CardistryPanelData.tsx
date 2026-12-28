import { prisma } from '@/lib/static/prisma';
import { Move } from '@/lib/static/types';
import CardistryPanel from './CardistryPanel/CardistryPanel';

type CardistryPanelDataProps = {
    label: string;
    icon: React.ReactNode;
    cols: number;
    rows?: number;
    mobileOrder: number;
};

const CardistryPanelData = async ({
    label,
    icon,
    cols,
    rows,
    mobileOrder,
}: CardistryPanelDataProps) => {
    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const fetchActiveMove = async (): Promise<Move | null> => {
        try {
            const item = await prisma.highlights.findUnique({
                where: { key: 'move' },
            });
            if (!item) return null;
            const move = await prisma.moves.findUnique({
                where: { id: Number(item.value) },
            });
            if (move) {
                return {
                    id: move.id,
                    name: move.name,
                    type: move.type,
                    tutorial: move.tutorial,
                    notes: move.notes,
                    count: move.count,
                    createdAt: move.createdAt.toISOString(),
                };
            }
        } catch {}
        return null;
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const activeMove: Move | null = await fetchActiveMove();

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <CardistryPanel
            initialMove={activeMove}
            label={label}
            icon={icon}
            cols={cols}
            rows={rows}
            mobileOrder={mobileOrder}
        />
    );
};

export default CardistryPanelData;
