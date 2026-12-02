# B03 — мобильные иконки категорий

**B03 OWNER_ACCEPTED — 2 декабря 2026.** Владелец: «Иконки утверждаю, давай перейдём к следующему блоку — узкому баннеру.». Принят feature `252ca2b6d0e82a4c19148d7af207b3540cce8b2f`, просмотр http://127.0.0.1:5192/; TASK-20261202-003 — DONE. Координатор подтвердил push, совпадение remote SHA и [Grace checks46930737788: success](https://github.com/gracecosmeticsru/grace/actions/runs/46930737788) на этом SHA. Физический Safari и точное визуальное совпадение LV packshot не проверены (HTTP403); принятие эти ограничения не снимает.

Первоначальное разрешение: «теперь сделай иконки давай посмотрим». [Завершённая задача](context/tasks/TASK-20261202-003.md).

Ветка codex/b03-mobile-category-icons, база a2185c393c010c4d8d6c3b27df831c1c042a97b5; принятие B01/B02 перенесено отдельным acceptance docs cherry-pick48c007a→a2185c3. Утверждённый5191, исходный5190, D:/grace и Cloudflare не изменены.

Изменены только семь SVG рисунков в мобильных кружках главной до760px. SPF, подписи, ссылки, сетка, круги51px, фактические SVG26px, цвета, viewBox24 и stroke1.5 сохранены. Новый HomepageCategoryIcon подключён только на главной; общий CategoryIcon и desktop/mega-menu остаются прежними. Фотографии и логотипы брендов в продукт не переносились.

| Категория | Первичный источник формы |
|---|---|
| Макияж | [Patrick Ta Major Headlines Double-Take Creme & Powder Blush Duo — Just Enough](https://patrickta.com/products/creme-powder-blush-duos?variant=40788633813073) |
| Уход за лицом | [Patrick Ta Major Glow All-Over Glow Balm — She's Glossy](https://patrickta.com/products/major-glow-all-over-glow-balm?variant=32428851363921) |
| Парфюмерия | [Louis Vuitton Imagination — standard refillable bottle](https://us.louisvuitton.com/eng-us/products/Imagination-nvprod7340011v/LP0491) |
| Волосы | [Gisou Honey Gloss Ceramide Therapy Hydrating Shampoo 250ml](https://gisou.com/products/honey-gloss-ceramide-therapy-hydrating-shampoo?variant=53718944481610) |
| Тело | [La Sultane de Saba Beurre de Karite Ayurvedique Oriental — Ambre Vanille Patchouli, 300g](https://www.lasultanedesaba.com/collections/beurre-baume-corps/products/beurre-de-karite-ayurvedique-oriental-ambre-vanille-patchouli) |
| Аксессуары | [MAKEUP BY MARIO F4 Dual-Ended Foundation and Face Brush](https://www.makeupbymario.com/products/f-4-brush) |
| Наборы | [Charlotte's Hollywood Beauty Wonderland Advent Calendar 2026](https://www.charlottetilbury.com/us/product/beauty-advent-calendar) |

У PatrickTa blush две вертикальные кюветы, нижняя крупнее; bodybalm имеет широкий прямоугольный корпус. Реальный Gisou shampoo — волнистый флакон с двухъярусной крышкой, а не тюбик conditioner. Saba показан квадратной банкой с круглой крышкой и боковой гранью; Mario — двойной кистью; Tilbury — шкафчиком с отдельными ящиками. Эти решения основаны на просмотренных фотографиях, без фирменных текстов и микродекора.

**LV visual NOT RUN:** официальная страница и PDF подтверждены, packshot вернул403. Использован простой цилиндрический контур с плечами и короткой крышкой; точное визуальное совпадение LV не заявляется. [Источники и пределы проверки](design-references/2026-12-02/b03-icons-reference.json).

Self-check:390/428/600/760 — ровно7 изменённых рисунков, прежние8href/подписи/геометрия/цвета/SPF;768/1440 — desktop crop попиксельно идентичен. Все8 ссылок фокусируются, Enter первой открывает прежний URL. Scoped ESLint:0 ошибок,1 прежнееimgwarning; TypeScript --noEmit PASS. Независимый QA51/51 PASS; координатор просмотрел v2 и отдельную5192. Физический Safari не проверялся.

[Компактные результаты](design-references/2026-12-02/b03-icons-qa.json), [mobile428](design-references/2026-12-02/b03-icons-428.png), [desktop1440](design-references/2026-12-02/b03-icons-1440.png). AST-only Graphify обновлён безLLM; производные файлы в commit не включаются.

[Обратный патч трёх runtime-файлов](b03-mobile-icons.patch) проверен командой git apply --reverse --check; фактический откат не выполнялся. После отдельного feature-коммита возможен его отдельный revert с проверкой текущего diff и smoke. Не использовать reset --hard и не возвращать вместе с B03 принятые B01/B02.

**B04 — узкий баннер под кружками, AUTHORIZED_PENDING_IMPLEMENTATION.** Новое поручение владельца от 2 декабря 2026: «его нужно сделать как банер по бокам без зазоров при разных телефонах или при разных мониторах чтобы сохранялись пропорции». Разрешён только адаптивный баннер без боковых зазоров, с сохранением пропорций без растяжения; собственный контент, ссылка и остальные блоки сохраняются. Реализация B04 ещё не начата; координатор подготовит отдельную копию5193. Принятый B03 остаётся на5192, в5191 автоматически не переносится.
