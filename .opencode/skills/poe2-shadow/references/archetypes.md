# Shadow — архетипы, прогрессия и рынок (PoE 2 1.0)

## Идентичность класса
- Стартовые атрибуты: **STR 7 / DEX 11 / INT 11**, верхне-правый гибридный (Dexterity/Intelligence) сектор дерева.
- Сильные стороны: один из лидеров меты 1.0 (`Infiltrator` ~10% и `Assassin` ~4.5% в Top-10 `poe.ninja`), Traps, Daggers, Evasion + Energy Shield / Runic Ward, Crit, Poison/Impale/Chaos и механики Shades/Darkness.

## Возвышения 1.0 (строго по `references/ascendancies.md` и `references/meta.md`)
- **Infiltrator** (`9.99%` в Top-10 `poe.ninja`): ловушки (Traps), Shades (`Perfect Crime` переводит 20% урона от ударов в ближайшего Shade), `Runic Ward`, Blind и Impale. Подтверждённые 1.0-направления в `meta.md`: **Freezing Trap Infiltrator**, **Shrapnel and Dart Trap Infiltrator** (+ общий **The Dagger Shadow Leveling Guide**).
- **Assassin** (`4.48%` в Top-10 `poe.ninja`): `Prospero's Blade` (`Soul Contracts`), `Into the Shadows`, усиление Darkness, `Reaper's Touch` за убийство Rare/Unique. **Проверенных 1.0-гайдов Maxroll пока нет** — опираться на механику нод из `references/ascendancies.md` и проверять свежие гайды через `webfetch`.

## Проверенные семьи оружия и камней
- Оружие: **Trap Tool / Dagger + Focus/Shield** (для Infiltrator Traps и Dagger Shadow leveling; проверять точные `weaponRequirements` каждого камня через `node scripts/lookup.mjs gem`).
- Типичные скиллы (проверять теги и совместимость через `node scripts/lookup.mjs gem` / `compat`): `Freezing Trap`, `Shrapnel Trap`, `Dart Traps`, кинжальные атаки и защитные persistent-баффы (`Wind Dancer`, `Ghost Dance` и др.).

## Прогрессия по этапам
- **Кампания:** Dagger Shadow leveling или ранний переход в Traps; фокус на свежее оружие/Trap-инструмент, Movement Speed и базовые резисты.
- **Ранние карты:** кап 75% Elemental Resistances, гибрид **Evasion + Energy Shield** (и `Runic Ward` / `Perfect Crime` на Infiltrator), комфортная скорость броска/срабатывания ловушек и реген маны.
- **Эндгейм:** топ-оружие/Trap Tool с `+Level to Trap/Projectile/Cold/Physical Skills` и Crit, высокий Evasion + ES, Chaos Resistance, тонкая настройка саппортов ловушек (учитывать `excludeSkillTypes` для Trap/Proxy!).

## Типовые поломки Shadow
1. Попытка вставить в ловушки саппорты с `excludeSkillTypes: UsedByProxy` — они просто не работают на Traps (всегда проверять `node scripts/lookup.mjs compat`).
2. Один голый Evasion без Energy Shield / Life / `Runic Ward` → случайный пропущенный удар ваншотит.
3. Устаревшее оружие/Trap-база или нехватка маны при спаме ловушек на боссах.
4. Для **Assassin**: несогласованность между `Darkness` и резервацией Spirit — проверять конкретные ноды в `references/ascendancies.md`.

## Стартовые пресеты фильтров рынка (подтверждать через `lookup.mjs stat` + `get_filters`)
- **Dagger / Trap weapon:** `+Level to Trap/Attack/Spell Skills` (по тегам основного камня), высокий DPS или Spell/Trap Damage, Crit Chance, Attack/Trap Throwing Speed.
- **Body Armour / Helmet / Boots:** гибрид `Evasion + Energy Shield`, `maximum Life`, `Elemental Resistances`, `Chaos Resistance`, Movement Speed (ботинки).
- **Jewellery / Gloves:** Crit Chance / Crit Damage Bonus, flat Damage / `+Level`, Mana Regen, Resistances.
