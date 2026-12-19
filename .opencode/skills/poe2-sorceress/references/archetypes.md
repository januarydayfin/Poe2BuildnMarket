# Sorceress — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 7 / DEX 7 / INT 15**, верхний (Intelligence) сектор дерева.
- Сильные стороны: стихийные заклинания, Elemental Infusions, Energy Shield + Mana (Mind over Matter / Elemental Damage taken from Mana), контроль времени и командные скиллы джиннов (`Disciple of Varashta`).

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Disciple of Varashta**: `Varashta's Intuition` (100% Elemental Damage принимается в Mana до Life), уникальные скиллы джиннов/песков (`Barya of Kelari`, `Navira's Fracturing` и др.). Подтверждённые 1.0-направления в `meta.md`: **Disciple of Varashta Minion**, **Disciple of Varashta Plant**.
- **Stormweaver**: двойной Shock (`Strike Twice`), постоянный Arcane Surge (`Constant Gale`), реген маны и стихийные штормы. **Проверенных 1.0-гайдов пока нет** — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.
- **Chronomancer**: Cooldown Recovery Rate, `Time Snap` (`Unbound Encore`), `Sands of Time` (`Quicksand Hourglass`), шанс эха каскадных заклинаний (`Now and Again`). **Проверенных 1.0-гайдов пока нет** — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.

## Проверенные семьи оружия и камней
- Оружие: **Wand + Focus** (гибкий кастер + высокий ES), **Staff** (максимум `+Level to Spell Skills` в одном слоте), **Sceptre + Focus/Shield** (для `Disciple of Varashta Minion`).
- Типичные активные/Spirit-камни (проверять через `node scripts/lookup.mjs gem`): `Spark`, `Arc`, `Ice Nova`, `Frost Wall`, `Firestorm`, `Elemental Weakness`, `Arctic Armour`, `Mana Tempest`, растительные/миньон-связки `Disciple of Varashta`.

## Прогрессия по этапам
- **Кампания:** Wand/Staff с `+Level to ... Spell Skills` и Spell/Elemental Damage + Cast Speed; высокий `Mana` и `Mana Regeneration` с первых актов.
- **Ранние карты:** кап 75% Elemental Resistances, плотный пул Energy Shield + Mana (особенно при `Varashta's Intuition` или Mind over Matter), решение мана-сустейна на длинных боссах.
- **Эндгейм:** `+Level to Spell/Minion Skills` на оружии, Focus и амулете, максимальный ES/Mana/Mana Regen, Chaos Resistance (критично при ES-танковании без CI).

## Типовые поломки Sorceress
1. Мана высыхает за 2 секунды каста — особенно смертельно для `Disciple of Varashta` (`Varashta's Intuition`) и Mind over Matter, где мана = жизнь.
2. Погоня за `% increased Spell Damage` вместо `+Level to Spell/Minion Skills` на оружии и амулете.
3. Низкий Energy Shield и провал по Chaos Resistance на картах.
4. Неиспользуемые Elemental Infusions или несовместимые саппорты в связках.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Wand / Staff:** `+Level of all Spell/Lightning/Cold/Fire/Physical Skills`, `Cast Speed`, `increased Spell Damage`, `maximum Mana` / `Mana Regeneration`.
- **Focus / Sceptre:** высокий `Energy Shield` + `+Level of all Spell Skills` (Focus) либо `Spirit` + `+Level to Minion Skills` (Sceptre для Varashta Minion).
- **Armour / Jewellery:** высокий `Energy Shield`, `maximum Mana`, `Mana Regeneration Rate`, `Elemental Resistances`, `Chaos Resistance`, `Intelligence`.
