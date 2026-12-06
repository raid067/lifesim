import React, { useState } from 'react';
import { Crown, GitBranch, Heart, MessageCircle, PawPrint, Users } from 'lucide-react';
import { GameState, NpcCharacter } from '../types/game';

interface RelationshipsTabProps {
  state: GameState;
  godModeEnabled: boolean;
  onOpenNpcGodMode: (npcId: string) => void;
  onInteract: (
    npcId: string,
    action:
      | 'compliment'
      | 'gift'
      | 'deep_talk'
      | 'spend_time'
      | 'insult'
      | 'ask_money'
      | 'argue'
      | 'move_in'
      | 'propose'
      | 'have_child'
      | 'breakup'
      | 'reconcile'
      | 'walk_pet'
      | 'pet_treat'
      | 'vet_visit'
  ) => void;
  onDatingApp: () => void;
  onAdoptPet: () => void;
  onAdoptChild: () => void;
}

export const RelationshipsTab: React.FC<RelationshipsTabProps> = ({
  state,
  godModeEnabled,
  onOpenNpcGodMode,
  onInteract,
  onDatingApp,
  onAdoptPet,
  onAdoptChild,
}) => {
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'tree'>('list');

  const selectedNpc: NpcCharacter | undefined = state.npcs.find((n) => n.id === selectedNpcId);
  const people = state.npcs.filter((n) => n.role !== 'Pet');
  const pets = state.npcs.filter((n) => n.role === 'Pet');
  const minorChildrenCount = people.filter((n) => n.alive && n.role === 'Child' && n.age < 18).length;
  const alivePetsCount = pets.filter((n) => n.alive).length;

  return (
    <div className="space-y-4">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'list' ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            People &amp; Pets ({state.npcs.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'tree' ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Dynasty Tree
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={state.age < 18}
            onClick={onDatingApp}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5" />
            Dating App
          </button>
          <button
            type="button"
            disabled={state.finance.cash < 300 || state.criminalRecord}
            onClick={onAdoptPet}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PawPrint className="w-3.5 h-3.5" />
            {state.criminalRecord ? 'Pet Blocked (Record)' : 'Adopt Pet ($300)'}
          </button>
          <button
            type="button"
            disabled={state.age < 21 || state.finance.cash < 5000 || state.criminalRecord}
            onClick={onAdoptChild}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            Adopt Child ($5k)
          </button>
        </div>

        {(minorChildrenCount > 0 || alivePetsCount > 0) && (
          <div className="w-full pt-2 border-t border-[var(--border-hairline)] text-[11px] text-[var(--text-muted)] font-mono-tabular">
            Annual Household Care: {minorChildrenCount > 0 ? `${minorChildrenCount} minor child ($${(minorChildrenCount * 2800).toLocaleString()}/yr)` : ''}
            {minorChildrenCount > 0 && alivePetsCount > 0 ? ' · ' : ''}
            {alivePetsCount > 0 ? `${alivePetsCount} pet ($${(alivePetsCount * 350).toLocaleString()}/yr)` : ''}
          </div>
        )}
      </div>

      {viewMode === 'tree' ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-5">
          <div>
            <h3 className="text-base font-bold">The {state.familySurname} Multi-Generational Lineage</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Generation {state.generation} · Family Reputation {state.familyReputation}/100
            </p>
          </div>

          <div className="space-y-4">
            {state.dynastyLineage.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-muted)]">Ancestors</div>
                <div className="flex flex-wrap gap-3">
                  {state.dynastyLineage.map((anc, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] min-w-[180px]">
                      <div className="text-xs text-[var(--text-muted)] font-mono-tabular">Gen {anc.generation}</div>
                      <div className="text-sm font-bold">{anc.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{anc.role} · Age {anc.age}</div>
                      <div className="text-xs font-mono-tabular text-[var(--text-muted)]">${anc.netWorth.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-muted)]">Current Generation ({state.generation})</div>
              <div className="flex flex-wrap gap-3">
                <div className="p-3.5 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] min-w-[200px]">
                  <div className="text-xs font-semibold text-[var(--accent-soft-fg)]">You · Gen {state.generation}</div>
                  <div className="text-sm font-bold">{state.name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">Age {state.age} · {state.career.title}</div>
                </div>

                {people
                  .filter((p) => p.role === 'Spouse' || p.role === 'Partner' || p.role === 'Mother' || p.role === 'Father')
                  .map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] min-w-[180px]">
                      <div className="text-xs text-[var(--text-muted)]">{p.role} {!p.alive ? '(Deceased)' : ''}</div>
                      <div className="text-sm font-bold">{p.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">Age {p.age} · Rel {p.relationship}%</div>
                    </div>
                  ))}
              </div>
            </div>

            {people.some((p) => p.role === 'Child') && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-muted)]">Heirs &amp; Children (Gen {state.generation + 1})</div>
                <div className="flex flex-wrap gap-3">
                  {people
                    .filter((p) => p.role === 'Child')
                    .map((child) => (
                      <div key={child.id} className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] min-w-[180px]">
                        <div className="text-xs text-[var(--text-muted)]">Child · Eligible Heir</div>
                        <div className="text-sm font-bold">{child.name}</div>
                        <div className="text-xs text-[var(--text-secondary)]">Age {child.age} · Rel {child.relationship}%</div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : selectedNpc ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setSelectedNpcId(null)}
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              &larr; All People
            </button>
            {godModeEnabled && (
              <button
                type="button"
                onClick={() => onOpenNpcGodMode(selectedNpc.id)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Crown className="w-3.5 h-3.5" />
                Edit
              </button>
            )}
          </div>

          <div className="space-y-1">
            <div className="text-xs text-[var(--text-muted)]">
              {selectedNpc.role} · {selectedNpc.occupation} · Age {selectedNpc.age}
            </div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold">{selectedNpc.name}</h3>
              <span className="text-sm font-mono-tabular font-bold">{selectedNpc.relationship}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className={`h-full rounded-full ${selectedNpc.relationship >= 60 ? 'bg-emerald-500' : selectedNpc.relationship >= 35 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${selectedNpc.relationship}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-secondary)] pt-1">
              Traits: {selectedNpc.traits.join(' · ')} · Respect {selectedNpc.respect}%
              {selectedNpc.livingTogether ? ' · Living Together' : ''}
            </p>
          </div>

          {selectedNpc.alive && selectedNpc.role === 'Pet' && (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'walk_pet')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Walk Pet
              </button>
              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'pet_treat')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Give Treat
              </button>
              <button
                type="button"
                disabled={state.finance.cash < 85}
                onClick={() => onInteract(selectedNpc.id, 'vet_visit')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
              >
                Vet ($85)
              </button>
            </div>
          )}

          {selectedNpc.alive && selectedNpc.role !== 'Pet' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'spend_time')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Spend Time
              </button>
              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'deep_talk')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Conversation
              </button>
              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'compliment')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Compliment
              </button>
              <button
                type="button"
                disabled={state.finance.cash < 250}
                onClick={() => onInteract(selectedNpc.id, 'gift')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
              >
                Gift ($250)
              </button>

              {(selectedNpc.role === 'Mother' ||
                selectedNpc.role === 'Father' ||
                selectedNpc.role === 'Grandmother' ||
                selectedNpc.role === 'Grandfather' ||
                selectedNpc.role === 'Spouse' ||
                selectedNpc.role === 'Partner' ||
                selectedNpc.role === 'Sibling') && (
                <button
                  type="button"
                  onClick={() => onInteract(selectedNpc.id, 'ask_money')}
                  className="col-span-2 min-h-[40px] px-3 rounded-xl text-xs font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25 cursor-pointer"
                >
                  Ask for Money
                </button>
              )}

              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'insult')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] hover:bg-rose-500/10 cursor-pointer"
              >
                Insult
              </button>
              <button
                type="button"
                onClick={() => onInteract(selectedNpc.id, 'argue')}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] hover:bg-rose-500/10 cursor-pointer"
              >
                Argue
              </button>

              {selectedNpc.role === 'Partner' && !selectedNpc.livingTogether && (
                <button
                  type="button"
                  onClick={() => onInteract(selectedNpc.id, 'move_in')}
                  className="col-span-2 min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  Move In Together
                </button>
              )}

              {selectedNpc.role === 'Ex' && (
                <button
                  type="button"
                  onClick={() => onInteract(selectedNpc.id, 'reconcile')}
                  className="col-span-2 min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25 cursor-pointer"
                >
                  Ask to Get Back Together
                </button>
              )}

              {selectedNpc.role === 'Partner' && (
                <button
                  type="button"
                  onClick={() => onInteract(selectedNpc.id, 'propose')}
                  className="col-span-2 min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                >
                  Propose Marriage
                </button>
              )}

              {(selectedNpc.role === 'Spouse' || selectedNpc.role === 'Partner') && (
                <>
                  <button
                    type="button"
                    onClick={() => onInteract(selectedNpc.id, 'have_child')}
                    className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent-soft-fg)] cursor-pointer"
                  >
                    Make Love / Baby
                  </button>
                  <button
                    type="button"
                    onClick={() => onInteract(selectedNpc.id, 'breakup')}
                    className="min-h-[40px] px-3 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] hover:bg-rose-500/10 cursor-pointer"
                  >
                    {selectedNpc.role === 'Spouse' ? 'Divorce (Splits Assets)' : 'Break Up'}
                  </button>
                </>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <MessageCircle className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Memory Log
            </div>
            {selectedNpc.memories.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No major memories recorded yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedNpc.memories.map((m, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-[var(--bg-subtle)] text-xs">
                    <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      Age {m.age} · {m.year} · {m.sentiment === 'positive' ? 'Warm Memory' : 'Grudge'}
                    </div>
                    <div className="mt-0.5 text-[var(--text-primary)]">{m.summary}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {people.map((npc) => (
            <button
              key={npc.id}
              type="button"
              onClick={() => setSelectedNpcId(npc.id)}
              className="w-full text-left p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold">
                    {npc.name} {!npc.alive && <span className="text-xs font-normal text-[var(--text-muted)]">(Deceased)</span>}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {npc.role} · Age {npc.age} · {npc.traits.join(', ')}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-mono-tabular font-bold">{npc.relationship}%</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Tap &rsaquo;</div>
                </div>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className={`h-full rounded-full ${npc.relationship >= 60 ? 'bg-emerald-500' : npc.relationship >= 35 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  style={{ width: `${npc.relationship}%` }}
                />
              </div>
            </button>
          ))}

          {pets.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-[var(--text-muted)] px-1">Pets</div>
              {pets.map((pet) => (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => setSelectedNpcId(pet.id)}
                  className="w-full text-left p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-bold">{pet.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{pet.petSpecies} · Age {pet.age}</div>
                  </div>
                  <span className="text-xs font-mono-tabular font-bold">{pet.relationship}%</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
