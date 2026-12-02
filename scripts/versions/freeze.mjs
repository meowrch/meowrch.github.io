#!/usr/bin/env node
/**
 * Freeze the current docs as a new archived version.
 *
 * Usage:
 *   npm run version:freeze -- 3.0            # tag HEAD as docs/3.0
 *   npm run version:freeze -- 3.0 --label "3.0.1"
 *   npm run version:freeze -- 3.0 --ref main # tag another ref
 *
 * The tag contains the docs snapshot; the archive itself stays out of the
 * working tree and is materialized by the plugin when Astro starts.
 */
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

import {
	ROOT,
	VERSIONS_DIR,
	git,
	isVersionSlug,
	readJson,
	refExists,
	writeJson,
} from './lib.mjs';

const args = process.argv.slice(2);
const positional = args.filter((arg) => !arg.startsWith('--'));
const slug = positional[0];

function flag(name, fallback) {
	const index = args.indexOf(`--${name}`);
	return index === -1 ? fallback : args[index + 1];
}

if (!slug) {
	console.error('Usage: npm run version:freeze -- <slug> [--ref <git-ref>] [--label <label>]');
	process.exit(1);
}
if (!isVersionSlug(slug)) {
	console.error(`Invalid version slug "${slug}": expected something like "3.0".`);
	process.exit(1);
}

const ref = flag('ref', 'HEAD');
const label = flag('label', slug);
const tag = `docs/${slug}`;
const registryPath = path.join(VERSIONS_DIR, 'registry.json');
const registry = readJson(registryPath);

if (registry.versions.includes(slug)) {
	console.error(`Version "${slug}" is already registered in versions/registry.json.`);
	process.exit(1);
}
if (refExists(tag)) {
	console.error(`Git tag "${tag}" already exists. Delete it first if you really want to re-tag.`);
	process.exit(1);
}

const commit = git(['rev-parse', ref]).trim();

git(['tag', '-a', tag, commit, '-m', `Documentation snapshot for Meowrch ${label}`]);
console.log(`Tagged ${tag} -> ${commit.slice(0, 10)} (${ref})`);

const versionDir = path.join(VERSIONS_DIR, slug);
mkdirSync(versionDir, { recursive: true });

if (!existsSync(path.join(versionDir, 'version.json'))) {
	writeJson(path.join(versionDir, 'version.json'), {
		label,
		source: { type: 'git-ref', ref: tag, layout: 'flat' },
		removed: [],
	});
}

if (!existsSync(path.join(versionDir, 'nav.json'))) {
	const nav = path.join(VERSIONS_DIR, 'latest-nav.json');
	writeJson(path.join(versionDir, 'nav.json'), readJson(nav));
	console.log(`Seeded versions/${slug}/nav.json from versions/latest-nav.json — adjust labels if needed.`);
}

registry.versions = [...registry.versions, slug];
writeJson(registryPath, registry);
console.log(`Registered version "${slug}". The archive is built from ref \`${ref}\` when Astro starts.`);
console.log(`Remember to push the tag: git push origin ${tag}`);
