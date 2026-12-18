// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkMermaid from './src/lib/remark-mermaid.mjs';

export default defineConfig({
	site: 'https://tungnguyenlam.github.io',
	base: '/paper-guides',
	trailingSlash: 'always',
	markdown: {
		// Math needs the unified (remark/rehype) processor.
		processor: unified({
			remarkPlugins: [remarkMath, remarkMermaid],
			rehypePlugins: [[rehypeKatex, { strict: false }]],
		}),
	},
	integrations: [
		starlight({
			title: 'Paper Guides',
			description: 'Detailed walkthroughs of ML papers, in Vietnamese and English.',
			defaultLocale: 'root',
			locales: {
				root: { label: 'Tiếng Việt', lang: 'vi' },
				en: { label: 'English', lang: 'en' },
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/tungnguyenlam/paper-guides' }],
			customCss: ['katex/dist/katex.min.css', './src/styles/custom.css'],
			head: [{ tag: 'script', attrs: { type: 'module', src: '/paper-guides/mermaid-init.js' } }],
			sidebar: [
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
