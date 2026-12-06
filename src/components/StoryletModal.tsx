import React, { useEffect } from 'react';
import { ActiveStorylet, OutcomeAlert } from '../types/game';
import { formatChronicleCopy } from '../utils/text';

interface StoryletModalProps {
  storylet: ActiveStorylet;
  age: number;
  pg13Mode?: boolean;
  onSelectChoice: (choiceId: string) => void;
}

function getHeaderAccent(categoryTag?: string): string {
  const tag = (categoryTag ?? '').toLowerCase();
  if (tag.includes('prison') || tag.includes('crime') || tag.includes('underworld') || tag.includes('risk')) {
    return 'bg-rose-700 text-white';
  }
  if (tag.includes('health') || tag.includes('clinic')) {
    return 'bg-sky-700 text-white';
  }
  if (tag.includes('financial') || tag.includes('economy') || tag.includes('money')) {
    return 'bg-amber-600 text-white';
  }
  return 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]';
}

export const StoryletModal: React.FC<StoryletModalProps> = ({ storylet, age, pg13Mode = false, onSelectChoice }) => {
  const headerClass = getHeaderAccent(storylet.categoryTag);
  const headerLabel = storylet.memoryHook ?? storylet.trendHook ?? storylet.categoryTag ?? 'Life Event';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="storylet-title"
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl overflow-hidden shadow-2xl">
        {/* Classic BitLife Colored Scenario Header */}
        <div className={`px-5 py-3 flex items-center justify-between gap-2 ${headerClass}`}>
          <span className="text-xs font-extrabold uppercase tracking-wider truncate">
            {headerLabel}
          </span>
          <span className="text-xs font-mono-tabular font-bold opacity-90 shrink-0">
            Age {age}
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <h2 id="storylet-title" className="text-lg font-extrabold text-[var(--text-primary)] leading-snug">
              {formatChronicleCopy(storylet.title, pg13Mode)}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {formatChronicleCopy(storylet.body, pg13Mode)}
            </p>
          </div>

          <div className="space-y-2 pt-1">
            {storylet.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectChoice(c.id)}
                className="w-full text-left px-4 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <span className="text-sm font-bold leading-snug">
                  {formatChronicleCopy(c.label, pg13Mode)}
                </span>
                {(c.cost !== undefined || c.riskTag) && (
                  <span className="text-[11px] font-mono-tabular font-semibold opacity-75 group-hover:opacity-100 shrink-0">
                    {c.cost !== undefined ? `$${c.cost.toLocaleString()}` : c.riskTag}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface OutcomeModalProps {
  outcome: OutcomeAlert;
  pg13Mode?: boolean;
  onDismiss: () => void;
}

const STAT_LABEL_MAP: Record<string, string> = {
  health: 'Health',
  happiness: 'Happiness',
  smarts: 'Smarts',
  looks: 'Looks',
  mentalHealth: 'Mental Health',
  charisma: 'Charisma',
  fame: 'Fame',
  karma: 'Karma',
};

export const OutcomeModal: React.FC<OutcomeModalProps> = ({ outcome, pg13Mode = false, onDismiss }) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  const headerClass =
    outcome.tone === 'bad'
      ? 'bg-rose-700 text-white'
      : outcome.tone === 'neutral'
      ? 'bg-slate-700 text-white'
      : 'bg-emerald-700 text-white';

  const deltaEntries = outcome.deltas
    ? Object.entries(outcome.deltas).filter(([k, val]) => k !== 'karma' && Boolean(val))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-title"
    >
      <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl overflow-hidden shadow-2xl">
        <div className={`px-5 py-3 ${headerClass}`}>
          <h2 id="outcome-title" className="text-sm font-extrabold uppercase tracking-wider">
            {formatChronicleCopy(outcome.title, pg13Mode)}
          </h2>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            {formatChronicleCopy(outcome.body, pg13Mode)}
          </p>

          {deltaEntries.length > 0 && (
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-tabular">
              {deltaEntries.map(([k, v]) => {
                if (!v) return null;
                const positive = v > 0;
                const formatted =
                  k === 'cash'
                    ? `${positive ? '+' : '-'}$${Math.abs(v).toLocaleString()}`
                    : `${positive ? '+' : ''}${v} ${STAT_LABEL_MAP[k] ?? k}`;
                return (
                  <span
                    key={k}
                    className={positive ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}
                  >
                    {formatted}
                  </span>
                );
              })}
            </div>
          )}

          <button
            type="button"
            autoFocus
            onClick={onDismiss}
            className="w-full min-h-[44px] rounded-xl text-sm font-extrabold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] hover:opacity-95 transition-opacity cursor-pointer"
          >
            Okay
          </button>
        </div>
      </div>
    </div>
  );
};
