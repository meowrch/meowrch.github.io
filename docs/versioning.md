# Версионирование документации

Вики использует **своё** версионирование вместо `starlight-versions`. Старые версии не копируются в рабочее дерево: снимок каждой версии хранится в git-теге, а в репозитории лежат только правки к нему.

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

При `npm run predev`/`prebuild` скрипт `scripts/versions/sync.mjs`:

1. читает `versions/registry.json`;
2. для каждой версии берёт снимок из git-тега (`git show <tag>:<path>`);
3. для версий с `layout: "flat"` переносит страницы на уровень глубже, правит относительные импорты и абсолютные ссылки, добавляет `noindex` и явный `slug`;
4. накладывает файлы из `versions/<v>/content/`;
5. удаляет пути из `removed`;
6. пишет `src/generated/versions.json` для сайдбара, переключателя версий и поиска.

Каталоги `src/content/docs/<locale>/<v>/` и `src/generated/` — **генерируемые**, они в `.gitignore`.

## Обычная работа

Правите страницы в `src/content/docs/{en,ru}/…` — как раньше. Это актуальная версия.

```bash
npm run dev:home     # dev-сервер на btrfs-зеркале (см. ниже)
npm run build:home   # сборка на btrfs-зеркале
```

## Выпустить новую версию

```bash
# 1. Зафиксировать текущую документацию как архив
npm run version:freeze -- 3.0

# 2. Проверить, что она собралась
npm run build:home

# 3. Запушить тег
git push origin docs/3.0
```

`version:freeze` создаёт тег `docs/3.0` на HEAD, папку `versions/3.0/` (`version.json`, `nav.json`) и добавляет версию в реестр. Дальнейшие правки latest не затрагивают архив.

## Поправить страницу в старой версии

Скопируйте **уже сгенерированную** страницу из `src/content/docs/<locale>/<v>/` в `versions/<v>/content/` и правьте копию:

```bash
# Пример: поправить установку в 3.0
npm run version:sync          # чтобы архив был на диске
mkdir -p versions/3.0/content/en/3.0/installation
cp src/content/docs/en/3.0/installation/builder.mdx \
   versions/3.0/content/en/3.0/installation/builder.mdx
$EDITOR versions/3.0/content/en/3.0/installation/builder.mdx
npm run version:sync
```

Копировать нужно именно сгенерированный файл: в нём уже поправлены относительные импорты (`../../`) и ссылки (`/en/3.0/...`) под более глубокое расположение. Оверрайды накладываются как есть, без повторных преобразований.

Путь внутри `content/` повторяет путь в `src/content/docs/`, включая версию.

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

`versions/<v>/nav.json` использует тот же формат, что и `versions/latest-nav.json` (label, translations, autogenerate, link, items). Директории в `autogenerate` подставляются автоматически с префиксом версии.

## Проверка

```bash
npm run version:check    # сверяет материализованные файлы с ожидаемыми
npm run version:sync     # перегенерировать
```

`version:check` падает, если архив устарел после правки тега/оверрайдов или в дереве остались лишние файлы.

## Локальная разработка на NTFS

Astro/Vite не собирается, если репозиторий лежит на NTFS-разделе (падает резолв `astro:content`). Скрипт зеркалирования копирует проект в `~/.cache/meowrch-wiki-dev` (btrfs) и запускает Astro там:

```bash
npm run dev:home
npm run build:home
```

Перед копированием выполняются `version:sync` и `generate:llms` в исходном каталоге, потому что им нужен доступ к git-тегам.

## CI

`.github/workflows/deploy.yml` собирает сайт на ubuntu (полная история, `fetch-depth: 0`) и публикует через GitHub Pages. Теги `docs/*` должны быть запушены — иначе `version:sync` сообщит об отсутствующем ref.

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

- `path` — маршрут без локали и версии (как в `src/generated/versions.json`), `type` — `new | changed | removed`.
- `summary`, `highlights`, `note` можно писать строкой (один язык) или объектом `{ "en", "ru" }`.
- Заголовки страниц в ченджлоге и в интерфейсе подтягиваются из frontmatter, дублировать их не нужно.

`npm run version:sync` собирает файлы в `src/generated/changelog.json`, проверяет, что каждый `path` существует в своей версии, и пишет предупреждение о неизвестных путях; `npm run version:check` на них падает. Предупреждения означают, что страницу переименовали или удалили — путь в ченджлоге надо поправить.

Версии без `changelog.json` (сейчас `3.0` и `2.0`) показывают на странице `/changelog/` заглушку со ссылкой на архив, ничего не выдумывая.

### Индикаторы и прочитанное

- `DocChangePill` рисует плашку «Новое в 4.1» / «Обновлено в 4.1» на самой странице.
- `DocChangeTracker` (подключён в `VersionBanner`, то есть на каждой странице Starlight) ставит в сайдбаре точку у изменённых страниц и счётчик непрочитанного у ссылки «Что нового». Бейджи считаются только для текущей версии: в архивах их нет.
- Прочитанное хранится в `localStorage`: `meowrch:docs:read:<bucket>:<locale>` (bucket — `latest` или слаг версии). Открытие страницы сразу помечает её прочитанной, поэтому точка пропадает при следующей загрузке; на `/changelog/` есть кнопка «Отметить всё прочитанным».
- Новая версия начинается с чистого состояния: ключ включает слаг версии, поэтому после переезда `latest` → `4.2` старые отметки не применяются к новым записям.
