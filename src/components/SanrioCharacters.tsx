import React from 'react';

interface CharacterProps {
  className?: string;
}

export const PastelBowSvg: React.FC<CharacterProps> = ({ className = 'w-12 h-8' }) => (
  <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M44 30 C30 14 10 14 10 32 C10 50 30 50 44 34 Z"
      fill="#FF9EC6"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M52 30 C66 14 86 14 86 32 C86 50 66 50 52 34 Z"
      fill="#FF9EC6"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M42 36 L30 56 L42 52 L46 38 Z"
      fill="#FF83B7"
      stroke="#5A3B4D"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M54 36 L66 56 L54 52 L50 38 Z"
      fill="#FF83B7"
      stroke="#5A3B4D"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <ellipse cx="26" cy="30" rx="7" ry="4" fill="#FFD1E5" opacity="0.7" />
    <ellipse cx="70" cy="30" rx="7" ry="4" fill="#FFD1E5" opacity="0.7" />
    <rect
      x="40"
      y="24"
      width="16"
      height="16"
      rx="7"
      fill="#FFB7D5"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
  </svg>
);

export const PastelFlowerSvg: React.FC<CharacterProps & { color?: string }> = ({
  className = 'w-8 h-8',
  color = '#FFB6D5',
}) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="12" r="8" fill={color} stroke="#5A3B4D" strokeWidth="1.8" />
    <circle cx="35.5" cy="20" r="8" fill={color} stroke="#5A3B4D" strokeWidth="1.8" />
    <circle cx="31" cy="33.5" r="8" fill={color} stroke="#5A3B4D" strokeWidth="1.8" />
    <circle cx="17" cy="33.5" r="8" fill={color} stroke="#5A3B4D" strokeWidth="1.8" />
    <circle cx="12.5" cy="20" r="8" fill={color} stroke="#5A3B4D" strokeWidth="1.8" />
    <circle cx="24" cy="24" r="6.5" fill="#FFE793" stroke="#5A3B4D" strokeWidth="1.8" />
  </svg>
);

export const HelloKittySvg: React.FC<CharacterProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="Hello Kitty">
    {/* Body */}
    <path
      d="M40 78 C36 96 38 108 60 108 C82 108 84 96 80 78 Z"
      fill="#FFA8CE"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path
      d="M45 78 C48 87 72 87 75 78"
      fill="#FFF9FC"
      stroke="#5A3B4D"
      strokeWidth="2.2"
    />
    {/* Paws */}
    <ellipse cx="36" cy="87" rx="7" ry="6" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.4" />
    <ellipse cx="84" cy="87" rx="7" ry="6" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.4" />
    {/* Feet */}
    <ellipse cx="47" cy="107" rx="8" ry="5.5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.4" />
    <ellipse cx="73" cy="107" rx="8" ry="5.5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.4" />
    {/* Head + Ears */}
    <path
      d="M24 52 C22 36 25 22 31 20 C36 18 43 26 47 32 C55 30 65 30 73 32 C77 26 84 18 89 20 C95 22 98 36 96 52 C97 70 81 80 60 80 C39 80 23 70 24 52 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Eyes & Nose */}
    <ellipse cx="43" cy="56" rx="3.4" ry="4.4" fill="#5A3B4D" />
    <ellipse cx="77" cy="56" rx="3.4" ry="4.4" fill="#5A3B4D" />
    <ellipse cx="60" cy="61" rx="4.2" ry="3" fill="#FFD966" stroke="#5A3B4D" strokeWidth="1.8" />
    {/* Cheeks */}
    <ellipse cx="36" cy="63" rx="5.5" ry="3.2" fill="#FFBCD8" opacity="0.75" />
    <ellipse cx="84" cy="63" rx="5.5" ry="3.2" fill="#FFBCD8" opacity="0.75" />
    {/* Whiskers */}
    <path d="M16 53 L28 55 M14 60 L27 60 M17 67 L28 64" stroke="#5A3B4D" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M104 53 L92 55 M106 60 L93 60 M103 67 L92 64" stroke="#5A3B4D" strokeWidth="2.2" strokeLinecap="round" />
    {/* Signature Pastel Pink Bow */}
    <g transform="translate(74 22) rotate(18)">
      <ellipse cx="-9" cy="0" rx="8.5" ry="6.5" fill="#FF85B8" stroke="#5A3B4D" strokeWidth="2.2" />
      <ellipse cx="9" cy="0" rx="8.5" ry="6.5" fill="#FF85B8" stroke="#5A3B4D" strokeWidth="2.2" />
      <circle cx="0" cy="0" r="4.8" fill="#FFB5D5" stroke="#5A3B4D" strokeWidth="2.2" />
    </g>
  </svg>
);

export const MyMelodySvg: React.FC<CharacterProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="My Melody">
    {/* Body */}
    <path
      d="M42 78 C38 95 40 107 60 107 C80 107 82 95 78 78 Z"
      fill="#FFF5FA"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
    <path d="M44 82 C52 87 68 87 76 82" stroke="#FF9DC7" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="38" cy="87" rx="6.5" ry="5.5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.3" />
    <ellipse cx="82" cy="87" rx="6.5" ry="5.5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.3" />
    <ellipse cx="48" cy="107" rx="7.5" ry="5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.3" />
    <ellipse cx="72" cy="107" rx="7.5" ry="5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.3" />
    {/* Bunny Hood + Floppy Ears */}
    <path
      d="M36 37 C27 16 33 7 42 10 C49 12 51 24 51 34 Z"
      fill="#FFA8CE"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path
      d="M84 37 C90 22 104 20 104 30 C104 38 93 43 85 45 Z"
      fill="#FFA8CE"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* Hood */}
    <path
      d="M26 56 C26 37 40 28 60 28 C80 28 94 37 94 56 C94 74 79 83 60 83 C41 83 26 74 26 56 Z"
      fill="#FFA8CE"
      stroke="#5A3B4D"
      strokeWidth="2.8"
    />
    {/* Face cutout */}
    <ellipse cx="60" cy="60" rx="25" ry="18" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.2" />
    {/* Eyes, Nose, Smile */}
    <ellipse cx="48" cy="59" rx="3" ry="4" fill="#5A3B4D" />
    <ellipse cx="72" cy="59" rx="3" ry="4" fill="#5A3B4D" />
    <ellipse cx="60" cy="63" rx="3.2" ry="2.2" fill="#FFD966" stroke="#5A3B4D" strokeWidth="1.5" />
    <path d="M56 67 Q60 70 64 67" stroke="#5A3B4D" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="42" cy="64" rx="4.5" ry="2.8" fill="#FFC2DE" opacity="0.8" />
    <ellipse cx="78" cy="64" rx="4.5" ry="2.8" fill="#FFC2DE" opacity="0.8" />
    {/* Little White Flower on Hood */}
    <g transform="translate(80 35)">
      <circle cx="0" cy="-5" r="4" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="5" cy="0" r="4" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="0" cy="5" r="4" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="-5" cy="0" r="4" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="3" fill="#FFE074" stroke="#5A3B4D" strokeWidth="1.5" />
    </g>
  </svg>
);

export const KuromiSvg: React.FC<CharacterProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="Kuromi">
    {/* Tail */}
    <path d="M84 95 Q96 90 95 82" stroke="#5A3B4D" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M95 82 L99 77 L91 79 Z" fill="#6E557B" stroke="#5A3B4D" strokeWidth="1.8" />
    {/* Body */}
    <path
      d="M42 79 C39 95 41 107 60 107 C79 107 81 95 78 79 Z"
      fill="#F5EDFF"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
    {/* Pastel Jester Collar */}
    <path
      d="M41 80 L48 88 L54 81 L60 89 L66 81 L72 88 L79 80 Z"
      fill="#C9A8F5"
      stroke="#5A3B4D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <ellipse cx="38" cy="87" rx="6" ry="5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.2" />
    <ellipse cx="82" cy="87" rx="6" ry="5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.2" />
    <ellipse cx="49" cy="107" rx="7" ry="4.8" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.2" />
    <ellipse cx="71" cy="107" rx="7" ry="4.8" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.2" />
    {/* Pointed Jester Ears */}
    <path
      d="M36 42 L20 12 L49 31 Z"
      fill="#6A5478"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path
      d="M84 42 L100 12 L71 31 Z"
      fill="#6A5478"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="12" r="4.5" fill="#FFB2D8" stroke="#5A3B4D" strokeWidth="2" />
    <circle cx="100" cy="12" r="4.5" fill="#FFB2D8" stroke="#5A3B4D" strokeWidth="2" />
    {/* Hood */}
    <path
      d="M27 57 C27 38 41 29 60 29 C79 29 93 38 93 57 C93 74 78 82 60 82 C42 82 27 74 27 57 Z"
      fill="#6A5478"
      stroke="#5A3B4D"
      strokeWidth="2.7"
    />
    {/* Face */}
    <path
      d="M35 59 C35 48 45 45 60 47 C75 45 85 48 85 59 C85 72 74 79 60 79 C46 79 35 72 35 59 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.2"
    />
    {/* Pink Skull Badge */}
    <circle cx="60" cy="39" r="5.5" fill="#FFA8CE" stroke="#5A3B4D" strokeWidth="1.6" />
    <circle cx="58" cy="38.5" r="1.1" fill="#5A3B4D" />
    <circle cx="62" cy="38.5" r="1.1" fill="#5A3B4D" />
    {/* Cheeky Cute Eyes & Nose */}
    <ellipse cx="47" cy="59" rx="3.4" ry="4" fill="#5A3B4D" />
    <path d="M43 54 L50 56" stroke="#5A3B4D" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="73" cy="59" rx="3.4" ry="4" fill="#5A3B4D" />
    <path d="M77 54 L70 56" stroke="#5A3B4D" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="60" cy="63" rx="3" ry="2.2" fill="#FFA3CC" stroke="#5A3B4D" strokeWidth="1.4" />
    <path d="M55 68 Q60 71 65 68" stroke="#5A3B4D" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="41" cy="64" rx="4.2" ry="2.5" fill="#FFD1E8" opacity="0.8" />
    <ellipse cx="79" cy="64" rx="4.2" ry="2.5" fill="#FFD1E8" opacity="0.8" />
  </svg>
);

export const CinnamorollSvg: React.FC<CharacterProps> = ({ className = 'w-24 h-20' }) => (
  <svg viewBox="0 0 140 110" fill="none" className={className} aria-label="Cinnamoroll">
    {/* Fluffy Cloud */}
    <path
      d="M24 88 C16 88 12 81 16 74 C19 67 28 65 34 68 C39 58 53 56 62 62 C70 55 86 56 93 65 C101 62 112 66 114 74 C118 81 114 90 104 90 L24 90 Z"
      fill="#FFFFFF"
      stroke="#85B8E8"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Long Floppy Ears */}
    <path
      d="M44 43 C28 40 12 52 16 62 C20 71 37 64 46 54 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M96 43 C112 40 128 52 124 62 C120 71 103 64 94 54 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Body peeking on cloud */}
    <ellipse cx="70" cy="68" rx="19" ry="12" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.4" />
    <ellipse cx="55" cy="70" rx="5.5" ry="4" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2" />
    <ellipse cx="85" cy="70" rx="5.5" ry="4" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2" />
    {/* Head */}
    <ellipse cx="70" cy="46" rx="26" ry="20" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.6" />
    {/* Sky-blue Eyes & W-mouth */}
    <ellipse cx="57" cy="46" rx="3.2" ry="4" fill="#6AAFE6" />
    <ellipse cx="83" cy="46" rx="3.2" ry="4" fill="#6AAFE6" />
    <circle cx="56" cy="44.5" r="1.1" fill="#FFFFFF" />
    <circle cx="82" cy="44.5" r="1.1" fill="#FFFFFF" />
    <path
      d="M65 51 Q67.5 54 70 51 Q72.5 54 75 51"
      stroke="#5A3B4D"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Rosy Cheeks */}
    <ellipse cx="50" cy="51" rx="5" ry="3" fill="#FFBBD7" opacity="0.85" />
    <ellipse cx="90" cy="51" rx="5" ry="3" fill="#FFBBD7" opacity="0.85" />
    {/* Tiny Pastel Bow */}
    <circle cx="70" cy="63" r="3" fill="#9ED3FF" stroke="#5A3B4D" strokeWidth="1.6" />
  </svg>
);

export const PompompurinSvg: React.FC<CharacterProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="Pompompurin">
    {/* Body */}
    <path
      d="M36 74 C31 94 35 107 60 107 C85 107 89 94 84 74 Z"
      fill="#FFE89C"
      stroke="#5A3B4D"
      strokeWidth="2.6"
    />
    {/* Feet */}
    <ellipse cx="46" cy="106" rx="8" ry="5" fill="#FFE89C" stroke="#5A3B4D" strokeWidth="2.3" />
    <ellipse cx="74" cy="106" rx="8" ry="5" fill="#FFE89C" stroke="#5A3B4D" strokeWidth="2.3" />
    {/* Floppy Ears */}
    <path
      d="M34 45 C22 48 18 65 25 70 C31 74 37 64 38 56 Z"
      fill="#FFE89C"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M86 45 C98 48 102 65 95 70 C89 74 83 64 82 56 Z"
      fill="#FFE89C"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Round Head */}
    <ellipse cx="60" cy="55" rx="28" ry="23" fill="#FFE89C" stroke="#5A3B4D" strokeWidth="2.7" />
    {/* Brown Beret */}
    <ellipse cx="60" cy="31" rx="18" ry="8" fill="#9E6B55" stroke="#5A3B4D" strokeWidth="2.3" />
    <rect x="58" y="20" width="4" height="6" rx="2" fill="#9E6B55" stroke="#5A3B4D" strokeWidth="1.8" />
    {/* Eyes, Nose, W-mouth */}
    <circle cx="48" cy="54" r="2.8" fill="#5A3B4D" />
    <circle cx="72" cy="54" r="2.8" fill="#5A3B4D" />
    <ellipse cx="60" cy="57" rx="2.6" ry="2" fill="#7D5040" />
    <path
      d="M55 60 Q57.5 64 60 60 Q62.5 64 65 60"
      stroke="#5A3B4D"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <ellipse cx="42" cy="59" rx="4.5" ry="2.8" fill="#FFB9CE" opacity="0.8" />
    <ellipse cx="78" cy="59" rx="4.5" ry="2.8" fill="#FFB9CE" opacity="0.8" />
    {/* Paws holding glowing star */}
    <ellipse cx="44" cy="84" rx="6" ry="5" fill="#FFE89C" stroke="#5A3B4D" strokeWidth="2.2" />
    <ellipse cx="76" cy="84" rx="6" ry="5" fill="#FFE89C" stroke="#5A3B4D" strokeWidth="2.2" />
    <path
      d="M60 69 L64 78 L74 79 L66.5 85.5 L68.5 95 L60 90 L51.5 95 L53.5 85.5 L46 79 L56 78 Z"
      fill="#FFF275"
      stroke="#D99B26"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);
