import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Copy,
  Mic,
  Music,
  Pause,
  Play,
  Sliders,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  AudioSettings,
  BlowoutPlayCount,
  BlowoutSoundSource,
  CustomMelodyConfig,
  F_MAJOR_NOTES,
  MelodyTimbre,
  PlayCountOption,
  SceneId,
  SceneSoundSource,
  StoredAudioTrack,
} from '../types/audio';
import { audioEngine } from '../utils/audioEngine';
import {
  createPresetGrid,
  deleteStoredTrack,
  saveStoredTrack,
} from '../utils/audioStorage';

interface AudioStudioModalProps {
  open: boolean;
  onClose: () => void;
  settings: AudioSettings;
  onUpdateSettings: (next: AudioSettings) => void;
  melody: CustomMelodyConfig;
  onUpdateMelody: (next: CustomMelodyConfig) => void;
  tracks: StoredAudioTrack[];
  onTracksChanged: () => Promise<void>;
  currentScene: SceneId;
}

type StudioTab = 'scenes' | 'composer' | 'library';

const SCENE_META: { id: SceneId; label: string }[] = [
  { id: 'cake', label: 'หน้าเค้กวันเกิด' },
  { id: 'envelope', label: 'หน้าซองจดหมาย' },
  { id: 'letter', label: 'หน้าจดหมายอวยพร' },
];

const PLAY_COUNTS: { value: PlayCountOption; label: string }[] = [
  { value: 1, label: '1 ครั้ง' },
  { value: 2, label: '2 ครั้ง' },
  { value: 3, label: '3 ครั้ง' },
  { value: 5, label: '5 ครั้ง' },
  { value: 'loop', label: 'วนซ้ำ ∞' },
];

const BLOWOUT_COUNTS: { value: BlowoutPlayCount; label: string }[] = [
  { value: 1, label: '1 ครั้ง' },
  { value: 2, label: '2 ครั้ง' },
  { value: 3, label: '3 ครั้ง' },
];

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getBlobDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      URL.revokeObjectURL(url);
      resolve(dur);
    });
    audio.addEventListener('error', () => {
      URL.revokeObjectURL(url);
      resolve(0);
    });
  });
}

export const AudioStudioModal: React.FC<AudioStudioModalProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  melody,
  onUpdateMelody,
  tracks,
  onTracksChanged,
  currentScene,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('scenes');
  const [copiedScene, setCopiedScene] = useState<SceneId | null>(null);

  // Composer preview state
  const [composerPlaying, setComposerPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  // Library upload & recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const stopComposerPreview = () => {
    if (composerPlaying) {
      audioEngine.stopSceneAudio();
      setComposerPlaying(false);
      setActiveStep(null);
    }
  };

  const stopTrackPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewTrackId(null);
  };

  const stopRecording = () => {
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  useEffect(() => {
    if (!open) {
      stopComposerPreview();
      stopTrackPreview();
      if (isRecording) stopRecording();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      stopTrackPreview();
      if (recTimerRef.current !== null) window.clearInterval(recTimerRef.current);
      if (recStreamRef.current) {
        recStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleSceneChange = (
    sceneId: SceneId,
    patch: Partial<AudioSettings['scenes'][SceneId]>
  ) => {
    const current = settings.scenes[sceneId];
    let nextTrackId = patch.trackId !== undefined ? patch.trackId : current.trackId;
    if (patch.source === 'library' && !nextTrackId && tracks.length > 0) {
      nextTrackId = tracks[0].id;
    }
    const nextSettings: AudioSettings = {
      ...settings,
      scenes: {
        ...settings.scenes,
        [sceneId]: {
          ...current,
          ...patch,
          trackId: nextTrackId,
        },
      },
    };
    onUpdateSettings(nextSettings);
  };

  const handleApplyToAllScenes = (sourceSceneId: SceneId) => {
    const template = { ...settings.scenes[sourceSceneId] };
    onUpdateSettings({
      ...settings,
      scenes: {
        cake: { ...template },
        envelope: { ...template },
        letter: { ...template },
      },
    });
    setCopiedScene(sourceSceneId);
    window.setTimeout(() => setCopiedScene(null), 1500);
  };

  const handleToggleCell = (rowIdx: number, colIdx: number) => {
    audioEngine.unlock();
    const nextGrid = melody.grid.map((row, r) =>
      r === rowIdx ? row.map((cell, c) => (c === colIdx ? !cell : cell)) : row
    );
    const turnedOn = nextGrid[rowIdx][colIdx];
    if (turnedOn) {
      audioEngine.playTone(F_MAJOR_NOTES[rowIdx].freq, melody.timbre, 0.45, 0.22);
    }
    const nextMelody = { ...melody, grid: nextGrid };
    onUpdateMelody(nextMelody);
    if (composerPlaying) {
      audioEngine.startComposerPreview(nextMelody, setActiveStep);
    }
  };

  const handleToggleComposerPlay = () => {
    audioEngine.unlock();
    if (composerPlaying) {
      stopComposerPreview();
    } else {
      setComposerPlaying(true);
      audioEngine.startComposerPreview(melody, setActiveStep);
    }
  };

  const handleApplyPreset = (
    preset: 'sanrio_lullaby' | 'twinkle_star' | 'happy_birthday' | 'clear'
  ) => {
    const nextMelody: CustomMelodyConfig = {
      ...melody,
      grid: createPresetGrid(preset),
    };
    onUpdateMelody(nextMelody);
    if (composerPlaying) {
      if (preset === 'clear') {
        stopComposerPreview();
      } else {
        audioEngine.startComposerPreview(nextMelody, setActiveStep);
      }
    }
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    for (const file of files) {
      const durationSec = await getBlobDuration(file);
      const track: StoredAudioTrack = {
        id: `trk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name.replace(/\.[^/.]+$/, ''),
        createdAt: Date.now(),
        mimeType: file.type || 'audio/mpeg',
        durationSec,
        kind: 'upload',
        blob: file,
      };
      await saveStoredTrack(track);
    }
    e.target.value = '';
    await onTracksChanged();
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setRecordError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordError('เบราว์เซอร์นี้ไม่รองรับการอัดเสียงผ่านไมโครโฟน');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      const startAt = Date.now();
      setRecordSeconds(0);
      setIsRecording(true);

      recTimerRef.current = window.setInterval(() => {
        setRecordSeconds(Math.floor((Date.now() - startAt) / 1000));
      }, 300);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        if (recStreamRef.current) {
          recStreamRef.current.getTracks().forEach((t) => t.stop());
          recStreamRef.current = null;
        }
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          const measured = await getBlobDuration(blob);
          const fallbackSec = Math.max(1, Math.round((Date.now() - startAt) / 1000));
          const countIdx = tracks.filter((t) => t.kind === 'recording').length + 1;
          await saveStoredTrack({
            id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: `เสียงอัดพิเศษ #${countIdx}`,
            createdAt: Date.now(),
            mimeType: blob.type,
            durationSec: measured > 0 ? measured : fallbackSec,
            kind: 'recording',
            blob,
          });
          await onTracksChanged();
        }
      };

      recorder.start();
    } catch {
      setRecordError('ไม่สามารถเข้าถึงไมโครโฟนเพื่ออัดเสียงได้ กรุณาอนุญาตสิทธิ์ไมค์ก่อนนะ');
      setIsRecording(false);
    }
  };

  const handlePreviewTrack = (track: StoredAudioTrack) => {
    if (previewTrackId === track.id) {
      stopTrackPreview();
      return;
    }
    stopTrackPreview();
    stopComposerPreview();
    audioEngine.stopSceneAudio();

    const url = URL.createObjectURL(track.blob);
    previewUrlRef.current = url;
    const audio = new Audio(url);
    previewAudioRef.current = audio;
    setPreviewTrackId(track.id);
    audio.onended = () => {
      stopTrackPreview();
    };
    void audio.play().catch(() => {
      stopTrackPreview();
    });
  };

  const handleDeleteTrack = async (id: string) => {
    if (previewTrackId === id) {
      stopTrackPreview();
    }
    await deleteStoredTrack(id);

    // Clean references in settings
    const nextScenes = { ...settings.scenes };
    (Object.keys(nextScenes) as SceneId[]).forEach((k) => {
      if (nextScenes[k].trackId === id) {
        nextScenes[k] = { ...nextScenes[k], trackId: null };
      }
    });
    const nextBlowout =
      settings.blowout.trackId === id
        ? { ...settings.blowout, trackId: null }
        : settings.blowout;

    onUpdateSettings({
      ...settings,
      scenes: nextScenes,
      blowout: nextBlowout,
    });
    await onTracksChanged();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="ตั้งค่าเสียงและสตูดิโอเพลง"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#3B2130]/40 backdrop-blur-sm"
          />

          {/* Bottom Sheet (mobile) / Centered Modal (desktop) */}
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-2xl max-h-[88vh] bg-[#FFFDF9] rounded-t-3xl sm:rounded-3xl border border-[#F3C5DC] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden w-10 h-1.5 bg-[#EBB9D1] rounded-full mx-auto mt-2.5" />

            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#F6D7E6]">
              <div>
                <h3 className="font-mali text-lg sm:text-xl font-bold text-[#C84B82]">
                  สตูดิโอเสียงของขวัญ 🎀
                </h3>
                <p className="text-xs text-[#5A3B4D]/75">
                  ปรับเพลงแต่ละฉาก แต่งทำนองเอง หรือใส่เสียงพิเศษให้ซาเนีย
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างตั้งค่าเสียง"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#5A3B4D] hover:bg-[#FFEAF3] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Tabs Navigation */}
            <div className="px-5 pt-3 pb-2 bg-[#FFF8FB] border-b border-[#F6D7E6]">
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#FFEAF3] rounded-2xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('scenes')}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === 'scenes'
                      ? 'bg-white text-[#C84B82] shadow-sm'
                      : 'text-[#5A3B4D]/80 hover:text-[#C84B82]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5 shrink-0" />
                  <span>เลือกตอน & ครั้ง</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('composer')}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === 'composer'
                      ? 'bg-white text-[#C84B82] shadow-sm'
                      : 'text-[#5A3B4D]/80 hover:text-[#C84B82]'
                  }`}
                >
                  <Music className="w-3.5 h-3.5 shrink-0" />
                  <span>แต่งทำนองเอง</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === 'library'
                      ? 'bg-white text-[#C84B82] shadow-sm'
                      : 'text-[#5A3B4D]/80 hover:text-[#C84B82]'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>ใส่เสียง</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* TAB 1: SCENES & PLAY COUNTS */}
              {activeTab === 'scenes' && (
                <div className="space-y-4">
                  {SCENE_META.map((scene) => {
                    const cfg = settings.scenes[scene.id];
                    const isCurrent = currentScene === scene.id;
                    return (
                      <div
                        key={scene.id}
                        className={`rounded-2xl p-4 border transition-colors ${
                          isCurrent
                            ? 'bg-[#FFF5FA] border-[#F0A8CA]'
                            : 'bg-white border-[#F3D8E6]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mali font-bold text-base text-[#5A3B4D]">
                              {scene.label}
                            </span>
                            {isCurrent && (
                              <span className="text-xs font-medium text-[#C84B82]">
                                · กำลังเปิดอยู่
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.unlock();
                                void audioEngine.playScene(cfg, melody);
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFEAF3] hover:bg-[#FFD8EA] text-[#C84B82] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>ลองฟัง</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApplyToAllScenes(scene.id)}
                              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#F6EEFF] hover:bg-[#EADBFB] text-[#6B4A8B] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              {copiedScene === scene.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>ใช้กับทุกหน้าแล้ว</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>ใช้การตั้งค่านี้กับทุกหน้า</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Sound Source Selector */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                          {(
                            [
                              { id: 'musicbox', label: 'กล่องดนตรีวันเกิด' },
                              { id: 'custom_melody', label: 'ทำนองที่แต่งเอง' },
                              { id: 'library', label: 'เสียงจากคลัง' },
                              { id: 'silent', label: 'ปิดเสียงเงียบ' },
                            ] as { id: SceneSoundSource; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSceneChange(scene.id, { source: opt.id })}
                              className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                cfg.source === opt.id
                                  ? 'bg-[#C84B82] text-white border-[#C84B82] shadow-sm'
                                  : 'bg-white text-[#5A3B4D] border-[#ECCAD9] hover:border-[#D98CB2]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        {/* Track dropdown if library chosen */}
                        {cfg.source === 'library' && (
                          <div className="mb-3">
                            {tracks.length > 0 ? (
                              <select
                                value={cfg.trackId ?? ''}
                                onChange={(e) =>
                                  handleSceneChange(scene.id, { trackId: e.target.value || null })
                                }
                                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E5B8CE] text-sm text-[#5A3B4D] focus:outline-none focus:ring-2 focus:ring-[#FF9EC6]"
                              >
                                <option value="">-- เลือกไฟล์เสียงจากคลัง --</option>
                                {tracks.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.name} ({formatSeconds(t.durationSec)})
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setActiveTab('library')}
                                className="text-xs font-semibold text-[#C84B82] underline cursor-pointer"
                              >
                                ยังไม่มีเสียงในคลัง กดเพื่อไปเพิ่มเสียงหรืออัดเสียงเลย
                              </button>
                            )}
                          </div>
                        )}

                        {/* Play Count Selector */}
                        {cfg.source !== 'silent' && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-medium text-[#5A3B4D]/75 mr-1">
                              จำนวนครั้ง:
                            </span>
                            {PLAY_COUNTS.map((cnt) => (
                              <button
                                key={String(cnt.value)}
                                type="button"
                                onClick={() =>
                                  handleSceneChange(scene.id, { playCount: cnt.value })
                                }
                                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                  cfg.playCount === cnt.value
                                    ? 'bg-[#5A3B4D] text-white'
                                    : 'bg-[#FFF0F6] text-[#5A3B4D] hover:bg-[#FFE0EE]'
                                }`}
                              >
                                {cnt.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Candle Blowout Celebration Sound Settings */}
                  <div className="rounded-2xl p-4 bg-[#FFFBF2] border border-[#F2DCB1]">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mali font-bold text-base text-[#5A3B4D]">
                        เสียงตอนเป่าเทียนดับ ✨
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.unlock();
                          void audioEngine.playBlowoutEffect(settings.blowout);
                        }}
                        className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFF0D4] hover:bg-[#FFE3B3] text-[#8E5D16] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>ลองฟัง</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-3">
                      {(
                        [
                          { id: 'chime', label: 'กระดิ่งฉลอง' },
                          { id: 'library', label: 'เสียงจากคลัง' },
                          { id: 'silent', label: 'เงียบ' },
                        ] as { id: BlowoutSoundSource; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            let nextTrack = settings.blowout.trackId;
                            if (opt.id === 'library' && !nextTrack && tracks.length > 0) {
                              nextTrack = tracks[0].id;
                            }
                            onUpdateSettings({
                              ...settings,
                              blowout: {
                                ...settings.blowout,
                                source: opt.id,
                                trackId: nextTrack,
                              },
                            });
                          }}
                          className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            settings.blowout.source === opt.id
                              ? 'bg-[#C84B82] text-white border-[#C84B82]'
                              : 'bg-white text-[#5A3B4D] border-[#EBD5A8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {settings.blowout.source === 'library' && (
                      <div className="mb-3">
                        {tracks.length > 0 ? (
                          <select
                            value={settings.blowout.trackId ?? ''}
                            onChange={(e) =>
                              onUpdateSettings({
                                ...settings,
                                blowout: {
                                  ...settings.blowout,
                                  trackId: e.target.value || null,
                                },
                              })
                            }
                            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#EBD5A8] text-sm text-[#5A3B4D]"
                          >
                            <option value="">-- เลือกไฟล์เสียงจากคลัง --</option>
                            {tracks.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({formatSeconds(t.durationSec)})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveTab('library')}
                            className="text-xs font-semibold text-[#C84B82] underline cursor-pointer"
                          >
                            ยังไม่มีเสียงในคลัง กดเพื่อเพิ่มเสียงเลย
                          </button>
                        )}
                      </div>
                    )}

                    {settings.blowout.source !== 'silent' && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-medium text-[#5A3B4D]/75 mr-1">
                          จำนวนครั้ง:
                        </span>
                        {BLOWOUT_COUNTS.map((cnt) => (
                          <button
                            key={cnt.value}
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                ...settings,
                                blowout: { ...settings.blowout, playCount: cnt.value },
                              })
                            }
                            className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                              settings.blowout.playCount === cnt.value
                                ? 'bg-[#5A3B4D] text-white'
                                : 'bg-[#FFF1D6] text-[#5A3B4D]'
                            }`}
                          >
                            {cnt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: 16-STEP F MAJOR MELODY COMPOSER */}
              {activeTab === 'composer' && (
                <div className="space-y-4">
                  {/* Top Controls: Presets & Playback */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'sanrio_lullaby', label: 'Sanrio Lullaby' },
                          { id: 'twinkle_star', label: 'Twinkle Star' },
                          { id: 'happy_birthday', label: 'Happy Birthday' },
                          { id: 'clear', label: 'ล้างโน้ต' },
                        ] as const
                      ).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleApplyPreset(preset.id)}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFEAF3] hover:bg-[#FFD6E8] text-[#5A3B4D] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleComposerPlay}
                      className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                        composerPlaying
                          ? 'bg-[#5A3B4D] text-white'
                          : 'bg-[#C84B82] text-white shadow-sm'
                      }`}
                    >
                      {composerPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>หยุดลองฟัง</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>เล่นทำนอง</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Timbre & BPM */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FFF6FA] p-3.5 rounded-2xl border border-[#F3D5E4]">
                    <div>
                      <p className="text-xs font-semibold text-[#5A3B4D] mb-1.5">
                        โทนเสียงเครื่องดนตรี
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'musicbox', label: 'กล่องดนตรี' },
                            { id: 'piano', label: 'เปียโนนุ่มๆ' },
                            { id: 'bell', label: 'กระดิ่งดาว' },
                          ] as { id: MelodyTimbre; label: string }[]
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              const next = { ...melody, timbre: t.id };
                              onUpdateMelody(next);
                              if (composerPlaying) {
                                audioEngine.startComposerPreview(next, setActiveStep);
                              }
                            }}
                            className={`min-h-[36px] px-2 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                              melody.timbre === t.id
                                ? 'bg-[#C84B82] text-white'
                                : 'bg-white text-[#5A3B4D] border border-[#ECCAD9]'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#5A3B4D] mb-1.5">
                        <span>ความเร็ว (BPM)</span>
                        <span className="tabular-nums text-[#C84B82]">{melody.bpm} BPM</span>
                      </div>
                      <input
                        type="range"
                        min={80}
                        max={170}
                        value={melody.bpm}
                        onChange={(e) => {
                          const bpm = Number(e.target.value);
                          const next = { ...melody, bpm };
                          onUpdateMelody(next);
                          if (composerPlaying) {
                            audioEngine.startComposerPreview(next, setActiveStep);
                          }
                        }}
                        className="w-full accent-[#C84B82] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* 11x16 F Major Grid */}
                  <div className="overflow-x-auto pb-1">
                    <div className="min-w-[500px] bg-white rounded-2xl border border-[#F2D1E1] p-2.5">
                      {/* Step Numbers */}
                      <div className="grid grid-cols-[44px_repeat(16,minmax(0,1fr))] gap-1 mb-1.5">
                        <div className="text-[10px] font-semibold text-[#5A3B4D]/60 flex items-center justify-center">
                          F Maj
                        </div>
                        {Array.from({ length: 16 }).map((_, s) => (
                          <div
                            key={s}
                            className={`text-[10px] tabular-nums text-center font-semibold rounded py-0.5 ${
                              activeStep === s
                                ? 'bg-[#C84B82] text-white'
                                : s % 4 === 0
                                  ? 'text-[#C84B82]'
                                  : 'text-[#5A3B4D]/55'
                            }`}
                          >
                            {s + 1}
                          </div>
                        ))}
                      </div>

                      {/* Note Rows */}
                      <div className="space-y-1">
                        {F_MAJOR_NOTES.map((note, rIdx) => (
                          <div
                            key={note.id}
                            className="grid grid-cols-[44px_repeat(16,minmax(0,1fr))] gap-1 items-center"
                          >
                            <div className="text-[11px] font-semibold text-[#5A3B4D] text-right pr-1.5 tabular-nums">
                              {note.label}
                            </div>
                            {Array.from({ length: 16 }).map((_, cIdx) => {
                              const active = melody.grid[rIdx]?.[cIdx] ?? false;
                              const isBeatHead = cIdx % 4 === 0;
                              const isCurrentCol = activeStep === cIdx;
                              return (
                                <button
                                  key={cIdx}
                                  type="button"
                                  onClick={() => handleToggleCell(rIdx, cIdx)}
                                  aria-label={`${note.label} จังหวะ ${cIdx + 1}`}
                                  className={`h-6 rounded-md transition-all cursor-pointer ${
                                    active
                                      ? isCurrentCol
                                        ? 'bg-[#E54D8D] scale-105 shadow-sm'
                                        : 'bg-[#FF85B8] hover:bg-[#F369A4]'
                                      : isCurrentCol
                                        ? 'bg-[#FFE1EE]'
                                        : isBeatHead
                                          ? 'bg-[#FFF1F7] hover:bg-[#FFE3EF]'
                                          : 'bg-[#FAF5F8] hover:bg-[#FFE9F2]'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: UPLOAD & LIVE RECORDING LIBRARY */}
              {activeTab === 'library' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Upload Audio Files */}
                    <label className="min-h-[56px] px-4 py-3 rounded-2xl bg-[#FFF4FA] hover:bg-[#FFE9F4] border-2 border-dashed border-[#EEA8C9] flex items-center justify-center gap-2.5 text-sm font-semibold text-[#C84B82] cursor-pointer transition-colors">
                      <Upload className="w-5 h-5 shrink-0" />
                      <span>อัปโหลดไฟล์เสียง (MP3, WAV, M4A, OGG)</span>
                      <input
                        type="file"
                        multiple
                        accept=".mp3,.wav,.m4a,.ogg,audio/*"
                        onChange={handleUploadFiles}
                        className="hidden"
                      />
                    </label>

                    {/* Live Microphone Recording */}
                    <button
                      type="button"
                      onClick={handleToggleRecording}
                      className={`min-h-[56px] px-4 py-3 rounded-2xl border flex items-center justify-center gap-2.5 text-sm font-semibold transition-all cursor-pointer ${
                        isRecording
                          ? 'bg-[#C84B82] text-white border-[#C84B82] shadow-md'
                          : 'bg-[#F6EEFF] hover:bg-[#EDE0FF] text-[#6B4A8B] border-[#D9C0FB]'
                      }`}
                    >
                      {isRecording ? (
                        <>
                          <Square className="w-4 h-4 fill-current shrink-0" />
                          <span className="tabular-nums">
                            หยุดอัดเสียง ({formatSeconds(recordSeconds)})
                          </span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-5 h-5 shrink-0" />
                          <span>อัดเสียงพูด / ร้องเพลงสด</span>
                        </>
                      )}
                    </button>
                  </div>

                  {recordError && (
                    <p className="text-xs sm:text-sm text-[#B83B6F] bg-[#FFF0F6] px-4 py-2.5 rounded-xl border border-[#F5C5DC]">
                      {recordError}
                    </p>
                  )}

                  {/* Saved Tracks List */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-[#5A3B4D]">
                      คลังเสียงที่บันทึกไว้ ({tracks.length})
                    </h4>

                    {tracks.length === 0 ? (
                      <div className="rounded-2xl p-6 text-center bg-[#FFF8FB] border border-[#F5D6E5] text-sm text-[#5A3B4D]/75">
                        ยังไม่มีไฟล์เสียงในคลัง ลองอัปโหลดเพลงโปรดหรืออัดเสียงอวยพรไว้เลือกเปิดในแท็บ "เลือกตอน & ครั้ง" ได้เลยนะ
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F6DCE8] rounded-2xl border border-[#F2CFE0] bg-white overflow-hidden">
                        {tracks.map((track) => {
                          const playingThis = previewTrackId === track.id;
                          return (
                            <div
                              key={track.id}
                              className="flex items-center justify-between gap-3 px-4 py-3"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-sm text-[#5A3B4D] truncate">
                                  {track.name}
                                </p>
                                <p className="text-xs text-[#5A3B4D]/65 tabular-nums">
                                  {track.kind === 'recording' ? 'เสียงอัดสด' : 'ไฟล์อัปโหลด'} ·{' '}
                                  {formatSeconds(track.durationSec)}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handlePreviewTrack(track)}
                                  aria-label={playingThis ? 'หยุดพรีวิว' : 'ฟังพรีวิว'}
                                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#FFEAF3] hover:bg-[#FFD6E8] text-[#C84B82] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  {playingThis ? (
                                    <Pause className="w-4 h-4" />
                                  ) : (
                                    <Play className="w-4 h-4" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTrack(track.id)}
                                  aria-label={`ลบ ${track.name}`}
                                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#FFF3F3] hover:bg-[#FFE0E0] text-[#B8405E] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
