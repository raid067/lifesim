export type TimeMode = 'annual' | 'quarterly';
export type Season = 'Spring' | 'Summer' | 'Fall' | 'Winter';
export type ThemeMode = 'light' | 'dark' | 'oled' | 'paper';
export type NavTab = 'life' | 'occupation' | 'assets' | 'relationships' | 'activities';
export type LifeStage =
  | 'infancy'
  | 'childhood'
  | 'adolescence'
  | 'young_adulthood'
  | 'adulthood'
  | 'middle_age'
  | 'elder';

export type SpecialTalent =
  | 'None'
  | 'Music'
  | 'Acting'
  | 'Sports'
  | 'Crime'
  | 'Business'
  | 'Science'
  | 'Combat';

export type Gender = 'Female' | 'Male' | 'Non-Binary';

export interface CharacterStats {
  health: number;
  happiness: number;
  smarts: number;
  looks: number;
  mentalHealth: number;
  charisma: number;
  fame: number;
  karma: number;
}

export type StatKey = keyof CharacterStats;

export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  fxRateToUsd: number;
  taxRateIncome: number;
  taxRateCapGains: number;
  taxRateEstate: number;
  costOfLivingIndex: number;
  lifeExpectancy: number;
  hasMonarchy: boolean;
  universityTuitionBase: number;
  healthcarePublic: boolean;
  legalStrictness: number; // 1-10
}

export type MacroCycle = 'Boom' | 'Expansion' | 'Stagnation' | 'Recession' | 'Depression';

export interface WorldTrend {
  id: string;
  label: string;
  description: string;
  category: 'economy' | 'tech' | 'culture' | 'shock';
  impactHint: string;
  turnsRemaining: number;
}

export interface WorldState {
  year: number;
  cycle: MacroCycle;
  inflationRate: number;
  interestRate: number;
  aiBoomIndex: number; // 0-100
  housingCrisisIndex: number; // 0-100
  activeTrends: WorldTrend[];
  pandemicActive: boolean;
  marketMultiplier: number;
}

export type SkillId =
  | 'coding'
  | 'ai_ml'
  | 'prompting'
  | 'cybersecurity'
  | 'cooking'
  | 'public_speaking'
  | 'investing'
  | 'lockpicking'
  | 'persuasion'
  | 'medicine'
  | 'mechanics'
  | 'farming'
  | 'writing'
  | 'survival'
  | 'acting'
  | 'music'
  | 'athletics'
  | 'martial_arts'
  | 'driving'
  | 'negotiation';

export interface SkillDefinition {
  id: SkillId;
  name: string;
  category: 'Tech & AI' | 'Creative & Social' | 'Trade & Survival' | 'Fame & Combat';
  description: string;
  unlocksHint: string;
}

export type NpcRole =
  | 'Mother'
  | 'Father'
  | 'Grandmother'
  | 'Grandfather'
  | 'Sibling'
  | 'Partner'
  | 'Spouse'
  | 'Ex'
  | 'Child'
  | 'Friend'
  | 'Best Friend'
  | 'Enemy'
  | 'Coworker'
  | 'Mentor'
  | 'Boss'
  | 'Pet';

export interface NpcMemoryEntry {
  age: number;
  year: number;
  summary: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  weight: number;
}

export interface NpcCharacter {
  id: string;
  name: string;
  role: NpcRole;
  gender: Gender;
  age: number;
  alive: boolean;
  relationship: number; // 0-100
  respect: number; // 0-100
  traits: string[];
  occupation: string;
  wealth: number;
  smarts: number;
  looks: number;
  craziness: number;
  memories: NpcMemoryEntry[];
  petSpecies?: string;
  livingTogether?: boolean;
  parentId?: string;
  generation: number;
}

export type EducationTier =
  | 'None'
  | 'Preschool'
  | 'Elementary'
  | 'Middle School'
  | 'High School'
  | 'Community College'
  | 'State University'
  | 'Elite University'
  | 'Trade School'
  | 'Medical School'
  | 'Law School'
  | 'Business School (MBA)'
  | 'PhD Program';

export interface EducationState {
  tier: EducationTier;
  enrolled: boolean;
  major: string | null;
  minor: string | null;
  gpa: number; // 0-4.0
  grades?: number; // 0-100 BitLife-style grade bar
  popularity?: number; // 0-100 BitLife-style school popularity
  studyEffort: number; // 0-100
  aiTutorActive: boolean;
  clubs: string[];
  greekLife: boolean;
  hasScholarship: boolean;
  studentDebt: number;
  completedDegrees: string[];
  standardizedScore: number; // 400-1600
  expelled: boolean;
  dropout: boolean;
}

export type CareerTrack =
  | 'Unemployed'
  | 'Corporate'
  | 'Trades'
  | 'Medical'
  | 'Legal'
  | 'Creative'
  | 'Public Service'
  | 'Military'
  | 'Actor'
  | 'Musician'
  | 'Athlete'
  | 'Combat Sports'
  | 'Model'
  | 'Astronaut'
  | 'Politician'
  | 'Royalty'
  | 'Entrepreneur'
  | 'Mafia'
  | 'Dealer'
  | 'Street Hustler'
  | 'Business Founder'
  | 'Tech & AI';

export interface CareerState {
  track: CareerTrack;
  title: string;
  employer: string;
  salary: number;
  yearsInRole: number;
  performance: number; // 0-100
  workHours: number; // 20-80
  remoteWork: boolean;
  aiCopilotActive: boolean;
  burnout: number; // 0-100
  rankLevel: number; // 1-10
  famousTitle?: string;
  pensionEligible: boolean;
  supervisorName?: string;
  supervisorRelation?: number; // 0-100
}

export type BusinessIndustry =
  | 'AI Lab & Models'
  | 'Tech SaaS'
  | 'E-Commerce'
  | 'Food & Beverage'
  | 'Fashion House'
  | 'Record Label'
  | 'Biotech'
  | 'Real Estate Firm';

export interface BusinessState {
  id: string;
  name: string;
  industry: BusinessIndustry;
  foundedYear: number;
  valuation: number;
  cashReserve: number;
  annualRevenue: number;
  annualCosts: number;
  employees: number;
  equityOwned: number; // 0-100%
  fundingStage: 'Bootstrapped' | 'Seed' | 'Series A' | 'Series B' | 'Public (IPO)';
  rdBudgetPct: number;
  marketingBudgetPct: number;
  morale: number;
  productQuality: number;
  stockTicker?: string;
}

export interface PortfolioPosition {
  assetId: string;
  symbol: string;
  name: string;
  category: 'Stock' | 'ETF' | 'Crypto' | 'Bond' | 'Commodity' | 'REIT' | 'Startup VC';
  shares: number;
  avgCost: number;
  currentPrice: number;
  volatility: number;
  dividendYield: number;
}

export interface PropertyAsset {
  id: string;
  name: string;
  type: 'Apartment' | 'Suburban Home' | 'Luxury Villa' | 'Commercial Plaza' | 'Tiny Cabin' | 'Penthouse';
  value: number;
  mortgageRemaining: number;
  mortgageRate: number;
  condition: number; // 0-100
  rentedOut: boolean;
  monthlyRent: number;
  tenantName?: string;
  tenantReliability?: number;
  isPrimaryResidence: boolean;
}

export interface VehicleAsset {
  id: string;
  name: string;
  category: 'Car' | 'Race Car' | 'Boat' | 'Private Jet';
  value: number;
  condition: number;
  yearBought: number;
}

export interface MuseumArtifact {
  id: string;
  name: string;
  era: string;
  authenticity: 'Authentic' | 'Replica' | 'Contraband';
  value: number;
  appeal: number;
}

export interface FinanceState {
  cash: number;
  savings: number;
  checking: number;
  retirement401k: number;
  creditScore: number; // 300-850
  creditCardBalance: number;
  creditCardLimit: number;
  personalLoanDebt: number;
  taxPaidLastYear: number;
  taxOwed: number;
  cpaHired: boolean;
  offshoreAccountBalance: number;
  auditRisk: number; // 0-100
  insuranceHealth: boolean;
  insuranceAuto: boolean;
  insuranceLife: boolean;
  willBeneficiary: 'Spouse' | 'Children Split' | 'Charity' | 'Heir Trust (College Required)';
  aiTradingBotActive: boolean;
  bankruptcies: number;
}

export interface EmpireState {
  cultName: string | null;
  cultFollowers: number;
  cultTenet: string | null;
  spyAgencyName: string | null;
  spyOperatives: number;
  spyNotoriety: number;
  zooName: string | null;
  zooAnimals: number;
  zooAppeal: number;
  casinoName: string | null;
  casinoHouseEdge: number; // 1-15%
  casinoRevenue: number;
  museumOpen: boolean;
  museumSecurity: number;
  museumTicketPrice: number;
  racingLeagueRank: number;
  offGridLevel: number;
}

export type LivingCondition =
  | 'With Parents'
  | 'Campus Dorm'
  | 'Shared Apartment'
  | 'Private Rental'
  | 'Owned Home'
  | 'Luxury Estate'
  | 'Van-Life'
  | 'Off-Grid Homestead'
  | 'Homeless Shelter';

export interface JournalEntry {
  id: string;
  age: number;
  season?: Season;
  year: number;
  category: 'milestone' | 'career' | 'finance' | 'relationship' | 'world' | 'crime' | 'education' | 'health';
  title: string;
  text: string;
  deltas?: Partial<Record<StatKey | 'cash', number>>;
  triggeredByMemory?: string;
  triggeredByTrend?: string;
}

export interface StoryletChoice {
  id: string;
  label: string;
  skillCheck?: { skill?: SkillId; stat?: StatKey; threshold: number };
  aiAssistOption?: boolean;
  cost?: number;
  riskTag?: string;
  effectsSummary: string;
  apply: (state: GameState, rng: () => number) => {
    logText: string;
    statChanges?: Partial<CharacterStats>;
    cashChange?: number;
    addFlags?: string[];
    removeFlags?: string[];
    npcMemory?: { npcRoleOrId: string; summary: string; sentiment: 'positive' | 'negative' | 'neutral'; relationDelta: number };
    skillGain?: { skill: SkillId; amount: number };
    triggerMiniGame?: MiniGameType;
    prisonYears?: number;
    fatalChance?: number;
  };
}

export interface StoryletDefinition {
  id: string;
  lifeStages: LifeStage[];
  cooldownYears: number;
  weight: number;
  categoryTag?: string;
  preconditions?: {
    flagsAll?: string[];
    flagsNone?: string[];
    minAge?: number;
    maxAge?: number;
    careerTracks?: CareerTrack[];
    requireEnrolled?: boolean;
    requireTrendId?: string;
    requireSupernatural?: boolean;
    requirePrison?: boolean;
    requireNpcRole?: NpcRole;
    requireMemorySentiment?: 'positive' | 'negative';
  };
  title: string;
  body: string;
  memoryHook?: string;
  trendHook?: string;
  choices: StoryletChoice[];
}

export interface ActiveStorylet {
  storyletId: string;
  title: string;
  body: string;
  categoryTag?: string;
  memoryHook?: string;
  trendHook?: string;
  targetNpcId?: string;
  choices: StoryletChoice[];
}

export type MiniGameType =
  | 'prison_escape'
  | 'bank_heist'
  | 'tactical_sweep'
  | 'apex_racing'
  | 'dmv_test'
  | 'blackjack'
  | 'horse_racing';

export interface CustomModStorylet {
  id: string;
  title: string;
  body: string;
  minAge: number;
  maxAge: number;
  choiceALabel: string;
  choiceAResult: string;
  choiceACash: number;
  choiceASmarts: number;
  choiceBLabel: string;
  choiceBResult: string;
  choiceBHappiness: number;
}

export interface LifeHistoryPoint {
  age: number;
  netWorth: number;
  happiness: number;
  health: number;
}

export interface LuxuryItem {
  id: string;
  name: string;
  category: string;
  value: number;
  yearBought: number;
}

export interface CareerHistoryEntry {
  title: string;
  employer: string;
  track: CareerTrack;
  salary: number;
  startAge: number;
  endAge?: number;
}

export interface TombstoneRecord {
  id: string;
  name: string;
  countryName: string;
  countryFlag: string;
  ageAtDeath: number;
  causeOfDeath: string;
  epitaph: string;
  netWorth: number;
  karma: number;
  score: number;
  jobHistory: string[];
  familySummary: string;
  keyEvents: string[];
  ribbon: string;
  achievements: string[];
  funeralAttendance: number;
  generation: number;
  seed: string;
  history: LifeHistoryPoint[];
  diedAtIso: string;
}

export interface GameSettings {
  theme: ThemeMode;
  timeMode: TimeMode;
  supernaturalMode: boolean;
  pg13Mode: boolean;
  soundEnabled: boolean;
  supporterUnlocked: boolean;
  highContrastText: boolean;
  sharedWorldEnabled: boolean;
  godModeEnabled: boolean;
}

export interface GodModePlayerPatch {
  name?: string;
  gender?: Gender;
  age?: number;
  countryCode?: string;
  city?: string;
  talent?: SpecialTalent;
  livingCondition?: LivingCondition;
  glasses?: boolean;
  vampire?: boolean;
  stats?: Partial<CharacterStats>;
  maxAllStats?: boolean;
  cash?: number;
  cashDelta?: number;
  creditScore?: number;
  clearAllDebt?: boolean;
  prisonRelease?: boolean;
  maxAllSkills?: boolean;
  skillOverrides?: Partial<Record<SkillId, number>>;
  grantDegree?: string;
}

export interface GodModeNpcPatch {
  name?: string;
  role?: NpcRole;
  age?: number;
  alive?: boolean;
  relationship?: number;
  respect?: number;
  smarts?: number;
  looks?: number;
  craziness?: number;
  wealth?: number;
  occupation?: string;
  clearMemories?: boolean;
}

export interface GodModeWorldPatch {
  cycle?: MacroCycle;
  inflationRate?: number;
  interestRate?: number;
  aiBoomIndex?: number;
  housingCrisisIndex?: number;
  clearTrends?: boolean;
  addTrend?: WorldTrend;
}

export interface OutcomeAlert {
  id: string;
  title: string;
  body: string;
  tone?: 'good' | 'bad' | 'neutral';
  deltas?: Partial<Record<StatKey | 'cash', number>>;
}

export interface SocialMediaState {
  active: boolean;
  platform: 'BitTok' | 'InstaLife' | 'YouStream';
  handle: string;
  followers: number;
  viralPosts: number;
  monetized: boolean;
}

export interface GameState {
  id: string;
  seed: string;
  rngState: [number, number, number, number];
  generation: number;
  familySurname: string;
  familyReputation: number;
  name: string;
  gender: Gender;
  age: number;
  quarterIndex: number; // 0-3
  birthYear: number;
  alive: boolean;
  causeOfDeath?: string;
  country: CountryInfo;
  city: string;
  talent: SpecialTalent;
  hairColor: string;
  skinTone: string;
  glasses: boolean;
  vampire: boolean;
  livingCondition: LivingCondition;
  stats: CharacterStats;
  skills: Record<SkillId, number>;
  flags: string[];
  illnesses?: string[];
  addictions?: string[];
  licenses?: { driver: boolean; boating: boolean; pilot: boolean };
  criminalRecord?: boolean;
  prisonGang?: string | null;
  prisonNotoriety?: number;
  yearlyActivityCooldowns?: string[];
  hobby?: { name: string; skill: number } | null;
  luxuryItems?: LuxuryItem[];
  careerHistory?: CareerHistoryEntry[];
  pensionIncome?: number;
  socialMedia?: SocialMediaState;
  storyletCooldowns: Record<string, number>;
  education: EducationState;
  career: CareerState;
  business: BusinessState | null;
  finance: FinanceState;
  portfolio: PortfolioPosition[];
  properties: PropertyAsset[];
  vehicles: VehicleAsset[];
  museum: MuseumArtifact[];
  empires: EmpireState;
  npcs: NpcCharacter[];
  world: WorldState;
  journal: JournalEntry[];
  history: LifeHistoryPoint[];
  achievements: string[];
  prisonYearsLeft: number;
  prisonSecurity: 'Minimum' | 'Medium' | 'Maximum' | null;
  activeStorylet: ActiveStorylet | null;
  activeMiniGame: MiniGameType | null;
  pendingOutcome?: OutcomeAlert | null;
  lastPlayedAction: string | null;
  dynastyLineage: { name: string; age: number; role: string; generation: number; netWorth: number }[];
}
