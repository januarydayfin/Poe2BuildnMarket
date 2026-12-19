# Duelist — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 11 / DEX 11 / INT 7**, нижний гибридный (Strength/Dexterity) сектор дерева.
- Сильные стороны: один из самых популярных классов 1.0 (`Master at Arms` #1 в ладдере `poe.ninja`), гибкость между типами оружия (Weapon Sets / Weapon Mastery), Armour+Evasion, Block, Bleeding, Guard, Banners, Glory и Valour.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Master at Arms** (`23.05%` — #1 в Top-10 `poe.ninja`): дополнительный Weapon Set и бесплатный выбор Weapon Mastery (`Manifold Master`), культурные артефакты (`Karui Artefacts` с +200 Life и Guard от Mana Flask, `Vaal Artefacts` с Aggravated Bleed и Fire Leech, `Maraketh Artefacts`), ветки Warband (`Lessons in War`) и мощные ноды `Weapon Mastery` (Conviction / Ruin / Bombardment / Consideration / Determination / Malice / Pinpoint). Подтверждённое 1.0-направление в `meta.md`: **Eviscerate Master at Arms** (League Starter).
- **Knight** (`2.69%` в Top-10 `poe.ninja`): механики Glory, Valour, Banners, `Honourbound` / `Oathsworn` (Shrine-баффы), `Esteemed Mentor` (`Summon Squire`) и `Glorious Entrance` (`Liberator's Chariot`). Подтверждённое 1.0-направление в `meta.md`: **Sandblast Knight** (Endgame).

## Проверенные семьи оружия и камней
- Оружие: **One Hand Sword / Two Hand Sword**, **Axe**, **Spear**, **Shield/Buckler** (в зависимости от выбранного гайда и Weapon Set).
- Типичные скиллы (всегда уточнять точные требования по оружию и теги через `node scripts/lookup.mjs gem`): скиллы мечей/атак и кровотечения/песка (`Eviscerate`, `Sandblast` — проверять актуальные названия и саппорты в `gems.json` и Maxroll гайдах), защитные persistent-баффы (Banner / Guard / Herald / Wind Dancer).

## Прогрессия по этапам
- **Кампания:** регулярное обновление основного оружия под высокий физ/элем DPS, закрытие Life и Elemental Resistances, ранняя синергия с первыми нодами `Master at Arms` (снижение требований к атрибутам оружия или Guard/Life) либо Glory/Valour у `Knight`.
- **Ранние карты:** кап 75% Elemental Resistances, баланс Armour + Evasion + Block/Guard, проверка совместимости саппортов и отсутствие просадок по Accuracy.
- **Эндгейм:** топ-оружие под выбранную специализацию (или связка двух Weapon Sets на `Master at Arms`), Chaos Resistance, оптимизация выбранного Warband/Weapon Mastery и джевелов.

## Типовые поломки Duelist
1. Неправильно настроенные Weapon Sets / несоответствие выбранной `Weapon Mastery` фактическому основному скиллу.
2. Низкая Accuracy при выходе на высокие тиры карт (промахи резко режут DPS и наложение Bleed/Impale).
3. Устаревшее оружие или отсутствие защитного слоя поверх голого Life (не использован Guard / Block / Armour+Evasion).
4. Для **Knight**: нестабильная генерация Glory/Valour на боссах — сверять ноды `Lead the Crusade` / `Honourbound` в `references/ascendancies.md`.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Основное оружие (Sword/Axe/Spear):** высокий pDPS/eDPS, `Attack Speed`, `Accuracy Rating`, `Critical Hit Chance` или Bleeding/Physical скейлинг, `+Level of Melee/Attack Skills`.
- **Shield / Armour:** гибрид `Armour + Evasion`, `Block Chance`, `maximum Life`, `Elemental Resistances`, `Chaos Resistance`.
- **Jewellery / Gloves:** flat Physical/Elemental Damage to Attacks, `Attack Speed`, `Life`, `Resistances`, недостающий `INT` для саппортов.
