# Mercenary — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 11 / DEX 11 / INT 7**, нижний гибридный (Strength/Dexterity) сектор дерева.
- Сильные стороны: Crossbows (болты и гранаты), Totems/Banners/Pin, барьер `Sorcery Ward` и мощный скейлинг атрибутов/качества камней.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Tactician**: Pin Buildup, Embankment Auras от тотемов (`Strategic Embankments`), `Unleash Hell!` (`Supporting Fire`), усиление союзников/миньонов. Подтверждённые 1.0-направления в `meta.md`: **Stormblast Bolts Tactician**, **Grenade Mercenary Leveling**.
- **Witchhunter**: `Witchbane` (механика Concentration), `Decimating Strike` (`Judge, Jury, and Executioner`), `Sorcery Ward` (включая `Ceremonial Ablution` для принятия физ/хаос ударов), `Weapon Master` (100 Weapon Set points). Подтверждённое 1.0-направление в `meta.md`: **Permafrost Bolt Witchhunter** (+ общий **Grenade Mercenary Leveling**).
- **Gemling Legionnaire** (`5.61%` в Top-10 `poe.ninja`): скейлинг атрибутов, снижение требований, `Advanced Thaumaturgy` (дополнительный эффект от Gem Quality), `Virtuous Barrier`. **Проверенных 1.0-гайдов Maxroll пока нет** (кроме общего Grenade Leveling) — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.

## Проверенные семьи оружия и камней
- Оружие: **Crossbow** (базовая платформа для болтов и гранат; у Gemling возможны и нестандартные стакерские сетапы под атрибуты).
- Типичные активные/Spirit-камни (проверять через `node scripts/lookup.mjs gem`): `Permafrost Bolts`, `Fragmentation Rounds`, `Stormblast Bolts`, `Galvanic Rounds`, `Explosive Grenade`, `Gas Grenade`, `Flash Grenade`, `Oil Grenade`, `Herald of Thunder`, `Herald of Ash`, `Wind Dancer`, `Overwhelming Presence`.

## Прогрессия по этапам
- **Кампания:** Grenade-левелинг или болты + регулярное обновление арбалета (высокий физ/элем урон, скорость перезарядки Reload Speed / Attack Speed).
- **Ранние карты:** кап 75% Elemental Resistances, Armour + Evasion (или `Sorcery Ward` на Witchhunter), комфортный Reload Speed и закрытие маны.
- **Эндгейм:** арбалет с `+Level to Projectile Skills` и высоким DPS, оптимизация качества камней (особенно на `Gemling Legionnaire` с `Advanced Thaumaturgy`), Chaos Resistance.

## Типовые поломки Mercenary
1. Слабый арбалет или отсутствие Reload Speed / Attack Speed → рваный DPS и гибель во время перезарядки.
2. Несогласованная связка «поджигатель/детонатор» в гранатах или болтах (например, `Stormblast Bolts` без быстрого триггера детонации).
3. У **Witchhunter**: недокачанные Armour/Evasion при игре через `Sorcery Ward` (размер барьера зависит от защитных показателей).
4. У **Gemling Legionnaire**: нулевое качество камней при взятой ноде `Advanced Thaumaturgy`.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Crossbow:** категория `weapon.crossbow`, `required`: высокий pDPS/eDPS, `preferred`: `+Level of Projectile Skills`, Attack Speed / Reload Speed, Added Elemental/Physical Damage.
- **Armour:** гибрид `Armour + Evasion`, `maximum Life`, `Elemental Resistances`, `Chaos Resistance`.
- **Gloves / Amulet / Rings:** flat Added Damage to Attacks, `Attack Speed`, `Attributes` (особенно для Gemling), `+Level of Projectile Skills`.
