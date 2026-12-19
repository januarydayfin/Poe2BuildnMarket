# Warrior — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 15 / DEX 7 / INT 7**, нижне-левый (Strength) сектор дерева пассивок.
- Сильные стороны: высокий пул Life, Armour, Block (со щитом), Heavy Stun, Warcries, Slams и механика Guard/Thorns.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Titan** (`4.12%` в Top-10 `poe.ninja`): усиление Small Passive Skills (`Hulking Form`), `+15% more Maximum Life` (`Mysterious Lineage`), Ancestral Boost на каждом втором Slam (`Ancestral Empowerment`), Heavy Stun. Подтверждённые 1.0-направления в `meta.md`: **Earthshatter**, **Earthquake** (twink leveling), **Shield Wall**, **Boneshatter**.
- **Warbringer**: специализация на Warcries, Block, Armour и механике Jade (`Jade Heritage`). Подтверждённые 1.0-направления в `meta.md`: **Shield Wall**, **Boneshatter**.
- **Smith of Kitava**: уникальная механика кастомизации **Normal Body Armour** (`Smith's Masterwork` + слои вроде `Internal Layer` с 100% снижением крит-бонуса по вам и `Leather Bindings` с регенерацией Life), Fire-ориентированный урон. **Проверенных 1.0-гайдов пока нет** — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.

## Проверенные семьи оружия и камней
- Оружие: **Two Hand Mace** (основной выбор для Slams), **One Hand Mace + Shield** (для Shield Wall / Block-сетапов).
- Типичные активные/Spirit-камни (уточнять теги и Spirit через `node scripts/lookup.mjs gem`): `Earthshatter`, `Earthquake`, `Boneshatter`, `Leap Slam`, `Shield Wall`, `Shield Charge`, `Seismic Cry`, `Infernal Cry`, `Fortifying Cry`, `Herald of Ash`, `Scavenged Plating`, `Time of Need`.

## Прогрессия по этапам
- **Кампания:** приоритет — свежая база булавы с высоким физ-уроном (апгрейд каждые 10–15 уровней), Life + Elemental Resistances на броне/биже, комфортный Stun/Armour Break.
- **Ранние карты (Waystones):** кап Elemental Resistances (75%), закрытие Life-пула, проверка совместимости саппортов и лимита Spirit, щит с высоким Block/Armour для Shield Wall или 2H булава 400+ pDPS для Slams.
- **Эндгейм:** `+Level to Melee Skills` на оружии/перчатках/амулете, Chaos Resistance, крит-защита / высокий Armour + Block, точечные джевелы и уники под выбранный гайд.

## Типовые поломки Warrior
1. Устаревшая булава с низким базовым pDPS (главная причина «нет урона»).
2. Несовместимые саппорты на Slam/Warcry или конфликт `gemFamily` — проверять через `node scripts/lookup.mjs compat`.
3. Просадка скорости атаки / медленные анимации без защиты от прерывания и с просевшими резистами.
4. Нехватка DEX/INT под саппорты и баффы, съедающая лишние очки дерева.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **2H Mace:** категория `weapon.twomace`, сортировка/фильтр по pDPS, `required`: высокий Physical Damage, `preferred`: Attack Speed, `+Level to Melee Skills`, Stun Buildup.
- **Shield (для Shield Wall / Block):** категория `armour.shield`, `required`: высокий Armour, Block Chance, Life, резисты.
- **Броня / бижутерия:** `maximum Life`, `Elemental Resistances`, `Chaos Resistance`, `Strength` / недостающий `Dexterity`/`Intelligence`, `+Level of all Melee Skills` (амулет/перчатки).
