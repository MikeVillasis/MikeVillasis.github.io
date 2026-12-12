// Tiny synthesised sound effects. Off until the visitor turns them on.
let ctx = null;
let enabled = false;

function tone(freq, start, dur, type = 'triangle', gain = 0.05, slideTo = null) {
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
}

const cues = {
    on: () => tone(180, 0, 0.22, 'sine', 0.06, 720),
    off: () => tone(520, 0, 0.18, 'sine', 0.05, 140),
    empty: () => { tone(160, 0, 0.12, 'square', 0.03); tone(110, 0.12, 0.2, 'square', 0.03); },
    find: () => { tone(880, 0, 0.09); tone(1320, 0.08, 0.16); },
    open: () => tone(90, 0, 0.12, 'square', 0.06, 50),
    closed: () => {
        tone(70, 0, 0.3, 'square', 0.08, 40);
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18 + i * 0.09, 0.5, 'triangle', 0.04));
    },
};

export function setSound(on) {
    enabled = on;
    if (on && !ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { enabled = false; return false; }
        ctx = new AC();
    }
    if (on && ctx.state === 'suspended') ctx.resume();
    return enabled;
}

export function play(name) {
    if (!enabled || !ctx || !cues[name]) return;
    try { cues[name](); } catch { /* audio is never essential */ }
}
