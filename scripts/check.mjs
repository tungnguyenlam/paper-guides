// Content checks for paper guides. `node scripts/check.mjs` checks sources;
// `node scripts/check.mjs --dist` checks the built site (run after astro build).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const VI = 'src/content/docs/papers';
const EN = 'src/content/docs/en/papers';
const REQUIRED = ['title', 'description', 'arxiv', 'paperTitle', 'published', 'status', 'writer'];
const errors = [];
const err = (file, rule, msg) => errors.push(`error [${rule}] ${file}: ${msg}`);

const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => /\.mdx?$/.test(f)) : []);

function frontmatter(text) {
	const m = text.match(/^---\n([\s\S]*?)\n---\n/);
	if (!m) return null;
	return Object.fromEntries(
		m[1].split('\n').filter((l) => /^\w+:/.test(l)).map((l) => {
			const i = l.indexOf(':');
			return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
		}),
	);
}

function checkSource() {
	const vi = list(VI), en = list(EN);
	const viOnly = process.argv.includes('--vi-only');
	if (!viOnly) for (const f of vi) if (!en.includes(f)) err(`${VI}/${f}`, 'both-languages', `missing English version ${EN}/${f}`);
	for (const f of en) if (!vi.includes(f)) err(`${EN}/${f}`, 'both-languages', `missing Vietnamese version ${VI}/${f}`);

	for (const [dir, files] of [[VI, vi], [EN, en]]) for (const f of files) {
		const path = `${dir}/${f}`;
		const text = readFileSync(path, 'utf8');
		const fm = frontmatter(text);
		if (!fm) { err(path, 'frontmatter', 'no frontmatter block'); continue; }
		for (const k of REQUIRED) if (!fm[k]) err(path, 'frontmatter', `missing "${k}"`);
		if (fm.status && !['draft', 'reviewed'].includes(fm.status)) err(path, 'frontmatter', 'status must be draft or reviewed');
		if (fm.arxiv && !existsSync(`research/${fm.arxiv}/pack.md`)) err(path, 'research-pack', `research/${fm.arxiv}/pack.md not found`);
		if (/^```(latex|tex|math|katex)\b/m.test(text)) err(path, 'math-fence', 'math inside a code fence will not render; use $$...$$');
		const body = text.replace(/```[\s\S]*?```/g, '');
		if ((body.match(/\$\$/g) || []).length % 2) err(path, 'math-balance', 'odd number of $$ delimiters');
		if (/\\\(|\\\[/.test(body)) err(path, 'math-delimiters', 'use $...$ / $$...$$, not \\( \\) or \\[ \\]');
		for (const m of text.matchAll(/```mermaid\n([\s\S]*?)```/g))
			if (/\$|\\frac|\\mathbb/.test(m[1])) err(path, 'mermaid-latex', 'Mermaid labels cannot contain LaTeX');
	}
	return vi.length;
}

function checkDist() {
	const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
		d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith('.html') ? [join(dir, d.name)] : []);
	for (const file of walk('dist')) {
		const html = readFileSync(file, 'utf8');
		const n = (html.match(/katex-error/g) || []).length;
		if (n) err(file, 'katex', `${n} formula(s) failed to render (look for katex-error)`);
	}
}

const dist = process.argv.includes('--dist');
if (dist) checkDist(); else console.log(`checked ${checkSource()} guide(s)`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(dist ? 'dist ok' : 'source ok');
