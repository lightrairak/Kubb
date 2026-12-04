import {
  BlowoutAudioConfig,
  CustomMelodyConfig,
  F_MAJOR_NOTES,
  MelodyTimbre,
  PlayCountOption,
  SceneAudioConfig,
} from '../types/audio';
import { getStoredTrackById } from './audioStorage';

interface MusicBoxNote {
  freq: number;
  bassFreq?: number;
  beats: number;
}

// Happy Birthday in F Major (tender music box arrangement)
const BIRTHDAY_MUSICBOX_SCORE: MusicBoxNote[] = [
  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 293.66, bassFreq: 174.61, beats: 1 }, // D4 + F3
  { freq: 261.63, beats: 1 }, // C4
  { freq: 349.23, bassFreq: 220.0, beats: 1 }, // F4 + A3
  { freq: 329.63, bassFreq: 196.0, beats: 2 }, // E4 + G3

  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 293.66, bassFreq: 196.0, beats: 1 }, // D4 + G3
  { freq: 261.63, beats: 1 }, // C4
  { freq: 392.0, bassFreq: 261.63, beats: 1 }, // G4 + C4
  { freq: 349.23, bassFreq: 174.61, beats: 2 }, // F4 + F3

  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 523.25, bassFreq: 174.61, beats: 1 }, // C5 + F3
  { freq: 440.0, bassFreq: 220.0, beats: 1 }, // A4 + A3
  { freq: 349.23, bassFreq: 233.08, beats: 1 }, // F4 + Bb3
  { freq: 329.63, beats: 1 }, // E4
  { freq: 293.66, beats: 1.5 }, // D4

  { freq: 466.16, bassFreq: 233.08, beats: 0.75 }, // Bb4 + Bb3
  { freq: 466.16, beats: 0.25 }, // Bb4
  { freq: 440.0, bassFreq: 174.61, beats: 1 }, // A4 + F3
  { freq: 349.23, bassFreq: 261.63, beats: 1 }, // F4 + C4
  { freq: 392.0, bassFreq: 196.0, beats: 1 }, // G4 + G3
  { freq: 349.23, bassFreq: 174.61, beats: 2.5 }, // F4 + F3
];

class KawaiiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;

  private isMuted = false;
  private isPaused = false;
  private isPlaying = false;
  private activeSessionId = 0;

  // Replay tracking
  private lastSceneConfig: SceneAudioConfig | null = null;
  private lastMelodyConfig: CustomMelodyConfig | null = null;
  private onStateChange: (() => void) | null = null;

  public subscribe(listener: () => void): () => void {
    this.onStateChange = listener;
    return () => {
      if (this.onStateChange === listener) {
        this.onStateChange = null;
      }
    };
  }

  private notify() {
    this.onStateChange?.();
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    try {
      this.ensureContext();
    } catch {
      // Ignore if not yet inside gesture
    }
  }

  public getStatus(): { isPlaying: boolean; isPaused: boolean; isMuted: boolean } {
    return {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      isMuted: this.isMuted,
    };
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.03);
    }
    if (this.audioEl) {
      this.audioEl.muted = muted;
    }
    this.notify();
  }

  public stopSceneAudio(): void {
    this.activeSessionId += 1;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.onended = null;
      this.audioEl = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.notify();
  }

  public togglePause(): void {
    if (!this.isPlaying && !this.isPaused) {
      if (this.lastSceneConfig && this.lastMelodyConfig) {
        void this.playScene(this.lastSceneConfig, this.lastMelodyConfig);
      }
      return;
    }

    if (this.isPaused) {
      this.isPaused = false;
      this.isPlaying = true;
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.audioEl) {
        void this.audioEl.play().catch(() => {});
      }
    } else {
      this.isPaused = true;
      this.isPlaying = false;
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend();
      }
      if (this.audioEl) {
        this.audioEl.pause();
      }
    }
    this.notify();
  }

  public replayLastScene(): void {
    if (this.lastSceneConfig && this.lastMelodyConfig) {
      void this.playScene(this.lastSceneConfig, this.lastMelodyConfig);
    }
  }

  public playTone(freq: number, timbre: MelodyTimbre = 'musicbox', duration = 0.55, volume = 0.24): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    const noteGain = ctx.createGain();
    noteGain.connect(this.masterGain);

    if (timbre === 'musicbox') {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const overtoneGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overtoneGain.gain.setValueAtTime(0.16, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc.connect(noteGain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(noteGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration + 0.05);
      overtone.stop(now + duration + 0.05);
    } else if (timbre === 'piano') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(700, now + duration);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.22, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(volume * 1.15, now + 0.018);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.25);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(noteGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration * 1.3);
      osc2.stop(now + duration * 1.3);
    } else {
      // Star chime / bell
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 3, now);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.14, now);
      harmonicGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.6);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(volume * 0.95, now + 0.008);
      noteGain.gain.exponentialRampToValueAtTime(0.0006, now + duration * 1.4);

      osc1.connect(noteGain);
      osc2.connect(harmonicGain);
      harmonicGain.connect(noteGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration * 1.45);
      osc2.stop(now + duration * 1.45);
    }
  }

  public playCelebrationChime(playCount: number = 1): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    const playOnce = (offsetMs: number) => {
      chimeNotes.forEach((freq, idx) => {
        window.setTimeout(() => {
          this.playTone(freq, 'bell', 0.85, 0.22);
        }, offsetMs + idx * 95);
      });
    };

    for (let i = 0; i < playCount; i++) {
      playOnce(i * 950);
    }
  }

  public async playBlowoutEffect(config: BlowoutAudioConfig): Promise<void> {
    if (this.isMuted || config.source === 'silent') return;

    if (config.source === 'chime') {
      this.playCelebrationChime(config.playCount);
      return;
    }

    if (config.source === 'library' && config.trackId) {
      const track = await getStoredTrackById(config.trackId);
      if (!track) {
        this.playCelebrationChime(1);
        return;
      }
      const url = URL.createObjectURL(track.blob);
      const audio = new Audio(url);
      audio.muted = this.isMuted;
      let played = 0;
      audio.onended = () => {
        played += 1;
        if (played < config.playCount) {
          audio.currentTime = 0;
          void audio.play().catch(() => {});
        } else {
          URL.revokeObjectURL(url);
        }
      };
      void audio.play().catch(() => {
        URL.revokeObjectURL(url);
      });
    }
  }

  public async playScene(
    sceneConfig: SceneAudioConfig,
    melodyConfig: CustomMelodyConfig
  ): Promise<void> {
    this.lastSceneConfig = sceneConfig;
    this.lastMelodyConfig = melodyConfig;
    this.stopSceneAudio();

    if (sceneConfig.source === 'silent') {
      return;
    }

    const sessionId = this.activeSessionId;
    this.isPlaying = true;
    this.isPaused = false;
    this.notify();

    if (sceneConfig.source === 'musicbox') {
      this.runMusicBoxLoop(sessionId, sceneConfig.playCount);
      return;
    }

    if (sceneConfig.source === 'custom_melody') {
      this.runCustomMelodyLoop(sessionId, melodyConfig, sceneConfig.playCount);
      return;
    }

    if (sceneConfig.source === 'library') {
      if (!sceneConfig.trackId) {
        this.isPlaying = false;
        this.notify();
        return;
      }
      const track = await getStoredTrackById(sceneConfig.trackId);
      if (sessionId !== this.activeSessionId || !track) {
        this.isPlaying = false;
        this.notify();
        return;
      }
      await this.runLibraryTrack(sessionId, track.blob, sceneConfig.playCount);
    }
  }

  private runMusicBoxLoop(sessionId: number, playCount: PlayCountOption): void {
    const beatMs = 460;
    let noteIdx = 0;
    let completedLoops = 0;

    const tick = () => {
      if (sessionId !== this.activeSessionId) return;
      if (this.isPaused) {
        this.timerId = window.setTimeout(tick, 180);
        return;
      }

      const item = BIRTHDAY_MUSICBOX_SCORE[noteIdx];
      this.playTone(item.freq, 'musicbox', Math.max(0.45, (item.beats * beatMs) / 1000 * 1.15), 0.2);
      if (item.bassFreq) {
        this.playTone(item.bassFreq, 'piano', 0.75, 0.11);
      }

      noteIdx += 1;
      if (noteIdx >= BIRTHDAY_MUSICBOX_SCORE.length) {
        noteIdx = 0;
        completedLoops += 1;
        if (playCount !== 'loop' && completedLoops >= playCount) {
          this.timerId = window.setTimeout(() => {
            if (sessionId === this.activeSessionId) {
              this.isPlaying = false;
              this.notify();
            }
          }, item.beats * beatMs);
          return;
        }
        this.timerId = window.setTimeout(tick, item.beats * beatMs + 500);
      } else {
        this.timerId = window.setTimeout(tick, item.beats * beatMs);
      }
    };

    tick();
  }

  public runCustomMelodyLoop(
    sessionId: number,
    melody: CustomMelodyConfig,
    playCount: PlayCountOption,
    onStep?: (stepIndex: number | null) => void
  ): void {
    const stepMs = (60 / melody.bpm / 2) * 1000; // eighth-note steps
    let step = 0;
    let completedLoops = 0;

    const tick = () => {
      if (sessionId !== this.activeSessionId) {
        onStep?.(null);
        return;
      }
      if (this.isPaused) {
        this.timerId = window.setTimeout(tick, 140);
        return;
      }

      onStep?.(step);
      for (let row = 0; row < F_MAJOR_NOTES.length; row++) {
        if (melody.grid[row]?.[step]) {
          this.playTone(F_MAJOR_NOTES[row].freq, melody.timbre, 0.55, 0.2);
        }
      }

      step += 1;
      if (step >= 16) {
        step = 0;
        completedLoops += 1;
        if (playCount !== 'loop' && completedLoops >= playCount) {
          this.timerId = window.setTimeout(() => {
            if (sessionId === this.activeSessionId) {
              onStep?.(null);
              this.isPlaying = false;
              this.notify();
            }
          }, stepMs);
          return;
        }
      }
      this.timerId = window.setTimeout(tick, stepMs);
    };

    tick();
  }

  public startComposerPreview(
    melody: CustomMelodyConfig,
    onStep: (stepIndex: number | null) => void
  ): void {
    this.stopSceneAudio();
    const sessionId = this.activeSessionId;
    this.isPlaying = true;
    this.isPaused = false;
    this.notify();
    this.runCustomMelodyLoop(sessionId, melody, 'loop', onStep);
  }

  private async runLibraryTrack(
    sessionId: number,
    blob: Blob,
    playCount: PlayCountOption
  ): Promise<void> {
    const url = URL.createObjectURL(blob);
    this.activeObjectUrl = url;
    const audio = new Audio(url);
    audio.muted = this.isMuted;
    this.audioEl = audio;

    let played = 0;
    audio.onended = () => {
      if (sessionId !== this.activeSessionId) return;
      played += 1;
      if (playCount === 'loop' || played < playCount) {
        audio.currentTime = 0;
        void audio.play().catch(() => {});
      } else {
        this.isPlaying = false;
        this.notify();
      }
    };

    try {
      await audio.play();
    } catch {
      // Browser may block autoplay until user interaction
      this.isPlaying = false;
      this.notify();
    }
  }
}

export const audioEngine = new KawaiiAudioEngine();
