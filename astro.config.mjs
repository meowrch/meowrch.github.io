// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import catppuccin from "@catppuccin/starlight";
import starlightGitVersions from 'starlight-git-versions';

import { readNav, readRegistry } from './src/lib/nav.mjs';

/**
 * Versioning is configured from `versions/` only: the registry lists the
 * current label and archived slugs, every `versions/<slug>/version.json`
 * carries its git ref, docs layout and removed routes.
 */
const registry = readRegistry();
const versioning = {
	current: { label: registry.current.label },
	// Keep the keys used by the hand-rolled versioning so readers do not lose
	// their read state on the plugin switch.
	storagePrefix: 'meowrch:docs:read:',
	versions: registry.versions.map((slug) => {
		const meta = JSON.parse(readFileSync(`./versions/${slug}/version.json`, 'utf8'));
		return {
			slug,
			label: meta.label,
			ref: meta.source.ref,
			layout: meta.source.layout,
			removed: meta.removed,
			nav: `versions/${slug}/nav.json`,
			changelog: `versions/${slug}/changelog.json`,
		};
	}),
	changelog: {
		route: 'changelog',
		title: { en: "What's new", ru: 'Что нового' },
		description: {
			en: 'Documentation changelog: what changed in each version of the Meowrch wiki',
			ru: 'История изменений документации: что менялось в каждой версии вики Meowrch',
		},
	},
};

const archivePrefixes = registry.locales.flatMap((locale) =>
	registry.versions.map((slug) => `/${locale}/${slug}/`)
);
export const siteMeta = {
	site: 'https://meowrch.github.io',
	title: 'Meowrch Wiki',
	description: 'Meowrch desktop configuration and documentation for Arch Linux',
};

const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "Organization",
			"@id": `${siteMeta.site}/#organization`,
			"name": "Meowrch",
			"url": `${siteMeta.site}/`,
			"sameAs": [
				"https://github.com/meowrch/meowrch",
				"https://t.me/meowrch",
				"https://x.com/me0wrch"
			]
		},
		{
			"@type": "WebSite",
			"@id": `${siteMeta.site}/#website`,
			"url": `${siteMeta.site}/`,
			"name": siteMeta.title,
			"description": siteMeta.description,
			"inLanguage": ["en", "ru"],
			"publisher": { "@id": `${siteMeta.site}/#organization` }
		}
	]
};

// https://astro.build/config
export default defineConfig({
	site: siteMeta.site,
	base: '/',
	trailingSlash: 'always',
	build: {
		format: 'directory'
	},
	integrations: [
		starlight({
			title: siteMeta.title,
			description: siteMeta.description,
			defaultLocale: 'en',
			disable404Route: true,
			locales: {
				en: {
					label: 'English',
					lang: 'en',
				},
				ru: {
					label: 'Русский',
					lang: 'ru',
				},
			},
			sidebar: readNav(),
			customCss: [
				'./src/styles/fonts.css',
				'./src/styles/custom.css',
			],
			head: [
				{
					tag: 'meta',
					attrs: {
						property: 'og:image',
						content: `${siteMeta.site}/og-cover.png`
					}
				},
				{
					tag: 'meta',
					attrs: {
						name: 'color-scheme',
						content: 'light dark'
					}
				},
				{
					tag: 'meta',
					attrs: {
						name: 'theme-color',
						content: '#1e1e2e',
						media: '(prefers-color-scheme: dark)'
					}
				},
				{
					tag: 'meta',
					attrs: {
						name: 'theme-color',
						content: '#eff1f5',
						media: '(prefers-color-scheme: light)'
					}
				},
				{
					tag: 'script',
					content: `
						(function() {
							const theme = localStorage.getItem('starlight-theme') || 
								(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
							document.documentElement.setAttribute('data-theme', theme);
							
							// Управляем DarkReader в зависимости от темы
							function manageDarkReader(currentTheme) {
								// Ищем или создаем meta тег для darkreader-lock
								let darkReaderMeta = document.querySelector('meta[name="darkreader-lock"]');
								if (!darkReaderMeta) {
									darkReaderMeta = document.createElement('meta');
									darkReaderMeta.name = 'darkreader-lock';
									document.head.appendChild(darkReaderMeta);
								}
								
								if (currentTheme === 'dark') {
									// Темная тема - блокируем DarkReader
									darkReaderMeta.content = '';
									document.documentElement.setAttribute('data-darkreader-lock', '');
								} else {
									// Светлая тема - разрешаем DarkReader
									darkReaderMeta.remove();
									document.documentElement.removeAttribute('data-darkreader-lock');
									
									// Принудительно уведомляем DarkReader об изменениях
									// Метод 1: Диспатчим события
									setTimeout(() => {
										window.dispatchEvent(new Event('resize'));
										document.dispatchEvent(new Event('DOMContentLoaded'));
									}, 100);
									
									// Метод 2: Принудительная перерисовка
									setTimeout(() => {
										const body = document.body;
										body.style.display = 'none';
										body.offsetHeight; // Принудительный reflow
										body.style.display = '';
									}, 200);
								}
								
								// Обновляем остальные meta теги
								const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
								if (metaColorScheme) {
									metaColorScheme.setAttribute('content', currentTheme === 'dark' ? 'dark' : 'light');
								}
								
								// Обновляем theme-color
								const themeColors = document.querySelectorAll('meta[name="theme-color"]');
								themeColors.forEach(meta => {
									const media = meta.getAttribute('media');
									if (media) {
										if (currentTheme === 'dark' && media.includes('dark')) {
											meta.setAttribute('content', '#1e1e2e');
										} else if (currentTheme === 'light' && media.includes('light')) {
											meta.setAttribute('content', '#eff1f5');
										}
									}
								});
							}
							
							manageDarkReader(theme);
							
							// Наблюдаем за изменениями темы
							const observer = new MutationObserver(function(mutations) {
								mutations.forEach(function(mutation) {
									if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
										const newTheme = document.documentElement.getAttribute('data-theme');
										manageDarkReader(newTheme);
									}
								});
							});
							
							observer.observe(document.documentElement, {
								attributes: true,
								attributeFilter: ['data-theme']
							});
							
							// Слушаем изменения системной темы
							window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function() {
								if (!localStorage.getItem('starlight-theme')) {
									const newTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
									document.documentElement.setAttribute('data-theme', newTheme);
									manageDarkReader(newTheme);
								}
							});
						})();
					`
				},
				{
					tag: 'script',
					attrs: {
						src: '/modal.js',
						defer: true
					}
				},
				{
					tag: 'script',
					attrs: {
						src: '/tilt.js',
						defer: true
					}
				},
				{
					tag: 'script',
					content: `
						// Отслеживание изменений языка через Starlight
						document.addEventListener('DOMContentLoaded', function() {
							// Сохраняем текущий язык при загрузке страницы
							const currentPath = window.location.pathname;
							let currentLang = 'en'; // по умолчанию
							
							if (currentPath.startsWith('/ru/')) {
								currentLang = 'ru';
							} else if (currentPath.startsWith('/en/')) {
								currentLang = 'en';
							}
							
							// Сохраняем в localStorage
							localStorage.setItem('meowrch-language', currentLang);
							
							// Отслеживаем клики по ссылкам смены языка
							function handleLanguageLinks() {
								const languageLinks = document.querySelectorAll('a[href*="/en/"], a[href*="/ru/"]');
								languageLinks.forEach(link => {
									link.addEventListener('click', function() {
										const href = this.getAttribute('href');
										if (href.includes('/ru/')) {
											localStorage.setItem('meowrch-language', 'ru');
										} else if (href.includes('/en/')) {
											localStorage.setItem('meowrch-language', 'en');
										}
									});
								});
							}
							
							// Вызываем сразу и при изменениях DOM
							handleLanguageLinks();
							
							// Наблюдаем за изменениями DOM для динамически добавляемых ссылок
							const observer = new MutationObserver(function(mutations) {
								mutations.forEach(function(mutation) {
									if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
										handleLanguageLinks();
									}
								});
							});
							
							observer.observe(document.body, {
								childList: true,
								subtree: true
							});
						});
					`
				},
				{
					tag: 'script',
					attrs: { type: 'application/ld+json' },
					content: JSON.stringify(jsonLd)
				}
			],
			components: {
				Footer: './src/components/CustomFooter.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				Search: './src/components/VersionSearch.astro',
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/meowrch/meowrch' },
				{ icon: 'telegram', label: 'Telegram', href: 'https://t.me/meowrch' },
				{ icon: 'twitter', label: 'Twitter', href: 'https://x.com/me0wrch' },
			],
			plugins: [
				catppuccin({
					dark: { flavor: "mocha", accent: "mauve" },
					light: { flavor: "latte", accent: "mauve" }
				}),
				starlightGitVersions(versioning)
			]
		}),
		sitemap({
			filter: (page) => {
				const pathname = new URL(page).pathname;
				return !archivePrefixes.some((prefix) => pathname.startsWith(prefix));
			},
		}),
	],
});
