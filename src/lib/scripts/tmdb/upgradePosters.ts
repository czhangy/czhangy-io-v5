import { prisma } from '@/lib/static/prisma';

// Points titles saved with the small TMDB posters at the large ones
const upgradePosters = async (): Promise<void> => {
    const entries = await prisma.content.findMany({
        where: { poster: { contains: '/t/p/w185/' } },
    });
    const skipped: string[] = [];

    for (const entry of entries) {
        const poster = entry.poster.replace('/t/p/w185/', '/t/p/w780/');
        // Added again since searches switched size, so it can't be renamed
        const duplicate = await prisma.content.findUnique({
            where: { name_poster: { name: entry.name, poster } },
        });
        if (duplicate) {
            skipped.push(entry.name);
            continue;
        }
        await prisma.content.update({
            where: { id: entry.id },
            data: { poster },
        });
    }

    console.log(
        `Upgraded ${entries.length - skipped.length} of ${entries.length}`
    );
    if (skipped.length > 0) {
        console.log(`Already added twice: ${skipped.join(', ')}`);
    }
};

upgradePosters();
