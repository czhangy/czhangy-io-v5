import StringHelpers from '@/lib/utils/StringHelpers';
import styles from './HighlightMatch.module.scss';

type HighlightMatchProps = {
    text: string;
    query: string;
};

const HighlightMatch: React.FC<HighlightMatchProps> = ({ text, query }) => {
    // -------------------------------------------------------------------------
    // CONSTANTS
    // -------------------------------------------------------------------------

    type Segment = { value: string; matched: boolean };

    // -------------------------------------------------------------------------
    // COMPUTATIONS
    // -------------------------------------------------------------------------

    const getSegments = (): Segment[] => {
        const trimmedQuery = query.trim();
        if (!trimmedQuery) return [{ value: text, matched: false }];

        const normalizedText = text.normalize('NFC');
        const foldedText = StringHelpers.foldForSearch(normalizedText);
        const foldedQuery = StringHelpers.foldForSearch(trimmedQuery);
        const segments: Segment[] = [];
        let cursor = 0;
        let matchIndex = foldedText.indexOf(foldedQuery, cursor);

        while (matchIndex !== -1) {
            if (matchIndex > cursor) {
                segments.push({
                    value: normalizedText.slice(cursor, matchIndex),
                    matched: false,
                });
            }
            segments.push({
                value: normalizedText.slice(
                    matchIndex,
                    matchIndex + foldedQuery.length
                ),
                matched: true,
            });
            cursor = matchIndex + foldedQuery.length;
            matchIndex = foldedText.indexOf(foldedQuery, cursor);
        }

        if (cursor < normalizedText.length) {
            segments.push({
                value: normalizedText.slice(cursor),
                matched: false,
            });
        }

        return segments;
    };

    // -------------------------------------------------------------------------
    // RENDERING
    // -------------------------------------------------------------------------

    const segments: Segment[] = getSegments();

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <>
            {segments.map((segment, index) =>
                segment.matched ? (
                    <span key={index} className={styles.match}>
                        {segment.value}
                    </span>
                ) : (
                    segment.value
                )
            )}
        </>
    );
};

export default HighlightMatch;
