import React from 'react';

interface AmbientBackdropProps {
  celebrating?: boolean;
}

const RISING_PARTICLES = [
  { id: 1, left: '6%', delay: '0s', duration: 15, type: 'heart', size: 16, color: '#FF9EC6' },
  { id: 2, left: '16%', delay: '2.5s', duration: 17, type: 'star', size: 15, color: '#FFE082' },
  { id: 3, left: '28%', delay: '5s', duration: 14, type: 'heart', size: 13, color: '#D3AEFF' },
  { id: 4, left: '42%', delay: '1.2s', duration: 18, type: 'star', size: 17, color: '#9BD5FF' },
  { id: 5, left: '57%', delay: '4.1s', duration: 16, type: 'heart', size: 18, color: '#FFB6D5' },
  { id: 6, left: '69%', delay: '0.7s', duration: 14.5, type: 'star', size: 14, color: '#FFE082' },
  { id: 7, left: '81%', delay: '3.4s', duration: 16.5, type: 'heart', size: 15, color: '#FF9EC6' },
  { id: 8, left: '92%', delay: '6s', duration: 15.5, type: 'star', size: 16, color: '#D3AEFF' },
  { id: 9, left: '22%', delay: '7.5s', duration: 13.5, type: 'heart', size: 14, color: '#FFB6D5' },
  { id: 10, left: '74%', delay: '8.2s', duration: 14, type: 'star', size: 14, color: '#9BD5FF' },
];

const TWINKLE_STARS = [
  { id: 1, top: '10%', left: '8%', delay: '0s', size: 18 },
  { id: 2, top: '16%', left: '84%', delay: '0.8s', size: 20 },
  { id: 3, top: '34%', left: '14%', delay: '1.5s', size: 14 },
  { id: 4, top: '28%', left: '91%', delay: '2.1s', size: 16 },
  { id: 5, top: '62%', left: '7%', delay: '0.4s', size: 15 },
  { id: 6, top: '72%', left: '88%', delay: '1.1s', size: 18 },
  { id: 7, top: '86%', left: '19%', delay: '2.4s', size: 14 },
];

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ celebrating = false }) => {
  const speedMultiplier = celebrating ? 0.58 : 1;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 kawaii-bg"
      aria-hidden="true"
    >
      {/* Soft Fluffy White Clouds */}
      <svg
        viewBox="0 0 220 90"
        className="absolute top-14 -left-10 w-48 sm:w-64 opacity-70 animate-float-slow"
      >
        <path
          d="M35 72 C18 72 10 60 16 48 C22 36 38 34 48 40 C56 22 82 18 98 30 C112 18 140 22 150 38 C164 34 182 42 184 56 C186 68 175 74 160 74 Z"
          fill="#FFFFFF"
        />
      </svg>

      <svg
        viewBox="0 0 220 90"
        className="absolute top-24 -right-8 w-52 sm:w-72 opacity-65 animate-float-slow"
        style={{ animationDelay: '2.2s' }}
      >
        <path
          d="M35 72 C18 72 10 60 16 48 C22 36 38 34 48 40 C56 22 82 18 98 30 C112 18 140 22 150 38 C164 34 182 42 184 56 C186 68 175 74 160 74 Z"
          fill="#FFFFFF"
        />
      </svg>

      <svg
        viewBox="0 0 220 90"
        className="absolute bottom-6 left-1/4 w-56 sm:w-80 opacity-50 animate-float-slow"
        style={{ animationDelay: '4s' }}
      >
        <path
          d="M35 72 C18 72 10 60 16 48 C22 36 38 34 48 40 C56 22 82 18 98 30 C112 18 140 22 150 38 C164 34 182 42 184 56 C186 68 175 74 160 74 Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Twinkling Stars */}
      {TWINKLE_STARS.map((star) => (
        <svg
          key={star.id}
          viewBox="0 0 24 24"
          className="absolute animate-twinkle"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
          }}
        >
          <path
            d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
            fill="#FFF7C2"
            stroke="#F5CA5B"
            strokeWidth="1"
          />
        </svg>
      ))}

      {/* Gently Rising Hearts & Stars */}
      {RISING_PARTICLES.map((p) => (
        <div
          key={p.id}
          className="absolute bottom-0 animate-rise-gentle"
          style={
            {
              left: p.left,
              animationDelay: p.delay,
              '--rise-duration': `${(p.duration * speedMultiplier).toFixed(1)}s`,
            } as React.CSSProperties
          }
        >
          {p.type === 'heart' ? (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
              <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};
