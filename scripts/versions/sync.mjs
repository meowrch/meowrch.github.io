#!/usr/bin/env node
import { syncVersions } from './lib.mjs';

try {
	const data = syncVersions();
	const archives = data.versions.map((version) => `${version.label} (${version.routes.length} pages)`);
	console.log(
		`Versions synced: current ${data.current.label} (${data.current.routes.length} pages)` +
			(archives.length ? `; archived ${archives.join(', ')}` : '')
	);
} catch (error) {
	console.error(`version:sync failed: ${error.message}`);
	process.exit(1);
}
