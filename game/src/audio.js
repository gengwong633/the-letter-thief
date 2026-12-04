// Tiny sound effects, synthesized with the Web Audio API: no audio files,
// nothing fetched. Each blip is one short oscillator note with a quick fade,
// so a correct guess chirps up and a wrong one thuds down. Audio only starts
// after the player has interacted with the page (browsers require a gesture),
// and every call is guarded, so a silent browser never breaks the game.

let context = null;

function ensureContext() {
  if (context !== null) return context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

function blip(freqStart, freqEnd, duration, type, volume) {
  const ctx = ensureContext();
  if (ctx === null) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Sound is garnish: never let it interrupt play.
  }
}

export const sfx = {
  /** Two rising notes: a guess landed. */
  correct() {
    blip(520, 780, 0.12, 'sine', 0.12);
    window.setTimeout(() => blip(780, 1040, 0.14, 'sine', 0.1), 90);
  },
  /** One low thud: a guess missed. */
  wrong() {
    blip(180, 90, 0.22, 'triangle', 0.14);
  },
  /** A soft click for buttons and the letter rack. */
  click() {
    blip(660, 660, 0.05, 'square', 0.04);
  },
  /** A little fanfare for a closed case. */
  fanfare() {
    [523, 659, 784, 1047].forEach((freq, i) => {
      window.setTimeout(() => blip(freq, freq, 0.16, 'sine', 0.11), i * 110);
    });
  },
};
