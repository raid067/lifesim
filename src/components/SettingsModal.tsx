import React from 'react';
import { Crown, X, Globe, Volume2, VolumeX, Skull } from 'lucide-react';
import { GameSettings, GameState, ThemeMode } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  state: GameState;
  onUpdateSettings: (next: GameSettings) => void;
  onOpenGodMode: () => void;
  onSurrenderLife: () => void;
  onReturnToTitle: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  state,
  onUpdateSettings,
  onOpenGodMode,
  onSurrenderLife,
  onReturnToTitle,
  onClose,
}) => {
  const themes: { id: ThemeMode; label: string }[] = [
    { id: 'light', label: 'Crisp Light' },
    { id: 'dark', label: 'Slate Dark' },
    { id: 'oled', label: 'OLED Black' },
    { id: 'paper', label: 'Retro Paper' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full sm:max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-t-3xl sm:rounded-2xl p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-lg font-bold">Chronicle Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Selector */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Appearance Theme</div>
          <div className="grid grid-cols-2 gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: t.id })}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                  settings.theme === t.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time & Content Toggles */}
        <div className="space-y-3 border-y border-[var(--border-hairline)] py-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Time Mode</div>
              <div className="text-xs text-[var(--text-muted)]">Annual or Quarterly seasons</div>
            </div>
            <div className="flex gap-1 p-1 bg-[var(--bg-subtle)] rounded-lg">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, timeMode: 'annual' })}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  settings.timeMode === 'annual' ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                Annual
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, timeMode: 'quarterly' })}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  settings.timeMode === 'quarterly' ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                Quarterly
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
            className="w-full flex items-center justify-between py-1.5 text-sm font-medium cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              Sound Effects
            </span>
            <span className="text-xs font-semibold text-[var(--accent-primary)]">
              {settings.soundEnabled ? 'On' : 'Muted'}
            </span>
          </button>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium">Supernatural / Occult Mode</span>
            <input
              type="checkbox"
              checked={settings.supernaturalMode}
              onChange={(e) => onUpdateSettings({ ...settings, supernaturalMode: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium">PG-13 / Streamer Mode</span>
            <input
              type="checkbox"
              checked={settings.pg13Mode}
              onChange={(e) => onUpdateSettings({ ...settings, pg13Mode: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" />
              God Mode (Reality Editor)
            </span>
            <input
              type="checkbox"
              checked={settings.godModeEnabled}
              onChange={(e) => onUpdateSettings({ ...settings, godModeEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
          </label>
        </div>

        <div className="text-xs text-[var(--text-muted)]">
          Seed: <span className="font-mono-tabular font-semibold">{state.seed}</span> · All 14+ Special Careers &amp; Expansions Unlocked
        </div>

        <div className="space-y-2">
          {settings.godModeEnabled && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGodMode();
              }}
              className="w-full min-h-[42px] rounded-xl text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              Open God Mode Editor
            </button>
          )}
          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full min-h-[42px] rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            Main Menu (Saves Progress)
          </button>
          <button
            type="button"
            onClick={onSurrenderLife}
            className="w-full min-h-[42px] rounded-xl text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Skull className="w-3.5 h-3.5" />
            End Current Life &amp; View Legacy
          </button>
        </div>
      </div>
    </div>
  );
};

export const WorldNewsModal: React.FC<{ state: GameState; onClose: () => void }> = ({ state, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-news-title"
    >
      <div className="w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-t-3xl sm:rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[var(--accent-primary)]" />
            <h2 id="world-news-title" className="text-lg font-bold">World Economy &amp; Global Trends</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close world news"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[var(--bg-subtle)] p-4 rounded-xl text-xs">
          <div>
            <div className="text-[var(--text-muted)]">Macro Cycle</div>
            <div className="font-bold text-sm">{state.world.cycle}</div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Inflation CPI</div>
            <div className="font-mono-tabular font-bold text-sm">{state.world.inflationRate}%</div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Interest Rate</div>
            <div className="font-mono-tabular font-bold text-sm">{state.world.interestRate}%</div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">AI Boom Index</div>
            <div className="font-mono-tabular font-bold text-sm">{state.world.aiBoomIndex}/100</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Active World Shifts</div>
          {state.world.activeTrends.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Global markets are currently operating within baseline norms.</p>
          ) : (
            state.world.activeTrends.map((t) => (
              <div key={t.id} className="p-3.5 rounded-xl border border-[var(--border-hairline)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{t.label}</span>
                  <span className="text-xs font-mono-tabular text-[var(--accent-primary)]">{t.impactHint}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{t.description}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
