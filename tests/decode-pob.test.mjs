import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import {
  decodePobCode,
  resolvePobbInUrl,
  parsePobXml,
  formatDecodedBuildMd,
} from '../scripts/lib/pob-decoder.mjs';

function encodePob(xml) {
  return zlib
    .deflateSync(Buffer.from(xml, 'utf8'))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

const sampleTreeNodes = {
  '52': { id: '52', name: "Zealot's Oath", kind: 'keystone', ascendancy: null, stats: ['Excess Life Recovery is applied to ES'] },
  '100': { id: '100', name: 'Hulking Form', kind: 'ascendancy', ascendancy: 'Titan', stats: ['50% increased effect of Small Passive Skills'] },
  '55': { id: '55', name: 'Heavy Impact', kind: 'notable', ascendancy: null, stats: ['30% increased Slam Damage'] },
  '344': { id: '344', name: 'Jewel Socket', kind: 'jewel', ascendancy: null, stats: [] },
  '900': { id: '900', name: 'Strength', kind: 'small', ascendancy: null, stats: ['+5 to Strength'] },
};

test('decodePobCode + parsePobXml round-trips PoB2 export with tree enrichment, skills, stats, and items', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<PathOfBuilding2>
  <Build level="82" className="Warrior" ascendClassName="Titan" mainSocketGroup="1">
    <PlayerStat stat="Life" value="2850"/>
    <PlayerStat stat="FireResist" value="75"/>
    <PlayerStat stat="ColdResist" value="42"/>
    <PlayerStat stat="Spirit" value="100"/>
    <PlayerStat stat="FullDPS" value="45200"/>
  </Build>
  <Tree activeSpec="1">
    <Spec treeVersion="1_0" nodes="52,100,55,344,900,999999"/>
  </Tree>
  <Skills activeSkillSet="1">
    <SkillSet id="1">
      <Skill enabled="true" slot="Weapon 1" mainActiveSkill="1">
        <Gem nameSpec="Earthshatter" level="18" quality="20" enabled="true"/>
        <Gem nameSpec="Aftershock I" level="1" quality="0" enabled="true"/>
        <Gem nameSpec="Disabled Gem" level="1" quality="0" enabled="false"/>
      </Skill>
      <Skill enabled="true">
        <Gem nameSpec="Herald of Ash" level="14" quality="0" enabled="true"/>
      </Skill>
    </SkillSet>
  </Skills>
  <Items activeItemSet="1">
    <Item id="1">
Rarity: RARE
Doom Crusher
Cultist Greathammer
Item Level: 79
Implicits: 1
25% increased Stun Buildup
140% increased Physical Damage
    </Item>
    <ItemSet id="1">
      <Slot name="Weapon 1" itemId="1"/>
      <Slot name="Helmet" itemId="0"/>
    </ItemSet>
  </Items>
</PathOfBuilding2>`;

  const code = encodePob(xml);
  const decodedXml = decodePobCode(code);
  assert.ok(decodedXml.includes('<PathOfBuilding2>'));

  const result = parsePobXml(decodedXml, sampleTreeNodes);
  assert.equal(result.build.className, 'Warrior');
  assert.equal(result.build.ascendClassName, 'Titan');
  assert.equal(result.build.level, 82);
  assert.equal(result.build.stats.Life, 2850);
  assert.equal(result.build.stats.ColdResist, 42);

  assert.equal(result.tree.treeVersion, '1_0');
  assert.equal(result.tree.ascendancyNodes.length, 1);
  assert.equal(result.tree.ascendancyNodes[0].name, 'Hulking Form');
  assert.equal(result.tree.keystones[0].name, "Zealot's Oath");
  assert.equal(result.tree.notables[0].name, 'Heavy Impact');
  assert.equal(result.tree.jewelSockets, 1);
  assert.equal(result.tree.smallNodesCount, 1);
  assert.deepEqual(result.tree.unknownNodeIds, ['999999']);

  assert.equal(result.skills.length, 2);
  assert.equal(result.skills[0].isMainGroup, true);
  assert.equal(result.skills[0].gems.length, 3);
  assert.equal(result.skills[0].gems[0].name, 'Earthshatter');

  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].slot, 'Weapon 1');
  assert.equal(result.items[0].item.name, 'Doom Crusher');
  assert.deepEqual(result.items[0].item.implicits, ['25% increased Stun Buildup']);

  const md = formatDecodedBuildMd(result);
  assert.ok(md.includes('Warrior (Titan)'));
  assert.ok(md.includes('Earthshatter'));
});

test('parsePobXml handles multiple Specs, missing PlayerStat, and singular Skill/Gem elements', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<PathOfBuilding2>
  <Build level="45" className="Shadow" ascendClassName="Infiltrator" mainSocketGroup="1"/>
  <Tree activeSpec="2">
    <Spec treeVersion="0_5" nodes="900"/>
    <Spec treeVersion="1_0" nodes="52,55"/>
  </Tree>
  <Skills>
    <Skill enabled="true">
      <Gem nameSpec="Freezing Trap" level="10" quality="0" enabled="true"/>
    </Skill>
  </Skills>
  <Items/>
</PathOfBuilding2>`;

  const res = parsePobXml(xml, sampleTreeNodes);
  assert.equal(res.build.className, 'Shadow');
  assert.deepEqual(res.build.stats, {});
  assert.equal(res.tree.treeVersion, '1_0');
  assert.equal(res.tree.keystones.length, 1);
  assert.equal(res.skills.length, 1);
  assert.equal(res.skills[0].gems[0].name, 'Freezing Trap');
  assert.deepEqual(res.items, []);
});

test('resolvePobbInUrl rejects non-pobb.in hosts and fetches /raw for valid pobb.in URLs; decodePobCode rejects malformed input', async () => {
  await assert.rejects(
    () => resolvePobbInUrl('https://evil.example.com/abc'),
    /Only pobb\.in URLs are allowed/i,
  );

  let requestedUrl = null;
  const mockFetch = async (url) => {
    requestedUrl = url;
    return { ok: true, status: 200, text: async () => 'eJxtestcode' };
  };
  const code = await resolvePobbInUrl('https://pobb.in/AbCd1234', mockFetch);
  assert.equal(requestedUrl, 'https://pobb.in/AbCd1234/raw');
  assert.equal(code, 'eJxtestcode');

  const userCode = await resolvePobbInUrl('https://pobb.in/u/Palsteron/XyZ98765', mockFetch);
  assert.equal(requestedUrl, 'https://pobb.in/u/Palsteron/XyZ98765/raw');
  assert.equal(userCode, 'eJxtestcode');

  assert.throws(() => decodePobCode('not-valid-zlib!!!'), /Invalid PoB2 share code/i);
});

test('formatDecodedBuildMd includes enchantMods and runeMods in equipped item summaries', () => {
  const md = formatDecodedBuildMd({
    build: { className: 'Warrior', ascendClassName: 'Titan', level: 80, mainSocketGroup: 1, stats: {} },
    tree: { treeVersion: '1_0', totalNodes: 0, ascendancyNodes: [], keystones: [], notables: [], jewelSockets: 0, smallNodesCount: 0, unknownNodeIds: [] },
    skills: [],
    items: [
      {
        slot: 'Amulet',
        itemId: '1',
        item: {
          name: 'Gold Amulet',
          baseType: 'Gold Amulet',
          rarity: 'Rare',
          implicits: ['+15% Rarity'],
          enchantMods: ['Allocates Hulking Form'],
          runeMods: ['+12% Fire Resistance'],
          explicits: ['+80 to maximum Life'],
        },
      },
    ],
  });
  assert.ok(md.includes('Allocates Hulking Form'));
  assert.ok(md.includes('+12% Fire Resistance'));
});
