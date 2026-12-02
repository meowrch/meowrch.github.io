/**
 * Read state of wiki pages, shared by the sidebar markers and the changelog
 * page. Keys are scoped by version bucket and locale, so a new documentation
 * version starts with a clean “unread” state instead of inheriting old marks.
 *
 * Buckets are version filter ids: `latest` for the current docs, `3.0` etc.
 * for archives.
 */

const PREFIX = 'meowrch:docs:read:';

export function readKey(bucket, locale) {
	return `${PREFIX}${bucket}:${locale}`;
}

/** Set of routes the visitor has already opened in this bucket + locale. */
export function loadReadSet(key) {
	try {
		const raw = globalThis.localStorage?.getItem(key);
		if (!raw) return new Set();
		const parsed = JSON.parse(raw);
		return new Set(Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []);
	} catch {
		return new Set();
	}
}

export function saveReadSet(key, set) {
	try {
		globalThis.localStorage?.setItem(key, JSON.stringify([...set]));
	} catch {
		// Private mode or disabled storage: markers simply stay visible.
	}
}

export function markRead(bucket, locale, route) {
	const key = readKey(bucket, locale);
	const read = loadReadSet(key);
	if (read.has(route)) return false;
	read.add(route);
	saveReadSet(key, read);
	return true;
}

export function clearRead(bucket, locale) {
	try {
		globalThis.localStorage?.removeItem(readKey(bucket, locale));
	} catch {
		// ignore
	}
}
