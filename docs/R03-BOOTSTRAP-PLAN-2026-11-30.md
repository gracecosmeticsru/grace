# R03 bootstrap — план, ещё не выполнен

Координатор проверил Cloudflare UI: account `524babbcd51808f7e1a494e3ecea832b`, subdomain `minerschine.workers.dev`, Workers Free/$0, список Worker пуст. Это не доказательство права CLI/Actions на запись. [Контекст R03](R03-TEST-SITE-2026-11-30.md).

**Фактическое состояние setup, 30 ноября2026 (ROOT_VERIFIED):** создан [GitHub environment grace-review](https://github.com/gracecosmeticsru/grace/settings/environments/29037844803/edit), ID29037844803. Selected branches: только `codex/r03-test-site` (1 branch,0 tags). Variable `CLOUDFLARE_ACCOUNT_ID` сохранена с указанным account ID; secrets0. Форма secret `CLOUDFLARE_API_TOKEN` подготовлена с пустым значением, secret ещё не сохранён. В Cloudflare только review-stage draft account-owned token `grace-r03-bootstrap-20261130`: Workers Admin, Entire current Account, expiry1декабря2026 23:59 Europe/Moscow. **Token не создан.** OAuth retry отменён; OAuth auth не получена. Следующее — защищённая передача владельцем token через подготовленный интерфейс, без chat/logs/Git. Private UI screenshots сохраняются только локально.

## Авторизация без обхода guards

Текущий [release script](../scripts/preview-release.mjs) требует настоящий Actions push доверенной ветки и `CLOUDFLARE_API_TOKEN`. Локальный OAuth автоматически к workflow не подключается. Не подменять `GITHUB_ACTIONS=true` локально и не извлекать OAuth credential в переписку.

Минимальный путь сохраняет проверенный workflow без нового кода:

1. Через защищённый Cloudflare UI подготовить временный account-owned Workers Admin token только выбранного account: первый Worker требует bootstrap-доступа. Не добавлять зоны/DNS, billing, D1/KV/R2/интеграции. Значение не показывать в chat/logs/Git; срок жизни ограничить bootstrap.
2. В GitHub environment `grace-review` разрешить deployment только точной ветке `codex/r03-test-site`; account ID сохранить в variable `CLOUDFLARE_ACCOUNT_ID`, token — в secret `CLOUDFLARE_API_TOKEN`. Проверить имена/наличие без печати значения. Cloudflare Builds и второй deploy не подключать.
3. После подтверждения доступа и отсутствия чужого Worker sole writer меняет только release record и документы, затем делает scoped commit/push. Чистая установка pinned Wrangler происходит раньше credential step.
4. После первого bootstrap создать account-owned Editor для Individual Worker `grace-review`, заменить environment secret и отозвать временный Admin до следующих upload/promote. Проверить фактическую совместимость Editor с pinned Wrangler/read APIs; при отказе не расширять permissions молча. [Официальные роли](https://developers.cloudflare.com/workers/authorization/workers/). OAuth и legacy Scripts:Edit не объявляются Worker-scoped.

Ручной deploy через OAuth не включён в этот проверенный путь. При необходимости он потребует отдельного рассмотренного bootstrap-решения с теми же provenance/read-before/read-back доказательствами, а не обхода текущего script.

Перед rotation проверить реальные endpoints. [GET workers/subdomain](https://developers.cloudflare.com/api/resources/workers/subresources/subdomains/methods/get/) перечисляет product Metadata Read-Only, а не Individual Editor; при403 минимальное отдельно согласованное добавление — этот read-only scope, не широкий write. Для [asset upload session](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/subresources/assets/subresources/upload/methods/create/) endpoint docs перечисляют Workers Admin/legacy Scripts Write, хотя общая role documentation обещает version uploads Individual Editor. Это документированный разнобой; достаточность Worker-scoped Editor не объявлять доказанной до фактического безопасного probe/загрузки. Отказ не маскируется и не исправляется автоматической выдачей Admin.

## Точный выпуск A

[Checks run46450018036](https://github.com/gracecosmeticsru/grace/actions/runs/46450018036) SUCCESS, attempt1; source `8d6dfe8bcd1d1a8cfc8b712933a61d0131283406`. Artifact15393782349 скачан и проверен: inner tar SHA256 `d5259d7a2a1fdacd306bc30da2cad839dc99fe3daaa434f5ae42b628b27da2db`, config SHA256 `32788e1b86dfe9bc24d88f42603a2ec2bf2afd8ed74feb9f035db06b0e7b0674`. Config `grace-review`, no-bundle/version previews, order flags0, без внешних bindings. Compiled HTTP и узкий viewport smoke пройдены локально. [CI evidence](r03-evidence-2026-11-30/CI-SOURCE.md).

После OWNER_DONE и ROOT_VERIFIED наличия environment secret, account variable, точного branch restriction и пустого Worker list разрешён один bootstrap. Значение credential не читалось. Следующая запись подготовлена в `deploy/preview-release.json`; её commit/push запустит публикацию только указанного артефакта. Результат ещё не объявлен успешным:

```json
{
  "enabled": true,
  "action": "bootstrap",
  "sourceSha": "8d6dfe8bcd1d1a8cfc8b712933a61d0131283406",
  "runId": 46450018036,
  "runAttempt": 1,
  "artifactId": 15393782349,
  "archiveSha256": "5a1a88c5735acb699579adb492bcac988ef1a5118d2009ebe0e3a0df218e2887",
  "expectedActiveVersion": null
}
```

Index должен содержать только record и явно перечисленные Markdown docs/Context deltas; October004 row исключается из index, сохраняясь в working file. Команды после готовности, **ещё не выполнялись для bootstrap**:

```powershell
git diff --cached --check
git commit -m "Bootstrap isolated Grace test Worker from verified artifact"
git push origin codex/r03-test-site
```

Проверить remote control SHA и запущенный `Grace test-site release`. Script повторяет точные run/artifact/hash/config/HEAD checks, требует Cloudflare absent404/10007 и `expectedActiveVersion:null`. Затем запускает существующий Wrangler4.92.0 из установленного lockfile:

```text
node <installed-wrangler>/bin/wrangler.js deploy --no-bundle
  --tag 8d6dfe8bcd1d1a8cfc8b712933a61d0131283406
  --message "R03 8d6dfe8bcd1d1a8cfc8b712933a61d0131283406 artifact 5a1a88c5735acb699579adb492bcac988ef1a5118d2009ebe0e3a0df218e2887"
  --config <verified-artifact>/dist/server/wrangler.json
```

Это описание команды внутри workflow, не инструкция локально обходить guards. Повторный source build, npm exec и изменения dist запрещены.

## Проверяемый результат и остановки

- Receipt связывает SHA/run/hashes с Worker version ID, version URL и actual active read-back. Ожидаемый stable host `grace-review.minerschine.workers.dev` пока не объявляется рабочей ссылкой.
- Первый deploy сразу активен на100%; статус `CANDIDATE_UNACCEPTED` до публичного QA и отдельной принятой пары SHA/version ID.
- Публично проверить version/stable `/version.json`, noindex/метку, отсутствие bindings, прямые POST orders/session →503 без отправок; затем R01 desktop/mobile. Phone и CPU/quota — отдельные gates.
- Worker уже существует, active отличается, source/run/hash не совпал, auth/read отказал или HEAD устарел → STOP до записи. Не перезаписывать неизвестный Worker.
- Неоднозначный deploy → FAILED_UNACCEPTED и чтение actual active; не повторять bootstrap автоматически и не считать один HTTP200 приёмкой. Unknown остаётся Unknown.
- После QA A и узкого Editor credential отдельный promote принимает A. Выпуск B меняет только test-only banner, проходит новые checks и публикуется из своего артефакта. Затем реальные failure/stale/rollback и возврат A SHA/видимого текста; R04 не начинается автоматически.
