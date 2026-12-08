// A soft "book on wood" thump when a book lands on the shelf. Made in the browser, no audio file.
let ctx;
export function playThump() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.18);
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.26);
    // a little paper rustle on top
    const len = ctx.sampleRate * 0.08, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.12;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(ctx.destination); src.start(t);
  } catch {
    // sound is a nice-to-have
  }
}
