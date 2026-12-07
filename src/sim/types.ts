export type Gender = 'male' | 'female';

export type RngFn = () => number;

export interface Stats {
  health: number;
  happiness: number;
  smarts: number;
  looks: number;
}

export interface Appearance {
  skinTone: string;
  hairColor: string;
  eyeColor: string;
  hairStyle: number;
  hasGlasses: boolean;
}

export interface CountryConfig {
  id: string;
  name: string;
  cities: string[];
  costOfLiving: number;
  healthcareQuality: number;
  namePool: 'ru' | 'en' | 'de' | 'fr' | 'jp' | 'br';
}

export type RelationRole = 'mother' | 'father' | 'sibling' | 'partner' | 'spouse' | 'friend' | 'child';

export interface Relationship {
  id: string;
  name: string;
  gender: Gender;
  role: RelationRole;
  age: number;
  relationship: number; // 0..100
  isAlive: boolean;
  occupation: string;
  generosity: number; // 0..100
}

export type EducationStage =
  | 'none'
  | 'kindergarten'
  | 'elementary'
  | 'middle'
  | 'high'
  | 'university'
  | 'graduated_school'
  | 'graduated_uni';

export interface MajorOption {
  id: string;
  name: string;
  tuitionPerYear: number;
  minSmarts: number;
  description: string;
}

export interface JobDefinition {
  id: string;
  title: string;
  category: 'part_time' | 'career';
  trackName: string;
  requiredDegree: string | null; // major id or null
  minAge: number;
  minSmarts: number;
  baseSalary: number;
  ladder: string[];
}

export interface ActiveJob {
  definitionId: string;
  title: string;
  category: 'part_time' | 'career';
  salary: number;
  level: number;
  yearsWorked: number;
  performance: number; // 0..100
}

export type AssetCategory = 'property' | 'vehicle';

export interface AssetCatalogItem {
  id: string;
  name: string;
  category: AssetCategory;
  price: number;
  upkeep: number;
  happinessBonus: number;
  description: string;
}

export interface OwnedAsset {
  uid: string;
  catalogId: string;
  name: string;
  category: AssetCategory;
  purchasePrice: number;
  currentValue: number;
  upkeep: number;
  ageOwned: number;
}

export interface InvestmentProduct {
  id: string;
  name: string;
  ticker: string;
  unitPrice: number;
  volatility: number; // e.g. 0.06 to 0.35
  expectedReturn: number; // e.g. 0.04 to 0.14
  description: string;
}

export interface InvestmentHolding {
  productId: string;
  name: string;
  ticker: string;
  investedAmount: number;
  currentValue: number;
}

export type LogTone = 'neutral' | 'positive' | 'negative' | 'milestone' | 'warning';

export interface LogEntry {
  id: string;
  age: number;
  text: string;
  tone: LogTone;
}

export interface EventChoiceOutcome {
  logText: string;
  tone: LogTone;
  statsDelta?: Partial<Stats>;
  moneyDelta?: number;
  karmaDelta?: number;
  schoolPerfDelta?: number;
  jobPerfDelta?: number;
  prisonYears?: number;
  fatalChance?: number;
  diseaseCure?: boolean;
  diseaseAdd?: string;
}

export interface EventChoice {
  id: string;
  label: string;
  resolve: (state: LifeState, rng: RngFn) => EventChoiceOutcome;
}

export interface LifeEvent {
  id: string;
  title: string;
  description: string;
  category: 'childhood' | 'school' | 'teen' | 'career' | 'romance' | 'health' | 'finance' | 'random';
  minAge: number;
  maxAge: number;
  condition?: (state: LifeState) => boolean;
  choices: EventChoice[];
}

export interface Pet {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'parrot' | 'iguana';
  speciesName: string;
  age: number;
  maxAge: number;
  happiness: number;
  health: number;
  isAlive: boolean;
}

export interface PetCatalogItem {
  species: Pet['species'];
  speciesName: string;
  price: number;
  upkeep: number;
  maxAge: number;
  defaultNames: string[];
}

export interface SocialProfile {
  active: boolean;
  followers: number;
  fame: number; // 0..100
}

export type PrisonActionId = 'prison_workout' | 'prison_read' | 'prison_escape' | 'prison_appeal';

export interface LifeState {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  countryId: string;
  countryName: string;
  city: string;
  age: number;
  isAlive: boolean;
  causeOfDeath: string | null;
  stats: Stats;
  appearance: Appearance;
  money: number;
  debt: number;
  karma: number;
  educationStage: EducationStage;
  schoolPerformance: number;
  universityMajor: string | null;
  universityYearsLeft: number;
  completedDegrees: string[];
  job: ActiveJob | null;
  peakCareerTitle: string | null;
  peakSalary: number;
  isRetired: boolean;
  pension: number;
  relationships: Relationship[];
  pets: Pet[];
  social: SocialProfile;
  assets: OwnedAsset[];
  investments: InvestmentHolding[];
  conditions: string[]; // active ailments
  criminalRecord: number;
  prisonYearsLeft: number;
  yearlyActions: Record<string, number>;
  logs: LogEntry[];
  pendingEvent: {
    id: string;
    title: string;
    description: string;
    category: LifeEvent['category'];
    choices: { id: string; label: string }[];
  } | null;
  seenEventIds: string[];
  childrenCount: number;
  marriagesCount: number;
  totalEarned: number;
}

export interface TombstoneRecord {
  id: string;
  fullName: string;
  gender: Gender;
  countryName: string;
  city: string;
  age: number;
  causeOfDeath: string;
  netWorth: number;
  peakCareer: string;
  ribbon: string;
  ribbonDescription: string;
  highlights: string[];
  completedAt: string;
}

export interface NewLifeOptions {
  firstName?: string;
  lastName?: string;
  gender?: Gender;
  countryId?: string;
}

export type ActivityId =
  | 'gym'
  | 'library'
  | 'meditate'
  | 'doctor'
  | 'vacation'
  | 'lottery'
  | 'stylist'
  | 'new_friend'
  | 'crime_pickpocket'
  | 'crime_heist';
