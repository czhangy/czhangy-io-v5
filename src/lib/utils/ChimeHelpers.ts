export default class ChimeHelpers {
    // -------------------------------------------------------------------------
    // PRIVATE
    // -------------------------------------------------------------------------

    // Made on first use, as browsers only allow audio after a user gesture
    private static audio: AudioContext | null = null;

    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

    // Two rising square-wave notes, like a handheld booting up
    static play = (): void => {
        const audio = (ChimeHelpers.audio ??= new AudioContext());
        const notes = [
            { frequency: 988, start: 0, length: 0.08 },
            { frequency: 1319, start: 0.08, length: 0.3 },
        ];
        notes.forEach(({ frequency, start, length }) => {
            const oscillator = audio.createOscillator();
            const gain = audio.createGain();
            const startTime = audio.currentTime + start;
            oscillator.type = 'square';
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0.04, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + length);
            oscillator.connect(gain).connect(audio.destination);
            oscillator.start(startTime);
            oscillator.stop(startTime + length);
        });
    };
}
