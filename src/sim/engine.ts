import {
  ASSET_CATALOG,
  COUNTRIES,
  DISEASES,
  EYE_COLORS,
  HAIR_COLORS,
  INVESTMENT_PRODUCTS,
  JOB_CATALOG,
  LIFE_EVENTS,
  NAME_POOLS,
  PARENT_OCCUPATIONS,
  PET_CATALOG,
  QUIET_YEAR_FLAVORS,
  SKIN_TONES,
  UNIVERSITY_MAJORS,
  pickRandom,
} from './data';
import type {
  ActivityId,
  Gender,
  LifeState,
  LogEntry,
  LogTone,
  NewLifeOptions,
  Pet,
  PrisonActionId,
  Relationship,
  RngFn,
  TombstoneRecord,
} from './types';

let uidCounter = 1;
function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.floor(Math.random() * 10000)}`;
}

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function formatMoney(amount: number): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded).toLocaleString('ru-RU');
  return rounded < 0 ? `-$${absFormatted}` : `$${absFormatted}`;
}

export function getAgeWord(age: number): string {
  const mod100 = age % 100;
  const mod10 = age % 10;
  if (mod100 >= 11 && mod100 <= 19) return `${age} лет`;
  if (mod10 === 1) return `${age} год`;
  if (mod10 >= 2 && mod10 <= 4) return `${age} года`;
  return `${age} лет`;
}

export function getNetWorth(state: LifeState): number {
  const assetsValue = state.assets.reduce((acc, item) => acc + item.currentValue, 0);
  const investmentsValue = state.investments.reduce((acc, inv) => acc + inv.currentValue, 0);
  return Math.round(state.money + assetsValue + investmentsValue - state.debt);
}

function appendLog(logs: LogEntry[], age: number, text: string, tone: LogTone = 'neutral'): LogEntry[] {
  const entry: LogEntry = {
    id: nextId('log'),
    age,
    text,
    tone,
  };
  return [entry, ...logs];
}

function makePerson(
  poolKey: keyof typeof NAME_POOLS,
  gender: Gender,
  role: Relationship['role'],
  age: number,
  lastName: string,
  rng: RngFn,
  relationshipScore: number,
  occupation = 'Без профессии',
): Relationship {
  const pool = NAME_POOLS[poolKey];
  const first = gender === 'male' ? pickRandom(pool.male, rng) : pickRandom(pool.female, rng);
  return {
    id: nextId('rel'),
    name: `${first} ${lastName}`,
    gender,
    role,
    age,
    relationship: clampStat(relationshipScore),
    isAlive: true,
    occupation,
    generosity: Math.round(25 + rng() * 70),
  };
}

export function createNewLife(options: NewLifeOptions = {}, rng: RngFn = Math.random): LifeState {
  const country =
    (options.countryId ? COUNTRIES.find((c) => c.id === options.countryId) : undefined) ??
    pickRandom(COUNTRIES, rng);
  const city = pickRandom(country.cities, rng);
  const gender: Gender = options.gender ?? (rng() < 0.5 ? 'male' : 'female');
  const pool = NAME_POOLS[country.namePool];

  const defaultFirst = gender === 'male' ? pickRandom(pool.male, rng) : pickRandom(pool.female, rng);
  const defaultLast =
    gender === 'male' ? pickRandom(pool.lastMale, rng) : pickRandom(pool.lastFemale, rng);

  const firstName = options.firstName?.trim() || defaultFirst;
  const lastName = options.lastName?.trim() || defaultLast;

  // Parent surnames match country pool (for Russian, adjust father's last name if daughter has -а)
  const maleLast =
    country.namePool === 'ru' && defaultLast.endsWith('а')
      ? defaultLast.slice(0, -1)
      : defaultLast;
  const femaleLast =
    country.namePool === 'ru' && !defaultLast.endsWith('а')
      ? `${defaultLast}а`
      : defaultLast;

  const motherAge = Math.round(22 + rng() * 14);
  const fatherAge = Math.round(motherAge - 2 + rng() * 8);

  const relationships: Relationship[] = [
    makePerson(
      country.namePool,
      'female',
      'mother',
      motherAge,
      options.lastName?.trim() ? options.lastName.trim() : femaleLast,
      rng,
      75 + rng() * 20,
      pickRandom(PARENT_OCCUPATIONS, rng),
    ),
    makePerson(
      country.namePool,
      'male',
      'father',
      fatherAge,
      options.lastName?.trim() ? options.lastName.trim() : maleLast,
      rng,
      70 + rng() * 25,
      pickRandom(PARENT_OCCUPATIONS, rng),
    ),
  ];

  if (rng() < 0.45) {
    const sibGender: Gender = rng() < 0.5 ? 'male' : 'female';
    const sibLast =
      options.lastName?.trim() || (sibGender === 'male' ? maleLast : femaleLast);
    relationships.push(
      makePerson(
        country.namePool,
        sibGender,
        'sibling',
        Math.round(2 + rng() * 6),
        sibLast,
        rng,
        60 + rng() * 30,
        'Школьник',
      ),
    );
  }

  const birthHealth = clampStat(68 + rng() * 30);
  const birthHappiness = clampStat(72 + rng() * 25);
  const birthSmarts = clampStat(42 + rng() * 52);
  const birthLooks = clampStat(40 + rng() * 55);

  const introLog = `Вы родились в городе ${city} (${country.name}). Мама (${relationships[0].occupation.toLowerCase()}) и папа (${relationships[1].occupation.toLowerCase()}) счастливы вашему появлению на свет!`;

  return {
    id: nextId('life'),
    firstName,
    lastName,
    gender,
    countryId: country.id,
    countryName: country.name,
    city,
    age: 0,
    isAlive: true,
    causeOfDeath: null,
    stats: {
      health: birthHealth,
      happiness: birthHappiness,
      smarts: birthSmarts,
      looks: birthLooks,
    },
    appearance: {
      skinTone: pickRandom(SKIN_TONES, rng),
      hairColor: pickRandom(HAIR_COLORS, rng),
      eyeColor: pickRandom(EYE_COLORS, rng),
      hairStyle: Math.floor(rng() * 4),
      hasGlasses: rng() < 0.2,
    },
    money: Math.round(rng() * 250),
    debt: 0,
    karma: 50,
    educationStage: 'none',
    schoolPerformance: 70,
    universityMajor: null,
    universityYearsLeft: 0,
    completedDegrees: [],
    job: null,
    peakCareerTitle: null,
    peakSalary: 0,
    isRetired: false,
    pension: 0,
    relationships,
    pets: [],
    social: {
      active: false,
      followers: 0,
      fame: 0,
    },
    assets: [],
    investments: [],
    conditions: [],
    criminalRecord: 0,
    prisonYearsLeft: 0,
    yearlyActions: {},
    logs: [
      {
        id: nextId('log'),
        age: 0,
        text: introLog,
        tone: 'milestone',
      },
    ],
    pendingEvent: null,
    seenEventIds: [],
    childrenCount: 0,
    marriagesCount: 0,
    totalEarned: 0,
  };
}

function killCharacter(state: LifeState, cause: string): LifeState {
  const logs = appendLog(state.logs, state.age, `Ваш жизненный путь завершился (${cause}).`, 'negative');
  return {
    ...state,
    isAlive: false,
    causeOfDeath: cause,
    pendingEvent: null,
    logs,
  };
}

export function ageUpOneYear(state: LifeState, rng: RngFn = Math.random): LifeState {
  if (!state.isAlive || state.pendingEvent) {
    return state;
  }

  let next: LifeState = {
    ...state,
    age: state.age + 1,
    yearlyActions: {},
    stats: { ...state.stats },
    relationships: state.relationships.map((r) => ({ ...r })),
    pets: (state.pets ?? []).map((p) => ({ ...p })),
    social: { ...(state.social ?? { active: false, followers: 0, fame: 0 }) },
    assets: state.assets.map((a) => ({ ...a })),
    investments: state.investments.map((i) => ({ ...i })),
    conditions: [...state.conditions],
    logs: [...state.logs],
  };

  const age = next.age;
  const country = COUNTRIES.find((c) => c.id === next.countryId) ?? COUNTRIES[0];

  // 1. Age relationships and handle natural passing of elderly relatives
  for (const rel of next.relationships) {
    if (!rel.isAlive) continue;
    rel.age += 1;
    if (rel.age >= 74) {
      const deathProb = (rel.age - 72) * 0.015;
      if (rng() < deathProb) {
        rel.isAlive = false;
        const roleLabel =
          rel.role === 'mother'
            ? 'Ваша мама'
            : rel.role === 'father'
            ? 'Ваш папа'
            : rel.role === 'spouse'
            ? 'Ваш супруг(а)'
            : rel.role === 'partner'
            ? 'Ваш партнёр'
            : rel.role === 'sibling'
            ? 'Ваш близкий родственник'
            : 'Ваш друг';
        next.logs = appendLog(
          next.logs,
          age,
          `${roleLabel} (${rel.name}) ушёл(ла) из жизни в возрасте ${getAgeWord(rel.age)}.`,
          'negative',
        );
        next.stats.happiness = clampStat(next.stats.happiness - 18);
      }
    }
  }

  // 2. Prison countdown
  if (next.prisonYearsLeft > 0) {
    next.prisonYearsLeft -= 1;
    next.stats.happiness = clampStat(next.stats.happiness - 6);
    next.stats.health = clampStat(next.stats.health - 3);
    if (next.prisonYearsLeft === 0) {
      next.logs = appendLog(
        next.logs,
        age,
        'Вы вышли на свободу после окончания срока заключения.',
        'milestone',
      );
    } else {
      next.logs = appendLog(
        next.logs,
        age,
        `Вы провели год в заключении. Осталось: ${getAgeWord(next.prisonYearsLeft)}.`,
        'warning',
      );
    }
  } else {
    // 3. Income, living expenses, assets & investments
    let netYearlyCash = 0;

    if (next.job) {
      const job = { ...next.job, yearsWorked: next.job.yearsWorked + 1 };
      const gross = job.salary;
      const takeHome = Math.round(gross * 0.78);
      netYearlyCash += takeHome;
      next.totalEarned += takeHome;

      // Chance for automatic raise / promotion if performance is high
      if (job.performance >= 78 && rng() < 0.35) {
        const def = JOB_CATALOG.find((j) => j.id === job.definitionId);
        if (def && job.level + 1 < def.ladder.length) {
          job.level += 1;
          job.title = def.ladder[job.level];
          job.salary = Math.round(job.salary * 1.28);
          next.logs = appendLog(
            next.logs,
            age,
            `Повышение на работе! Теперь вы — ${job.title} с зарплатой ${formatMoney(job.salary)} в год.`,
            'milestone',
          );
        } else {
          job.salary = Math.round(job.salary * 1.07);
          next.logs = appendLog(
            next.logs,
            age,
            `За отличные результаты вам проиндексировали зарплату до ${formatMoney(job.salary)}.`,
            'positive',
          );
        }
      }

      if (job.salary > next.peakSalary) {
        next.peakSalary = job.salary;
        next.peakCareerTitle = job.title;
      }
      next.job = job;
    } else if (next.isRetired) {
      netYearlyCash += next.pension;
      next.totalEarned += next.pension;
    }

    // Living expenses for independent adults
    if (age >= 18) {
      const baseLiving = Math.round(country.costOfLiving * 0.6);
      if (next.money + netYearlyCash > baseLiving) {
        netYearlyCash -= baseLiving;
      } else if (next.job) {
        netYearlyCash -= Math.round(baseLiving * 0.5);
      }
    } else if (age >= 10) {
      // Pocket money from parents
      netYearlyCash += Math.round(120 + rng() * 250);
    }

    // Asset appreciation/depreciation & upkeep
    for (const asset of next.assets) {
      asset.ageOwned += 1;
      netYearlyCash -= asset.upkeep;
      if (asset.category === 'property') {
        asset.currentValue = Math.round(asset.currentValue * (1.03 + rng() * 0.04));
      } else {
        asset.currentValue = Math.max(1200, Math.round(asset.currentValue * 0.92));
      }
    }

    // Investments yearly market fluctuation
    for (const inv of next.investments) {
      const prod = INVESTMENT_PRODUCTS.find((p) => p.id === inv.productId);
      if (prod) {
        const shock = (rng() * 2 - 1) * prod.volatility;
        const pct = prod.expectedReturn + shock;
        inv.currentValue = Math.max(0, Math.round(inv.currentValue * (1 + pct)));
      }
    }

    // Student debt small interest / payment
    if (next.debt > 0 && age >= 22 && next.money > 2000) {
      const payment = Math.min(next.debt, Math.round(next.debt * 0.1 + 500));
      next.debt -= payment;
      netYearlyCash -= payment;
    }

    next.money = Math.round(next.money + netYearlyCash);
  }

  // 4. Education milestones
  if (age === 3 && next.educationStage === 'none') {
    next.educationStage = 'kindergarten';
    next.logs = appendLog(next.logs, age, 'Вы пошли в детский сад.', 'milestone');
  } else if (age === 6) {
    next.educationStage = 'elementary';
    next.schoolPerformance = clampStat(55 + next.stats.smarts * 0.35);
    next.logs = appendLog(next.logs, age, 'Первый звонок! Вы поступили в начальную школу.', 'milestone');
  } else if (age === 11 && next.educationStage === 'elementary') {
    next.educationStage = 'middle';
    next.logs = appendLog(next.logs, age, 'Вы перешли в среднюю школу.', 'milestone');
  } else if (age === 16 && next.educationStage === 'middle') {
    next.educationStage = 'high';
    next.logs = appendLog(next.logs, age, 'Вы перешли в старшие классы.', 'milestone');
  } else if (age === 18 && next.educationStage === 'high') {
    next.educationStage = 'graduated_school';
    next.logs = appendLog(
      next.logs,
      age,
      'Вы успешно окончили школу! Теперь можно поступить в университет или начать карьеру.',
      'milestone',
    );
  } else if (next.educationStage === 'university' && next.universityYearsLeft > 0) {
    next.universityYearsLeft -= 1;
    next.stats.smarts = clampStat(next.stats.smarts + 3);
    if (next.universityYearsLeft === 0 && next.universityMajor) {
      const major = UNIVERSITY_MAJORS.find((m) => m.id === next.universityMajor);
      next.completedDegrees = [...next.completedDegrees, next.universityMajor];
      next.educationStage = 'graduated_uni';
      next.logs = appendLog(
        next.logs,
        age,
        `Вы получили диплом по специальности «${major?.name ?? next.universityMajor}»!`,
        'milestone',
      );
      next.stats.happiness = clampStat(next.stats.happiness + 12);
    }
  }

  // 5. Natural stat progression & conditions
  if (next.conditions.length > 0) {
    next.stats.health = clampStat(next.stats.health - 3 * next.conditions.length);
  } else if (age > 25 && rng() < 0.07) {
    const newCondition = pickRandom(DISEASES, rng);
    if (!next.conditions.includes(newCondition)) {
      next.conditions.push(newCondition);
      next.stats.health = clampStat(next.stats.health - 7);
      next.logs = appendLog(
        next.logs,
        age,
        `Врач поставил вам диагноз: «${newCondition}». Стоит заглянуть на лечение в разделе Занятий.`,
        'warning',
      );
    }
  }

  if (age >= 55) {
    const ageWear = age >= 75 ? 4 : 2;
    next.stats.health = clampStat(next.stats.health - Math.round(ageWear * (0.5 + rng())));
    next.stats.looks = clampStat(next.stats.looks - 1);
  }

  // 5b. Age pets & apply passive happiness
  for (const pet of next.pets) {
    if (!pet.isAlive) continue;
    pet.age += 1;
    const petDef = PET_CATALOG.find((c) => c.species === pet.species);
    if (petDef) {
      next.money = Math.round(next.money - petDef.upkeep);
    }
    if (pet.age >= pet.maxAge && rng() < 0.35 + (pet.age - pet.maxAge) * 0.25) {
      pet.isAlive = false;
      next.stats.happiness = clampStat(next.stats.happiness - 14);
      next.logs = appendLog(
        next.logs,
        age,
        `Ваш питомец ${pet.name} (${pet.speciesName.toLowerCase()}) прожил счастливую жизнь и умер в возрасте ${getAgeWord(pet.age)}.`,
        'negative',
      );
    } else if (pet.happiness >= 50) {
      next.stats.happiness = clampStat(next.stats.happiness + 1);
    }
  }

  // 5c. Social media passive growth & fame decay
  if (next.social.active && next.prisonYearsLeft === 0) {
    const organic = Math.round(next.social.followers * (0.04 + rng() * 0.08));
    next.social.followers += organic;
    if (next.social.followers >= 10000) {
      const adRevenue = Math.round((next.social.followers / 1000) * 18);
      next.money += adRevenue;
      next.totalEarned += adRevenue;
    }
  } else if (next.social.fame > 0) {
    next.social.fame = clampStat(next.social.fame - 5);
  }

  // 6. Mortality check
  if (next.stats.health <= 0) {
    return killCharacter(next, 'Истощение организма');
  }
  if (age >= 112) {
    return killCharacter(next, 'Глубокая старость');
  }
  if (age >= 72) {
    const healthFactor = (100 - next.stats.health) / 100;
    const baseMortality = Math.max(0.01, (age - 70) * 0.008 + healthFactor * 0.08);
    if (rng() < baseMortality) {
      return killCharacter(next, 'Естественные причины');
    }
  }

  // 7. Random life event dilemma (if not in prison)
  if (next.prisonYearsLeft === 0 && rng() < 0.72) {
    const eligible = LIFE_EVENTS.filter(
      (ev) =>
        age >= ev.minAge &&
        age <= ev.maxAge &&
        (!ev.condition || ev.condition(next)) &&
        !next.seenEventIds.includes(ev.id),
    );
    const pool =
      eligible.length > 0
        ? eligible
        : LIFE_EVENTS.filter(
            (ev) => age >= ev.minAge && age <= ev.maxAge && (!ev.condition || ev.condition(next)),
          );
    if (pool.length > 0) {
      const picked = pickRandom(pool, rng);
      next.pendingEvent = {
        id: picked.id,
        title: picked.title,
        description: picked.description,
        category: picked.category,
        choices: picked.choices.map((c) => ({ id: c.id, label: c.label })),
      };
      if (!next.seenEventIds.includes(picked.id)) {
        next.seenEventIds = [...next.seenEventIds, picked.id];
      }
      return next;
    }
  }

  // 8. Quiet year flavor log if nothing notable logged this year
  const loggedThisYear = next.logs.some((l) => l.age === age);
  if (!loggedThisYear) {
    const candidates = QUIET_YEAR_FLAVORS.filter((f) => age >= f.minAge && age <= f.maxAge);
    const lastText = next.logs[0]?.text;
    const filtered = candidates.filter((c) => c.text !== lastText);
    const pool = filtered.length > 0 ? filtered : candidates;
    const flavor =
      pool.length > 0
        ? pickRandom(pool, rng).text
        : 'Прошёл ещё один спокойный год вашей жизни.';
    next.logs = appendLog(next.logs, age, flavor, 'neutral');
  }

  return next;
}

export function resolveEventChoice(
  state: LifeState,
  choiceId: string,
  rng: RngFn = Math.random,
): LifeState {
  if (!state.pendingEvent || !state.isAlive) return state;

  const eventDef = LIFE_EVENTS.find((e) => e.id === state.pendingEvent?.id);
  const choice = eventDef?.choices.find((c) => c.id === choiceId);
  if (!eventDef || !choice) {
    return { ...state, pendingEvent: null };
  }

  const outcome = choice.resolve(state, rng);
  let next: LifeState = {
    ...state,
    pendingEvent: null,
    stats: { ...state.stats },
    conditions: [...state.conditions],
    logs: appendLog(state.logs, state.age, outcome.logText, outcome.tone),
  };

  if (outcome.statsDelta) {
    next.stats.health = clampStat(next.stats.health + (outcome.statsDelta.health ?? 0));
    next.stats.happiness = clampStat(next.stats.happiness + (outcome.statsDelta.happiness ?? 0));
    next.stats.smarts = clampStat(next.stats.smarts + (outcome.statsDelta.smarts ?? 0));
    next.stats.looks = clampStat(next.stats.looks + (outcome.statsDelta.looks ?? 0));
  }
  if (outcome.moneyDelta) {
    next.money = Math.round(next.money + outcome.moneyDelta);
    if (outcome.moneyDelta > 0) next.totalEarned += outcome.moneyDelta;
  }
  if (outcome.karmaDelta) {
    next.karma = clampStat(next.karma + outcome.karmaDelta);
  }
  if (outcome.schoolPerfDelta) {
    next.schoolPerformance = clampStat(next.schoolPerformance + outcome.schoolPerfDelta);
  }
  if (outcome.jobPerfDelta && next.job) {
    next.job = {
      ...next.job,
      performance: clampStat(next.job.performance + outcome.jobPerfDelta),
    };
  }
  if (outcome.diseaseAdd && !next.conditions.includes(outcome.diseaseAdd)) {
    next.conditions.push(outcome.diseaseAdd);
  }
  if (outcome.prisonYears && outcome.prisonYears > 0) {
    next.prisonYearsLeft += outcome.prisonYears;
    next.criminalRecord += 1;
    next.job = null;
  }
  if (outcome.fatalChance && rng() < outcome.fatalChance) {
    return killCharacter(next, 'Несчастный случай');
  }
  if (next.stats.health <= 0) {
    return killCharacter(next, 'Критическое ухудшение здоровья');
  }

  return next;
}

export interface ActionFeedback {
  state: LifeState;
  message: string;
  tone: LogTone;
}

export function performActivity(
  state: LifeState,
  activityId: ActivityId,
  rng: RngFn = Math.random,
): ActionFeedback {
  if (!state.isAlive) {
    return { state, message: 'Жизнь уже завершена.', tone: 'warning' };
  }
  if (state.prisonYearsLeft > 0) {
    return { state, message: 'В заключении эти занятия недоступны.', tone: 'warning' };
  }

  const used = state.yearlyActions[activityId] ?? 0;
  let next: LifeState = {
    ...state,
    stats: { ...state.stats },
    yearlyActions: { ...state.yearlyActions },
    conditions: [...state.conditions],
    relationships: [...state.relationships],
    logs: [...state.logs],
  };

  switch (activityId) {
    case 'gym': {
      if (state.age < 12) return { state, message: 'Тренажёрный зал доступен с 12 лет.', tone: 'warning' };
      if (used >= 2) return { state, message: 'Вы уже достаточно тренировались в этом году.', tone: 'warning' };
      const cost = state.age < 18 ? 0 : 400;
      if (next.money < cost) return { state, message: `Нужно ${formatMoney(cost)} на абонемент.`, tone: 'warning' };
      next.money -= cost;
      next.yearlyActions[activityId] = used + 1;
      next.stats.health = clampStat(next.stats.health + 6);
      next.stats.looks = clampStat(next.stats.looks + 4);
      next.stats.happiness = clampStat(next.stats.happiness + 4);
      const msg = 'Вы активно позанимались в спортзале: самочувствие и тонус заметно выросли.';
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'library': {
      if (state.age < 6) return { state, message: 'Библиотека доступна с 6 лет.', tone: 'warning' };
      if (used >= 2) return { state, message: 'Вы уже прочитали множество книг в этом году.', tone: 'warning' };
      next.yearlyActions[activityId] = used + 1;
      next.stats.smarts = clampStat(next.stats.smarts + 6);
      next.schoolPerformance = clampStat(next.schoolPerformance + 6);
      const msg = 'Несколько часов за книгами в библиотеке расширили ваш кругозор.';
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'meditate': {
      if (state.age < 8) return { state, message: 'Медитация доступна с 8 лет.', tone: 'warning' };
      if (used >= 2) return { state, message: 'На сегодня и этот год практики достаточно.', tone: 'warning' };
      next.yearlyActions[activityId] = used + 1;
      next.stats.happiness = clampStat(next.stats.happiness + 6);
      next.stats.health = clampStat(next.stats.health + 2);
      next.karma = clampStat(next.karma + 4);
      const msg = 'Спокойная медитация сняла стресс и вернула внутреннее равновесие.';
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'doctor': {
      if (used >= 2) return { state, message: 'Вы уже проходили обследование в этом году.', tone: 'warning' };
      const cost = state.age < 18 ? 0 : 800;
      if (next.money < cost) return { state, message: `Нужно ${formatMoney(cost)} на приём специалиста.`, tone: 'warning' };
      next.money -= cost;
      next.yearlyActions[activityId] = used + 1;
      if (next.conditions.length > 0) {
        const cured = next.conditions.shift();
        next.stats.health = clampStat(next.stats.health + 12);
        const msg = `Врач назначил эффективный курс и полностью вылечил диагноз «${cured}»!`;
        next.logs = appendLog(next.logs, next.age, msg, 'milestone');
        return { state: next, message: msg, tone: 'milestone' };
      }
      next.stats.health = clampStat(next.stats.health + 7);
      const msg = 'Профилактический осмотр у врача подтвердил крепкое здоровье.';
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'stylist': {
      if (state.age < 14) return { state, message: 'Стилист доступен с 14 лет.', tone: 'warning' };
      if (used >= 1) return { state, message: 'Вы уже обновляли образ в этом году.', tone: 'warning' };
      const cost = 1200;
      if (next.money < cost) return { state, message: `Нужно ${formatMoney(cost)}.`, tone: 'warning' };
      next.money -= cost;
      next.yearlyActions[activityId] = used + 1;
      next.stats.looks = clampStat(next.stats.looks + 8);
      next.stats.happiness = clampStat(next.stats.happiness + 5);
      const msg = 'Обновлённый гардероб и стрижка подчеркнули вашу харизму.';
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'vacation': {
      if (state.age < 18) return { state, message: 'Самостоятельные путешествия доступны с 18 лет.', tone: 'warning' };
      if (used >= 1) return { state, message: 'Вы уже съездили в отпуск в этом году.', tone: 'warning' };
      const cost = 3500;
      if (next.money < cost) return { state, message: `На отпуск нужно ${formatMoney(cost)}.`, tone: 'warning' };
      next.money -= cost;
      next.yearlyActions[activityId] = used + 1;
      next.stats.happiness = clampStat(next.stats.happiness + 18);
      next.stats.health = clampStat(next.stats.health + 5);
      const msg = 'Незабываемый отпуск на побережье полностью перезагрузил вас.';
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'lottery': {
      if (state.age < 18) return { state, message: 'Лотерея доступна с 18 лет.', tone: 'warning' };
      if (used >= 3) return { state, message: 'Хватит испытывать удачу в этом году.', tone: 'warning' };
      const ticketCost = 50;
      if (next.money < ticketCost) return { state, message: 'Не хватает $50 на лотерейный билет.', tone: 'warning' };
      next.money -= ticketCost;
      next.yearlyActions[activityId] = used + 1;
      const roll = rng();
      if (roll > 0.985) {
        const jackpot = 250000;
        next.money += jackpot;
        next.totalEarned += jackpot;
        next.stats.happiness = clampStat(next.stats.happiness + 30);
        const msg = `ДЖЕКПОТ! Ваш билет выиграл ${formatMoney(jackpot)}!`;
        next.logs = appendLog(next.logs, next.age, msg, 'milestone');
        return { state: next, message: msg, tone: 'milestone' };
      }
      if (roll > 0.85) {
        const prize = 500;
        next.money += prize;
        next.totalEarned += prize;
        next.stats.happiness = clampStat(next.stats.happiness + 6);
        const msg = `Удача улыбнулась вам: выигрыш в лотерею составил ${formatMoney(prize)}!`;
        next.logs = appendLog(next.logs, next.age, msg, 'positive');
        return { state: next, message: msg, tone: 'positive' };
      }
      const msg = 'Лотерейный билет оказался пустым. Повезёт в другой раз.';
      next.logs = appendLog(next.logs, next.age, msg, 'neutral');
      return { state: next, message: msg, tone: 'neutral' };
    }
    case 'new_friend': {
      if (state.age < 6) return { state, message: 'Самостоятельные знакомства доступны с 6 лет.', tone: 'warning' };
      if (used >= 1) return { state, message: 'Вы уже завели нового друга в этом году.', tone: 'warning' };
      next.yearlyActions[activityId] = used + 1;
      const country = COUNTRIES.find((c) => c.id === next.countryId) ?? COUNTRIES[0];
      const friendGender: Gender = rng() < 0.5 ? 'male' : 'female';
      const pool = NAME_POOLS[country.namePool];
      const last = friendGender === 'male' ? pickRandom(pool.lastMale, rng) : pickRandom(pool.lastFemale, rng);
      const friend = makePerson(
        country.namePool,
        friendGender,
        'friend',
        Math.max(5, Math.round(next.age - 2 + rng() * 5)),
        last,
        rng,
        55 + rng() * 25,
        next.age >= 22 ? pickRandom(PARENT_OCCUPATIONS, rng) : 'Учащийся',
      );
      next.relationships.push(friend);
      next.stats.happiness = clampStat(next.stats.happiness + 7);
      const msg = `Вы познакомились и подружились с ${friend.name}.`;
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'crime_pickpocket':
    case 'crime_heist': {
      if (state.age < 15) return { state, message: 'Рискованные авантюры недоступны до 15 лет.', tone: 'warning' };
      if (used >= 1) return { state, message: 'Слишком опасно проворачивать это дважды за год.', tone: 'warning' };
      next.yearlyActions[activityId] = used + 1;
      const isHeist = activityId === 'crime_heist';
      const successRate = isHeist ? 0.35 : 0.62;
      if (rng() < successRate) {
        const loot = isHeist ? Math.round(15000 + rng() * 25000) : Math.round(450 + rng() * 900);
        next.money += loot;
        next.totalEarned += loot;
        next.karma = clampStat(next.karma - (isHeist ? 22 : 10));
        next.stats.happiness = clampStat(next.stats.happiness + 5);
        const msg = isHeist
          ? `Дерзкая афера удалась! Вы сорвали куш ${formatMoney(loot)}.`
          : `Вам удалось незаметно вытащить ${formatMoney(loot)}.`;
        next.logs = appendLog(next.logs, next.age, msg, 'warning');
        return { state: next, message: msg, tone: 'warning' };
      }
      const sentence = isHeist ? Math.round(3 + rng() * 3) : 1;
      next.prisonYearsLeft = sentence;
      next.criminalRecord += 1;
      next.job = null;
      next.karma = clampStat(next.karma - 25);
      next.stats.happiness = clampStat(next.stats.happiness - 22);
      const msg = `Вас поймала полиция! Суд приговорил вас к ${getAgeWord(sentence)} заключения.`;
      next.logs = appendLog(next.logs, next.age, msg, 'negative');
      return { state: next, message: msg, tone: 'negative' };
    }
  }
}

export function studyHarder(state: LifeState): ActionFeedback {
  if (
    !['elementary', 'middle', 'high', 'university'].includes(state.educationStage) ||
    state.prisonYearsLeft > 0
  ) {
    return { state, message: 'Сейчас вы не проходите обучение.', tone: 'warning' };
  }
  if ((state.yearlyActions.study ?? 0) >= 2) {
    return { state, message: 'Вы уже усиленно занимались в этом году.', tone: 'warning' };
  }
  const next: LifeState = {
    ...state,
    stats: { ...state.stats, smarts: clampStat(state.stats.smarts + 5) },
    schoolPerformance: clampStat(state.schoolPerformance + 12),
    yearlyActions: { ...state.yearlyActions, study: (state.yearlyActions.study ?? 0) + 1 },
    logs: appendLog(
      state.logs,
      state.age,
      'Вы усердно готовились к занятиям и заметно улучшили успеваемость.',
      'positive',
    ),
  };
  return { state: next, message: 'Успеваемость и интеллект выросли!', tone: 'positive' };
}

export function enrollUniversity(
  state: LifeState,
  majorId: string,
  payment: 'scholarship' | 'cash' | 'loan',
): ActionFeedback {
  if (state.age < 17 || state.prisonYearsLeft > 0) {
    return { state, message: 'Поступление сейчас недоступно.', tone: 'warning' };
  }
  if (state.educationStage === 'university') {
    return { state, message: 'Вы уже учитесь в университете.', tone: 'warning' };
  }
  if (state.completedDegrees.includes(majorId)) {
    return { state, message: 'У вас уже есть диплом по этой специальности.', tone: 'warning' };
  }
  const major = UNIVERSITY_MAJORS.find((m) => m.id === majorId);
  if (!major) return { state, message: 'Специальность не найдена.', tone: 'warning' };

  if (state.stats.smarts < major.minSmarts) {
    return {
      state,
      message: `Для факультета «${major.name}» требуется интеллект не ниже ${major.minSmarts} (у вас ${state.stats.smarts}).`,
      tone: 'warning',
    };
  }

  const totalTuition = major.tuitionPerYear * 4;
  let money = state.money;
  let debt = state.debt;

  if (payment === 'scholarship') {
    if (state.stats.smarts < 75 || state.schoolPerformance < 75) {
      return {
        state,
        message: 'Для гранта нужны интеллект и успеваемость от 75 и выше.',
        tone: 'warning',
      };
    }
  } else if (payment === 'cash') {
    if (money < totalTuition) {
      return {
        state,
        message: `Полная оплата стоит ${formatMoney(totalTuition)}.`,
        tone: 'warning',
      };
    }
    money -= totalTuition;
  } else {
    debt += totalTuition;
  }

  const payLabel =
    payment === 'scholarship' ? 'на бюджетный грант' : payment === 'cash' ? 'с полной оплатой' : 'в образовательный кредит';
  const msg = `Вы поступили в университет на факультет «${major.name}» (${payLabel})!`;

  return {
    state: {
      ...state,
      money,
      debt,
      educationStage: 'university',
      universityMajor: major.id,
      universityYearsLeft: 4,
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 8) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export function applyForJob(state: LifeState, jobId: string, rng: RngFn = Math.random): ActionFeedback {
  if (!state.isAlive || state.prisonYearsLeft > 0) {
    return { state, message: 'Трудоустройство сейчас невозможно.', tone: 'warning' };
  }
  const def = JOB_CATALOG.find((j) => j.id === jobId);
  if (!def) return { state, message: 'Вакансия не найдена.', tone: 'warning' };

  if (state.age < def.minAge) {
    return { state, message: `Эта должность доступна с ${def.minAge} лет.`, tone: 'warning' };
  }
  if (def.requiredDegree && !state.completedDegrees.includes(def.requiredDegree)) {
    const maj = UNIVERSITY_MAJORS.find((m) => m.id === def.requiredDegree);
    return {
      state,
      message: `Требуется диплом по специальности «${maj?.name ?? def.requiredDegree}».`,
      tone: 'warning',
    };
  }
  if (state.stats.smarts < def.minSmarts) {
    return {
      state,
      message: `Требуется интеллект не ниже ${def.minSmarts}.`,
      tone: 'warning',
    };
  }
  if (state.criminalRecord > 0 && def.category === 'career' && rng() < 0.55) {
    const msg = `Работодатель отказал из-за судимости в вашем прошлом.`;
    return {
      state: { ...state, logs: appendLog(state.logs, state.age, msg, 'negative') },
      message: msg,
      tone: 'negative',
    };
  }

  const salary = Math.round(def.baseSalary * (0.94 + rng() * 0.14));
  const msg = `Поздравляем! Вас приняли на должность «${def.title}» с доходом ${formatMoney(salary)}/год.`;

  const nextPeakSalary = Math.max(state.peakSalary, salary);
  const nextPeakTitle = salary >= state.peakSalary ? def.title : state.peakCareerTitle;

  return {
    state: {
      ...state,
      isRetired: false,
      job: {
        definitionId: def.id,
        title: def.title,
        category: def.category,
        salary,
        level: 0,
        yearsWorked: 0,
        performance: 65,
      },
      peakSalary: nextPeakSalary,
      peakCareerTitle: nextPeakTitle,
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 8) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export function workHarder(state: LifeState): ActionFeedback {
  if (!state.job) return { state, message: 'У вас сейчас нет работы.', tone: 'warning' };
  if ((state.yearlyActions.work ?? 0) >= 2) {
    return { state, message: 'Вы уже выложились на работе в этом году.', tone: 'warning' };
  }
  const nextJob = {
    ...state.job,
    performance: clampStat(state.job.performance + 15),
  };
  const msg = 'Вы блестяще справились с задачами — руководство отметило вашу продуктивность.';
  return {
    state: {
      ...state,
      job: nextJob,
      yearlyActions: { ...state.yearlyActions, work: (state.yearlyActions.work ?? 0) + 1 },
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness - 2) },
      logs: appendLog(state.logs, state.age, msg, 'positive'),
    },
    message: msg,
    tone: 'positive',
  };
}

export function askForRaise(state: LifeState, rng: RngFn = Math.random): ActionFeedback {
  if (!state.job) return { state, message: 'У вас сейчас нет работы.', tone: 'warning' };
  if ((state.yearlyActions.raise ?? 0) >= 1) {
    return { state, message: 'Вы уже обсуждали зарплату в этом году.', tone: 'warning' };
  }

  const perfBoost = state.job.performance / 100;
  const approved = rng() < 0.25 + perfBoost * 0.55;
  const yearlyActions = { ...state.yearlyActions, raise: 1 };

  if (approved) {
    const newSalary = Math.round(state.job.salary * 1.14);
    const msg = `Руководитель согласился! Ваша зарплата выросла до ${formatMoney(newSalary)}/год.`;
    return {
      state: {
        ...state,
        yearlyActions,
        job: { ...state.job, salary: newSalary },
        peakSalary: Math.max(state.peakSalary, newSalary),
        peakCareerTitle: newSalary >= state.peakSalary ? state.job.title : state.peakCareerTitle,
        stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 8) },
        logs: appendLog(state.logs, state.age, msg, 'positive'),
      },
      message: msg,
      tone: 'positive',
    };
  }

  const msg = 'В этот раз в повышении зарплаты отказали. Попробуйте повысить эффективность работы.';
  return {
    state: {
      ...state,
      yearlyActions,
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness - 4) },
      logs: appendLog(state.logs, state.age, msg, 'warning'),
    },
    message: msg,
    tone: 'warning',
  };
}

export function quitJob(state: LifeState): ActionFeedback {
  if (!state.job) return { state, message: 'Вы нигде не работаете.', tone: 'warning' };
  const title = state.job.title;
  const msg = `Вы уволились с должности «${title}».`;
  return {
    state: {
      ...state,
      job: null,
      logs: appendLog(state.logs, state.age, msg, 'neutral'),
    },
    message: msg,
    tone: 'neutral',
  };
}

export function retireFromJob(state: LifeState): ActionFeedback {
  if (!state.job) return { state, message: 'Сначала нужно иметь действующую работу.', tone: 'warning' };
  if (state.age < 58) return { state, message: 'Выйти на пенсию можно с 58 лет.', tone: 'warning' };
  const pension = Math.max(12000, Math.round(state.job.salary * 0.52));
  const msg = `Вы торжественно вышли на пенсию! Ежегодная пенсия составит ${formatMoney(pension)}.`;
  return {
    state: {
      ...state,
      job: null,
      isRetired: true,
      pension,
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 14) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export function findRomanticPartner(state: LifeState, rng: RngFn = Math.random): ActionFeedback {
  if (!state.isAlive || state.prisonYearsLeft > 0) {
    return { state, message: 'Сейчас это невозможно.', tone: 'warning' };
  }
  if (state.age < 16) return { state, message: 'Романтические знакомства доступны с 16 лет.', tone: 'warning' };
  const existingPartner = state.relationships.find(
    (r) => (r.role === 'partner' || r.role === 'spouse') && r.isAlive,
  );
  if (existingPartner) {
    return { state, message: `Вы уже в отношениях с ${existingPartner.name}.`, tone: 'warning' };
  }

  const country = COUNTRIES.find((c) => c.id === state.countryId) ?? COUNTRIES[0];
  const partnerGender: Gender = state.gender === 'male' ? 'female' : 'male';
  const pool = NAME_POOLS[country.namePool];
  const last = partnerGender === 'male' ? pickRandom(pool.lastMale, rng) : pickRandom(pool.lastFemale, rng);
  const partnerAge = Math.max(16, Math.round(state.age - 3 + rng() * 6));
  const partner = makePerson(
    country.namePool,
    partnerGender,
    'partner',
    partnerAge,
    last,
    rng,
    60 + rng() * 30,
    partnerAge >= 21 ? pickRandom(PARENT_OCCUPATIONS, rng) : 'Студент',
  );

  const msg = `Вы сходили на отличное свидание! Вашей парой стал(а) ${partner.name}.`;
  return {
    state: {
      ...state,
      relationships: [...state.relationships, partner],
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 10) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export type RelationshipActionType =
  | 'talk'
  | 'compliment'
  | 'spend_time'
  | 'gift'
  | 'ask_money'
  | 'propose'
  | 'have_child'
  | 'break_up';

export function interactRelationship(
  state: LifeState,
  personId: string,
  action: RelationshipActionType,
  rng: RngFn = Math.random,
): ActionFeedback {
  const idx = state.relationships.findIndex((r) => r.id === personId);
  if (idx === -1) return { state, message: 'Человек не найден.', tone: 'warning' };
  const person = { ...state.relationships[idx] };
  if (!person.isAlive) return { state, message: 'Этот человек уже ушёл из жизни.', tone: 'warning' };

  const rels = [...state.relationships];
  let next: LifeState = {
    ...state,
    stats: { ...state.stats },
    relationships: rels,
    logs: [...state.logs],
  };

  switch (action) {
    case 'talk': {
      person.relationship = clampStat(person.relationship + 5);
      rels[idx] = person;
      const msg = `Вы душевно пообщались с ${person.name}.`;
      next.stats.happiness = clampStat(next.stats.happiness + 2);
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'compliment': {
      person.relationship = clampStat(person.relationship + 7);
      rels[idx] = person;
      const msg = `Вы сделали искренний комплимент ${person.name}.`;
      next.stats.happiness = clampStat(next.stats.happiness + 3);
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'spend_time': {
      person.relationship = clampStat(person.relationship + 10);
      rels[idx] = person;
      next.stats.happiness = clampStat(next.stats.happiness + 5);
      const msg = `Вы прекрасно провели время вместе с ${person.name}.`;
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'gift': {
      const cost = 350;
      if (next.money < cost) return { state, message: `Нужно ${formatMoney(cost)} на подарок.`, tone: 'warning' };
      next.money -= cost;
      person.relationship = clampStat(person.relationship + 15);
      rels[idx] = person;
      next.stats.happiness = clampStat(next.stats.happiness + 5);
      const msg = `Вы вручили приятный подарок для ${person.name}!`;
      next.logs = appendLog(next.logs, next.age, msg, 'positive');
      return { state: next, message: msg, tone: 'positive' };
    }
    case 'ask_money': {
      if (person.relationship >= 55 && person.generosity > 35 && rng() < 0.72) {
        const giftAmt = next.age < 18 ? 150 : 1200;
        next.money += giftAmt;
        person.relationship = clampStat(person.relationship - 5);
        rels[idx] = person;
        const msg = `${person.name} поддержал(а) вас и перевёл(а) ${formatMoney(giftAmt)}.`;
        next.logs = appendLog(next.logs, next.age, msg, 'positive');
        return { state: next, message: msg, tone: 'positive' };
      }
      person.relationship = clampStat(person.relationship - 8);
      rels[idx] = person;
      const msg = `${person.name} вежливо отказался(лась) одолжить деньги.`;
      next.logs = appendLog(next.logs, next.age, msg, 'warning');
      return { state: next, message: msg, tone: 'warning' };
    }
    case 'propose': {
      if (person.role !== 'partner') return { state, message: 'Предложение можно сделать партнёру.', tone: 'warning' };
      if (next.age < 18) return { state, message: 'Брак доступен с 18 лет.', tone: 'warning' };
      if (person.relationship < 65) {
        return { state, message: 'Уровень отношений слишком низкий (нужно 65+).', tone: 'warning' };
      }
      person.role = 'spouse';
      person.relationship = clampStat(person.relationship + 15);
      rels[idx] = person;
      next.marriagesCount += 1;
      next.stats.happiness = clampStat(next.stats.happiness + 20);
      const msg = `Вы сыграли свадьбу с ${person.name}! Совет да любовь!`;
      next.logs = appendLog(next.logs, next.age, msg, 'milestone');
      return { state: next, message: msg, tone: 'milestone' };
    }
    case 'have_child': {
      if (person.role !== 'spouse' && person.role !== 'partner') {
        return { state, message: 'Завести ребёнка можно с партнёром или супругом.', tone: 'warning' };
      }
      if (next.age < 18 || next.age > 52) {
        return { state, message: 'Завести ребёнка в игре можно с 18 до 52 лет.', tone: 'warning' };
      }
      if ((next.yearlyActions.child ?? 0) >= 1) {
        return { state, message: 'В этом году у вас уже было пополнение.', tone: 'warning' };
      }
      const country = COUNTRIES.find((c) => c.id === next.countryId) ?? COUNTRIES[0];
      const childGender: Gender = rng() < 0.5 ? 'male' : 'female';
      const child = makePerson(
        country.namePool,
        childGender,
        'child',
        0,
        next.lastName,
        rng,
        95,
        'Младенец',
      );
      rels.push(child);
      next.childrenCount += 1;
      next.yearlyActions = { ...next.yearlyActions, child: 1 };
      next.stats.happiness = clampStat(next.stats.happiness + 18);
      const msg = `У вас родился ребёнок: ${child.name}!`;
      next.logs = appendLog(next.logs, next.age, msg, 'milestone');
      return { state: next, message: msg, tone: 'milestone' };
    }
    case 'break_up': {
      if (person.role !== 'partner' && person.role !== 'spouse') {
        return { state, message: 'Нельзя разорвать родственную связь таким образом.', tone: 'warning' };
      }
      const wasSpouse = person.role === 'spouse';
      if (wasSpouse && next.money > 0) {
        next.money = Math.round(next.money * 0.7);
      }
      rels.splice(idx, 1);
      next.stats.happiness = clampStat(next.stats.happiness - 14);
      const msg = wasSpouse
        ? `Вы оформили развод с ${person.name}.`
        : `Вы расстались с ${person.name}.`;
      next.logs = appendLog(next.logs, next.age, msg, 'negative');
      return { state: next, message: msg, tone: 'negative' };
    }
  }
}

export function buyAsset(state: LifeState, catalogId: string): ActionFeedback {
  if (!state.isAlive || state.age < 18 || state.prisonYearsLeft > 0) {
    return { state, message: 'Покупка крупного имущества доступна свободным гражданам с 18 лет.', tone: 'warning' };
  }
  const item = ASSET_CATALOG.find((a) => a.id === catalogId);
  if (!item) return { state, message: 'Предмет не найден.', tone: 'warning' };
  if (state.money < item.price) {
    return { state, message: `Недостаточно средств (нужно ${formatMoney(item.price)}).`, tone: 'warning' };
  }
  const owned = {
    uid: nextId('asset'),
    catalogId: item.id,
    name: item.name,
    category: item.category,
    purchasePrice: item.price,
    currentValue: item.price,
    upkeep: item.upkeep,
    ageOwned: 0,
  };
  const msg = `Вы приобрели «${item.name}» за ${formatMoney(item.price)}!`;
  return {
    state: {
      ...state,
      money: state.money - item.price,
      assets: [...state.assets, owned],
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + item.happinessBonus) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export function sellAsset(state: LifeState, uid: string): ActionFeedback {
  const idx = state.assets.findIndex((a) => a.uid === uid);
  if (idx === -1) return { state, message: 'Актив не найден.', tone: 'warning' };
  const asset = state.assets[idx];
  const nextAssets = [...state.assets];
  nextAssets.splice(idx, 1);
  const msg = `Вы продали «${asset.name}» за ${formatMoney(asset.currentValue)}.`;
  return {
    state: {
      ...state,
      money: state.money + asset.currentValue,
      assets: nextAssets,
      logs: appendLog(state.logs, state.age, msg, 'positive'),
    },
    message: msg,
    tone: 'positive',
  };
}

export function investMoney(state: LifeState, productId: string, amount: number): ActionFeedback {
  if (!state.isAlive || state.age < 18 || state.prisonYearsLeft > 0) {
    return { state, message: 'Инвестиции доступны с 18 лет на свободе.', tone: 'warning' };
  }
  const prod = INVESTMENT_PRODUCTS.find((p) => p.id === productId);
  if (!prod) return { state, message: 'Инструмент не найден.', tone: 'warning' };
  if (amount <= 0 || state.money < amount) {
    return { state, message: 'Недостаточно средств для инвестиции.', tone: 'warning' };
  }

  const nextInvestments = [...state.investments];
  const existingIdx = nextInvestments.findIndex((i) => i.productId === productId);
  if (existingIdx >= 0) {
    const cur = nextInvestments[existingIdx];
    nextInvestments[existingIdx] = {
      ...cur,
      investedAmount: cur.investedAmount + amount,
      currentValue: cur.currentValue + amount,
    };
  } else {
    nextInvestments.push({
      productId: prod.id,
      name: prod.name,
      ticker: prod.ticker,
      investedAmount: amount,
      currentValue: amount,
    });
  }

  const msg = `Вы инвестировали ${formatMoney(amount)} в «${prod.name}».`;
  return {
    state: {
      ...state,
      money: state.money - amount,
      investments: nextInvestments,
      logs: appendLog(state.logs, state.age, msg, 'positive'),
    },
    message: msg,
    tone: 'positive',
  };
}

export function withdrawInvestment(state: LifeState, productId: string): ActionFeedback {
  const idx = state.investments.findIndex((i) => i.productId === productId);
  if (idx === -1) return { state, message: 'Позиция не найдена.', tone: 'warning' };
  const inv = state.investments[idx];
  const nextInvestments = [...state.investments];
  nextInvestments.splice(idx, 1);
  const profit = inv.currentValue - inv.investedAmount;
  const msg = `Вы закрыли позицию «${inv.name}» на сумму ${formatMoney(inv.currentValue)} (${profit >= 0 ? '+' : ''}${formatMoney(profit)}).`;
  return {
    state: {
      ...state,
      money: state.money + inv.currentValue,
      investments: nextInvestments,
      logs: appendLog(state.logs, state.age, msg, profit >= 0 ? 'positive' : 'warning'),
    },
    message: msg,
    tone: profit >= 0 ? 'positive' : 'warning',
  };
}

export function computeTombstone(state: LifeState): TombstoneRecord {
  const netWorth = getNetWorth(state);
  let ribbon = 'Гармоничная жизнь';
  let ribbonDescription = 'Вы прошли свой путь достойно, сохраняя баланс между делами и близкими.';

  if (netWorth >= 1000000) {
    ribbon = 'Миллионер';
    ribbonDescription = 'Ваше состояние перевалило за миллион долларов.';
  } else if (state.criminalRecord >= 2) {
    ribbon = 'Бунтарь';
    ribbonDescription = 'Вы часто шли против правил и не боялись риска.';
  } else if (state.age >= 90) {
    ribbon = 'Долгожитель';
    ribbonDescription = 'Вы перешагнули девяностолетний рубеж, сохранив вкус к жизни.';
  } else if (state.childrenCount >= 2 && state.marriagesCount >= 1) {
    ribbon = 'Семьянин';
    ribbonDescription = 'Главным богатством вашей жизни стали любовь и большая семья.';
  } else if (state.stats.smarts >= 90 && state.completedDegrees.length > 0) {
    ribbon = 'Гений';
    ribbonDescription = 'Ваш острый ум и знания открыли любые двери.';
  } else if (state.peakSalary >= 85000) {
    ribbon = 'Карьерист';
    ribbonDescription = 'Вы поднялись на самую вершину профессионального успеха.';
  } else if (state.stats.happiness >= 85) {
    ribbon = 'Счастливчик';
    ribbonDescription = 'Вы умели радоваться каждому прожитому году.';
  }

  const highlights: string[] = [];
  if (state.peakCareerTitle) {
    highlights.push(`Вершина карьеры: ${state.peakCareerTitle} (${formatMoney(state.peakSalary)}/год)`);
  }
  if (state.completedDegrees.length > 0) {
    const names = state.completedDegrees
      .map((id) => UNIVERSITY_MAJORS.find((m) => m.id === id)?.name ?? id)
      .join(', ');
    highlights.push(`Образование: ${names}`);
  }
  if (state.childrenCount > 0) {
    highlights.push(`Дети: ${state.childrenCount}`);
  }
  if (state.assets.length > 0) {
    highlights.push(`Приобретено активов: ${state.assets.length}`);
  }
  if (highlights.length === 0) {
    highlights.push(`Прожито лет: ${state.age}`);
  }

  return {
    id: state.id,
    fullName: `${state.firstName} ${state.lastName}`,
    gender: state.gender,
    countryName: state.countryName,
    city: state.city,
    age: state.age,
    causeOfDeath: state.causeOfDeath ?? 'Естественные причины',
    netWorth,
    peakCareer: state.peakCareerTitle ?? 'Без постоянной карьеры',
    ribbon,
    ribbonDescription,
    highlights,
    completedAt: new Date().toISOString(),
  };
}

export function adoptPet(
  state: LifeState,
  species: Pet['species'],
  customName?: string,
  rng: RngFn = Math.random,
): ActionFeedback {
  if (!state.isAlive || state.age < 10 || state.prisonYearsLeft > 0) {
    return { state, message: 'Взять питомца можно с 10 лет на свободе.', tone: 'warning' };
  }
  const livingPets = (state.pets ?? []).filter((p) => p.isAlive);
  if (livingPets.length >= 3) {
    return { state, message: 'У вас уже максимальное количество питомцев (3).', tone: 'warning' };
  }
  const def = PET_CATALOG.find((c) => c.species === species);
  if (!def) return { state, message: 'Питомец не найден.', tone: 'warning' };
  if (state.money < def.price) {
    return { state, message: `Нужно ${formatMoney(def.price)} для оформления.`, tone: 'warning' };
  }

  const pet: Pet = {
    id: nextId('pet'),
    name: customName?.trim() || pickRandom(def.defaultNames, rng),
    species: def.species,
    speciesName: def.speciesName,
    age: 1,
    maxAge: def.maxAge,
    happiness: 85,
    health: 92,
    isAlive: true,
  };
  const msg = `У вас появился новый питомец: ${pet.name} (${pet.speciesName.toLowerCase()})!`;
  return {
    state: {
      ...state,
      money: state.money - def.price,
      pets: [...(state.pets ?? []), pet],
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 10) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export function interactPet(
  state: LifeState,
  petId: string,
  action: 'play' | 'vet',
): ActionFeedback {
  const pets = [...(state.pets ?? [])];
  const idx = pets.findIndex((p) => p.id === petId);
  if (idx === -1) return { state, message: 'Питомец не найден.', tone: 'warning' };
  const pet = { ...pets[idx] };
  if (!pet.isAlive) return { state, message: 'Питомец уже ушёл из жизни.', tone: 'warning' };

  if (action === 'play') {
    if ((state.yearlyActions[`pet_${petId}`] ?? 0) >= 2) {
      return { state, message: `${pet.name} уже набегался и отдыхает.`, tone: 'warning' };
    }
    pet.happiness = clampStat(pet.happiness + 15);
    pets[idx] = pet;
    const msg = `Вы весело поиграли с ${pet.name}!`;
    return {
      state: {
        ...state,
        pets,
        yearlyActions: {
          ...state.yearlyActions,
          [`pet_${petId}`]: (state.yearlyActions[`pet_${petId}`] ?? 0) + 1,
        },
        stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 4) },
        logs: appendLog(state.logs, state.age, msg, 'positive'),
      },
      message: msg,
      tone: 'positive',
    };
  }

  const cost = 300;
  if (state.money < cost) {
    return { state, message: `Приём у ветеринара стоит ${formatMoney(cost)}.`, tone: 'warning' };
  }
  pet.health = clampStat(pet.health + 20);
  pets[idx] = pet;
  const msg = `Ветеринар осмотрел ${pet.name} — здоровье питомца на высоте!`;
  return {
    state: {
      ...state,
      money: state.money - cost,
      pets,
      logs: appendLog(state.logs, state.age, msg, 'positive'),
    },
    message: msg,
    tone: 'positive',
  };
}

export function startSocialBlog(state: LifeState): ActionFeedback {
  if (!state.isAlive || state.age < 13 || state.prisonYearsLeft > 0) {
    return { state, message: 'Блог можно завести с 13 лет на свободе.', tone: 'warning' };
  }
  if (state.social?.active) {
    return { state, message: 'У вас уже есть активный блог.', tone: 'warning' };
  }
  const msg = 'Вы зарегистрировали собственный канал и опубликовали приветственный пост!';
  return {
    state: {
      ...state,
      social: { active: true, followers: 120, fame: state.social?.fame ?? 0 },
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 5) },
      logs: appendLog(state.logs, state.age, msg, 'milestone'),
    },
    message: msg,
    tone: 'milestone',
  };
}

export function postToBlog(state: LifeState, rng: RngFn = Math.random): ActionFeedback {
  if (!state.social?.active || state.prisonYearsLeft > 0) {
    return { state, message: 'Сначала заведите канал.', tone: 'warning' };
  }
  if ((state.yearlyActions.blog_post ?? 0) >= 3) {
    return { state, message: 'Вы уже опубликовали максимум постов в этом году.', tone: 'warning' };
  }

  const looksFactor = state.stats.looks / 100;
  const smartsFactor = state.stats.smarts / 100;
  const viral = rng() > 0.82;
  const baseGain = Math.round(180 + (state.social.followers * 0.18 + 350) * (0.4 + looksFactor + smartsFactor));
  const gain = viral ? baseGain * 4 : baseGain;
  const nextFollowers = state.social.followers + gain;
  const fameGain = viral ? 12 : nextFollowers >= 25000 ? 4 : 1;
  const nextFame = clampStat(state.social.fame + fameGain);
  const payout = nextFollowers >= 5000 ? Math.round(gain * 0.12) : 0;

  const msg = viral
    ? `ВАШ РОЛИК ЗАЛЕТЕЛ В ТРЕНДЫ! +${gain.toLocaleString('ru-RU')} подписчиков${payout > 0 ? ` и ${formatMoney(payout)} с рекламы` : ''}!`
    : `Вы опубликовали новый выпуск: +${gain.toLocaleString('ru-RU')} подписчиков.`;

  return {
    state: {
      ...state,
      money: state.money + payout,
      totalEarned: state.totalEarned + payout,
      social: {
        active: true,
        followers: nextFollowers,
        fame: nextFame,
      },
      yearlyActions: {
        ...state.yearlyActions,
        blog_post: (state.yearlyActions.blog_post ?? 0) + 1,
      },
      stats: { ...state.stats, happiness: clampStat(state.stats.happiness + (viral ? 10 : 3)) },
      logs: appendLog(state.logs, state.age, msg, viral ? 'milestone' : 'positive'),
    },
    message: msg,
    tone: viral ? 'milestone' : 'positive',
  };
}

export function performPrisonAction(
  state: LifeState,
  action: PrisonActionId,
  rng: RngFn = Math.random,
): ActionFeedback {
  if (!state.isAlive || state.prisonYearsLeft <= 0) {
    return { state, message: 'Вы сейчас не находитесь в заключении.', tone: 'warning' };
  }
  const used = state.yearlyActions[action] ?? 0;

  switch (action) {
    case 'prison_workout': {
      if (used >= 1) return { state, message: 'Вы уже тренировались во дворе в этом году.', tone: 'warning' };
      const msg = 'Вы регулярно качались на турниках в тюремном дворе.';
      return {
        state: {
          ...state,
          yearlyActions: { ...state.yearlyActions, [action]: 1 },
          stats: { ...state.stats, health: clampStat(state.stats.health + 6), looks: clampStat(state.stats.looks + 2) },
          logs: appendLog(state.logs, state.age, msg, 'positive'),
        },
        message: msg,
        tone: 'positive',
      };
    }
    case 'prison_read': {
      if (used >= 1) return { state, message: 'Вы уже прочли все доступные новинки за год.', tone: 'warning' };
      const msg = 'Книги в тюремной библиотеке помогли не падать духом и развить кругозор.';
      return {
        state: {
          ...state,
          yearlyActions: { ...state.yearlyActions, [action]: 1 },
          stats: { ...state.stats, smarts: clampStat(state.stats.smarts + 6), happiness: clampStat(state.stats.happiness + 3) },
          logs: appendLog(state.logs, state.age, msg, 'positive'),
        },
        message: msg,
        tone: 'positive',
      };
    }
    case 'prison_appeal': {
      if (used >= 1) return { state, message: 'В этом году апелляцию уже рассматривали.', tone: 'warning' };
      const cost = 4500;
      if (state.money < cost) {
        return { state, message: `Адвокат просит ${formatMoney(cost)} за подачу апелляции.`, tone: 'warning' };
      }
      const success = rng() < 0.42;
      if (success) {
        const msg = 'Адвокат добился пересмотра дела! Вас освободили досрочно!';
        return {
          state: {
            ...state,
            money: state.money - cost,
            prisonYearsLeft: 0,
            stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 24) },
            logs: appendLog(state.logs, state.age, msg, 'milestone'),
          },
          message: msg,
          tone: 'milestone',
        };
      }
      const msg = 'Суд отклонил апелляцию. Придётся отбывать срок дальше.';
      return {
        state: {
          ...state,
          money: state.money - cost,
          yearlyActions: { ...state.yearlyActions, [action]: 1 },
          stats: { ...state.stats, happiness: clampStat(state.stats.happiness - 6) },
          logs: appendLog(state.logs, state.age, msg, 'warning'),
        },
        message: msg,
        tone: 'warning',
      };
    }
    case 'prison_escape': {
      if (used >= 1) return { state, message: 'Охрана уже начеку после вашей попытки.', tone: 'warning' };
      const success = rng() < 0.28 + state.stats.smarts / 400;
      if (success) {
        const msg = 'НЕВЕРОЯТНО! Вы совершили дерзкий побег и скрылись от погони!';
        return {
          state: {
            ...state,
            prisonYearsLeft: 0,
            stats: { ...state.stats, happiness: clampStat(state.stats.happiness + 22) },
            logs: appendLog(state.logs, state.age, msg, 'milestone'),
          },
          message: msg,
          tone: 'milestone',
        };
      }
      const msg = 'Побег провалился! Охрана перехватила вас и добавила +2 года к сроку.';
      return {
        state: {
          ...state,
          prisonYearsLeft: state.prisonYearsLeft + 2,
          yearlyActions: { ...state.yearlyActions, [action]: 1 },
          stats: { ...state.stats, health: clampStat(state.stats.health - 12), happiness: clampStat(state.stats.happiness - 14) },
          logs: appendLog(state.logs, state.age, msg, 'negative'),
        },
        message: msg,
        tone: 'negative',
      };
    }
  }
}

