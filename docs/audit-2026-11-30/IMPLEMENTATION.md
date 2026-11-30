# Техническая проверка реализации Grace — 30 ноября 2026

Проверен код GitHub main `93452834e9bec538d804b1e6eb6f7aa39763c8cb`, экспортированный в отдельную папку `github-source`. Совпадение HEAD с удалённым main проверяет основной аудитор. Перед экспортом `git diff --name-only HEAD -- app components lib tests scripts data public db drizzle package.json package-lock.json vite.config.ts` был пуст. Работа выполнялась с экспортом, а не с пользовательской рабочей БД. Node v24.22.3; 42 установленные прямые зависимости соответствуют версиям lockfile. Зависимости повторно не устанавливались.

**Замечание независимого ревью и исправление:** первоначальная распаковка Git TAR системным Windows `tar` исказила Unicode-имена 555 файлов (554 в `materials`, один в `graphify-out`). Поэтому первоначальный экспорт нельзя называть точной копией всего дерева. Создана отдельная полная копия `github-source-utf8` из Git ZIP того же immutable SHA через `.NET ZipFile.ExtractToDirectory(..., UTF8)`. Скрипт `verify-utf8-export.mjs` проверил все 2 147 путей: 1 583 совпадают с Git blob побайтово, 564 — после только CRLF→LF для текстовых файлов, ошибок/пропусков нет. Все 543 runtime/source/config/test/public файла исправленного экспорта побайтово совпадают с первоначальной папкой, в которой выполнялись тесты и browser preview; повтор этих проверок не потребовался. Работающий preview 5183, прежняя папка, junction и пользовательский checkout не изменялись. Доказательство: `utf8-export-verification.json`. Исправленная полная копия не запускалась как новый preview.

Проект — витрина с отдельными вариантами косметики, браузерной корзиной/избранным, гостевой формой и подготовленным серверным приёмом заявок/Telegram-outbox. Ожидаемая нагрузка для оценки: несколько одновременных покупателей малого магазина и повторные запросы при нестабильной сети, без заявления о проведённом нагрузочном тесте. Рабочее наличие, полноценная 1С, кабинет и подписки ещё не реализованы как готовая производственная цепочка.

## Безопасность проверки

- Все новые файлы принадлежат `.unlazy/audit-20261130/implementation/`. Код, исходные ТЗ, пользовательские изменения и основной `.wrangler/order-test` не менялись.
- Экспорт не содержит `.dev.vars*` или `.env*`. `node_modules` — junction к уже установленным зависимостям. В preview отключены `GRACE_ORDER_TEST_MODE`, `GRACE_ORDERS_ENABLED`, очищены переменные CDEK/Telegram; `.openai/hosting.json` содержит `d1:null,r2:null`.
- Unit/integration tests проверены перед запуском: D1 создаётся в новых temporary директориях, Telegram заменён fake transport, Workers Telegram test использует `disableNetConnect()`, СДЭК — mock fetch. Тестовый 1С capture-only сервер использовал случайный ephemeral port, синтетические реквизиты и данные, не 5179 и не сохранённые захваты. Настоящая 1С, обмен, учёт, отправка заказов/писем/сообщений не запускались.
- Изолированный dev preview: `http://127.0.0.1:5183`; built Worker preview: `http://127.0.0.1:5184`. На обоих приём заявок даёт 503 без cookie. Основной 5173 не останавливался/не запускался.

## Четыре прохода

1. **Контракт и карта.** Прочитаны AGENTS, PLAN/gate аудита, README, текущие отчёты 10А/10Б/10В/10Г, исходные 7Б/10А–10Г в архиве 30 промптов, package/config/migrations. Сверены callers `app/api` → `order-runtime` → `order-service`/`telegram-outbox`, UI → shared shop-state/order-client, catalog → variant views, media/content maps, offline 1C mapping. Поправка владельца заменяет Почту на самовывоз в текущем интерфейсе; исторический post contract намеренно сохранён.
2. **Рискованные ветви кода.** Полностью прочитаны серверный заказ, клиент попытки, форма, корзина/избранное, CDEK service/list, Telegram formatter/outbox, mapping rehearsal. Проверены границы: строгая схема, origin/cookie, недоверенные цены клиента, целые копейки, таймаут/размер тела, idempotency, атомарность order+outbox, повтор после потери ответа/БД, доставка только в подтверждённую группу, неизвестный исход отправки без слепого повтора. Не найдено нового доказанного функционального дефекта в этих проверенных ветвях; ниже отдельно перечислены уже незавершённые обязательства и отказ quality gate.
3. **Исполнение.** 150 существующих тестов прошли, реальные API-тесты 2/2, TypeScript и production build прошли. Lint не прошёл. Тесты включают служебный Context OS; их число не равно числу продуктовых требований.
4. **Независимые граничные/полнотные проверки.** Скрипт `audit-data.mjs` прочитал весь каталог/связи файлов, обошёл все 189 страниц живого локального API, сравнил ID и variants с источником, проверил закрытие заказа и отсутствие серверных маркеров в клиентской сборке. Дополнительно built Worker ответил корректно на 16 HTTP-проверок. UI desktop/mobile и внешний сайт проверяет отдельный browser-аудитор; эта записка не выдаёт HTTP за браузерную приёмку.

## Команды и фактический результат

Рабочая папка всех основных запусков: `D:\grace\.unlazy\audit-20261130\implementation\github-source`.

| Проверка | Команда | Результат / доказательство |
|---|---|---|
| Существующие тесты | `node --experimental-strip-types --test --test-reporter=tap` + 17 файлов из `tests-result.json` (все, кроме catalog-api) | Exit 0, 150 PASS/0 FAIL/0 skip, 30.19 s; `tests.log` |
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit --incremental false` | Exit 0; `typescript.log` пуст |
| Build | `node scripts/run-framework.mjs build` | Exit 0; `build.log`. Предупреждения о времени plugins/static route classification не являются ошибкой сборки |
| Targeted lint | `node node_modules/eslint/bin/eslint.js app components lib hooks tests scripts db vite.config.ts --format json` | Exit 1, 24 errors/16 warnings в 169 файлах; `lint.json` |
| Настоящий API | `$env:GRACE_BASE_URL='http://127.0.0.1:5183'; node --test --test-reporter=tap tests/catalog-api.test.mjs` | Exit 0, 2/2; `catalog-api.log` |
| Весь API/данные/граница bundle | Из D:\grace: `node --experimental-strip-types .unlazy/audit-20261130/implementation/audit-data.mjs` | Exit 0; `data-runtime-check.json` |
| Built Worker | `node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js dev --config dist/server/wrangler.json --local --persist-to .wrangler/built-audit --ip 127.0.0.1 --port 5184 --inspector-port 0` + GET 14 страниц/API, 2 закрытых POST | 16/16; `built-http.json`, `built-preview.log` |

Тесты не выполняют live-acceptance внешних интеграций. Build без секретов проверяет сборку исходников; наличие рабочих bindings и конфигурации на удалённом хосте из него не следует.

## Матрица реализации

| ТЗ/область | Реализация и сценарий | Свежий факт | Статус проверки |
|---|---|---|---|
| 0, 3, 7А: сохранность каталога/вариантов | `lib/catalog.ts`; все страницы, поиск SKU/точного варианта, бренд/категория/тип, пределы пагинации | 4 526 карточек, 6 089 уникальных variant IDs, 189 HTTP-страниц API, 254 страницы variant queries в тестах; поля variants совпали с source | Подтверждено на уровне логики/API; визуальный exhaustive-контроль отсутствует |
| 3, 7А: точный вариант/цена/ссылка | `variant-product.ts`, `product-detail.tsx`, `variant-product-card.tsx` | Тесты двух реальных объёмов, оттенков, null/0/negative price и foreign variant; фото не наследуется соседнему размеру | Подтверждено логикой; browser отдельно |
| 6А–6В, 7Б: фото/тексты | `product-media.ts`, `product-content.ts` и JSON | 268 вариантов реально разрешаются в фото: 267 prepared +1 legacy; 5 821 без фото. Все 268 файла существуют, wrong/orphan pairs=0. Контент92 вариантов; описание84/применение80/состав52 | Частично; не считать отсутствие фото багом загрузчика или полным завершением материалов |
| 0, 3, 7А: избранное/корзина | `shop-state.ts`, `saved-products.tsx`, `store-shell.tsx` | Невалидные записи отсекаются без перезаписи при загрузке, точный variant сохраняется; legacy запись требует выбора, 501 IDs доступны; decrement/consume сохраняет другие позиции | Подтверждено логикой/API; browser отдельно |
| 8: мобильная навигация | mobile-navigation + UI | Unit проверка структуры/переходов есть; тремя видами тестов не доказаны физический Safari/клавиатура | Частично; оценка browser-аудитора отдельно |
| 10А: форма | shared `guest-checkout.ts`, UI | ФИО/телефон/ветви, самовывоз без чужих адресных полей, отказ без ложного успеха, integer total | Подтверждено логикой; live CDEK отдельно |
| 10А: СДЭК | `cdek-service.ts`, `cdek-pickup-list.tsx` | RU-only/read-only endpoints, bounded pages/body/cache, invalid/expired auth fail safely; без конфигурации 503 | Mock/границы подтверждены. Живой CDEK не проверялся этим исполнителем; основной аудитор выполняет read-only probe |
| 10Б: защищённое серверное сохранение | `order-service.ts`, `order-client.ts`, SQL triggers | Изолированный D1: double click/race/restart/lost ack — одна заявка+job, canonical shop address, full quote confirmation, unknown stock fail closed | Локальный механизм подтверждён. Рабочая БД/актуальная 1С не подтверждены |
| 10В: автоматическое сообщение | `telegram-outbox.ts`, `order-runtime.ts` | Транзакция, leases, known/unknown/retry, 429, restarts, multipart с fake transport прошли | Частично: production scheduler/рабочая группа/операционные процедуры отдельно |
| 10Г: весь путь | `order-flow.test.mjs` actual client+service+D1 с моделью транспорта | Локальный сценарий проверяет потерю ответа после commit, полную перезагрузку D1, сохранение accepted quote | Частично: не физический телефон и не текущий заказ до реального менеджера |
| 9А/9Б | capture-only diagnostic + offline `rehearseMappings` | Изолированные тесты схемы/ограничений, confirmed source+externalId → variant, unknown/negative/status flagged, applied:false | Только диагностические механизмы. Основная база и реестр владельца этой проверкой не приняты |
| 9В/9Г | Нет активного импортёра/подключения live stock в runtime | `demo-inventory.ts:3`, `friend-orders.ts:12–15`: общий лимит1, historical catalog-review | Не выполнена производственная интеграция; текущий demo — явное решение владельца |
| 11А–11Г | Заглушка кабинета и отключённая подписка | `store-shell.tsx:89`, `product-detail.tsx:57`; нет маршрутов auth-by-phone/history/subscription | Не выполнено; ожидаемые будущие этапы |

## Отдельные задачи до полной приёмки

### QA-I-01 — Проверка lint не проходит

- Вид: доказанный отказ технической проверки, не 24 доказанных пользовательских дефекта. Severity Medium, Priority P2; ТЗ0/13 (качество/передача), также финальная 12А.
- Повтор: выполнить указанную targeted lint команду в exact source. Ожидание: принятый lint gate без необъяснённых errors. Факт: 24 errors/16 warnings, exit1.
- 19 errors `@next/next/no-html-link-for-pages`: `app/blog/[slug]/page.tsx:12,26` (3), `app/blog/autumn-skincare/page.tsx:18,49` (3), `app/blog/page.tsx:5` (1), `app/info/page.tsx:8,10,32` (8), `app/legal/[slug]/page.tsx:17` (1), `components/guest-checkout.tsx:207` (1), `components/journal.tsx:18,22` (2).
- 5 errors `react-hooks/set-state-in-effect`: `components/cdek-pickup-list.tsx:13`, `components/store-shell.tsx:34,37,43`, `components/storefront.tsx:24`.
- Минимальное продолжение: отдельно разобрать intentional Vinext/full-navigation cases и реальные effect warnings; исправить или явно обосновать узкие исключения, не отключать правила целиком. Приёмка: тот же scope exit0, плюс проверка изменившихся navigation/state scenarios. Нет оснований считать это новым регрессом от аудита: код не менялся, прежний 10А уже документировал lint debt.

### QA-I-02 — Постоянный запуск Telegram-очереди ещё не готов

- Вид: известная незавершённость/production gap, не новый дефект принятого demo. Severity High, Priority P1 перед production10В/10Г; ТЗ10В требует надёжного повтора и возможности выявить недоставленное.
- Условие: Telegram возвращает подтверждённый429 с `retry_after=60`, затем покупателей/успешных checkout-запросов нет. Ожидание конечного продукта: сохранённая job автоматически продолжится после срока либо будет видима ответственному оператору.
- Факт кода: `lib/order-runtime.ts:22–35,56` запускает outbox только на checkout traffic и максимум20сек; future job остаётся pending. `dist/server/wrangler.json` имеет `triggers:{}`, scheduled entrypoint в репозитории не найден. Тесты доказывают корректность pending/retry timestamps, но не постоянный запуск. Внешнее расписание хостинга этой проверкой не исследовано.
- Минимальное продолжение: оформить конкретное решение постоянного worker/scheduler и доступа к служебному контролю, затем проверить изолированный429 без нового трафика и рестарт. Отдельно подтвердить рабочую группу: код сейчас ожидает название `Тест группа` (`order-runtime.ts:21`). Ничего из этого не включать без разрешённого этапа.

### QA-I-03 — Материалы всего каталога не заполнены

- Вид: незавершённое ТЗ7Б, Severity Medium, Priority P1 в фазе фотографий; это не доказанный дефект соответствия уже проверенных 268 фото.
- Повтор: `audit-data.mjs`, либо открыть варианты без пары в `data/variant-product-images.json`. Ожидание: реестр 7Б содержит проверенную судьбу каждой позиции/пропуски и доступные точные материалы. Факт runtime: фото268/6089, описание84/6089, применение80/6089, состав52/6089. Эти числа показывают подключение, не число исследованных источников; не подменять ими реестр research.
- Приёмка: продолжить существующий реестр партиями по решению владельца, точные ID/source/file, ручная выборка browser desktop/mobile. Допускаемые честные пропуски отделить от ещё не рассмотренных; не генерировать отсутствующие фото/факты.

### QA-I-04 — Production10Б зависит от непринятой 9Г и хранилища

- Вид: известная зависимость/не выполнено, Severity High, Priority P1 перед рабочими заказами. Требование10Б: проверять серверные актуальные цены и доступность после9Г.
- Повтор: `lib/demo-inventory.ts:3–5` и `lib/friend-orders.ts:12–15`; все6089 availability=`unknown`. Ожидание конечного продукта: подтверждённые данные основной1С с источником/свежестью и серверное пересогласование цены/количества. Факт: limit1 — owner-approved demo, статические каталожные цены, режим `catalog-review`, в экспортированной конфигурации D1 отсутствует и intake503.
- Приёмка: после9А–9Г и настройки согласованной постоянной БД повторить существующие idempotency/transaction tests и runtime сценарий изменившейся цены/наличия с контролем резервов. Не переключать demo flag и не переносить данные тестовой1С в рамках аудита.

### QA-I-05 — Кабинет/подписка остаются будущей работой

- Вид: не выполнено, Severity Medium, Priority P2 после зависимостей11; ТЗ11А–11Г.
- Повтор: мобильный «Кабинет» показывает «пока недоступен», бесценовой вариант — disabled waiting-list, пояснение WhatsApp unavailable. Это честное сообщение, не broken submit.
- Приёмка: не считать защитную гостевую cookie кабинетом; нужны отдельные phone verification/access, история/адреса, subscription exact variant, уведомление после доказанного поступления с дедупликацией. Ничего не реализовано этим аудитом.

## Пределы и передача

Browser-аудитор независимо проверяет desktop/mobile и старую внешнюю витрину; основной аудитор проверяет remote SHA, живую read-only сеть CDEK, историю требований и принимает матрицу. Любые его дополнительные доказательства должны цитироваться отдельно. Здесь не заявлены: ручной просмотр всех6 089 вариантов, подлинность всех фото/составов, юридическая актуальность текстов, physical iPhone/Safari, нагрузочный тест, production DB backup/restore, real Telegram, 1С или live orders.

Вывод: exact GitHub source собирается, основные изолированные механизмы выдерживают существующие проверки; этого недостаточно для заявления «готов рабочий магазин». Перед продолжением нужны отдельные закрываемые задачи по lint, operational outbox, материалам и оставшимся интеграциям. Код аудитором не исправлялся.
