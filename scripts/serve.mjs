#!/usr/bin/env node
/**
 * Serves the production build from the btrfs mirror.
 *
 * `astro preview` is unreliable here: it dies when detached, and Astro cannot
 * even build in the NTFS working copy. This is a small static server with the
 * two behaviours the site actually needs:
 *
 * - `/en/foo/` resolves to `en/foo/index.html`
 * - unknown paths return `404.html` so the version-aware 404 page is used
 *
 * Usage: npm run serve [-- --port 4321]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const portFlag = args.indexOf('--port');
const PORT = Number(portFlag === -1 ? process.env.PORT ?? 4321 : args[portFlag + 1]);
const ROOT = path.join(os.homedir(), '.cache', 'meowrch-wiki-dev', 'dist');

if (!existsSync(path.join(ROOT, 'index.html'))) {
	console.error(`No build found at ${ROOT}`);
	console.error('Run `npm run build:home` first.');
	process.exit(1);
}

const MIME = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
	'.ico': 'image/x-icon',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
	'.wasm': 'application/wasm',
	'.txt': 'text/plain; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
};

/** Resolve a URL path to a file inside ROOT, or undefined. */
function resolveFile(urlPath) {
	const decoded = decodeURIComponent(urlPath.split('?')[0]);
	const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
	const target = path.join(ROOT, normalized);
	if (!target.startsWith(ROOT)) return undefined;

	if (existsSync(target)) {
		const stat = statSync(target);
		if (stat.isFile()) return target;
		if (stat.isDirectory()) {
			const index = path.join(target, 'index.html');
			if (existsSync(index)) return index;
		}
	}
	return undefined;
}

const server = createServer(async (req, res) => {
	const found = resolveFile(req.url ?? '/');
	if (found) {
		const ext = path.extname(found).toLowerCase();
		res.writeHead(200, { 'content-type': MIME[ext] ?? 'application/octet-stream' });
		createReadStream(found).pipe(res);
		return;
	}

	// A path without a trailing slash that maps to a directory gets a redirect,
	// matching `trailingSlash: 'always'` in astro.config.mjs.
	const decoded = decodeURIComponent((req.url ?? '/').split('?')[0]);
	if (!decoded.endsWith('/')) {
		const dir = path.join(ROOT, decoded);
		if (existsSync(dir) && statSync(dir).isDirectory()) {
			res.writeHead(301, { location: `${decoded}/` });
			res.end();
			return;
		}
	}

	res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
	res.end(await readFile(path.join(ROOT, '404.html')));
});

server.listen(PORT, () => {
	console.log(`Meowrch Wiki: http://localhost:${PORT}/`);
	console.log(`  serving ${ROOT}`);
});
