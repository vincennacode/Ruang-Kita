import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from '../lib/storage';
import { speak as tts, stopSpeaking } from '../lib/speech';
import { playSuccess, playTap, playTryAgain } from '../lib/sound';

export const TEXT_SCALES = [
  { label: 'Kecil', value: '93.75%' },
  { label: 'Normal', value: '100%' },
  { label: 'Besar', value: '115%' },
  { label: 'Lebih besar', value: '130%' },
  { label: 'Sangat besar', value: '150%' },
] as const;

export const SPEECH_RATES = [
  { label: 'Pelan', value: 0.7 },
  { label: 'Sedang', value: 0.9 },
  { label: 'Cepat', value: 1.1 },
] as const;

export interface Settings {
  textScale: number; // index into TEXT_SCALES
  highContrast: boolean;
  reduceMotion: boolean;
  simpleMode: boolean;
  readableFont: boolean;
  underlineLinks: boolean;
  strongFocus: boolean;
  soundEffects: boolean;
  voice: boolean;
  speechRate: number; // index into SPEECH_RATES
  voiceName: string; // '' = best Indonesian voice on this device
  volume: number; // 0..1
}

export const DEFAULT_SETTINGS: Settings = {
  textScale: 1,
  highContrast: false,
  reduceMotion: false,
  simpleMode: false,
  readableFont: false,
  underlineLinks: false,
  strongFocus: false,
  soundEffects: true,
  voice: true,
  speechRate: 1,
  voiceName: '',
  volume: 0.8,
};

interface Ctx {
  settings: Settings;
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
  /** Read text aloud (only if voice is on). */
  say: (text: string) => void;
  /** Positive / gentle feedback sounds (only if effects are on). */
  cue: (kind: 'success' | 'retry' | 'tap') => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
}

const SettingsContext = createContext<Ctx | null>(null);
const KEY = 'ruangkita.settings.v1';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => load(KEY, DEFAULT_SETTINGS));
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    save(KEY, settings);
    const root = document.documentElement;
    root.style.setProperty('--text-scale', TEXT_SCALES[settings.textScale]?.value ?? '100%');
    root.classList.toggle('rk-contrast', settings.highContrast);
    root.classList.toggle('rk-reduce-motion', settings.reduceMotion);
    root.classList.toggle('rk-simple', settings.simpleMode);
    root.classList.toggle('rk-readable', settings.readableFont);
    root.classList.toggle('rk-underline', settings.underlineLinks);
    root.classList.toggle('rk-strong-focus', settings.strongFocus);
  }, [settings]);

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((s) => ({ ...s, [key]: value }));
    if (key === 'voice' && !value) stopSpeaking();
  }, []);

  const reset = useCallback(() => {
    stopSpeaking();
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const say = useCallback(
    (text: string) => {
      if (!settings.voice) return;
      tts(text, { rate: SPEECH_RATES[settings.speechRate]?.value, volume: settings.volume, voiceName: settings.voiceName });
    },
    [settings.voice, settings.speechRate, settings.volume, settings.voiceName],
  );

  const cue = useCallback(
    (kind: 'success' | 'retry' | 'tap') => {
      if (!settings.soundEffects) return;
      if (kind === 'success') playSuccess(settings.volume);
      else if (kind === 'retry') playTryAgain(settings.volume);
      else playTap(settings.volume);
    },
    [settings.soundEffects, settings.volume],
  );

  const value = useMemo(
    () => ({ settings, update, reset, say, cue, panelOpen, setPanelOpen }),
    [settings, update, reset, say, cue, panelOpen],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
