/**
 * Helpers shared by the Astro config, route middleware and UI components.
 * Everything here is plain ESM so it can run both at build time and in Vite.
 */

export const VERSION_SLUG_RE = /^\d+(?:\.\d+)*$/;

/** Latest version bucket used for pages that live outside archive directories. */
export const LATEST_ID = 'latest';

/**
 * Split a Starlight slug into locale, version and the version-less route.
 *
 * `en/introduction/overview` -> `{ locale: 'en', version: null, route: 'introduction/overview' }`
 * `ru/3.0/installation/builder` -> `{ locale: 'ru', version: '3.0', route: 'installation/builder' }`
 */
export function parseSlug(slug, locales = ['en', 'ru']) {
	const segments = String(slug ?? '').split('/').filter(Boolean);
	const locale = segments[0] && locales.includes(segments[0]) ? segments[0] : null;
	const rest = locale ? segments.slice(1) : segments;
	const [maybeVersion, ...routeSegments] = rest;
	const version = maybeVersion && VERSION_SLUG_RE.test(maybeVersion) ? maybeVersion : null;
	const route = (version ? routeSegments : rest).join('/');
	return { locale, version, route };
}

/** Identifier used for the Pagefind `version` filter. */
export function versionFilterId(version) {
	return version ?? LATEST_ID;
}

/** Locale-aware URL for a route inside a version (or the latest docs). */
export function routeUrl({ locale, version, route = '' }) {
	const parts = [locale, version, route].filter(Boolean).join('/');
	return parts ? `/${parts}/` : '/';
}

/** Root URL of a version (or latest docs) for a locale. */
export function versionUrl({ locale, version }) {
	return routeUrl({ locale, version });
}

/** Human-readable version label, falling back to the slug. */
export function versionLabel(versionEntry, fallback = 'latest') {
	return versionEntry?.label ?? fallback;
}
