import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { checkSupportCompat } from '../scripts/lib/compat.mjs';
import { runLookup } from '../scripts/lookup.mjs';

const dataDir = path.resolve(import.meta.dirname, '..', 'data', 'generated');

test('checkSupportCompat evaluates PoB2 RPN AND/OR/NOT, implicit OR, and excludeSkillTypes', () => {
  const compoundSupport = {
    name: 'Compound Support',
    kind: 'support',
    requireSkillTypes: ['Attack', 'Warcry', 'OR', 'Hit', 'AND'],
    excludeSkillTypes: ['Triggered', 'Persistent'],
    gemFamily: ['Compound'],
  };

  assert.equal(
    checkSupportCompat({ name: 'Seismic Cry', kind: 'active', skillTypes: ['Warcry', 'Hit'] }, compoundSupport)
      .compatible,
    true,
  );
  assert.equal(
    checkSupportCompat({ name: 'Pure Warcry', kind: 'active', skillTypes: ['Warcry'] }, compoundSupport).compatible,
    false,
  );
  assert.equal(
    checkSupportCompat({ name: 'Ice Nova', kind: 'active', skillTypes: ['Spell', 'Hit'] }, compoundSupport).compatible,
    false,
  );

  const excl = checkSupportCompat(
    { name: 'Triggered Warcry', kind: 'active', skillTypes: ['Warcry', 'Hit', 'Triggered'] },
    compoundSupport,
  );
  assert.equal(excl.compatible, false);
  assert.deepEqual(excl.excludedBy, ['Triggered']);

  const notSupport = {
    name: 'Self-Cast Only',
    kind: 'support',
    requireSkillTypes: ['Spell', 'Totem', 'NOT', 'AND'],
    excludeSkillTypes: [],
    gemFamily: [],
  };
  assert.equal(checkSupportCompat({ name: 'Spark', kind: 'active', skillTypes: ['Spell'] }, notSupport).compatible, true);
  assert.equal(
    checkSupportCompat({ name: 'Spell Totem', kind: 'active', skillTypes: ['Spell', 'Totem'] }, notSupport).compatible,
    false,
  );

  const implicitOr = {
    name: 'Melee Choice',
    kind: 'support',
    requireSkillTypes: ['Slam', 'Strike'],
    excludeSkillTypes: [],
    gemFamily: [],
  };
  assert.equal(checkSupportCompat({ name: 'Leap Slam', kind: 'active', skillTypes: ['Slam'] }, implicitOr).compatible, true);
  assert.equal(checkSupportCompat({ name: 'Boneshatter', kind: 'active', skillTypes: ['Strike'] }, implicitOr).compatible, true);
  assert.equal(checkSupportCompat({ name: 'Spark', kind: 'active', skillTypes: ['Spell'] }, implicitOr).compatible, false);

  const nonSupport = checkSupportCompat(
    { name: 'Leap Slam', kind: 'active', skillTypes: ['Slam'] },
    { name: 'Ice Nova', kind: 'active', skillTypes: ['Spell'] },
  );
  assert.equal(nonSupport.compatible, false);
  assert.equal(nonSupport.reason, 'not_a_support');
});

test('runLookup queries real 1.0 data/generated across gem, compat, node, unique, stat, class', () => {
  const ash = runLookup(['gem', 'Herald of Ash'], dataDir);
  assert.ok(ash.matches.length >= 1);
  const ashExact = ash.matches.find((g) => g.name === 'Herald of Ash');
  assert.equal(ashExact.spiritReservationFlat, 30);

  const okCompat = runLookup(['compat', 'Leap Slam', 'Aftershock I'], dataDir);
  assert.equal(okCompat.compatible, true);

  const badCompat = runLookup(['compat', 'Ice Nova', 'Aftershock I'], dataDir);
  assert.equal(badCompat.compatible, false);

  const nodeRes = runLookup(['node', 'Zealot'], dataDir);
  assert.ok(nodeRes.matches.some((n) => /Zealot's Oath/i.test(n.name)));

  const uniqueRes = runLookup(['unique', 'Astramentis'], dataDir);
  assert.ok(uniqueRes.matches.some((u) => u.name === 'Astramentis'));

  const statRes = runLookup(['stat', 'maximum Life'], dataDir);
  assert.ok(statRes.matches.some((s) => s.id.includes('life') || /maximum Life/i.test(s.text)));

  const classRes = runLookup(['class', 'warrior'], dataDir);
  assert.equal(classRes.class.name, 'Warrior');
  assert.equal(classRes.class.ascendancies.length, 3);
});
