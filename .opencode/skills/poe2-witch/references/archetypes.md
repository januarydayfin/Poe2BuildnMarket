# Witch — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 7 / DEX 7 / INT 15**, верхний (Intelligence) сектор дерева.
- Сильные стороны: призыв миньонов (армии скелетов/магов/гончих), Chaos DoT (Essence Drain / Contagion), Curses, Energy Shield и скейлинг через Life/Spirit/Power Charges.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Infernalist** (`5.97%` в Top-10 `poe.ninja`): `Loyal Pack` (дополнительные Infernal Hounds), резервация Life в Spirit/демон-формы, сильная база под миньонов. Подтверждённое 1.0-направление в `meta.md`: **Minion Army Infernalist**.
- **Blood Mage** (`2.97%` в Top-10 `poe.ninja`): `Sanguimancy` (заклинания тратят Life равный стоимости Mana), `Vitality Siphon` (Spell Life Leech), скейлинг Crit и Life. **Проверенных 1.0-гайдов Maxroll пока нет** — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.
- **Lich**: бесконечные проклятия (`Incessant Cacophony`), Unholy Might от маны (`Blackened Heart`), `Price of Power` (потребление Power Charges ради +40% more Damage), высокий Energy Shield. Подтверждённые 1.0-направления в `meta.md`: **Essence Drain Lich** (leveling), **Minion Army Lich**, **Lightning Minion Lich**.
- **Abyssal Lich** *(альтернативная форма для Lich в `tree.json` 1.0)*: **проверенных 1.0-гайдов пока нет** — проверять актуальные узлы в `references/ascendancies.md` и через `webfetch`.

## Проверенные семьи оружия и камней
- Оружие: **Sceptre + Shield/Focus** (миньоны — главный источник Spirit и `+Level to Minion Skills`), **Wand + Focus / Staff** (Essence Drain / Chaos / Blood Mage Spell).
- Типичные активные/Spirit-камни (проверять через `node scripts/lookup.mjs gem`): `Essence Drain`, `Contagion`, `Despair`, `Unearth`, `Raise Zombie`, `Detonate Dead`, скелеты-миньоны (Arsonist/Sniper/Storm Mage/Cleric и др.), `Grim Feast` / `Discipline` / ауры Скипетра.

## Прогрессия по этапам
- **Кампания:** для миньонов — Скипетр с максимальным `Spirit` и `+Level to Minion Skills` + броня/амулет со Spirit; для Essence Drain Lich — Wand/Focus с `+Level to Chaos/Spell Skills` и Cast Speed.
- **Ранние карты:** кап 75% Elemental Resistances, перевод выживаемости в большой пул Energy Shield (+ Life / Grim Feast / Block со щитом), проверка точного бюджета Spirit под всех призванных миньонов.
- **Эндгейм:** `+Level to Minion/Chaos/Spell Skills` на всех возможных слотах (Sceptre/Wand, Amulet, Helmet, Focus), Chaos Resistance, высокий ES на броне/шлеме/щите.

## Типовые поломки Witch
1. **Minion-билды без `+Level to Minion Skills`** (в PoE 2 уровни камней — главный мультипликатор жизни и урона миньонов) или без Spirit на Скипетре/броне/амулете.
2. **Blood Mage**: взятая `Sanguimancy` без достаточного Life Recovery / `Vitality Siphon` — персонаж убивает сам себя кастами.
3. Незакрытые резисты и слишком тонкий Energy Shield на белых/жёлтых картах.
4. Неправильное распределение Spirit (слишком много дорогих persistent-аур, из-за чего не хватает Spirit на саму армию миньонов).

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Sceptre (миньоны):** высокий `Spirit` (или `increased Spirit`), `+Level of all Minion Skills`, `Allies in your Presence deal increased Damage`.
- **Wand / Focus (Chaos/Spell):** `+Level of all Chaos/Spell Skills`, `increased Spell/Chaos Damage`, `Cast Speed`, `Energy Shield`.
- **Helmet / Body Armour / Amulet:** `+Level of all Minion Skills` (шлем/амулет), `+Spirit` (броня/амулет), высокий `Energy Shield`, `maximum Life`, `Elemental/Chaos Resistances`.
