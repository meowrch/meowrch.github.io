/// <reference types="astro/client" />

declare module 'virtual:starlight-git-versions' {
	import type { PluginData } from 'starlight-git-versions/libs/payload';
	const data: PluginData;
	export default data;
}
