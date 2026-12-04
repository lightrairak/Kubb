import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Pause, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CakeStage } from './components/CakeStage';
import { EnvelopeStage } from './components/EnvelopeStage';
import { LetterStage } from './components/LetterStage';
import { AudioStudioModal } from './components/AudioStudioModal';
import {
  AudioSettings,
  CustomMelodyConfig,
  SceneId,
  StoredAudioTrack,
} from './types/audio';
import {
  getAllStoredTracks,
  loadAudioSettings,
  loadCustomMelody,
  saveAudioSettings,
  saveCustomMelody,
} from './utils/audioStorage';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const [scene, setScene] = useState<SceneId>('cake');
  const [celebrating, setCelebrating] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const [settings, setSettings] = useState<AudioSettings>(() => loadAudioSettings());
  const [melody, setMelody] = useState<CustomMelodyConfig>(() => loadCustomMelody());
  const [tracks, setTracks] = useState<StoredAudioTrack[]>([]);
  const [audioStatus, setAudioStatus] = useState(() => audioEngine.getStatus());

  const hasInteractedRef = useRef(false);

  const refreshTracks = useCallback(async () => {
    try {
      const list = await getAllStoredTracks();
      setTracks(list);
    } catch {
      setTracks([]);
    }
  }, []);

  useEffect(() => {
    void refreshTracks();
    const unsub = audioEngine.subscribe(() => {
      setAudioStatus(audioEngine.getStatus());
    });
    return unsub;
  }, [refreshTracks]);

  useEffect(() => {
    audioEngine.setMuted(settings.muted);
  }, [settings.muted]);

  // Play scene audio when scene changes after user interaction (or when unlocked)
  useEffect(() => {
    if (!hasInteractedRef.current) return;
    if (studioOpen) return;
    void audioEngine.playScene(settings.scenes[scene], melody);
  }, [scene]);

  const handleUserInteract = useCallback(() => {
    audioEngine.unlock();
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      if (!studioOpen) {
        void audioEngine.playScene(settings.scenes[scene], melody);
      }
    }
  }, [settings, scene, melody, studioOpen]);

  const handleUpdateSettings = (next: AudioSettings) => {
    setSettings(next);
    saveAudioSettings(next);
    if (hasInteractedRef.current && !studioOpen) {
      void audioEngine.playScene(next.scenes[scene], melody);
    }
  };

  const handleUpdateMelody = (next: CustomMelodyConfig) => {
    setMelody(next);
    saveCustomMelody(next);
  };

  const handleTogglePlayPause = () => {
    audioEngine.unlock();
    hasInteractedRef.current = true;
    if (!audioStatus.isPlaying && !audioStatus.isPaused) {
      void audioEngine.playScene(settings.scenes[scene], melody);
    } else {
      audioEngine.togglePause();
    }
  };

  const handleReplayMusic = () => {
    audioEngine.unlock();
    hasInteractedRef.current = true;
    void audioEngine.playScene(settings.scenes[scene], melody);
  };

  const handleToggleMute = () => {
    audioEngine.unlock();
    const nextMuted = !settings.muted;
    const next = { ...settings, muted: nextMuted };
    setSettings(next);
    saveAudioSettings(next);
    audioEngine.setMuted(nextMuted);
  };

  const handleBlownOut = () => {
    setCelebrating(true);
    void audioEngine.playBlowoutEffect(settings.blowout);
  };

  const handleOpenGift = () => {
    setScene('envelope');
  };

  const handleEnvelopeOpened = () => {
    setScene('letter');
  };

  const handleBackToCake = () => {
    setCelebrating(false);
    setScene('cake');
  };

  const handleBackToEnvelope = () => {
    setScene('envelope');
  };

  return (
    <div className="min-h-screen relative flex flex-col text-[#5A3B4D]">
      <AmbientBackdrop celebrating={celebrating} />

      {/* Sticky Header (max height 56px) */}
      <header className="sticky top-0 z-30 h-14 max-h-[56px] w-full bg-white/75 backdrop-blur-md border-b border-[#F4C4DC]/80 px-3 sm:px-6 flex items-center justify-between gap-2">
        <span className="font-mali text-base sm:text-lg font-bold text-[#C84B82] whitespace-nowrap shrink-0">
          Sanea&apos;s 16th 🎀
        </span>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              setStudioOpen(true);
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFEAF3] hover:bg-[#FFD8EA] text-[#C84B82] text-xs sm:text-sm font-semibold border border-[#F5C0D8] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>ตั้งค่าเสียง</span>
          </button>

          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label={audioStatus.isPlaying ? 'หยุดเพลงชั่วคราว' : 'เล่นเพลง'}
            title={audioStatus.isPlaying ? 'หยุดเพลงชั่วคราว' : 'เล่นเพลง'}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-[#5A3B4D] border border-[#F0C8DA] flex items-center justify-center transition-colors cursor-pointer"
          >
            {audioStatus.isPlaying ? (
              <Pause className="w-4 h-4 text-[#C84B82]" />
            ) : (
              <Play className="w-4 h-4 text-[#C84B82]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={settings.muted ? 'เปิดเสียง' : 'ปิดเสียง'}
            title={settings.muted ? 'เปิดเสียง' : 'ปิดเสียง'}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-[#5A3B4D] border border-[#F0C8DA] flex items-center justify-center transition-colors cursor-pointer"
          >
            {settings.muted ? (
              <VolumeX className="w-4 h-4 text-[#B8405E]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#5A3B4D]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleReplayMusic}
            aria-label="เล่นเพลงซ้ำตั้งแต่ต้น"
            title="เล่นเพลงซ้ำ"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-[#5A3B4D] border border-[#F0C8DA] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main className="relative z-10 flex-1 flex flex-col justify-center py-2 sm:py-4">
        <AnimatePresence mode="wait">
          {scene === 'cake' && (
            <CakeStage
              key="cake-stage"
              onBlownOut={handleBlownOut}
              onOpenGift={handleOpenGift}
              onUserInteract={handleUserInteract}
            />
          )}
          {scene === 'envelope' && (
            <EnvelopeStage
              key="envelope-stage"
              onOpened={handleEnvelopeOpened}
              onUserInteract={handleUserInteract}
            />
          )}
          {scene === 'letter' && (
            <LetterStage
              key="letter-stage"
              onBackToCake={handleBackToCake}
              onBackToEnvelope={handleBackToEnvelope}
              onUserInteract={handleUserInteract}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Audio Studio Modal / Bottom Sheet */}
      <AudioStudioModal
        open={studioOpen}
        onClose={() => {
          setStudioOpen(false);
          if (hasInteractedRef.current) {
            void audioEngine.playScene(settings.scenes[scene], melody);
          }
        }}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        melody={melody}
        onUpdateMelody={handleUpdateMelody}
        tracks={tracks}
        onTracksChanged={refreshTracks}
        currentScene={scene}
      />
    </div>
  );
}
