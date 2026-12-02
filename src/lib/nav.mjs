import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { VERSION_SLUG_RE } from './versions.mjs';

const ROOT = process.cwd();
const VERSIONS_DIR = path.join(ROOT, 'versions');

function readJson(file) {
	return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * Version registry: current label, locales and archived slugs.
 *
 * The git ref, docs layout and removed routes of every archive live in
 * `versions/<slug>/version.json` and are read straight by `astro.config.mjs`.
 */
export function readRegistry() {
	const registry = readJson(path.join(VERSIONS_DIR, 'registry.json'));
	return {
		current: { label: registry.current?.label ?? 'latest' },
		locales: registry.locales ?? ['en', 'ru'],
		versions: (registry.versions ?? []).filter((slug) => VERSION_SLUG_RE.test(slug)),
	};
}

/** Navigation config of the latest docs, passed to Starlight as its sidebar. */
export function readNav() {
	const file = path.join(VERSIONS_DIR, 'latest-nav.json');
	if (!existsSync(file)) throw new Error(`Missing navigation file: ${path.relative(ROOT, file)}`);
	return readJson(file);
}
