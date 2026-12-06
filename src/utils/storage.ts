import { CustomModStorylet, GameSettings, GameState, TombstoneRecord } from '../types/game';

const KEYS = {
  ACTIVE_SAVE: 'chronicle_active_save_v1',
  HISTORY_UNDO: 'chronicle_undo_stack_v1',
  TOMBSTONES: 'chronicle_tombstones_v1',
  SETTINGS: 'chronicle_settings_v1',
  CUSTOM_MODS: 'chronicle_custom_mods_v1',
};

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'light',
  timeMode: 'annual',
  supernaturalMode: false,
  pg13Mode: false,
  soundEnabled: true,
  supporterUnlocked: true,
  highContrastText: false,
  sharedWorldEnabled: true,
  godModeEnabled: true,
};

export function loadActiveSave(): GameState | null {
  try {
    const raw = localStorage.getItem(KEYS.ACTIVE_SAVE);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function saveActiveGame(state: GameState | null): void {
  try {
    if (!state) {
      localStorage.removeItem(KEYS.ACTIVE_SAVE);
      return;
    }
    localStorage.setItem(KEYS.ACTIVE_SAVE, JSON.stringify(state));
  } catch {
    // Ignore quota failures
  }
}

export function loadUndoStack(): GameState[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY_UNDO);
    if (!raw) return [];
    return JSON.parse(raw) as GameState[];
  } catch {
    return [];
  }
}

export function saveUndoStack(stack: GameState[]): void {
  try {
    localStorage.setItem(KEYS.HISTORY_UNDO, JSON.stringify(stack.slice(-6)));
  } catch {
    // Ignore quota failures
  }
}

export function loadTombstones(): TombstoneRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.TOMBSTONES);
    if (!raw) return [];
    return JSON.parse(raw) as TombstoneRecord[];
  } catch {
    return [];
  }
}

export function saveTombstone(record: TombstoneRecord): TombstoneRecord[] {
  const existing = loadTombstones();
  const next = [record, ...existing].slice(0, 30);
  try {
    localStorage.setItem(KEYS.TOMBSTONES, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<GameSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadCustomMods(): CustomModStorylet[] {
  try {
    const raw = localStorage.getItem(KEYS.CUSTOM_MODS);
    if (!raw) return [];
    return JSON.parse(raw) as CustomModStorylet[];
  } catch {
    return [];
  }
}

export function saveCustomMods(mods: CustomModStorylet[]): void {
  try {
    localStorage.setItem(KEYS.CUSTOM_MODS, JSON.stringify(mods));
  } catch {
    // Ignore
  }
}
