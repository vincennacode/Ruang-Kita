// Text-to-speech using the browser's Web Speech API.
// Prefers the most natural Bahasa Indonesia voice on the device (e.g. Microsoft "Gadis/Ardi Online
// (Natural)" in Edge, "Google Bahasa Indonesia" in Chrome, "Damayanti" on Apple devices).
// Never auto-plays: every call comes from a user action.

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const isIndonesian = (v: SpeechSynthesisVoice) => /^(id|in)([-_]|$)/i.test(v.lang ?? '');

/** Higher = sounds more like a real person. Neural/"Natural" online voices first. */
function quality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let s = 0;
  if (/natural|neural|online/.test(n)) s += 3;
  if (/google/.test(n)) s += 2;
  if (/premium|enhanced|siri/.test(n)) s += 2;
  if (!v.localService) s += 1;
  return s;
}

/** Indonesian voices on this device, best first. */
export function indonesianVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  return window.speechSynthesis.getVoices().filter(isIndonesian).sort((a, b) => quality(b) - quality(a));
}

/** Voices load asynchronously in most browsers; call back when the list changes. */
export function onVoicesChanged(cb: () => void): () => void {
  if (!speechSupported()) return () => {};
  window.speechSynthesis.addEventListener('voiceschanged', cb);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', cb);
}

/** Friendly label: "Microsoft Gadis Online (Natural) - Indonesian (Indonesia)" -> "Gadis (alami, online)". */
export function voiceLabel(v: SpeechSynthesisVoice): string {
  const n = v.name;
  const person = n.match(/(Gadis|Ardi|Damayanti|Andika)/i)?.[1];
  const tags = [/natural|neural/i.test(n) ? 'alami' : '', !v.localService ? 'online' : 'di perangkat'].filter(Boolean).join(', ');
  if (person) return `${person} (${tags})`;
  if (/google/i.test(n)) return `Google Bahasa Indonesia (${tags})`;
  return `${n} (${tags})`;
}

export function speak(text: string, opts: { rate?: number; volume?: number; voiceName?: string } = {}): void {
  if (!speechSupported() || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    const list = indonesianVoices();
    const voice = (opts.voiceName && list.find((v) => v.name === opts.voiceName)) || list[0];
    if (voice) u.voice = voice;
    u.rate = opts.rate ?? 0.9;
    u.volume = opts.volume ?? 1;
    window.speechSynthesis.speak(u);
  } catch {
    /* speech unavailable */
  }
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel();
}
