import {
  AudioSettings,
  CustomMelodyConfig,
  F_MAJOR_NOTES,
  StoredAudioTrack,
} from '../types/audio';

const SETTINGS_KEY = 'sanea_16_audio_settings_v1';
const MELODY_KEY = 'sanea_16_custom_melody_v1';
const DB_NAME = 'sanea_16_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

export function createEmptyGrid(): boolean[][] {
  return Array.from({ length: F_MAJOR_NOTES.length }, () =>
    Array.from({ length: 16 }, () => false)
  );
}

function setNote(grid: boolean[][], noteId: string, steps: number[]) {
  const rowIdx = F_MAJOR_NOTES.findIndex((n) => n.id === noteId);
  if (rowIdx === -1) return;
  for (const s of steps) {
    if (s >= 0 && s < 16) {
      grid[rowIdx][s] = true;
    }
  }
}

export function createPresetGrid(
  preset: 'sanrio_lullaby' | 'twinkle_star' | 'happy_birthday' | 'clear'
): boolean[][] {
  const grid = createEmptyGrid();
  if (preset === 'clear') return grid;

  if (preset === 'sanrio_lullaby') {
    // Gentle dreamy F Major lullaby
    setNote(grid, 'A4', [0, 8]);
    setNote(grid, 'C5', [1, 4, 9, 12]);
    setNote(grid, 'F5', [2, 10]);
    setNote(grid, 'D5', [3, 11]);
    setNote(grid, 'Bb4', [5, 13]);
    setNote(grid, 'A4', [6]);
    setNote(grid, 'G4', [7, 14]);
    setNote(grid, 'F4', [0, 8, 15]);
    return grid;
  }

  if (preset === 'twinkle_star') {
    // Twinkle Twinkle in F Major: F F C5 C5 D5 D5 C5 - Bb4 Bb4 A4 A4 G4 G4 F4
    setNote(grid, 'F4', [0, 1, 14]);
    setNote(grid, 'C5', [2, 3, 6]);
    setNote(grid, 'D5', [4, 5]);
    setNote(grid, 'Bb4', [8, 9]);
    setNote(grid, 'A4', [10, 11]);
    setNote(grid, 'G4', [12, 13]);
    return grid;
  }

  // happy_birthday in F Major motif
  setNote(grid, 'C4', [0, 1, 5, 6]);
  setNote(grid, 'D4', [2]);
  setNote(grid, 'F4', [3]);
  setNote(grid, 'E4', [4]);
  setNote(grid, 'G4', [8]);
  setNote(grid, 'C5', [9, 10]);
  setNote(grid, 'A4', [12]);
  setNote(grid, 'F4', [13]);
  setNote(grid, 'E4', [14]);
  setNote(grid, 'D4', [15]);
  return grid;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  muted: false,
  scenes: {
    cake: { source: 'musicbox', trackId: null, playCount: 'loop' },
    envelope: { source: 'musicbox', trackId: null, playCount: 'loop' },
    letter: { source: 'musicbox', trackId: null, playCount: 'loop' },
  },
  blowout: {
    source: 'chime',
    trackId: null,
    playCount: 1,
  },
};

export const DEFAULT_MELODY_CONFIG: CustomMelodyConfig = {
  timbre: 'musicbox',
  bpm: 112,
  grid: createPresetGrid('sanrio_lullaby'),
};

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_AUDIO_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      muted: Boolean(parsed.muted),
      scenes: {
        cake: parsed.scenes?.cake ?? DEFAULT_AUDIO_SETTINGS.scenes.cake,
        envelope: parsed.scenes?.envelope ?? DEFAULT_AUDIO_SETTINGS.scenes.envelope,
        letter: parsed.scenes?.letter ?? DEFAULT_AUDIO_SETTINGS.scenes.letter,
      },
      blowout: parsed.blowout ?? DEFAULT_AUDIO_SETTINGS.blowout,
    };
  } catch {
    return DEFAULT_AUDIO_SETTINGS;
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCustomMelody(): CustomMelodyConfig {
  try {
    const raw = localStorage.getItem(MELODY_KEY);
    if (!raw) return DEFAULT_MELODY_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CustomMelodyConfig>;
    if (
      Array.isArray(parsed.grid) &&
      parsed.grid.length === F_MAJOR_NOTES.length &&
      parsed.grid.every((row) => Array.isArray(row) && row.length === 16)
    ) {
      return {
        timbre: parsed.timbre ?? 'musicbox',
        bpm: typeof parsed.bpm === 'number' ? Math.min(170, Math.max(80, parsed.bpm)) : 112,
        grid: parsed.grid,
      };
    }
    return DEFAULT_MELODY_CONFIG;
  } catch {
    return DEFAULT_MELODY_CONFIG;
  }
}

export function saveCustomMelody(melody: CustomMelodyConfig): void {
  try {
    localStorage.setItem(MELODY_KEY, JSON.stringify(melody));
  } catch {
    // Ignore storage quota errors
  }
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllStoredTracks(): Promise<StoredAudioTrack[]> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = (req.result as StoredAudioTrack[]) || [];
      list.sort((a, b) => b.createdAt - a.createdAt);
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getStoredTrackById(id: string): Promise<StoredAudioTrack | null> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as StoredAudioTrack) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function saveStoredTrack(track: StoredAudioTrack): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(track);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function deleteStoredTrack(id: string): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
