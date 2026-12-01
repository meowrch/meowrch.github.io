#!/usr/bin/env node
import { checkVersions, writeGeneratedData } from './lib.mjs';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

try {
	const data = checkVersions();
	const file = path.join(process.cwd(), 'src', 'generated', 'versions.json');
	if (!existsSync(file) || readFileSync(file, 'utf8') !== `${JSON.stringify(data, null, 2)}\n`) {
		writeGeneratedData(data);
		throw new Error('Generated version data was stale and has been rewritten. Commit the result.');
	}
	console.log('Version data is up to date.');
} catch (error) {
	console.error(`version:check failed: ${error.message}`);
	process.exit(1);
}
