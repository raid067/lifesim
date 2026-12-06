import React, { useEffect, useRef, useState } from 'react';
import { MiniGameType } from '../types/game';

interface MiniGameModalProps {
  type: MiniGameType;
  onComplete: (won: boolean) => void;
}

function pickRandomHazards(): number[] {
  const indices = Array.from({ length: 16 }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, 4);
}

export const MiniGameModal: React.FC<MiniGameModalProps> = ({ type, onComplete }) => {
  const [cursorPos, setCursorPos] = useState(12);
  const [locksCracked, setLocksCracked] = useState(0);
  const directionRef = useRef(1);
  const completedRef = useRef(false);

  const [clearedTiles, setClearedTiles] = useState<number[]>([]);
  const [hazards] = useState<number[]>(pickRandomHazards);

  const finish = (won: boolean) => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete(won);
  };

  useEffect(() => {
    if (type !== 'bank_heist' && type !== 'apex_racing') return;
    const id = window.setInterval(() => {
      setCursorPos((pos) => {
        const next = pos + directionRef.current * 4;
        if (next >= 96) {
          directionRef.current = -1;
          return 96;
        }
        if (next <= 4) {
          directionRef.current = 1;
          return 4;
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [type]);

  const handleTimingStrike = () => {
    if (completedRef.current) return;
    const inTarget = cursorPos >= 40 && cursorPos <= 62;
    if (inTarget) {
      if (locksCracked + 1 >= 2) {
        finish(true);
      } else {
        setLocksCracked((c) => c + 1);
      }
    } else {
      finish(false);
    }
  };

  const handleTilePick = (idx: number) => {
    if (completedRef.current || clearedTiles.includes(idx)) return;
    if (hazards.includes(idx)) {
      finish(false);
      return;
    }
    const next = [...clearedTiles, idx];
    setClearedTiles(next);
    if (next.length >= 5) {
      finish(true);
    }
  };

  const titleMap: Record<MiniGameType, string> = {
    prison_escape: 'Prison Perimeter Escape',
    bank_heist: 'Armored Vault Timing Lock',
    tactical_sweep: 'Tactical Minefield Sweep',
    apex_racing: 'Grand Prix Apex Timing',
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="minigame-title"
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 space-y-5 shadow-xl">
        <div>
          <h2 id="minigame-title" className="text-lg font-bold">{titleMap[type]}</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {type === 'bank_heist' || type === 'apex_racing'
              ? `Tap Strike when the marker enters the green target zone (${locksCracked}/2 locked).`
              : `Clear 5 safe sectors (${clearedTiles.length}/5) without hitting a guard/mine!`}
          </p>
        </div>

        {(type === 'bank_heist' || type === 'apex_racing') ? (
          <div className="space-y-4">
            <div className="relative h-8 w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/35 border-x-2 border-emerald-500"
                style={{ left: '40%', width: '22%' }}
              />
              <div
                className="absolute top-1 bottom-1 w-2.5 rounded-full bg-[var(--accent-primary)]"
                style={{ left: `calc(${cursorPos}% - 5px)` }}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleTimingStrike}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
              >
                Strike Target
              </button>
              <button
                type="button"
                onClick={() => finish(false)}
                className="px-4 py-3 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] cursor-pointer"
              >
                Abort
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 16 }).map((_, idx) => {
                const cleared = clearedTiles.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTilePick(idx)}
                    className={`min-h-[48px] rounded-xl border text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                      cleared
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {cleared ? 'SAFE' : `S${idx + 1}`}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => finish(false)}
              className="w-full py-2.5 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] cursor-pointer"
            >
              Stand Down
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
