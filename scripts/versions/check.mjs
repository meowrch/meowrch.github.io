#!/usr/bin/env node
import { checkVersions, collectChangelog, writeChangelogData, writeGeneratedData } from './lib.mjs';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

/** Throw (after rewriting) when a generated file no longer matches the sources. */
function assertFresh(name, data) {
	const file = path.join(process.cwd(), 'src', 'generated', name);
	const expected = `${JSON.stringify(data, null, 2)}\n`;
	if (!existsSync(file) || readFileSync(file, 'utf8') !== expected) {
		if (name === 'versions.json') writeGeneratedData(data);
		else writeChangelogData(data);
		throw new Error(`${name} was stale and has been rewritten. Commit the result.`);
	}
}

try {
	const data = checkVersions();
	const { changelog } = collectChangelog();

	assertFresh('versions.json', data);
	assertFresh('changelog.json', changelog);

	console.log('Version data is up to date.');
} catch (error) {
	console.error(`version:check failed: ${error.message}`);
	process.exit(1);
}
