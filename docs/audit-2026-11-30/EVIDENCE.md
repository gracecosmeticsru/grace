# Доказательства аудита — 30.11.2026

Источник продукта: GitHub `main` **93452834e9bec538d804b1e6eb6f7aa39763c8cb**. Рабочая папка владельца `D:/grace`. Приложение проверялось из `D:/grace/.unlazy/audit-20261130/implementation/github-source`; полный исправленный экспорт с верными Unicode-именами — соседняя папка `github-source-utf8` (подробности E02). Контрольная задача — [TASK-20261130-001](../context/tasks/TASK-20261130-001.md). Служебная дублирующая TASK-20261130-002 сохранена CANCELLED и не является продуктовым этапом.

Публичные компактные результаты и выбранные снимки лежат в [evidence](evidence/manifest.json), SHA256/размеры зафиксированы. Полные логи и50 снимков находятся локально в `D:/grace/.unlazy/audit-20261130/`; они не включены в GitHub целиком. Наличие хеша фиксирует конкретный артефакт, но не заменяет смысловую проверку результата.

Публичные JSON сохранены с LF; локальный `.gitattributes` этого комплекта закрепляет LF при checkout, чтобы SHA256 опубликованных доказательств не зависел от Windows CRLF. Содержание JSON сохранено; хеши локальных сырых логов относятся к их исходным байтам.

## E01 — требования и текущие документы

Прочитаны текущие AGENTS, RESUME, EXECUTION-STATUS, EXECUTION-PLAN, исходный GRACE-ASTRA-ALL-PROMPTS, отдельные30 промптов, Context OS README/INDEX/PROJECT_STATE/TASK_REGISTRY и относящиеся задачи/checkpoints, GitHub-инструкции, решения10А и1С, стандарты карточек/материалов. Подробности независимой ветки: [REQUIREMENTS](REQUIREMENTS.md), структурированный [requirements.json](requirements.json).

Все30 ID уникальны; все30 оригинальных prompt-файлов существуют, начала разделов совпали. Архив `D:/Grace-Astra-Prompts/docs/GRACE-ASTRA-ALL-PROMPTS.md` побайтово совпадает со сводом в `D:/grace/docs`, SHA256 `cd52cf4d24832a2713a08af6c3272ac04f30442ebbb91c077379f4cae60c8c2a`. Root перепроверил источник10А DONE, его поправки и границы, арифметику13→14, исходные критерии10/11 и сохранность product source. Историческая память использовалась только для навигации: текущий10А оказался завершён позже описанной в ней частичной пробы.

Ссылки на строки исторических документов относятся к исходному проверяемому SHA. В RESUME, EXECUTION-STATUS, PROJECT_STATE и KNOWN_ISSUES добавлен верхний указатель на этот аудит; прежний текст сохранён, его номера строк сдвинулись. Исходный архив 30 промптов не менялся.

## E02 — запуск, код, тесты и сборка

Node **v24.22.3**. 42 прямые установленные зависимости совпали с версиями lockfile; отдельная чистая установка не проводилась. `node_modules` подключён junction к существующему набору; source export исключает игнорируемые секреты/DB/незакоммиченные файлы. Условия запуска, четыре прохода и проверенные рискованные ветви — [IMPLEMENTATION](IMPLEMENTATION.md). Машиночитаемо: [test-results](evidence/test-results.json).

При финальном review обнаружено искажение 555 Unicode-имён первоначальным Windows tar. Отдельный ZIP того же SHA распакован через .NET UTF-8: все 2 147 путей восстановлены, 1 583 Git blob совпали побайтово, 564 — только после CRLF→LF; иных расхождений нет. Все 543 проверяемых runtime/source/config/test/public файла одинаковы в обеих копиях побайтово. Исправление относится к подготовке аудита и не меняет продукт; повтор тестов идентичного приложения не потребовался. [Результат полной сверки](evidence/utf8-export-verification.json), независимое закрытие замечания — в REVIEW.

| Команда / действие | Реальный результат | Локальное доказательство |
|---|---|---|
| `git ls-remote origin refs/heads/main`; `git rev-parse HEAD`; source export `git archive HEAD` | Одинаковый SHA; product tracked diff пуст | baseline.json, implementation/source-sha.txt |
| `node --experimental-strip-types --test --test-reporter=tap` +17 явных тестовых файлов из test-results | **150 PASS,0 FAIL,0 skip**, exit0; включает Context OS | implementation/tests.log |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false` | PASS/exit0 | implementation/typescript-result.json |
| `node scripts/run-framework.mjs build` | PASS/exit0 | implementation/build.log |
| `$env:GRACE_BASE_URL='http://127.0.0.1:5183'; node --test --test-reporter=tap tests/catalog-api.test.mjs` | **2/2 PASS**, exit0 | implementation/catalog-api.log |
| Root: `node --experimental-strip-types --test --test-reporter=tap tests/order-client.test.mjs tests/order-service.test.mjs tests/cdek-service.test.mjs tests/catalog-variants.test.mjs tests/product-media.test.mjs` | **50/50 PASS**,0skip; повторная независимая проверка, не дополнительные уникальные тесты | root-regression.log |
| `node --experimental-strip-types .unlazy/audit-20261130/implementation/audit-data.mjs` | Все189 API-страниц,4526 семейств/6089 вариантов совпали с source | data-runtime-check.json |
| Built Worker на5184:14 GET и2 закрытых POST | **16/16** ожидаемых статусов; order endpoints503 без cookie | [built-http](evidence/built-http.json) |

Тесты проверяют серверную схему/копейки/цены, доверенные данные доставки, idempotency, race/double click, потерю ответа и reload, атомарный order+outbox, D1 restart, retry429/unknown outcome, изоляцию source mapping и ограничения capture-only. Synthetic diagnostic тест открывал временный ephemeral port с фиктивными данными; действующий приёмник5179/1С не запускался. Telegram transport fake/disableNetConnect; CDEK mock. Внешних заказов/сообщений нет. Это не нагрузочная проверка и не production backup/restore.

Built Worker использует тот же source и отдельную `.wrangler/built-audit`; основной пользовательский `.wrangler/order-test` не трогался. Полноценные клики проводились на dev5183;16 HTTP ответов5184 не названы браузерной приёмкой production build.

## E03 — lint

`node node_modules/eslint/bin/eslint.js app components lib hooks tests scripts db vite.config.ts --format json` → **exit1,24 errors,16 warnings,169 файлов**. Это целевой scope приложения/тестов/скриптов, не `npm run lint` на всей папке с generated Graphify. 19 errors `@next/next/no-html-link-for-pages`,5 errors `react-hooks/set-state-in-effect`. Root пересчитал JSON. Файлы/строки перечислены в IMPLEMENTATION. Предыдущий10А уже фиксировал lint debt; текущий аудит не создал его и не выдаёт static warning за пользовательский сбой.

## E04 — каталог, медиа, тексты

Root отдельно прочитал весь JSON:4526 семейств,6089 уникальных variants,350 брендов,49 семейств без категории,1060 без цены,0нулевых цен/дубликатов variant IDs. 267 prepared map entries +3 legacy map entries — размеры реестров. Проверка самого resolver `productMedia` агентом даёт **268 реально разрешаемых вариантов с фото (267 prepared+1 legacy),5821 без фото**. Сумма267+3 не является правильным runtime-покрытием. По всем разрешаемым фото wrong/orphan/missing=0.

Content records92; description84, usage80, ingredients52. Исторически разрешённые пропуски первой очереди отделены от нерассмотренных позиций7Б. Эти метрики не удостоверяют свежесть INCI, подлинность/права каждого оригинала или визуальный масштаб всех фотографий. Источник: [data-runtime-check](evidence/data-runtime-check.json), отдельная [инвентаризация root](evidence/catalog-inventory.json).

## E05 — браузер

Независимый агент использовал CUA IAB; полный [протокол34 сценариев](BROWSER.md). Сохранено48 структурированных наблюдений и50 JPG. Root просмотрел выбранные исходные снимки и сопоставил их с JSON/кодом; итог отдельно проверяется review-агентом. Достоверная версия browser engine/OS не предоставлена инструментом.

Проверены: desktop1440×900; главная320/360/375/390/412/430×844 и844×390; дополнительные выбранные экраны320×740/390×844. Зафиксированный CSS viewport отличается от растра и clientWidth из-за scrollbar/масштаба: например320×740, document clientWidth=scrollWidth=305. Это не физический iPhone. В проверенных размерах/выборке overflow и brokenImages не найдены. Нельзя распространять результат на все страницы/устройства.

Свежие сценарии включают Rare Beauty71→shade45→сортировка/вторая страница/Back, Anua brand29; точную смену Adore gc002793/3750 → Happy gc002795/3600; Anua2090+Happy3600=5690 в корзине; reload избранного/корзины; demo-limit1; удаление; точное фото карточка/PDP; пустой поиск и бесценовой вариант. Форма: ошибки обязательных полей, самовывоз, курьер, отключённый приём без ложного успеха, сохранение ввода, CDEK error/retry. Статья/подборка/info/брендовые переходы и нижняя навигация проверены выборочно.

В захваченных консольных наблюдениях error/warn не зарегистрированы. Инструмент не дал полного сетевого HAR/перехвата всех запросов; вывод «нет сетевых ошибок вообще» не делается. Физические устройства, Safari, реальный OTP/WhatsApp/Telegram, удалённые POST и все6089 карточек вручную NOT RUN. Существующая remote-корзина Anua1 не менялась; просмотр мог добавить recently-viewed. Собственная тестовая корзина/избранное5183 очищены до0.

Выбранные доказательства:

![Каталог main, mobile390](evidence/local-catalog-mobile390.jpg)

![Корзина двух точных вариантов, mobile320](evidence/local-bag-two-variants-mobile320.jpg)

![Точная карточка Anua, desktop](evidence/local-anua-pdp-desktop.jpg)

![Старая friends-форма, только просмотр](evidence/remote-checkout-desktop.jpg)

## E06 — GitHub и hosting

Read-only REST `https://api.github.com/repos/gracecosmeticsru/grace`: public/main, `has_pages=false`; workflows/runs/environments/check-runs=0, deployments=[]; Pages404. Результаты локально `github-*.json`. Ничего не создано/изменено через GitHub API. Связь exact source/runtime и минимальное продолжение — [runbook](GITHUB-RUNBOOK.md).

Sites `list_sites`, `list_site_versions`, `get_site`, `get_deployment_status` показали active/public для обоих URL и succeeded для последних deployments. [Сохранены только безопасные поля](evidence/hosting-evidence.json):

- Friends v6 source `9b76ea33db407d235d6c904bbca2cda9d9f9c252`, deployment `appgdep_6acc0ba9d648819199f1511010045df7`, updated2026-10-11T22:25:42Z.
- Original v7 source `66b5267877dcdb50c95a4e3d1d33682ce4666633`, deployment `appgdep_6aa3fcecc66c819196a2e41be4a7ba4f`, updated2026-09-11T13:08:28Z.

`get_site` у обоих вернул `automations=[]`. Секреты, bearer tokens, account allowlists и временные signed screenshot URLs не сохранены в опубликованный отчёт. Backend этих старых публикаций новыми заказами не проверялся. Метаданные устанавливают старый source SHA, но не доказывают его принадлежность нынешнему GitHub history или равенство его tree с main.

## E07 — live CDEK, отдельно от mock и пустого preview

Root использовал код адаптера из GitHub archive, прочитал существующие `.dev.vars` только в памяти процесса, не копируя их в preview/документы. Разрешённый список upstream: OAuth token, cities, deliverypoints; никаких shipment/order/tariff endpoints. Выведены только наличие настроек, path/status/latency.

30.11.2026T11:43:49Z: credentialsPresent=true; `/v2/oauth/token` завершился `NETWORK_ERROR` после10008ms, адаптер вернул503, городов0; к ПВЗ не переходили. [Результат](evidence/cdek-readonly-result.json). Один ограниченный запрос; повторная бесконечная диагностика не выполнялась. Это блокировка живой проверки, не доказанный неверный пароль. В preview без секретов503 ожидаем и относится к другому условию.

## E08 — 1С и локальная незавершённая работа

Действующие task/checkpoint и10 подтверждённых связей сверены по первоисточникам веткой требований; root независимо перечитал локальный `.unlazy/9b-batch-20261017/mapping-registry.json`:10 bindings,sourceId=grace-test-copy,applied=false,primaryVerified=false. Точные внешниеID не публикуются. Текущие постановки — в REQUIREMENTS и MATRIX. Историческая полная книга содержит4409 записей1С/6089 вариантов сайта,4075 предложенных связей/334 без выбора; эти исторические величины не переизмерялись как fresh ownership acceptance. Никакая новая пара не принята и не применена.

Локальные предложения отливантов TASK-20261017-004 не входят GitHub main:173 строки,159 proposals,14 unresolved,618 variant-volume links; ownerConfirmed=false/applied=false. Ordinary report161/118/43; пересечения со старой книгой и правильность всех пар не пересчитаны вручную. IN_PROGRESS, remainingA1–A4, checks пусты, итоговый revision-report отсутствует. Существующая чужая строка реестра и файлы сохранены локально и исключаются из коммита аудита.

9А PAUSED/A3,9Б не принят целиком,9В/9Г не начаты. Полученные ранее full catalog/offers и три ChangesOfferPackage не отрицаются: наличие пакета не завершает проверку семантики резерва/удаления/изменения после успеха. Контрактные вопросы относятся9А; приёмник/надёжность импорта9В и применение9Г остаются отдельными зависимостями. Аудит не требует готовый production importer для закрытия самого исследования9А.

## Независимость и неизменность

Три агента разделили требования, реализацию и браузер; root сверил ключевые источники, пересчитал данные, повторил50 тестов, проверил удалённыйSHA/hosting и просмотрел снимки. Четвёртая проверка итоговых артефактов и замечания — [REVIEW](REVIEW.md). Skill Unlazy использован как локальный реестр контрактов/раздельного владения и dispatch; его ручные gates оценивают достаточность аудита, а не автоматически доказывают product PASS.

Перед публикацией проверяются: отсутствие product diff, сохранность уже существовавших локальных task/proposal-файлов, только собственные paths в index, секреты/персональные данные, валидные Context OS указатели. Реестр коммита содержит только исходные строки GitHub и собственные audit tasks; незакоммиченная строка старого TASK-20261017-004 остаётся только в рабочем дереве. После commit/push удалённый SHA проверяется отдельно в итоговом сообщении/контрольной точке.

Сверка2340 ранее существовавших защищённых путей прошла на12:08:22UTC. В финальной проверке изменился только `graphify-out/cache/last_query_stamp`, mtime12:10:17UTC. Координатор сообщил о Graphify-запросе параллельного инфраструктурного чата в той же папке. Конкретное значение/хеш отметки сохранены локально как подтверждённое внешнее изменение; файл не откатывался. Все остальные2339 пути по-прежнему совпадают с baseline, product diff пуст; разрешение не распространяется на другие файлы или последующие значения stamp. Это не claim о полностью чистом рабочем дереве.
