import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

import versionsData from './generated/versions.json';
import { parseSlug } from './lib/versions.mjs';

/**
 * Keep only the sidebar group of the version being read and drop prev/next
 * links that would jump into another version.
 *
 * The sidebar config in `astro.config.mjs` contains one group per version
 * (labelled `__current` for the latest docs and by version slug for archives).
 */
export const onRequest = defineRouteMiddleware((context) => {
	const { starlightRoute } = context.locals;
	const { entry, pagination } = starlightRoute;
	const { locale, version } = parseSlug(entry.slug, versionsData.locales);
	const groupLabel = version ?? '__current';

	const group = starlightRoute.sidebar.find(
		(item) => item.type === 'group' && item.label === groupLabel
	);
	if (group && group.type === 'group') {
		starlightRoute.sidebar = group.entries;
	}

	const inVersion = (href) => {
		const parsed = parseSlug(String(href ?? '').replace(/^\/+/, ''), versionsData.locales);
		return parsed.version === version && (!locale || !parsed.locale || parsed.locale === locale);
	};

	if (pagination.prev && !inVersion(pagination.prev.href)) pagination.prev = undefined;
	if (pagination.next && !inVersion(pagination.next.href)) pagination.next = undefined;
});
