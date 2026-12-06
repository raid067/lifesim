import React, { useState } from 'react';
import { Play, Shuffle, Sparkles, Trophy, BookOpen } from 'lucide-react';
import { COUNTRIES } from '../engine/worldData';
import { generateRandomSeed } from '../engine/prng';
import { CreateCharacterOptions } from '../engine/simulation';
import { GameSettings, Gender, SpecialTalent, TombstoneRecord } from '../types/game';

interface TitleScreenProps {
  hasSavedLife: boolean;
  savedLifeSummary?: string;
  tombstones: TombstoneRecord[];
  settings: GameSettings;
  onContinueSaved: () => void;
  onStartNewLife: (opts: CreateCharacterOptions) => void;
  onUpdateSettings: (next: GameSettings) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedLife,
  savedLifeSummary,
  tombstones,
  settings,
  onContinueSaved,
  onStartNewLife,
  onUpdateSettings,
}) => {
  const [mode, setMode] = useState<'overview' | 'custom' | 'hall'>('overview');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('Female');
  const [countryCode, setCountryCode] = useState('US');
  const [talent, setTalent] = useState<SpecialTalent>('Science');
  const [wealthTier, setWealthTier] = useState<'Modest' | 'Middle' | 'Affluent' | 'Royal'>('Middle');
  const [seed, setSeed] = useState(generateRandomSeed);

  const selectedCountry = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];

  const handleRandomStart = () => {
    onStartNewLife({ seed: generateRandomSeed() });
  };

  const handleWeeklyChallenge = () => {
    onStartNewLife({
      seed: 'WEEKLY-ORPHAN-2026',
      countryCode: 'US',
      talent: 'Business',
      familyWealthTier: 'Modest',
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartNewLife({
      name: name.trim() || undefined,
      gender,
      countryCode,
      talent,
      familyWealthTier: wealthTier,
      seed: seed.trim() || generateRandomSeed(),
    });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-center px-4 py-8 sm:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Hero Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] flex items-center justify-center shadow-sm shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
                Project Chronicle
              </h1>
              <p className="text-sm font-medium text-[var(--text-muted)]">
                Life Simulator · Every Choice Shapes Your Story
              </p>
            </div>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-xl">
            How will you live your life? Start from birth, make yearly choices through school, careers, love, crime, and fortune, and build a lasting family legacy.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              onClick={handleRandomStart}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              New Random Life
            </button>

            {hasSavedLife && (
              <button
                type="button"
                onClick={onContinueSaved}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" />
                Continue ({savedLifeSummary})
              </button>
            )}

            <button
              type="button"
              onClick={() => setMode(mode === 'custom' ? 'overview' : 'custom')}
              className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl font-semibold text-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              Custom Life
            </button>
          </div>

          <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
            <span>All Careers Unlocked</span>
            <span aria-hidden="true">·</span>
            <span>Annual Decisions</span>
            <span aria-hidden="true">·</span>
            <span>God Mode Included</span>
            <span aria-hidden="true">·</span>
            <span>Multi-Generation Legacy</span>
          </div>
        </div>

        {/* Right Interactive Setup / Challenge / Hall Card */}
        <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl">
            <button
              type="button"
              onClick={() => setMode('overview')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'overview' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              Run Setup
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'custom' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              Custom Life
            </button>
            <button
              type="button"
              onClick={() => setMode('hall')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'hall' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              Tombstones ({tombstones.length})
            </button>
          </div>

          {mode === 'overview' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold">Simulation Options</h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Configure pacing and world rules before birth.</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 py-2 border-b border-[var(--border-hairline)]">
                  <div>
                    <div className="text-sm font-medium">Time Progression</div>
                    <div className="text-xs text-[var(--text-muted)]">Annual (fast) or Quarterly (4 seasons/yr)</div>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-lg">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, timeMode: 'annual' })}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        settings.timeMode === 'annual' ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Annual
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, timeMode: 'quarterly' })}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        settings.timeMode === 'quarterly' ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Quarterly
                    </button>
                  </div>
                </div>

                <label className="flex items-center justify-between gap-4 py-2 border-b border-[var(--border-hairline)] cursor-pointer">
                  <div>
                    <div className="text-sm font-medium">Supernatural / Occult Mode</div>
                    <div className="text-xs text-[var(--text-muted)]">Unlock Vampire immortality &amp; occult encounters</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.supernaturalMode}
                    onChange={(e) => onUpdateSettings({ ...settings, supernaturalMode: e.target.checked })}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-b border-[var(--border-hairline)] cursor-pointer">
                  <div>
                    <div className="text-sm font-medium">PG-13 / Streamer Mode</div>
                    <div className="text-xs text-[var(--text-muted)]">Filters mature adult phrasing</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.pg13Mode}
                    onChange={(e) => onUpdateSettings({ ...settings, pg13Mode: e.target.checked })}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-b border-[var(--border-hairline)] cursor-pointer">
                  <div>
                    <div className="text-sm font-medium">God Mode</div>
                    <div className="text-xs text-[var(--text-muted)]">Edit stats, wealth, NPCs &amp; macro cycles live</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.godModeEnabled}
                    onChange={(e) => onUpdateSettings({ ...settings, godModeEnabled: e.target.checked })}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                </label>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">Weekly Seeded Challenge</span>
                  <span className="text-xs font-mono-tabular text-[var(--text-muted)]">WEEKLY-ORPHAN-2026</span>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Start in the US with $200, Business talent, and race to build a $10M+ public company.
                </p>
                <button
                  type="button"
                  onClick={handleWeeklyChallenge}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                >
                  Launch Seeded Challenge
                </button>
              </div>
            </div>
          )}

          {mode === 'custom' && (
            <form onSubmit={handleCustomSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="custom-name" className="block text-xs font-semibold mb-1">Full Name (optional)</label>
                <input
                  id="custom-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Leave blank for random name"
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-gender" className="block text-xs font-semibold mb-1">Gender</label>
                  <select
                    id="custom-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-Binary">Non-Binary</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-country" className="block text-xs font-semibold mb-1">Birth Country</label>
                  <select
                    id="custom-country"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-talent" className="block text-xs font-semibold mb-1">Special Talent</label>
                  <select
                    id="custom-talent"
                    value={talent}
                    onChange={(e) => setTalent(e.target.value as SpecialTalent)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {(['None', 'Science', 'Business', 'Music', 'Acting', 'Sports', 'Combat', 'Crime'] as SpecialTalent[]).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-wealth" className="block text-xs font-semibold mb-1">Family Background</label>
                  <select
                    id="custom-wealth"
                    value={wealthTier}
                    onChange={(e) => setWealthTier(e.target.value as typeof wealthTier)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    <option value="Modest">Modest ($200)</option>
                    <option value="Middle">Middle ($1,500)</option>
                    <option value="Affluent">Affluent ($25,000)</option>
                    {selectedCountry.hasMonarchy && <option value="Royal">Royalty ($650,000)</option>}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="custom-seed" className="block text-xs font-semibold mb-1">World Seed</label>
                <div className="flex gap-2">
                  <input
                    id="custom-seed"
                    type="text"
                    value={seed}
                    onChange={(e) => setSeed(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  />
                  <button
                    type="button"
                    aria-label="Randomize Seed"
                    onClick={() => setSeed(generateRandomSeed())}
                    className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    <Shuffle className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] transition-colors cursor-pointer"
              >
                Begin Custom Life
              </button>
            </form>
          )}

          {mode === 'hall' && (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {tombstones.length === 0 ? (
                <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                  <Trophy className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  No completed lives recorded yet. Your ancestors&apos; tombstones will appear here.
                </div>
              ) : (
                tombstones.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{t.countryFlag} {t.name}</span>
                      <span className="text-xs font-mono-tabular text-[var(--text-muted)]">Age {t.ageAtDeath} · {t.ribbon}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] font-serif-editorial italic">&ldquo;{t.epitaph}&rdquo;</p>
                    <div className="text-xs font-mono-tabular text-[var(--text-muted)]">
                      Net Worth: ${t.netWorth.toLocaleString()} · Gen {t.generation}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
