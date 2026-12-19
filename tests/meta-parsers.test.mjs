import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMaxrollHtml, parseNinjaState } from '../scripts/lib/meta-parsers.mjs';
import { renderAscendanciesMd, renderMetaMd } from '../scripts/lib/render-references.mjs';

const sampleClasses = [
  {
    slug: 'warrior',
    name: 'Warrior',
    baseStr: 15,
    baseDex: 7,
    baseInt: 7,
    ascendancies: [
      { id: 'Titan', name: 'Titan', slug: 'titan' },
      { id: 'Warbringer', name: 'Warbringer', slug: 'warbringer' },
      { id: 'Smith of Kitava', name: 'Smith of Kitava', slug: 'smith-of-kitava' },
    ],
  },
  {
    slug: 'shadow',
    name: 'Shadow',
    baseStr: 7,
    baseDex: 11,
    baseInt: 11,
    ascendancies: [
      { id: 'Assassin', name: 'Assassin', slug: 'assassin' },
      { id: 'Infiltrator', name: 'Infiltrator', slug: 'infiltrator' },
    ],
  },
  {
    slug: 'duelist',
    name: 'Duelist',
    baseStr: 11,
    baseDex: 11,
    baseInt: 7,
    ascendancies: [
      { id: 'Master at Arms', name: 'Master at Arms', slug: 'master-at-arms' },
      { id: 'Knight', name: 'Knight', slug: 'knight' },
    ],
  },
];

const sampleHtml = `
<div role="rowgroup" class="_BuildTable__rows_133vt_1">
  <div role="row" class="_BuildTableRow_qndfb_6">
    <a class="_BuildTableRow__link_qndfb_1" href="/poe2/build-guides/earthshatter-titan-build-guide" aria-label="Earthshatter Titan Build Guide"></a>
    <div role="cell" class="_BuildTableRow__build_qndfb_1">
      <span><img class="_BuildTableRow__classIcon_qndfb_1" src="https://assets-ng.maxroll.gg/images/poe2/ascendancy/titan.webp" /></span>
      <span class="_BuildTableRow__identity_qndfb_1">
        <span class="_BuildTableRow__title_qndfb_1">Earthshatter Titan Build Guide</span>
        <span class="_BuildTableRow__subtitle_qndfb_1"><a class="_BuildTableRow__author_qndfb_1" href="/@palsteron">Palsteron</a></span>
      </span>
    </div>
    <div role="cell" class="_BuildTableRow__tags_qndfb_1">
      <span class="_BuildTableTag_1iuu8_1">Conquerors of Wraeclast 1.0</span>
      <span class="_BuildTableTag_1iuu8_1 _BuildTableTag--endgame_1iuu8_1">Endgame</span>
    </div>
    <div role="cell" class="_BuildTableRow__date_qndfb_1"><span class="_BuildTableRow__datePrefix_qndfb_1">Updated </span>Dec 18, 2026</div>
  </div>
  <div role="row" class="_BuildTableRow_qndfb_6">
    <a class="_BuildTableRow__link_qndfb_1" href="/poe2/build-guides/the-dagger-shadow-leveling-guide"></a>
    <div role="cell" class="_BuildTableRow__build_qndfb_1">
      <span><img class="_BuildTableRow__classIcon_qndfb_1" src="https://assets-ng.maxroll.gg/images/poe2/ascendancy/shadow.webp" /></span>
      <span class="_BuildTableRow__identity_qndfb_1">
        <span class="_BuildTableRow__title_qndfb_1">The Dagger Shadow Leveling Guide</span>
        <span class="_BuildTableRow__subtitle_qndfb_1"><a class="_BuildTableRow__author_qndfb_1" href="/@ziggyd">ZIGGYD</a></span>
      </span>
    </div>
    <div role="cell" class="_BuildTableRow__tags_qndfb_1">
      <span class="_BuildTableTag_1iuu8_1">Conquerors of Wraeclast 1.0</span>
      <span class="_BuildTableTag_1iuu8_1">Leveling</span>
    </div>
    <div role="cell" class="_BuildTableRow__date_qndfb_1"><span class="_BuildTableRow__datePrefix_qndfb_1">Updated </span>Dec 19, 2026</div>
  </div>
  <div role="row" class="_BuildTableRow_qndfb_6">
    <a class="_BuildTableRow__link_qndfb_1" href="/poe2/build-guides/eviscerate-master-at-arms-build-guide"></a>
    <div role="cell" class="_BuildTableRow__build_qndfb_1">
      <span><img class="_BuildTableRow__classIcon_qndfb_1" src="https://assets-ng.maxroll.gg/images/poe2/ascendancy/duelist.webp" /></span>
      <span class="_BuildTableRow__identity_qndfb_1">
        <span class="_BuildTableRow__title_qndfb_1">Eviscerate Master at Arms Build Guide</span>
        <span class="_BuildTableRow__subtitle_qndfb_1"><a class="_BuildTableRow__author_qndfb_1" href="/@carn">carn</a></span>
      </span>
    </div>
    <div role="cell" class="_BuildTableRow__tags_qndfb_1">
      <span class="_BuildTableTag_1iuu8_1">Conquerors of Wraeclast 1.0</span>
      <span class="_BuildTableTag_1iuu8_1">League Starter</span>
    </div>
    <div role="cell" class="_BuildTableRow__date_qndfb_1"><span class="_BuildTableRow__datePrefix_qndfb_1">Updated </span>Dec 16, 2026</div>
  </div>
  <div role="row" class="_BuildTableRow_qndfb_6">
    <a class="_BuildTableRow__link_qndfb_1" href="/poe2/build-guides/old-titan-guide"></a>
    <div role="cell" class="_BuildTableRow__build_qndfb_1">
      <span><img class="_BuildTableRow__classIcon_qndfb_1" src="https://assets-ng.maxroll.gg/images/poe2/ascendancy/titan.webp" /></span>
      <span class="_BuildTableRow__identity_qndfb_1">
        <span class="_BuildTableRow__title_qndfb_1">Old Titan Guide</span>
        <span class="_BuildTableRow__subtitle_qndfb_1">someone</span>
      </span>
    </div>
    <div role="cell" class="_BuildTableRow__tags_qndfb_1">
      <span class="_BuildTableTag_1iuu8_1">0.5.5 The Forbidden Rites</span>
      <span class="_BuildTableTag_1iuu8_1">Endgame</span>
    </div>
    <div role="cell" class="_BuildTableRow__date_qndfb_1"><span class="_BuildTableRow__datePrefix_qndfb_1">Updated </span>Sep 4, 2026</div>
  </div>
</div>
`;

test('parseMaxrollHtml maps ascendancy icons, base class icons, title ascendancy inference, and 1.0 flags', () => {
  const guides = parseMaxrollHtml(sampleHtml, sampleClasses);
  assert.equal(guides.length, 4);

  const titan = guides[0];
  assert.equal(titan.classSlug, 'warrior');
  assert.equal(titan.ascendancy, 'Titan');
  assert.equal(titan.isCurrent10, true);
  assert.equal(titan.url, 'https://maxroll.gg/poe2/build-guides/earthshatter-titan-build-guide');
  assert.deepEqual(titan.tags, ['Endgame']);
  assert.equal(titan.author, 'Palsteron');
  assert.equal(titan.updated, 'Dec 18, 2026');

  const shadow = guides[1];
  assert.equal(shadow.classSlug, 'shadow');
  assert.equal(shadow.ascendancy, null);
  assert.equal(shadow.isCurrent10, true);

  const duelistAsc = guides[2];
  assert.equal(duelistAsc.classSlug, 'duelist');
  assert.equal(duelistAsc.ascendancy, 'Master at Arms');

  const oldGuide = guides[3];
  assert.equal(oldGuide.isCurrent10, false);
});

test('parseNinjaState extracts active league totals and top ascendancies', () => {
  const indexState = {
    buildLeagues: [{ name: 'Conquerors of Wraeclast', url: 'conquerorsofwraeclast', indexed: true }],
  };
  const buildIndexState = {
    leagueBuilds: [
      {
        leagueName: 'Conquerors of Wraeclast',
        leagueUrl: 'conquerorsofwraeclast',
        total: 123942,
        statistics: [{ class: 'Titan', percentage: 4.12, trend: 1 }],
      },
    ],
  };
  const stats = parseNinjaState(indexState, buildIndexState);
  assert.equal(stats.leagueName, 'Conquerors of Wraeclast');
  assert.equal(stats.leagueUrl, 'conquerorsofwraeclast');
  assert.equal(stats.totalBuilds, 123942);
  assert.equal(stats.topAscendancies[0].name, 'Titan');
});

test('renderAscendanciesMd and renderMetaMd include auto-generated headers, partition ascendancy by isNotable, and show sparse notices', () => {
  const treeNodes = {
    '100': {
      id: '100',
      name: 'Hulking Form',
      kind: 'ascendancy',
      isNotable: true,
      ascendancy: 'Titan',
      stats: ['50% increased effect of Small Passive Skills'],
    },
    '101': {
      id: '101',
      name: 'Life Regeneration',
      kind: 'ascendancy',
      isNotable: false,
      ascendancy: 'Titan',
      stats: ['Regenerate 0.5% of Life per second'],
    },
  };
  const ascMd = renderAscendanciesMd(sampleClasses[0], treeNodes);
  assert.ok(ascMd.startsWith('<!-- AUTO-GENERATED by npm run sync -->'));
  const majorSection = ascMd.split('### Малые проходные ноды')[0];
  const minorSection = ascMd.split('### Малые проходные ноды')[1] ?? '';
  assert.ok(majorSection.includes('Hulking Form'));
  assert.ok(!majorSection.includes('Life Regeneration'));
  assert.ok(minorSection.includes('Life Regeneration'));
  assert.ok(ascMd.includes('Smith of Kitava'));

  const guides = parseMaxrollHtml(sampleHtml, sampleClasses);
  const ninjaStats = {
    leagueName: 'Conquerors of Wraeclast',
    leagueUrl: 'conquerorsofwraeclast',
    totalBuilds: 123942,
    topAscendancies: [{ name: 'Titan', percentage: 4.12, trend: 1 }],
  };
  const metaMd = renderMetaMd(sampleClasses[0], guides, ninjaStats, { syncedAt: '2026-12-19' });
  assert.ok(metaMd.startsWith('<!-- AUTO-GENERATED by npm run sync -->'));
  assert.ok(metaMd.includes('https://maxroll.gg/poe2/build-guides/earthshatter-titan-build-guide'));
  assert.ok(metaMd.includes('Проверенных 1.0-гайдов пока нет'));
  assert.ok(metaMd.includes('4.12%'));
});
