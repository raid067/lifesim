import React, { useState } from 'react';
import { Crown, Globe, ShieldCheck, Sliders, Users, X, Zap } from 'lucide-react';
import { COUNTRIES, SKILL_DEFINITIONS } from '../engine/worldData';
import {
  CharacterStats,
  GameState,
  Gender,
  GodModeNpcPatch,
  GodModePlayerPatch,
  GodModeWorldPatch,
  LivingCondition,
  MacroCycle,
  NpcCharacter,
  SkillId,
  SpecialTalent,
} from '../types/game';

interface GodModeModalProps {
  state: GameState;
  initialTab?: 'character' | 'wealth' | 'npcs' | 'world';
  initialNpcId?: string;
  onEditPlayer: (patch: GodModePlayerPatch) => void;
  onEditNpc: (npcId: string, patch: GodModeNpcPatch) => void;
  onEditWorld: (patch: GodModeWorldPatch) => void;
  onClose: () => void;
}

const STAT_META: { key: keyof CharacterStats; label: string; min: number; max: number }[] = [
  { key: 'health', label: 'Health', min: 0, max: 100 },
  { key: 'happiness', label: 'Happiness', min: 0, max: 100 },
  { key: 'smarts', label: 'Smarts', min: 0, max: 100 },
  { key: 'looks', label: 'Looks', min: 0, max: 100 },
  { key: 'mentalHealth', label: 'Mental Health', min: 0, max: 100 },
  { key: 'charisma', label: 'Charisma', min: 0, max: 100 },
  { key: 'fame', label: 'Fame', min: 0, max: 100 },
  { key: 'karma', label: 'Karma', min: -100, max: 100 },
];

export const GodModeModal: React.FC<GodModeModalProps> = ({
  state,
  initialTab = 'character',
  initialNpcId,
  onEditPlayer,
  onEditNpc,
  onEditWorld,
  onClose,
}) => {
  const [subTab, setSubTab] = useState<'character' | 'wealth' | 'npcs' | 'world'>(initialTab);
  const [selectedNpcId, setSelectedNpcId] = useState<string>(
    initialNpcId && state.npcs.some((n) => n.id === initialNpcId) ? initialNpcId : state.npcs[0]?.id ?? ''
  );
  const [customCashInput, setCustomCashInput] = useState<string>(String(state.finance.cash));
  const [degreeToGrant, setDegreeToGrant] = useState<string>('Computer Science');

  const selectedNpc: NpcCharacter | undefined = state.npcs.find((n) => n.id === selectedNpcId) ?? state.npcs[0];

  const tabs: { id: typeof subTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'character', label: 'Character & Stats', icon: Sliders },
    { id: 'wealth', label: 'Wealth & Skills', icon: Zap },
    { id: 'npcs', label: `NPCs (${state.npcs.length})`, icon: Users },
    { id: 'world', label: 'World Macro', icon: Globe },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="godmode-title"
    >
      <div className="w-full sm:max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2 id="godmode-title" className="text-lg font-bold">
                God Mode · Reality Editor
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Modify any stat, skill, bank balance, NPC memory, or global economic cycle instantly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close God Mode"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[var(--bg-subtle)] rounded-xl shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto pr-1 space-y-5 flex-1">
          {subTab === 'character' && (
            <div className="space-y-4">
              {/* Identity Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gm-name" className="block text-xs font-semibold mb-1">
                    Full Name
                  </label>
                  <input
                    id="gm-name"
                    type="text"
                    value={state.name}
                    onChange={(e) => onEditPlayer({ name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="gm-age" className="block text-xs font-semibold mb-1">
                      Age (0–120)
                    </label>
                    <input
                      id="gm-age"
                      type="number"
                      min={0}
                      max={120}
                      value={state.age}
                      onChange={(e) => onEditPlayer({ age: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="gm-gender" className="block text-xs font-semibold mb-1">
                      Gender
                    </label>
                    <select
                      id="gm-gender"
                      value={state.gender}
                      onChange={(e) => onEditPlayer({ gender: e.target.value as Gender })}
                      className="w-full px-2.5 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-Binary">Non-Binary</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="gm-country" className="block text-xs font-semibold mb-1">
                    Country
                  </label>
                  <select
                    id="gm-country"
                    value={state.country.code}
                    onChange={(e) => onEditPlayer({ countryCode: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="gm-talent" className="block text-xs font-semibold mb-1">
                    Special Talent
                  </label>
                  <select
                    id="gm-talent"
                    value={state.talent}
                    onChange={(e) => onEditPlayer({ talent: e.target.value as SpecialTalent })}
                    className="w-full px-2.5 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {(['None', 'Science', 'Business', 'Music', 'Acting', 'Sports', 'Combat', 'Crime'] as SpecialTalent[]).map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label htmlFor="gm-living" className="block text-xs font-semibold mb-1">
                    Living Condition
                  </label>
                  <select
                    id="gm-living"
                    value={state.livingCondition}
                    onChange={(e) => onEditPlayer({ livingCondition: e.target.value as LivingCondition })}
                    className="w-full px-2.5 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {(
                      [
                        'With Parents',
                        'Campus Dorm',
                        'Shared Apartment',
                        'Private Rental',
                        'Owned Home',
                        'Luxury Estate',
                        'Van-Life',
                        'Off-Grid Homestead',
                        'Homeless Shelter',
                      ] as LivingCondition[]
                    ).map((lc) => (
                      <option key={lc} value={lc}>
                        {lc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Traits & Status Flags */}
              <div className="flex flex-wrap items-center gap-3 py-2 border-y border-[var(--border-hairline)]">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.vampire}
                    onChange={(e) => onEditPlayer({ vampire: e.target.checked })}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                  Vampire Immortality
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.glasses}
                    onChange={(e) => onEditPlayer({ glasses: e.target.checked })}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                  Wear Glasses
                </label>
                {state.prisonYearsLeft > 0 && (
                  <button
                    type="button"
                    onClick={() => onEditPlayer({ prisonRelease: true })}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Pardon &amp; Release From Prison
                  </button>
                )}
              </div>

              {/* All 8 Attributes */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">All 8 Character Attributes</span>
                  <button
                    type="button"
                    onClick={() => onEditPlayer({ maxAllStats: true })}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                  >
                    Max All 8 Stats (100%)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STAT_META.map((s) => (
                    <div key={s.key} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{s.label}</span>
                        <span className="font-mono-tabular font-bold">{state.stats[s.key]}</span>
                      </div>
                      <input
                        type="range"
                        min={s.min}
                        max={s.max}
                        value={state.stats[s.key]}
                        aria-label={`God mode ${s.label}`}
                        onChange={(e) => onEditPlayer({ stats: { [s.key]: Number(e.target.value) } })}
                        className="w-full accent-[var(--accent-primary)]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {subTab === 'wealth' && (
            <div className="space-y-4">
              {/* Cash & Credit */}
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">Current Liquid Cash</div>
                    <div className="text-xl font-bold font-mono-tabular">${state.finance.cash.toLocaleString()}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onEditPlayer({ cashDelta: 10000 });
                        setCustomCashInput(String(state.finance.cash + 10000));
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      +$10K
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEditPlayer({ cashDelta: 1000000 });
                        setCustomCashInput(String(state.finance.cash + 1000000));
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      +$1M
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEditPlayer({ cashDelta: 100000000 });
                        setCustomCashInput(String(state.finance.cash + 100000000));
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                    >
                      +$100M
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="gm-cash-set" className="text-xs font-semibold">
                    Exact Cash ($):
                  </label>
                  <input
                    id="gm-cash-set"
                    type="number"
                    value={customCashInput}
                    onChange={(e) => setCustomCashInput(e.target.value)}
                    className="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg text-sm font-mono-tabular bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Number(customCashInput);
                      if (!Number.isNaN(val)) onEditPlayer({ cash: val });
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                  >
                    Set Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditPlayer({ clearAllDebt: true })}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Clear All Debt
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold">Credit Score</span>
                    <span className="font-mono-tabular font-bold">{state.finance.creditScore} / 850</span>
                  </div>
                  <input
                    type="range"
                    min={300}
                    max={850}
                    value={state.finance.creditScore}
                    aria-label="God mode credit score"
                    onChange={(e) => onEditPlayer({ creditScore: Number(e.target.value) })}
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
              </div>

              {/* Grant Degrees */}
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-2">
                <div className="text-xs font-bold">Instant Academic Credentials</div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={degreeToGrant}
                    onChange={(e) => setDegreeToGrant(e.target.value)}
                    aria-label="Degree to grant"
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                  >
                    {[
                      'High School Diploma',
                      'Computer Science',
                      'Artificial Intelligence & Data Science',
                      'Finance & Economics',
                      'Medicine',
                      'Law',
                      'Medical School',
                      'Law School',
                      'Business School (MBA)',
                    ].map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onEditPlayer({ grantDegree: degreeToGrant })}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                  >
                    Grant Credential
                  </button>
                </div>
              </div>

              {/* Skills Editor */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">All 20 Skills (0–100)</span>
                  <button
                    type="button"
                    onClick={() => onEditPlayer({ maxAllSkills: true })}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                  >
                    Master All 20 Skills (100)
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SKILL_DEFINITIONS.map((sk) => (
                    <div key={sk.id} className="p-2.5 rounded-xl border border-[var(--border-hairline)] space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{sk.name}</span>
                        <span className="font-mono-tabular font-bold">{state.skills[sk.id]}/100</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={state.skills[sk.id]}
                        aria-label={`God mode skill ${sk.name}`}
                        onChange={(e) => onEditPlayer({ skillOverrides: { [sk.id]: Number(e.target.value) } as Partial<Record<SkillId, number>> })}
                        className="w-full accent-[var(--accent-primary)]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {subTab === 'npcs' && (
            <div className="space-y-4">
              {state.npcs.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-6 text-center">No NPCs in this life yet.</p>
              ) : (
                <>
                  <div>
                    <label htmlFor="gm-npc-select" className="block text-xs font-semibold mb-1">
                      Select Person or Pet to Edit
                    </label>
                    <select
                      id="gm-npc-select"
                      value={selectedNpc?.id ?? ''}
                      onChange={(e) => setSelectedNpcId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                    >
                      {state.npcs.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} ({n.role} · Age {n.age} · {n.alive ? `Rel ${n.relationship}%` : 'Deceased'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedNpc && (
                    <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-subtle)]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="gm-npc-name" className="block text-xs font-semibold mb-1">
                            NPC Name
                          </label>
                          <input
                            id="gm-npc-name"
                            type="text"
                            value={selectedNpc.name}
                            onChange={(e) => onEditNpc(selectedNpc.id, { name: e.target.value })}
                            className="w-full px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label htmlFor="gm-npc-age" className="block text-xs font-semibold mb-1">
                              Age
                            </label>
                            <input
                              id="gm-npc-age"
                              type="number"
                              min={0}
                              max={130}
                              value={selectedNpc.age}
                              onChange={(e) => onEditNpc(selectedNpc.id, { age: Number(e.target.value) })}
                              className="w-full px-3 py-1.5 rounded-lg text-sm font-mono-tabular bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={() => onEditNpc(selectedNpc.id, { alive: !selectedNpc.alive })}
                              className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                                selectedNpc.alive
                                  ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                  : 'bg-rose-600 text-white'
                              }`}
                            >
                              {selectedNpc.alive ? 'Alive' : 'Resurrect'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(
                          [
                            { key: 'relationship', label: 'Relationship' },
                            { key: 'respect', label: 'Respect' },
                            { key: 'smarts', label: 'Smarts' },
                            { key: 'looks', label: 'Looks' },
                            { key: 'craziness', label: 'Craziness' },
                            { key: 'wealth', label: 'Wealth' },
                          ] as const
                        ).map((field) => (
                          <div key={field.key} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold">{field.label}</span>
                              <span className="font-mono-tabular font-bold">{selectedNpc[field.key]}%</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={selectedNpc[field.key]}
                              aria-label={`NPC ${field.label}`}
                              onChange={(e) => onEditNpc(selectedNpc.id, { [field.key]: Number(e.target.value) })}
                              className="w-full accent-[var(--accent-primary)]"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                        <span className="text-xs text-[var(--text-muted)]">
                          Traits: {selectedNpc.traits.join(', ')} · {selectedNpc.memories.length} memories
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onEditNpc(selectedNpc.id, { relationship: 100, respect: 100, craziness: 0 })}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                          >
                            Max Devotion
                          </button>
                          {selectedNpc.memories.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onEditNpc(selectedNpc.id, { clearMemories: true })}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-surface)] cursor-pointer"
                            >
                              Wipe Memories
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {subTab === 'world' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-bold">Override Macro-Economic Cycle</div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['Boom', 'Expansion', 'Stagnation', 'Recession', 'Depression'] as MacroCycle[]).map((cyc) => (
                    <button
                      key={cyc}
                      type="button"
                      onClick={() => onEditWorld({ cycle: cyc })}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        state.world.cycle === cyc
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-fg)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {cyc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">Inflation Rate (CPI)</span>
                    <span className="font-mono-tabular font-bold">{state.world.inflationRate}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.5}
                    value={state.world.inflationRate}
                    aria-label="World inflation rate"
                    onChange={(e) => onEditWorld({ inflationRate: Number(e.target.value) })}
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">Central Bank Interest Rate</span>
                    <span className="font-mono-tabular font-bold">{state.world.interestRate}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.5}
                    value={state.world.interestRate}
                    aria-label="World interest rate"
                    onChange={(e) => onEditWorld({ interestRate: Number(e.target.value) })}
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">AI Boom Index</span>
                    <span className="font-mono-tabular font-bold">{state.world.aiBoomIndex}/100</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={state.world.aiBoomIndex}
                    aria-label="World AI boom index"
                    onChange={(e) => onEditWorld({ aiBoomIndex: Number(e.target.value) })}
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">Housing Crunch Index</span>
                    <span className="font-mono-tabular font-bold">{state.world.housingCrisisIndex}/100</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={state.world.housingCrisisIndex}
                    aria-label="World housing crunch index"
                    onChange={(e) => onEditWorld({ housingCrisisIndex: Number(e.target.value) })}
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() =>
                    onEditWorld({
                      cycle: 'Boom',
                      aiBoomIndex: 98,
                      inflationRate: 2.0,
                      interestRate: 2.5,
                      addTrend: {
                        id: 'trend_ai_boom',
                        label: 'AI & Robotics Boom',
                        description: 'Frontier AI adoption is boosting tech salaries and startup valuations.',
                        category: 'tech',
                        impactHint: '+Tech Pay & AI Stocks',
                        turnsRemaining: 6,
                      },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Trigger Golden AI Boom
                </button>
                <button
                  type="button"
                  onClick={() => onEditWorld({ clearTrends: true })}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  Clear Active World Shifts
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
