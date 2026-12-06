import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Compass,
  Crown,
  Globe,
  Heart,
  Landmark,
  Plus,
  Settings,
  Undo2,
} from 'lucide-react';
import { calculateNetWorth, SEASONS } from '../engine/simulation';
import { GameSettings, GameState, NavTab } from '../types/game';
import { Portrait } from './Portrait';

interface BitLifeHeaderProps {
  state: GameState;
  settings: GameSettings;
  activeTab: NavTab;
  canUndo: boolean;
  onBackToLife: () => void;
  onUndo: () => void;
  onOpenWorldNews: () => void;
  onOpenSettings: () => void;
  onOpenGodMode: () => void;
}

interface BitLifeBottomDockProps {
  state: GameState;
  settings: GameSettings;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onAgeUp: () => void;
  onOpenWorldNews: () => void;
}

function getBarColor(value: number): string {
  if (value >= 60) return 'bg-emerald-500';
  if (value >= 30) return 'bg-amber-500';
  return 'bg-rose-500';
}

function CompactStatRow({ label, value }: { label: string; value: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 text-[11px] font-bold text-[var(--text-secondary)] truncate">{label}</span>
      <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden border border-[var(--border-hairline)]/60">
        <div
          className={`h-full rounded-full transition-all duration-300 ${getBarColor(pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-9 text-right text-[11px] font-mono-tabular font-bold text-[var(--text-primary)]">{pct}%</span>
    </div>
  );
}

export const BitLifeHeader: React.FC<BitLifeHeaderProps> = ({
  state,
  settings,
  activeTab,
  canUndo,
  onBackToLife,
  onUndo,
  onOpenWorldNews,
  onOpenSettings,
  onOpenGodMode,
}) => {
  const netWorth = calculateNetWorth(state);
  const seasonLabel = settings.timeMode === 'quarterly' ? ` · ${SEASONS[state.quarterIndex]}` : '';
  const statusSummary =
    state.prisonYearsLeft > 0
      ? `Inmate (${state.prisonYearsLeft}y left)`
      : state.career.track !== 'Unemployed'
      ? `${state.career.title} · $${state.career.salary.toLocaleString()}/yr`
      : state.career.title === 'Retired'
      ? `Retired${state.pensionIncome ? ` · $${state.pensionIncome.toLocaleString()}/yr pension` : ''}`
      : state.education.enrolled
      ? `${state.education.tier}${state.education.major ? ` · ${state.education.major}` : ''}`
      : state.age < 5
      ? 'Infant / Toddler'
      : state.livingCondition;

  const tabTitles: Record<NavTab, string> = {
    life: 'Life',
    occupation: 'Occupation & Education',
    assets: 'Assets & Banking',
    relationships: 'Relationships',
    activities: 'Activities',
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-hairline)]">
      <div className="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left Character Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="shrink-0 scale-90 sm:scale-100 origin-left">
            <Portrait
              age={state.age}
              gender={state.gender}
              skinTone={state.skinTone}
              hairColor={state.hairColor}
              happiness={state.stats.happiness}
              health={state.stats.health}
              glasses={state.glasses}
              vampire={state.vampire}
              inPrison={state.prisonYearsLeft > 0}
              careerTrack={state.career.track}
              size={44}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h1 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] truncate">
                {state.name}
              </h1>
              <span aria-hidden="true" className="text-sm shrink-0">{state.country.flag}</span>
            </div>
            <p className="text-[11px] sm:text-xs font-medium text-[var(--text-secondary)] truncate">
              Age {state.age}{seasonLabel} · {statusSummary}
            </p>
            <p className="hidden sm:block text-[11px] text-[var(--text-muted)] truncate">
              {state.city}, {state.country.name} · Gen {state.generation}
            </p>
          </div>
        </div>

        {/* Right Bank Balance & Quick Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div className="text-right mr-0.5 sm:mr-1.5">
            <div
              className={`text-xs sm:text-base font-extrabold font-mono-tabular ${
                state.finance.cash < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              ${state.finance.cash.toLocaleString()}
            </div>
            <div className="text-[10px] font-mono-tabular text-[var(--text-muted)]">
              <span className="sm:hidden">{netWorth !== state.finance.cash ? `NW $${netWorth.toLocaleString()}` : 'Bank'}</span>
              <span className="hidden sm:inline">Bank · NW ${netWorth.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Time Machine Undo 1 Turn"
            title="Undo 1 Turn"
            className="min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {settings.godModeEnabled && (
            <button
              type="button"
              onClick={onOpenGodMode}
              aria-label="Open God Mode"
              title="God Mode"
              className="min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenWorldNews}
            aria-label="World economy and news"
            title="World Economy"
            className="hidden sm:flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <Globe className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings and themes"
            title="Settings"
            className="min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Sub-tab Back Bar */}
      {activeTab !== 'life' && (
        <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLife}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Life
          </button>
          <span className="text-xs font-bold text-[var(--text-primary)]">{tabTitles[activeTab]}</span>
        </div>
      )}
    </header>
  );
};

export const BitLifeBottomDock: React.FC<BitLifeBottomDockProps> = ({
  state,
  settings,
  activeTab,
  onSelectTab,
  onAgeUp,
  onOpenWorldNews,
}) => {
  const [showMoreStats, setShowMoreStats] = useState(false);

  const toggleTab = (tab: NavTab) => {
    onSelectTab(activeTab === tab ? 'life' : tab);
  };

  return (
    <footer className="sticky bottom-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-hairline)] pb-safe">
      {/* Classic 4 Primary BitLife Bars + Expandable Secondary Attributes */}
      <div className="px-4 pt-2.5 pb-2 space-y-1.5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          <CompactStatRow label="Happiness" value={state.stats.happiness} />
          <CompactStatRow label="Health" value={state.stats.health} />
          <CompactStatRow label="Smarts" value={state.stats.smarts} />
          <CompactStatRow label="Looks" value={state.stats.looks} />
        </div>

        {showMoreStats && (
          <div className="pt-2 mt-1.5 border-t border-[var(--border-hairline)] space-y-1.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5">
              <CompactStatRow label="Mental" value={state.stats.mentalHealth} />
              <CompactStatRow label="Charisma" value={state.stats.charisma} />
              <CompactStatRow label="Fame" value={state.stats.fame} />
            </div>

            <button
              type="button"
              onClick={onOpenWorldNews}
              className="w-full flex items-center justify-between pt-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
            >
              <span>
                Economy: {state.world.cycle} · Inflation {state.world.inflationRate}%
              </span>
              <span className="font-semibold text-[var(--accent-primary)]">World News ›</span>
            </button>
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowMoreStats((v) => !v)}
            aria-expanded={showMoreStats}
            aria-label={showMoreStats ? 'Hide secondary stats' : 'Show secondary stats'}
            className="inline-flex items-center gap-1 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {showMoreStats ? (
              <>
                Less <ChevronDown className="w-3 h-3" />
              </>
            ) : (
              <>
                More Stats <ChevronUp className="w-3 h-3" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Iconic 5-Slot BitLife Bottom Navigation with Center Circular + Age Button */}
      <nav
        aria-label="Primary sections"
        className="grid grid-cols-5 items-end px-2 pb-2 pt-1 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50"
      >
        <button
          type="button"
          onClick={() => toggleTab('occupation')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'occupation'
              ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Occupation</span>
        </button>

        <button
          type="button"
          onClick={() => toggleTab('assets')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'assets'
              ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Assets</span>
        </button>

        {/* Central Signature Circular Age Button */}
        <div className="flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={onAgeUp}
            aria-label={settings.timeMode === 'quarterly' ? 'Advance Quarter (+3 Mo)' : 'Age Up (+1 Year)'}
            className="-mt-6 w-16 h-16 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] shadow-lg border-4 border-[var(--bg-surface)] flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.75]" />
            <span className="text-[11px] font-extrabold leading-none mt-0.5">
              {settings.timeMode === 'quarterly' ? '3 Mo' : 'Age'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleTab('relationships')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'relationships'
              ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Relationships</span>
        </button>

        <button
          type="button"
          onClick={() => toggleTab('activities')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'activities'
              ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Activities</span>
        </button>
      </nav>
    </footer>
  );
};
