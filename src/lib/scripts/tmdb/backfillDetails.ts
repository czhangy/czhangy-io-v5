import { prisma } from '@/lib/static/prisma';
import TMDBHelpers from '@/lib/utils/TMDBHelpers';

// Looks up the TMDB details of every title saved before they were kept
const backfillDetails = async (): Promise<void> => {
    const entries = await prisma.content.findMany({ where: { tmdbId: 0 } });
    const missed: string[] = [];
    const guessed: string[] = [];

    for (const entry of entries) {
        const results = await TMDBHelpers.searchMedia(entry.name);
        // The poster tells apart titles that share a name, such as remakes, but
        // TMDB changes posters. Failing that, genres narrow down the namesakes,
        // which are already ordered by popularity
        const namesakes = results.filter(
            (r) =>
                r.name.toLowerCase() === entry.name.toLowerCase() &&
                r.mediaType === entry.mediaType
        );
        const exact = results.find((r) => r.poster === entry.poster);
        const match =
            exact ??
            namesakes.find((r) => r.genres.join() === entry.genres.join()) ??
            namesakes[0];
        const details = match
            ? await TMDBHelpers.fetchDetails(match.tmdbId, match.mediaType)
            : null;

        if (!details) {
            missed.push(entry.name);
            continue;
        }
        await prisma.content.update({
            where: { id: entry.id },
            data: details,
        });
        if (!exact) guessed.push(`${entry.name} (${match?.note})`);
    }

    console.log(
        `Filled ${entries.length - missed.length} of ${entries.length}`
    );
    if (guessed.length > 0) console.log(`Check these: ${guessed.join(', ')}`);
    if (missed.length > 0) console.log(`Not found: ${missed.join(', ')}`);
};

backfillDetails();
