import type { Metadata } from 'next';
import CardistryPage from '@/components/cardistry/CardistryPage';

export const metadata: Metadata = { title: 'Carding' };

type CardistryProps = {
    searchParams: Promise<{ card?: string }>;
};

export default async function Cardistry({ searchParams }: CardistryProps) {
    const { card } = await searchParams;

    return <CardistryPage opensOnHighlight={card === 'highlighted'} />;
}
