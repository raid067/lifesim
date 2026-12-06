import {
  BusinessIndustry,
  CharacterStats,
  CountryInfo,
  CustomModStorylet,
  EducationTier,
  GameState,
  Gender,
  GodModeNpcPatch,
  GodModePlayerPatch,
  GodModeWorldPatch,
  JournalEntry,
  MacroCycle,
  MiniGameType,
  NpcCharacter,
  NpcRole,
  Season,
  SkillId,
  SpecialTalent,
  StatKey,
  TimeMode,
  TombstoneRecord,
  WorldTrend,
} from '../types/game';
import { generateRandomSeed, hashSeedToState, nextRandom, pickRandom, randomInt } from './prng';
import { selectStoryletForTurn, generateAmbientTurnEvent } from './storylets';
import {
  CAREER_CATALOG,
  CareerListing,
  CITIES_BY_COUNTRY,
  COUNTRIES,
  FIRST_NAMES_FEMALE,
  FIRST_NAMES_MALE,
  FIRST_NAMES_NB,
  HOBBY_OPTIONS,
  INITIAL_MARKET_ASSETS,
  LAST_NAMES,
  LUXURY_CATALOG,
  MUSEUM_AUCTION_ITEMS,
  PERSONALITY_TRAITS,
  PROPERTY_CATALOG,
  SKILL_DEFINITIONS,
  UNIVERSITY_MAJORS,
  VEHICLE_CATALOG,
} from './worldData';

export const SEASONS: Season[] = ['Spring', 'Summer', 'Fall', 'Winter'];

let monotonicCounter = 0;
function makeId(prefix: string, rng?: () => number): string {
  monotonicCounter += 1;
  const randPart = rng ? Math.floor(rng() * 1e6) : Math.floor(Math.random() * 1e6);
  return `${prefix}_${Date.now()}_${monotonicCounter}_${randPart}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function applyStatChanges(stats: CharacterStats, changes?: Partial<CharacterStats>): CharacterStats {
  if (!changes) return stats;
  return {
    health: clamp(stats.health + (changes.health ?? 0), 0, 100),
    happiness: clamp(stats.happiness + (changes.happiness ?? 0), 0, 100),
    smarts: clamp(stats.smarts + (changes.smarts ?? 0), 0, 100),
    looks: clamp(stats.looks + (changes.looks ?? 0), 0, 100),
    mentalHealth: clamp(stats.mentalHealth + (changes.mentalHealth ?? 0), 0, 100),
    charisma: clamp(stats.charisma + (changes.charisma ?? 0), 0, 100),
    fame: clamp(stats.fame + (changes.fame ?? 0), 0, 100),
    karma: clamp(stats.karma + (changes.karma ?? 0), -100, 100),
  };
}

function makeRngFromState(state: GameState): { rng: () => number; stateCopy: [number, number, number, number] } {
  const stateCopy: [number, number, number, number] = [...state.rngState] as [number, number, number, number];
  return {
    rng: () => nextRandom(stateCopy),
    stateCopy,
  };
}

function createNpc(
  rng: () => number,
  role: NpcRole,
  surname: string,
  age: number,
  generation: number,
  baseRelation = 75,
  petSpecies?: string
): NpcCharacter {
  const gender = pickRandom<Gender>(rng, ['Female', 'Male', 'Non-Binary']);
  const firstName =
    petSpecies
      ? pickRandom(rng, ['Mochi', 'Atlas', 'Biscuit', 'Luna', 'Rex', 'Koda', 'Pepper'])
      : gender === 'Female'
      ? pickRandom(rng, FIRST_NAMES_FEMALE)
      : gender === 'Male'
      ? pickRandom(rng, FIRST_NAMES_MALE)
      : pickRandom(rng, FIRST_NAMES_NB);

  const traits = [pickRandom(rng, PERSONALITY_TRAITS), pickRandom(rng, PERSONALITY_TRAITS)].filter(
    (v, i, arr) => arr.indexOf(v) === i
  );

  return {
    id: `npc_${Math.floor(rng() * 1e9)}`,
    name: petSpecies ? firstName : `${firstName} ${surname}`,
    role,
    gender,
    age,
    alive: true,
    relationship: clamp(baseRelation + randomInt(rng, -12, 12), 15, 100),
    respect: clamp(60 + randomInt(rng, -15, 20), 10, 100),
    traits,
    occupation: petSpecies ? petSpecies : age < 18 ? 'Student' : pickRandom(rng, ['Teacher', 'Nurse', 'Engineer', 'Accountant', 'Designer', 'Chef', 'Sales Lead']),
    wealth: randomInt(rng, 10, 85),
    smarts: randomInt(rng, 35, 92),
    looks: randomInt(rng, 30, 92),
    craziness: randomInt(rng, 5, 75),
    memories: [],
    petSpecies,
    generation,
  };
}

export interface CreateCharacterOptions {
  seed?: string;
  name?: string;
  gender?: Gender;
  countryCode?: string;
  talent?: SpecialTalent;
  familyWealthTier?: 'Modest' | 'Middle' | 'Affluent' | 'Royal';
  customStats?: Partial<CharacterStats>;
  inheritFrom?: {
    surname: string;
    generation: number;
    familyReputation: number;
    inheritedCash: number;
    inheritedProperties: GameState['properties'];
    inheritedBusiness: GameState['business'];
    inheritedMuseum: GameState['museum'];
    lineage: GameState['dynastyLineage'];
    heirNpc?: NpcCharacter;
    country: CountryInfo;
  };
}

export function createCharacter(opts: CreateCharacterOptions = {}): GameState {
  const seed = (opts.seed?.trim() || generateRandomSeed()).toUpperCase();
  const rngState = hashSeedToState(seed);
  const rng = () => nextRandom(rngState);

  const country =
    opts.inheritFrom?.country ??
    COUNTRIES.find((c) => c.code === opts.countryCode) ??
    pickRandom(rng, COUNTRIES);

  const cities = CITIES_BY_COUNTRY[country.code] ?? ['Capital City'];
  const city = pickRandom(rng, cities);
  const gender: Gender = opts.gender ?? pickRandom(rng, ['Female', 'Male', 'Non-Binary']);
  const surname = opts.inheritFrom?.surname ?? pickRandom(rng, LAST_NAMES);

  const defaultFirst =
    gender === 'Female'
      ? pickRandom(rng, FIRST_NAMES_FEMALE)
      : gender === 'Male'
      ? pickRandom(rng, FIRST_NAMES_MALE)
      : pickRandom(rng, FIRST_NAMES_NB);

  const name = opts.inheritFrom?.heirNpc
    ? opts.inheritFrom.heirNpc.name
    : opts.name?.trim() || `${defaultFirst} ${surname}`;

  const talent: SpecialTalent =
    opts.talent ?? pickRandom<SpecialTalent>(rng, ['None', 'Music', 'Acting', 'Sports', 'Crime', 'Business', 'Science', 'Combat']);

  const skinTones = ['#fde2d2', '#f3c6a5', '#d99e75', '#a66d4a', '#6d4329'];
  const hairColors = ['#1e1b18', '#4a3121', '#b46f2b', '#d9b46c', '#8c2d19'];

  const startAge = opts.inheritFrom?.heirNpc ? opts.inheritFrom.heirNpc.age : 0;
  const birthYear = 2026 - startAge;

  const baseStats: CharacterStats = {
    health: clamp(opts.customStats?.health ?? randomInt(rng, 72, 98), 10, 100),
    happiness: clamp(opts.customStats?.happiness ?? randomInt(rng, 70, 96), 10, 100),
    smarts: clamp(opts.customStats?.smarts ?? randomInt(rng, 45, 92) + (talent === 'Science' ? 10 : 0), 10, 100),
    looks: clamp(opts.customStats?.looks ?? randomInt(rng, 45, 92) + (talent === 'Acting' ? 8 : 0), 10, 100),
    mentalHealth: clamp(opts.customStats?.mentalHealth ?? randomInt(rng, 68, 95), 10, 100),
    charisma: clamp(opts.customStats?.charisma ?? randomInt(rng, 45, 90) + (talent === 'Music' || talent === 'Business' ? 8 : 0), 10, 100),
    fame: clamp(opts.customStats?.fame ?? 0, 0, 100),
    karma: clamp(opts.customStats?.karma ?? randomInt(rng, 10, 45), -100, 100),
  };

  const skills = {} as Record<SkillId, number>;
  for (const def of SKILL_DEFINITIONS) {
    skills[def.id] = 0;
  }
  if (talent === 'Music') skills.music = 18;
  if (talent === 'Acting') skills.acting = 18;
  if (talent === 'Sports') skills.athletics = 18;
  if (talent === 'Combat') skills.martial_arts = 18;
  if (talent === 'Business') skills.negotiation = 15;
  if (talent === 'Science') skills.coding = 15;
  if (talent === 'Crime') skills.lockpicking = 15;

  const isRoyal = opts.familyWealthTier === 'Royal' && country.hasMonarchy;
  const startingCash = opts.inheritFrom
    ? opts.inheritFrom.inheritedCash
    : isRoyal
    ? 650000
    : opts.familyWealthTier === 'Affluent'
    ? 25000
    : opts.familyWealthTier === 'Modest'
    ? 200
    : 1500;

  const npcs: NpcCharacter[] = [];
  if (!opts.inheritFrom) {
    const mom = createNpc(rng, 'Mother', surname, randomInt(rng, 23, 37), 0, 88);
    const dad = createNpc(rng, 'Father', surname, randomInt(rng, 24, 40), 0, 84);
    const gma = createNpc(rng, 'Grandmother', surname, randomInt(rng, 54, 72), -1, 80);
    const gpa = createNpc(rng, 'Grandfather', surname, randomInt(rng, 56, 75), -1, 78);
    npcs.push(mom, dad, gma, gpa);
    if (rng() > 0.45) {
      npcs.push(createNpc(rng, 'Sibling', surname, randomInt(rng, 2, 8), 1, 72));
    }
    if (rng() > 0.55) {
      npcs.push(createNpc(rng, 'Pet', surname, randomInt(rng, 1, 3), 1, 90, pickRandom(rng, ['Golden Retriever', 'Tabby Cat', 'Shiba Inu'])));
    }
  } else {
    npcs.push(createNpc(rng, 'Friend', pickRandom(rng, LAST_NAMES), startAge + randomInt(rng, -2, 2), opts.inheritFrom.generation, 76));
  }

  const generation = opts.inheritFrom?.generation ?? 1;
  const mom = npcs.find((n) => n.role === 'Mother');
  const dad = npcs.find((n) => n.role === 'Father');
  const genderWord = gender === 'Female' ? 'female' : gender === 'Male' ? 'male' : 'non-binary baby';
  const parentSentence =
    mom && dad
      ? ` My mother is ${mom.name} (${mom.age}, ${mom.occupation}) and my father is ${dad.name} (${dad.age}, ${dad.occupation}).`
      : '';
  const giftSentence =
    talent !== 'None' ? ` I seem to have a natural knack for ${talent}.` : '';
  const initialEntry: JournalEntry = {
    id: makeId('j_birth', rng),
    age: startAge,
    year: 2026,
    category: 'milestone',
    title: opts.inheritFrom ? `Generation ${generation}` : `Born in ${city}`,
    text: opts.inheritFrom
      ? `I stepped forward as ${name} (age ${startAge}) to carry the ${surname} family into Generation ${generation} with $${startingCash.toLocaleString()} inherited.`
      : `I was born a ${genderWord} in ${city}, ${country.name} ${country.flag}. My name is ${name}.${parentSentence}${giftSentence}`,
  };

  return {
    id: `life_${Math.floor(rng() * 1e9)}`,
    seed,
    rngState,
    generation,
    familySurname: surname,
    familyReputation: opts.inheritFrom?.familyReputation ?? 50,
    name,
    gender,
    age: startAge,
    quarterIndex: 0,
    birthYear,
    alive: true,
    country,
    city,
    talent,
    hairColor: pickRandom(rng, hairColors),
    skinTone: pickRandom(rng, skinTones),
    glasses: rng() < 0.22,
    vampire: false,
    livingCondition: startAge < 18 ? 'With Parents' : opts.inheritFrom?.inheritedProperties.length ? 'Owned Home' : 'Private Rental',
    stats: baseStats,
    skills,
    flags: isRoyal ? ['royal_family'] : [],
    illnesses: [],
    criminalRecord: false,
    yearlyActivityCooldowns: [],
    hobby: null,
    luxuryItems: [],
    careerHistory: [],
    pensionIncome: 0,
    socialMedia: {
      active: false,
      platform: 'BitTok',
      handle: `@${defaultFirst.toLowerCase()}.${surname.toLowerCase()}`,
      followers: 0,
      viralPosts: 0,
      monetized: false,
    },
    storyletCooldowns: {},
    education: {
      tier: startAge >= 18 ? 'High School' : 'None',
      enrolled: startAge >= 5 && startAge < 18,
      major: null,
      minor: null,
      gpa: 3.4,
      grades: 78,
      popularity: randomInt(rng, 42, 72),
      studyEffort: 65,
      aiTutorActive: false,
      clubs: [],
      greekLife: false,
      hasScholarship: false,
      studentDebt: 0,
      completedDegrees: startAge >= 18 ? ['High School Diploma'] : [],
      standardizedScore: 1180,
      expelled: false,
      dropout: false,
    },
    career: isRoyal
      ? {
          track: 'Royalty',
          title: gender === 'Female' ? 'Princess' : gender === 'Male' ? 'Prince' : 'Royal Heir',
          employer: `${country.name} Crown`,
          salary: 320000,
          yearsInRole: 0,
          performance: 80,
          workHours: 30,
          remoteWork: false,
          aiCopilotActive: false,
          burnout: 5,
          rankLevel: 3,
          pensionEligible: true,
          supervisorName: 'Royal Chamberlain',
          supervisorRelation: 72,
        }
      : {
          track: 'Unemployed',
          title: 'Unemployed',
          employer: '—',
          salary: 0,
          yearsInRole: 0,
          performance: 70,
          workHours: 40,
          remoteWork: false,
          aiCopilotActive: false,
          burnout: 0,
          rankLevel: 0,
          pensionEligible: false,
        },
    business: opts.inheritFrom?.inheritedBusiness ?? null,
    finance: {
      cash: startingCash,
      savings: 0,
      checking: startingCash,
      retirement401k: 0,
      creditScore: 690,
      creditCardBalance: 0,
      creditCardLimit: 5000,
      personalLoanDebt: 0,
      taxPaidLastYear: 0,
      taxOwed: 0,
      cpaHired: false,
      offshoreAccountBalance: 0,
      auditRisk: 0,
      insuranceHealth: country.healthcarePublic,
      insuranceAuto: false,
      insuranceLife: false,
      willBeneficiary: 'Children Split',
      aiTradingBotActive: false,
      bankruptcies: 0,
    },
    portfolio: INITIAL_MARKET_ASSETS.map((a) => ({ ...a })),
    properties: opts.inheritFrom?.inheritedProperties ?? [],
    vehicles: [],
    museum: opts.inheritFrom?.inheritedMuseum ?? [],
    empires: {
      cultName: null,
      cultFollowers: 0,
      cultTenet: null,
      spyAgencyName: null,
      spyOperatives: 0,
      spyNotoriety: 0,
      zooName: null,
      zooAnimals: 0,
      zooAppeal: 0,
      casinoName: null,
      casinoHouseEdge: 5,
      casinoRevenue: 0,
      museumOpen: false,
      museumSecurity: 40,
      museumTicketPrice: 25,
      racingLeagueRank: 0,
      offGridLevel: 0,
    },
    npcs,
    world: {
      year: 2026,
      cycle: 'Expansion',
      inflationRate: 2.8,
      interestRate: 4.5,
      aiBoomIndex: 74,
      housingCrisisIndex: 58,
      activeTrends: [
        {
          id: 'trend_ai_boom',
          label: 'AI & Robotics Boom',
          description: 'Frontier AI adoption is boosting tech salaries and startup valuations.',
          category: 'tech',
          impactHint: '+Tech Pay & AI Stocks',
          turnsRemaining: 5,
        },
      ],
      pandemicActive: false,
      marketMultiplier: 1.0,
    },
    journal: [initialEntry],
    history: [{ age: startAge, netWorth: startingCash, happiness: baseStats.happiness, health: baseStats.health }],
    achievements: [],
    prisonYearsLeft: 0,
    prisonSecurity: null,
    prisonGang: null,
    prisonNotoriety: 0,
    addictions: [],
    licenses: { driver: false, boating: false, pilot: false },
    activeStorylet: null,
    activeMiniGame: null,
    pendingOutcome: null,
    lastPlayedAction: null,
    dynastyLineage: opts.inheritFrom?.lineage ?? [],
  };
}

export function calculateNetWorth(state: GameState): number {
  const portfolioVal = state.portfolio.reduce((sum, p) => sum + p.shares * p.currentPrice, 0);
  const propVal = state.properties.reduce((sum, p) => sum + (p.value - p.mortgageRemaining), 0);
  const vehVal = state.vehicles.reduce((sum, v) => sum + v.value, 0);
  const luxVal = (state.luxuryItems ?? []).reduce((sum, l) => sum + l.value, 0);
  const musVal = state.museum.reduce((sum, m) => sum + m.value, 0);
  const bizVal = state.business ? state.business.valuation * (state.business.equityOwned / 100) : 0;
  const totalAssets =
    state.finance.cash +
    state.finance.savings +
    state.finance.retirement401k +
    state.finance.offshoreAccountBalance +
    portfolioVal +
    propVal +
    vehVal +
    luxVal +
    musVal +
    bizVal;
  const totalDebt = state.education.studentDebt + state.finance.creditCardBalance + state.finance.personalLoanDebt;
  return Math.round(totalAssets - totalDebt);
}

function tickWorldEconomy(state: GameState, rng: () => number): GameState['world'] {
  const cycles: MacroCycle[] = ['Boom', 'Expansion', 'Stagnation', 'Recession', 'Depression'];
  let cycle = state.world.cycle;
  if (rng() < 0.22) {
    const idx = cycles.indexOf(cycle);
    const shift = rng() < 0.55 ? 1 : -1;
    cycle = cycles[clamp(idx + shift, 0, cycles.length - 1)];
  }

  const aiBoomIndex = clamp(state.world.aiBoomIndex + randomInt(rng, -8, 11), 20, 100);
  const inflationRate = Number(
    Math.max(0.8, Math.min(9.5, state.world.inflationRate + (rng() - 0.48) * 1.1)).toFixed(1)
  );
  const interestRate = Number(
    Math.max(1.0, Math.min(8.5, inflationRate + 1.2 + (rng() - 0.5) * 0.6)).toFixed(1)
  );
  const housingCrisisIndex = clamp(state.world.housingCrisisIndex + randomInt(rng, -5, 6), 15, 95);

  let activeTrends = state.world.activeTrends
    .map((t) => ({ ...t, turnsRemaining: t.turnsRemaining - 1 }))
    .filter((t) => t.turnsRemaining > 0);

  if (cycle === 'Recession' && !activeTrends.some((t) => t.id === 'trend_recession')) {
    activeTrends.push({
      id: 'trend_recession',
      label: 'Macro Recession Cycle',
      description: 'Corporate hiring tightened and stock volatility increased.',
      category: 'economy',
      impactHint: 'Layoff risk · Lower asset prices',
      turnsRemaining: 3,
    });
  }
  if (aiBoomIndex > 78 && !activeTrends.some((t) => t.id === 'trend_ai_boom')) {
    activeTrends.push({
      id: 'trend_ai_boom',
      label: 'AI & Robotics Boom',
      description: 'AI startups and engineering roles command record premiums.',
      category: 'tech',
      impactHint: '+AI Pay & Equity',
      turnsRemaining: 4,
    });
  }
  if (housingCrisisIndex > 72 && !activeTrends.some((t) => t.id === 'trend_housing')) {
    activeTrends.push({
      id: 'trend_housing',
      label: 'Housing Affordability Crunch',
      description: 'Rents and home prices surged faster than baseline wages.',
      category: 'economy',
      impactHint: '+Rental Yield · Higher Living Cost',
      turnsRemaining: 4,
    });
  }

  return {
    year: state.world.year + 1,
    cycle,
    inflationRate,
    interestRate,
    aiBoomIndex,
    housingCrisisIndex,
    activeTrends: activeTrends.slice(0, 3),
    pandemicActive: rng() < 0.03,
    marketMultiplier: cycle === 'Boom' ? 1.16 : cycle === 'Expansion' ? 1.07 : cycle === 'Stagnation' ? 1.01 : cycle === 'Recession' ? 0.89 : 0.78,
  };
}

function checkAchievements(state: GameState): string[] {
  const earned = new Set(state.achievements);
  const nw = calculateNetWorth(state);
  if (nw >= 1_000_000_000) earned.add('Billionaire');
  if (state.age >= 100) earned.add('Centenarian');
  if (state.generation >= 3) earned.add('Dynasty');
  if (state.skills.ai_ml >= 90 || state.business?.fundingStage === 'Public (IPO)') earned.add('AI Pioneer');
  if (state.career.track === 'Mafia' || state.flags.includes('heist_master')) earned.add('Notorious');
  const masteredCount = Object.values(state.skills).filter((v) => v >= 80).length;
  if (masteredCount >= 3) earned.add('Polymath');
  if (state.stats.karma >= 85) earned.add('Saint');
  return Array.from(earned);
}

export function advanceTurn(
  prevState: GameState,
  timeMode: TimeMode,
  supernaturalMode: boolean,
  customMods: CustomModStorylet[]
): GameState {
  if (!prevState.alive) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  let state: GameState = {
    ...prevState,
    rngState: stateCopy,
    stats: { ...prevState.stats },
    skills: { ...prevState.skills },
    education: { ...prevState.education },
    career: { ...prevState.career },
    finance: { ...prevState.finance },
    empires: { ...prevState.empires },
    illnesses: [...(prevState.illnesses ?? [])],
    pendingOutcome: null,
    portfolio: prevState.portfolio.map((p) => ({ ...p })),
    properties: prevState.properties.map((p) => ({ ...p })),
    vehicles: prevState.vehicles.map((v) => ({ ...v })),
    npcs: prevState.npcs.map((n) => ({ ...n, memories: [...n.memories] })),
    journal: [...prevState.journal],
    history: [...prevState.history],
  };

  const stepFraction = timeMode === 'quarterly' ? 0.25 : 1;
  let agedFullYear = false;
  if (timeMode === 'quarterly') {
    const nextQuarter = state.quarterIndex + 1;
    if (nextQuarter >= 4) {
      state.quarterIndex = 0;
      state.age += 1;
      agedFullYear = true;
    } else {
      state.quarterIndex = nextQuarter;
    }
  } else {
    state.age += 1;
    state.quarterIndex = 0;
    agedFullYear = true;
  }

  if (agedFullYear) {
    state.world = tickWorldEconomy(state, rng);
    state.yearlyActivityCooldowns = [];
  }

  const currentSeason = timeMode === 'quarterly' ? SEASONS[state.quarterIndex] : undefined;
  const newLogs: JournalEntry[] = [];

  const pushLog = (
    category: JournalEntry['category'],
    title: string,
    text: string,
    deltas?: JournalEntry['deltas'],
    triggeredByTrend?: string
  ) => {
    newLogs.push({
      id: `j_${state.age}_${state.quarterIndex}_${Math.floor(rng() * 1e7)}_${newLogs.length}`,
      age: state.age,
      season: currentSeason,
      year: state.world.year,
      category,
      title,
      text,
      deltas,
      triggeredByTrend,
    });
  };

  // Prison countdown
  if (state.prisonYearsLeft > 0) {
    state.criminalRecord = true;
    state.prisonYearsLeft = Math.max(0, Number((state.prisonYearsLeft - stepFraction).toFixed(2)));
    state.stats = applyStatChanges(state.stats, { happiness: -4 * stepFraction, mentalHealth: -5 * stepFraction });
    if (state.prisonYearsLeft === 0) {
      state.prisonSecurity = null;
      pushLog('crime', 'Released From Prison', 'You walked out the prison gates as a free citizen with a criminal record.');
    }
  }

  // Education progression on full year
  if (agedFullYear) {
    if (state.age === 5 && state.education.tier === 'None') {
      state.education.tier = 'Elementary';
      state.education.enrolled = true;
      state.education.grades = state.education.grades ?? 76;
      state.education.popularity = state.education.popularity ?? 55;
      pushLog('education', 'Elementary School', 'I started elementary school today.');
    } else if (state.age === 11 && state.education.tier === 'Elementary') {
      state.education.tier = 'Middle School';
      pushLog('education', 'Middle School', 'I started middle school and got my own locker.');
    } else if (state.age === 14 && state.education.tier === 'Middle School') {
      state.education.tier = 'High School';
      pushLog('education', 'High School', 'I started high school today (part-time jobs now open!).');
    } else if (state.age === 18 && state.education.tier === 'High School' && state.education.enrolled) {
      state.education.enrolled = false;
      state.education.completedDegrees.push('High School Diploma');
      state.livingCondition = 'Private Rental';
      pushLog('education', 'Graduated High School', `I graduated from high school with a ${state.education.gpa.toFixed(2)} GPA!`);
    } else if (state.education.enrolled) {
      const smartsFactor = (state.stats.smarts - 50) * 0.006;
      const effortBonus = (state.education.studyEffort - 50) * 0.008 + smartsFactor + (state.education.aiTutorActive ? 0.25 : 0);
      state.education.gpa = Number(Math.max(1.2, Math.min(4.0, state.education.gpa + effortBonus + (rng() - 0.5) * 0.15)).toFixed(2));
      const baseGrade = state.education.grades ?? Math.round(state.education.gpa * 25);
      const smartShift = state.stats.smarts >= 65 ? 2 : state.stats.smarts < 35 ? -2 : 0;
      state.education.grades = clamp(baseGrade + (state.education.studyEffort >= 65 ? 2 : -1) + smartShift + randomInt(rng, -3, 3), 25, 100);
      state.stats = applyStatChanges(state.stats, {
        smarts: state.education.studyEffort > 65 ? 2 : 1,
        mentalHealth: state.education.studyEffort > 85 ? -3 : 0,
      });
      if (state.education.aiTutorActive) {
        state.skills.prompting = clamp(state.skills.prompting + 3, 0, 100);
      }
      if (
        (state.education.tier === 'State University' ||
          state.education.tier === 'Elite University' ||
          state.education.tier === 'Community College') &&
        state.age >= 22 &&
        state.education.major &&
        !state.education.completedDegrees.includes(state.education.major)
      ) {
        state.education.completedDegrees.push(state.education.major);
        state.education.enrolled = false;
        pushLog('education', 'University Graduation', `You earned your degree in ${state.education.major} (${state.education.tier})!`);
      } else if (
        (state.education.tier === 'Medical School' ||
          state.education.tier === 'Law School' ||
          state.education.tier === 'Business School (MBA)') &&
        state.age >= 25 &&
        !state.education.completedDegrees.includes(state.education.tier)
      ) {
        state.education.completedDegrees.push(state.education.tier);
        state.education.enrolled = false;
        pushLog('education', 'Graduate Hooding Ceremony', `You completed ${state.education.tier}! Elite careers are now open.`);
      }
    }
  }

  // Hobby yearly skill growth
  if (agedFullYear && state.hobby) {
    state.hobby = { ...state.hobby, skill: clamp(state.hobby.skill + 4, 0, 100) };
    state.stats = applyStatChanges(state.stats, { happiness: 2 });
  }

  // Career Income (14+ part-time or 18+ full-time), Pensions, Expenses, Taxes & Maintenance
  if (state.age >= 14 && state.prisonYearsLeft === 0) {
    const grossSalary = state.career.track !== 'Unemployed' ? state.career.salary * stepFraction : 0;
    const fameBonus = state.stats.fame >= 40 && ['Actor', 'Musician', 'Athlete', 'Model', 'Politician', 'Entrepreneur'].includes(state.career.track)
      ? Math.round(grossSalary * (state.stats.fame / 200))
      : 0;
    const grossPension = (state.pensionIncome ?? 0) * stepFraction;

    // Business income
    if (state.business) {
      const bizProfit = (state.business.annualRevenue - state.business.annualCosts) * stepFraction;
      state.business.cashReserve += Math.round(bizProfit);
      const growthFactor = 1 + ((state.business.rdBudgetPct - 15) * 0.004 + (state.world.aiBoomIndex > 75 && state.business.industry === 'AI Lab & Models' ? 0.14 : 0.03)) * stepFraction;
      state.business.valuation = Math.max(25000, Math.round(state.business.valuation * growthFactor));
      state.business.annualRevenue = Math.round(state.business.annualRevenue * (1 + (rng() - 0.35) * 0.14 * stepFraction));
    }

    // Rental properties income, appreciation, maintenance & mortgage
    let rentalNet = 0;
    for (const prop of state.properties) {
      const appreciation = 1 + (0.035 + (state.world.housingCrisisIndex - 50) * 0.001) * stepFraction;
      prop.value = Math.round(prop.value * appreciation);
      const maintenance = Math.round(prop.value * 0.01 * stepFraction);
      rentalNet -= maintenance;
      if (prop.rentedOut) {
        rentalNet += prop.monthlyRent * 12 * stepFraction * 0.78;
      }
      if (prop.mortgageRemaining > 0) {
        const pay = Math.min(prop.mortgageRemaining, Math.round(prop.value * 0.05 * stepFraction));
        prop.mortgageRemaining -= pay;
        rentalNet -= pay;
      }
    }

    // Vehicles depreciation & upkeep
    let vehicleUpkeep = 0;
    for (const veh of state.vehicles) {
      if (agedFullYear) {
        veh.value = Math.max(1500, Math.round(veh.value * 0.92));
      }
      vehicleUpkeep += Math.round(veh.value * 0.02 * stepFraction);
    }

    // Pet & Child-rearing costs
    const livingPets = state.npcs.filter((n) => n.alive && n.role === 'Pet');
    const dependentChildren = state.npcs.filter((n) => n.alive && n.role === 'Child' && n.age < 18);
    const familyUpkeep = Math.round((livingPets.length * 350 + dependentChildren.length * 2800) * stepFraction);

    // Loan interest accrual
    if (agedFullYear) {
      if (state.finance.personalLoanDebt > 0) {
        state.finance.personalLoanDebt = Math.round(state.finance.personalLoanDebt * 1.07);
      }
      if (state.education.studentDebt > 0) {
        state.education.studentDebt = Math.round(state.education.studentDebt * 1.045);
      }
    }

    // Empires passive revenue
    let empireIncome = 0;
    if (state.empires.cultName) empireIncome += state.empires.cultFollowers * 140 * stepFraction;
    if (state.empires.zooName) empireIncome += state.empires.zooAnimals * 2800 * stepFraction;
    if (state.empires.casinoName) empireIncome += 120000 * (state.empires.casinoHouseEdge / 5) * stepFraction;
    if (state.empires.museumOpen) empireIncome += state.museum.length * state.empires.museumTicketPrice * 220 * stepFraction;

    const totalTaxable = Math.max(0, grossSalary + fameBonus + grossPension + Math.max(0, rentalNet) + empireIncome);
    const effectiveTaxRate = state.finance.cpaHired
      ? Math.max(0, state.country.taxRateIncome - 0.05)
      : state.country.taxRateIncome;
    const taxPaid = Math.round(totalTaxable * effectiveTaxRate);
    const livingCost =
      state.age >= 18
        ? Math.round(
            (state.livingCondition === 'Homeless Shelter'
              ? 600
              : state.livingCondition === 'Off-Grid Homestead'
              ? 3500
              : state.livingCondition === 'Luxury Estate'
              ? 48000
              : 16500) *
              state.country.costOfLivingIndex *
              (1 + state.world.inflationRate / 100) *
              stepFraction
          )
        : 0;

    const netCashFlow = Math.round(totalTaxable - taxPaid + (rentalNet < 0 ? rentalNet : 0) - livingCost - vehicleUpkeep - familyUpkeep);
    state.finance.cash += netCashFlow;
    state.finance.taxPaidLastYear = taxPaid;

    // 401k growth + Credit score drift
    state.finance.retirement401k = Math.round(state.finance.retirement401k * (1 + 0.07 * stepFraction));
    if (state.finance.cash >= 0 && state.finance.creditCardBalance === 0) {
      state.finance.creditScore = clamp(state.finance.creditScore + Math.round(4 * stepFraction), 300, 850);
    } else if (state.finance.cash < -2000) {
      state.finance.creditScore = clamp(state.finance.creditScore - Math.round(18 * stepFraction), 300, 850);
    }

    // Career burnout, performance, firing, & fame progression
    if (state.career.track !== 'Unemployed') {
      state.career.yearsInRole += stepFraction;
      const burnoutDelta =
        (state.career.workHours > 50 ? 9 : state.career.workHours < 36 ? -6 : 2) -
        (state.career.remoteWork ? 4 : 0) -
        (state.career.aiCopilotActive ? 5 : 0);
      state.career.burnout = clamp(state.career.burnout + burnoutDelta * stepFraction, 0, 100);
      if (state.career.aiCopilotActive) {
        state.career.performance = clamp(state.career.performance + 6 * stepFraction, 0, 100);
      }

      // Fame career growth
      if (['Actor', 'Musician', 'Athlete', 'Combat Sports', 'Model', 'Politician', 'Entrepreneur'].includes(state.career.track) && agedFullYear) {
        if (state.career.performance >= 65) {
          state.stats = applyStatChanges(state.stats, { fame: 3 });
        }
      }

      if (state.career.burnout >= 85) {
        state.stats = applyStatChanges(state.stats, { mentalHealth: -8, happiness: -6 });
        pushLog('health', 'Career Burnout Warning', 'Working long hours pushed your stress into severe burnout. Consider taking a sick day or lowering hours.');
      }

      // Poor performance or macro recession layoff / firing check
      if (agedFullYear && (state.career.performance < 25 && rng() < 0.48)) {
        const oldTitle = state.career.title;
        state.careerHistory = [...(state.careerHistory ?? []), { title: state.career.title, employer: state.career.employer, track: state.career.track, salary: state.career.salary, startAge: Math.max(14, state.age - Math.round(state.career.yearsInRole)), endAge: state.age }];
        state.career = { ...state.career, track: 'Unemployed', title: 'Unemployed', employer: '—', salary: 0, yearsInRole: 0, burnout: 0, rankLevel: 0 };
        state.stats = applyStatChanges(state.stats, { happiness: -14, mentalHealth: -8 });
        pushLog('career', 'Terminated From Job', `Management terminated me from ${oldTitle} due to consistently poor job performance.`, { happiness: -14 });
      } else if (agedFullYear && state.world.cycle === 'Recession' && state.career.performance < 55 && rng() < 0.14) {
        const oldTitle = state.career.title;
        state.careerHistory = [...(state.careerHistory ?? []), { title: state.career.title, employer: state.career.employer, track: state.career.track, salary: state.career.salary, startAge: Math.max(14, state.age - Math.round(state.career.yearsInRole)), endAge: state.age }];
        state.career = { ...state.career, track: 'Unemployed', title: 'Unemployed', employer: '—', salary: 0, yearsInRole: 0, burnout: 0, rankLevel: 0 };
        state.stats = applyStatChanges(state.stats, { happiness: -12 });
        pushLog('career', 'Laid Off in Restructuring', `Economic downturn forced company-wide layoffs, ending my role as ${oldTitle}.`, { happiness: -12 });
      }
    }
  }

  // Low Happiness job-loss & mental-health risk
  if (agedFullYear && state.stats.happiness < 25) {
    state.stats = applyStatChanges(state.stats, { mentalHealth: -5 });
    if (state.career.track !== 'Unemployed' && rng() < 0.18) {
      const oldTitle = state.career.title;
      state.careerHistory = [...(state.careerHistory ?? []), { title: state.career.title, employer: state.career.employer, track: state.career.track, salary: state.career.salary, startAge: Math.max(14, state.age - Math.round(state.career.yearsInRole)), endAge: state.age }];
      state.career = { ...state.career, track: 'Unemployed', title: 'Unemployed', employer: '—', salary: 0, yearsInRole: 0, burnout: 0, rankLevel: 0 };
      pushLog('career', 'Lost Job Over Exhaustion', `Deep unhappiness caused me to walk out and lose my job as ${oldTitle}.`, { mentalHealth: -5 });
    } else if (rng() < 0.4) {
      pushLog('health', 'Heavy Spirits', 'Persistent unhappiness weighed on my mental energy this year. A vacation, therapy, or time with loved ones would help.', { mentalHealth: -5 });
    }
  }

  // Fame yearly decay without fame activity
  if (agedFullYear && state.stats.fame > 0) {
    const inFameCareer = ['Actor', 'Musician', 'Athlete', 'Combat Sports', 'Model', 'Politician', 'Entrepreneur', 'Royalty'].includes(state.career.track);
    if (!inFameCareer) {
      state.stats = applyStatChanges(state.stats, { fame: -5 });
    }
  }

  // Portfolio market tick + AI Trading Bot
  for (const pos of state.portfolio) {
    const cycleBias = (state.world.marketMultiplier - 1) * 0.65;
    const aiBoost = pos.assetId === 'nv_ai' && state.world.aiBoomIndex > 75 ? 0.1 : 0;
    const randomMove = (rng() - 0.46) * pos.volatility * 2;
    const pctChange = (cycleBias + aiBoost + randomMove) * stepFraction;
    pos.currentPrice = Number(Math.max(0.25, pos.currentPrice * (1 + pctChange)).toFixed(2));
    if (pos.shares > 0 && pos.dividendYield > 0) {
      state.finance.cash += Math.round(pos.shares * pos.currentPrice * pos.dividendYield * stepFraction);
    }
  }

  if (state.finance.aiTradingBotActive && state.finance.cash > 2000) {
    const skillEdge = (state.skills.ai_ml + state.skills.investing) / 400;
    const botReturn = (rng() - 0.43 + skillEdge) * 0.14 * Math.min(state.finance.cash, 250000);
    const rounded = Math.round(botReturn * stepFraction);
    state.finance.cash += rounded;
    if (Math.abs(rounded) > 500) {
      pushLog('finance', 'AI Trading Bot Settlement', `Your algorithmic bot ${rounded >= 0 ? 'captured' : 'lost'} $${Math.abs(rounded).toLocaleString()} across intraday trades.`, { cash: rounded });
    }
  }

  // Age NPCs & Pet / Relationship events
  for (const npc of state.npcs) {
    if (!npc.alive) continue;
    if (agedFullYear) npc.age += 1;
    const maxNpcAge = npc.petSpecies ? 15 : state.country.lifeExpectancy + 12;
    if (agedFullYear && npc.age > maxNpcAge - 10 && rng() < (npc.age - (maxNpcAge - 14)) * 0.08) {
      npc.alive = false;
      pushLog('relationship', `${npc.name} Passed Away`, `Your ${npc.role.toLowerCase()} ${npc.name} passed away peacefully at age ${npc.age}.`, { happiness: -16, mentalHealth: -10 });
    }
  }

  // Looks drift slowly with age + Aging health, illnesses, & mortality check
  if (agedFullYear && !state.vampire) {
    if (state.age >= 35 && state.age <= 65 && state.age % 3 === 0) {
      state.stats = applyStatChanges(state.stats, { looks: -1 });
    }
    let activeIllnesses = [...(state.illnesses ?? [])];
    if (activeIllnesses.length > 0) {
      state.stats = applyStatChanges(state.stats, { health: -2 * activeIllnesses.length, happiness: -1 });
      activeIllnesses = activeIllnesses.filter((ill) => {
        const isChronic = ill === 'High Blood Pressure' || ill === 'Migraines';
        return isChronic ? rng() > 0.15 : rng() > 0.55;
      });
      state.illnesses = activeIllnesses;
    }
    const karmaBias = state.stats.karma >= 40 ? -0.02 : state.stats.karma <= -40 ? 0.03 : 0;
    if (state.age >= 3 && activeIllnesses.length < 2 && rng() < 0.09 + karmaBias) {
      const pool = ['Common Cold', 'Influenza', 'Ear Infection', 'Migraines', 'Strep Throat', 'High Blood Pressure'];
      const picked = pickRandom(rng, pool);
      if (!activeIllnesses.includes(picked)) {
        state.illnesses = [...activeIllnesses, picked];
        state.stats = applyStatChanges(state.stats, { health: -3, happiness: -2 });
        pushLog('health', 'Illness', `I was diagnosed with ${picked}. I should visit the doctor.`, { health: -3 });
      }
    }
    if (state.age > 65) {
      const decay = Math.floor((state.age - 60) / 10) + 1;
      state.stats = applyStatChanges(state.stats, { health: -decay, looks: -1 });
    }
  }

  // Mortality check (age + low Health hazard)
  const deathRiskAge = state.vampire ? 999 : state.country.lifeExpectancy;
  const oldAgeMortality = state.age > deathRiskAge ? (state.age - deathRiskAge) * 0.055 : 0;
  const lowHealthHazard = !state.vampire && state.stats.health < 25 ? (25 - state.stats.health) * 0.004 : 0;
  if (state.stats.health <= 0 || (!state.vampire && rng() < oldAgeMortality + lowHealthHazard)) {
    state.alive = false;
    state.causeOfDeath = state.stats.health <= 0 ? 'Health Failure' : lowHealthHazard > oldAgeMortality ? 'Complications of Poor Health' : 'Natural Causes in Old Age';
    state.activeStorylet = null;
    pushLog('health', 'End of the Chronicle', `${state.name} passed away at age ${state.age} due to ${state.causeOfDeath}.`);
  } else {
    // 1-3 yearly events: 1 interactive storylet choice + 1-2 contextual/ambient events on full year
    const storylet = selectStoryletForTurn(state, rng, supernaturalMode, customMods, agedFullYear || timeMode === 'annual');
    if (storylet) {
      state.activeStorylet = storylet;
      state.storyletCooldowns = { ...state.storyletCooldowns, [storylet.storyletId]: state.age };
    }

    const desiredExtraCount = agedFullYear ? (storylet ? randomInt(rng, 1, 2) : randomInt(rng, 1, 3)) : 0;
    for (let i = 0; i < desiredExtraCount; i++) {
      // Contextual Pet / Relationship / Work / Ambient events
      const alivePet = state.npcs.find((n) => n.alive && n.role === 'Pet');
      const aliveChild = state.npcs.find((n) => n.alive && n.role === 'Child');
      if (i === 0 && alivePet && rng() < 0.35) {
        pushLog('relationship', `Moments with ${alivePet.name}`, `${alivePet.name} chased sunbeams across the living room and curled up beside you.`, { happiness: 2 });
      } else if (i === 0 && aliveChild && aliveChild.age >= 5 && aliveChild.age <= 17 && rng() < 0.35) {
        pushLog('relationship', `${aliveChild.name}'s School Year`, `Your child ${aliveChild.name} (age ${aliveChild.age}) brought home a proud art project from school.`, { happiness: 3 });
      } else if (i === 1 && state.career.track !== 'Unemployed' && state.career.performance >= 82 && rng() < 0.35) {
        const bonus = Math.max(500, Math.round(state.career.salary * 0.04));
        state.finance.cash += bonus;
        pushLog('career', 'Spot Performance Bonus', `${state.career.employer} awarded you a $${bonus.toLocaleString()} spot bonus for strong output!`, { cash: bonus, happiness: 3 });
      } else {
        const ambient = generateAmbientTurnEvent(state, rng);
        if (ambient.deltas) {
          state.stats = applyStatChanges(state.stats, ambient.deltas as Partial<CharacterStats>);
        }
        pushLog('milestone', ambient.title, ambient.text, ambient.deltas);
      }
    }
  }

  state.achievements = checkAchievements(state);
  state.journal = [...newLogs, ...state.journal].slice(0, 120);
  const point = {
    age: state.age,
    netWorth: calculateNetWorth(state),
    happiness: state.stats.happiness,
    health: state.stats.health,
  };
  const lastHist = state.history[state.history.length - 1];
  if (lastHist && lastHist.age === state.age) {
    state.history[state.history.length - 1] = point;
  } else {
    state.history.push(point);
  }
  if (state.history.length > 130) {
    state.history = [state.history[0], ...state.history.slice(-129)];
  }

  return state;
}

export function dismissOutcome(prevState: GameState): GameState {
  if (!prevState.pendingOutcome) return prevState;
  return { ...prevState, pendingOutcome: null };
}

export function resolveStoryletChoice(prevState: GameState, choiceId: string): GameState {
  if (!prevState.activeStorylet) return prevState;
  const choice = prevState.activeStorylet.choices.find((c) => c.id === choiceId);
  if (!choice) return prevState;

  const { rng, stateCopy } = makeRngFromState(prevState);
  const outcome = choice.apply(prevState, rng);

  let state: GameState = {
    ...prevState,
    rngState: stateCopy,
    stats: applyStatChanges(prevState.stats, outcome.statChanges),
    skills: { ...prevState.skills },
    finance: { ...prevState.finance, cash: prevState.finance.cash + (outcome.cashChange ?? 0) },
    career: { ...prevState.career },
    education: { ...prevState.education },
    flags: [...prevState.flags],
    npcs: prevState.npcs.map((n) => ({ ...n, memories: [...n.memories] })),
    activeStorylet: null,
  };

  if (outcome.addFlags) {
    for (const f of outcome.addFlags) {
      if (!state.flags.includes(f)) state.flags.push(f);
      if (f === 'is_vampire') state.vampire = true;
      if (f === 'college_dropout_founder') {
        state.education = { ...state.education, enrolled: false, dropout: true };
      }
    }
  }
  if (outcome.removeFlags) {
    state.flags = state.flags.filter((f) => !outcome.removeFlags!.includes(f));
  }
  if (outcome.skillGain) {
    state.skills[outcome.skillGain.skill] = clamp(state.skills[outcome.skillGain.skill] + outcome.skillGain.amount, 0, 100);
  }
  if (outcome.npcMemory) {
    const targetId = prevState.activeStorylet.targetNpcId;
    const npc = state.npcs.find((n) => n.id === targetId || n.role === outcome.npcMemory!.npcRoleOrId);
    if (npc) {
      npc.relationship = clamp(npc.relationship + outcome.npcMemory.relationDelta, 0, 100);
      npc.memories.unshift({
        age: state.age,
        year: state.world.year,
        summary: outcome.npcMemory.summary,
        sentiment: outcome.npcMemory.sentiment,
        weight: Math.abs(outcome.npcMemory.relationDelta),
      });
    }
  }
  if (outcome.prisonYears && outcome.prisonYears > 0) {
    state.criminalRecord = true;
    state.prisonYearsLeft = Number((state.prisonYearsLeft + outcome.prisonYears).toFixed(2));
    state.prisonSecurity = state.prisonSecurity ?? (state.age < 18 ? 'Minimum' : 'Medium');
    state.education.enrolled = false;
    if (state.career.track !== 'Unemployed') {
      state.careerHistory = [...(state.careerHistory ?? []), { title: state.career.title, employer: state.career.employer, track: state.career.track, salary: state.career.salary, startAge: Math.max(14, state.age - Math.round(state.career.yearsInRole)), endAge: state.age }];
      state.career = {
        ...state.career,
        track: 'Unemployed',
        title: 'Unemployed',
        employer: '—',
        salary: 0,
        yearsInRole: 0,
        burnout: 0,
      };
    }
  }

  let fatalTriggered = false;
  if (outcome.fatalChance && outcome.fatalChance > 0 && !state.vampire && rng() < outcome.fatalChance) {
    fatalTriggered = true;
    state.alive = false;
    state.causeOfDeath = 'Fatal Misadventure';
  } else if (state.stats.health <= 0 && !state.vampire) {
    state.alive = false;
    state.causeOfDeath = 'Health Failure';
  }

  if (outcome.triggerMiniGame && state.alive) {
    state.activeMiniGame = outcome.triggerMiniGame;
  }

  const deltas: JournalEntry['deltas'] = { ...(outcome.statChanges ?? {}) };
  if (outcome.cashChange) deltas.cash = outcome.cashChange;

  const entry: JournalEntry = {
    id: makeId('j_evt', rng),
    age: state.age,
    year: state.world.year,
    category: outcome.prisonYears ? 'crime' : fatalTriggered ? 'health' : 'milestone',
    title: prevState.activeStorylet.title,
    text: outcome.logText,
    deltas,
    triggeredByMemory: prevState.activeStorylet.memoryHook,
    triggeredByTrend: prevState.activeStorylet.trendHook,
  };

  state.journal = [entry, ...state.journal].slice(0, 120);
  if (!state.alive) {
    state.journal = [
      {
        id: makeId('j_die', rng),
        age: state.age,
        year: state.world.year,
        category: 'health' as const,
        title: 'End of Life',
        text: `I passed away at age ${state.age} due to ${state.causeOfDeath}.`,
      },
      ...state.journal,
    ].slice(0, 120);
  } else if (!outcome.triggerMiniGame) {
    const netNegative = Boolean(outcome.prisonYears) || (outcome.statChanges?.health ?? 0) < -5 || (outcome.statChanges?.happiness ?? 0) < -5;
    state.pendingOutcome = {
      id: makeId('out', rng),
      title: prevState.activeStorylet.title,
      body: outcome.logText,
      tone: netNegative ? 'bad' : 'good',
      deltas,
    };
  }
  state.achievements = checkAchievements(state);
  return state;
}

export function resolveMiniGameResult(prevState: GameState, type: MiniGameType, won: boolean): GameState {
  const { rng, stateCopy } = makeRngFromState(prevState);
  let state: GameState = {
    ...prevState,
    rngState: stateCopy,
    stats: { ...prevState.stats },
    finance: { ...prevState.finance },
    career: { ...prevState.career },
    education: { ...prevState.education },
    flags: [...prevState.flags],
    activeMiniGame: null,
  };

  const jailPlayer = (years: number, security: 'Minimum' | 'Medium' | 'Maximum') => {
    state.criminalRecord = true;
    state.prisonYearsLeft = years;
    state.prisonSecurity = security;
    state.education.enrolled = false;
    if (state.career.track !== 'Unemployed') {
      state.careerHistory = [...(state.careerHistory ?? []), { title: state.career.title, employer: state.career.employer, track: state.career.track, salary: state.career.salary, startAge: Math.max(14, state.age - Math.round(state.career.yearsInRole)), endAge: state.age }];
      state.career = {
        ...state.career,
        track: 'Unemployed',
        title: 'Unemployed',
        employer: '—',
        salary: 0,
        yearsInRole: 0,
        burnout: 0,
      };
    }
  };

  if (type === 'prison_escape') {
    if (won) {
      state.prisonYearsLeft = 0;
      state.prisonSecurity = null;
      state.stats = applyStatChanges(state.stats, { happiness: 22, fame: 10, karma: -10 });
      const text = 'I outsmarted every guard patrol and slipped under the outer perimeter wire to freedom!';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'crime' as const, title: 'Prison Break!', text, deltas: { happiness: 22, fame: 10 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Escaped!', body: text, tone: 'good', deltas: { happiness: 22, fame: 10 } };
    } else {
      state.prisonYearsLeft += 2;
      state.stats = applyStatChanges(state.stats, { health: -12, happiness: -15 });
      const text = 'Searchlights caught me in the yard. Two extra years were added to my sentence.';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'crime' as const, title: 'Escape Foiled', text, deltas: { health: -12, happiness: -15 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Caught Escaping!', body: text, tone: 'bad', deltas: { health: -12, happiness: -15 } };
    }
  } else if (type === 'bank_heist') {
    if (won) {
      const loot = randomInt(rng, 180000, 520000);
      state.finance.cash += loot;
      if (!state.flags.includes('heist_master')) state.flags.push('heist_master');
      state.stats = applyStatChanges(state.stats, { happiness: 18, karma: -25, fame: 8 });
      const text = `I bypassed the vault alarms and escaped with $${loot.toLocaleString()} in untraceable cash!`;
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'crime' as const, title: 'Bank Robbery', text, deltas: { cash: loot } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Heist Successful!', body: text, tone: 'good', deltas: { cash: loot } };
    } else {
      jailPlayer(6, 'Maximum');
      state.stats = applyStatChanges(state.stats, { happiness: -24, karma: -20 });
      const text = 'Silent alarms tripped SWAT response. I was sentenced to 6 years in Maximum Security and lost my job.';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'crime' as const, title: 'Arrested!', text, deltas: { happiness: -24 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Busted!', body: text, tone: 'bad', deltas: { happiness: -24 } };
    }
  } else if (type === 'tactical_sweep') {
    if (won) {
      state.career.salary = Math.round(state.career.salary * 1.18);
      state.finance.cash += 15000;
      state.stats = applyStatChanges(state.stats, { fame: 8, charisma: 6, happiness: 12 });
      const text = 'I cleared the entire minefield without a casualty and earned a promotion plus a $15,000 bonus!';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'career' as const, title: 'Medal of Valor', text, deltas: { cash: 15000, fame: 8 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Medal of Valor!', body: text, tone: 'good', deltas: { cash: 15000, fame: 8 } };
    } else {
      state.stats = applyStatChanges(state.stats, { health: -25, mentalHealth: -18 });
      const text = 'A buried charge detonated near my squad. Medics evacuated me for recovery.';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'health' as const, title: 'Deployment Injury', text, deltas: { health: -25, mentalHealth: -18 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Injured in Action', body: text, tone: 'bad', deltas: { health: -25, mentalHealth: -18 } };
    }
  } else if (type === 'apex_racing') {
    if (won) {
      state.empires.racingLeagueRank += 1;
      state.finance.cash += 85000;
      state.stats = applyStatChanges(state.stats, { fame: 10, happiness: 15 });
      state.skills.driving = clamp(state.skills.driving + 8, 0, 100);
      const text = 'I nailed every apex and took the checkered flag for an $85,000 prize purse!';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'milestone' as const, title: 'Grand Prix Victory', text, deltas: { cash: 85000, fame: 10 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Checkered Flag!', body: text, tone: 'good', deltas: { cash: 85000, fame: 10 } };
    } else {
      state.stats = applyStatChanges(state.stats, { health: -14, happiness: -8 });
      const text = 'I brushed the barrier on lap 14 and limped back to the pit lane.';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'health' as const, title: 'Barrier Spinout', text, deltas: { health: -14 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Race Crash', body: text, tone: 'bad', deltas: { health: -14 } };
    }
  } else if (type === 'dmv_test') {
    const prevLic = state.licenses ?? { driver: false, boating: false, pilot: false };
    if (won) {
      state.licenses = { ...prevLic, driver: true };
      state.skills.driving = clamp(state.skills.driving + 15, 0, 100);
      state.stats = applyStatChanges(state.stats, { happiness: 8 });
      const text = 'I aced the DMV road-rules exam and got my official Driver\'s License!';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'milestone' as const, title: "Driver's License Earned", text, deltas: { happiness: 8 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'DMV Test Passed!', body: text, tone: 'good', deltas: { happiness: 8 } };
    } else {
      state.stats = applyStatChanges(state.stats, { happiness: -5 });
      const text = 'I failed the DMV written exam. Better study the road signs and try again.';
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'milestone' as const, title: 'Failed DMV Exam', text, deltas: { happiness: -5 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'DMV Test Failed', body: text, tone: 'bad', deltas: { happiness: -5 } };
    }
  } else if (type === 'blackjack') {
    const bet = 250;
    const addictions = [...(state.addictions ?? [])];
    if (won) {
      state.finance.cash += bet;
      state.stats = applyStatChanges(state.stats, { happiness: 7 });
      const text = `I beat the dealer at the Blackjack table and won $${bet.toLocaleString()}!`;
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'finance' as const, title: 'Blackjack Win!', text, deltas: { cash: bet, happiness: 7 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Blackjack Winner!', body: text, tone: 'good', deltas: { cash: bet, happiness: 7 } };
    } else {
      state.finance.cash = Math.max(0, state.finance.cash - bet);
      state.stats = applyStatChanges(state.stats, { happiness: -5 });
      if (!addictions.includes('Gambling') && rng() < 0.14) {
        addictions.push('Gambling');
        state.addictions = addictions;
      }
      const text = `The dealer took the hand and I lost $${bet.toLocaleString()} at the casino.`;
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'finance' as const, title: 'Blackjack Loss', text, deltas: { cash: -bet, happiness: -5 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'House Wins', body: text, tone: 'bad', deltas: { cash: -bet, happiness: -5 } };
    }
  } else if (type === 'horse_racing') {
    const bet = 500;
    const payout = 1500; // 4x gross, +$1,500 net
    const addictions = [...(state.addictions ?? [])];
    if (won) {
      state.finance.cash += payout;
      state.stats = applyStatChanges(state.stats, { happiness: 11 });
      const text = `My thoroughbred surged at the final furlong! I cashed a $${(bet + payout).toLocaleString()} ticket (+$${payout.toLocaleString()} net).`;
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'finance' as const, title: 'Horse Race Winner!', text, deltas: { cash: payout, happiness: 11 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Photo Finish Win!', body: text, tone: 'good', deltas: { cash: payout, happiness: 11 } };
    } else {
      state.finance.cash = Math.max(0, state.finance.cash - bet);
      state.stats = applyStatChanges(state.stats, { happiness: -6 });
      if (!addictions.includes('Gambling') && rng() < 0.16) {
        addictions.push('Gambling');
        state.addictions = addictions;
      }
      const text = `My horse faded in the stretch and I lost my $${bet.toLocaleString()} wager.`;
      state.journal = [{ id: makeId('j_mg', rng), age: state.age, year: state.world.year, category: 'finance' as const, title: 'Horse Race Loss', text, deltas: { cash: -bet, happiness: -6 } }, ...state.journal].slice(0, 120);
      state.pendingOutcome = { id: makeId('out', rng), title: 'Lost at the Track', body: text, tone: 'bad', deltas: { cash: -bet, happiness: -6 } };
    }
  }

  state.achievements = checkAchievements(state);
  return state;
}

export function trainSkill(prevState: GameState, skillId: SkillId): GameState {
  if (prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const cost = skillId === 'ai_ml' || skillId === 'coding' ? 250 : 120;
  if (prevState.finance.cash < cost && prevState.age >= 18) return prevState;

  const gain = randomInt(rng, 5, 11);
  const newVal = clamp(prevState.skills[skillId] + gain, 0, 100);
  const skillDef = SKILL_DEFINITIONS.find((s) => s.id === skillId);

  const state: GameState = {
    ...prevState,
    rngState: stateCopy,
    skills: { ...prevState.skills, [skillId]: newVal },
    finance: { ...prevState.finance, cash: prevState.age >= 18 ? prevState.finance.cash - cost : prevState.finance.cash },
    stats: applyStatChanges(prevState.stats, { smarts: 2, mentalHealth: -1 }),
    journal: [
      {
        id: makeId('j_sk', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'education' as const,
        title: `Trained ${skillDef?.name ?? skillId}`,
        text: `Focused deliberate practice pushed your ${skillDef?.name ?? skillId} mastery to ${newVal}/100.`,
        deltas: prevState.age >= 18 ? { cash: -cost, smarts: 2 } : { smarts: 2 },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
  state.achievements = checkAchievements(state);
  return state;
}

export function enrollEducation(prevState: GameState, tier: EducationTier, major?: string): GameState {
  if (prevState.age < 18 || prevState.education.enrolled || prevState.prisonYearsLeft > 0) return prevState;
  const isGrad = tier === 'Medical School' || tier === 'Law School' || tier === 'Business School (MBA)' || tier === 'PhD Program';
  if (isGrad && prevState.education.completedDegrees.includes(tier)) return prevState;
  const chosenMajor = major ?? prevState.education.major ?? UNIVERSITY_MAJORS[0];
  if (!isGrad && prevState.education.completedDegrees.includes(chosenMajor)) return prevState;

  const { rng, stateCopy } = makeRngFromState(prevState);
  const grades = prevState.education.grades ?? Math.round(prevState.education.gpa * 25);
  // Admissions gate by grades & smarts
  if (tier === 'Elite University' && grades < 78 && prevState.stats.smarts < 75) {
    const text = `Elite University admissions turned down your application (Grades ${grades}%, Smarts ${prevState.stats.smarts}%). Try State University or boost your Smarts!`;
    return {
      ...prevState,
      rngState: stateCopy,
      pendingOutcome: { id: makeId('out', rng), title: 'Application Rejected', body: text, tone: 'bad' },
      journal: [{ id: makeId('j_edu', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'Admissions Rejected', text }, ...prevState.journal].slice(0, 120),
    };
  }
  if ((tier === 'Medical School' || tier === 'Law School') && prevState.stats.smarts < 68) {
    const text = `${tier} admissions require stronger academic credentials (Smarts 68+ recommended).`;
    return {
      ...prevState,
      rngState: stateCopy,
      pendingOutcome: { id: makeId('out', rng), title: 'Application Rejected', body: text, tone: 'bad' },
      journal: [{ id: makeId('j_edu', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'Admissions Rejected', text }, ...prevState.journal].slice(0, 120),
    };
  }

  const tuition =
    tier === 'Elite University'
      ? Math.round(prevState.country.universityTuitionBase * 1.8)
      : tier === 'Community College'
      ? Math.round(prevState.country.universityTuitionBase * 0.35)
      : isGrad
      ? Math.round(prevState.country.universityTuitionBase * 1.6)
      : prevState.country.universityTuitionBase;

  const scholarship = prevState.stats.smarts >= 85 || prevState.flags.includes('olympiad_winner');
  const finalDebt = scholarship ? 0 : tuition;
  const text = scholarship
    ? `Full Merit Scholarship! You enrolled in ${tier} (${chosenMajor}) debt-free.`
    : `You were accepted into ${tier} (${chosenMajor}) with $${finalDebt.toLocaleString()} in tuition loans.`;

  return {
    ...prevState,
    rngState: stateCopy,
    education: {
      ...prevState.education,
      tier,
      enrolled: true,
      major: chosenMajor,
      hasScholarship: scholarship,
      studentDebt: prevState.education.studentDebt + finalDebt,
    },
    pendingOutcome: { id: makeId('out', rng), title: `Accepted to ${tier}!`, body: text, tone: 'good' },
    journal: [
      {
        id: makeId('j_edu', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'education' as const,
        title: `Enrolled in ${tier}`,
        text,
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function dropOutEducation(prevState: GameState): GameState {
  if (!prevState.education.enrolled) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const text = `You withdrew from ${prevState.education.tier} to pursue other paths.`;
  return {
    ...prevState,
    rngState: stateCopy,
    education: { ...prevState.education, enrolled: false, dropout: true },
    pendingOutcome: { id: makeId('out', rng), title: 'Dropped Out', body: text, tone: 'neutral' },
    journal: [
      {
        id: makeId('j_drop', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'education' as const,
        title: `Withdrew from ${prevState.education.tier}`,
        text,
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function applyForJob(prevState: GameState, listingId: string): GameState {
  if (prevState.prisonYearsLeft > 0) return prevState;
  const job: CareerListing | undefined = CAREER_CATALOG.find((j) => j.id === listingId);
  if (!job) return prevState;
  if (prevState.age < job.minAge) return prevState;
  if (job.requiresDegree && !prevState.education.completedDegrees.includes(job.requiresDegree)) return prevState;
  if (job.minSmarts && prevState.stats.smarts < job.minSmarts) return prevState;
  if (job.minCharisma && prevState.stats.charisma < job.minCharisma) return prevState;
  if (job.minLooks && prevState.stats.looks < job.minLooks) return prevState;

  const { rng, stateCopy } = makeRngFromState(prevState);

  if (job.requiresCleanRecord && prevState.criminalRecord) {
    const text = `${job.employer} ran a background check and rejected my application as ${job.title} due to my criminal record.`;
    return {
      ...prevState,
      rngState: stateCopy,
      pendingOutcome: { id: makeId('out', rng), title: 'Background Check Failed', body: text, tone: 'bad' },
      journal: [{ id: makeId('j_job', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Rejected (Record)', text }, ...prevState.journal].slice(0, 120),
    };
  }

  // Interview check against stats (strongly overqualified applicants pass cleanly; borderline applicants risk rejection)
  const reqSmarts = job.minSmarts ?? 40;
  const overqualified = prevState.stats.smarts >= reqSmarts + 18 && prevState.stats.charisma >= (job.minCharisma ?? 30);
  const interviewOdds = overqualified
    ? 1.0
    : clamp(56 + (prevState.stats.smarts - reqSmarts) * 1.4 + (prevState.stats.charisma - 45) * 0.65, 32, 95) / 100;
  if (rng() > interviewOdds) {
    const text = `I interviewed for ${job.title} at ${job.employer}, but the hiring panel went with another candidate.`;
    return {
      ...prevState,
      rngState: stateCopy,
      stats: applyStatChanges(prevState.stats, { happiness: -3 }),
      pendingOutcome: { id: makeId('out', rng), title: 'Interview Rejected', body: text, tone: 'bad', deltas: { happiness: -3 } },
      journal: [{ id: makeId('j_job', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Interview Rejected', text }, ...prevState.journal].slice(0, 120),
    };
  }

  const supervisorName = `${pickRandom(rng, [...FIRST_NAMES_FEMALE, ...FIRST_NAMES_MALE])} ${pickRandom(rng, LAST_NAMES)}`;

  // Archive old career to careerHistory and refresh Boss + Coworker NPCs
  const updatedHistory =
    prevState.career.track !== 'Unemployed'
      ? [
          ...(prevState.careerHistory ?? []),
          {
            title: prevState.career.title,
            employer: prevState.career.employer,
            track: prevState.career.track,
            salary: prevState.career.salary,
            startAge: Math.max(14, prevState.age - Math.round(prevState.career.yearsInRole)),
            endAge: prevState.age,
          },
        ]
      : [...(prevState.careerHistory ?? [])];

  const nonWorkNpcs = prevState.npcs.filter((n) => n.role !== 'Boss' && n.role !== 'Coworker');
  const bossNpc: NpcCharacter = {
    ...createNpc(rng, 'Boss', supervisorName.split(' ')[1] ?? 'Morgan', clamp(prevState.age + randomInt(rng, 5, 18), 26, 65), prevState.generation, 66),
    name: supervisorName,
    occupation: `${job.employer} Manager`,
  };
  const coworkerNpc: NpcCharacter = {
    ...createNpc(rng, 'Coworker', pickRandom(rng, LAST_NAMES), clamp(prevState.age + randomInt(rng, -5, 6), 18, 62), prevState.generation, 68),
    occupation: job.title,
  };

  const prestigeMult =
    prevState.education.completedDegrees.length > 1
      ? 1.15
      : prevState.education.tier === 'Elite University'
      ? 1.22
      : 1.0;
  const aiBoost = job.track === 'Tech & AI' && prevState.world.aiBoomIndex > 75 ? 1.18 : 1.0;
  const salary = Math.round(job.baseSalary * prestigeMult * aiBoost);
  const text = `I passed the interview and got hired as a ${job.title} at ${job.employer} making $${salary.toLocaleString()}/year!`;

  return {
    ...prevState,
    rngState: stateCopy,
    careerHistory: updatedHistory,
    npcs: [bossNpc, coworkerNpc, ...nonWorkNpcs],
    career: {
      track: job.track,
      title: job.title,
      employer: job.employer,
      salary,
      yearsInRole: 0,
      performance: 75,
      workHours: 42,
      remoteWork: Boolean(job.remoteFriendly),
      aiCopilotActive: prevState.career.aiCopilotActive,
      burnout: 5,
      rankLevel: 1,
      pensionEligible: job.track === 'Military' || job.track === 'Astronaut' || job.track === 'Politician' || job.track === 'Public Service',
      supervisorName,
      supervisorRelation: bossNpc.relationship,
    },
    pendingOutcome: {
      id: makeId('out', rng),
      title: 'You Got the Job!',
      body: text,
      tone: 'good',
    },
    journal: [
      {
        id: makeId('j_job', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'career' as const,
        title: `Hired: ${job.title}`,
        text,
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

// === REAL BITLIFE SCHOOL & CAREER ACTION LOOPS ===

export function studyHarder(prevState: GameState): GameState {
  if (!prevState.alive || !prevState.education.enrolled || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const curGrades = prevState.education.grades ?? Math.round(prevState.education.gpa * 25);
  const nextGrades = clamp(curGrades + randomInt(rng, 8, 15), 20, 100);
  const nextGpa = Number(Math.min(4.0, prevState.education.gpa + 0.18).toFixed(2));
  const text = `I hit the books hard and brought my grades up to ${nextGrades}% (${nextGpa.toFixed(2)} GPA).`;

  return {
    ...prevState,
    rngState: stateCopy,
    stats: applyStatChanges(prevState.stats, { smarts: 3, happiness: -1 }),
    education: { ...prevState.education, grades: nextGrades, gpa: nextGpa },
    pendingOutcome: {
      id: makeId('out', rng),
      title: 'Studied Harder',
      body: text,
      tone: 'good',
      deltas: { smarts: 3 },
    },
    journal: [
      { id: makeId('j_stu', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'Studied Harder', text, deltas: { smarts: 3 } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function joinSchoolClub(prevState: GameState, clubName: string): GameState {
  if (!prevState.alive || !prevState.education.enrolled || prevState.education.clubs.includes(clubName)) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const curPop = prevState.education.popularity ?? 55;
  const nextPop = clamp(curPop + randomInt(rng, 6, 12), 0, 100);
  const statChanges: Partial<CharacterStats> =
    clubName === 'Track Team' ? { health: 4, happiness: 4 } : clubName === 'Drama Club' ? { charisma: 5, looks: 2 } : { smarts: 4, charisma: 2 };
  const text = `I joined the ${clubName} at school and immediately clicked with the other members.`;

  return {
    ...prevState,
    rngState: stateCopy,
    stats: applyStatChanges(prevState.stats, statChanges),
    education: { ...prevState.education, clubs: [...prevState.education.clubs, clubName], popularity: nextPop },
    pendingOutcome: { id: makeId('out', rng), title: `Joined ${clubName}`, body: text, tone: 'good', deltas: statChanges },
    journal: [
      { id: makeId('j_club', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: clubName, text, deltas: statChanges },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function skipSchool(prevState: GameState): GameState {
  if (!prevState.alive || !prevState.education.enrolled || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const curGrades = prevState.education.grades ?? Math.round(prevState.education.gpa * 25);
  const curPop = prevState.education.popularity ?? 55;
  const caught = rng() < 0.42;

  if (caught) {
    const nextGrades = clamp(curGrades - 8, 10, 100);
    const text = 'The Vice Principal spotted me sneaking behind the bleachers and gave me detention!';
    return {
      ...prevState,
      rngState: stateCopy,
      stats: applyStatChanges(prevState.stats, { happiness: -9, karma: -4 }),
      education: { ...prevState.education, grades: nextGrades },
      pendingOutcome: { id: makeId('out', rng), title: 'Detention!', body: text, tone: 'bad', deltas: { happiness: -9 } },
      journal: [{ id: makeId('j_skip', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'Detention', text, deltas: { happiness: -9 } }, ...prevState.journal].slice(0, 120),
    };
  }

  const nextGrades = clamp(curGrades - 4, 10, 100);
  const nextPop = clamp(curPop + 7, 0, 100);
  const text = 'I skipped class to hang out at the mall with friends and nobody noticed!';
  return {
    ...prevState,
    rngState: stateCopy,
    stats: applyStatChanges(prevState.stats, { happiness: 8, karma: -3 }),
    education: { ...prevState.education, grades: nextGrades, popularity: nextPop },
    pendingOutcome: { id: makeId('out', rng), title: 'Skipped School', body: text, tone: 'good', deltas: { happiness: 8 } },
    journal: [{ id: makeId('j_skip', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'Skipped School', text, deltas: { happiness: 8 } }, ...prevState.journal].slice(0, 120),
  };
}

export function interactClassmate(prevState: GameState, action: 'befriend' | 'compliment' | 'prank'): GameState {
  if (!prevState.alive || !prevState.education.enrolled) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const mateFirst = pickRandom(rng, [...FIRST_NAMES_FEMALE, ...FIRST_NAMES_MALE]);
  const mateLast = pickRandom(rng, LAST_NAMES);
  const mateName = `${mateFirst} ${mateLast}`;
  const curPop = prevState.education.popularity ?? 55;

  if (action === 'befriend') {
    const newFriend = createNpc(rng, 'Friend', mateLast, prevState.age, prevState.generation, 76);
    const text = `I started talking with ${newFriend.name} between classes and we became friends!`;
    return {
      ...prevState,
      rngState: stateCopy,
      npcs: [newFriend, ...prevState.npcs],
      stats: applyStatChanges(prevState.stats, { happiness: 6, charisma: 2 }),
      education: { ...prevState.education, popularity: clamp(curPop + 5, 0, 100) },
      pendingOutcome: { id: makeId('out', rng), title: 'New Friend!', body: text, tone: 'good', deltas: { happiness: 6 } },
      journal: [{ id: makeId('j_cm', rng), age: prevState.age, year: prevState.world.year, category: 'relationship' as const, title: 'New Friend', text, deltas: { happiness: 6 } }, ...prevState.journal].slice(0, 120),
    };
  }
  if (action === 'compliment') {
    const text = `I complimented ${mateName} on their style, and everyone at lunch thought I was super chill.`;
    return {
      ...prevState,
      rngState: stateCopy,
      stats: applyStatChanges(prevState.stats, { happiness: 4, charisma: 3 }),
      education: { ...prevState.education, popularity: clamp(curPop + 6, 0, 100) },
      pendingOutcome: { id: makeId('out', rng), title: 'Classmate Interaction', body: text, tone: 'good', deltas: { happiness: 4, charisma: 3 } },
      journal: [{ id: makeId('j_cm', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'School Socializing', text, deltas: { happiness: 4 } }, ...prevState.journal].slice(0, 120),
    };
  }
  const busted = rng() < 0.45;
  const text = busted
    ? `My prank on ${mateName} backfired when the teacher walked in—straight to the Principal's office!`
    : `I pulled a legendary prank on ${mateName} and the whole hallway cracked up!`;
  return {
    ...prevState,
    rngState: stateCopy,
    stats: applyStatChanges(prevState.stats, busted ? { happiness: -7, karma: -6 } : { happiness: 6, karma: -4 }),
    education: { ...prevState.education, popularity: clamp(curPop + (busted ? -4 : 8), 0, 100) },
    pendingOutcome: { id: makeId('out', rng), title: busted ? 'Busted!' : 'Prank Pulled Off', body: text, tone: busted ? 'bad' : 'neutral' },
    journal: [{ id: makeId('j_cm', rng), age: prevState.age, year: prevState.world.year, category: 'education' as const, title: 'School Prank', text }, ...prevState.journal].slice(0, 120),
  };
}

export function workHarder(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const nextPerf = clamp(prevState.career.performance + randomInt(rng, 8, 15), 0, 100);
  const nextRel = clamp((prevState.career.supervisorRelation ?? 60) + 3, 0, 100);
  const nextBurn = clamp(prevState.career.burnout + 8, 0, 100);
  const text = `I stayed late and knocked out every assignment at ${prevState.career.employer}. My performance is now ${nextPerf}%.`;

  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, performance: nextPerf, supervisorRelation: nextRel, burnout: nextBurn },
    stats: applyStatChanges(prevState.stats, { happiness: -2 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Worked Harder', body: text, tone: 'good' },
    journal: [{ id: makeId('j_wk', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Worked Harder', text }, ...prevState.journal].slice(0, 120),
  };
}

export function kissUpSupervisor(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const supName = prevState.career.supervisorName ?? 'My supervisor';
  const curRel = prevState.career.supervisorRelation ?? 60;
  const backfired = rng() < 0.28;

  if (backfired) {
    const nextRel = clamp(curRel - 9, 0, 100);
    const text = `${supName} saw straight through my flattery and told me to stop sucking up and get back to work.`;
    return {
      ...prevState,
      rngState: stateCopy,
      career: { ...prevState.career, supervisorRelation: nextRel },
      stats: applyStatChanges(prevState.stats, { happiness: -4 }),
      pendingOutcome: { id: makeId('out', rng), title: 'Awkward Moment', body: text, tone: 'bad', deltas: { happiness: -4 } },
      journal: [{ id: makeId('j_boss', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Boss Kiss-Up Backfired', text }, ...prevState.journal].slice(0, 120),
    };
  }

  const nextRel = clamp(curRel + randomInt(rng, 10, 18), 0, 100);
  const text = `I brought ${supName} coffee and praised their quarterly deck. They loved it!`;
  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, supervisorRelation: nextRel, performance: clamp(prevState.career.performance + 3, 0, 100) },
    stats: applyStatChanges(prevState.stats, { happiness: 2 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Kissed Up to Supervisor', body: text, tone: 'good' },
    journal: [{ id: makeId('j_boss', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Impressed Supervisor', text }, ...prevState.journal].slice(0, 120),
  };
}

export function askForPromotion(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const supRel = prevState.career.supervisorRelation ?? 60;
  const qualified = prevState.career.performance >= 72 && supRel >= 50 && prevState.career.rankLevel < 8;

  if (qualified && rng() < 0.78) {
    const nextRank = prevState.career.rankLevel + 1;
    const matchedCatalog = CAREER_CATALOG.find((c) => c.employer === prevState.career.employer && c.track === prevState.career.track);
    const ladder = matchedCatalog?.ladder;
    let nextTitle: string;
    if (ladder && nextRank - 1 < ladder.length) {
      nextTitle = ladder[nextRank - 1];
    } else {
      const prefixes = ['', 'Senior ', 'Lead ', 'Principal ', 'Director, ', 'VP of ', 'Executive ', 'Chief '];
      const cleanBase = prevState.career.title.replace(/^(Senior |Lead |Principal |Director, |VP of |Executive |Chief )/, '');
      nextTitle = `${prefixes[Math.min(nextRank - 1, prefixes.length - 1)]}${cleanBase}`;
    }
    const nextSalary = Math.round(prevState.career.salary * 1.22);
    const text = `I was promoted to ${nextTitle} at ${prevState.career.employer} with a new salary of $${nextSalary.toLocaleString()}/year!`;

    return {
      ...prevState,
      rngState: stateCopy,
      careerHistory: [...(prevState.careerHistory ?? []), { title: prevState.career.title, employer: prevState.career.employer, track: prevState.career.track, salary: prevState.career.salary, startAge: Math.max(14, prevState.age - Math.round(prevState.career.yearsInRole)), endAge: prevState.age }],
      career: { ...prevState.career, rankLevel: nextRank, title: nextTitle, salary: nextSalary, yearsInRole: 0 },
      stats: applyStatChanges(prevState.stats, { happiness: 14 }),
      pendingOutcome: { id: makeId('out', rng), title: 'Promoted!', body: text, tone: 'good', deltas: { happiness: 14 } },
      journal: [{ id: makeId('j_promo', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Promoted!', text, deltas: { happiness: 14 } }, ...prevState.journal].slice(0, 120),
    };
  }

  const reason =
    prevState.career.performance < 72
      ? 'My supervisor said my job performance is not strong enough yet for a promotion.'
      : 'My supervisor said there are no senior openings right now and turned me down.';
  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, supervisorRelation: clamp(supRel - 4, 0, 100) },
    stats: applyStatChanges(prevState.stats, { happiness: -4 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Promotion Denied', body: reason, tone: 'bad', deltas: { happiness: -4 } },
    journal: [{ id: makeId('j_promo', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Promotion Denied', text: reason }, ...prevState.journal].slice(0, 120),
  };
}

export function askForRaise(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const supRel = prevState.career.supervisorRelation ?? 60;
  if (prevState.career.performance >= 65 && supRel >= 55 && rng() < 0.7) {
    const pct = randomInt(rng, 6, 13);
    const nextSalary = Math.round(prevState.career.salary * (1 + pct / 100));
    const text = `My supervisor approved a ${pct}% raise! I now earn $${nextSalary.toLocaleString()}/year.`;
    return {
      ...prevState,
      rngState: stateCopy,
      career: { ...prevState.career, salary: nextSalary },
      stats: applyStatChanges(prevState.stats, { happiness: 8 }),
      pendingOutcome: { id: makeId('out', rng), title: 'Raise Approved!', body: text, tone: 'good', deltas: { happiness: 8 } },
      journal: [{ id: makeId('j_raise', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Salary Raise', text, deltas: { happiness: 8 } }, ...prevState.journal].slice(0, 120),
    };
  }
  const text = 'My supervisor laughed off my request for a raise and pointed at the budget freeze.';
  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, supervisorRelation: clamp(supRel - 6, 0, 100) },
    stats: applyStatChanges(prevState.stats, { happiness: -3 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Raise Denied', body: text, tone: 'bad', deltas: { happiness: -3 } },
    journal: [{ id: makeId('j_raise', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Raise Denied', text }, ...prevState.journal].slice(0, 120),
  };
}

export function takeSickDay(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const nextPerf = clamp(prevState.career.performance - 3, 0, 100);
  const nextBurn = clamp(prevState.career.burnout - 14, 0, 100);
  const text = `I called in a paid sick day at ${prevState.career.employer} to rest and recharge.`;
  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, performance: nextPerf, burnout: nextBurn },
    stats: applyStatChanges(prevState.stats, { health: 5, mentalHealth: 6, happiness: 3 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Took a Sick Day', body: text, tone: 'good', deltas: { health: 5, mentalHealth: 6 } },
    journal: [{ id: makeId('j_sick', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Sick Day', text, deltas: { health: 5, mentalHealth: 6 } }, ...prevState.journal].slice(0, 120),
  };
}

export function networkAtWork(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.prisonYearsLeft > 0) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const nextPerf = clamp(prevState.career.performance + 4, 0, 100);
  const nextRel = clamp((prevState.career.supervisorRelation ?? 60) + 4, 0, 100);
  const text = `I attended an industry mixer with peers from ${prevState.career.employer} and strengthened my reputation.`;
  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, performance: nextPerf, supervisorRelation: nextRel },
    stats: applyStatChanges(prevState.stats, { charisma: 4, happiness: 2 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Networked', body: text, tone: 'good', deltas: { charisma: 4 } },
    journal: [{ id: makeId('j_net', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Professional Networking', text, deltas: { charisma: 4 } }, ...prevState.journal].slice(0, 120),
  };
}

export function resignFromJob(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed') return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const oldTitle = prevState.career.title;
  const oldEmployer = prevState.career.employer;
  const text = `I handed in my notice and resigned from ${oldTitle} at ${oldEmployer}.`;
  return {
    ...prevState,
    rngState: stateCopy,
    careerHistory: [...(prevState.careerHistory ?? []), { title: oldTitle, employer: oldEmployer, track: prevState.career.track, salary: prevState.career.salary, startAge: Math.max(14, prevState.age - Math.round(prevState.career.yearsInRole)), endAge: prevState.age }],
    career: { ...prevState.career, track: 'Unemployed', title: 'Unemployed', employer: '—', salary: 0, yearsInRole: 0, burnout: 0, rankLevel: 0 },
    pendingOutcome: { id: makeId('out', rng), title: 'Resigned', body: text, tone: 'neutral' },
    journal: [{ id: makeId('j_resign', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: `Resigned: ${oldTitle}`, text }, ...prevState.journal].slice(0, 120),
  };
}

export function retireFromJob(prevState: GameState): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed' || prevState.age < 65) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const oldTitle = prevState.career.title;
  const oldEmployer = prevState.career.employer;
  const pensionPct = prevState.career.pensionEligible ? 0.5 : 0.3;
  const annualPension = Math.max(12000, Math.round(prevState.career.salary * pensionPct));
  const text = `I retired gracefully from ${oldTitle} at ${oldEmployer} with a $${annualPension.toLocaleString()}/year retirement pension!`;
  return {
    ...prevState,
    rngState: stateCopy,
    pensionIncome: (prevState.pensionIncome ?? 0) + annualPension,
    careerHistory: [...(prevState.careerHistory ?? []), { title: oldTitle, employer: oldEmployer, track: prevState.career.track, salary: prevState.career.salary, startAge: Math.max(14, prevState.age - Math.round(prevState.career.yearsInRole)), endAge: prevState.age }],
    career: { ...prevState.career, track: 'Unemployed', title: 'Retired', employer: 'Pensioner', salary: 0, yearsInRole: 0, burnout: 0, rankLevel: 0 },
    stats: applyStatChanges(prevState.stats, { happiness: 14, mentalHealth: 10 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Happy Retirement!', body: text, tone: 'good', deltas: { happiness: 14 } },
    journal: [{ id: makeId('j_retire', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Retired!', text, deltas: { happiness: 14 } }, ...prevState.journal].slice(0, 120),
  };
}

export function interactCoworker(prevState: GameState, action: 'chat' | 'prank' | 'report_hr'): GameState {
  if (!prevState.alive || prevState.career.track === 'Unemployed') return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const coworker = prevState.npcs.find((n) => n.alive && n.role === 'Coworker');
  const cwName = coworker?.name ?? `${pickRandom(rng, [...FIRST_NAMES_FEMALE, ...FIRST_NAMES_MALE])} ${pickRandom(rng, LAST_NAMES)}`;

  if (action === 'chat') {
    const text = `I grabbed coffee in the breakroom with ${cwName} and swapped weekend stories.`;
    const npcs = coworker
      ? prevState.npcs.map((n) => (n.id === coworker.id ? { ...n, relationship: clamp(n.relationship + 7, 0, 100) } : n))
      : prevState.npcs;
    return {
      ...prevState,
      rngState: stateCopy,
      npcs,
      stats: applyStatChanges(prevState.stats, { happiness: 4, mentalHealth: 3 }),
      pendingOutcome: { id: makeId('out', rng), title: 'Office Chat', body: text, tone: 'good', deltas: { happiness: 4 } },
      journal: [{ id: makeId('j_cw', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Coworker Chat', text }, ...prevState.journal].slice(0, 120),
    };
  }
  if (action === 'prank') {
    const hrCatch = rng() < 0.4;
    const text = hrCatch
      ? `HR reprimanded me for putting ${cwName}'s stapler in gelatin!`
      : `I taped the bottom of ${cwName}'s mouse and watched them panic for twenty minutes!`;
    return {
      ...prevState,
      rngState: stateCopy,
      career: { ...prevState.career, performance: clamp(prevState.career.performance + (hrCatch ? -8 : 0), 0, 100) },
      stats: applyStatChanges(prevState.stats, hrCatch ? { happiness: -6 } : { happiness: 5, karma: -3 }),
      pendingOutcome: { id: makeId('out', rng), title: hrCatch ? 'HR Warning!' : 'Office Prank', body: text, tone: hrCatch ? 'bad' : 'neutral' },
      journal: [{ id: makeId('j_cw', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'Office Prank', text }, ...prevState.journal].slice(0, 120),
    };
  }
  const text = `I reported ${cwName} to HR for hogging the microwave for forty minutes.`;
  return {
    ...prevState,
    rngState: stateCopy,
    career: { ...prevState.career, supervisorRelation: clamp((prevState.career.supervisorRelation ?? 60) + 2, 0, 100) },
    pendingOutcome: { id: makeId('out', rng), title: 'Reported to HR', body: text, tone: 'neutral' },
    journal: [{ id: makeId('j_cw', rng), age: prevState.age, year: prevState.world.year, category: 'career' as const, title: 'HR Report', text }, ...prevState.journal].slice(0, 120),
  };
}

export function foundBusiness(prevState: GameState, name: string, industry: BusinessIndustry, seedCash: number): GameState {
  if (prevState.age < 18 || prevState.prisonYearsLeft > 0 || prevState.finance.cash < seedCash || seedCash < 10000) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);

  const initialVal = Math.round(seedCash * 2.4);
  const ticker = name.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'CHRN';

  return {
    ...prevState,
    rngState: stateCopy,
    finance: { ...prevState.finance, cash: prevState.finance.cash - seedCash },
    career: {
      ...prevState.career,
      track: 'Business Founder',
      title: 'Founder & CEO',
      employer: name,
      salary: Math.round(seedCash * 0.28),
      yearsInRole: 0,
      remoteWork: true,
    },
    business: {
      id: makeId('biz', rng),
      name,
      industry,
      foundedYear: prevState.world.year,
      valuation: initialVal,
      cashReserve: seedCash,
      annualRevenue: Math.round(seedCash * 1.4),
      annualCosts: Math.round(seedCash * 0.9),
      employees: 4,
      equityOwned: 100,
      fundingStage: 'Bootstrapped',
      rdBudgetPct: 25,
      marketingBudgetPct: 20,
      morale: 85,
      productQuality: 70,
      stockTicker: ticker,
    },
    journal: [
      {
        id: makeId('j_biz', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'career' as const,
        title: `Founded ${name}`,
        text: `You incorporated ${name} (${industry}) with $${seedCash.toLocaleString()} in founder capital.`,
        deltas: { cash: -seedCash },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function raiseBusinessRoundOrIpo(prevState: GameState, action: 'vc_round' | 'ipo'): GameState {
  if (!prevState.business) return prevState;
  const biz = { ...prevState.business };

  if (action === 'vc_round' && biz.fundingStage !== 'Public (IPO)') {
    const nextStage = biz.fundingStage === 'Bootstrapped' ? 'Seed' : biz.fundingStage === 'Seed' ? 'Series A' : 'Series B';
    const raise = Math.round(biz.valuation * 0.28);
    biz.fundingStage = nextStage;
    biz.equityOwned = Math.max(15, biz.equityOwned - 15);
    biz.cashReserve += raise;
    biz.valuation = Math.round(biz.valuation * 1.9);
    biz.employees += 18;
    return {
      ...prevState,
      business: biz,
      journal: [
        {
          id: makeId('j_vc'),
          age: prevState.age,
          year: prevState.world.year,
          category: 'finance' as const,
          title: `${nextStage} Closed for ${biz.name}`,
          text: `Venture investors injected $${raise.toLocaleString()} at a $${biz.valuation.toLocaleString()} valuation!`,
        },
        ...prevState.journal,
      ].slice(0, 120),
    };
  }

  if (action === 'ipo' && biz.fundingStage !== 'Public (IPO)' && biz.valuation >= 250000) {
    biz.fundingStage = 'Public (IPO)';
    const ipoWindfall = Math.round(biz.valuation * (biz.equityOwned / 100) * 0.25);
    biz.equityOwned = Math.max(10, biz.equityOwned - 15);
    biz.valuation = Math.round(biz.valuation * 1.65);
    const ticker = biz.stockTicker ?? 'IPO';
    const sharePrice = Math.max(12, Math.round(biz.valuation / 100000));
    const nextState: GameState = {
      ...prevState,
      business: biz,
      finance: { ...prevState.finance, cash: prevState.finance.cash + ipoWindfall },
      stats: applyStatChanges(prevState.stats, { fame: 22, happiness: 18 }),
      portfolio: [
        ...prevState.portfolio,
        {
          assetId: `ipo_${biz.id}`,
          symbol: ticker,
          name: `${biz.name} (Public)`,
          category: 'Stock',
          shares: 1000,
          avgCost: sharePrice,
          currentPrice: sharePrice,
          volatility: 0.25,
          dividendYield: 0.01,
        },
      ],
      journal: [
        {
          id: makeId('j_ipo'),
          age: prevState.age,
          year: prevState.world.year,
          category: 'finance' as const,
          title: `Bell Rung: ${biz.name} IPO (${ticker})!`,
          text: `Taking ${biz.name} public put $${ipoWindfall.toLocaleString()} in your personal account plus 1,000 founder shares.`,
          deltas: { cash: ipoWindfall, fame: 22 },
        },
        ...prevState.journal,
      ].slice(0, 120),
    };
    nextState.achievements = checkAchievements(nextState);
    return nextState;
  }

  return prevState;
}

export function tradePortfolioAsset(prevState: GameState, assetId: string, sharesDelta: number): GameState {
  const posIdx = prevState.portfolio.findIndex((p) => p.assetId === assetId);
  if (posIdx === -1 || sharesDelta === 0) return prevState;

  const pos = { ...prevState.portfolio[posIdx] };
  if (sharesDelta > 0) {
    const cost = pos.currentPrice * sharesDelta;
    if (prevState.finance.cash < cost) return prevState;
    const totalCost = pos.shares * pos.avgCost + cost;
    pos.shares += sharesDelta;
    pos.avgCost = Number((totalCost / pos.shares).toFixed(2));
    const portfolio = [...prevState.portfolio];
    portfolio[posIdx] = pos;
    return {
      ...prevState,
      portfolio,
      finance: { ...prevState.finance, cash: Math.round(prevState.finance.cash - cost) },
    };
  } else {
    const sellCount = Math.min(pos.shares, Math.abs(sharesDelta));
    if (sellCount <= 0) return prevState;
    const proceeds = sellCount * pos.currentPrice;
    const gain = Math.max(0, (pos.currentPrice - pos.avgCost) * sellCount);
    const capGainsTax = Math.round(gain * prevState.country.taxRateCapGains);
    pos.shares -= sellCount;
    if (pos.shares === 0) pos.avgCost = 0;
    const portfolio = [...prevState.portfolio];
    portfolio[posIdx] = pos;
    return {
      ...prevState,
      portfolio,
      finance: { ...prevState.finance, cash: Math.round(prevState.finance.cash + proceeds - capGainsTax) },
    };
  }
}

export function buyProperty(prevState: GameState, catalogIdx: number, mortgage: boolean): GameState {
  const template = PROPERTY_CATALOG[catalogIdx];
  if (!template) return prevState;
  const downPayment = mortgage ? Math.round(template.value * 0.2) : template.value;
  if (prevState.finance.cash < downPayment) return prevState;
  if (mortgage && prevState.finance.creditScore < 600) return prevState;

  const { rng, stateCopy } = makeRngFromState(prevState);
  const newProp = {
    ...template,
    id: makeId('prop', rng),
    mortgageRemaining: mortgage ? template.value - downPayment : 0,
    mortgageRate: Number((prevState.world.interestRate + 1.4).toFixed(1)),
    rentedOut: false,
    isPrimaryResidence: prevState.properties.length === 0,
  };
  const text = mortgage
    ? `Closed on ${template.name} with $${downPayment.toLocaleString()} down (${newProp.mortgageRate}% APR).`
    : `Bought ${template.name} outright in cash for $${downPayment.toLocaleString()}!`;

  return {
    ...prevState,
    rngState: stateCopy,
    properties: [...prevState.properties, newProp],
    livingCondition: template.type === 'Luxury Villa' || template.type === 'Penthouse' ? 'Luxury Estate' : 'Owned Home',
    finance: { ...prevState.finance, cash: prevState.finance.cash - downPayment },
    pendingOutcome: { id: makeId('out', rng), title: `Bought ${template.name}`, body: text, tone: 'good', deltas: { cash: -downPayment } },
    journal: [
      {
        id: makeId('j_prop', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'finance' as const,
        title: `Purchased ${template.name}`,
        text,
        deltas: { cash: -downPayment },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function sellProperty(prevState: GameState, propId: string): GameState {
  const prop = prevState.properties.find((p) => p.id === propId);
  if (!prop) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const realtorFee = Math.round(prop.value * 0.05);
  const netProceeds = prop.value - prop.mortgageRemaining - realtorFee;
  const remainingProps = prevState.properties.filter((p) => p.id !== propId);
  const text = `Sold ${prop.name} for $${prop.value.toLocaleString()}. After settling $${prop.mortgageRemaining.toLocaleString()} mortgage & fees, I netted $${netProceeds.toLocaleString()}.`;

  return {
    ...prevState,
    rngState: stateCopy,
    properties: remainingProps,
    livingCondition: remainingProps.length === 0 && prevState.age >= 18 ? 'Private Rental' : prevState.livingCondition,
    finance: { ...prevState.finance, cash: prevState.finance.cash + netProceeds },
    pendingOutcome: { id: makeId('out', rng), title: `Sold ${prop.name}`, body: text, tone: netProceeds >= 0 ? 'good' : 'bad', deltas: { cash: netProceeds } },
    journal: [
      { id: makeId('j_sprop', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: `Sold ${prop.name}`, text, deltas: { cash: netProceeds } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function togglePropertyRent(prevState: GameState, propId: string): GameState {
  const { rng, stateCopy } = makeRngFromState(prevState);
  const properties = prevState.properties.map((p) => {
    if (p.id !== propId) return p;
    const nextRent = !p.rentedOut;
    return {
      ...p,
      rentedOut: nextRent,
      tenantName: nextRent ? `${pickRandom(rng, FIRST_NAMES_FEMALE)} ${pickRandom(rng, LAST_NAMES)}` : undefined,
      tenantReliability: nextRent ? randomInt(rng, 55, 96) : undefined,
    };
  });
  return { ...prevState, rngState: stateCopy, properties };
}

export function renovateProperty(prevState: GameState, propId: string): GameState {
  const prop = prevState.properties.find((p) => p.id === propId);
  if (!prop) return prevState;
  const cost = Math.max(2500, Math.round(prop.value * 0.08));
  if (prevState.finance.cash < cost) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const newValue = Math.round(prop.value * 1.12);
  const properties = prevState.properties.map((p) =>
    p.id === propId ? { ...p, condition: 100, value: newValue } : p
  );
  const text = `Renovated ${prop.name} for $${cost.toLocaleString()}, restoring condition to 100% and raising value to $${newValue.toLocaleString()}!`;
  return {
    ...prevState,
    rngState: stateCopy,
    properties,
    finance: { ...prevState.finance, cash: prevState.finance.cash - cost },
    stats: applyStatChanges(prevState.stats, { happiness: 6 }),
    pendingOutcome: { id: makeId('out', rng), title: 'Property Renovated', body: text, tone: 'good', deltas: { cash: -cost, happiness: 6 } },
    journal: [
      { id: makeId('j_reno', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: `Renovated ${prop.name}`, text, deltas: { cash: -cost } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function repairVehicle(prevState: GameState, vehId: string): GameState {
  const veh = prevState.vehicles.find((v) => v.id === vehId);
  if (!veh) return prevState;
  const cost = Math.max(400, Math.round(veh.value * 0.1));
  if (prevState.finance.cash < cost) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const vehicles = prevState.vehicles.map((v) =>
    v.id === vehId ? { ...v, condition: 100 } : v
  );
  const text = `Serviced and detailed ${veh.name} for $${cost.toLocaleString()}, restoring condition to 100%.`;
  return {
    ...prevState,
    rngState: stateCopy,
    vehicles,
    finance: { ...prevState.finance, cash: prevState.finance.cash - cost },
    pendingOutcome: { id: makeId('out', rng), title: 'Vehicle Repaired', body: text, tone: 'good', deltas: { cash: -cost } },
    journal: [
      { id: makeId('j_vrep', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: `Repaired ${veh.name}`, text, deltas: { cash: -cost } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function buyVehicle(prevState: GameState, idx: number): GameState {
  const v = VEHICLE_CATALOG[idx];
  if (!v || prevState.finance.cash < v.value) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const text = `You took delivery of a ${v.name} for $${v.value.toLocaleString()}.`;
  return {
    ...prevState,
    rngState: stateCopy,
    finance: { ...prevState.finance, cash: prevState.finance.cash - v.value },
    vehicles: [...prevState.vehicles, { ...v, id: makeId('veh', rng), yearBought: prevState.world.year }],
    stats: applyStatChanges(prevState.stats, { happiness: 8, looks: 3 }),
    pendingOutcome: { id: makeId('out', rng), title: `Acquired ${v.name}`, body: text, tone: 'good', deltas: { cash: -v.value, happiness: 8 } },
    journal: [
      {
        id: makeId('j_veh', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'finance' as const,
        title: `Acquired ${v.name}`,
        text,
        deltas: { cash: -v.value, happiness: 8 },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function sellVehicle(prevState: GameState, vehId: string): GameState {
  const veh = prevState.vehicles.find((v) => v.id === vehId);
  if (!veh) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const proceeds = Math.round(veh.value * 0.9);
  const text = `Sold your ${veh.name} for $${proceeds.toLocaleString()}.`;
  return {
    ...prevState,
    rngState: stateCopy,
    vehicles: prevState.vehicles.filter((v) => v.id !== vehId),
    finance: { ...prevState.finance, cash: prevState.finance.cash + proceeds },
    pendingOutcome: { id: makeId('out', rng), title: `Sold ${veh.name}`, body: text, tone: 'good', deltas: { cash: proceeds } },
    journal: [
      { id: makeId('j_sveh', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: `Sold ${veh.name}`, text, deltas: { cash: proceeds } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function buyLuxuryItem(prevState: GameState, idx: number): GameState {
  const item = LUXURY_CATALOG[idx];
  if (!item || prevState.finance.cash < item.value) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const text = `Purchased ${item.name} for $${item.value.toLocaleString()}.`;
  return {
    ...prevState,
    rngState: stateCopy,
    finance: { ...prevState.finance, cash: prevState.finance.cash - item.value },
    luxuryItems: [...(prevState.luxuryItems ?? []), { id: makeId('lux', rng), name: item.name, category: item.category, value: item.value, yearBought: prevState.world.year }],
    stats: applyStatChanges(prevState.stats, { happiness: 6, looks: 2 }),
    pendingOutcome: { id: makeId('out', rng), title: `Bought ${item.name}`, body: text, tone: 'good', deltas: { cash: -item.value, happiness: 6 } },
    journal: [
      { id: makeId('j_lux', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: item.name, text, deltas: { cash: -item.value, happiness: 6 } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function sellLuxuryItem(prevState: GameState, itemId: string): GameState {
  const item = (prevState.luxuryItems ?? []).find((l) => l.id === itemId);
  if (!item) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const proceeds = Math.round(item.value * 0.85);
  const text = `Sold your ${item.name} to a collector for $${proceeds.toLocaleString()}.`;
  return {
    ...prevState,
    rngState: stateCopy,
    luxuryItems: (prevState.luxuryItems ?? []).filter((l) => l.id !== itemId),
    finance: { ...prevState.finance, cash: prevState.finance.cash + proceeds },
    pendingOutcome: { id: makeId('out', rng), title: `Sold ${item.name}`, body: text, tone: 'good', deltas: { cash: proceeds } },
    journal: [
      { id: makeId('j_slux', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: `Sold ${item.name}`, text, deltas: { cash: proceeds } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function bidMuseumArtifact(prevState: GameState, idx: number): GameState {
  const item = MUSEUM_AUCTION_ITEMS[idx];
  if (!item || prevState.finance.cash < item.value) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const text = `Added ${item.name} (${item.era}) to your Personal Museum collection.`;
  return {
    ...prevState,
    rngState: stateCopy,
    finance: { ...prevState.finance, cash: prevState.finance.cash - item.value },
    museum: [...prevState.museum, { ...item, id: makeId('art', rng) }],
    empires: { ...prevState.empires, museumOpen: true },
    stats: applyStatChanges(prevState.stats, { fame: 4, happiness: 7 }),
    pendingOutcome: { id: makeId('out', rng), title: `Auction Win: ${item.name}`, body: text, tone: 'good', deltas: { cash: -item.value, fame: 4 } },
    journal: [
      {
        id: makeId('j_art', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'finance' as const,
        title: `Auction Win: ${item.name}`,
        text,
        deltas: { cash: -item.value },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function interactWithNpc(
  prevState: GameState,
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
): GameState {
  const { rng, stateCopy } = makeRngFromState(prevState);
  const idx = prevState.npcs.findIndex((n) => n.id === npcId);
  if (idx === -1) return prevState;

  const npcs = prevState.npcs.map((n) => ({ ...n, memories: [...n.memories] }));
  const npc = npcs[idx];
  let cashChange = 0;
  let statChanges: Partial<CharacterStats> = {};
  let logText = '';
  let outcomeTitle = npc.name;
  let tone: 'good' | 'bad' | 'neutral' = 'good';

  if (action === 'compliment') {
    npc.relationship = clamp(npc.relationship + 7, 0, 100);
    statChanges = { happiness: 3, charisma: 1 };
    logText = `I complimented ${npc.name} and brightened their day.`;
    outcomeTitle = 'Compliment';
  } else if (action === 'spend_time') {
    npc.relationship = clamp(npc.relationship + 9, 0, 100);
    statChanges = { happiness: 6, mentalHealth: 4 };
    logText = `I spent quality time hanging out with ${npc.name}.`;
    outcomeTitle = 'Spent Time Together';
  } else if (action === 'gift') {
    if (prevState.finance.cash < 250) return prevState;
    cashChange = -250;
    npc.relationship = clamp(npc.relationship + 14, 0, 100);
    npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: 'Gave me a thoughtful gift', sentiment: 'positive', weight: 12 });
    statChanges = { happiness: 5, karma: 3 };
    logText = `I surprised ${npc.name} with a $250 gift and they loved it!`;
    outcomeTitle = 'Gift Accepted';
  } else if (action === 'deep_talk') {
    npc.relationship = clamp(npc.relationship + 9, 0, 100);
    statChanges = { mentalHealth: 5, happiness: 4 };
    logText = `I had a great heart-to-heart conversation with ${npc.name}.`;
    outcomeTitle = 'Conversation';
  } else if (action === 'ask_money') {
    const canAsk =
      npc.role === 'Mother' ||
      npc.role === 'Father' ||
      npc.role === 'Grandmother' ||
      npc.role === 'Grandfather' ||
      npc.role === 'Spouse' ||
      npc.role === 'Partner' ||
      npc.role === 'Sibling';
    if (!canAsk) return prevState;
    const willing = npc.relationship >= 45 && rng() < 0.72;
    if (willing) {
      const amount = prevState.age < 18 ? randomInt(rng, 25, 220) : randomInt(rng, 200, Math.max(400, npc.wealth * 45));
      cashChange = amount;
      npc.relationship = clamp(npc.relationship - 4, 0, 100);
      statChanges = { happiness: 6 };
      logText = `${npc.name} smiled and gave me $${amount.toLocaleString()}!`;
      outcomeTitle = 'Money Given!';
    } else {
      npc.relationship = clamp(npc.relationship - 7, 0, 100);
      statChanges = { happiness: -4 };
      logText = `${npc.name} refused to give me any money and told me to earn my own.`;
      outcomeTitle = 'Turned Down';
      tone = 'bad';
    }
  } else if (action === 'insult') {
    npc.relationship = clamp(npc.relationship - 18, 0, 100);
    npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: 'Insulted me to my face', sentiment: 'negative', weight: 16 });
    statChanges = { happiness: -3, karma: -4 };
    logText = `I insulted ${npc.name} to their face!`;
    outcomeTitle = 'Insult';
    tone = 'bad';
  } else if (action === 'argue') {
    npc.relationship = clamp(npc.relationship - 22, 0, 100);
    npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: 'Had a bitter falling-out with me', sentiment: 'negative', weight: 20 });
    statChanges = { mentalHealth: -6, happiness: -6, karma: -4 };
    logText = `I got into a heated argument with ${npc.name}.`;
    outcomeTitle = 'Argument';
    tone = 'bad';
  } else if (action === 'move_in' && npc.role === 'Partner' && !npc.livingTogether) {
    if (npc.relationship >= 55) {
      npc.livingTogether = true;
      npc.relationship = clamp(npc.relationship + 10, 0, 100);
      npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: 'Moved in together', sentiment: 'positive', weight: 20 });
      statChanges = { happiness: 10, mentalHealth: 4 };
      logText = `${npc.name} packed up and moved in with me!`;
      outcomeTitle = 'Moved In Together!';
    } else {
      npc.relationship = clamp(npc.relationship - 6, 0, 100);
      statChanges = { happiness: -4 };
      logText = `${npc.name} said they aren't ready to share an apartment yet.`;
      outcomeTitle = 'Not Ready';
      tone = 'bad';
    }
  } else if (action === 'propose' && npc.role === 'Partner') {
    if (npc.relationship >= 70) {
      npc.role = 'Spouse';
      npc.livingTogether = true;
      npc.relationship = 96;
      npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: 'Married each other!', sentiment: 'positive', weight: 40 });
      statChanges = { happiness: 22 };
      logText = `${npc.name} said YES! We got married in front of family and friends.`;
      outcomeTitle = 'Engaged & Married!';
    } else {
      npc.relationship = clamp(npc.relationship - 15, 0, 100);
      statChanges = { happiness: -12 };
      logText = `${npc.name} gently declined my proposal, saying it felt too soon.`;
      outcomeTitle = 'Proposal Declined';
      tone = 'bad';
    }
  } else if (action === 'have_child' && (npc.role === 'Spouse' || npc.role === 'Partner')) {
    const child = createNpc(rng, 'Child', prevState.familySurname, 0, prevState.generation + 1, 95);
    npcs.push(child);
    statChanges = { happiness: 18, mentalHealth: -3 };
    logText = `Welcome ${child.name}! We welcomed a healthy baby into the family.`;
    outcomeTitle = 'New Baby!';
  } else if (action === 'breakup') {
    const wasSpouse = npc.role === 'Spouse';
    npc.role = 'Ex';
    npc.livingTogether = false;
    npc.relationship = clamp(npc.relationship - 40, 0, 100);
    npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: wasSpouse ? 'Divorced each other' : 'Ended our relationship', sentiment: 'negative', weight: 30 });
    if (wasSpouse) {
      const splitLoss = prevState.finance.cash > 1000 ? Math.round(prevState.finance.cash * 0.4) : 0;
      cashChange = -splitLoss;
      statChanges = { happiness: -16, mentalHealth: -10 };
      logText = splitLoss > 0
        ? `I divorced ${npc.name}. The financial settlement cost me $${splitLoss.toLocaleString()} (40% asset split).`
        : `I finalized my divorce from ${npc.name}.`;
      outcomeTitle = 'Divorced';
    } else {
      statChanges = { happiness: -12, mentalHealth: -6 };
      logText = `I broke up with ${npc.name}.`;
      outcomeTitle = 'Split Up';
    }
    tone = 'bad';
  } else if (action === 'reconcile' && npc.role === 'Ex') {
    const chance = 0.35 + npc.relationship * 0.004 + prevState.stats.charisma * 0.002;
    if (rng() < chance) {
      npc.role = 'Partner';
      npc.relationship = clamp(npc.relationship + 18, 0, 100);
      statChanges = { happiness: 14 };
      outcomeTitle = `Back Together with ${npc.name}`;
      logText = `${npc.name} and I talked things through and decided to get back together!`;
      npc.memories.unshift({ age: prevState.age, year: prevState.world.year, summary: 'Reconciled and got back together', sentiment: 'positive', weight: 6 });
    } else {
      npc.relationship = clamp(npc.relationship - 8, 0, 100);
      statChanges = { happiness: -6 };
      tone = 'bad';
      outcomeTitle = `${npc.name} Declined`;
      logText = `${npc.name} said too much has happened and turned down getting back together.`;
    }
  } else if (action === 'walk_pet' && npc.role === 'Pet') {
    npc.relationship = clamp(npc.relationship + 10, 0, 100);
    statChanges = { happiness: 6, health: 2 };
    logText = `I took ${npc.name} for a long walk around the block.`;
    outcomeTitle = `Walked ${npc.name}`;
  } else if (action === 'pet_treat' && npc.role === 'Pet') {
    npc.relationship = clamp(npc.relationship + 8, 0, 100);
    statChanges = { happiness: 5 };
    logText = `I gave ${npc.name} a tasty treat and belly rubs.`;
    outcomeTitle = `Treated ${npc.name}`;
  } else if (action === 'vet_visit' && npc.role === 'Pet') {
    if (prevState.finance.cash < 85) return prevState;
    cashChange = -85;
    npc.relationship = clamp(npc.relationship + 6, 0, 100);
    statChanges = { happiness: 4, karma: 3 };
    logText = `I took ${npc.name} to the veterinarian for a checkup ($85).`;
    outcomeTitle = 'Vet Visit';
  }

  const deltas: JournalEntry['deltas'] = { ...statChanges, ...(cashChange ? { cash: cashChange } : {}) };

  return {
    ...prevState,
    rngState: stateCopy,
    npcs,
    finance: { ...prevState.finance, cash: prevState.finance.cash + cashChange },
    stats: applyStatChanges(prevState.stats, statChanges),
    pendingOutcome: {
      id: makeId('out', rng),
      title: outcomeTitle,
      body: logText,
      tone,
      deltas,
    },
    journal: [
      {
        id: makeId('j_npc', rng),
        age: prevState.age,
        year: prevState.world.year,
        category: 'relationship' as const,
        title: outcomeTitle,
        text: logText,
        deltas,
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export type ActivityId =
  | 'gym'
  | 'diet'
  | 'meditate'
  | 'library'
  | 'therapy'
  | 'biohack'
  | 'doctor'
  | 'plastic_surgery'
  | 'vacation'
  | 'movie'
  | 'party'
  | 'choose_hobby'
  | 'volunteer'
  | 'drink'
  | 'fight'
  | 'steal'
  | 'drive_reckless'
  | 'buy_food'
  | 'buy_gift'
  | 'dating_app'
  | 'adopt_pet'
  | 'lottery'
  | 'social_media'
  | 'pickpocket'
  | 'bank_robbery'
  | 'found_cult'
  | 'found_spy'
  | 'found_zoo'
  | 'found_casino'
  | 'race_day'
  | 'off_grid'
  | 'charity'
  | 'emigrate'
  | 'gamble_blackjack'
  | 'dmv_test'
  | 'boating_license'
  | 'pilots_license'
  | 'horse_racing'
  | 'prison_workout'
  | 'prison_gang'
  | 'prison_riot'
  | 'prison_appeal'
  | 'burglary'
  | 'rehab'
  | 'fame_book'
  | 'fame_commercial'
  | 'fame_talkshow'
  | 'fame_photoshoot';

export function performActivity(
  prevState: GameState,
  activityId: ActivityId,
  extraParam?: string
): GameState {
  if (!prevState.alive) return prevState;
  const prisonAllowed: ActivityId[] = [
    'meditate',
    'doctor',
    'prison_workout',
    'prison_gang',
    'prison_riot',
    'prison_appeal',
  ];
  if (prevState.prisonYearsLeft > 0 && !prisonAllowed.includes(activityId)) {
    return prevState;
  }

  const { rng, stateCopy } = makeRngFromState(prevState);
  let state: GameState = {
    ...prevState,
    rngState: stateCopy,
    stats: { ...prevState.stats },
    skills: { ...prevState.skills },
    finance: { ...prevState.finance },
    career: { ...prevState.career },
    education: { ...prevState.education },
    empires: { ...prevState.empires },
    illnesses: [...(prevState.illnesses ?? [])],
    yearlyActivityCooldowns: [...(prevState.yearlyActivityCooldowns ?? [])],
    socialMedia: prevState.socialMedia
      ? { ...prevState.socialMedia }
      : { active: false, platform: 'BitTok', handle: '@user', followers: 0, viralPosts: 0, monetized: false },
    npcs: [...prevState.npcs],
  };

  const addLog = (
    cat: JournalEntry['category'],
    title: string,
    text: string,
    deltas?: JournalEntry['deltas'],
    tone: 'good' | 'bad' | 'neutral' = 'good'
  ) => {
    state.journal = [
      { id: makeId('j_act', rng), age: state.age, year: state.world.year, category: cat, title, text, deltas },
      ...state.journal,
    ].slice(0, 120);
    state.pendingOutcome = { id: makeId('out', rng), title, body: text, tone, deltas };
  };

  const sendToJail = (years: number, reasonTitle: string, reasonBody: string) => {
    state.criminalRecord = true;
    state.prisonYearsLeft = years;
    state.prisonSecurity = state.age < 18 ? 'Minimum' : 'Medium';
    state.education.enrolled = false;
    if (state.career.track !== 'Unemployed') {
      state.careerHistory = [...(state.careerHistory ?? []), { title: state.career.title, employer: state.career.employer, track: state.career.track, salary: state.career.salary, startAge: Math.max(14, state.age - Math.round(state.career.yearsInRole)), endAge: state.age }];
      state.career = { ...state.career, track: 'Unemployed', title: 'Unemployed', employer: '—', salary: 0, yearsInRole: 0, burnout: 0 };
    }
    state.stats = applyStatChanges(state.stats, { karma: -12, happiness: -16 });
    addLog('crime', reasonTitle, reasonBody, { happiness: -16 }, 'bad');
  };

  switch (activityId) {
    case 'gym':
      if (state.age < 10) return prevState;
      if (state.yearlyActivityCooldowns?.includes('gym')) {
        addLog('health', 'Gym Cooldown', 'You already trained at the gym this year. Age up to visit again!', undefined, 'neutral');
        return state;
      }
      state.yearlyActivityCooldowns!.push('gym');
      state.stats = applyStatChanges(state.stats, { health: 6, looks: 4, happiness: 3 });
      state.skills.athletics = clamp(state.skills.athletics + 4, 0, 100);
      addLog('health', 'Gym Workout', 'I hit the gym and worked up a great sweat.', { health: 6, looks: 4 });
      break;
    case 'diet':
      if (state.age < 12 || state.finance.cash < 150) return prevState;
      if (state.yearlyActivityCooldowns?.includes('diet')) {
        addLog('health', 'Diet Plan Active', 'You already started your nutrition plan this year.', undefined, 'neutral');
        return state;
      }
      state.yearlyActivityCooldowns!.push('diet');
      state.finance.cash -= 150;
      state.stats = applyStatChanges(state.stats, { health: 7, looks: 3, mentalHealth: 3 });
      addLog('health', 'Balanced Diet Plan', 'I committed to a balanced nutrition plan ($150) and felt my energy soar.', { health: 7, looks: 3, cash: -150 });
      break;
    case 'meditate':
      state.stats = applyStatChanges(state.stats, { mentalHealth: 8, happiness: 4 });
      addLog('health', 'Meditation', 'I meditated for twenty minutes and cleared my head.', { mentalHealth: 8, happiness: 4 });
      break;
    case 'library':
      if (state.age < 5) return prevState;
      state.stats = applyStatChanges(state.stats, { smarts: 5, mentalHealth: 2 });
      state.skills.writing = clamp(state.skills.writing + 3, 0, 100);
      addLog('education', 'Public Library', 'I spent the afternoon reading books at the library.', { smarts: 5 });
      break;
    case 'therapy':
      if (state.age < 12 || state.finance.cash < 180) return prevState;
      state.finance.cash -= 180;
      state.stats = applyStatChanges(state.stats, { mentalHealth: 14, happiness: 6 });
      addLog('health', 'Therapy Session', 'I opened up to a therapist and felt a huge weight lift.', { mentalHealth: 14, cash: -180 });
      break;
    case 'biohack':
      if (state.age < 18 || state.finance.cash < 4500) return prevState;
      state.finance.cash -= 4500;
      state.stats = applyStatChanges(state.stats, { health: 14, looks: 6, mentalHealth: 6 });
      addLog('health', 'Longevity Clinic', 'I underwent cryotherapy and biomarker treatments.', { health: 14, cash: -4500 });
      break;
    case 'doctor': {
      const fee = state.country.healthcarePublic || state.finance.insuranceHealth ? 40 : 450;
      if (state.finance.cash < fee) return prevState;
      state.finance.cash -= fee;
      const hadIllnesses = state.illnesses ?? [];
      if (hadIllnesses.length > 0) {
        const cured = hadIllnesses[0];
        state.illnesses = hadIllnesses.slice(1);
        state.stats = applyStatChanges(state.stats, { health: 18, happiness: 4 });
        addLog('health', 'Doctor Visit', `The doctor prescribed treatment and cured my ${cured}!`, { health: 18, cash: -fee });
      } else {
        state.stats = applyStatChanges(state.stats, { health: 12 });
        addLog('health', 'Doctor Checkup', 'The doctor ran a routine physical and gave me a clean bill of health.', { health: 12, cash: -fee });
      }
      break;
    }
    case 'plastic_surgery': {
      if (state.age < 18 || state.finance.cash < 7500) return prevState;
      const procedure = extraParam || 'Cosmetic Surgery';
      state.finance.cash -= 7500;
      if (rng() > 0.14) {
        state.stats = applyStatChanges(state.stats, { looks: 18, happiness: 10 });
        addLog('health', procedure, `My ${procedure.toLowerCase()} turned out great!`, { looks: 18, cash: -7500 }, 'good');
      } else {
        state.stats = applyStatChanges(state.stats, { looks: -12, happiness: -14 });
        addLog('health', `Botched ${procedure}`, `The surgeon botched my ${procedure.toLowerCase()} and left me looking swollen.`, { looks: -12, cash: -7500 }, 'bad');
      }
      break;
    }
    case 'vacation':
      if (state.age < 18 || state.finance.cash < 2800) return prevState;
      state.finance.cash -= 2800;
      state.stats = applyStatChanges(state.stats, { happiness: 16, mentalHealth: 10, health: 3 });
      addLog('milestone', 'Vacation Getaway', 'I flew out for a weeklong getaway ($2,800) and returned completely refreshed!', { happiness: 16, mentalHealth: 10, cash: -2800 });
      break;
    case 'movie':
      if (state.age < 5 || state.finance.cash < 22) return prevState;
      state.finance.cash -= 22;
      state.stats = applyStatChanges(state.stats, { happiness: 5, mentalHealth: 2 });
      addLog('milestone', 'Movie Theater', 'I caught the newest blockbuster at the cinema with popcorn ($22).', { happiness: 5, cash: -22 });
      break;
    case 'party':
      if (state.age < 15 || state.finance.cash < 40) return prevState;
      state.finance.cash -= 40;
      if (rng() < 0.78) {
        state.stats = applyStatChanges(state.stats, { happiness: 9, charisma: 4, health: -2 });
        addLog('relationship', 'Night Out at a Party', 'Great music, new introductions, and unforgettable energy all night ($40).', { happiness: 9, charisma: 4, cash: -40 });
      } else {
        state.stats = applyStatChanges(state.stats, { happiness: 2, health: -6, mentalHealth: -4 });
        addLog('health', 'Rough Hangover', 'The party got out of hand and left me nursing a brutal headache ($40).', { health: -6, cash: -40 }, 'bad');
      }
      break;
    case 'choose_hobby': {
      const chosen = HOBBY_OPTIONS.includes(extraParam ?? '') ? extraParam! : HOBBY_OPTIONS[0];
      state.hobby = { name: chosen, skill: 15 };
      state.stats = applyStatChanges(state.stats, { happiness: 7, mentalHealth: 4 });
      addLog('milestone', `Picked Up ${chosen}`, `I started practicing ${chosen} as my dedicated hobby. My skill will grow each year!`, { happiness: 7 });
      break;
    }
    case 'volunteer':
      if (state.age < 10) return prevState;
      state.stats = applyStatChanges(state.stats, { karma: 10, happiness: 5, charisma: 3 });
      addLog('relationship', 'Community Volunteering', 'I spent the weekend volunteering at the community kitchen and shelter.', { karma: 10, happiness: 5 });
      break;
    case 'drink': {
      if (state.age < 18 || state.finance.cash < 45) return prevState;
      state.finance.cash -= 45;
      const addictions = [...(state.addictions ?? [])];
      if (!addictions.includes('Alcohol') && rng() < 0.14) {
        addictions.push('Alcohol');
        state.addictions = addictions;
      }
      if (rng() < 0.8) {
        state.stats = applyStatChanges(state.stats, { happiness: 6, health: -4 });
        addLog('health', 'Drinks at the Lounge', 'I had a couple of cocktails at the lounge ($45).', { happiness: 6, health: -4, cash: -45 });
      } else {
        state.stats = applyStatChanges(state.stats, { health: -10, happiness: -5 });
        addLog('health', 'Too Many Drinks', 'I overdid it at the bar and woke up dehydrated with regrets ($45).', { health: -10, cash: -45 }, 'bad');
      }
      break;
    }
    case 'fight': {
      if (state.age < 14) return prevState;
      const power = state.skills.martial_arts + state.skills.athletics + state.stats.health * 0.4;
      if (rng() < 0.35) {
        sendToJail(1, 'Arrested for Assault!', 'Police broke up the street brawl and arrested me! Sentenced to 1 year.');
      } else if (power > 70 || rng() > 0.5) {
        state.stats = applyStatChanges(state.stats, { fame: 4, happiness: 4, health: -5, karma: -8 });
        addLog('crime', 'Won Street Scuffle', 'I landed a clean combination and ended the altercation fast.', { fame: 4, health: -5, karma: -8 });
      } else {
        state.stats = applyStatChanges(state.stats, { health: -18, looks: -4, happiness: -10, karma: -6 });
        addLog('crime', 'Beaten in Fight', 'My opponent caught me clean on the jaw and left me bruised.', { health: -18, happiness: -10 }, 'bad');
      }
      break;
    }
    case 'steal':
      if (state.age < 12) return prevState;
      if (rng() > 0.4 - state.skills.lockpicking * 0.0025) {
        const loot = randomInt(rng, 140, 680);
        state.finance.cash += loot;
        state.skills.lockpicking = clamp(state.skills.lockpicking + 5, 0, 100);
        state.stats = applyStatChanges(state.stats, { karma: -10 });
        addLog('crime', 'Shoplifted & Fenced Goods', `I slipped high-ticket merchandise out unnoticed and netted $${loot}!`, { cash: loot, karma: -10 });
      } else {
        sendToJail(1, 'Caught Stealing!', 'Store security tackled me at the exit! A judge gave me 1 year behind bars.');
      }
      break;
    case 'drive_reckless':
      if (state.age < 16) return prevState;
      if (rng() < 0.58) {
        state.skills.driving = clamp(state.skills.driving + 5, 0, 100);
        state.stats = applyStatChanges(state.stats, { happiness: 6, karma: -4 });
        addLog('crime', 'Reckless Joyride', 'I floored it down the empty highway weaving through traffic without getting caught.', { happiness: 6 });
      } else if (rng() < 0.5) {
        const fine = Math.min(state.finance.cash, 1200);
        state.finance.cash -= fine;
        state.stats = applyStatChanges(state.stats, { happiness: -8, karma: -6 });
        addLog('crime', 'Reckless Driving Citation', `Lights flashed in my mirror! Paid a $${fine.toLocaleString()} reckless driving ticket.`, { cash: -fine, happiness: -8 }, 'bad');
      } else {
        sendToJail(1, 'Reckless Crash & Arrest!', 'I clipped a guardrail fleeing a cruiser! Sentenced to 1 year for reckless endangerment.');
      }
      break;
    case 'buy_food':
      if (state.age < 14 || state.finance.cash < 65) return prevState;
      state.finance.cash -= 65;
      state.stats = applyStatChanges(state.stats, { health: 4, happiness: 5 });
      addLog('health', 'Bought Fresh Groceries', 'Stocked up on fresh produce and cooked a feast at home ($65).', { health: 4, happiness: 5, cash: -65 });
      break;
    case 'buy_gift': {
      if (state.age < 12 || state.finance.cash < 180) return prevState;
      state.finance.cash -= 180;
      const recipient = state.npcs.find((n) => n.alive && n.role !== 'Pet' && n.role !== 'Enemy');
      if (recipient) {
        recipient.relationship = clamp(recipient.relationship + 12, 0, 100);
      }
      state.stats = applyStatChanges(state.stats, { karma: 4, happiness: 5 });
      addLog('relationship', 'Bought Thoughtful Gift', recipient ? `Bought a $180 gift for ${recipient.name} — they loved it!` : 'Bought a $180 keepsake gift.', { karma: 4, cash: -180 });
      break;
    }
    case 'dating_app': {
      if (state.age < 18) return prevState;
      const match = createNpc(rng, 'Partner', pickRandom(rng, LAST_NAMES), clamp(state.age + randomInt(rng, -4, 4), 18, 90), state.generation, 72);
      state.npcs.unshift(match);
      state.stats = applyStatChanges(state.stats, { happiness: 8 });
      addLog('relationship', `Matched with ${match.name}`, `I matched on the dating app with ${match.name} (${match.occupation})!`, { happiness: 8 });
      break;
    }
    case 'adopt_pet': {
      if (state.criminalRecord) {
        addLog('relationship', 'Shelter Denied Adoption', 'The animal shelter refused your adoption application due to your criminal record.', undefined, 'bad');
        return state;
      }
      if (state.finance.cash < 300) return prevState;
      state.finance.cash -= 300;
      const pet = createNpc(rng, 'Pet', state.familySurname, 1, state.generation, 95, pickRandom(rng, ['Australian Shepherd', 'Ragdoll Cat', 'Corgi', 'Macaw Parrot']));
      state.npcs.push(pet);
      state.stats = applyStatChanges(state.stats, { happiness: 12, mentalHealth: 6 });
      addLog('relationship', `Adopted ${pet.name}`, `I adopted ${pet.name} (${pet.petSpecies}) from the animal shelter!`, { happiness: 12, cash: -300 });
      break;
    }
    case 'lottery': {
      if (state.age < 18 || state.finance.cash < 5) return prevState;
      state.finance.cash -= 5;
      const roll = rng();
      if (roll < 0.004) {
        const jackpot = randomInt(rng, 1_500_000, 12_000_000);
        state.finance.cash += jackpot;
        state.stats = applyStatChanges(state.stats, { happiness: 40 });
        addLog('finance', 'LOTTERY JACKPOT!', `I matched ALL SIX NUMBERS and won $${jackpot.toLocaleString()} in the national lottery!!`, { cash: jackpot - 5, happiness: 40 }, 'good');
      } else if (roll < 0.04) {
        const prize = randomInt(rng, 2000, 12000);
        state.finance.cash += prize;
        state.stats = applyStatChanges(state.stats, { happiness: 15 });
        addLog('finance', 'Lottery Winner!', `My $5 ticket matched 4 numbers for a $${prize.toLocaleString()} payout!`, { cash: prize - 5, happiness: 15 }, 'good');
      } else if (roll < 0.19) {
        const prize = randomInt(rng, 15, 180);
        state.finance.cash += prize;
        state.stats = applyStatChanges(state.stats, { happiness: 4 });
        addLog('finance', 'Small Lottery Win', `I scratched a $5 ticket and won $${prize}!`, { cash: prize - 5 }, 'good');
      } else {
        addLog('finance', 'Lottery Ticket', 'I bought a $5 lottery ticket and did not match a single number.', { cash: -5 }, 'neutral');
      }
      break;
    }
    case 'social_media': {
      if (state.age < 13) return prevState;
      const sm = state.socialMedia!;
      if (extraParam === 'BitTok' || extraParam === 'InstaLife' || extraParam === 'YouStream') {
        sm.platform = extraParam;
      }
      sm.active = true;
      const roll = rng();
      const wentViral = roll < 0.14 + state.stats.looks * 0.001 + state.stats.charisma * 0.001;
      const drama = !wentViral && roll > 0.88;
      if (drama) {
        const lost = Math.min(sm.followers, randomInt(rng, 50, 800));
        sm.followers -= lost;
        state.stats = applyStatChanges(state.stats, { happiness: -5, mentalHealth: -4 });
        addLog('relationship', 'Social Media Drama', `My ${sm.platform} post sparked a comment-section backlash and cost me ${lost.toLocaleString()} followers.`, { happiness: -5 }, 'bad');
        break;
      }
      const gain = wentViral
        ? randomInt(rng, 12000, 95000)
        : randomInt(rng, 40, Math.max(120, Math.round((state.stats.looks + state.stats.charisma) * 4)));
      sm.followers += gain;
      if (wentViral) sm.viralPosts += 1;
      if (sm.followers >= 10000) sm.monetized = true;
      const sponsorPay = sm.monetized ? Math.min(18000, Math.round(sm.followers * (wentViral ? 0.06 : 0.015))) : 0;
      if (sponsorPay > 0) state.finance.cash += sponsorPay;
      if (wentViral) state.stats = applyStatChanges(state.stats, { fame: 6, happiness: 8 });
      const text = wentViral
        ? `My ${sm.platform} post went VIRAL! I gained ${gain.toLocaleString()} followers${sponsorPay ? ` and earned $${sponsorPay.toLocaleString()} in creator payouts!` : '!'}`
        : `I posted on ${sm.platform} (${sm.handle}) and gained ${gain.toLocaleString()} followers${sponsorPay ? ` (+$${sponsorPay.toLocaleString()} ad revenue)` : ''}.`;
      addLog('milestone', wentViral ? 'Went Viral!' : `${sm.platform} Post`, text, sponsorPay ? { cash: sponsorPay, ...(wentViral ? { fame: 6 } : {}) } : wentViral ? { fame: 6 } : undefined, 'good');
      break;
    }
    case 'pickpocket':
      if (state.age < 12) return prevState;
      if (rng() > 0.35 - state.skills.lockpicking * 0.002) {
        const take = randomInt(rng, 45, 280);
        state.finance.cash += take;
        state.skills.lockpicking = clamp(state.skills.lockpicking + 4, 0, 100);
        state.stats = applyStatChanges(state.stats, { karma: -8 });
        addLog('crime', 'Pickpocketed Stranger', `I slipped $${take} out of a distracted commuter's pocket.`, { cash: take, karma: -8 }, 'good');
      } else {
        sendToJail(1, 'Arrested!', 'An undercover cop grabbed my wrist! I was sentenced to 1 year in Minimum Security.');
      }
      break;
    case 'bank_robbery':
      if (state.age < 18) return prevState;
      state.activeMiniGame = 'bank_heist';
      break;
    case 'found_cult':
      if (state.age < 18 || state.finance.cash < 15000 || state.empires.cultName) return prevState;
      state.finance.cash -= 15000;
      state.empires.cultName = extraParam?.trim() || 'Order of the Astral Dawn';
      state.empires.cultFollowers = 24;
      state.empires.cultTenet = 'Radical Detachment & Tithes';
      state.stats = applyStatChanges(state.stats, { fame: 10, karma: -15 });
      addLog('milestone', `Founded ${state.empires.cultName}`, '24 devoted followers joined my commune compound.', { cash: -15000, fame: 10 });
      break;
    case 'found_spy':
      if (state.age < 18 || state.finance.cash < 50000 || state.empires.spyAgencyName) return prevState;
      state.finance.cash -= 50000;
      state.empires.spyAgencyName = extraParam?.trim() || 'Obsidian Directorate';
      state.empires.spyOperatives = 5;
      addLog('career', `Opened ${state.empires.spyAgencyName}`, 'I recruited 5 covert operatives for intelligence contracts.', { cash: -50000 });
      break;
    case 'found_zoo':
      if (state.age < 18 || state.finance.cash < 120000 || state.empires.zooName) return prevState;
      state.finance.cash -= 120000;
      state.empires.zooName = extraParam?.trim() || 'Chronicle Wildlife Reserve';
      state.empires.zooAnimals = 12;
      state.empires.zooAppeal = 68;
      addLog('finance', `Opened ${state.empires.zooName}`, 'I opened a wildlife reserve with 12 exotic species.', { cash: -120000 });
      break;
    case 'found_casino':
      if (state.age < 21 || state.finance.cash < 350000 || state.empires.casinoName) return prevState;
      state.finance.cash -= 350000;
      state.empires.casinoName = extraParam?.trim() || 'The Velvet Mirage Casino';
      addLog('finance', `Acquired ${state.empires.casinoName}`, 'My casino floor is open for VIP high rollers.', { cash: -350000 });
      break;
    case 'race_day':
      if (state.age < 18) return prevState;
      state.activeMiniGame = 'apex_racing';
      break;
    case 'off_grid':
      if (state.age < 16) return prevState;
      state.livingCondition = 'Off-Grid Homestead';
      state.empires.offGridLevel += 1;
      state.skills.survival = clamp(state.skills.survival + 8, 0, 100);
      state.skills.farming = clamp(state.skills.farming + 6, 0, 100);
      state.stats = applyStatChanges(state.stats, { mentalHealth: 10, health: 4 });
      addLog('milestone', 'Off-Grid Homesteading', 'I built rainwater harvesting and planted crops off the grid.', { mentalHealth: 10 });
      break;
    case 'charity':
      if (state.age < 18 || state.finance.cash < 5000) return prevState;
      state.finance.cash -= 5000;
      state.stats = applyStatChanges(state.stats, { karma: 18, fame: 4, happiness: 8 });
      state.familyReputation = clamp(state.familyReputation + 8, 0, 100);
      addLog('finance', 'Donated to Charity', 'I donated $5,000 to local clinics and scholarships.', { cash: -5000, karma: 18 });
      break;
    case 'emigrate': {
      if (state.age < 18 || state.finance.cash < 4000) return prevState;
      const target = COUNTRIES.find((c) => c.code === extraParam) ?? pickRandom(rng, COUNTRIES);
      if (state.criminalRecord) {
        addLog('milestone', `Visa Denied by ${target.name}`, `${target.name} immigration denied your visa application due to your criminal record.`, undefined, 'bad');
        return state;
      }
      const approvalChance = clamp(68 + (state.stats.smarts - 50) * 0.25 + (calculateNetWorth(state) >= 50000 ? 12 : 0), 40, 94) / 100;
      if (rng() > approvalChance) {
        state.finance.cash -= 1200;
        addLog('milestone', `Emigration Rejected`, `${target.name} rejected your residency permit application after a $1,200 non-refundable filing fee.`, { cash: -1200 }, 'bad');
        return state;
      }
      state.finance.cash -= 4000;
      state.country = target;
      state.city = pickRandom(rng, CITIES_BY_COUNTRY[target.code] ?? ['Capital']);
      addLog('milestone', `Emigrated to ${target.name} ${target.flag}`, `I moved to ${state.city}, ${target.name}!`, { cash: -4000 });
      break;
    }
    case 'gamble_blackjack': {
      if (state.age < 18) return prevState;
      if (state.finance.cash < 250) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Insufficient Funds',
          body: 'You need at least $250 in cash to sit at the Blackjack table.',
          tone: 'bad',
        };
        return state;
      }
      state.activeMiniGame = 'blackjack';
      break;
    }
    case 'horse_racing': {
      if (state.age < 18) return prevState;
      if (state.finance.cash < 500) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Insufficient Funds',
          body: 'Minimum track wager is $500.',
          tone: 'bad',
        };
        return state;
      }
      state.activeMiniGame = 'horse_racing';
      break;
    }
    case 'dmv_test': {
      if (state.age < 16) return prevState;
      if (state.licenses?.driver) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Already Licensed',
          body: 'You already hold a valid Driver\'s License.',
          tone: 'neutral',
        };
        return state;
      }
      if (state.finance.cash < 100) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Insufficient Funds',
          body: 'The DMV application fee is $100.',
          tone: 'bad',
        };
        return state;
      }
      state.finance.cash -= 100;
      state.activeMiniGame = 'dmv_test';
      break;
    }
    case 'boating_license': {
      if (state.age < 18) return prevState;
      const prevLic = state.licenses ?? { driver: false, boating: false, pilot: false };
      if (prevLic.boating || state.finance.cash < 350) return prevState;
      state.finance.cash -= 350;
      state.licenses = { ...prevLic, boating: true };
      state.stats = applyStatChanges(state.stats, { happiness: 6 });
      addLog('milestone', 'Boating License Earned', 'I passed the maritime safety course and earned my Boating License.', { cash: -350, happiness: 6 }, 'good');
      break;
    }
    case 'pilots_license': {
      if (state.age < 21) return prevState;
      const prevLic = state.licenses ?? { driver: false, boating: false, pilot: false };
      if (prevLic.pilot || state.finance.cash < 4500) return prevState;
      if (state.stats.smarts < 45) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Flight School Rejected',
          body: 'Flight school requires at least 45% Smarts to enroll.',
          tone: 'bad',
        };
        return state;
      }
      state.finance.cash -= 4500;
      state.licenses = { ...prevLic, pilot: true };
      state.stats = applyStatChanges(state.stats, { happiness: 12, smarts: 4 });
      addLog('milestone', "Pilot's License Earned", "I completed flight hours and earned my Private Pilot's License!", { cash: -4500, happiness: 12, smarts: 4 }, 'good');
      break;
    }
    case 'prison_workout': {
      if (state.prisonYearsLeft <= 0) return prevState;
      state.skills.athletics = clamp(state.skills.athletics + 6, 0, 100);
      state.prisonNotoriety = clamp((state.prisonNotoriety ?? 0) + 5, 0, 100);
      state.stats = applyStatChanges(state.stats, { health: 6, happiness: 3 });
      addLog('health', 'Prison Yard Workout', 'I hit the iron pile in the yard and earned respect from the block.', { health: 6, happiness: 3 }, 'good');
      break;
    }
    case 'prison_gang': {
      if (state.prisonYearsLeft <= 0) return prevState;
      if (state.prisonGang) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: `Already in ${state.prisonGang}`,
          body: `You are already affiliated with ${state.prisonGang}.`,
          tone: 'neutral',
        };
        return state;
      }
      const gangs = ['Iron Syndicate', 'Southside Vipers', 'Yard Kings'];
      const chosen = extraParam && gangs.includes(extraParam) ? extraParam : gangs[Math.floor(rng() * gangs.length)];
      if (rng() < 0.72) {
        state.prisonGang = chosen;
        state.prisonNotoriety = clamp((state.prisonNotoriety ?? 0) + 18, 0, 100);
        state.stats = applyStatChanges(state.stats, { happiness: 4, karma: -8 });
        addLog('crime', `Joined ${chosen}`, `I passed the initiation and joined ${chosen} for protection inside.`, { happiness: 4, karma: -8 }, 'good');
      } else {
        state.stats = applyStatChanges(state.stats, { health: -16, happiness: -8 });
        addLog('crime', 'Gang Initiation Beatdown', `${chosen} jumped me in the yard and rejected my bid.`, { health: -16, happiness: -8 }, 'bad');
      }
      break;
    }
    case 'prison_riot': {
      if (state.prisonYearsLeft <= 0) return prevState;
      if (rng() < 0.35 + (state.prisonNotoriety ?? 0) * 0.003) {
        state.prisonYearsLeft = Math.max(0, state.prisonYearsLeft - 1);
        state.prisonNotoriety = clamp((state.prisonNotoriety ?? 0) + 15, 0, 100);
        state.stats = applyStatChanges(state.stats, { happiness: 8, fame: 4, health: -6 });
        if (state.prisonYearsLeft === 0) state.prisonSecurity = null;
        addLog('crime', 'Prison Riot Concession', 'The warden negotiated to end the riot and shaved 1 year off my sentence!', { happiness: 8, health: -6 }, 'good');
      } else {
        state.prisonYearsLeft += 2;
        state.stats = applyStatChanges(state.stats, { health: -20, happiness: -12 });
        addLog('crime', 'Riot Crushed', 'Riot guards shut down the cellblock and added 2 years to my sentence.', { health: -20, happiness: -12 }, 'bad');
      }
      break;
    }
    case 'prison_appeal': {
      if (state.prisonYearsLeft <= 0) return prevState;
      if (state.finance.cash < 2500) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Cannot Afford Lawyer',
          body: 'Filing a criminal appeal costs $2,500 in legal fees.',
          tone: 'bad',
        };
        return state;
      }
      state.finance.cash -= 2500;
      if (rng() < 0.38) {
        state.prisonYearsLeft = Math.max(0, state.prisonYearsLeft - 2);
        if (state.prisonYearsLeft === 0) state.prisonSecurity = null;
        state.stats = applyStatChanges(state.stats, { happiness: 16 });
        addLog('crime', 'Appeal Granted!', 'My attorney found a procedural error and got 2 years knocked off my sentence!', { cash: -2500, happiness: 16 }, 'good');
      } else {
        state.stats = applyStatChanges(state.stats, { happiness: -6 });
        addLog('crime', 'Appeal Denied', 'The appellate judge upheld my original sentence.', { cash: -2500, happiness: -6 }, 'bad');
      }
      break;
    }
    case 'burglary': {
      if (state.age < 15) return prevState;
      const successChance = 0.42 + state.skills.lockpicking * 0.004;
      if (rng() < successChance) {
        const loot = randomInt(rng, 1800, 14500);
        state.finance.cash += loot;
        state.skills.lockpicking = clamp(state.skills.lockpicking + 6, 0, 100);
        state.stats = applyStatChanges(state.stats, { happiness: 7, karma: -12 });
        addLog('crime', 'House Burglary', `I picked the deadbolt and fenced jewelry for $${loot.toLocaleString()}!`, { cash: loot, karma: -12 }, 'good');
      } else {
        sendToJail(3, 'Caught Burglarizing!', 'A neighbor spotted me climbing out the window. Sentenced to 3 years in prison!');
      }
      break;
    }
    case 'rehab': {
      if (state.finance.cash < 1200) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'Insufficient Funds',
          body: 'Rehab treatment costs $1,200.',
          tone: 'bad',
        };
        return state;
      }
      const addictions = state.addictions ?? [];
      if (addictions.length === 0) {
        state.pendingOutcome = {
          id: makeId('out', rng),
          title: 'No Active Addictions',
          body: 'You have no diagnosed addictions to treat.',
          tone: 'neutral',
        };
        return state;
      }
      state.finance.cash -= 1200;
      const cured = addictions[0];
      state.addictions = addictions.slice(1);
      state.stats = applyStatChanges(state.stats, { health: 10, mentalHealth: 14, happiness: 8 });
      addLog('health', `Completed Rehab (${cured})`, `I completed inpatient rehab and overcame my ${cured} addiction!`, { cash: -1200, health: 10, mentalHealth: 14 }, 'good');
      break;
    }
    case 'fame_book': {
      if (state.stats.fame < 25) return prevState;
      if (state.yearlyActivityCooldowns?.includes('fame_book')) {
        state.pendingOutcome = { id: makeId('out', rng), title: 'Cooldown Active', body: 'You already published a book this year.', tone: 'neutral' };
        return state;
      }
      state.yearlyActivityCooldowns = [...(state.yearlyActivityCooldowns ?? []), 'fame_book'];
      const payout = Math.round(12000 + state.stats.fame * 520 + state.stats.smarts * 180);
      state.finance.cash += payout;
      state.stats = applyStatChanges(state.stats, { fame: 5, happiness: 6 });
      addLog('career', 'Published Bestseller', `My memoir hit the bestseller list and earned $${payout.toLocaleString()} in royalties!`, { cash: payout, fame: 5, happiness: 6 }, 'good');
      break;
    }
    case 'fame_commercial': {
      if (state.stats.fame < 25) return prevState;
      if (state.yearlyActivityCooldowns?.includes('fame_commercial')) {
        state.pendingOutcome = { id: makeId('out', rng), title: 'Cooldown Active', body: 'You already filmed a commercial this year.', tone: 'neutral' };
        return state;
      }
      state.yearlyActivityCooldowns = [...(state.yearlyActivityCooldowns ?? []), 'fame_commercial'];
      const payout = Math.round(20000 + state.stats.fame * 850 + state.stats.looks * 200);
      state.finance.cash += payout;
      state.stats = applyStatChanges(state.stats, { fame: 4 });
      addLog('career', 'National Commercial', `I starred in a prime-time brand campaign for $${payout.toLocaleString()}!`, { cash: payout, fame: 4 }, 'good');
      break;
    }
    case 'fame_talkshow': {
      if (state.stats.fame < 25) return prevState;
      if (state.yearlyActivityCooldowns?.includes('fame_talkshow')) {
        state.pendingOutcome = { id: makeId('out', rng), title: 'Cooldown Active', body: 'You already appeared on a late-night talk show this year.', tone: 'neutral' };
        return state;
      }
      state.yearlyActivityCooldowns = [...(state.yearlyActivityCooldowns ?? []), 'fame_talkshow'];
      if (rng() > 0.15) {
        state.stats = applyStatChanges(state.stats, { fame: 8, charisma: 5, happiness: 6 });
        addLog('career', 'Talk Show Appearance', 'The audience loved my late-night interview and clips went viral!', { fame: 8, charisma: 5, happiness: 6 }, 'good');
      } else {
        state.stats = applyStatChanges(state.stats, { fame: 3, happiness: -5 });
        addLog('career', 'Awkward Interview', 'An awkward joke bombed on live TV, sparking memes online.', { fame: 3, happiness: -5 }, 'bad');
      }
      break;
    }
    case 'fame_photoshoot': {
      if (state.stats.fame < 25) return prevState;
      if (state.yearlyActivityCooldowns?.includes('fame_photoshoot')) {
        state.pendingOutcome = { id: makeId('out', rng), title: 'Cooldown Active', body: 'You already did a magazine cover shoot this year.', tone: 'neutral' };
        return state;
      }
      state.yearlyActivityCooldowns = [...(state.yearlyActivityCooldowns ?? []), 'fame_photoshoot'];
      const payout = Math.round(8000 + state.stats.fame * 350 + state.stats.looks * 150);
      state.finance.cash += payout;
      state.stats = applyStatChanges(state.stats, { fame: 4, looks: 3 });
      addLog('career', 'Magazine Cover Shoot', `I posed for a glossy cover feature and earned $${payout.toLocaleString()}.`, { cash: payout, fame: 4, looks: 3 }, 'good');
      break;
    }
  }

  state.achievements = checkAchievements(state);
  return state;
}

export function buildTombstone(state: GameState): TombstoneRecord {
  const nw = calculateNetWorth(state);
  let ribbon = 'Balanced Citizen';
  if (nw >= 100_000_000) ribbon = 'Tycoon';
  else if (state.achievements.includes('Notorious')) ribbon = 'Notorious';
  else if (state.stats.fame >= 70) ribbon = 'Icon';
  else if (state.stats.karma >= 80) ribbon = 'Hero';
  else if (state.age >= 100) ribbon = 'Centenarian';
  else if (state.skills.ai_ml >= 70 || state.skills.coding >= 70) ribbon = 'Architect';

  const livingFriends = state.npcs.filter((n) => n.alive && n.relationship >= 50).length;
  const funeralAttendance = Math.max(2, livingFriends * 6 + Math.round(state.stats.fame * 2.5));

  const pastJobs = (state.careerHistory ?? []).map((c) => `${c.title} at ${c.employer}`);
  if (state.career.track !== 'Unemployed') {
    pastJobs.push(`${state.career.title} at ${state.career.employer}`);
  }
  const uniqueJobs = Array.from(new Set(pastJobs));

  const spouse = state.npcs.find((n) => n.role === 'Spouse');
  const childrenCount = state.npcs.filter((n) => n.role === 'Child').length;
  const petsCount = state.npcs.filter((n) => n.role === 'Pet').length;
  const familyParts = [
    spouse ? `Spouse: ${spouse.name}` : null,
    childrenCount > 0 ? `${childrenCount} ${childrenCount === 1 ? 'Child' : 'Children'}` : null,
    petsCount > 0 ? `${petsCount} ${petsCount === 1 ? 'Pet' : 'Pets'}` : null,
  ].filter(Boolean);

  const keyEvents = state.journal
    .filter((j) => j.category === 'milestone' || j.category === 'career' || j.category === 'crime' || j.category === 'education')
    .slice(0, 5)
    .map((j) => `Age ${j.age}: ${j.title}`);

  const nwScore = nw >= 10_000_000 ? 280 : nw >= 1_000_000 ? 220 : nw >= 100_000 ? 150 : nw >= 10_000 ? 80 : 25;
  const score = clamp(
    Math.round((state.age / 95) * 280) +
      nwScore +
      Math.max(0, state.stats.karma) * 1.4 +
      state.achievements.length * 45 +
      childrenCount * 25 +
      (state.stats.fame >= 40 ? 40 : 0),
    10,
    1000
  );

  return {
    id: state.id,
    name: state.name,
    countryName: state.country.name,
    countryFlag: state.country.flag,
    ageAtDeath: state.age,
    causeOfDeath: state.causeOfDeath ?? 'Natural Causes',
    epitaph:
      nw >= 10_000_000
        ? `Built an empire across ${state.age} unforgettable years.`
        : state.stats.karma >= 70
        ? `Left every community warmer than they found it.`
        : `Lived boldly on their own terms in ${state.city}.`,
    netWorth: nw,
    karma: state.stats.karma,
    score,
    jobHistory: uniqueJobs,
    familySummary: familyParts.length > 0 ? familyParts.join(' · ') : 'Independent Soul',
    keyEvents,
    ribbon,
    achievements: state.achievements,
    funeralAttendance,
    generation: state.generation,
    seed: state.seed,
    history: state.history,
    diedAtIso: new Date().toISOString(),
  };
}

export function continueAsHeir(deadState: GameState, heirNpcId?: string): GameState {
  const eligibleChildren = deadState.npcs.filter((n) => n.alive && n.role === 'Child');
  const heir = eligibleChildren.find((c) => c.id === heirNpcId) ?? eligibleChildren[0];

  const rawNetWorth = Math.max(0, calculateNetWorth(deadState));
  const estateTax = Math.round(rawNetWorth * deadState.country.taxRateEstate);
  const netEstate = Math.max(5000, rawNetWorth - estateTax);

  return createCharacter({
    seed: `${deadState.seed}-G${deadState.generation + 1}`,
    inheritFrom: {
      surname: deadState.familySurname,
      generation: deadState.generation + 1,
      familyReputation: deadState.familyReputation,
      inheritedCash: Math.round(deadState.finance.cash * (1 - deadState.country.taxRateEstate)) + 5000,
      inheritedProperties: deadState.properties.map((p) => ({ ...p })),
      inheritedBusiness: deadState.business ? { ...deadState.business } : null,
      inheritedMuseum: deadState.museum.map((m) => ({ ...m })),
      lineage: [
        ...deadState.dynastyLineage,
        {
          name: deadState.name,
          age: deadState.age,
          role: deadState.career.title,
          generation: deadState.generation,
          netWorth: netEstate,
        },
      ],
      heirNpc: heir,
      country: deadState.country,
    },
  });
}

// Banking & Debt Management
export function repayDebt(
  prevState: GameState,
  kind: 'student' | 'personal' | 'credit_card',
  amount?: number
): GameState {
  if (!prevState.alive) return prevState;
  const currentDebt =
    kind === 'student'
      ? prevState.education.studentDebt
      : kind === 'personal'
      ? prevState.finance.personalLoanDebt
      : prevState.finance.creditCardBalance;

  if (currentDebt <= 0 || prevState.finance.cash <= 0) return prevState;
  const payment = Math.min(currentDebt, prevState.finance.cash, amount ?? currentDebt);
  if (payment <= 0) return prevState;

  return {
    ...prevState,
    finance: {
      ...prevState.finance,
      cash: prevState.finance.cash - payment,
      creditScore: clamp(prevState.finance.creditScore + 8, 300, 850),
      personalLoanDebt: kind === 'personal' ? currentDebt - payment : prevState.finance.personalLoanDebt,
      creditCardBalance: kind === 'credit_card' ? currentDebt - payment : prevState.finance.creditCardBalance,
    },
    education: {
      ...prevState.education,
      studentDebt: kind === 'student' ? currentDebt - payment : prevState.education.studentDebt,
    },
    journal: [
      {
        id: makeId('j_debt'),
        age: prevState.age,
        year: prevState.world.year,
        category: 'finance' as const,
        title: `Paid ${kind === 'student' ? 'Student Debt' : kind === 'personal' ? 'Personal Loan' : 'Credit Card'}`,
        text: `Paid down $${payment.toLocaleString()} toward your balance, boosting creditworthiness.`,
        deltas: { cash: -payment },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function takePersonalLoan(prevState: GameState, amount: number): GameState {
  if (!prevState.alive || prevState.age < 18 || amount < 500 || prevState.finance.creditScore < 580) return prevState;
  const maxAllowed = prevState.finance.creditScore >= 750 ? 100000 : 25000;
  const approved = Math.min(amount, maxAllowed);
  return {
    ...prevState,
    finance: {
      ...prevState.finance,
      cash: prevState.finance.cash + approved,
      personalLoanDebt: prevState.finance.personalLoanDebt + Math.round(approved * 1.08),
      creditScore: clamp(prevState.finance.creditScore - 10, 300, 850),
    },
    journal: [
      {
        id: makeId('j_loan'),
        age: prevState.age,
        year: prevState.world.year,
        category: 'finance' as const,
        title: 'Personal Loan Approved',
        text: `Received $${approved.toLocaleString()} in loan proceeds (8% origination balance added).`,
        deltas: { cash: approved },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function contribute401k(prevState: GameState, amount: number): GameState {
  if (!prevState.alive || prevState.age < 18 || amount <= 0 || prevState.finance.cash < amount) return prevState;
  return {
    ...prevState,
    finance: {
      ...prevState.finance,
      cash: prevState.finance.cash - amount,
      retirement401k: prevState.finance.retirement401k + amount,
    },
    journal: [
      {
        id: makeId('j_401k'),
        age: prevState.age,
        year: prevState.world.year,
        category: 'finance' as const,
        title: 'Retirement 401(k) Contribution',
        text: `Allocated $${amount.toLocaleString()} into your tax-advantaged retirement account.`,
        deltas: { cash: -amount },
      },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

// God Mode Pure Reality Editor Functions
export function adoptChild(prevState: GameState): GameState {
  if (!prevState.alive || prevState.age < 21 || prevState.prisonYearsLeft > 0) return prevState;
  if (prevState.criminalRecord) {
    const { rng, stateCopy } = makeRngFromState(prevState);
    return {
      ...prevState,
      rngState: stateCopy,
      pendingOutcome: { id: makeId('out', rng), title: 'Adoption Denied', body: 'Your criminal record disqualified you from adopting.', tone: 'bad' },
    };
  }
  if (prevState.finance.cash < 5000) return prevState;
  const { rng, stateCopy } = makeRngFromState(prevState);
  const childGender: Gender = rng() > 0.5 ? 'Female' : 'Male';
  const childAge = randomInt(rng, 1, 6);
  const firstName = childGender === 'Female' ? pickRandom(rng, FIRST_NAMES_FEMALE) : pickRandom(rng, FIRST_NAMES_MALE);
  const childNpc: NpcCharacter = {
    id: makeId('npc_adopt', rng),
    name: `${firstName} ${prevState.familySurname}`,
    role: 'Child',
    gender: childGender,
    age: childAge,
    alive: true,
    relationship: 82,
    respect: 75,
    traits: ['Curious', 'Hopeful'],
    occupation: childAge >= 5 ? 'Elementary Student' : 'Toddler',
    wealth: 0,
    smarts: randomInt(rng, 45, 92),
    looks: randomInt(rng, 45, 92),
    craziness: randomInt(rng, 10, 60),
    memories: [{ age: prevState.age, year: prevState.world.year, summary: 'Adopted into the family!', sentiment: 'positive', weight: 9 }],
    livingTogether: true,
    generation: prevState.generation + 1,
  };
  const text = `We finalized the adoption of ${childNpc.name} (age ${childAge}) for $5,000!`;
  return {
    ...prevState,
    rngState: stateCopy,
    npcs: [...prevState.npcs, childNpc],
    finance: { ...prevState.finance, cash: prevState.finance.cash - 5000 },
    stats: applyStatChanges(prevState.stats, { happiness: 14, karma: 10 }),
    pendingOutcome: { id: makeId('out', rng), title: `Adopted ${childNpc.name}!`, body: text, tone: 'good', deltas: { cash: -5000, happiness: 14 } },
    journal: [
      { id: makeId('j_adopt', rng), age: prevState.age, year: prevState.world.year, category: 'relationship' as const, title: 'Child Adopted', text, deltas: { cash: -5000, happiness: 14 } },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function setWillBeneficiary(
  prevState: GameState,
  beneficiary: GameState['finance']['willBeneficiary']
): GameState {
  const { rng, stateCopy } = makeRngFromState(prevState);
  const text = `Updated my last will & testament beneficiary to: ${beneficiary}.`;
  return {
    ...prevState,
    rngState: stateCopy,
    finance: { ...prevState.finance, willBeneficiary: beneficiary },
    pendingOutcome: { id: makeId('out', rng), title: 'Will Updated', body: text, tone: 'neutral' },
    journal: [
      { id: makeId('j_will', rng), age: prevState.age, year: prevState.world.year, category: 'finance' as const, title: 'Updated Will', text },
      ...prevState.journal,
    ].slice(0, 120),
  };
}

export function applyGodModePlayer(prevState: GameState, patch: GodModePlayerPatch): GameState {
  let state: GameState = {
    ...prevState,
    stats: { ...prevState.stats },
    skills: { ...prevState.skills },
    finance: { ...prevState.finance },
    education: { ...prevState.education, completedDegrees: [...prevState.education.completedDegrees] },
    flags: [...prevState.flags],
  };

  if (patch.name !== undefined && patch.name.trim()) state.name = patch.name.trim();
  if (patch.gender !== undefined) state.gender = patch.gender;
  if (patch.age !== undefined) {
    state.age = clamp(patch.age, 0, 120);
    state.birthYear = state.world.year - state.age;
  }
  if (patch.countryCode !== undefined) {
    const found = COUNTRIES.find((c) => c.code === patch.countryCode);
    if (found) {
      state.country = found;
      const cities = CITIES_BY_COUNTRY[found.code] ?? ['Capital City'];
      if (!cities.includes(state.city)) state.city = cities[0];
    }
  }
  if (patch.city !== undefined && patch.city.trim()) state.city = patch.city.trim();
  if (patch.talent !== undefined) state.talent = patch.talent;
  if (patch.livingCondition !== undefined) state.livingCondition = patch.livingCondition;
  if (patch.glasses !== undefined) state.glasses = patch.glasses;
  if (patch.vampire !== undefined) {
    state.vampire = patch.vampire;
    if (patch.vampire && !state.flags.includes('is_vampire')) state.flags.push('is_vampire');
    if (!patch.vampire) state.flags = state.flags.filter((f) => f !== 'is_vampire');
  }

  if (patch.maxAllStats) {
    state.stats = {
      health: 100,
      happiness: 100,
      smarts: 100,
      looks: 100,
      mentalHealth: 100,
      charisma: 100,
      fame: 100,
      karma: 100,
    };
  } else if (patch.stats) {
    state.stats = {
      health: clamp(patch.stats.health ?? state.stats.health, 0, 100),
      happiness: clamp(patch.stats.happiness ?? state.stats.happiness, 0, 100),
      smarts: clamp(patch.stats.smarts ?? state.stats.smarts, 0, 100),
      looks: clamp(patch.stats.looks ?? state.stats.looks, 0, 100),
      mentalHealth: clamp(patch.stats.mentalHealth ?? state.stats.mentalHealth, 0, 100),
      charisma: clamp(patch.stats.charisma ?? state.stats.charisma, 0, 100),
      fame: clamp(patch.stats.fame ?? state.stats.fame, 0, 100),
      karma: clamp(patch.stats.karma ?? state.stats.karma, -100, 100),
    };
  }

  if (patch.cash !== undefined) state.finance.cash = Math.round(patch.cash);
  if (patch.cashDelta !== undefined) state.finance.cash = Math.round(state.finance.cash + patch.cashDelta);
  if (patch.creditScore !== undefined) state.finance.creditScore = clamp(patch.creditScore, 300, 850);
  if (patch.clearAllDebt) {
    state.education.studentDebt = 0;
    state.finance.personalLoanDebt = 0;
    state.finance.creditCardBalance = 0;
    state.properties = state.properties.map((p) => ({ ...p, mortgageRemaining: 0 }));
  }
  if (patch.prisonRelease) {
    state.prisonYearsLeft = 0;
    state.prisonSecurity = null;
  }

  if (patch.maxAllSkills) {
    for (const def of SKILL_DEFINITIONS) {
      state.skills[def.id] = 100;
    }
  } else if (patch.skillOverrides) {
    for (const [k, v] of Object.entries(patch.skillOverrides)) {
      if (v !== undefined) {
        state.skills[k as SkillId] = clamp(v, 0, 100);
      }
    }
  }

  if (patch.grantDegree && !state.education.completedDegrees.includes(patch.grantDegree)) {
    state.education.completedDegrees.push(patch.grantDegree);
  }

  state.achievements = checkAchievements(state);
  return state;
}

export function applyGodModeNpc(prevState: GameState, npcId: string, patch: GodModeNpcPatch): GameState {
  const idx = prevState.npcs.findIndex((n) => n.id === npcId);
  if (idx === -1) return prevState;

  const npcs = prevState.npcs.map((n, i) => {
    if (i !== idx) return n;
    return {
      ...n,
      name: patch.name !== undefined && patch.name.trim() ? patch.name.trim() : n.name,
      role: patch.role ?? n.role,
      age: patch.age !== undefined ? clamp(patch.age, 0, 130) : n.age,
      alive: patch.alive ?? n.alive,
      relationship: patch.relationship !== undefined ? clamp(patch.relationship, 0, 100) : n.relationship,
      respect: patch.respect !== undefined ? clamp(patch.respect, 0, 100) : n.respect,
      smarts: patch.smarts !== undefined ? clamp(patch.smarts, 0, 100) : n.smarts,
      looks: patch.looks !== undefined ? clamp(patch.looks, 0, 100) : n.looks,
      craziness: patch.craziness !== undefined ? clamp(patch.craziness, 0, 100) : n.craziness,
      wealth: patch.wealth !== undefined ? clamp(patch.wealth, 0, 100) : n.wealth,
      occupation: patch.occupation !== undefined ? patch.occupation : n.occupation,
      memories: patch.clearMemories ? [] : n.memories,
    };
  });

  return { ...prevState, npcs };
}

export function applyGodModeWorld(prevState: GameState, patch: GodModeWorldPatch): GameState {
  const cycle = patch.cycle ?? prevState.world.cycle;
  let activeTrends = patch.clearTrends ? [] : [...prevState.world.activeTrends];
  if (patch.addTrend && !activeTrends.some((t) => t.id === patch.addTrend!.id)) {
    activeTrends = [patch.addTrend, ...activeTrends].slice(0, 3);
  }

  return {
    ...prevState,
    world: {
      ...prevState.world,
      cycle,
      inflationRate:
        patch.inflationRate !== undefined ? Number(Math.max(0.1, Math.min(20, patch.inflationRate)).toFixed(1)) : prevState.world.inflationRate,
      interestRate:
        patch.interestRate !== undefined ? Number(Math.max(0.1, Math.min(20, patch.interestRate)).toFixed(1)) : prevState.world.interestRate,
      aiBoomIndex: patch.aiBoomIndex !== undefined ? clamp(patch.aiBoomIndex, 0, 100) : prevState.world.aiBoomIndex,
      housingCrisisIndex:
        patch.housingCrisisIndex !== undefined ? clamp(patch.housingCrisisIndex, 0, 100) : prevState.world.housingCrisisIndex,
      activeTrends,
      marketMultiplier:
        cycle === 'Boom' ? 1.16 : cycle === 'Expansion' ? 1.07 : cycle === 'Stagnation' ? 1.01 : cycle === 'Recession' ? 0.89 : 0.78,
    },
  };
}

