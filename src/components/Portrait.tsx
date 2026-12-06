import React from 'react';
import { CareerTrack, Gender } from '../types/game';

interface PortraitProps {
  age: number;
  gender: Gender;
  skinTone: string;
  hairColor: string;
  happiness: number;
  health: number;
  glasses: boolean;
  vampire: boolean;
  inPrison: boolean;
  careerTrack: CareerTrack;
  size?: number;
}

export const Portrait: React.FC<PortraitProps> = ({
  age,
  gender,
  skinTone,
  hairColor,
  happiness,
  health,
  glasses,
  vampire,
  inPrison,
  careerTrack,
  size = 64,
}) => {
  const isElder = age >= 65 && !vampire;
  const isInfant = age < 4;
  const isChild = age >= 4 && age < 13;
  const effectiveHair = isElder ? '#cbd5e1' : hairColor;
  const effectiveSkin = vampire ? '#e2e8f0' : skinTone;

  const shirtColor = inPrison
    ? '#ea580c'
    : isInfant
    ? '#38bdf8'
    : careerTrack === 'Royalty'
    ? '#7e22ce'
    : careerTrack === 'Astronaut'
    ? '#e2e8f0'
    : careerTrack === 'Military'
    ? '#3f6212'
    : careerTrack === 'Mafia'
    ? '#18181b'
    : careerTrack === 'Tech & AI' || careerTrack === 'Business Founder'
    ? '#0f766e'
    : '#334155';

  const mouthPath =
    health < 25 || happiness < 25
      ? 'M 25 46 Q 32 41 39 46'
      : happiness >= 65
      ? 'M 24 42 Q 32 49 40 42'
      : 'M 26 44 Q 32 45 38 44';

  const browOffset = happiness >= 65 ? -0.8 : happiness < 30 ? 1.2 : 0;
  const eyeY = isInfant ? 34 : 31;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="rounded-full shrink-0 border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] shadow-xs"
      role="img"
      aria-label={`Character portrait at age ${age}`}
    >
      {/* Background */}
      <circle
        cx="32"
        cy="32"
        r="32"
        fill={inPrison ? '#431407' : vampire ? '#1e1b4b' : '#e2e8f0'}
        opacity={inPrison ? 0.25 : vampire ? 0.35 : 0.45}
      />

      {/* Shoulders / Outfit */}
      <path d="M 9 64 C 12 49, 52 49, 55 64 Z" fill={shirtColor} />
      {careerTrack === 'Astronaut' && !inPrison && (
        <path d="M 22 52 L 32 58 L 42 52" stroke="#f97316" strokeWidth="2.5" fill="none" />
      )}
      {(careerTrack === 'Corporate' || careerTrack === 'Politician' || careerTrack === 'Mafia') && !inPrison && !isInfant && !isChild && (
        <>
          <path d="M 27 52 L 32 63 L 37 52 Z" fill="#f8fafc" />
          <path d="M 31 54 L 32 62 L 33 54 Z" fill={careerTrack === 'Mafia' ? '#b91c1c' : '#0f766e'} />
        </>
      )}

      {/* Ears */}
      <circle cx="16.5" cy={eyeY + 1} r="3.2" fill={effectiveSkin} />
      <circle cx="47.5" cy={eyeY + 1} r="3.2" fill={effectiveSkin} />

      {/* Neck & Head */}
      <rect x="27" y="44" width="10" height="9" rx="3" fill={effectiveSkin} />
      <ellipse cx="32" cy={isInfant ? 34 : 31} rx={isInfant ? 14.5 : 15} ry={isInfant ? 14.5 : 16} fill={effectiveSkin} />

      {/* Hair Back / Top */}
      {!isInfant ? (
        gender === 'Female' ? (
          <path
            d="M 15.5 32 C 15.5 13, 48.5 13, 48.5 32 L 50 47 C 46 45, 45 36, 44 26 C 38 20, 26 20, 20 26 C 19 36, 18 45, 14 47 Z"
            fill={effectiveHair}
          />
        ) : (
          <path
            d="M 16.5 29 C 16.5 13, 47.5 13, 47.5 29 C 43 21, 21 21, 16.5 29 Z"
            fill={effectiveHair}
          />
        )
      ) : (
        <path d="M 27 20 Q 32 13 36 20" stroke={effectiveHair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      )}

      {/* Royalty Crown */}
      {careerTrack === 'Royalty' && !inPrison && (
        <path d="M 21 16 L 23 9 L 28.5 13.5 L 32 7 L 35.5 13.5 L 41 9 L 43 16 Z" fill="#eab308" stroke="#854d0e" strokeWidth="1" />
      )}

      {/* Eyebrows */}
      {!isInfant && (
        <g stroke={effectiveHair} strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
          <path d={`M 22.5 ${26.5 + browOffset} Q 26 ${25 + browOffset} 29 ${26.5 + browOffset}`} fill="none" />
          <path d={`M 35 ${26.5 + browOffset} Q 38 ${25 + browOffset} 41.5 ${26.5 + browOffset}`} fill="none" />
        </g>
      )}

      {/* Eyes with subtle highlight */}
      <circle cx="26" cy={eyeY} r="2.2" fill={vampire ? '#dc2626' : '#0f172a'} />
      <circle cx="38" cy={eyeY} r="2.2" fill={vampire ? '#dc2626' : '#0f172a'} />
      <circle cx="26.7" cy={eyeY - 0.7} r="0.65" fill="#ffffff" />
      <circle cx="38.7" cy={eyeY - 0.7} r="0.65" fill="#ffffff" />

      {/* Subtle Nose */}
      <path d={`M 32 ${eyeY + 1.5} Q 33 ${eyeY + 5} 30.8 ${eyeY + 5.8}`} stroke="#78350f" strokeWidth="1.1" opacity="0.35" fill="none" strokeLinecap="round" />

      {/* Cheeks when happy */}
      {happiness >= 65 && (
        <g fill="#f43f5e" opacity="0.16">
          <ellipse cx="22.5" cy={eyeY + 6} rx="2.6" ry="1.6" />
          <ellipse cx="41.5" cy={eyeY + 6} rx="2.6" ry="1.6" />
        </g>
      )}

      {/* Glasses */}
      {glasses && age >= 6 && (
        <g stroke="#1e293b" strokeWidth="1.4" fill="none">
          <rect x="21" y="27" width="9.5" height="7.5" rx="2.5" />
          <rect x="33.5" y="27" width="9.5" height="7.5" rx="2.5" />
          <line x1="30.5" y1="30.5" x2="33.5" y2="30.5" />
        </g>
      )}

      {/* Elder wrinkle lines */}
      {isElder && (
        <g stroke="#64748b" strokeWidth="0.9" opacity="0.5">
          <line x1="25" y1="22.5" x2="39" y2="22.5" />
        </g>
      )}

      {/* Mouth */}
      <path d={mouthPath} stroke="#47281e" strokeWidth="1.9" fill="none" strokeLinecap="round" />
    </svg>
  );
};
