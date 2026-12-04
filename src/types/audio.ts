export type SceneId = 'cake' | 'envelope' | 'letter';

export type SceneSoundSource = 'musicbox' | 'custom_melody' | 'library' | 'silent';

export type PlayCountOption = 1 | 2 | 3 | 5 | 'loop';

export type BlowoutSoundSource = 'chime' | 'library' | 'silent';

export type BlowoutPlayCount = 1 | 2 | 3;

export type MelodyTimbre = 'musicbox' | 'piano' | 'bell';

export interface SceneAudioConfig {
  source: SceneSoundSource;
  trackId: string | null;
  playCount: PlayCountOption;
}

export interface BlowoutAudioConfig {
  source: BlowoutSoundSource;
  trackId: string | null;
  playCount: BlowoutPlayCount;
}

export interface AudioSettings {
  muted: boolean;
  scenes: Record<SceneId, SceneAudioConfig>;
  blowout: BlowoutAudioConfig;
}

export interface NoteSpec {
  id: string;
  label: string;
  freq: number;
}

// 11 notes in F Major spanning C4 to F5 (ordered top-to-bottom for grid display)
export const F_MAJOR_NOTES: NoteSpec[] = [
  { id: 'F5', label: 'F5', freq: 698.46 },
  { id: 'E5', label: 'E5', freq: 659.25 },
  { id: 'D5', label: 'D5', freq: 587.33 },
  { id: 'C5', label: 'C5', freq: 523.25 },
  { id: 'Bb4', label: 'Bb4', freq: 466.16 },
  { id: 'A4', label: 'A4', freq: 440.0 },
  { id: 'G4', label: 'G4', freq: 392.0 },
  { id: 'F4', label: 'F4', freq: 349.23 },
  { id: 'E4', label: 'E4', freq: 329.63 },
  { id: 'D4', label: 'D4', freq: 293.66 },
  { id: 'C4', label: 'C4', freq: 261.63 },
];

export interface CustomMelodyConfig {
  timbre: MelodyTimbre;
  bpm: number;
  // 11 rows (notes) x 16 columns (steps)
  grid: boolean[][];
}

export interface StoredAudioTrack {
  id: string;
  name: string;
  createdAt: number;
  mimeType: string;
  durationSec: number;
  kind: 'upload' | 'recording';
  blob: Blob;
}
