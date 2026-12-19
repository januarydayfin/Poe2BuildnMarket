# Ranger — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 7 / DEX 15 / INT 7**, правый (Dexterity) сектор дерева пассивок.
- Сильные стороны: скорость зачистки, Projectiles, Evasion, Movement/Skill Speed, Frenzy Charges и Poison/Elemental скейлинг.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Deadeye** (`6.31%` в Top-10 `poe.ninja`): Tailwind (`Gathering Winds`), `+1 Projectile` (`Endless Munitions`), `Mirage Deadeye`. Подтверждённые 1.0-направления в `meta.md`: **Lightning Arrow** (leveling + league starter), **Ice Shot**, **Glacial Lance**.
- **Pathfinder**: фласки, Poison/Chaos и конверсия части Evasion в снижение элементального урона (`Sustainable Practices`). Подтверждённое 1.0-направление в `meta.md`: **Poisonburst Arrow**.

## Проверенные семьи оружия и камней
- Оружие: **Bow + Quiver** (основная база под Lightning Arrow / Ice Shot / Poisonburst Arrow), **Spear** (для Glacial Lance).
- Типичные активные/Spirit-камни (проверять через `node scripts/lookup.mjs gem`): `Lightning Arrow`, `Lightning Rod`, `Ice Shot`, `Glacial Lance`, `Poisonburst Arrow`, `Toxic Growth`, `Gas Arrow`, `Barrage`, `Sniper's Mark`, `Herald of Thunder`, `Herald of Plague`, `Wind Dancer`, `Combat Frenzy`, `Rhoa Mount`.

## Прогрессия по этапам
- **Кампания:** регулярная замена лука на высокий физ/элем DPS + колчан с flat-уроном и Attack Speed; Movement Speed на ботинках; ранний `Wind Dancer` и `Herald of Thunder` / `Herald of Plague`.
- **Ранние карты:** кап Elemental Resistances (75%), высокий Evasion + Life (или гибрид Evasion/ES), решение маны (leech/on-kill), 4–5-линк на основной скилл и босс-комбо (`Lightning Rod` / `Barrage` / `Toxic Growth`).
- **Эндгейм:** лук с `+Projectiles` / высоким eDPS или pDPS + Crit, колчан с `+Level of Projectile Skills` и flat damage, Chaos Resistance, источники стабильной генерации Frenzy Charges.

## Типовые поломки Ranger
1. «Стеклянная пушка»: низкий пул Life/ES при одном лишь Evasion → ваншоты на картах.
2. Слабый лук или пустой колчан (в PoE 2 колчан даёт огромную долю урона через flat damage, Attack Speed и `+Level`).
3. Нехватка маны на боссах при быстром темпе стрельбы.
4. Отсутствие сингл-таргет связки под боссов (только клир-скилл без `Lightning Rod`/`Barrage`/`Toxic Growth`).

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Bow:** категория `weapon.bow`, `required`: высокий eDPS/pDPS под выбранный билд, `preferred`: Attack Speed, Critical Hit Chance, `+Level of Projectile Skills`, Additional Arrows.
- **Quiver:** категория `armour.quiver`, `required`: flat Added Damage к атакам, `preferred`: Attack Speed, Projectile Speed, `+Level of Projectile Skills`, Crit.
- **Boots / Armour / Jewellery:** Movement Speed (ботинки), `maximum Life`, `Evasion Rating`, `Elemental Resistances`, `Chaos Resistance`, Mana Leech / Mana on Kill.
