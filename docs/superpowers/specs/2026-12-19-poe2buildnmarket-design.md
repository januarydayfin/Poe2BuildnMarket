# Дизайн проекта Poe2BuildnMarket

Дата: 2026-12-19
Статус: утверждён
Путь проекта: `/Users/krayman/Project/Poe2BuildnMarket`

---

## 1. Замысел и цель

`Poe2BuildnMarket` — отдельный локальный проект-рабочее пространство в OpenCode для планирования и починки билдов в **Path of Exile 2 (версия 1.0, лига Conquerors of Wraeclast, Softcore Trade)** в прямой связке с локальным рыночным MCP `poe2-trade`.

Проект решает два главных пользовательских сценария:

1. **Новый персонаж (планирование с нуля и по этапам):**
   - Пользователь выбирает класс (или описывает желаемый стиль игры) и получает актуальную картину меты 1.0 по классу и его возвышениям.
   - Консультант раскладывает выбранный билд: основные и вспомогательные навыки, совместимые саппорты и Spirit/Meta-камни, приоритеты развития дерева пассивок, требования к снаряжению по этапам (`кампания → ранние карты → эндгейм`) и конкретные фильтры/поиск подходящего шмота на рынке через `poe2-trade`.
2. **Починка существующего «сломанного» персонажа:**
   - Пользователь передаёт состояние своего персонажа через **код/XML из Path of Building 2** (или ссылку `pobb.in`) и/или **предметы, скопированные через `Ctrl+C` из игры**.
   - Консультант локально декодирует билд, выявляет корневые проблемы (резисты, пул защиты, Spirit, несовместимые/слабые саппорты, неэффективный маршрут по дереву, нехватка атрибутов, слабые слоты шмота), даёт пошаговый план перекачки и подбирает конкретные замены на рынке в рамках бюджета.

---

## 2. Цели, не-цели и анти-цели

### Цели
- **Полная изоляция проекта:** локальный `opencode.json` (подключающий `poe2-trade` MCP) и все скиллы PoE 2 в `.opencode/skills/` видны только внутри `Poe2BuildnMarket`.
- **Сохранность `poe2-trade-mcp`:** существующий проект `/Users/krayman/Project/poe2-trade-mcp`, расширение браузера и регистрация Native Messaging не модифицируются.
- **Фактическая точность под PoE 2 1.0:** классы, 27 возвышений, ноды дерева, камни, уники и stat ID рынка берутся из реальных данных `PathOfBuilding-PoE2` (1.0), а актуальная мета — из `maxroll.gg/poe2` и открытых метрик `poe.ninja`.
- **Отдельный скилл на каждый класс без дублирования общей логики:** 10 классовых скиллов (`poe2-<class>`) + 2 общих скилла (`poe2-character-audit`, `poe2-market-gear`).
- **Обновляемость под новые патчи/лиги:** единая команда `npm run sync` обновляет локальные индексы и автогенерируемые разделы скиллов, не затирая ручные заметки.

### Не-цели
- Собственный расчётчик DPS/EHP уровня движка Path of Building 2 (мы декодируем XML/статы, которые уже экспортирует PoB2, и анализируем структуру билда).
- Веб-интерфейс, десктопное приложение или бот.
- Отдельный второй MCP-сервер на старте (CLI-скрипты дают нужную функциональность проще; при желании позже их можно обернуть в MCP).
- Отдельные ветки меты под HC / SSF / Standard в первой версии (по умолчанию фокус — SC Trade `Conquerors of Wraeclast`; при явном запросе агент адаптирует рекомендации).
- Автоматическая покупка или телепортация в игре.

### Анти-цели (что считается провалом)
- Галлюцинации несуществующих камней, саппортов, возвышений или механик раннего доступа (0.1–0.3) вместо реальных данных 1.0.
- Запись MCP или скиллов в глобальный `~/.config/opencode/`.
- Поломка работы `/Users/krayman/Project/poe2-trade-mcp` или браузерного расширения.
- Выдумывание ID фильтров для `poe2-trade` вместо проверки через `get_filters` / локальный индекс `TradeSiteStats`.
- Вызов `teleport` без отдельной явной команды пользователя на конкретный показанный лот и проверки `check_listing`.

---

## 3. Ограничения и проверенные источники данных

### Окружение и OpenCode V2
- ОС: macOS; Node.js установлен (`/opt/homebrew/Cellar/node/26.0.0/bin/node`).
- `poe2-trade` MCP подключается в `/Users/krayman/Project/Poe2BuildnMarket/opencode.json` как локальный сервер:
  - `command`: `["/opt/homebrew/Cellar/node/26.0.0/bin/node", "/Users/krayman/Project/poe2-trade-mcp/dist/main.js"]`
  - `environment`: `{ "POE2_BROWSER": "extension" }`
  - Используется тот же локальный сокет `~/.poe2-trade-mcp/chrome.sock` (одновременно активный запрос ведёт один клиент — ограничение `BUSY` в `poe2-trade-mcp`).
- Проектные скиллы OpenCode V2 располагаются **только** в `.opencode/skills/<skill-id>/SKILL.md` (без обёрток в `.opencode/agents/`), где `skill-id` совпадает с именем директории (kebab-case), а вспомогательные материалы лежат рядом в `references/`. В OpenCode V2 такие скиллы вызываются пользователем напрямую через `@poe2-<class>` либо подгружаются агентом автоматически через инструмент `skill`.
- Язык клиента PoE 2: **английский** (решение пользователя) — `Ctrl+C` предметы приходят в английском формате PoE 2, без необходимости в RU→EN словаре.

### Проверенные внешние источники (по состоянию на 2026-12-19)
1. **`PathOfBuildingCommunity/PathOfBuilding-PoE2`** (GitHub raw, открыт напрямую, релиз `v0.26.0` под PoE 2 1.0):
   - `src/TreeData/1_0/tree.json` — все 10 классов, 27 возвышений, полный граф и описания всех узлов дерева пассивок 1.0.
   - `src/Data/Gems.lua` + `src/Data/Skills/*.lua` (связка через `grantedEffectId`) — все активные, Spirit/Meta и Support-камни 1.0, теги, требования по оружию/атрибутам, резервация Spirit, описания и правила совместимости саппортов (`skillTypes`, `requireSkillTypes`, `excludeSkillTypes`) *(решение дизайнера: забирать оба источника, чтобы валидация саппортов и Spirit была детерминированной)*.
   - `src/Data/TradeSiteStats.lua` — соответствие модификаторов ID фильтров PoE 2 Trade.
   - `src/Data/Uniques/*.lua` — база уникальных предметов 1.0.
2. **`maxroll.gg/poe2/build-guides`** (открытый SSR HTML):
   - Актуальные гайды под `Conquerors of Wraeclast 1.0` с тегами `Leveling`, `League Starter`, `Endgame`, привязкой к классам/возвышениям, автором, датой обновления и прямыми URL.
   - Детали конкретного гайда агент при необходимости дочитывает точечно через `webfetch`.
3. **`poe.ninja`** (частично открытый API):
   - `https://poe.ninja/poe2/api/data/index-state` — открыт (список актуальных лиг).
   - `https://poe.ninja/poe2/api/data/build-index-state` — открыт (общее число билдов и топ-10 долей/трендов возвышений).
   - **Ограничение:** детальный поиск `/api/protected/poe2/builds/{version}/search` закрыт Cloudflare (`403` для прямых HTTP-запросов). Скрипт `sync` **не** зависит от этого закрытого эндпоинта.
4. **`poe2db.tw/us/Gems`** (открытый HTML) — резервный справочник для точечной проверки описаний камней и механик через `webfetch`.

---

## 4. Рассмотренные подходы (Approaches)

| Подход | Суть | Компромиссы | Решение |
|---|---|---|---|
| **A. 10 классовых скиллов + 2 общих + CLI-скрипты и локальная база** | Отдельный скилл `.opencode/skills/poe2-<class>/` на каждый из 10 классов 1.0; общие `poe2-character-audit` и `poe2-market-gear`; CLI-утилиты `sync`, `decode-pob`, `parse-item`, `lookup` + кэш `data/generated/`. | 12 скиллов в списке проекта; пошаговые детали редких билдов добираются из веба при необходимости. Зато прямое `@poe2-<class>`, нет дублирования логики PoB2/рынка, простое обновление `npm run sync`. | **Выбран пользователем** |
| **B. 2 общих скилла + папка markdown-файлов классов** | Один универсальный `poe2-build-advisor` + `poe2-market-gear`, классы лежат в `knowledge/classes/*.md`. | Меньше скиллов в списке OpenCode, но нет явного вызова `@poe2-<class>` и хуже изоляция правил по классам. | Отклонён |
| **C. 10 тонких классовых скиллов + второй локальный MCP-сервер (`poe2-kb`)** | Вынести `decode_pob2`, `lookup_gem`, `lookup_passive`, `get_class_meta` в отдельный MCP-сервер. | Строгие типизированные инструменты, но заметно больше кода, отладки и поддержки на старте; CLI-скрипты из подхода A позже легко обернуть в MCP при необходимости. | Отклонён |

---

## 5. Архитектура проекта

### 5.1. Структура файлов `/Users/krayman/Project/Poe2BuildnMarket`

```text
Poe2BuildnMarket/
├── opencode.json                    # Локальное подключение poe2-trade MCP
├── AGENTS.md                        # Правила работы проекта, маршрутизация скиллов, безопасность Trade
├── package.json                     # Скрипты: sync, decode-pob, parse-item, lookup, test
├── .gitignore
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-12-19-poe2buildnmarket-design.md
├── data/
│   ├── manifest.json                # Версия PoB2, лига, дата последнего синка, счётчики
│   └── generated/                   # Нормализованные компактные JSON-индексы (обновляются sync)
│       ├── classes.json             # 10 классов, 27 возвышений, стартовые статы
│       ├── tree-nodes.json          # Map nodeId -> { name, type, ascendancy, stats }
│       ├── gems.json                # Активные, Spirit/Meta и Support-камни, теги, требования
│       ├── uniques.json             # Уники 1.0 (название, база, слот, свойства)
│       ├── trade-stats.json         # Индекс TradeSiteStats для маппинга модов -> filter id
│       ├── meta-guides.json         # Спарсенные гайды Maxroll 1.0 по классам/возвышениям
│       └── ninja-stats.json         # Активная лига и доли/тренды возвышений с poe.ninja
├── scripts/
│   ├── sync.mjs                     # Скачивание источников -> data/generated + обновление references/
│   ├── decode-pob.mjs               # Декодер PoB2 share code / pobb.in URL / XML + обогащение деревом
│   ├── parse-item.mjs               # Парсер Ctrl+C текста предмета из PoE 2
│   ├── lookup.mjs                   # CLI-поиск по gems / tree / uniques / trade-stats
│   └── lib/                         # Вспомогательные модули парсинга (Lua, Maxroll, PoB2, Ctrl+C)
├── tests/                           # Тесты на декодер PoB2, парсер Ctrl+C, lookup и парсеры sync
└── .opencode/
    └── skills/
        ├── poe2-character-audit/
        │   └── SKILL.md
        ├── poe2-market-gear/
        │   └── SKILL.md
        ├── poe2-warrior/
        │   ├── SKILL.md
        │   └── references/
        │       ├── ascendancies.md  # Автогенерируется sync из tree.json 1.0
        │       ├── meta.md          # Автогенерируется sync из Maxroll + poe.ninja
        │       └── archetypes.md    # Курируемый слой (НЕ перезаписывается sync)
        ├── poe2-ranger/             # Аналогичная структура
        ├── poe2-huntress/
        ├── poe2-duelist/
        ├── poe2-mercenary/
        ├── poe2-druid/
        ├── poe2-witch/
        ├── poe2-sorceress/
        ├── poe2-shadow/
        └── poe2-monk/
```

### 5.2. 10 классов и 27 возвышений PoE 2 1.0 (источник: `TreeData/1_0/tree.json`)

| Skill ID | Класс | Возвышения 1.0 |
|---|---|---|
| `poe2-warrior` | Warrior | Titan, Warbringer, Smith of Kitava |
| `poe2-ranger` | Ranger | Deadeye, Pathfinder |
| `poe2-huntress` | Huntress | Amazon, Spirit Walker, Ritualist |
| `poe2-duelist` | Duelist | Master at Arms, Knight |
| `poe2-mercenary` | Mercenary | Tactician, Witchhunter, Gemling Legionnaire |
| `poe2-druid` | Druid | Oracle, Shaman |
| `poe2-witch` | Witch | Infernalist, Blood Mage, Lich (Abyssal Lich) |
| `poe2-sorceress` | Sorceress | Stormweaver, Chronomancer, Disciple of Varashta |
| `poe2-shadow` | Shadow | Assassin, Infiltrator |
| `poe2-monk` | Monk | Martial Artist, Invoker, Acolyte of Chayula |

### 5.3. Разделение ответственности скиллов

#### Классовые скиллы (`poe2-<class>`)
Каждый классовый скилл отвечает за:
- Знание своих возвышений и их точных нод (`references/ascendancies.md`).
- Знание актуальной меты 1.0 по классу (`references/meta.md` + `references/archetypes.md`).
  - `references/archetypes.md` — **компактный курируемый скелет** (решение пользователя): опирается строго на факты PoB2 1.0 (идентичность возвышений, семьи оружия/камней, базовые приоритеты защиты и статов, пресеты категорий/фильтров рынка) и ссылается на проверенные гайды из `references/meta.md`.
  - Если пользователю нужна пошаговая прокачка по актам или детальная раскладка конкретного гайда, `SKILL.md` предписывает агенту точечно загрузить соответствующий URL из `references/meta.md` через `webfetch` (а при нехватке данных по механике — проверить `poe2db.tw`).
  - Для редких/новых возвышений 1.0, у которых пока нет проверенных 1.0-гайдов в `meta.md`, `archetypes.md` **явно помечает** «проверенных 1.0-гайдов пока нет» и описывает только подтверждённую механику нод возвышения из `tree.json` без выдумывания меты.
- Проверку существования, резервации Spirit, ограничений по оружию и совместимости саппортов через `node scripts/lookup.mjs` перед выдачей рекомендаций.
- Координацию с `poe2-character-audit` (если пользователь пришёл чинить существующего персонажа) и `poe2-market-gear` (когда нужно собрать фильтры и найти конкретные предметы на рынке).

#### Общий скилл `poe2-character-audit`
Отвечает за диагностику существующего персонажа:
- Принимает на вход любой из форматов:
  1. PoB2 share code (base64url + zlib);
  2. ссылку `https://pobb.in/<id>` (скрипт запрашивает raw-код `https://pobb.in/<id>/raw`);
  3. локальный `.xml` файл экспорта PoB2;
  4. один или несколько предметов, скопированных `Ctrl+C` из игры (в сочетании с текстовым описанием/скриншотами).
- Запускает `node scripts/decode-pob.mjs` и/или `node scripts/parse-item.mjs`.
- Прогоняет структурированный аудит по приоритетам:
  1. **Критичные поломки выживаемости:** просадка Elemental/Chaos резистов, низкий пул Life/ES/Guard, отсутствие защитного слоя (Armour/Evasion/Block/Es), нехватка recovery.
  2. **Критичные поломки механики и камней:** несоответствие оружия скиллу, неработающие/слабые саппорты, неэффективный расход Spirit, незаполненные линки, конфликт ключевых нод/уников.
  3. **Дерево пассивок и атрибуты:** лишний тревел, пропущенные ключевые нотаблы/кластеры возвышения, перекос атрибутов.
  4. **Слабые слоты снаряжения:** ранжированный список слотов от максимального прироста за минимальную цену к дорогим эндгейм-апгрейдам.
- Выдаёт конкретный план починки: «1) что переключить в камнях бесплатно/дёшево, 2) какие ноды респекнуть (точные названия из дерева 1.0), 3) какие 2–3 слота купить первыми в бюджете» — и передаёт список целевых слотов в `poe2-market-gear`.

#### Общий скилл `poe2-market-gear`
Отвечает за связку «потребности билда → рынок `poe2-trade`»:
- Работает строго с инструментами `poe2-trade` MCP последовательно (без параллельного штурма и без ретрай-циклов при `RATE_LIMITED`).
- Перед поиском проверяет `check_auth` → `SIGNED_IN` и выбирает актуальную лигу через `get_leagues` (по умолчанию `Conquerors of Wraeclast`, не полагаясь на порядок списка).
- Переводит требуемые статы билда в реальные `filter id` через `node scripts/lookup.mjs stat ...` и подтверждает через `get_filters` в `poe2-trade` (никогда не выдумывает ID).
- Разделяет обязательные условия (`required` — например, резисты, минимальный DPS/уровень, база/категория) и желательные (`preferred` — для локального ранжирования), учитывает `lvl` (требуемый уровень персонажа) vs `ilvl`, атрибуты и бюджет пользователя.
- Формирует понятную выдачу: готовые параметры фильтров (чтобы пользователь мог и сам открыть/подкрутить) + конкретные найденные лоты с ценой, валютой, требованиями, плюсами/минусами для билда и сохранённым `ref`.
- Строгие правила безопасности (наследуются из `poe2-trade-mcp`): никакой самовольной смены бюджета/лиги, `teleport` только после отдельной явной команды на конкретный показанный лот и повторной проверки `check_listing`, покупка всегда за пользователем.

---

## 6. Ключевые технические механизмы

### 6.1. `scripts/sync.mjs`
- Скачивает данные `PathOfBuilding-PoE2` (ветка `dev` или указанный тег, по умолчанию фиксируется commit SHA / release tag в `data/manifest.json`):
  - `src/TreeData/1_0/tree.json` → `data/generated/classes.json`, `data/generated/tree-nodes.json`, а также `references/ascendancies.md` для всех 10 классов.
  - `src/Data/Gems.lua` + `src/Data/Skills/*.lua` (связанные через `grantedEffectId`) → `data/generated/gems.json` (имя, тип Active/Support/Spirit, `gemFamily`, теги, требования по уровню/атрибутам/оружию, резервация Spirit, описание, `skillTypes`, `requireSkillTypes`, `excludeSkillTypes`).
  - `src/Data/TradeSiteStats.lua` → `data/generated/trade-stats.json`.
  - `src/Data/Uniques/*.lua` → `data/generated/uniques.json`.
- Скачивает `https://poe.ninja/poe2/api/data/index-state` и `build-index-state` → `data/generated/ninja-stats.json`.
- Скачивает `https://maxroll.gg/poe2/build-guides` → парсит список гайдов (название, URL, класс/возвышение, патч, теги `Leveling`/`League Starter`/`Endgame`, автор, дата) → `data/generated/meta-guides.json`, фильтрует актуальные 1.0 (и помечает более старые патч-теги, если для какого-то возвышения 1.0-гайдов пока мало) → генерирует `references/meta.md` для каждого из 10 классовых скиллов.
- **Идемпотентность и безопасность ручных правок:** `sync.mjs` перезаписывает ТОЛЬКО `data/generated/*`, `data/manifest.json` и файлы `references/ascendancies.md` + `references/meta.md` (с явной шапкой `<!-- AUTO-GENERATED by npm run sync -->`). Файлы `SKILL.md` и `references/archetypes.md` при повторном запуске `sync` не затираются.
- **Устойчивость к сбоям сети:** если один из внешних источников временно недоступен (например, `maxroll.gg` или `poe.ninja`), скрипт явно сообщает об ошибке по конкретному источнику и не затирает ранее сохранённый валидный кэш пустыми файлами.

### 6.2. `scripts/decode-pob.mjs`
- Принимает флаг/аргумент: `--code <base64>`, `--url <https://pobb.in/...>`, `--file <path.xml|path.txt>` или чтение из `stdin`.
- Декодирует base64url (`-` → `+`, `_` → `/`) → `zlib.inflateSync` → XML.
- Извлекает:
  - `build`: `className`, `ascendClassName`, `level`, `mainSocketGroup`, `bandit` / квестовые бонусы (если есть), ключевые `<PlayerStat>` (Life, EnergyShield, Armour, Evasion, Fire/Cold/Lightning/Chaos Resist, Spirit, Str/Dex/Int, FullDPS / TotalDPS — если присутствуют в XML).
  - `tree`: версия дерева, список выделенных нод, обогащённый через `data/generated/tree-nodes.json` в категории: `ascendancyNodes`, `keystones`, `notables`, `jewelSockets`, `smallNodesCount`, `unknownNodeIds`.
  - `skills`: все группы камней (активные + саппорты, уровень, качество, `enabled`, пометка `isMainGroup`).
  - `items`: активный набор слотов (Weapon 1/2, Helmet, Body Armour, Gloves, Boots, Amulet, Ring 1/2, Belt, Flasks, Charms, Jewels) с распарсенными свойствами каждого предмета.
- Выводит компактный JSON (или `--format md` для удобного чтения агентом).

### 6.3. `scripts/parse-item.mjs`
- Принимает сырой текст из `Ctrl+C` **английского клиента PoE 2** (clipboard format с разделителями `--------`) через `--file` или `stdin`.
- Извлекает: `itemClass`, `rarity`, `name`, `baseType`, `itemLevel`, `requirements` (`level`, `str`, `dex`, `int`), `sockets`/`runes`, `properties` (Armour/Evasion/ES, Physical/Elemental Damage, APS, Crit, вычисленный pDPS/eDPS/totalDPS для оружия), `implicits`, `enchantMods`, `explicits`, `corrupted`/`fractured`/`desecrated` флаги.

### 6.4. `scripts/lookup.mjs`
- Подкоманды для экономного доступа к `data/generated/` без загрузки мегабайтных JSON в контекст:
  - `lookup.mjs gem <query>` — поиск камня/саппорта по имени или тегу (с выводом требований по оружию, Spirit и описания).
  - `lookup.mjs compat <skill> <support>` — детерминированная проверка совместимости саппорта с активным/Spirit-скиллом по `skillTypes` / `requireSkillTypes` / `excludeSkillTypes` из `Skills/*.lua`.
  - `lookup.mjs node <query>` — поиск ноды дерева пассивок по имени, возвышению или эффекту.
  - `lookup.mjs unique <query>` — поиск уника 1.0.
  - `lookup.mjs stat <query>` — поиск `TradeSiteStats` ID по тексту модификатора.
  - `lookup.mjs class <className>` — краткая сводка по классу, возвышениям и мете.

---

## 7. Приёмка и критерии готовности

Проект считается готовым, когда:
1. Создан `/Users/krayman/Project/Poe2BuildnMarket` с локальным git-репозиторием, `opencode.json`, `AGENTS.md` и структурой скиллов.
2. `npm run sync` успешно отрабатывает на живых источниках (PoB2 1.0 `tree.json` / `Gems.lua` + `Skills/*.lua` / `TradeSiteStats.lua` / `Uniques`, `poe.ninja`, `maxroll.gg`), заполняет `data/generated/` и генерирует непустые `references/ascendancies.md` и `references/meta.md` для всех 10 классов.
3. Все 10 классовых скиллов (`poe2-warrior` … `poe2-monk`) имеют осмысленные `SKILL.md` (с инструкцией дочитывать детали гайдов Maxroll через `webfetch`) и компактные стартовые `references/archetypes.md`, опирающиеся строго на факты PoB2 1.0 (с честной пометкой там, где 1.0-гайдов ещё нет).
4. `poe2-character-audit` и `poe2-market-gear` полностью оформлены и согласованы с CLI-скриптами и инструментами `poe2-trade` MCP.
5. `npm test` проходит: покрыты тестами `decode-pob.mjs` (PoB2 share code + XML + обогащение деревом + `pobb.in` парсинг URL), `parse-item.mjs` (реальные английские PoE 2 `Ctrl+C` примеры оружия, брони и бижутерии), `lookup.mjs` (включая `compat`) и ключевые парсеры `sync.mjs` (включая `Gems.lua` + `Skills/*.lua`).
6. Подтверждена изоляция:
   - `~/.config/opencode/` не изменён;
   - `/Users/krayman/Project/poe2-trade-mcp` не изменён;
   - `Poe2BuildnMarket/opencode.json` валиден и ссылается на `/Users/krayman/Project/poe2-trade-mcp/dist/main.js`.

---

## 8. Что оставлено на усмотрение исполнителя (Builder)

- Выбор конкретной библиотеки для разбора XML в `decode-pob.mjs` (например, `fast-xml-parser` или минимальный парсер) и реализация разбора Lua-таблиц для `Gems.lua` / `TradeSiteStats.lua` / `Uniques/*.lua`.
- Точные схемы полей внутри `data/generated/*.json` (главное — компактность и полная совместимость с `decode-pob.mjs` и `lookup.mjs`).
- Способ извлечения карточек гайдов из HTML `maxroll.gg/poe2/build-guides` (HTML-парсинг / встроенный JSON-payload страницы, если присутствует).
- Форматирование вывода `lookup.mjs` и `decode-pob.mjs` (компактный JSON и/или Markdown, удобный для чтения агентом).
- Инициализация локального `git init` в `Poe2BuildnMarket` с `.gitignore` и начальными коммитами (решение дизайнера: использовать локальный git, в `.gitignore` убрать `node_modules/` и временные файлы, а `data/generated/` закоммитить как рабочий снимок 1.0).
