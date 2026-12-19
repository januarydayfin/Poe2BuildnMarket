# Poe2BuildnMarket

Изолированное рабочее пространство для ИИ-агентов (OpenCode / Claude Code) по **Path of Exile 2 (версия 1.0, лига Conquerors of Wraeclast, Softcore Trade)**: планирование новых персонажей, починка сломанных билдов через Path of Building 2 и `Ctrl+C`, а также живой подбор снаряжения на рынке через локальный MCP-сервер.

> **Быстрая установка через ИИ-агента:** откройте OpenCode или Claude Code, передайте агенту ссылку на этот репозиторий (`https://github.com/januarydayfin/Poe2BuildnMarket`) и скажите:
> **«Установи этот набор скиллов и mcp по инструкции из `docs/agent-install.md`»**

---

## Связанный MCP-сервер для рынка: `poe2-trade-mcp`

Живой поиск лотов, проверка фильтров Trade, просмотр предметов и телепортация по явной команде работают через отдельный опциональный MCP-сервер (репозиторий закрытый, доступ выдаётся отдельно; все 10 классовых скиллов, аудит PoB2/`Ctrl+C`, `lookup` и `sync` работают и без него):

- **Репозиторий MCP:** **[https://github.com/januarydayfin/poe2-trade-mcp](https://github.com/januarydayfin/poe2-trade-mcp)** *(приватный)*
- **Как устроен:** локальный Node.js MCP-сервер общается с расширением вашего браузера (`Chrome`, `Brave`, `Edge`, `Vivaldi`, `Chromium`) через Native Messaging (`~/.poe2-trade-mcp/chrome.sock` на macOS и Named Pipe `\\.\pipe\poe2-trade-mcp-…` на Windows).
- **Безопасность:** вход на `pathofexile.com/trade2` и прохождение проверок сайта владелец делает вручную в своём браузере; cookies/пароли/токены агенту не передаются; покупка всегда остаётся за игроком, а `teleport` допустим только после отдельной явной команды на конкретный показанный лот и повторной проверки `check_listing`.
- **Изоляция:** в `Poe2BuildnMarket` конфиг `opencode.json` (или `.mcp.json`) создаётся **локально внутри папки проекта** командой `npm run configure-mcp` (и добавлен в `.gitignore`), поэтому ни скиллы PoE 2, ни `poe2-trade` не засоряют ваши остальные проекты.

**[Подробная инструкция по установке скиллов и MCP для ИИ-агента](docs/agent-install.md)** · **[Правила проекта для агента](AGENTS.md)**

---

## Что внутри набора скиллов (`.opencode/skills/`)

### 2 общих скилла
| Skill ID | Назначение |
|---|---|
| `poe2-character-audit` | Декодирование кода PoB2 / ссылки `pobb.in` / XML и английских предметов `Ctrl+C`, приоритетная диагностика сломанного билда (выживаемость → камни/саппорты/Spirit → дерево → слоты шмота) и план перекачки |
| `poe2-market-gear` | Перевод потребностей билда в реальные `stat id` (`scripts/lookup.mjs stat` + `get_filters`), живой поиск в `poe2-trade` с учётом бюджета, `lvl` и атрибутов, строгое соблюдение правил безопасности |

### 10 классовых скиллов PoE 2 1.0
Каждый классовый скилл включает `SKILL.md` и папку `references/`:
- `ascendancies.md` — автогенерируемые точные ноды возвышений из `PathOfBuilding-PoE2` (`1_0/tree.json`);
- `meta.md` — автогенерируемый срез 1.0-гайдов Maxroll и открытой статистики `poe.ninja`;
- `archetypes.md` — курируемый слой (не затирается при `npm run sync`).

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

---

## Локальные CLI-инструменты

```bash
npm run configure-mcp -- --mcp-dir ../poe2-trade-mcp --client opencode
npm run sync                                       # обновить данные 1.0 (PoB2 + Maxroll + poe.ninja)
npm run lookup -- gem "Herald of Ash"              # найти камень, теги, требования и Spirit
npm run lookup -- compat "Tempest Bell" "Ancestral Call I"  # проверить RPN-совместимость саппорта
npm run lookup -- node "Hulking Form"              # найти ноду дерева пассивок 1.0
npm run lookup -- stat "maximum Life"              # найти TradeSiteStats ID для фильтров рынка
npm run lookup -- class duelist                    # сводка по классу, возвышениям и 1.0-гайдам
npm run decode-pob -- --url "https://pobb.in/<id>" --format md
npm run parse-item -- --file item.txt              # разобрать английский Ctrl+C предмет
npm test                                           # прогнать все тесты
```

## Источники данных и дисклеймер

- Неофициальный фанатский инструмент сообщества, не аффилирован и не одобрен Grinding Gear Games. Все торговые марки и игровые данные Path of Exile 2 принадлежат Grinding Gear Games.
- Данные версии 1.0 синхронизируются из открытых источников: [PathOfBuildingCommunity/PathOfBuilding-PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), открытого индекса [poe.ninja](https://poe.ninja/poe2/builds) и каталога гайдов [maxroll.gg/poe2](https://maxroll.gg/poe2/build-guides).
- Локальные конфигурации (`opencode.json`, `.mcp.json`) и резервные копии `.bak-*` игнорируются Git — не отправляйте их в репозиторий.
