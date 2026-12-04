import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CinnamorollSvg,
  HelloKittySvg,
  KuromiSvg,
  MyMelodySvg,
  PastelBowSvg,
  PompompurinSvg,
} from './SanrioCharacters';

interface EnvelopeStageProps {
  onOpened: () => void;
  onUserInteract: () => void;
}

export const EnvelopeStage: React.FC<EnvelopeStageProps> = ({
  onOpened,
  onUserInteract,
}) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    onUserInteract();
    setOpening(true);
    window.setTimeout(() => {
      onOpened();
    }, 1350);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 w-full max-w-4xl mx-auto px-4 pt-4 pb-12 flex flex-col items-center text-center"
    >
      <div className="space-y-2 mb-6 sm:mb-8">
        <h2
          className="font-mali text-2xl sm:text-4xl font-bold text-[#C84B82]"
          style={{ textWrap: 'balance' }}
        >
          มีจดหมายถึงเธอด้วยนะ 💌
        </h2>
        <p className="text-sm sm:text-base font-medium text-[#5A3B4D]/85">
          แตะที่ซองจดหมายสีชมพูเพื่อเปิดอ่าน ✨
        </p>
      </div>

      {/* 3D Envelope + 5 Surrounding Sanrio Characters */}
      <div className="relative w-full max-w-lg py-10 sm:py-14 flex items-center justify-center">
        {/* Top-left: Hello Kitty */}
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [-4, 2, -4] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-2 left-1 sm:left-4 z-20 pointer-events-none"
        >
          <HelloKittySvg className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-sm" />
        </motion.div>

        {/* Top-right: My Melody */}
        <motion.div
          animate={{ y: [0, -7, 0], rotate: [4, -2, 4] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="absolute -top-3 right-1 sm:right-4 z-20 pointer-events-none"
        >
          <MyMelodySvg className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-sm" />
        </motion.div>

        {/* Top-center: Cinnamoroll on cloud */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="absolute -top-7 left-1/2 -translate-x-1/2 z-10 pointer-events-none"
        >
          <CinnamorollSvg className="w-22 h-18 sm:w-26 sm:h-20 drop-shadow-sm" />
        </motion.div>

        {/* Bottom-left: Kuromi */}
        <motion.div
          animate={{ y: [0, -5, 0], rotate: [-3, 3, -3] }}
          transition={{ duration: 3.7, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          className="absolute -bottom-2 left-1 sm:left-4 z-30 pointer-events-none"
        >
          <KuromiSvg className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-sm" />
        </motion.div>

        {/* Bottom-right: Pompompurin holding star */}
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [3, -3, 3] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
          className="absolute -bottom-2 right-1 sm:right-4 z-30 pointer-events-none"
        >
          <PompompurinSvg className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-sm" />
        </motion.div>

        {/* 3D Perspective Envelope */}
        <button
          type="button"
          onClick={handleOpen}
          aria-label="เปิดซองจดหมาย"
          className="relative w-[280px] sm:w-[340px] h-[190px] sm:h-[225px] cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8CC3]/60 rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
          style={{ perspective: '1000px' }}
        >
          {/* Pastel Bow on Envelope */}
          <motion.div
            animate={opening ? { opacity: 0, y: -14 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute -top-5 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
          >
            <PastelBowSvg className="w-14 h-9 drop-shadow-sm" />
          </motion.div>

          {/* Back Envelope Body */}
          <div className="absolute inset-0 rounded-2xl bg-[#FFBAD8] border-2 border-[#E38CB4] shadow-[0_18px_36px_rgba(200,75,130,0.22)]" />

          {/* Cream Letter Paper Sliding Out */}
          <motion.div
            initial={{ y: 8, opacity: 0.96 }}
            animate={opening ? { y: -118, opacity: 1 } : { y: 8, opacity: 0.96 }}
            transition={{ duration: 0.78, delay: opening ? 0.38 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-4 right-4 top-3 h-[160px] sm:h-[185px] rounded-xl bg-[#FFFDF7] border border-[#F2C9DD] shadow-sm px-4 py-4 flex flex-col items-start justify-start text-left z-10"
          >
            <span className="font-mali text-sm font-bold text-[#C84B82]">To: Sanea 🎀</span>
            <div className="w-full h-px bg-[#F6D6E5] my-2" />
            <div className="w-3/4 h-2 rounded-full bg-[#FBE5EF] mb-2" />
            <div className="w-5/6 h-2 rounded-full bg-[#FBE5EF] mb-2" />
            <div className="w-2/3 h-2 rounded-full bg-[#FBE5EF]" />
          </motion.div>

          {/* Envelope Inner Side & Bottom Folds (Front Pocket) */}
          <div className="absolute inset-0 z-20 overflow-hidden rounded-2xl pointer-events-none">
            <svg viewBox="0 0 340 225" className="w-full h-full" preserveAspectRatio="none">
              {/* Left fold */}
              <polygon points="0,0 175,120 0,225" fill="#FFD0E6" stroke="#E598BC" strokeWidth="1.5" />
              {/* Right fold */}
              <polygon points="340,0 165,120 340,225" fill="#FFC5E0" stroke="#E598BC" strokeWidth="1.5" />
              {/* Bottom pocket fold */}
              <polygon points="0,225 170,108 340,225" fill="#FFDCF0" stroke="#E598BC" strokeWidth="1.8" />
            </svg>
          </div>

          {/* 3D Top Flap */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={opening ? { rotateX: -172 } : { rotateX: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
            className={`absolute top-0 left-0 right-0 h-[126px] sm:h-[146px] pointer-events-none ${
              opening ? 'z-0' : 'z-30'
            }`}
          >
            <svg viewBox="0 0 340 146" className="w-full h-full" preserveAspectRatio="none">
              <polygon
                points="0,0 340,0 170,136"
                fill="#FFAED3"
                stroke="#E38CB4"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>

            {/* Heart Wax Seal */}
            <motion.div
              animate={opening ? { opacity: 0, scale: 0.7 } : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="absolute bottom-2 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#E85B98] border-2 border-[#FFF4FA] shadow-md flex items-center justify-center"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFDF9">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </motion.div>
          </motion.div>
        </button>
      </div>

      {/* Explicit Open Envelope Button */}
      <button
        type="button"
        onClick={handleOpen}
        disabled={opening}
        className="mt-4 min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-r from-[#FF84BA] to-[#D85A99] text-white font-semibold text-base shadow-lg shadow-[#D85A99]/25 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-75"
      >
        {opening ? 'กำลังเปิดซองจดหมาย...' : 'เปิดซองจดหมาย 💌'}
      </button>
    </motion.section>
  );
};
