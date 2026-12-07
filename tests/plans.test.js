import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  backStep, emptyPlan, endings, foods, nextStep, reachable, routes,
  sanitizePlan, schedule, screenings, shareText, shuffle,
} from '../dist/plans.js';

for (const route of Object.keys(routes)) {
  const screeningsForRoute = route === 'cinema' ? Object.keys(screenings) : [''];
  for (const screening of screeningsForRoute) {
    for (const food of Object.keys(foods)) {
      for (const midnight of Object.keys(endings)) {
        test(`plan ${[route, screening, food, midnight].filter(Boolean).join(' / ')}`, () => {
          const plan = { rsvp: 'yes', route, screening, food, midnight };
          assert.deepEqual(sanitizePlan(plan), plan);
          assert.equal(reachable('ending', plan), 'ending');
          const [event, meal, finale] = schedule(plan);
          assert.equal(event.title, route === 'cinema' ? screenings[screening].title : routes[route].title);
          assert.equal(meal.title, foods[food].title);
          assert.equal(finale.title, endings[midnight].title);
          const text = shareText(plan);
          for (const option of [event, meal, finale]) assert.ok(text.includes(option.title));
          assert.ok(text.includes('31 декабря 2026'));
        });
      }
    }
  }
}

test('invalid saved data and declined invitations cannot reach a plan', () => {
  for (const value of [null, undefined, 'bad', [], 129, { rsvp: 'other' }]) {
    assert.deepEqual(sanitizePlan(value), emptyPlan());
  }
  assert.deepEqual(sanitizePlan({ rsvp: 'yes', route: 'toString', food: '__proto__', midnight: 123 }), {
    ...emptyPlan(), rsvp: 'yes',
  });
  assert.equal(reachable('ending', sanitizePlan({ rsvp: 'later', route: 'fair' })), 'invite');
});

test('each screen requires its preceding choices', () => {
  const base = { ...emptyPlan(), rsvp: 'yes' };
  const route = { ...base, route: 'cinema' };
  const screening = { ...route, screening: 'globe' };
  assert.equal(reachable('ending', base), 'route');
  assert.equal(reachable('ending', route), 'screening');
  assert.equal(reachable('ending', screening), 'food');
  assert.equal(reachable('ending', { ...screening, food: 'pizza' }), 'midnight');
  assert.equal(nextStep('route', route), 'screening');
  assert.equal(backStep('food', route), 'screening');
  assert.equal(nextStep('route', { ...base, route: 'fair' }), 'food');
  assert.equal(backStep('food', { ...base, route: 'fair' }), 'route');
  assert.equal(shareText(route), '');
});

test('a stale screening for a non-cinema plan is discarded', () => {
  assert.equal(sanitizePlan({ rsvp: 'yes', route: 'fair', screening: 'globe' }).screening, '');
});

test('the shuffle uses all seven tracks once and leaves its input intact', () => {
  const original = [1, 2, 3, 4, 5, 6, 7];
  const shuffled = shuffle(original, () => .18);
  assert.notDeepEqual(shuffled, original);
  assert.deepEqual([...shuffled].sort(), original);
  assert.deepEqual(original, [1, 2, 3, 4, 5, 6, 7]);
});
