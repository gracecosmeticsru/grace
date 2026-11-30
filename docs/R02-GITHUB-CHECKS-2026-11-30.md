# R02 — автоматические проверки GitHub, 30 ноября 2026

Задача: [TASK-20261130-005](context/tasks/TASK-20261130-005.md). **TECH_READY / VERIFYING: A1–A6 подтверждены, A7 открыт.** Основа — R01 `87b60950cabb74c56838a0a4872e199c15ba5066`. Рабочая ветка `codex/r02-github-checks`; main не изменён. Публичная проверка артефакта относится к R03, поэтому R02 не получает полный DONE.

## Проверяемый результат

Workflow [.github/workflows/checks.yml](../.github/workflows/checks.yml) автоматически запускается при push и pull_request. Один job на `ubuntu-24.04`, только `contents: read`, checkout без сохранения credentials. Node закреплён на `22.23.5`; Actions закреплены полными commit SHA. Production secrets не подключены, intake/test-order flags выключены. Тесты заказов/Telegram/1С используют синтетические данные, временные БД и подставные транспорты; действующая 1С не вызывается.

Последовательность: точный checkout SHA → `npm run install:ci` → целевой ESLint → TypeScript → 18 явно перечисленных безопасных test files → 2 catalog API tests на отдельном локальном сервере `127.0.0.1:5175` → build → архив dist и evidence. Bash pipefail не позволяет `tee` скрыть ошибку; build artifact загружается только при успехе. Windows-only credential test на Linux честно пропускается.

Чистый clone выбирает существующий portable installer: `npm ci` с dev/optional dependencies из неизменённого lockfile. Кэш setup-node выключен. Runtime сайта, каталог, package.json/package-lock.json и локальный preview 5186 не менялись.

## Запуски и доказательства

- Исходный workflow commit: `bba0d09b31e97729bce4c1ca82690af5fde00ae2`.
- [Положительный запуск](https://github.com/gracecosmeticsru/grace/actions/runs/46440145363): **SUCCESS**, все обязательные шаги пройдены. Node `22.23.5`, npm `10.9.9`; 152 безопасных теста: 151 PASS, 1 Windows-only SKIP; API: 2 PASS. Всего 153 PASS / 0 FAIL / 1 SKIP. TypeScript и build — exit 0.
- [Отрицательный контроль](https://github.com/gracecosmeticsru/grace/actions/runs/46440199351): **FAILURE** именно на `R02 intentional negative control`, `ERR_ASSERTION`, exit 1; commit `3033c45c25f56bb237399ae7728e1c3a68e98177`. Добавлен настоящий `assert.fail` в уже включённый тест, без bypass/continue-on-error. API/build/package/upload после отказа пропущены; артефактов нет. Временная ветка `codex/r02-negative-control-20261130` удалена после сохранения доказательств, отсутствие ref подтверждено. Рабочая ветка не содержит контрольную ошибку.
- [Артефакт GitHub №15388923077](https://github.com/gracecosmeticsru/grace/actions/runs/46440145363/artifacts/15388923077): скачан, содержимое и checksum проверены исполнителем, независимым проверяющим и координатором. ZIP: 125 190 888 байт, SHA256 `cbaabdd1aceac0afbe90d88f8753e8dd0c244a6fb8f26283df381e059ca1a3cf` совпал с API. Внутренний tar: 125 113 263 байта, SHA256 `f54d03a5dac7e6576c661ec04a97dd2f39268382199da97ec647b9e6ba302a46` совпал с `build.sha256`. Все 519 записей tar относятся к dist; нет traversal, `.env*`, `.dev.vars*`, `.wrangler`.

ESLint проверил 170 файлов: **0 ошибок, 16 предупреждений**. Все пути/строки перечислены в [машинном отчёте](r02-evidence-2026-11-30/github-results.json): 13 `@next/next/no-img-element`, по одному `@typescript-eslint/no-unused-expressions`, `jsx-a11y/role-supports-aria-props` и `@typescript-eslint/no-unused-vars`. Они существовали после R01 и не скрыты новой конфигурацией. Install также сообщил о двух существующих deprecated транзитивных `@esbuild-kit` пакетах; зависимости не обновлялись.

В evidence сохраняются actual checkout SHA, GITHUB_SHA, PR head/base SHA, run ID/attempt, Node/npm, lockfile SHA256, копия workflow с командами, lint JSON и журналы install/types/tests/API/build. При pull_request checkout по умолчанию является merge commit, его не называем PR head. Архив `grace-build-<SHA>.tar.gz` содержит только dist. Его SHA256 в `build.sha256` отличается по смыслу от digest внешнего ZIP GitHub Artifact. Срок хранения артефакта — 30 дней; это не постоянный hosting.

## Приёмка

| Критерий | Состояние | Доказательство |
|---|---|---|
| A1 — автоматический GitHub запуск и ссылка | PASS | Два push-triggered runs выше; PR trigger проверен статически, отдельный PR не создавался |
| A2 — чистый lockfile install, закреплённые версии | PASS | Новый hosted runner, cache выключен; install step SUCCESS; Node/npm и lockfile hash в artifact |
| A3 — lint/types/tests/build | PASS | 0 lint errors / 16 warnings; 153 tests PASS / 1 SKIP; types/build SUCCESS |
| A4 — настоящая ошибка FAIL, исправная версия PASS | PASS | Исправный source run SUCCESS; probe FAIL с ERR_ASSERTION и без артефакта |
| A5 — exact SHA, команды, checksum артефакта | PASS | source.json/checkout-sha.txt совпали с GitHub commit; оба архива скачаны и checksum сверены |
| A6 — без рабочих секретов и реальных заказов | PASS | Workflow review + реальные runs на новом runner без подключённых secrets, синтетические транспорты тестов |
| A7 — опубликован именно успешный артефакт | NOT RUN | Отдельная приёмка R03 |

## Границы и продолжение

R02 не публикует сайт и не меняет main. Для R03 следует выбрать конкретный успешный run/commit, скачать и проверить архив по SHA256, затем подтвердить именно его опубликованную версию и выполнить публичный ретест. Наличие исходников GitHub и успешного CI не доказывает deployment. Workflow сейчас опубликован в рабочей ветке; main получит его только при отдельно согласованном merge. Обязательные status checks/branch protection этой задачей не настраивались.

Этот отчёт фиксирует проверенный source commit/run выше. После публикации документации финальный tip ветки обязан повторно получить SUCCESS; координатор проверяет его точный SHA/run при передаче, без бесконечного добавления само-ссылающихся коммитов. Тестовые команды и runtime исходники между source и финальной документацией одинаковы.

Существующий Graphify использован для навигации по installer/execution profile/build/tests. Runtime/AST исходников не менялся; перестройка графа не нужна. Снимок 2392 исходных tracked/untracked файлов сохранён локально, старый dirty Graphify и чужая строка TASK-20261017-004 не включаются в коммиты.

Версии сверены по первоисточникам: [checkout v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1), [setup-node v7.1.0](https://github.com/actions/setup-node/releases/tag/v7.1.0), [upload-artifact v7.0.2](https://github.com/actions/upload-artifact/releases/tag/v7.0.2), [Node 22.23.5](https://nodejs.org/en/blog/release/v22.23.5), [PR checkout semantics](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request).
