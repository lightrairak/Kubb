import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CinnamorollSvg,
  HelloKittySvg,
  KuromiSvg,
  MyMelodySvg,
  PastelBowSvg,
  PastelFlowerSvg,
  PompompurinSvg,
} from './SanrioCharacters';

interface LetterStageProps {
  onBackToCake: () => void;
  onBackToEnvelope: () => void;
  onUserInteract: () => void;
}

const EXACT_LETTER_TEXT =
  'สุขสันต์วันเกิดนะเจ้าซาเนียย 16 แล้วหรอเนี่ยไวจังเลยเนอะ โตขึ้นแล้วน้า ขอให้สุขภาพแข็งแรง ตั้งใจทำสิ่งที่ตัวเองอยากทำให้ถึงที่สุด ขอให้สมหวังกับทุกสิ่งที่ตั้งใจนะ พักผ่อนเยอะๆ กินข้าวให้อร่อย นอนให้เต็มที่ ใช้ชีวิตให้คุ้ม ออกไปเที่ยว เปิดโลกเปิดตาบ้าง 16 แล้ว ร้องไห้ให้น้อยลงหน่อยเข้าใจไหม คุณพระอาทิตย์ ที่สำคัญที่สุด อย่าลืมรักพ่อแม่ให้เยอะๆนะน้อง อย่าลืมน้าวันนี่น่ะ เป็นวันที่แม่แกเจ็บที่สุดในชีวิตเลยนะ🤍';

function splitGraphemes(text: string): string[] {
  const IntlAny = Intl as unknown as {
    Segmenter?: new (
      locale: string,
      options: { granularity: 'grapheme' | 'word' | 'sentence' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  };

  if (typeof Intl !== 'undefined' && IntlAny.Segmenter) {
    const segmenter = new IntlAny.Segmenter('th', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (item) => item.segment);
  }
  return Array.from(text);
}

export const LetterStage: React.FC<LetterStageProps> = ({
  onBackToCake,
  onBackToEnvelope,
  onUserInteract,
}) => {
  const graphemes = useMemo(() => splitGraphemes(EXACT_LETTER_TEXT), []);
  const [visibleCount, setVisibleCount] = useState(0);

  const isComplete = visibleCount >= graphemes.length;

  useEffect(() => {
    if (isComplete) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(graphemes.length, prev + 1));
    }, 34);
    return () => window.clearTimeout(timer);
  }, [visibleCount, graphemes.length, isComplete]);

  const displayedText = useMemo(
    () => graphemes.slice(0, visibleCount).join(''),
    [graphemes, visibleCount]
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.5 }}
      className="relative z-10 w-full max-w-3xl mx-auto px-4 pt-4 pb-14 flex flex-col items-center"
    >
      {/* Cream Stationery Card */}
      <div className="relative w-full mt-4">
        {/* Top Pastel Ribbon Bow */}
        <div className="flex justify-center -mb-5 relative z-20 pointer-events-none">
          <PastelBowSvg className="w-16 h-11 drop-shadow-sm" />
        </div>

        {/* Sanrio Characters Decorating Letter Edges */}
        <div className="hidden sm:block absolute -left-10 top-10 z-20 pointer-events-none">
          <HelloKittySvg className="w-20 h-20 drop-shadow-sm" />
        </div>
        <div className="hidden sm:block absolute -right-10 top-12 z-20 pointer-events-none">
          <MyMelodySvg className="w-20 h-20 drop-shadow-sm" />
        </div>
        <div className="hidden sm:block absolute -left-11 bottom-12 z-20 pointer-events-none">
          <KuromiSvg className="w-20 h-20 drop-shadow-sm" />
        </div>
        <div className="hidden sm:block absolute -right-11 bottom-10 z-20 pointer-events-none">
          <PompompurinSvg className="w-20 h-20 drop-shadow-sm" />
        </div>
        <div className="hidden md:block absolute -top-9 right-16 z-20 pointer-events-none">
          <CinnamorollSvg className="w-24 h-18 drop-shadow-sm" />
        </div>

        <div className="relative letter-lined-paper rounded-3xl p-4 sm:p-6 shadow-[0_18px_40px_rgba(200,75,130,0.16)] border border-[#F3C8DD]">
          {/* Dashed Inner Frame */}
          <div className="relative rounded-2xl border-2 border-dashed border-[#F2ACC9] px-5 py-7 sm:px-9 sm:py-9">
            {/* Corner Pastel Flowers */}
            <PastelFlowerSvg
              color="#FFB6D5"
              className="absolute top-2.5 left-2.5 w-7 h-7 opacity-85 pointer-events-none"
            />
            <PastelFlowerSvg
              color="#D8BEFF"
              className="absolute top-2.5 right-2.5 w-7 h-7 opacity-85 pointer-events-none"
            />
            <PastelFlowerSvg
              color="#A5DCFF"
              className="absolute bottom-2.5 left-2.5 w-7 h-7 opacity-85 pointer-events-none"
            />
            <PastelFlowerSvg
              color="#FFE599"
              className="absolute bottom-2.5 right-2.5 w-7 h-7 opacity-85 pointer-events-none"
            />

            {/* Mobile Sanrio row inside top of letter */}
            <div className="flex sm:hidden items-center justify-center gap-1.5 mb-4 pt-1 pointer-events-none">
              <HelloKittySvg className="w-11 h-11" />
              <MyMelodySvg className="w-11 h-11" />
              <CinnamorollSvg className="w-13 h-10" />
              <KuromiSvg className="w-11 h-11" />
              <PompompurinSvg className="w-11 h-11" />
            </div>

            {/* Letter Salutation */}
            <div className="text-center sm:text-left mb-5 pb-3 border-b border-[#F5D6E5]">
              <h2 className="font-mali text-2xl sm:text-3xl font-bold text-[#C84B82]">
                To: Sanea 🎀
              </h2>
              <p className="font-mali text-sm sm:text-base font-medium text-[#5A3B4D]/80 mt-0.5">
                Sweet 16th Birthday
              </p>
            </div>

            {/* Typewriter Message Body (Thai-grapheme safe) */}
            <div className="min-h-[220px] font-mali text-base sm:text-lg leading-[36px] text-[#5A3B4D] whitespace-pre-wrap">
              <span>{displayedText}</span>
              {!isComplete && (
                <span
                  aria-hidden="true"
                  className="inline-block w-0.5 h-5 bg-[#C84B82] align-middle ml-0.5 animate-pulse"
                />
              )}
            </div>

            {/* Instant Complete Button while typing */}
            {!isComplete && (
              <div className="mt-4 flex justify-start">
                <button
                  type="button"
                  onClick={() => {
                    onUserInteract();
                    setVisibleCount(graphemes.length);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFEAF3] hover:bg-[#FFD9EA] text-[#C84B82] text-sm font-semibold border border-[#F5C0D8] transition-colors cursor-pointer"
                >
                  แสดงข้อความทั้งหมด
                </button>
              </div>
            )}

            {/* Closing Signature */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: isComplete ? 1 : 0.35 }}
              transition={{ duration: 0.4 }}
              className="mt-8 pt-2 text-right font-mali text-lg sm:text-xl font-bold text-[#C84B82]"
            >
              🤍 loveed you 🤍
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Replay Actions */}
      <div className="w-full max-w-lg grid grid-cols-1 sm:grid-cols-2 gap-3 mt-7">
        <button
          type="button"
          onClick={() => {
            onUserInteract();
            onBackToCake();
          }}
          className="min-h-[48px] px-5 py-3 rounded-2xl bg-white/90 hover:bg-white text-[#5A3B4D] font-semibold text-sm sm:text-base border border-[#F4C2DA] shadow-sm active:scale-[0.98] transition-all cursor-pointer"
        >
          กลับไปเป่าเค้กอีกครั้ง 🎂
        </button>
        <button
          type="button"
          onClick={() => {
            onUserInteract();
            onBackToEnvelope();
          }}
          className="min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#FF84BA] to-[#D85A99] text-white font-semibold text-sm sm:text-base shadow-md shadow-[#D85A99]/25 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
        >
          ดูซองจดหมายอีกครั้ง 💌
        </button>
      </div>
    </motion.section>
  );
};
