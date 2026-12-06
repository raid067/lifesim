import React, { useEffect, useRef } from 'react';
import { GameState, JournalEntry } from '../types/game';
import { formatChronicleCopy } from '../utils/text';

interface LifeFeedTabProps {
  state: GameState;
  pg13Mode?: boolean;
}

export const LifeFeedTab: React.FC<LifeFeedTabProps> = ({ state, pg13Mode = false }) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Reverse journal so chronological progression flows top-to-bottom like BitLife, auto-scrolling to latest age
  const chronological = [...state.journal].reverse();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [state.journal.length, state.age]);

  // Group consecutive entries by Age + Season
  const grouped: { key: string; age: number; season?: string; year: number; entries: JournalEntry[] }[] = [];
  for (const entry of chronological) {
    const key = `${entry.age}-${entry.season ?? 'annual'}`;
    const last = grouped[grouped.length - 1];
    if (last && last.key === key) {
      last.entries.push(entry);
    } else {
      grouped.push({
        key,
        age: entry.age,
        season: entry.season,
        year: entry.year,
        entries: [entry],
      });
    }
  }

  return (
    <div className="px-4 py-4 space-y-4" data-testid="life-journal-feed">
      {grouped.length === 0 ? (
        <div className="py-16 text-center text-sm text-[var(--text-muted)]">
          Tap <span className="font-bold text-[var(--accent-primary)]">+ Age</span> below to start your story.
        </div>
      ) : (
        grouped.map((group, idx) => {
          const isCurrentAge = idx === grouped.length - 1;
          return (
            <section
              key={group.key}
              className={`space-y-2 ${idx > 0 ? 'pt-3 border-t border-[var(--border-hairline)]' : ''}`}
            >
              <div className="flex items-center justify-between">
                <h2
                  className={`text-xs font-extrabold uppercase tracking-wider font-mono-tabular ${
                    isCurrentAge ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Age: {group.age} {group.age === 1 ? 'year' : 'years'}
                  {group.season ? ` · ${group.season}` : ''}
                </h2>
                <span className="text-[11px] font-mono-tabular text-[var(--text-muted)]">{group.year}</span>
              </div>

              <div className="space-y-2">
                {group.entries.map((entry) => (
                  <article key={entry.id} className="space-y-0.5">
                    <p className="text-[14px] leading-snug text-[var(--text-primary)]">
                      {formatChronicleCopy(entry.text, pg13Mode)}
                    </p>

                    {entry.deltas && Object.keys(entry.deltas).length > 0 && (
                      <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] font-mono-tabular">
                        {Object.entries(entry.deltas).map(([k, v]) => {
                          if (!v || k === 'karma') return null;
                          const positive = v > 0;
                          const labelMap: Record<string, string> = {
                            mentalHealth: 'Mental Health',
                            health: 'Health',
                            happiness: 'Happiness',
                            smarts: 'Smarts',
                            looks: 'Looks',
                            charisma: 'Charisma',
                            karma: 'Karma',
                            fame: 'Fame',
                          };
                          const formatted =
                            k === 'cash'
                              ? `${positive ? '+' : '-'}$${Math.abs(v).toLocaleString()}`
                              : `${positive ? '+' : ''}${v} ${labelMap[k] ?? k}`;
                          return (
                            <span
                              key={k}
                              className={
                                positive
                                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                  : 'text-rose-600 dark:text-rose-400 font-semibold'
                              }
                            >
                              {formatted}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
};
