import React, { useEffect, useRef, useState } from 'react';
import {
  adoptChild,
  advanceTurn,
  applyForJob,
  applyGodModeNpc,
  applyGodModePlayer,
  applyGodModeWorld,
  askForPromotion,
  askForRaise,
  bidMuseumArtifact,
  buildTombstone,
  buyLuxuryItem,
  buyProperty,
  buyVehicle,
  continueAsHeir,
  contribute401k,
  createCharacter,
  CreateCharacterOptions,
  dismissOutcome,
  dropOutEducation,
  enrollEducation,
  foundBusiness,
  interactClassmate,
  interactCoworker,
  interactWithNpc,
  joinSchoolClub,
  kissUpSupervisor,
  networkAtWork,
  performActivity,
  raiseBusinessRoundOrIpo,
  renovateProperty,
  repairVehicle,
  repayDebt,
  resignFromJob,
  resolveMiniGameResult,
  resolveStoryletChoice,
  retireFromJob,
  sellLuxuryItem,
  sellProperty,
  sellVehicle,
  setWillBeneficiary,
  skipSchool,
  studyHarder,
  takePersonalLoan,
  takeSickDay,
  togglePropertyRent,
  tradePortfolioAsset,
  trainSkill,
  workHarder,
} from './engine/simulation';
import {
  CustomModStorylet,
  GameSettings,
  GameState,
  NavTab,
  TombstoneRecord,
} from './types/game';
import {
  loadActiveSave,
  loadCustomMods,
  loadSettings,
  loadTombstones,
  loadUndoStack,
  saveActiveGame,
  saveCustomMods,
  saveSettings,
  saveTombstone,
  saveUndoStack,
} from './utils/storage';
import { playSfx } from './utils/audio';
import { TitleScreen } from './components/TitleScreen';
import { BitLifeBottomDock, BitLifeHeader } from './components/TopHud';
import { LifeFeedTab } from './components/LifeFeedTab';
import { OccupationTab } from './components/OccupationTab';
import { AssetsTab } from './components/AssetsTab';
import { RelationshipsTab } from './components/RelationshipsTab';
import { ActivitiesTab } from './components/ActivitiesTab';
import { OutcomeModal, StoryletModal } from './components/StoryletModal';
import { MiniGameModal } from './components/MiniGameModal';
import { LegacyScreen } from './components/LegacyScreen';
import { SettingsModal, WorldNewsModal } from './components/SettingsModal';
import { GodModeModal } from './components/GodModeModal';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [savedLife, setSavedLife] = useState<GameState | null>(() => loadActiveSave());
  const [undoStack, setUndoStack] = useState<GameState[]>(() => loadUndoStack());
  const [tombstones, setTombstones] = useState<TombstoneRecord[]>(() => loadTombstones());
  const [customMods, setCustomMods] = useState<CustomModStorylet[]>(() => loadCustomMods());

  const [activeState, setActiveState] = useState<GameState | null>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return loadActiveSave() ?? createCharacter({ seed: 'CHRONO-AUTO' });
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<NavTab>('life');
  const mainRef = useRef<HTMLElement | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showWorldNews, setShowWorldNews] = useState(false);
  const [godModeTarget, setGodModeTarget] = useState<{ open: boolean; tab?: 'character' | 'wealth' | 'npcs' | 'world'; npcId?: string }>({ open: false });
  const [latestTombstone, setLatestTombstone] = useState<TombstoneRecord | null>(null);

  useEffect(() => {
    if (activeTab !== 'life') {
      if (mainRef.current) mainRef.current.scrollTop = 0;
      window.scrollTo(0, 0);
    }
  }, [activeTab]);

  // Sync theme on documentElement (Tailwind v4 .dark + data-theme CSS variables)
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    if (settings.theme === 'dark' || settings.theme === 'oled') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  // Sync document.body.dataset.state for accessibility & testing
  useEffect(() => {
    if (!activeState) {
      document.body.dataset.state = 'title';
    } else if (!activeState.alive) {
      document.body.dataset.state = 'gameover';
    } else if (showSettings || showWorldNews || godModeTarget.open) {
      document.body.dataset.state = 'paused';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [activeState, showSettings, showWorldNews, godModeTarget.open]);

  // Persist active state
  useEffect(() => {
    if (activeState) {
      saveActiveGame(activeState);
      setSavedLife(activeState);
    }
  }, [activeState]);

  // Keyboard shortcuts: Enter/Space on Title starts game, Escape toggles Settings/Modals
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inInput) return;

      if (!activeState && (e.key === 'Enter' || e.key === ' ')) {
        const startBtn = document.querySelector<HTMLButtonElement>('[data-start="true"]');
        if (startBtn) {
          e.preventDefault();
          startBtn.click();
        }
      } else if (activeState && activeState.alive && e.key === 'Escape') {
        if (godModeTarget.open) setGodModeTarget({ open: false });
        else if (showWorldNews) setShowWorldNews(false);
        else setShowSettings((s) => !s);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeState, showWorldNews, godModeTarget.open]);

  const commitTransition = (next: GameState, pushUndo = false) => {
    if (pushUndo && activeState) {
      const nextUndo = [...undoStack, activeState].slice(-6);
      setUndoStack(nextUndo);
      saveUndoStack(nextUndo);
    }
    if (!next.alive && activeState?.alive) {
      const tomb = buildTombstone(next);
      setLatestTombstone(tomb);
      setTombstones(saveTombstone(tomb));
      playSfx('alert', settings.soundEnabled);
    }
    setActiveState(next);
  };

  const handleStartNewLife = (opts: CreateCharacterOptions) => {
    const fresh = createCharacter(opts);
    setUndoStack([]);
    saveUndoStack([]);
    setLatestTombstone(null);
    setActiveTab('life');
    setActiveState(fresh);
    playSfx('positive', settings.soundEnabled);
  };

  const handleContinueSaved = () => {
    if (!savedLife) return;
    setLatestTombstone(savedLife.alive ? null : buildTombstone(savedLife));
    setActiveTab('life');
    setActiveState(savedLife);
    playSfx('tap', settings.soundEnabled);
  };

  const handleAgeUp = () => {
    if (!activeState || !activeState.alive) return;
    setActiveTab('life');
    playSfx('age', settings.soundEnabled);
    const next = advanceTurn(activeState, settings.timeMode, settings.supernaturalMode, customMods);
    commitTransition(next, true);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    const nextStack = undoStack.slice(0, -1);
    setUndoStack(nextStack);
    saveUndoStack(nextStack);
    setActiveState(prev);
    playSfx('tap', settings.soundEnabled);
  };

  const handleSurrenderLife = () => {
    if (!activeState || !activeState.alive) return;
    const dead: GameState = {
      ...activeState,
      alive: false,
      causeOfDeath: 'Retired From Chronicle',
      stats: { ...activeState.stats, health: 0 },
      activeStorylet: null,
      activeMiniGame: null,
    };
    setShowSettings(false);
    setGodModeTarget({ open: false });
    commitTransition(dead);
  };

  if (!activeState) {
    return (
      <TitleScreen
        hasSavedLife={Boolean(savedLife && savedLife.alive)}
        savedLifeSummary={savedLife ? `${savedLife.name}, Age ${savedLife.age}` : undefined}
        tombstones={tombstones}
        settings={settings}
        onContinueSaved={handleContinueSaved}
        onStartNewLife={handleStartNewLife}
        onUpdateSettings={setSettings}
      />
    );
  }

  if (!activeState.alive) {
    const tomb = latestTombstone ?? buildTombstone(activeState);
    return (
      <LegacyScreen
        tombstone={tomb}
        deadState={activeState}
        onContinueAsHeir={(heirId) => {
          const heir = continueAsHeir(activeState, heirId);
          setUndoStack([]);
          saveUndoStack([]);
          setLatestTombstone(null);
          setActiveTab('life');
          setActiveState(heir);
          playSfx('positive', settings.soundEnabled);
        }}
        onReplaySeed={() => handleStartNewLife({ seed: activeState.seed, countryCode: activeState.country.code, gender: activeState.gender, talent: activeState.talent })}
        onNewLife={() => handleStartNewLife({})}
      />
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Focused Centered BitLife Console Frame */}
      <div className="flex-1 w-full max-w-2xl mx-auto bg-[var(--bg-surface)] sm:border-x sm:border-[var(--border-hairline)] flex flex-col h-full overflow-hidden shadow-xs">
        <BitLifeHeader
          state={activeState}
          settings={settings}
          activeTab={activeTab}
          canUndo={undoStack.length > 0}
          onBackToLife={() => setActiveTab('life')}
          onUndo={handleUndo}
          onOpenWorldNews={() => setShowWorldNews(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenGodMode={() => setGodModeTarget({ open: true, tab: 'character' })}
        />

        <main ref={mainRef} className="flex-1 overflow-y-auto">
          {activeTab === 'life' && <LifeFeedTab state={activeState} pg13Mode={settings.pg13Mode} />}

          {activeTab === 'occupation' && (
            <div className="p-4">
              <OccupationTab
                state={activeState}
                onEnroll={(tier, major) => {
                  commitTransition(enrollEducation(activeState, tier, major));
                  playSfx('positive', settings.soundEnabled);
                }}
                onDropOut={() => {
                  commitTransition(dropOutEducation(activeState));
                  playSfx('tap', settings.soundEnabled);
                }}
                onStudyHarder={() => {
                  commitTransition(studyHarder(activeState));
                  playSfx('positive', settings.soundEnabled);
                }}
                onJoinClub={(club) => {
                  commitTransition(joinSchoolClub(activeState, club));
                  playSfx('positive', settings.soundEnabled);
                }}
                onSkipSchool={() => {
                  const next = skipSchool(activeState);
                  commitTransition(next);
                  playSfx(next.pendingOutcome?.tone === 'bad' ? 'alert' : 'positive', settings.soundEnabled);
                }}
                onInteractClassmate={(act) => {
                  const next = interactClassmate(activeState, act);
                  commitTransition(next);
                  playSfx(next.pendingOutcome?.tone === 'bad' ? 'alert' : 'positive', settings.soundEnabled);
                }}
                onUpdateStudyEffort={(effort) =>
                  commitTransition({ ...activeState, education: { ...activeState.education, studyEffort: effort } })
                }
                onToggleAiTutor={() =>
                  commitTransition({
                    ...activeState,
                    education: { ...activeState.education, aiTutorActive: !activeState.education.aiTutorActive },
                  })
                }
                onApplyJob={(jobId) => {
                  commitTransition(applyForJob(activeState, jobId));
                  playSfx('cash', settings.soundEnabled);
                }}
                onWorkHarder={() => {
                  commitTransition(workHarder(activeState));
                  playSfx('positive', settings.soundEnabled);
                }}
                onKissUpSupervisor={() => {
                  const next = kissUpSupervisor(activeState);
                  commitTransition(next);
                  playSfx(next.pendingOutcome?.tone === 'bad' ? 'alert' : 'positive', settings.soundEnabled);
                }}
                onAskPromotion={() => {
                  const next = askForPromotion(activeState);
                  commitTransition(next);
                  playSfx(next.pendingOutcome?.tone === 'good' ? 'victory' : 'alert', settings.soundEnabled);
                }}
                onAskRaise={() => {
                  const next = askForRaise(activeState);
                  commitTransition(next);
                  playSfx(next.pendingOutcome?.tone === 'good' ? 'cash' : 'alert', settings.soundEnabled);
                }}
                onTakeSickDay={() => {
                  commitTransition(takeSickDay(activeState));
                  playSfx('positive', settings.soundEnabled);
                }}
                onNetwork={() => {
                  commitTransition(networkAtWork(activeState));
                  playSfx('positive', settings.soundEnabled);
                }}
                onRetire={() => {
                  commitTransition(retireFromJob(activeState));
                  playSfx('victory', settings.soundEnabled);
                }}
                onInteractCoworker={(act) => {
                  const next = interactCoworker(activeState, act);
                  commitTransition(next);
                  playSfx(next.pendingOutcome?.tone === 'bad' ? 'alert' : 'tap', settings.soundEnabled);
                }}
                onUpdateWorkHours={(hours) =>
                  commitTransition({ ...activeState, career: { ...activeState.career, workHours: hours } })
                }
                onToggleAiCopilot={() =>
                  commitTransition({
                    ...activeState,
                    career: { ...activeState.career, aiCopilotActive: !activeState.career.aiCopilotActive },
                  })
                }
                onQuitJob={() => {
                  commitTransition(resignFromJob(activeState));
                  playSfx('tap', settings.soundEnabled);
                }}
                onFoundBusiness={(name, industry, capital) => {
                  commitTransition(foundBusiness(activeState, name, industry, capital));
                  playSfx('cash', settings.soundEnabled);
                }}
                onBusinessRound={(act) => {
                  commitTransition(raiseBusinessRoundOrIpo(activeState, act));
                  playSfx('victory', settings.soundEnabled);
                }}
                onTrainSkill={(skillId) => {
                  commitTransition(trainSkill(activeState, skillId));
                  playSfx('positive', settings.soundEnabled);
                }}
                onFameAction={(action) => {
                  commitTransition(performActivity(activeState, action));
                  playSfx('positive', settings.soundEnabled);
                }}
              />
            </div>
          )}

          {activeTab === 'assets' && (
            <div className="p-4">
              <AssetsTab
                state={activeState}
                onTradeAsset={(assetId, delta) => {
                  commitTransition(tradePortfolioAsset(activeState, assetId, delta));
                  playSfx('cash', settings.soundEnabled);
                }}
                onBuyProperty={(idx, mortgage) => {
                  commitTransition(buyProperty(activeState, idx, mortgage));
                  playSfx('cash', settings.soundEnabled);
                }}
                onSellProperty={(propId) => {
                  commitTransition(sellProperty(activeState, propId));
                  playSfx('cash', settings.soundEnabled);
                }}
                onToggleRent={(propId) => commitTransition(togglePropertyRent(activeState, propId))}
                onBuyVehicle={(idx) => {
                  commitTransition(buyVehicle(activeState, idx));
                  playSfx('cash', settings.soundEnabled);
                }}
                onSellVehicle={(vehId) => {
                  commitTransition(sellVehicle(activeState, vehId));
                  playSfx('cash', settings.soundEnabled);
                }}
                onBuyLuxuryItem={(idx) => {
                  commitTransition(buyLuxuryItem(activeState, idx));
                  playSfx('cash', settings.soundEnabled);
                }}
                onSellLuxuryItem={(itemId) => {
                  commitTransition(sellLuxuryItem(activeState, itemId));
                  playSfx('cash', settings.soundEnabled);
                }}
                onBidArtifact={(idx) => {
                  commitTransition(bidMuseumArtifact(activeState, idx));
                  playSfx('cash', settings.soundEnabled);
                }}
                onToggleCpa={() =>
                  commitTransition({ ...activeState, finance: { ...activeState.finance, cpaHired: !activeState.finance.cpaHired } })
                }
                onToggleAiBot={() =>
                  commitTransition({
                    ...activeState,
                    finance: { ...activeState.finance, aiTradingBotActive: !activeState.finance.aiTradingBotActive },
                  })
                }
                onToggleInsurance={(kind) =>
                  commitTransition({
                    ...activeState,
                    finance: {
                      ...activeState.finance,
                      insuranceHealth: kind === 'health' ? !activeState.finance.insuranceHealth : activeState.finance.insuranceHealth,
                      insuranceLife: kind === 'life' ? !activeState.finance.insuranceLife : activeState.finance.insuranceLife,
                    },
                  })
                }
                onRepayDebt={(kind) => {
                  commitTransition(repayDebt(activeState, kind));
                  playSfx('cash', settings.soundEnabled);
                }}
                onTakeLoan={(amount) => {
                  commitTransition(takePersonalLoan(activeState, amount));
                  playSfx('cash', settings.soundEnabled);
                }}
                onContribute401k={(amount) => {
                  commitTransition(contribute401k(activeState, amount));
                  playSfx('cash', settings.soundEnabled);
                }}
                onRenovateProperty={(propId) => {
                  commitTransition(renovateProperty(activeState, propId));
                  playSfx('cash', settings.soundEnabled);
                }}
                onRepairVehicle={(vehId) => {
                  commitTransition(repairVehicle(activeState, vehId));
                  playSfx('cash', settings.soundEnabled);
                }}
                onSetWill={(beneficiary) => {
                  commitTransition(setWillBeneficiary(activeState, beneficiary));
                  playSfx('tap', settings.soundEnabled);
                }}
              />
            </div>
          )}

          {activeTab === 'relationships' && (
            <div className="p-4">
              <RelationshipsTab
                state={activeState}
                godModeEnabled={settings.godModeEnabled}
                onOpenNpcGodMode={(npcId) => setGodModeTarget({ open: true, tab: 'npcs', npcId })}
                onInteract={(npcId, action) => {
                  commitTransition(interactWithNpc(activeState, npcId, action));
                  playSfx(action === 'argue' || action === 'breakup' ? 'alert' : 'positive', settings.soundEnabled);
                }}
                onDatingApp={() => {
                  commitTransition(performActivity(activeState, 'dating_app'));
                  playSfx('positive', settings.soundEnabled);
                }}
                onAdoptPet={() => {
                  commitTransition(performActivity(activeState, 'adopt_pet'));
                  playSfx('positive', settings.soundEnabled);
                }}
                onAdoptChild={() => {
                  commitTransition(adoptChild(activeState));
                  playSfx('positive', settings.soundEnabled);
                }}
              />
            </div>
          )}

          {activeTab === 'activities' && (
            <div className="p-4">
              <ActivitiesTab
                state={activeState}
                customMods={customMods}
                onActivity={(id, param) => {
                  commitTransition(performActivity(activeState, id, param));
                  playSfx('tap', settings.soundEnabled);
                }}
                onTriggerMiniGame={(type) => commitTransition({ ...activeState, activeMiniGame: type })}
                onOpenWorldNews={() => setShowWorldNews(true)}
                onSaveMod={(mod) => {
                  const next = [mod, ...customMods];
                  setCustomMods(next);
                  saveCustomMods(next);
                  playSfx('positive', settings.soundEnabled);
                }}
              />
            </div>
          )}
        </main>

        <BitLifeBottomDock
          state={activeState}
          settings={settings}
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            playSfx('tap', settings.soundEnabled);
          }}
          onAgeUp={handleAgeUp}
          onOpenWorldNews={() => setShowWorldNews(true)}
        />
      </div>

      {/* Annual / Causal Storylet Decision Modal */}
      {activeState.activeStorylet && !activeState.activeMiniGame && (
        <StoryletModal
          storylet={activeState.activeStorylet}
          age={activeState.age}
          pg13Mode={settings.pg13Mode}
          onSelectChoice={(choiceId) => {
            const next = resolveStoryletChoice(activeState, choiceId);
            commitTransition(next);
            playSfx(next.pendingOutcome?.tone === 'bad' ? 'alert' : 'positive', settings.soundEnabled);
          }}
        />
      )}

      {/* BitLife Signature Two-Step Outcome Modal ("Okay") */}
      {activeState.pendingOutcome && !activeState.activeStorylet && !activeState.activeMiniGame && (
        <OutcomeModal
          outcome={activeState.pendingOutcome}
          pg13Mode={settings.pg13Mode}
          onDismiss={() => {
            commitTransition(dismissOutcome(activeState));
            playSfx('tap', settings.soundEnabled);
          }}
        />
      )}

      {/* Interactive Mini-Game Modal */}
      {activeState.activeMiniGame && (
        <MiniGameModal
          type={activeState.activeMiniGame}
          onComplete={(won) => {
            const next = resolveMiniGameResult(activeState, activeState.activeMiniGame!, won);
            commitTransition(next);
            playSfx(won ? 'victory' : 'alert', settings.soundEnabled);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          state={activeState}
          onUpdateSettings={setSettings}
          onOpenGodMode={() => setGodModeTarget({ open: true, tab: 'character' })}
          onSurrenderLife={handleSurrenderLife}
          onReturnToTitle={() => {
            setShowSettings(false);
            setActiveState(null);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {godModeTarget.open && settings.godModeEnabled && (
        <GodModeModal
          state={activeState}
          initialTab={godModeTarget.tab}
          initialNpcId={godModeTarget.npcId}
          onEditPlayer={(patch) => commitTransition(applyGodModePlayer(activeState, patch))}
          onEditNpc={(npcId, patch) => commitTransition(applyGodModeNpc(activeState, npcId, patch))}
          onEditWorld={(patch) => commitTransition(applyGodModeWorld(activeState, patch))}
          onClose={() => setGodModeTarget({ open: false })}
        />
      )}

      {showWorldNews && <WorldNewsModal state={activeState} onClose={() => setShowWorldNews(false)} />}
    </div>
  );
}
