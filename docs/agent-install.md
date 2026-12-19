# Инструкция для ИИ-агента по установке Poe2BuildnMarket и poe2-trade MCP

Эта инструкция предназначена для ИИ-агента (OpenCode / Claude Code). Когда пользователь говорит **«Установи этот набор скиллов и mcp»** (или аналогичную команду), выполняй шаги ниже строго по порядку, не пропуская проверки и границы безопасности.

## Компоненты системы

Установка разворачивает два соседних локальных репозитория в одной выбранной родительской папке (например, `~/Projects` на macOS или `C:\Projects` на Windows):

1. **`poe2-trade-mcp`** — локальный MCP-сервер + расширение браузера для PoE 2 Trade:
   `https://github.com/januarydayfin/poe2-trade-mcp.git`
2. **`Poe2BuildnMarket`** — изолированное рабочее пространство с 12 скиллами (10 классовых + `poe2-character-audit` + `poe2-market-gear`), локальной базой PoE 2 1.0 и CLI-утилитами (`sync`, `lookup`, `decode-pob`, `parse-item`, `configure-mcp`):
   `https://github.com/januarydayfin/Poe2BuildnMarket.git`

### Главный принцип изоляции
- **НЕ** устанавливай скиллы и `poe2-trade` в глобальные каталоги (`~/.config/opencode/` или `~/.claude/`), если пользователь прямо об этом не попросил.
- Локальный конфиг MCP (`opencode.json` или `.mcp.json`) создаётся **только внутри папки `Poe2BuildnMarket`** и игнорируется Git (`.gitignore`).

---

## Шаг 0. Проверь окружение и уточни 3 параметра

1. Проверь доступность инструментов:
   - `git --version`
   - `node --version` (требуется Node.js 20+, в идеале LTS / 22+ / 26+)
   - `npm --version`
2. Определи ОС:
   - **macOS** — команды выполняются в `zsh`/`bash`, установщик MCP: `./setup.sh`.
   - **Windows** — **критично:** используй **нативный PowerShell** и нативный OpenCode для Windows (OpenCode Desktop или `npm install -g @opencode/cli`), **НЕ WSL**! Внутри WSL клиент не увидит Windows Named Pipe `\\.\pipe\poe2-trade-mcp-…` браузера. Установщик MCP: `.\setup.cmd`.
3. Если пользователь ещё не указал, уточни:
   - **Браузер:** `chrome`, `brave`, `edge`, `vivaldi` или `chromium`.
   - **ИИ-клиент:** `opencode` (рекомендуется) или `claude-code`.
   - **Родительскую папку** для клонирования (если `Poe2BuildnMarket` уже склонирован — ставь `poe2-trade-mcp` рядом, в `../poe2-trade-mcp`).

---

## Шаг 1. Клонируй и установи `poe2-trade-mcp`

1. Проверь, есть ли уже локальная копия `poe2-trade-mcp` рядом с `Poe2BuildnMarket`. Если нет — склонируй:
   ```sh
   git clone https://github.com/januarydayfin/poe2-trade-mcp.git
   ```
2. Перейди в `poe2-trade-mcp` и сначала выполни **проверку без записи** (подставь выбранные `<browser>` и `<client>`):
   - macOS:
     ```sh
     ./setup.sh --check brave opencode
     ```
   - Windows (PowerShell):
     ```powershell
     .\setup.cmd --check brave opencode
     ```
3. **Запуск установщика:**
   - **Правила безопасности:**
     - НЕ редактируй ID расширения и пути в `src/native.ts`.
     - НЕ подставляй согласие `y` автоматически — подтверждение записи и сверка ID расширения всегда остаются за владельцем!
   - Если у тебя есть интерактивный терминал или пользователь запускает сам, попроси выполнить:
     - macOS: `./setup.sh <browser> <client>`
     - Windows (PowerShell): `.\setup.cmd <browser> <client>`
   - Во время установки передай владельцу краткую пошаговую инструкцию для браузера:
     1. Открыть страницу расширений (`chrome://extensions`, `brave://extensions`, `edge://extensions` или `vivaldi://extensions`).
     2. Включить **Режим разработчика** (Developer mode) → нажать **Загрузить распакованное расширение** (Load unpacked) → выбрать папку `poe2-trade-mcp/extension`.
     3. Скопировать **фактический ID** с карточки расширения в браузере (если совпадает с предложенным установщиком — нажать `Enter`) и подтвердить запись настроек (`y`).
     4. Установщик сам выполнит `npm ci` + `npm run build`, создаст лаунчер и зарегистрирует Native Messaging (на macOS — в `~/Library/Application Support/<Browser>/NativeMessagingHosts/local.poe2_trade.json`, на Windows — манифест + ключ реестра `HKCU` без прав администратора).
4. После завершения установщика повтори `--check` и убедись, что:
   - `poe2-trade-mcp/dist/main.js` собран и существует;
   - все проверки файлов (и ключа `HKCU` на Windows) зелёные.

---

## Шаг 2. Клонируй и настрой `Poe2BuildnMarket`

1. Если `Poe2BuildnMarket` ещё не склонирован, склонируй рядом с `poe2-trade-mcp`:
   ```sh
   git clone https://github.com/januarydayfin/Poe2BuildnMarket.git
   cd Poe2BuildnMarket
   ```
2. Установи зависимости Node.js (в проекте только один лёгкий пакет `fast-xml-parser`):
   ```sh
   npm ci
   ```
   *(Если `package-lock.json` отсутствует, используй `npm install`.)*
3. Подключи локальный `poe2-trade` MCP внутри `Poe2BuildnMarket` скриптом `configure-mcp`:
   - Для **OpenCode**:
     ```sh
     npm run configure-mcp -- --mcp-dir ../poe2-trade-mcp --client opencode
     ```
     Скрипт проверит наличие `../poe2-trade-mcp/dist/main.js`, подставит абсолютный путь к текущему `node` (`process.execPath`), сделает `.bak-*` копию старого файла (если он был) и запишет локальный `Poe2BuildnMarket/opencode.json`.
   - Для **Claude Code**:
     ```sh
     npm run configure-mcp -- --mcp-dir ../poe2-trade-mcp --client claude-code
     ```
     Скрипт запишет локальный `Poe2BuildnMarket/.mcp.json`. Дополнительно, чтобы Claude Code видел скиллы проекта, создай локальную ссылку `.claude/skills` → `../.opencode/skills` (или скопируй содержимое `.opencode/skills/` в `.claude/skills/` — и добавь `.claude/` в локальный `.git/info/exclude`, чтобы не засорять git).
4. Проверь работоспособность локальных утилит и тестов:
   ```sh
   npm test
   ```
   Ожидается **100% зелёных тестов** (`0` ошибок).
5. Проверь дату снимка базы в `data/manifest.json`. Если вышел новый патч PoE 2 или данные старше пары недель — обнови базу:
   ```sh
   npm run sync
   ```
   Скрипт безопасно обновит `data/generated/`, `data/manifest.json` и автогенерируемые `references/ascendancies.md` + `references/meta.md`, не трогая `SKILL.md` и `references/archetypes.md`.

---

## Шаг 3. Подключение браузера и проверка чтения (Read-Only Smoke Test)

1. Попроси владельца в браузере:
   - закрепить иконку расширения PoE 2 Trade;
   - нажать в расширении **Открыть рынок**;
   - войти в аккаунт на английском сайте `https://www.pathofexile.com/trade2/search/poe2` и пройти проверки сайта вручную;
   - включить переключатель **MCP** на открывшейся вкладке Trade (иконка расширения станет золотой/цветной) и оставить вкладку открытой.
   - **Строго:** никогда не запрашивай у пользователя cookies, пароль, токены, профиль браузера или HAR.
2. Попроси владельца открыть папку `Poe2BuildnMarket` в OpenCode (или Claude Code):
   - В OpenCode проверить `/mcps` (должен отображаться локальный `poe2-trade`), при необходимости выполнить `/reload`.
3. Выполни **последовательную** проверку чтения (никогда не вызывай `teleport` при проверке установки!):
   1. Убедись, что обнаружены все **12 проектных скиллов** (`poe2-warrior`, `poe2-ranger`, `poe2-huntress`, `poe2-duelist`, `poe2-mercenary`, `poe2-druid`, `poe2-witch`, `poe2-sorceress`, `poe2-shadow`, `poe2-monk`, `poe2-character-audit`, `poe2-market-gear`) и **9 инструментов** `poe2-trade`.
   2. Вызови `check_auth` → ожидается `SIGNED_IN`.
      - При `CONNECT_EXTENSION` — остановись, проверь `--check` и попроси включить переключатель **MCP** на вкладке Trade.
      - При `CHALLENGE` или `LOGIN_REQUIRED` — остановись и попроси владельца пройти проверку/вход вручную.
   3. Вызови `get_leagues` → найди актуальную лигу (`Conquerors of Wraeclast` или запрошенную пользователем; не полагайся на порядок списка).
   4. Вызови `get_currencies` и `get_filters` с `{"q": "Life"}`.
   5. Проверь локальные CLI:
      ```sh
      node scripts/lookup.mjs class duelist
      node scripts/lookup.mjs compat "Earthshatter" "Aftershock I"
      ```
4. Отчитайся владельцу раздельно по статусу каждого этапа:
   - сборка и `--check` в `poe2-trade-mcp`;
   - `npm ci`, `configure-mcp`, `npm test` в `Poe2BuildnMarket`;
   - обнаружение 12 скиллов и 9 инструментов `poe2-trade`;
   - статус `check_auth` и чтение лиг/фильтров.
   Не объявляй клиент проверенным только по наличию файла `opencode.json`.

---

## Шаг 4. Решение типовых проблем (Troubleshooting)

| Симптом / код | Причина и что делать |
|---|---|
| `CONNECT_EXTENSION` | Выполни `--check` в `poe2-trade-mcp`. Убедись, что расширение загружено, в нём нажата кнопка **Открыть рынок** и включён переключатель **MCP** на вкладке `www.pathofexile.com`. После обновления расширения перезагрузи его на странице расширений и включи переключатель заново. На Windows проверь, что OpenCode запущен нативно, а не в WSL. |
| `BUSY` | Локальный канал (`~/.poe2-trade-mcp/chrome.sock` на macOS, Named Pipe `\\.\pipe\poe2-trade-mcp-…` на Windows) занят другим запросом или другим браузером. Дождись окончания запроса или выключи переключатель MCP в другом браузере. |
| `CHALLENGE` / `LOGIN_REQUIRED` | Остановись. Владелец сам проходит проверку Cloudflare / вход в браузере. |
| `RATE_LIMITED` | Не запускай цикл автоповторов — дождись паузы и повтори позже. |
| Сломался запуск после обновления Node.js или переноса папки | Переустанови лаунчер через `./setup.sh` (`.\setup.cmd`) в `poe2-trade-mcp`, затем заново выполни `npm run configure-mcp -- --mcp-dir ../poe2-trade-mcp` в `Poe2BuildnMarket`. |
| Вышел новый патч / лига PoE 2 | Запусти `npm run sync` в `Poe2BuildnMarket` и проверь `npm test`. |

---

## Границы ответственности (что агент НЕ делает сам)

- Не загружает и не подменяет расширение в браузере в обход пользователя.
- Не подтверждает автоматически интерактивную запись в `./setup.sh` / `.\setup.cmd`.
- Не запрашивает и не сохраняет cookies, токены, пароли или профили браузера.
- Не коммитит локальные `opencode.json`, `.mcp.json`, `.bak-*` или секреты в Git.
- Не вызывает `teleport` без отдельной явной команды пользователя на конкретный ранее показанный лот и свежей проверки `check_listing`. Покупка всегда остаётся за игроком.
