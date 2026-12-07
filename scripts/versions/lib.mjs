import { execFileSync } from 'node:child_process';
import {
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';

export const ROOT = process.cwd();
export const DOCS_DIR = path.join(ROOT, 'src', 'content', 'docs');
export const VERSIONS_DIR = path.join(ROOT, 'versions');
export const REGISTRY_PATH = path.join(VERSIONS_DIR, 'registry.json');
export const VERSION_SLUG_RE = /^\d+(?:\.\d+)*$/;

export function isVersionSlug(value) {
	return typeof value === 'string' && VERSION_SLUG_RE.test(value);
}

export function readJson(file) {
	return JSON.parse(readFileSync(file, 'utf8'));
}

export function writeJson(file, value) {
	writeFileSync(file, `${JSON.stringify(value, null, '\t')}\n`);
}

export function readRegistry() {
	const registry = readJson(REGISTRY_PATH);
	return {
		current: { label: registry.current?.label ?? 'latest' },
		locales: registry.locales ?? ['en', 'ru'],
		versions: registry.versions ?? [],
	};
}

export function readVersionConfig(slug) {
	const file = path.join(VERSIONS_DIR, slug, 'version.json');
	if (!existsSync(file)) {
		throw new Error(`Missing version config for "${slug}": ${path.relative(ROOT, file)}`);
	}
	return readJson(file);
}

function gitArgs() {
	const gitDir = process.env.WIKI_GIT_DIR;
	return gitDir ? ['--git-dir', path.resolve(gitDir)] : [];
}

export function git(args) {
	return execFileSync('git', [...gitArgs(), ...args], {
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024,
		stdio: ['ignore', 'pipe', 'pipe'],
	});
}

export function refExists(ref) {
	try {
		git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
		return true;
	} catch {
		return false;
	}
}

export function listRefFiles(ref, prefix) {
	return git(['ls-tree', '-r', '--name-only', ref, '--', prefix])
		.split('\n')
		.map((entry) => entry.trim())
		.filter(Boolean);
}

export function showRefFile(ref, repoPath) {
	return git(['show', `${ref}:${repoPath}`]);
}

export function walkFiles(dir, result = []) {
	if (!existsSync(dir)) return result;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walkFiles(full, result);
		else if (entry.isFile()) result.push(full);
	}
	return result;
}

export function walkDocsFiles(dir, result = []) {
	return walkFiles(dir, result).filter((file) => /\.(md|mdx)$/.test(file));
}

/** Route for a docs file, relative to the locale directory and version-less. */
export function routeFromFile(dir, file, versionSlug) {
	let rel = path.relative(dir, file).split(path.sep).join('/');
	rel = rel.replace(/\.(md|mdx)$/, '');
	if (rel === 'index') rel = '';
	else if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length);
	if (versionSlug) {
		if (rel === versionSlug) rel = '';
		else if (rel.startsWith(`${versionSlug}/`)) rel = rel.slice(versionSlug.length + 1);
	}
	return rel;
}

export function escapeRegExp(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/;

function splitFrontmatter(content) {
	const match = content.match(FRONTMATTER_RE);
	if (!match) return { frontmatter: null, body: content };
	return { frontmatter: match[1], body: content.slice(match[0].length) };
}

function joinFrontmatter(frontmatter, body) {
	if (frontmatter === null) return body;
	return `---\n${frontmatter.replace(/\r\n/g, '\n')}\n---\n${body}`;
}

const NOINDEX_BLOCK = [
	'head:',
	'  - tag: meta',
	'    attrs:',
	'      name: robots',
	'      content: noindex,follow',
].join('\n');

/** Keep archived pages out of search engines. Applied at sync time. */
export function ensureNoindex(content) {
	const { frontmatter, body } = splitFrontmatter(content);
	if (frontmatter === null) return content;
	if (/noindex/i.test(frontmatter)) return content;
	// Do not append a duplicate `head` key when the author already customized it.
	if (/^head\s*:/m.test(frontmatter)) return content;
	const normalized = frontmatter.replace(/\s+$/, '');
	return joinFrontmatter(`${normalized}\n${NOINDEX_BLOCK}`, body);
}

function rewriteLinks(text, slug, locales) {
	const localePattern = [...locales].map(escapeRegExp).join('|') || 'en|ru';
	const prefix = `(\\/(?:${localePattern})\\/)(?!${escapeRegExp(slug)}\\/)`;
	return text.replace(
		new RegExp(`(\\]\\(|href=["']|link:\\s*["']?)${prefix}`, 'g'),
		(_match, lead, localePrefix) => `${lead}${localePrefix}${slug}/`
	);
}

/**
 * Move a page one directory deeper inside the docs tree: rewrite relative
 * imports/assets and absolute internal links so the archived copy keeps working.
 *
 * A `slug` is written explicitly because Astro derives slugs from the file path
 * through `github-slugger`, which strips dots (`3.0` -> `30`).
 */
export function transformForArchive(content, { slug, locale, route }) {
	const { frontmatter, body } = splitFrontmatter(content);
	const locales = readRegistry().locales;
	const explicitSlug = route ? `${locale}/${slug}/${route}` : `${locale}/${slug}`;
	let nextFrontmatter = frontmatter;
	let nextBody = body;

	if (nextFrontmatter !== null) {
		const lines = nextFrontmatter.split('\n');
		const slugLine = `slug: ${explicitSlug}`;
		const slugIndex = lines.findIndex((line) => /^slug\s*:/.test(line));
		if (slugIndex === -1) lines.unshift(slugLine);
		else lines[slugIndex] = slugLine;
		nextFrontmatter = lines.join('\n');
		// Asset paths in `hero.image.file` and similar fields gain one level.
		nextFrontmatter = nextFrontmatter.replace(/(file:\s*['"]?)\.\.\//g, '$1../../');
		nextFrontmatter = rewriteLinks(nextFrontmatter, slug, locales);
	}

	nextBody = nextBody.replace(/(from\s+['"])\.\.\//g, '$1../../');
	nextBody = rewriteLinks(nextBody, slug, locales);

	return ensureNoindex(joinFrontmatter(nextFrontmatter, nextBody));
}

/** Read-only scan of the materialized docs tree used by the Astro config. */
export function collectVersionData() {
	const registry = readRegistry();
	const versions = [];
	for (const slug of registry.versions) {
		if (!isVersionSlug(slug)) {
			throw new Error(`Invalid version slug "${slug}": expected something like "3.0".`);
		}
		const config = readVersionConfig(slug);
		const routes = [];
		for (const locale of registry.locales) {
			routes.push(...collectRoutes(path.join(DOCS_DIR, locale, slug), slug));
		}
		versions.push({
			slug,
			label: config.label ?? slug,
			routes: [...new Set(routes)].sort(),
		});
	}

	const currentRoutes = [];
	for (const locale of registry.locales) {
		const localeDir = path.join(DOCS_DIR, locale);
		if (!existsSync(localeDir)) continue;
		for (const file of walkDocsFiles(localeDir)) {
			const rel = path.relative(localeDir, file).split(path.sep).join('/');
			const first = rel.split('/')[0];
			if (isVersionSlug(first)) continue;
			currentRoutes.push(routeFromFile(localeDir, file));
		}
	}

	return {
		locales: registry.locales,
		current: {
			label: registry.current.label,
			routes: [...new Set(currentRoutes)].sort(),
		},
		versions,
	};
}

/** Frontmatter `title` of a docs file, used to label changelog entries. */
function frontmatterTitle(file) {
	const { frontmatter } = splitFrontmatter(readFileSync(file, 'utf8'));
	if (frontmatter === null) return null;
	const match = frontmatter.match(/^title\s*:\s*(.+?)\s*$/m);
	if (!match) return null;
	return match[1].replace(/^['"]|['"]$/g, '').trim() || null;
}

/** route -> page title for one locale (latest docs when `versionSlug` is null). */
function collectTitles(locale, versionSlug) {
	const base = path.join(DOCS_DIR, locale);
	const titles = new Map();
	if (!existsSync(base)) return titles;
	if (versionSlug) {
		const dir = path.join(base, versionSlug);
		for (const file of walkDocsFiles(dir)) {
			titles.set(routeFromFile(base, file, versionSlug), frontmatterTitle(file));
		}
		return titles;
	}
	for (const file of walkDocsFiles(base)) {
		const rel = path.relative(base, file).split(path.sep).join('/');
		if (isVersionSlug(rel.split('/')[0])) continue;
		titles.set(routeFromFile(base, file), frontmatterTitle(file));
	}
	return titles;
}

const CHANGE_TYPES = new Set(['new', 'changed', 'removed']);

/** Authored changelog of a version (`versions/<slug>/changelog.json`). */
function readChangelogConfig(slug) {
	const file = path.join(VERSIONS_DIR, slug, 'changelog.json');
	return existsSync(file) ? readJson(file) : null;
}

/**
 * Changelog per version bucket (`latest`, `3.0`, ...). Entries are authored in
 * `versions/<slug>/changelog.json` relative to the previously archived version
 * and are enriched with the page titles of every locale. Archives without a
 * changelog file keep an empty bucket, so the UI can fall back to the archive
 * description instead of inventing changes.
 */
export function collectChangelog() {
	const registry = readRegistry();
	const versionData = collectVersionData();
	const problems = [];

	const build = (bucket, slug, label, routes) => {
		const config = readChangelogConfig(slug);
		const titles = {};
		for (const locale of registry.locales) {
			titles[locale] = collectTitles(locale, bucket === 'latest' ? null : slug);
		}
		const entries = [];
		for (const entry of config?.entries ?? []) {
			const route = String(entry.path ?? '').replace(/^\/+|\/+$/g, '');
			if (!CHANGE_TYPES.has(entry.type)) {
				problems.push(`${slug}: unknown change type "${entry.type}" for "${route}"`);
				continue;
			}
			if (!routes.includes(route)) {
				problems.push(`${slug}: changelog path "${route}" is not a page of this version`);
				continue;
			}
			const entryTitles = {};
			for (const locale of registry.locales) {
				entryTitles[locale] = titles[locale].get(route) ?? null;
			}
			entries.push({
				path: route,
				type: entry.type,
				note: entry.note ?? null,
				titles: entryTitles,
			});
		}
		return {
			label: config?.label ?? label,
			summary: config?.summary ?? null,
			highlights: config?.highlights ?? [],
			entries,
		};
	};

	const changelog = {
		latest: build('latest', versionData.current.label, versionData.current.label, versionData.current.routes),
	};
	for (const version of versionData.versions) {
		changelog[version.slug] = build(version.slug, version.slug, version.label, version.routes);
	}

	return { changelog, problems };
}

export function writeChangelogData(changelog) {
	const file = path.join(ROOT, 'src', 'generated', 'changelog.json');
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, `${JSON.stringify(changelog, null, 2)}\n`);
}

function collectRoutes(dir, versionSlug) {
	return walkDocsFiles(dir)
		.map((file) => routeFromFile(dir, file, versionSlug))
		.filter((route, index, all) => all.indexOf(route) === index)
		.sort();
}

function cleanVersionDirectories(locales, keep) {
	for (const locale of locales) {
		const localeDir = path.join(DOCS_DIR, locale);
		if (!existsSync(localeDir)) continue;
		for (const entry of readdirSync(localeDir, { withFileTypes: true })) {
			if (!entry.isDirectory() || !isVersionSlug(entry.name)) continue;
			if (keep.has(entry.name)) continue;
			rmSync(path.join(localeDir, entry.name), { recursive: true, force: true });
		}
	}
}

/**
 * Files an archived version should contain: transformed git snapshot, then
 * overrides, minus removed entries. Keys are docs-relative paths.
 */
function expectedVersionFiles(slug, config, locales) {
	const files = new Map();
	const source = config.source ?? { type: 'current-tree' };

	if (source.type === 'git-ref') {
		if (!refExists(source.ref)) {
			throw new Error(
				`Version "${slug}" references missing git ref "${source.ref}". ` +
					'Create it with `npm run version:freeze` or push the tag (fetch-depth: 0 in CI).'
			);
		}

		for (const locale of locales) {
			if (source.layout === 'versioned') {
				const prefix = `src/content/docs/${locale}/${slug}`;
				for (const repoPath of listRefFiles(source.ref, prefix)) {
					const rel = repoPath.slice(prefix.length + 1);
					if (!rel || rel.startsWith('_')) continue;
					const content = showRefFile(source.ref, repoPath);
					files.set(
						`${locale}/${slug}/${rel}`,
						/\.(md|mdx)$/.test(rel) ? ensureNoindex(content) : content
					);
				}
				continue;
			}

			const prefix = `src/content/docs/${locale}`;
			for (const repoPath of listRefFiles(source.ref, prefix)) {
				const rel = repoPath.slice(prefix.length + 1);
				if (!rel || rel.startsWith('_')) continue;
				const segments = rel.split('/');
				// Skip archived versions that may be present in the snapshot itself.
				if (segments.length > 1 && isVersionSlug(segments[0])) continue;
				const content = showRefFile(source.ref, repoPath);
				const route = routeFromFile(prefix, repoPath, null);
				files.set(
					`${locale}/${slug}/${rel}`,
					/\.(md|mdx)$/.test(rel)
						? transformForArchive(content, { slug, locale, route })
						: content
				);
			}
		}
	}

	const overridesRoot = path.join(VERSIONS_DIR, slug, 'content');
	if (existsSync(overridesRoot)) {
		for (const file of walkFiles(overridesRoot)) {
			const rel = path.relative(overridesRoot, file).split(path.sep).join('/');
			const content = readFileSync(file, 'utf8');
			files.set(rel, /\.(md|mdx)$/.test(rel) ? ensureNoindex(content) : content);
		}
	}

	for (const rel of config.removed ?? []) {
		for (const key of [...files.keys()]) {
			if (key === rel || key.startsWith(`${rel.replace(/\/$/, '')}/`)) files.delete(key);
		}
	}

	return files;
}

function writeVersionFiles(files) {
	for (const [rel, content] of files) {
		const dest = path.join(DOCS_DIR, rel);
		mkdirSync(path.dirname(dest), { recursive: true });
		writeFileSync(dest, content);
	}
}

/** Data consumed by the Astro config, route middleware and UI components. */
export function writeGeneratedData(data) {
	const file = path.join(ROOT, 'src', 'generated', 'versions.json');
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

export function syncVersions() {
	const registry = readRegistry();
	const keep = new Set(registry.versions.filter(isVersionSlug));
	cleanVersionDirectories(registry.locales, keep);

	for (const slug of registry.versions) {
		if (!isVersionSlug(slug)) {
			throw new Error(`Invalid version slug "${slug}": expected something like "3.0".`);
		}
		const config = readVersionConfig(slug);
		const files = expectedVersionFiles(slug, config, registry.locales);

		// Reset the version directories so stale pages disappear.
		for (const locale of registry.locales) {
			rmSync(path.join(DOCS_DIR, locale, slug), { recursive: true, force: true });
		}
		writeVersionFiles(files);
	}

	const data = collectVersionData();
	writeGeneratedData(data);

	const { changelog, problems } = collectChangelog();
	writeChangelogData(changelog);
	if (problems.length) {
		console.warn(`version sync warnings:\n  - ${problems.join('\n  - ')}`);
	}

	return data;
}

export function checkVersions() {
	const registry = readRegistry();
	const problems = [];

	for (const slug of registry.versions) {
		if (!isVersionSlug(slug)) {
			problems.push(`Invalid version slug "${slug}"`);
			continue;
		}
		let files;
		try {
			files = expectedVersionFiles(slug, readVersionConfig(slug), registry.locales);
		} catch (error) {
			problems.push(error.message);
			continue;
		}
		for (const [rel, expected] of files) {
			const dest = path.join(DOCS_DIR, rel);
			if (!existsSync(dest)) {
				problems.push(`Missing materialized page: ${rel}`);
				continue;
			}
			if (readFileSync(dest, 'utf8') !== expected) {
				problems.push(`Outdated materialized page: ${rel}`);
			}
		}
		for (const locale of registry.locales) {
			for (const file of walkFiles(path.join(DOCS_DIR, locale, slug))) {
				const rel = path.relative(DOCS_DIR, file).split(path.sep).join('/');
				if (!files.has(rel)) problems.push(`Unexpected archived file: ${rel}`);
			}
		}
	}

	problems.push(...collectChangelog().problems.map((problem) => `changelog: ${problem}`));

	if (problems.length) {
		throw new Error(`Version archive is out of date:\n  - ${problems.join('\n  - ')}`);
	}
	return collectVersionData();
}
