# Monk — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 7 / DEX 11 / INT 11**, верхне-правый гибридный (Dexterity/Intelligence) сектор дерева.
- Сильные стороны: один из самых популярных классов 1.0 (`Acolyte of Chayula` #2 в `poe.ninja` с `13.44%`), Quarterstaff и безоружные техники (`Hollow Form`/`Hollow Focus`), гибрид Evasion + Energy Shield, Power Charges, Chaos/Lightning и неожиданно сильные миньон/лук-вариации на Acolyte of Chayula.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Acolyte of Chayula** (`13.44%` — #2 в Top-10 `poe.ninja`): `Order of the Keepers` (`Keeper of the Flame`), Flames of Chayula / Chaos / Mana Leech в ES / Darkness (при выборе ветки Darkness — учитывать потерю Spirit!). Подтверждённые 1.0-направления в `meta.md`: **Minion Army Acolyte of Chayula**, **Lightning Minion Acolyte of Chayula**, **Poisonburst Arrow Acolyte of Chayula**.
- **Martial Artist**: техники `Hollow Form`, `Hollow Resonance`, `Hollow Focus` (усиление безоружного/боевого стиля и атрибутов). Подтверждённые 1.0-направления в `meta.md`: **Falling Thunder Martial Artist**, **Hollow Focus Storm Wave Martial Artist**.
- **Invoker**: `+15% Extra Lightning` (`I am the Thunder...`), `+1 Spirit` за каждые 8 Item Energy Shield на Body Armour (`Lead me through Grace...`), `Meditate` (`Faith is a Choice`), триггерные заклинания. **Проверенных 1.0-гайдов Maxroll пока нет** — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.

## Проверенные семьи оружия и камней
- Оружие: **Quarterstaff** (или **Hand Wraps / Unarmed** для Hollow-техник Martial Artist), **Sceptre + Shield/Focus** (Minion Acolyte of Chayula), **Bow + Quiver** (Poisonburst Arrow Acolyte of Chayula).
- Типичные активные/Spirit-камни (проверять через `node scripts/lookup.mjs gem`): `Storm Wave`, `Falling Thunder`, `Tempest Flurry`, `Ice Strike`, `Charged Staff`, `Combat Frenzy`, `Ghost Dance`, `Wind Dancer`, `Herald of Thunder`, плюс миньон-связки и `Poisonburst Arrow` для Acolyte of Chayula.

## Прогрессия по этапам
- **Кампания:** для Martial Artist / Quarterstaff — регулярный апгрейд посоха (высокий pDPS/eDPS и Attack Speed) или ранняя настройка `Hollow Focus`; для Acolyte Minion — Sceptre со Spirit и `+Level to Minion Skills`; для Poisonburst — актуальный лук и колчан.
- **Ранние карты:** кап 75% Elemental Resistances, связка **Evasion + Energy Shield** + `Ghost Dance` (или Mana Leech в ES на Chayula), стабильная генерация Power Charges для `Falling Thunder` / `Charged Staff`.
- **Эндгейм:** у **Invoker** — Body Armour с максимально высоким Evasion/ES под ноду `Lead me through Grace...` (даёт огромный пул Spirit!); у **Martial Artist** — топ-базы под Hollow-техники / Quarterstaff с Crit; у **Acolyte of Chayula** — топ-Sceptre/Bow и высокий Chaos Resistance.

## Типовые поломки Monk
1. На **Acolyte of Chayula**: взятая нода замены Spirit на Darkness в билде, которому критически нужен Spirit (миньоны / ауры / геральды) — мгновенно ломает весь билд.
2. На **Invoker**: слабый Energy Shield/Evasion на Body Armour при взятой `Lead me through Grace...` → не хватает Spirit на ауры и триггеры.
3. Отсутствие генератора Power Charges при игре через `Falling Thunder` или `Charged Staff`.
4. Просадка по Evasion/ES или Chaos Resistance при игре в мили-дистанции.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Quarterstaff:** категория `weapon.warstaff`, `required`: высокий физ/элем DPS, `preferred`: Attack Speed, Critical Hit Chance, `+Level of Melee Skills`.
- **Body Armour (критично для Monk и особенно Invoker):** высокий `Energy Shield` + `Evasion Rating`, `maximum Life`, `Elemental Resistances`, `Chaos Resistance`.
- **Sceptre / Bow (для Acolyte of Chayula):** `Spirit` + `+Level to Minion Skills` (миньоны) либо высокий pDPS/Chaos/Attack Speed лук + колчан (Poisonburst).
