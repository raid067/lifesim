import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adoptChild,
  advanceTurn,
  applyForJob,
  applyGodModeNpc,
  applyGodModePlayer,
  applyGodModeWorld,
  askForPromotion,
  askForRaise,
  buildTombstone,
  buyLuxuryItem,
  buyProperty,
  buyVehicle,
  calculateNetWorth,
  continueAsHeir,
  contribute401k,
  createCharacter,
  dismissOutcome,
  dropOutEducation,
  enrollEducation,
  foundBusiness,
  interactClassmate,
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
  tradePortfolioAsset,
  trainSkill,
  workHarder,
} from './simulation';
import { CAREER_CATALOG } from './worldData';
import { CORE_STORYLETS, getLifeStage } from './storylets';
import { formatChronicleCopy } from '../utils/text';

test('deterministic seeded character creation produces identical initial state', () => {
  const a = createCharacter({ seed: 'CHRONO-2026', countryCode: 'US', gender: 'Female', talent: 'Science' });
  const b = createCharacter({ seed: 'CHRONO-2026', countryCode: 'US', gender: 'Female', talent: 'Science' });

  assert.equal(a.name, b.name);
  assert.equal(a.city, b.city);
  assert.deepEqual(a.stats, b.stats);
  assert.equal(a.skills.coding, 15);
});

test('annual and quarterly progression advance age and season accurately', () => {
  let state = createCharacter({ seed: 'TIME-100', countryCode: 'JP' });
  assert.equal(state.age, 0);
  assert.equal(state.quarterIndex, 0);

  // Annual step
  const annualNext = advanceTurn(state, 'annual', false, []);
  assert.equal(annualNext.age, 1);

  // Quarterly steps: 4 turns = 1 year
  let qState = createCharacter({ seed: 'TIME-100', countryCode: 'JP' });
  qState = advanceTurn(qState, 'quarterly', false, []);
  assert.equal(qState.age, 0);
  assert.equal(qState.quarterIndex, 1);
  qState = advanceTurn(qState, 'quarterly', false, []);
  qState = advanceTurn(qState, 'quarterly', false, []);
  assert.equal(qState.age, 0);
  assert.equal(qState.quarterIndex, 3);
  qState = advanceTurn(qState, 'quarterly', false, []);
  assert.equal(qState.age, 1);
  assert.equal(qState.quarterIndex, 0);
  assert.equal(qState.history.filter((h) => h.age === 0).length, 1);
});

test('NPC interaction records persistent memory log and updates relationship', () => {
  const state = createCharacter({ seed: 'NPC-MEM', countryCode: 'GB' });
  const mother = state.npcs.find((n) => n.role === 'Mother');
  assert.ok(mother);

  const initialRel = mother.relationship;
  const gifted = interactWithNpc({ ...state, finance: { ...state.finance, cash: 1000 } }, mother.id, 'gift');
  const updatedMom = gifted.npcs.find((n) => n.id === mother.id)!;

  assert.ok(updatedMom.memories.length >= 1);
  assert.equal(updatedMom.memories[0].sentiment, 'positive');
  assert.ok(updatedMom.relationship >= initialRel);
});

test('business founding, VC dilution, IPO, and stock trading update net worth', () => {
  let state = createCharacter({ seed: 'TYCOON-99', countryCode: 'US' });
  state = {
    ...state,
    age: 24,
    finance: { ...state.finance, cash: 500000 },
  };

  state = foundBusiness(state, 'Helios Labs', 'AI Lab & Models', 100000);
  assert.ok(state.business);
  assert.equal(state.business?.equityOwned, 100);

  state = raiseBusinessRoundOrIpo(state, 'vc_round');
  assert.equal(state.business?.fundingStage, 'Seed');
  assert.equal(state.business?.equityOwned, 85);

  state = raiseBusinessRoundOrIpo(state, 'ipo');
  assert.equal(state.business?.fundingStage, 'Public (IPO)');
  assert.ok(state.portfolio.some((p) => p.symbol === 'HELI'));

  const beforeCash = state.finance.cash;
  state = tradePortfolioAsset(state, 'vti_etf', 10);
  assert.ok(state.finance.cash < beforeCash);
  assert.ok(calculateNetWorth(state) > 300000);
});

test('training skills clamps values to 0-100, generates unique journal IDs, and applies job eligibility', () => {
  let state = createCharacter({ seed: 'SKILL-1', countryCode: 'DE', talent: 'Science' });
  state = { ...state, age: 22, stats: { ...state.stats, smarts: 80 }, finance: { ...state.finance, cash: 5000 } };

  for (let i = 0; i < 15; i++) {
    state = trainSkill(state, 'coding');
  }
  assert.ok(state.skills.coding <= 100);
  assert.ok(state.skills.coding >= 60);

  const ids = new Set(state.journal.map((j) => j.id));
  assert.equal(ids.size, state.journal.length);

  state = applyForJob(state, 'junior_dev');
  assert.equal(state.career.title, 'Junior Software Engineer');
  assert.ok(state.career.salary > 80000);
});

test('prison sentence clears active job and engine blocks restricted activities', () => {
  let state = createCharacter({ seed: 'JAIL-9', countryCode: 'US' });
  state = {
    ...state,
    age: 25,
    stats: { ...state.stats, smarts: 85 },
    career: { ...state.career, track: 'Corporate', title: 'Analyst', salary: 70000 },
    finance: { ...state.finance, cash: 10000 },
  };

  // Infant age gate check
  const infant = createCharacter({ seed: 'BABY-1', countryCode: 'US' });
  const infantAfterGym = performActivity(infant, 'gym');
  assert.equal(infantAfterGym.stats.health, infant.stats.health);

  // Failed heist sends player to prison and terminates job
  const busted = resolveMiniGameResult(state, 'bank_heist', false);
  assert.equal(busted.prisonYearsLeft, 6);
  assert.equal(busted.career.track, 'Unemployed');
  assert.equal(busted.career.salary, 0);

  // Blocked while imprisoned
  const triedGym = performActivity(busted, 'gym');
  assert.equal(triedGym.journal.length, busted.journal.length);
});

test('education prevents duplicate graduate enrollment and banking debt/401k work accurately', () => {
  let state = createCharacter({ seed: 'BANK-2', countryCode: 'US' });
  state = {
    ...state,
    age: 23,
    stats: { ...state.stats, smarts: 70 },
    finance: { ...state.finance, cash: 25000, creditScore: 720 },
  };

  state = enrollEducation(state, 'State University', 'Computer Science');
  assert.equal(state.education.enrolled, true);
  assert.ok(state.education.studentDebt > 0);

  state = dropOutEducation(state);
  assert.equal(state.education.enrolled, false);

  const prevDebt = state.education.studentDebt;
  state = repayDebt(state, 'student', 5000);
  assert.equal(state.education.studentDebt, prevDebt - 5000);

  state = contribute401k(state, 2000);
  assert.equal(state.finance.retirement401k, 2000);

  const beforeLoanCash = state.finance.cash;
  state = takePersonalLoan(state, 10000);
  assert.equal(state.finance.cash, beforeLoanCash + 10000);
  assert.equal(state.finance.personalLoanDebt, 10800);
});

test('God Mode functions edit player, NPCs, and world macro cleanly and safely', () => {
  let state = createCharacter({ seed: 'GOD-77', countryCode: 'US' });
  state = { ...state, prisonYearsLeft: 4, prisonSecurity: 'Maximum' };

  state = applyGodModePlayer(state, {
    name: 'Chronos Prime',
    age: 30,
    maxAllStats: true,
    maxAllSkills: true,
    cashDelta: 1000000,
    clearAllDebt: true,
    prisonRelease: true,
    vampire: true,
    grantDegree: 'Medical School',
  });

  assert.equal(state.name, 'Chronos Prime');
  assert.equal(state.age, 30);
  assert.equal(state.stats.health, 100);
  assert.equal(state.stats.karma, 100);
  assert.equal(state.skills.ai_ml, 100);
  assert.equal(state.prisonYearsLeft, 0);
  assert.equal(state.vampire, true);
  assert.ok(state.education.completedDegrees.includes('Medical School'));
  assert.ok(state.finance.cash >= 1000000);

  const npc = state.npcs[0];
  state = applyGodModeNpc(state, npc.id, { relationship: 99, smarts: 95, craziness: 0 });
  assert.equal(state.npcs[0].relationship, 99);
  assert.equal(state.npcs[0].smarts, 95);

  state = applyGodModeWorld(state, { cycle: 'Boom', aiBoomIndex: 99, inflationRate: 1.5 });
  assert.equal(state.world.cycle, 'Boom');
  assert.equal(state.world.aiBoomIndex, 99);
  assert.equal(state.world.marketMultiplier, 1.16);

  assert.equal(formatChronicleCopy('Found a Cult', true), 'Found a Secret Society');
});

test('causal storylet flag carries forward and resolves choice cleanly', () => {
  let state = createCharacter({ seed: 'STORY-7', countryCode: 'US' });
  state = {
    ...state,
    age: 10,
    activeStorylet: {
      storyletId: 'evt_childhood_bully_lunch',
      title: 'Playground Crossroads',
      body: 'Test body',
      choices: [
        {
          id: 'steal_money',
          label: 'Steal',
          effectsSummary: '',
          apply: () => ({
            logText: 'Stole lunch money.',
            cashChange: 15,
            addFlags: ['bullied_classmate_youth'],
          }),
        },
      ],
    },
  };

  state = resolveStoryletChoice(state, 'steal_money');
  assert.equal(state.activeStorylet, null);
  assert.ok(state.flags.includes('bullied_classmate_youth'));
  assert.equal(state.journal[0].text, 'Stole lunch money.');
});

test('death tombstone and heir continuation preserve dynasty lineage', () => {
  let state = createCharacter({ seed: 'DYNASTY-1', countryCode: 'CA' });
  state = {
    ...state,
    age: 82,
    alive: false,
    causeOfDeath: 'Natural Causes',
    finance: { ...state.finance, cash: 200000 },
  };
  const tomb = buildTombstone(state);
  assert.equal(tomb.ageAtDeath, 82);
  assert.ok(tomb.funeralAttendance >= 2);
  assert.equal(tomb.karma, state.stats.karma);
  assert.ok(tomb.score >= 10 && tomb.score <= 1000);
  assert.ok(Array.isArray(tomb.jobHistory));
  assert.ok(tomb.familySummary.length > 0);
  assert.ok(Array.isArray(tomb.keyEvents));

  const heir = continueAsHeir(state);
  assert.equal(heir.generation, 2);
  assert.equal(heir.dynastyLineage.length, 1);
  assert.ok(heir.finance.cash > 50000);
});

test('every annual year while alive guarantees an interactive selection across all life stages', () => {
  let state = createCharacter({ seed: 'EVERY-YEAR-42', countryCode: 'US', talent: 'Science' });
  state = applyGodModePlayer(state, { maxAllStats: true });

  for (let targetAge = 1; targetAge <= 65; targetAge++) {
    state = advanceTurn(state, 'annual', false, []);
    assert.equal(state.alive, true);
    assert.ok(state.activeStorylet, `Expected an interactive storylet at age ${state.age}`);
    assert.ok(state.activeStorylet.choices.length >= 2, `Expected >=2 choices at age ${state.age}`);
    state = resolveStoryletChoice(state, state.activeStorylet.choices[0].id);
    if (state.activeMiniGame) {
      state = resolveMiniGameResult(state, state.activeMiniGame, true);
    }
    assert.equal(state.activeStorylet, null);
  }
});

test('quarterly mode guarantees at least one selection on year completion', () => {
  let state = createCharacter({ seed: 'QUARTER-GUARANTEE', countryCode: 'GB' });
  let choicesSeenInYear = 0;
  for (let q = 0; q < 4; q++) {
    state = advanceTurn(state, 'quarterly', false, []);
    if (state.activeStorylet) {
      choicesSeenInYear += 1;
      state = resolveStoryletChoice(state, state.activeStorylet.choices[0].id);
    }
  }
  assert.equal(state.age, 1);
  assert.ok(choicesSeenInYear >= 1);
});

test('prison state triggers prison-exclusive storylets and resolveStoryletChoice enforces prisonYears and fatalChance', () => {
  let state = createCharacter({ seed: 'PRISON-STORY-1', countryCode: 'US' });
  state = {
    ...state,
    age: 24,
    prisonYearsLeft: 3,
    prisonSecurity: 'Medium',
  };

  state = advanceTurn(state, 'annual', false, []);
  assert.ok(state.activeStorylet);
  assert.ok(
    state.activeStorylet.storyletId.startsWith('evt_prison_') ||
      state.activeStorylet.storyletId.startsWith('fallback_prison_'),
    `Unexpected non-prison storylet ${state.activeStorylet.storyletId}`
  );

  // Explicit prisonYears & fatalChance enforcement checks
  const jailStoryState = resolveStoryletChoice(
    {
      ...state,
      prisonYearsLeft: 0,
      prisonSecurity: null,
      career: { ...state.career, track: 'Corporate' as const, title: 'Analyst', salary: 65000 },
      activeStorylet: {
        storyletId: 'test_jail_outcome',
        title: 'Test Arrest',
        body: 'Caught',
        choices: [
          {
            id: 'busted',
            label: 'Get busted',
            effectsSummary: '',
            apply: () => ({ logText: 'Sentenced to 2 years.', prisonYears: 2 }),
          },
        ],
      },
    },
    'busted'
  );
  assert.equal(jailStoryState.prisonYearsLeft, 2);
  assert.equal(jailStoryState.criminalRecord, true);
  assert.equal(jailStoryState.career.track, 'Unemployed');

  const fatalStoryState = resolveStoryletChoice(
    {
      ...state,
      vampire: false,
      activeStorylet: {
        storyletId: 'test_fatal_outcome',
        title: 'Fatal Dare',
        body: 'Risky',
        choices: [
          {
            id: 'do_it',
            label: 'Risk everything',
            effectsSummary: '',
            apply: () => ({ logText: 'Tragic end.', fatalChance: 1.0 }),
          },
        ],
      },
    },
    'do_it'
  );
  assert.equal(fatalStoryState.alive, false);
  assert.equal(fatalStoryState.causeOfDeath, 'Fatal Misadventure');
});

test('BitLife school actions (studyHarder, joinSchoolClub, skipSchool, interactClassmate) update grades, popularity, and outcomes', () => {
  let state = createCharacter({ seed: 'SCHOOL-LIFE-1', countryCode: 'US' });
  for (let i = 0; i < 7; i++) {
    state = advanceTurn(state, 'annual', false, []);
    if (state.activeStorylet) {
      state = resolveStoryletChoice(state, state.activeStorylet.choices[0].id);
    }
  }
  assert.equal(state.education.enrolled, true);
  const initialGrades = state.education.grades ?? 75;

  state = studyHarder(state);
  assert.ok((state.education.grades ?? 0) > initialGrades);
  assert.ok(state.pendingOutcome);
  state = dismissOutcome(state);
  assert.equal(state.pendingOutcome, null);

  state = joinSchoolClub(state, 'Chess Club');
  assert.ok(state.education.clubs.includes('Chess Club'));

  const npcsBefore = state.npcs.length;
  state = interactClassmate(state, 'befriend');
  assert.equal(state.npcs.length, npcsBefore + 1);

  state = skipSchool(state);
  assert.ok(state.pendingOutcome);
});

test('BitLife workplace loop (workHarder, kissUpSupervisor, askForPromotion, askForRaise, takeSickDay, network, resign, retire) works', () => {
  let state = createCharacter({ seed: 'WORK-LOOP-1', countryCode: 'US', talent: 'Science' });
  state = applyGodModePlayer(state, { age: 23, stats: { smarts: 90 }, cash: 5000 });
  state = applyForJob(state, 'junior_dev');
  assert.ok(state.career.supervisorName);
  const baseSalary = state.career.salary;

  state = workHarder(state);
  assert.ok(state.career.performance >= 75);
  state = kissUpSupervisor(state);
  assert.ok(state.pendingOutcome);

  const beforeSickBurnout = state.career.burnout;
  state = takeSickDay(state);
  assert.ok(state.career.burnout <= beforeSickBurnout);
  assert.ok(state.pendingOutcome?.title.includes('Sick Day'));

  const beforeCharisma = state.stats.charisma;
  state = networkAtWork(state);
  assert.ok(state.stats.charisma >= beforeCharisma);

  // Force high performance & supervisor relationship to verify promotion/raise success paths
  state = {
    ...state,
    career: { ...state.career, performance: 95, supervisorRelation: 92, rankLevel: 1 },
  };
  let promoted = askForPromotion(state);
  let tries = 0;
  while (promoted.career.rankLevel === 1 && tries < 8) {
    promoted = askForPromotion({ ...state, rngState: promoted.rngState });
    tries++;
  }
  assert.ok(promoted.career.rankLevel >= 2);
  assert.ok(promoted.career.salary > baseSalary);
  assert.equal(promoted.career.title, 'Software Engineer');

  let raised = askForRaise(promoted);
  let rTries = 0;
  while (raised.career.salary === promoted.career.salary && rTries < 8) {
    raised = askForRaise({ ...promoted, rngState: raised.rngState });
    rTries++;
  }
  assert.ok(raised.career.salary > promoted.career.salary);

  // Resign archives job history
  const resigned = resignFromJob(raised);
  assert.equal(resigned.career.track, 'Unemployed');
  assert.ok((resigned.careerHistory?.length ?? 0) >= 1);

  // Retire at 65+ grants pension
  const seniorWorker = applyGodModePlayer(raised, { age: 66 });
  const retired = retireFromJob(seniorWorker);
  assert.equal(retired.career.title, 'Retired');
  assert.ok((retired.pensionIncome ?? 0) >= 12000);
});

test('BitLife activities (lottery, social_media, doctor illness cure) and NPC ask_money work', () => {
  let state = createCharacter({ seed: 'BIT-ACT-9', countryCode: 'US' });
  state = {
    ...state,
    age: 22,
    illnesses: ['Common Cold'],
    finance: { ...state.finance, cash: 1000 },
  };

  // Doctor cures active illness
  state = performActivity(state, 'doctor');
  assert.equal(state.illnesses?.length ?? 0, 0);
  assert.ok(state.pendingOutcome?.body.includes('Common Cold'));

  // Lottery deducts $5 and emits outcome
  const cashBeforeLotto = state.finance.cash;
  state = performActivity(state, 'lottery');
  assert.ok(state.finance.cash !== cashBeforeLotto);
  assert.ok(state.pendingOutcome);

  // Social media activates account and grows followers
  state = performActivity(state, 'social_media', 'BitTok');
  assert.equal(state.socialMedia?.active, true);
  assert.ok((state.socialMedia?.followers ?? 0) > 0);

  // Ask mother for money
  const mom = state.npcs.find((n) => n.role === 'Mother');
  assert.ok(mom);
  const afterAsk = interactWithNpc(state, mom.id, 'ask_money');
  assert.ok(afterAsk.pendingOutcome);
});

test('storylets count >= 80 unique with >=2 choices each and exact life stage boundaries', () => {
  const uniqueIds = new Set(CORE_STORYLETS.map((s) => s.id));
  assert.ok(CORE_STORYLETS.length >= 80, `Expected >= 80 storylets, got ${CORE_STORYLETS.length}`);
  assert.equal(uniqueIds.size, CORE_STORYLETS.length);
  for (const s of CORE_STORYLETS) {
    assert.ok(s.choices.length >= 2, `Storylet ${s.id} has < 2 choices`);
  }

  assert.equal(getLifeStage(0), 'infancy');
  assert.equal(getLifeStage(4), 'infancy');
  assert.equal(getLifeStage(5), 'childhood');
  assert.equal(getLifeStage(11), 'childhood');
  assert.equal(getLifeStage(12), 'adolescence');
  assert.equal(getLifeStage(17), 'adolescence');
  assert.equal(getLifeStage(18), 'young_adulthood');
  assert.equal(getLifeStage(29), 'young_adulthood');
  assert.equal(getLifeStage(30), 'adulthood');
  assert.equal(getLifeStage(49), 'adulthood');
  assert.equal(getLifeStage(50), 'middle_age');
  assert.equal(getLifeStage(64), 'middle_age');
  assert.equal(getLifeStage(65), 'elder');
});

test('career catalog has 20+ standard and 5+ special careers and criminal record blocks gated jobs, pets, and emigration', () => {
  const standardCareers = CAREER_CATALOG.filter((c) => !c.isSpecial);
  const specialCareers = CAREER_CATALOG.filter((c) => c.isSpecial);
  assert.ok(standardCareers.length >= 20, `Expected >= 20 standard careers, got ${standardCareers.length}`);
  assert.ok(specialCareers.length >= 5, `Expected >= 5 special careers, got ${specialCareers.length}`);

  let state = createCharacter({ seed: 'RECORD-BLOCK-1', countryCode: 'US' });
  state = applyGodModePlayer(state, { age: 25, stats: { smarts: 90, charisma: 90 }, cash: 25000 });
  state = { ...state, criminalRecord: true };

  // Clean-record job blocked
  const afterPolice = applyForJob(state, 'police_officer');
  assert.equal(afterPolice.career.track, 'Unemployed');
  assert.ok(afterPolice.pendingOutcome?.title.includes('Background Check'));

  // Pet adoption blocked
  const petsBefore = state.npcs.filter((n) => n.role === 'Pet').length;
  const afterPet = performActivity(state, 'adopt_pet');
  assert.equal(afterPet.npcs.filter((n) => n.role === 'Pet').length, petsBefore);
  assert.ok(afterPet.pendingOutcome?.title.includes('Denied'));

  // Emigration blocked
  const afterEmigrate = performActivity(state, 'emigrate', 'JP');
  assert.equal(afterEmigrate.country.code, 'US');
  assert.ok(afterEmigrate.pendingOutcome?.title.includes('Denied'));
});

test('gym cooldown blocks repeat in same year and resets on advanceTurn; hobbies and activities function', () => {
  let state = createCharacter({ seed: 'ACT-COOL-1', countryCode: 'US' });
  state = applyGodModePlayer(state, { age: 22, cash: 10000 });

  const hBefore = state.stats.health;
  state = performActivity(state, 'gym');
  assert.ok(state.yearlyActivityCooldowns?.includes('gym'));
  assert.ok(state.stats.health > hBefore);

  // Repeat in same year hits cooldown
  const hAfterFirst = state.stats.health;
  state = performActivity(state, 'gym');
  assert.equal(state.stats.health, hAfterFirst);
  assert.ok(state.pendingOutcome?.title.includes('Cooldown'));

  // Pick hobby and age up to verify cooldown reset and hobby skill growth
  state = performActivity(state, 'choose_hobby', 'Guitar');
  assert.equal(state.hobby?.name, 'Guitar');
  assert.equal(state.hobby?.skill, 15);

  state = advanceTurn(state, 'annual', false, []);
  if (state.activeStorylet) state = resolveStoryletChoice(state, state.activeStorylet.choices[0].id);
  assert.equal(state.yearlyActivityCooldowns?.length ?? 0, 0);
  assert.equal(state.hobby?.skill, 19);

  // Leisure & shopping & risk activities resolve cleanly
  state = performActivity(state, 'diet');
  state = performActivity(state, 'movie');
  state = performActivity(state, 'volunteer');
  state = performActivity(state, 'buy_food');
  state = performActivity(state, 'buy_gift');
  state = performActivity(state, 'vacation');
  assert.ok(state.journal.length >= 6);
});

test('buying and selling properties, vehicles, luxury items, plus partner move-in and spouse divorce split work accurately', () => {
  let state = createCharacter({ seed: 'ASSETS-REL-1', countryCode: 'US' });
  state = applyGodModePlayer(state, { age: 26, cash: 600000 });

  state = buyProperty(state, 0, false);
  assert.equal(state.properties.length, 1);
  const propId = state.properties[0].id;
  state = sellProperty(state, propId);
  assert.equal(state.properties.length, 0);

  state = buyVehicle(state, 0);
  assert.equal(state.vehicles.length, 1);
  state = sellVehicle(state, state.vehicles[0].id);
  assert.equal(state.vehicles.length, 0);

  state = buyLuxuryItem(state, 0);
  assert.equal(state.luxuryItems?.length ?? 0, 1);
  state = sellLuxuryItem(state, state.luxuryItems![0].id);
  assert.equal(state.luxuryItems?.length ?? 0, 0);

  // Dating app -> move_in -> propose -> divorce 40% cash split
  state = performActivity(state, 'dating_app');
  const partner = state.npcs.find((n) => n.role === 'Partner');
  assert.ok(partner);
  state = interactWithNpc(state, partner.id, 'move_in');
  const livedIn = state.npcs.find((n) => n.id === partner.id)!;
  assert.equal(livedIn.livingTogether, true);

  state = interactWithNpc(state, partner.id, 'propose');
  const spouse = state.npcs.find((n) => n.id === partner.id)!;
  assert.equal(spouse.role, 'Spouse');

  const cashPreDivorce = state.finance.cash;
  state = interactWithNpc(state, spouse.id, 'breakup');
  const ex = state.npcs.find((n) => n.id === spouse.id)!;
  assert.equal(ex.role, 'Ex');
  assert.equal(state.finance.cash, cashPreDivorce - Math.round(cashPreDivorce * 0.4));

  // Reconcile with Ex or attempt, adopt child, update will, and renovate/repair assets
  state = applyGodModePlayer(state, { cash: 200000 });
  state = { ...state, criminalRecord: false };
  const childrenBefore = state.npcs.filter((n) => n.role === 'Child').length;
  state = adoptChild(state);
  assert.equal(state.npcs.filter((n) => n.role === 'Child').length, childrenBefore + 1);

  state = setWillBeneficiary(state, 'Charity');
  assert.equal(state.finance.willBeneficiary, 'Charity');

  state = buyProperty(state, 0, false);
  const ownedPropId = state.properties[0].id;
  const valBefore = state.properties[0].value;
  state = renovateProperty(state, ownedPropId);
  assert.equal(state.properties[0].condition, 100);
  assert.ok(state.properties[0].value > valBefore);

  state = buyVehicle(state, 0);
  const vehId = state.vehicles[0].id;
  state = { ...state, vehicles: state.vehicles.map((v) => ({ ...v, condition: 60 })) };
  state = repairVehicle(state, vehId);
  assert.equal(state.vehicles[0].condition, 100);
});

test('BitLife licenses, interactive mini-games, prison yard, fame actions, and rehab work', () => {
  let state = createCharacter({ seed: 'BITLIFE-FULL-1', countryCode: 'US' });
  state = applyGodModePlayer(state, { age: 23, cash: 50000, stats: { smarts: 70, fame: 50, looks: 70 } });

  // DMV test -> activeMiniGame -> pass -> driver license
  state = performActivity(state, 'dmv_test');
  assert.equal(state.activeMiniGame, 'dmv_test');
  state = resolveMiniGameResult(state, 'dmv_test', true);
  assert.equal(state.licenses?.driver, true);

  // Boating & Pilot licenses
  state = performActivity(state, 'boating_license');
  state = performActivity(state, 'pilots_license');
  assert.equal(state.licenses?.boating, true);
  assert.equal(state.licenses?.pilot, true);

  // Blackjack & Horse Racing mini-games
  state = performActivity(state, 'gamble_blackjack');
  assert.equal(state.activeMiniGame, 'blackjack');
  const preBjCash = state.finance.cash;
  state = resolveMiniGameResult(state, 'blackjack', true);
  assert.equal(state.finance.cash, preBjCash + 250);

  state = performActivity(state, 'horse_racing');
  assert.equal(state.activeMiniGame, 'horse_racing');
  const preRaceCash = state.finance.cash;
  state = resolveMiniGameResult(state, 'horse_racing', true);
  assert.equal(state.finance.cash, preRaceCash + 1500);

  // Fame actions & cooldown
  const preFameCash = state.finance.cash;
  state = performActivity(state, 'fame_book');
  assert.ok(state.finance.cash > preFameCash);
  const postBookCash = state.finance.cash;
  state = performActivity(state, 'fame_book');
  assert.equal(state.finance.cash, postBookCash);

  // Rehab cures addiction
  state = { ...state, addictions: ['Alcohol'] };
  state = performActivity(state, 'rehab');
  assert.equal(state.addictions?.length, 0);

  // Prison yard workout
  state = { ...state, prisonYearsLeft: 3, prisonSecurity: 'Medium' };
  const hPre = state.stats.health;
  state = performActivity(state, 'prison_workout');
  assert.ok(state.stats.health >= hPre);
  assert.ok((state.prisonNotoriety ?? 0) > 0);
});
