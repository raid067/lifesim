import React, { useState } from 'react';
import { Award, RotateCcw, Users, Play } from 'lucide-react';
import { GameState, TombstoneRecord } from '../types/game';

interface LegacyScreenProps {
  tombstone: TombstoneRecord;
  deadState: GameState;
  onContinueAsHeir: (heirId?: string) => void;
  onReplaySeed: () => void;
  onNewLife: () => void;
}

export const LegacyScreen: React.FC<LegacyScreenProps> = ({
  tombstone,
  deadState,
  onContinueAsHeir,
  onReplaySeed,
  onNewLife,
}) => {
  const children = deadState.npcs.filter((n) => n.alive && n.role === 'Child');
  const [selectedHeirId, setSelectedHeirId] = useState<string>(children[0]?.id ?? '');

  // Build simple SVG sparkline for Net Worth history
  const pts = tombstone.history.length >= 2 ? tombstone.history : [{ age: 0, netWorth: 0, happiness: 70, health: 80 }, { age: tombstone.ageAtDeath, netWorth: tombstone.netWorth, happiness: 50, health: 0 }];
  const maxNw = Math.max(1000, ...pts.map((p) => p.netWorth));
  const minNw = Math.min(0, ...pts.map((p) => p.netWorth));
  const range = Math.max(1, maxNw - minNw);

  const polylinePoints = pts
    .map((p, i) => {
      const x = (i / Math.max(1, pts.length - 1)) * 280;
      const y = 60 - ((p.netWorth - minNw) / range) * 52;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const chosenHeir = children.find((c) => c.id === selectedHeirId) ?? children[0];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-xl w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl p-6 sm:p-8 space-y-6 shadow-lg">
        {/* Tombstone Header */}
        <div className="text-center space-y-2 border-b border-[var(--border-hairline)] pb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--bg-subtle)] text-2xl mb-1">
            {tombstone.countryFlag}
          </div>
          <div className="text-xs font-semibold text-[var(--accent-primary)]">
            {tombstone.ribbon} Ribbon · Generation {tombstone.generation}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{tombstone.name}</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Passed away at Age {tombstone.ageAtDeath} · {tombstone.causeOfDeath}
          </p>
          <p className="font-serif-editorial italic text-base text-[var(--text-secondary)] pt-1">
            &ldquo;{tombstone.epitaph}&rdquo;
          </p>
        </div>

        {/* Metrics (including revealed Hidden Karma and Life Score) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">Life Score</div>
            <div className="text-base font-bold font-mono-tabular">{tombstone.score ?? '—'}/1000</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">Final Net Worth</div>
            <div className="text-base font-bold font-mono-tabular">${tombstone.netWorth.toLocaleString()}</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">Revealed Karma</div>
            <div className={`text-base font-bold font-mono-tabular ${(tombstone.karma ?? 50) >= 50 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {tombstone.karma ?? 50}/100
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">Funeral Crowd</div>
            <div className="text-base font-bold font-mono-tabular">{tombstone.funeralAttendance}</div>
          </div>
        </div>

        {/* Lifetime Net Worth Sparkline */}
        <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Lifetime Net Worth Curve</span>
            <span className="font-mono-tabular">Age 0 – {tombstone.ageAtDeath} · Seed {tombstone.seed}</span>
          </div>
          <svg viewBox="0 0 280 64" className="w-full h-16 overflow-visible" aria-label="Lifetime Net Worth chart">
            <polyline
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          </svg>
        </div>

        {/* Career, Family & Key Events Summary */}
        <div className="space-y-3 text-xs bg-[var(--bg-subtle)]/60 border border-[var(--border-hairline)] rounded-2xl p-4">
          {tombstone.familySummary && (
            <div>
              <span className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px] block">Family</span>
              <span className="text-[var(--text-primary)] font-medium">{tombstone.familySummary}</span>
            </div>
          )}
          {tombstone.jobHistory && tombstone.jobHistory.length > 0 && (
            <div>
              <span className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px] block">Career History</span>
              <span className="text-[var(--text-primary)]">{tombstone.jobHistory.join(' → ')}</span>
            </div>
          )}
          {tombstone.keyEvents && tombstone.keyEvents.length > 0 && (
            <div>
              <span className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px] block mb-1">Key Milestones</span>
              <ul className="space-y-0.5 text-[var(--text-secondary)]">
                {tombstone.keyEvents.map((ev, i) => (
                  <li key={i}>• {ev}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {tombstone.achievements.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Award className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Achievements: {tombstone.achievements.join(' · ')}</span>
          </div>
        )}

        {/* Continuation CTAs */}
        <div className="space-y-2.5 pt-2">
          {children.length > 1 && (
            <div>
              <label htmlFor="heir-select" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Select Surviving Child Heir
              </label>
              <select
                id="heir-select"
                value={chosenHeir?.id ?? ''}
                onChange={(e) => setSelectedHeirId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Age {c.age} · Rel {c.relationship}%)
                  </option>
                ))}
              </select>
            </div>
          )}

          {chosenHeir ? (
            <button
              type="button"
              onClick={() => onContinueAsHeir(chosenHeir.id)}
              className="w-full min-h-[48px] px-4 rounded-xl font-bold text-sm bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Continue Dynasty as {chosenHeir.name} (Age {chosenHeir.age})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onContinueAsHeir()}
              className="w-full min-h-[48px] px-4 rounded-xl font-bold text-sm bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Continue Dynasty as Next-of-Kin Heir
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplaySeed}
              className="min-h-[44px] px-4 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay Same Seed
            </button>
            <button
              type="button"
              onClick={onNewLife}
              className="min-h-[44px] px-4 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              New Random Life
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
