#!/usr/bin/env node
/**
 * Astro/Vite cannot build the wiki when the repository lives on an NTFS mount
 * (the content collection virtual module fails to resolve). This script mirrors
 * the project into a btrfs directory and runs Astro there, so the working copy
 * can stay wherever the user keeps it.
 *
 * Version archives are materialized in the source checkout first (this needs
 * access to the git tags), then the whole project is rsynced into the mirror.
 *
 * Usage: npm run dev:home / npm run build:home
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const command = process.argv[2] ?? 'dev';
const passthrough = process.argv.slice(3);

const MIRROR_ROOT = path.join(os.homedir(), '.cache', 'meowrch-wiki-dev');
const SYNC_PATHS = [
	'astro.config.mjs',
	'tsconfig.json',
	'package.json',
	'package-lock.json',
	'src',
	'public',
	'scripts',
	'versions',
];
const IGNORED = ['node_modules', '.astro', 'dist', '.git'];

function run(file, args, options = {}) {
	return execFileSync(file, args, { stdio: 'inherit', ...options });
}

run('node', ['scripts/generate-llms.mjs'], { cwd: ROOT });

mkdirSync(MIRROR_ROOT, { recursive: true });
run('rsync', [
	'-a',
	'--delete',
	...IGNORED.flatMap((name) => ['--exclude', name]),
	...SYNC_PATHS,
	`${ROOT.replace(/\/$/, '')}/`,
	`${MIRROR_ROOT}/`,
]);

const installed = path.join(MIRROR_ROOT, 'node_modules');
const stamp = path.join(installed, '.lock-hash');
const lock = path.join(MIRROR_ROOT, 'package-lock.json');
const lockHash = existsSync(lock) ? String(readFileSync(lock, 'utf8').length) : '';
const previous = existsSync(stamp) ? readFileSync(stamp, 'utf8') : '';
if (!existsSync(installed) || previous !== lockHash) {
	console.log('[mirror] installing dependencies in the btrfs mirror…');
	// npm 12 refuses to fetch URL dependencies unless told to. "root" limits the
	// permission to the ones declared in this package.json (starlight-git-versions).
	const npmHelp = execFileSync('npm', ['ci', '--help'], { encoding: 'utf8' });
	const allowRemote = npmHelp.includes('--allow-remote') ? ['--allow-remote=root'] : [];
	run('npm', ['ci', '--silent', ...allowRemote], { cwd: MIRROR_ROOT });
	writeFileSync(stamp, lockHash);
}

console.log(`[mirror] ${MIRROR_ROOT}`);
const child = spawn(
	path.join(MIRROR_ROOT, 'node_modules', '.bin', 'astro'),
	[command, ...passthrough],
	{
		cwd: MIRROR_ROOT,
		stdio: 'inherit',
		// The mirror has no `.git`. The version plugin runs plain `git` in the
		// project root, so it needs GIT_DIR; `version:freeze` reads WIKI_GIT_DIR.
		// Both point at the source checkout.
		env: {
			...process.env,
			GIT_DIR: path.join(ROOT, '.git'),
			WIKI_GIT_DIR: path.join(ROOT, '.git'),
		},
	}
);
child.on('exit', (code) => process.exit(code ?? 0));
