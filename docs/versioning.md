# Версионирование документации

Вики использует плагин [`starlight-git-versions`](https://github.com/DIMFLIX/starlight-git-versions) — он же ставится в любой другой Starlight-проект. Старые версии не копируются в рабочее дерево: снимок каждой версии хранится в git-теге, а в репозитории лежат только правки к нему.

## Как это устроено

```
src/content/docs/en/...        ← актуальная (latest) документация, редактируется как обычно
src/content/docs/ru/...

versions/
├── registry.json              ← порядок версий и метка текущей
├── latest-nav.json            ← навигация для latest
├── 3.0/
│   ├── version.json           ← источник (git-тег), label, removed[]
│   ├── nav.json               ← навигация версии
│   └── content/               ← ТОЛЬКО переопределённые страницы (опционально)
└── 2.0/
    └── ...
```

Плагин подключён в `astro.config.mjs`; `versions/*/version.json` — единственный источник данных о версиях, отдельного шага `version:sync` больше нет.

Пакет прибит к тегу плагина, а не к ветке:

```
"starlight-git-versions": "https://github.com/DIMFLIX/starlight-git-versions/archive/refs/tags/v0.1.1.tar.gz"
```

Так `npm ci` тянет его по HTTPS без git-ключей в CI (npm всё равно нормализует `git+https://` в `ssh://`, а `workflow`-скоуп для правки пайплайна не нужен). Обновление: поменять тег в `package.json` и `npm install`.

```js
starlightGitVersions({
  current: { label: registry.current.label },
  versions: [{ slug: '3.0', ref: 'docs/3.0', layout: 'flat', nav: '3.0/nav.json', ... }],
})
```

При загрузке конфига (и `astro dev`, и `astro build`) плагин:

1. читает конфиг из `astro.config.mjs`;
2. для каждой версии берёт снимок из git-тега (`git ls-tree`/`git show`);
3. для версий с `layout: "flat"` переносит страницы на уровень глубже, правит относительные импорты и ссылки, добавляет `noindex` и явный `slug`; при `layout: "versioned"` страницы уже лежат внутри `<slug>/` и копируются на месте;
4. накладывает файлы из `versions/<v>/content/`;
5. удаляет пути из `removed`;
6. поднимает сайдбар версии, страницу ченджлога, переключатель версий и точки изменений.

Каталоги `src/content/docs/<locale>/<v>/` — **генерируемые**, они в `.gitignore`. `src/generated/` больше не существует: компоненты читают данные из `virtual:starlight-git-versions`.

## Обычная работа

Правите страницы в `src/content/docs/{en,ru}/…` — как раньше. Это актуальная версия.

```bash
npm run dev          # dev-сервер
npm run build        # сборка
```

Архивы материализуются автоматически при старте Astro. Если поменяли тег или `versions/<v>/content/` при запущенном dev-сервере, перезапустите его.

## Выпустить новую версию

```bash
# 1. Зафиксировать текущую документацию как архив
npm run version:freeze -- 3.0

# 2. Проверить, что она собралась
npm run build

# 3. Запушить тег
git push origin docs/3.0
```

`version:freeze` создаёт тег `docs/3.0` на HEAD, папку `versions/3.0/` (`version.json`, `nav.json`) и добавляет версию в реестр. Дальнейшие правки latest не затрагивают архив.

## Поправить страницу в старой версии

Скопируйте **уже сгенерированную** страницу из `src/content/docs/<locale>/<v>/` в `versions/<v>/content/` и правьте копию:

```bash
# Пример: поправить установку в 3.0
mkdir -p versions/3.0/content/en/3.0/installation
cp src/content/docs/en/3.0/installation/builder.mdx \
   versions/3.0/content/en/3.0/installation/builder.mdx
$EDITOR versions/3.0/content/en/3.0/installation/builder.mdx
```

Копировать нужно именно сгенерированный файл: в нём уже поправлены относительные импорты (`../../`) и ссылки (`/en/3.0/...`) под более глубокое расположение. Оверрайды накладываются как есть, без повторных преобразований. Путь внутри `content/` повторяет путь в `src/content/docs/`, включая версию.

## Удалить страницу из старой версии

Добавьте путь в `versions/<v>/version.json`:

```json
{
  "label": "3.0",
  "source": { "type": "git-ref", "ref": "docs/3.0", "layout": "flat" },
  "removed": ["en/3.0/installation/builder/", "ru/3.0/installation/builder/"]
}
```

`removed` принимает путь каталога или отдельного файла относительно `src/content/docs/`.

## Навигация версии

`versions/<v>/nav.json` использует тот же формат, что и `versions/latest-nav.json` (label, translations, autogenerate, link, items). Директории в `autogenerate` подставляются автоматически с префиксом версии. Файл указывается в `version.json`/конфиге плагина как `nav` относительно каталога версий (`3.0/nav.json`).

## Проверка

```bash
npm run build        # падает, если тег не найден или страница не собралась
```

Плагин печатает предупреждения о неизвестных путях в ченджлоге и о пустых архивах. Отдельного `version:check` больше нет — материализация идёт при каждом запуске Astro, лишние файлы удаляются автоматически.

## Локальная разработка на NTFS

Astro/Vite не собирается, если репозиторий лежит на NTFS-разделе (падает резолв `astro:content`). Скрипт зеркалирования копирует проект в `~/.cache/meowrch-wiki-dev` (btrfs) и запускает Astro там:

```bash
npm run dev:home
npm run build:home
```

Перед копированием выполняется `generate:llms` в исходном каталоге — архивам git не нужен, они материализуются уже в зеркале.

## CI

`.github/workflows/deploy.yml` собирает сайт на ubuntu (полная история, `fetch-depth: 0`) и публикует через GitHub Pages. Плагин ставится из git-URL, поэтому в CI не нужен npm-токен, но нужны теги `docs/*` — без них сборка упадёт с «ref not found».

## Ченджлог версии

Ченджлог — авторский файл `versions/<label>/changelog.json` (для текущей версии это, например, `versions/4.1/changelog.json`; при `version:freeze -- 4.1` каталог уже существует, и файл остаётся на месте).

```json
{
  "label": "4.1",
  "summary": { "en": "…", "ru": "…" },
  "highlights": [{ "en": "…", "ru": "…" }],
  "entries": [
    { "path": "meowrch-base/tour", "type": "new", "note": { "en": "…", "ru": "…" } },
    { "path": "introduction/overview", "type": "changed" }
  ]
}
```

- `path` — маршрут без локали и версии, `type` — `new | changed | removed`.
- `summary`, `highlights`, `note` можно писать строкой (один язык) или объектом `{ "en", "ru" }`.
- Заголовки страниц в ченджлоге и в интерфейсе подтягиваются из frontmatter, дублировать их не нужно.

Плагин проверяет, что каждый `path` существует в своей версии, и предупреждает о неизвестных путях: значит, страницу переименовали или удалили — путь в ченджлоге надо поправить.

Версии без `changelog.json` (сейчас `3.0` и `2.0`) показывают на странице `/changelog/` заглушку со ссылкой на архив, ничего не выдумывая.

### Индикаторы и прочитанное

- `DocChangePill` рисует плашку «Новое в 4.1» / «Обновлено в 4.1» на самой странице.
- `DocChangeTracker` (подключён в `VersionBanner`, то есть на каждой странице Starlight) ставит в сайдбаре точку у изменённых страниц и счётчик непрочитанного у ссылки «Что нового». Бейджи считаются только для текущей версии: в архивах их нет.
- Прочитанное хранится в `localStorage`: `meowrch:docs:read:<bucket>:<locale>` (bucket — `latest` или слаг версии). Префикс задан в `astro.config.mjs` (`storagePrefix`), чтобы отметки не потерялись при переезде с самописного версионирования на плагин. Открытие страницы сразу помечает её прочитанной, поэтому точка пропадает при следующей загрузке; на `/changelog/` есть кнопка «Отметить всё прочитанным».
- Новая версия начинается с чистого состояния: ключ включает слаг версии, поэтому после переезда `latest` → `4.2` старые отметки не применяются к новым записям.
