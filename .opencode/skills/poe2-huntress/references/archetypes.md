# Huntress — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 7 / DEX 15 / INT 7**, правый (Dexterity) сектор дерева.
- Сильные стороны: копья (ближний и метательный гибрид), Buckler/Parry, Companions/Minions, сильное усиление колец/амулетов и Elemental Leech.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Amazon**: конверсия избыточной Accuracy в Crit Chance, Elemental Life Leech (`Mystic Harvest`), сильный скейлинг атак копьями и луками. Подтверждённые 1.0-направления в `meta.md`: **Lightning Spear**, **Ice Shot** (плюс общий **The Spear Huntress Leveling Guide**).
- **Spirit Walker**: компаньоны и призываемые союзники (`The Mórrigan's Balance` передаёт 60% урона основного оружия компаньонам, бонусный Spirit, механика Owl Feathers). Подтверждённое 1.0-направление в `meta.md`: **Minion Army Spirit Walker**.
- **Ritualist**: усиление бонусов от колец и амулета (`Mystic Attunement`), дополнительный слот Charm (`Intricate Sigils`), скейлинг атрибутов/физики/Thorns. Подтверждённое 1.0-направление в `meta.md`: **Thorns Ritualist**.

## Проверенные семьи оружия и камней
- Оружие: **Spear + Buckler/Shield** (Lightning Spear / Spear leveling), **Bow + Quiver** (Ice Shot Amazon), **Sceptre / Minion-оружие** (Spirit Walker Minion Army).
- Типичные активные/Spirit-камни (проверять через `node scripts/lookup.mjs gem`): `Lightning Spear`, `Storm Lance`, `Glacial Lance`, `Explosive Spear`, `Whirling Slash`, `Twister`, `Disengage`, `Rake`, `Blood Hunt`, `Tame Beast`, `Combat Frenzy`, `Wind Dancer`, `Herald of Thunder`.

## Прогрессия по этапам
- **Кампания:** для Spear-билдов — актуальное копьё + плоский урон на кольцах/перчатках и генерация Frenzy Charges; для Spirit Walker — максимум Spirit и `+Level to Minion Skills`.
- **Ранние карты:** кап Elemental Resistances (75%), закрытие Life + Evasion/Block, решение Frenzy-генерации (для Lightning Spear / Storm Lance) или точности Accuracy (для Amazon Crit).
- **Эндгейм:** у Amazon — сбор высокой Accuracy ради Crit-конверсии и Elemental Leech; у Ritualist — упор на максимально сильные кольца/амулет (`Mystic Attunement`) и Thorns-слоты; у Spirit Walker — максимальный пул Spirit и синергия оружия с компаньонами.

## Типовые поломки Huntress
1. Для **Amazon**: игнорирование Accuracy на оружии/перчатках/кольцах, из-за чего не работает конверсия в Crit.
2. Для **Lightning Spear**: отсутствие стабильного источника Frenzy Charges (урон и клир сильно проседают без Frenzy).
3. Для **Ritualist**: слабые кольца и амулет при взятой ноде `Mystic Attunement` — теряется ключевое преимущество возвышения.
4. Для **Spirit Walker**: нехватка Spirit и плохое соответствие между уроном основного оружия и компаньонами.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Spear:** категория `weapon.spear`, `required`: высокий физ/элем DPS, `preferred`: Accuracy Rating (для Amazon), Attack Speed, Crit Chance, `+Level of Projectile/Melee Skills`.
- **Rings / Amulet (особенно для Ritualist):** `maximum Life`, `Elemental Resistances`, flat Added Damage / Thorns / Spirit / Attributes.
- **Sceptre / Shield (для Spirit Walker / Thorns):** Spirit, `+Level to Minion Skills` или высокий Armour/Block/Thorns Damage.
