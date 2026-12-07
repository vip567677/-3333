import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adoptPet,
  ageUpOneYear,
  applyForJob,
  askForRaise,
  buyAsset,
  computeTombstone,
  createNewLife,
  enrollUniversity,
  findRomanticPartner,
  getNetWorth,
  interactPet,
  interactRelationship,
  investMoney,
  performActivity,
  performPrisonAction,
  postToBlog,
  resolveEventChoice,
  sellAsset,
  startSocialBlog,
  studyHarder,
  withdrawInvestment,
} from './engine';

function makeSeededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

test('createNewLife initializes newborn with parents, valid stats, and age 0', () => {
  const rng = makeSeededRng(10);
  const life = createNewLife(
    { firstName: 'Иван', lastName: 'Петров', gender: 'male', countryId: 'ru' },
    rng,
  );
  assert.equal(life.firstName, 'Иван');
  assert.equal(life.lastName, 'Петров');
  assert.equal(life.age, 0);
  assert.equal(life.isAlive, true);
  assert.equal(life.countryName, 'Россия');
  assert.ok(life.relationships.some((r) => r.role === 'mother'));
  assert.ok(life.relationships.some((r) => r.role === 'father'));
  assert.ok(life.stats.health >= 0 && life.stats.health <= 100);
  assert.equal(life.logs.length, 1);
});

test('ageUpOneYear advances age, progresses school milestones, and resolves pending events', () => {
  const rng = makeSeededRng(123);
  let life = createNewLife({ countryId: 'ru' }, rng);

  for (let i = 0; i < 7; i++) {
    life = ageUpOneYear(life, rng);
    if (life.pendingEvent) {
      // Cannot age up while event is pending
      const blocked = ageUpOneYear(life, rng);
      assert.equal(blocked.age, life.age);
      life = resolveEventChoice(life, life.pendingEvent.choices[0].id, rng);
    }
  }

  assert.equal(life.age, 7);
  assert.equal(life.educationStage, 'elementary');
  assert.ok(life.logs.length > 1);
});

test('studyHarder and university enrollment work cleanly', () => {
  const rng = makeSeededRng(7);
  let life = createNewLife({ countryId: 'ru' }, rng);
  life.age = 18;
  life.educationStage = 'graduated_school';
  life.stats.smarts = 82;
  life.schoolPerformance = 80;
  life.money = 50000;

  const res = enrollUniversity(life, 'cs', 'scholarship');
  assert.equal(res.state.educationStage, 'university');
  assert.equal(res.state.universityMajor, 'cs');
  assert.equal(res.state.universityYearsLeft, 4);

  const studied = studyHarder(res.state);
  assert.ok(studied.state.stats.smarts > res.state.stats.smarts);

  // Simulate 4 years of university
  let cur = studied.state;
  for (let y = 0; y < 4; y++) {
    cur = ageUpOneYear(cur, () => 0.95); // high rng avoids random events
  }
  assert.equal(cur.educationStage, 'graduated_uni');
  assert.ok(cur.completedDegrees.includes('cs'));
});

test('career hiring, salary income, and raise request work end-to-end', () => {
  const rng = makeSeededRng(55);
  let life = createNewLife({ countryId: 'ru' }, rng);
  life.age = 22;
  life.educationStage = 'graduated_uni';
  life.completedDegrees = ['cs'];
  life.stats.smarts = 80;
  life.money = 1000;

  const hired = applyForJob(life, 'car_swe', rng);
  assert.ok(hired.state.job !== null);
  assert.equal(hired.state.job?.definitionId, 'car_swe');

  const aged = ageUpOneYear(hired.state, () => 0.95);
  assert.ok(aged.money > hired.state.money);

  const raised = askForRaise({ ...aged, job: { ...aged.job!, performance: 95 } }, () => 0.1);
  assert.ok(raised.state.job!.salary > aged.job!.salary);
});

test('relationships: find partner, propose, and have child', () => {
  const rng = makeSeededRng(99);
  let life = createNewLife({ countryId: 'ru', gender: 'male' }, rng);
  life.age = 25;

  const met = findRomanticPartner(life, rng);
  const partner = met.state.relationships.find((r) => r.role === 'partner');
  assert.ok(partner);

  // Boost relationship & propose
  partner!.relationship = 80;
  const married = interactRelationship(met.state, partner!.id, 'propose', rng);
  const spouse = married.state.relationships.find((r) => r.role === 'spouse');
  assert.ok(spouse);
  assert.equal(married.state.marriagesCount, 1);

  const withChild = interactRelationship(married.state, spouse!.id, 'have_child', rng);
  assert.equal(withChild.state.childrenCount, 1);
  assert.ok(withChild.state.relationships.some((r) => r.role === 'child'));
});

test('assets and investments update net worth accurately', () => {
  const rng = makeSeededRng(3);
  let life = createNewLife({ countryId: 'ru' }, rng);
  life.age = 24;
  life.money = 120000;

  const bought = buyAsset(life, 'prop_studio');
  assert.equal(bought.state.assets.length, 1);
  assert.equal(bought.state.money, 120000 - 68000);
  assert.equal(getNetWorth(bought.state), 120000);

  const invested = investMoney(bought.state, 'inv_bonds', 10000);
  assert.equal(invested.state.investments.length, 1);
  assert.equal(getNetWorth(invested.state), 120000);

  const sold = sellAsset(invested.state, invested.state.assets[0].uid);
  assert.equal(sold.state.assets.length, 0);

  const cashed = withdrawInvestment(sold.state, 'inv_bonds');
  assert.equal(cashed.state.investments.length, 0);
  assert.equal(cashed.state.money, 120000);
});

test('activities, crime arrest, and tombstone computation work properly', () => {
  let life = createNewLife({ countryId: 'ru' }, () => 0.5);
  life.age = 25;
  life.money = 5000;

  const gymRes = performActivity(life, 'gym', () => 0.5);
  assert.ok(gymRes.state.stats.health >= life.stats.health);

  // Force failed heist -> prison
  const caught = performActivity(gymRes.state, 'crime_heist', () => 0.99);
  assert.ok(caught.state.prisonYearsLeft >= 3);
  assert.equal(caught.state.criminalRecord, 1);

  // Prison workout and successful escape
  const workout = performPrisonAction(caught.state, 'prison_workout', () => 0.5);
  assert.ok(workout.state.stats.health >= caught.state.stats.health);
  const escaped = performPrisonAction(workout.state, 'prison_escape', () => 0.05);
  assert.equal(escaped.state.prisonYearsLeft, 0);

  // Kill by setting health to 1 and enduring critical health
  let doomed = { ...escaped.state, stats: { ...escaped.state.stats, health: 0 } };
  doomed = ageUpOneYear(doomed, () => 0.9);
  // Wait: ageUpOneYear returns immediately if health drops to 0 during aging:
  let nearDeath = { ...escaped.state, stats: { ...escaped.state.stats, health: 1 }, conditions: ['Мигрень'] };
  nearDeath = ageUpOneYear(nearDeath, () => 0.9);
  assert.equal(nearDeath.isAlive, false);

  const tomb = computeTombstone(nearDeath);
  assert.ok(tomb.causeOfDeath.length > 0);
  assert.equal(tomb.age, nearDeath.age);
});

test('pets and social blog grow stats and followers', () => {
  let life = createNewLife({ countryId: 'ru' }, () => 0.5);
  life.age = 16;
  life.money = 2000;

  const adopted = adoptPet(life, 'dog', 'Бим', () => 0.5);
  assert.equal(adopted.state.pets.length, 1);
  assert.equal(adopted.state.pets[0].name, 'Бим');

  const played = interactPet(adopted.state, adopted.state.pets[0].id, 'play');
  assert.equal(played.state.pets[0].happiness, 100);

  const blog = startSocialBlog(played.state);
  assert.equal(blog.state.social.active, true);

  const posted = postToBlog(blog.state, () => 0.95); // viral!
  assert.ok(posted.state.social.followers > 1000);
  assert.ok(posted.state.social.fame > 0);
});
