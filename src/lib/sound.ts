// Soft, short tones made with Web Audio. No harsh "wrong" buzzers.
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = ctx ?? new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, volume: number) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const t = a.currentTime + start;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.18 * volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playSuccess(volume = 1) {
  tone(523.25, 0, 0.25, volume);
  tone(659.25, 0.12, 0.25, volume);
  tone(783.99, 0.24, 0.4, volume);
}

export function playTryAgain(volume = 1) {
  // A calm two-note "hmm", not an error buzzer.
  tone(440, 0, 0.2, volume * 0.7);
  tone(392, 0.15, 0.3, volume * 0.7);
}

export function playTap(volume = 1) {
  tone(660, 0, 0.12, volume * 0.6);
}
