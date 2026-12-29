export default class StringHelpers {
    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

    static isTitleCase = (str: string): boolean => {
        const words = str.trim().split(/\s+/).filter(Boolean);
        if (!words.length) return false;
        return words.every((word) => /^[A-Z]/.test(word));
    };

    // Lowercases and strips accents so that "poke" matches "Pokémon". Each
    // character maps to exactly one, so match indices still line up with the
    // NFC form of the input.
    static foldForSearch = (str: string): string =>
        str
            .normalize('NFC')
            .split('')
            .map((char) => {
                const base = char
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '');
                return (base.length === 1 ? base : char).toLowerCase();
            })
            .join('');

    static formatDuration = (seconds: number): string => {
        if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${String(secs).padStart(2, '0')}`;
    };
}
