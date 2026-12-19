# Druid — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 11 / DEX 7 / INT 11**, верхне-левый гибридный (Strength/Intelligence) сектор дерева.
- Сильные стороны: Shapeshifting (Werewolf/Bear через **Talisman**), гибрид заклинаний и атак, Cast on Critical, массивный бонус Spirit (`Sacred Flow`) и сильные миньон-сборки.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Oracle**: критические удары, `Converging Paths` (`Moment of Vulnerability`), `The Unseen Path` (необычный доступ к нодам дерева). Подтверждённые 1.0-направления в `meta.md`: **Frostbolt Cast On Crit Comet Oracle**, **Lunar Assault Werewolf Oracle**.
- **Shaman**: `+40 to Spirit` за каждый пустой слот Charm (`Sacred Flow`), стихийный урон, фласки и миньоны/шейпшифт. Подтверждённые 1.0-направления в `meta.md`: **Minion Army Shaman**, **Lightning Minion Shaman**, **Walking Calamity Shaman**, **The Shapeshift Druid Leveling Guide**.

## Проверенные семьи оружия и камней
- Оружие: **Talisman** (для Shapeshift-скиллов Werewolf/Bear), **Sceptre + Focus/Shield** (для Minion Shaman), **Staff / Wand + Focus** (для Cast on Crit Comet Oracle).
- Типичные активные/Spirit-камни (проверять теги и требования через `node scripts/lookup.mjs gem`): Shapeshift-скиллы (`Lunar Assault`, `Molten Crash`, `Walking Calamity`), кастер/CoC (`Frostbolt`, `Comet`, `Cast on Critical`), миньон-армия (скелеты/маги/духи).

## Прогрессия по этапам
- **Кампания:** для Shapeshift — актуальный Talisman с высоким уроном; для Shaman Minions — ранняя нода `Sacred Flow` (пустые слоты Charm ради +Spirit!) и Sceptre с Spirit + `+Level to Minion Skills`; для Oracle — переход в CoC только после набора базового Crit Chance и Energy/Mana sustain.
- **Ранние карты:** кап 75% Elemental Resistances, защита через Armour + Energy Shield (или Life + ES), баланс маны и Spirit.
- **Эндгейм:** у Oracle CoC — пороги Crit Chance и Mana/Energy под частые триггеры `Comet`; у Shaman — максимальный Spirit и `+Level to Minion/Elemental Skills`; у Werewolf — высокий физ/холод DPS на Talisman.

## Типовые поломки Druid
1. Ранний переход в **Cast on Crit** при низком Crit Chance и слабом регене маны (триггеры не срабатывают, мана падает в ноль).
2. На **Shaman** со взятой `Sacred Flow` надеты лишние Charms — теряется по +40 Spirit за каждый занятый слот!
3. Использование Shapeshift-скиллов со слабым/неподходящим Talisman.
4. Нехватка DEX под саппорты при фокусе на STR/INT.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Talisman (Shapeshift):** высокий DPS/flat Damage, Attack Speed, Crit Chance, `+Level to Melee/Attack Skills`.
- **Sceptre (Minion Shaman):** высокий `Spirit`, `+Level of all Minion Skills`, `Allies in your Presence deal increased Damage`.
- **Wand / Staff / Focus (Oracle CoC):** `+Level of all Cold/Spell Skills`, `Spell Critical Hit Chance`, `Cast Speed`, `Mana Regeneration`.
- **Armour / Jewellery:** `Armour + Energy Shield`, `maximum Life`, `Spirit` (броня/амулет), `Elemental Resistances`, `Chaos Resistance`.
