// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkCallouts from './src/lib/remark-callouts.mjs';
import remarkMermaid from './src/lib/remark-mermaid.mjs';

export default defineConfig({
	site: 'https://tungnguyenlam.github.io',
	base: '/paper-guides',
	trailingSlash: 'always',
	markdown: {
		// Math needs the unified (remark/rehype) processor.
		processor: unified({
			remarkPlugins: [remarkMath, remarkCallouts, remarkMermaid],
			rehypePlugins: [[rehypeKatex, { strict: false }]],
		}),
	},
	integrations: [
		starlight({
			title: 'Paper Guides',
			description: 'Detailed walkthroughs of ML papers, in Vietnamese and English.',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo-dark.svg',
				alt: 'Paper Guides',
			},
			defaultLocale: 'root',
			locales: {
				root: { label: 'Tiếng Việt', lang: 'vi' },
				en: { label: 'English', lang: 'en' },
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/tungnguyenlam/paper-guides' }],
			components: {
				PageTitle: './src/components/PageTitle.astro',
			},
			customCss: [
				'@fontsource/be-vietnam-pro/400.css',
				'@fontsource/be-vietnam-pro/400-italic.css',
				'@fontsource/be-vietnam-pro/500.css',
				'@fontsource/be-vietnam-pro/600.css',
				'@fontsource/be-vietnam-pro/700.css',
				'@fontsource-variable/source-serif-4/opsz.css',
				'@fontsource-variable/source-serif-4/opsz-italic.css',
				'@fontsource-variable/jetbrains-mono/index.css',
				'katex/dist/katex.min.css',
				'./src/styles/custom.css',
			],
			head: [{ tag: 'script', attrs: { type: 'module', src: '/paper-guides/mermaid-init.js' } }],
			sidebar: [
				{
					label: 'How to read',
					translations: { vi: 'Hướng dẫn đọc' },
					slug: 'how-to-read',
				},
				{
					label: 'Papers',
					translations: { vi: 'Bài viết' },
					items: [{ autogenerate: { directory: 'papers' } }],
				},
			],
			lastUpdated: true,
		}),
	],
});
