import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ThemePreference } from '../types';
import { ambientPlayer, playSound, setSoundEnabled } from '../utils/sound';

const SCHEME_STORAGE_KEY = 'color-scheme';
const SOUND_STORAGE_KEY = 'mmxdev:sound';
const GRID_STORAGE_KEY = 'mmxdev:grid-rails';

interface PreferencesContextValue {
  theme: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemePreference) => void;
  soundEnabled: boolean;
  setSound: (enabled: boolean) => void;
  showGridRails: boolean;
  setShowGridRails: (show: boolean) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  // Persistent Cross-Page Ambient Vinyl Player
  ambientTrackIdx: number;
  isAmbientPlaying: boolean;
  selectAmbientTrack: (idx: number) => void;
  toggleAmbientPlay: (idx?: number) => void;
  stopAmbient: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredScheme(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = window.localStorage.getItem(SCHEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function applySchemeToDocument(pref: ThemePreference) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const metaVal = pref === 'system' ? 'light dark' : pref;
  if (meta) {
    meta.content = metaVal;
  }
  const resolved = pref === 'system' ? getSystemTheme() : pref;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  document.documentElement.classList.toggle('light', resolved === 'light');
}

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemePreference>(() => readStoredScheme());
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(() => getSystemTheme());
  const [soundEnabled, setSoundState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [showGridRails, setShowGridRailsState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(GRID_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [commandOpen, setCommandOpen] = useState(false);

  // Persistent Cross-Page Ambient Vinyl Player
  const [ambientTrackIdx, setAmbientTrackIdx] = useState(0);
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);

  const selectAmbientTrack = useCallback(
    (idx: number) => {
      playSound('click');
      setAmbientTrackIdx(idx);
      if (isAmbientPlaying) {
        ambientPlayer.start(idx);
      }
    },
    [isAmbientPlaying]
  );

  const toggleAmbientPlay = useCallback(
    (idx?: number) => {
      const targetIdx = idx ?? ambientTrackIdx;
      if (idx !== undefined && idx !== ambientTrackIdx) {
        setAmbientTrackIdx(idx);
        ambientPlayer.start(idx);
        setIsAmbientPlaying(true);
        return;
      }
      if (isAmbientPlaying) {
        ambientPlayer.stop();
        setIsAmbientPlaying(false);
        playSound('tick');
      } else {
        ambientPlayer.start(targetIdx);
        setIsAmbientPlaying(true);
      }
    },
    [ambientTrackIdx, isAmbientPlaying]
  );

  const stopAmbient = useCallback(() => {
    ambientPlayer.stop();
    setIsAmbientPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      ambientPlayer.stop();
    };
  }, []);

  const resolvedTheme: 'light' | 'dark' = theme === 'system' ? systemTheme : theme;

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    try {
      if (next === 'system') {
        window.localStorage.removeItem(SCHEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(SCHEME_STORAGE_KEY, next);
      }
    } catch {
      // ignore storage errors
    }
    applySchemeToDocument(next);
  }, []);

  const setSound = useCallback((enabled: boolean) => {
    setSoundState(enabled);
    setSoundEnabled(enabled);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const setShowGridRails = useCallback((show: boolean) => {
    setShowGridRailsState(show);
    try {
      window.localStorage.setItem(GRID_STORAGE_KEY, String(show));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    applySchemeToDocument(theme);
  }, [theme, systemTheme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SCHEME_STORAGE_KEY) {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setThemeState(next);
        applySchemeToDocument(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        soundEnabled,
        setSound,
        showGridRails,
        setShowGridRails,
        commandOpen,
        setCommandOpen,
        ambientTrackIdx,
        isAmbientPlaying,
        selectAmbientTrack,
        toggleAmbientPlay,
        stopAmbient,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
