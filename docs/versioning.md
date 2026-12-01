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
