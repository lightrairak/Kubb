import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Sparkles, Wind, Gift } from 'lucide-react';
import {
  CinnamorollSvg,
  HelloKittySvg,
  KuromiSvg,
  MyMelodySvg,
  PastelBowSvg,
  PompompurinSvg,
} from './SanrioCharacters';

interface CakeStageProps {
  onBlownOut: () => void;
  onOpenGift: () => void;
  onUserInteract: () => void;
}

interface CandlePos {
  id: number;
  x: number;
  y: number;
  color: string;
  stripe: string;
}

// 6 candles on top tier + 10 candles across front of bottom tier = 16 candles
const TOP_CANDLES: CandlePos[] = [
  { id: 1, x: 108, y: 74, color: '#FFB8D9', stripe: '#FFF2F8' },
  { id: 2, x: 129, y: 69, color: '#C6B3FF', stripe: '#F4EEFF' },
  { id: 3, x: 150, y: 67, color: '#A5DCFF', stripe: '#EEF8FF' },
  { id: 4, x: 170, y: 67, color: '#FFE599', stripe: '#FFF9E6' },
  { id: 5, x: 191, y: 69, color: '#FFB8D9', stripe: '#FFF2F8' },
  { id: 6, x: 212, y: 74, color: '#C6B3FF', stripe: '#F4EEFF' },
];

const BOTTOM_CANDLES: CandlePos[] = [
  { id: 7, x: 64, y: 146, color: '#FFE599', stripe: '#FFF9E6' },
  { id: 8, x: 85, y: 150, color: '#FFB8D9', stripe: '#FFF2F8' },
  { id: 9, x: 106, y: 153, color: '#A5DCFF', stripe: '#EEF8FF' },
  { id: 10, x: 127, y: 155, color: '#C6B3FF', stripe: '#F4EEFF' },
  { id: 11, x: 148, y: 156, color: '#FFB8D9', stripe: '#FFF2F8' },
  { id: 12, x: 172, y: 156, color: '#FFE599', stripe: '#FFF9E6' },
  { id: 13, x: 193, y: 155, color: '#A5DCFF', stripe: '#EEF8FF' },
  { id: 14, x: 214, y: 153, color: '#C6B3FF', stripe: '#F4EEFF' },
  { id: 15, x: 235, y: 150, color: '#FFB8D9', stripe: '#FFF2F8' },
  { id: 16, x: 256, y: 146, color: '#FFE599', stripe: '#FFF9E6' },
];

const ALL_CANDLES = [...TOP_CANDLES, ...BOTTOM_CANDLES];

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const dist = 95 + (i % 4) * 36;
  return {
    id: i,
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist - 28,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
    kind: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'star' : 'dot',
    color: ['#FF8CC3', '#FFE066', '#C9A8FF', '#8CD3FF', '#FFA6CF'][i % 5],
    delay: (i % 5) * 0.04,
  };
});

export const CakeStage: React.FC<CakeStageProps> = ({
  onBlownOut,
  onOpenGift,
  onUserInteract,
}) => {
  const [blownOut, setBlownOut] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [windLevel, setWindLevel] = useState(0); // 0 to 100
  const [blowCharge, setBlowCharge] = useState(0); // 0 to 100 cumulative blow

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const blownOutRef = useRef(false);

  const stopMic = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
    setWindLevel(0);
  };

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, []);

  const triggerBlowOut = () => {
    if (blownOutRef.current) return;
    blownOutRef.current = true;
    onUserInteract();
    setBlownOut(true);
    setWindLevel(100);
    stopMic();
    onBlownOut();
  };

  const handleToggleMic = async () => {
    onUserInteract();
    if (blownOut) return;
    if (micActive) {
      stopMic();
      return;
    }

    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('เบราว์เซอร์นี้ไม่รองรับไมโครโฟน แตะที่เค้กหรือปุ่มเป่าเทียนได้เลยนะ');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      // Bandpass ~90-750Hz to focus on low-frequency breath wind and ignore music melody
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 750;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 90;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.65;

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const binHz = ctx.sampleRate / analyser.fftSize;
      const minBin = Math.max(1, Math.floor(90 / binHz));
      const maxBin = Math.min(dataArray.length - 1, Math.ceil(750 / binHz));

      setMicActive(true);
      let charge = 0;

      const loop = () => {
        if (blownOutRef.current) return;
        analyser.getByteFrequencyData(dataArray);

        let sum = 0;
        let count = 0;
        for (let i = minBin; i <= maxBin; i++) {
          sum += dataArray[i];
          count += 1;
        }
        const avg = count > 0 ? sum / count : 0;

        // Normalize low-frequency wind strength (0-100%)
        const normalized = Math.min(100, Math.max(0, Math.round(((avg - 22) / 95) * 100)));
        setWindLevel(normalized);

        if (normalized >= 42) {
          charge = Math.min(100, charge + (normalized - 32) * 0.14);
        } else {
          charge = Math.max(0, charge - 1.2);
        }
        setBlowCharge(Math.round(charge));

        if (charge >= 100 || normalized >= 92) {
          triggerBlowOut();
          return;
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch {
      setMicError('ไม่สามารถเปิดไมโครโฟนได้ แตะที่เค้กหรือกดปุ่ม "แตะเพื่อเป่าเทียน" ได้เลยนะ 🎀');
      stopMic();
    }
  };

  // Dynamic flame lean and scale from wind level
  const flameSkew = windLevel > 5 ? -(windLevel * 0.38) : 0;
  const flameScaleY = windLevel > 5 ? Math.max(0.42, 1 - windLevel * 0.0055) : 1;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 w-full max-w-4xl mx-auto px-4 pt-3 pb-10 flex flex-col items-center text-center"
    >
      {/* Top Greeting */}
      <div className="space-y-1.5 mb-2">
        <h1
          className="font-mali text-3xl sm:text-4xl md:text-[42px] font-bold tracking-tight text-[#C84B82] drop-shadow-sm"
          style={{ textWrap: 'balance' }}
        >
          Happy Birthday Sanea! 🎂
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5A3B4D]/90">
          วันนี้เป็นวันพิเศษของเธอนะ
        </p>
      </div>

      {/* Sanrio Companions + Interactive 2-Tier Cake */}
      <div className="relative w-full max-w-xl flex flex-col items-center justify-center my-1">
        {/* Decorative floating companions on desktop / top corners */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden sm:block absolute -left-8 top-10 z-10 pointer-events-none"
        >
          <HelloKittySvg className="w-24 h-24 drop-shadow-sm" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className="hidden sm:block absolute -right-8 top-8 z-10 pointer-events-none"
        >
          <MyMelodySvg className="w-24 h-24 drop-shadow-sm" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="hidden md:block absolute -left-12 bottom-6 z-10 pointer-events-none"
        >
          <CinnamorollSvg className="w-28 h-22 drop-shadow-sm" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="hidden md:block absolute -right-10 bottom-6 z-10 pointer-events-none"
        >
          <PompompurinSvg className="w-22 h-22 drop-shadow-sm" />
        </motion.div>

        {/* Mobile compact companion row above cake */}
        <div className="flex sm:hidden items-center justify-center gap-2 -mb-2 z-10 pointer-events-none">
          <HelloKittySvg className="w-13 h-13" />
          <CinnamorollSvg className="w-16 h-13" />
          <MyMelodySvg className="w-13 h-13" />
          <PompompurinSvg className="w-13 h-13" />
          <KuromiSvg className="w-13 h-13" />
        </div>

        {/* Interactive Cake Container */}
        <button
          type="button"
          onClick={triggerBlowOut}
          aria-label={blownOut ? 'เค้กวันเกิดซาเนีย' : 'แตะที่เค้กเพื่อเป่าเทียน'}
          className="relative group focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8CC3]/50 rounded-3xl p-2 cursor-pointer transition-transform active:scale-[0.985]"
        >
          {/* Blowout Confetti Burst */}
          <AnimatePresence>
            {blownOut && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                {CONFETTI_PIECES.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                    animate={{
                      x: c.tx,
                      y: c.ty,
                      scale: [0, 1.25, 0.9],
                      opacity: [1, 1, 0],
                      rotate: c.rotate,
                    }}
                    transition={{ duration: 1.5, delay: c.delay, ease: 'easeOut' }}
                    className="absolute"
                  >
                    {c.kind === 'heart' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={c.color}>
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                    ) : c.kind === 'star' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={c.color}>
                        <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" />
                      </svg>
                    ) : (
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* 2-Tier Sanrio Cake Vector SVG with 16 Candles */}
          <svg
            viewBox="0 0 320 295"
            className="w-[290px] sm:w-[340px] md:w-[365px] h-auto drop-shadow-[0_14px_24px_rgba(200,75,130,0.18)]"
          >
            <defs>
              <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF59D" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FFB74D" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cakePink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFC7DF" />
                <stop offset="100%" stopColor="#FF9EC6" />
              </linearGradient>
              <linearGradient id="cakeCream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#FFEBF3" />
              </linearGradient>
              <linearGradient id="lavenderGlaze" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E4CCFF" />
                <stop offset="100%" stopColor="#CFA8FF" />
              </linearGradient>
            </defs>

            {/* Cake Plate */}
            <ellipse cx="160" cy="264" rx="134" ry="20" fill="#FFFDF9" stroke="#E5B7CE" strokeWidth="3" />
            <ellipse cx="160" cy="260" rx="118" ry="14" fill="#FFF2F8" />
            <rect x="132" y="272" width="56" height="12" rx="6" fill="#F9D5E6" stroke="#D99CBA" strokeWidth="2" />

            {/* Bottom Tier (Cream & Pink) */}
            <path
              d="M52 170 L52 246 C52 260 268 260 268 246 L268 170 Z"
              fill="url(#cakePink)"
              stroke="#5A3B4D"
              strokeWidth="2.6"
            />
            {/* Bottom Tier Top Surface */}
            <ellipse
              cx="160"
              cy="170"
              rx="108"
              ry="20"
              fill="#FFF8F0"
              stroke="#5A3B4D"
              strokeWidth="2.4"
            />
            {/* Lavender Glaze Drip on Bottom Tier */}
            <path
              d="M52 172 C52 186 268 186 268 172 L268 188 C258 203 246 184 236 196 C225 208 214 185 202 197 C190 209 178 185 166 195 C154 205 142 184 130 198 C118 210 105 186 94 196 C82 206 66 184 52 192 Z"
              fill="url(#lavenderGlaze)"
              stroke="#5A3B4D"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Bottom Tier Pearls / Cream Pipings */}
            {Array.from({ length: 13 }).map((_, idx) => (
              <circle
                key={idx}
                cx={64 + idx * 16}
                cy={249 + Math.sin((idx / 12) * Math.PI) * 7}
                r="6"
                fill="#FFFDF9"
                stroke="#5A3B4D"
                strokeWidth="1.6"
              />
            ))}

            {/* Top Tier (Cream body + Pink frosting) */}
            <path
              d="M90 92 L90 156 C90 168 230 168 230 156 L230 92 Z"
              fill="url(#cakeCream)"
              stroke="#5A3B4D"
              strokeWidth="2.6"
            />
            <ellipse
              cx="160"
              cy="92"
              rx="70"
              ry="14"
              fill="#FFD1E5"
              stroke="#5A3B4D"
              strokeWidth="2.4"
            />
            {/* Soft Lavender Glaze Drip on Top Tier */}
            <path
              d="M90 94 C90 106 230 106 230 94 L230 108 C220 119 210 103 200 113 C190 123 178 104 166 113 C154 122 142 103 130 114 C118 125 104 105 90 112 Z"
              fill="url(#lavenderGlaze)"
              stroke="#5A3B4D"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Heart Plaque with "16" on Bottom Tier */}
            <g transform="translate(160 222)">
              <path
                d="M0 24 C-22 11 -32 -3 -24 -15 C-17 -24 -5 -20 0 -11 C5 -20 17 -24 24 -15 C32 -3 22 11 0 24 Z"
                fill="#FFFDF9"
                stroke="#C84B82"
                strokeWidth="2.6"
              />
              <text
                x="0"
                y="6"
                textAnchor="middle"
                fill="#C84B82"
                fontSize="19"
                fontWeight="700"
                fontFamily="Mali, cursive"
              >
                16
              </text>
            </g>

            {/* Cute Pastel Ribbon Bow on Top Tier */}
            <g transform="translate(160 135)">
              <path
                d="M-3 0 C-15 -11 -27 -8 -25 2 C-23 10 -10 8 -3 2 Z"
                fill="#FF8CC3"
                stroke="#5A3B4D"
                strokeWidth="2"
              />
              <path
                d="M3 0 C15 -11 27 -8 25 2 C23 10 10 8 3 2 Z"
                fill="#FF8CC3"
                stroke="#5A3B4D"
                strokeWidth="2"
              />
              <path d="M-2 3 L-11 18 L-3 15 L0 4 Z" fill="#FF70B3" stroke="#5A3B4D" strokeWidth="1.6" />
              <path d="M2 3 L11 18 L3 15 L0 4 Z" fill="#FF70B3" stroke="#5A3B4D" strokeWidth="1.6" />
              <circle cx="0" cy="1" r="5" fill="#FFB8D9" stroke="#5A3B4D" strokeWidth="2" />
            </g>

            {/* Little Strawberries / Sprinkles */}
            <circle cx="105" cy="215" r="4" fill="#FFE082" />
            <circle cx="215" cy="215" r="4" fill="#FFE082" />
            <circle cx="80" cy="226" r="3.5" fill="#9BD5FF" />
            <circle cx="240" cy="226" r="3.5" fill="#9BD5FF" />
            <circle cx="116" cy="138" r="3.5" fill="#FF9EC6" />
            <circle cx="204" cy="138" r="3.5" fill="#A5DCFF" />

            {/* 16 Candles (6 on top tier + 10 on bottom tier front) */}
            {ALL_CANDLES.map((candle, idx) => (
              <g key={candle.id} transform={`translate(${candle.x} ${candle.y})`}>
                {/* Candle Stick */}
                <rect
                  x="-3.8"
                  y="-28"
                  width="7.6"
                  height="28"
                  rx="3"
                  fill={candle.color}
                  stroke="#5A3B4D"
                  strokeWidth="1.7"
                />
                <path
                  d="M-3 -20 L3 -16 M-3 -11 L3 -7"
                  stroke={candle.stripe}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Wick */}
                <line x1="0" y1="-28" x2="0" y2="-33" stroke="#5A3B4D" strokeWidth="1.6" />

                {/* Lit Flame OR Rising Gray Smoke */}
                {!blownOut ? (
                  <g
                    transform={`translate(0 -34) skewX(${flameSkew}) scale(1, ${flameScaleY})`}
                    style={{ transition: 'transform 90ms linear' }}
                  >
                    <circle cx="0" cy="-7" r="12" fill="url(#flameGlow)" />
                    <g
                      className="animate-flame"
                      style={{ animationDelay: `${(idx % 5) * 0.11}s` }}
                    >
                      <path
                        d="M0 -17 C5 -11 6 -5 0 -1 C-6 -5 -5 -11 0 -17 Z"
                        fill="#FF9F43"
                      />
                      <path
                        d="M0 -13 C3 -8 3.2 -4 0 -1.5 C-3.2 -4 -3 -8 0 -13 Z"
                        fill="#FFF380"
                      />
                    </g>
                  </g>
                ) : (
                  <g transform="translate(0 -35)">
                    <circle
                      cx="0"
                      cy="-4"
                      r="3.2"
                      fill="#B8B2BC"
                      className="animate-smoke"
                      style={{ animationDelay: `${(idx % 4) * 0.08}s` }}
                    />
                    <circle
                      cx="2"
                      cy="-10"
                      r="4.2"
                      fill="#CFC9D4"
                      className="animate-smoke"
                      style={{ animationDelay: `${0.18 + (idx % 4) * 0.08}s` }}
                    />
                  </g>
                )}
              </g>
            ))}
          </svg>
        </button>
      </div>

      {/* Bottom Interaction Area */}
      <AnimatePresence mode="wait">
        {!blownOut ? (
          <motion.div
            key="wish-controls"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full max-w-md flex flex-col items-center gap-3.5"
          >
            <p className="font-mali text-lg sm:text-xl font-semibold text-[#5A3B4D]">
              หลับตาแล้วอธิษฐาน ก่อนเป่าเทียนนะ 🎀
            </p>

            {/* Wind Strength Meter when Microphone Active */}
            {micActive && (
              <div className="w-full bg-white/80 backdrop-blur-sm rounded-2xl p-3.5 border border-[#F5C5DC] shadow-sm">
                <div className="flex items-center justify-between text-sm font-medium text-[#5A3B4D] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Wind className="w-4 h-4 text-[#C84B82]" />
                    เป่าลมใส่ไมโครโฟนเลย!
                  </span>
                  <span className="tabular-nums font-semibold text-[#C84B82]">
                    {windLevel}%
                  </span>
                </div>
                <div className="w-full h-3 bg-[#FFE4F0] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-75 bg-gradient-to-r from-[#FF9EC6] via-[#FF7EB6] to-[#C84B82]"
                    style={{ width: `${Math.max(6, Math.max(windLevel, blowCharge))}%` }}
                  />
                </div>
              </div>
            )}

            {micError && (
              <p className="text-xs sm:text-sm text-[#B83B6F] bg-white/85 px-4 py-2 rounded-xl border border-[#F8C9DF]">
                {micError}
              </p>
            )}

            {/* 2 Blow-Out Action Buttons */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleToggleMic}
                className={`min-h-[48px] px-4 py-3 rounded-2xl font-medium text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-sm cursor-pointer ${
                  micActive
                    ? 'bg-[#C84B82] text-white shadow-[#C84B82]/25'
                    : 'bg-white/90 text-[#5A3B4D] border border-[#F4C2DA] hover:bg-white'
                }`}
              >
                {micActive ? (
                  <>
                    <MicOff className="w-4 h-4 shrink-0" />
                    <span>ปิดไมค์ชั่วคราว</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 shrink-0 text-[#C84B82]" />
                    <span>เปิดไมค์เป่าเทียน 🎤</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={triggerBlowOut}
                className="min-h-[48px] px-4 py-3 rounded-2xl font-semibold text-sm sm:text-base bg-gradient-to-r from-[#FF84BA] to-[#E5629E] text-white shadow-md shadow-[#E5629E]/25 hover:brightness-105 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>แตะเพื่อเป่าเทียน 🌬️</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="celebration-box"
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="w-full max-w-md bg-white/88 backdrop-blur-md rounded-3xl p-6 border border-[#F5C5DC] shadow-[0_14px_34px_rgba(200,75,130,0.16)] flex flex-col items-center gap-4"
          >
            <div className="flex items-center gap-2">
              <PastelBowSvg className="w-10 h-7" />
              <Sparkles className="w-5 h-5 text-[#E8A338]" />
              <PastelBowSvg className="w-10 h-7" />
            </div>

            <p className="font-mali text-xl sm:text-2xl font-bold text-[#C84B82] leading-relaxed">
              16 ปีแล้วนะ ซาเนีย โตขึ้นแล้วนะ 🤍
            </p>

            <button
              type="button"
              onClick={() => {
                onUserInteract();
                onOpenGift();
              }}
              className="w-full min-h-[50px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF84BA] via-[#EB6CA7] to-[#D85A99] text-white font-semibold text-base shadow-lg shadow-[#D85A99]/25 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Gift className="w-5 h-5" />
              <span>เปิดของขวัญกัน 🎁</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
