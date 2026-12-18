// Turns editorial blockquotes into styled callouts in both Vietnamese and English:
//   > **Câu hỏi sâu:** ...     / > **Deep question:** ...
//   > **Bẫy thường gặp:** ...  / > **Common pitfalls:** ...
//   > **Bài học rút ra:** ...  / > **Takeaway:** ...
// Uses mdast `data.hName` / `hProperties` so nested Markdown, KaTeX math, lists,
// and Mermaid continue to be processed cleanly in both .md and .mdx files.

const CALLOUTS = new Map([
	['câu hỏi sâu', 'question'],
	['deep question', 'question'],
	['bẫy thường gặp', 'pitfall'],
	['common pitfalls', 'pitfall'],
	['common pitfall', 'pitfall'],
	['bài học rút ra', 'takeaway'],
	['takeaway', 'takeaway'],
	['key takeaway', 'takeaway'],
]);

const ICONS = {
	question: [
		{ type: 'element', tagName: 'circle', properties: { cx: 12, cy: 12, r: 9.25 }, children: [] },
		{
			type: 'element',
			tagName: 'path',
			properties: { d: 'M9.3 9.2a2.8 2.8 0 0 1 5.4.9c0 1.8-2.7 2.4-2.7 4' },
			children: [],
		},
		{ type: 'element', tagName: 'path', properties: { d: 'M12 17.2h.01' }, children: [] },
	],
	pitfall: [
		{
			type: 'element',
			tagName: 'path',
			properties: { d: 'M10.4 4.2 2.9 17.4a1.8 1.8 0 0 0 1.6 2.7h15a1.8 1.8 0 0 0 1.6-2.7L13.6 4.2a1.8 1.8 0 0 0-3.2 0Z' },
			children: [],
		},
		{ type: 'element', tagName: 'path', properties: { d: 'M12 9.4v4.4' }, children: [] },
		{ type: 'element', tagName: 'path', properties: { d: 'M12 16.9h.01' }, children: [] },
	],
	takeaway: [
		{
			type: 'element',
			tagName: 'path',
			properties: { d: 'M12 3.2 14.5 8.5l5.8.7-4.3 4 1.1 5.8L12 16.1 6.9 19l1.1-5.8-4.3-4 5.8-.7L12 3.2Z' },
			children: [],
		},
	],
};

function plainText(node) {
	if (!node) return '';
	if (typeof node.value === 'string') return node.value;
	if (Array.isArray(node.children)) return node.children.map(plainText).join('');
	return '';
}

function makeTitleNode(kind, label) {
	return {
		type: 'paragraph',
		data: {
			hName: 'div',
			hProperties: { className: ['pg-callout__title'] },
			hChildren: [
				{
					type: 'element',
					tagName: 'svg',
					properties: {
						className: ['pg-callout__icon'],
						viewBox: '0 0 24 24',
						fill: 'none',
						stroke: 'currentColor',
						'stroke-width': '1.9',
						'stroke-linecap': 'round',
						'stroke-linejoin': 'round',
						'aria-hidden': 'true',
					},
					children: ICONS[kind],
				},
				{
					type: 'element',
					tagName: 'span',
					properties: {},
					children: [{ type: 'text', value: label }],
				},
			],
		},
		children: [{ type: 'text', value: label }],
	};
}

function transformBlockquote(node) {
	const first = node.children?.[0];
	if (!first || first.type !== 'paragraph' || !first.children?.length) return;

	const lead = first.children[0];
	if (lead.type !== 'strong') return;

	const raw = plainText(lead).trim();
	const label = raw.replace(/\s*[:：]\s*$/, '').trim();
	const kind = CALLOUTS.get(label.toLowerCase());
	if (!kind) return;

	// Remove the prefix **Label:** and any leading colon / whitespace after it.
	const rest = first.children.slice(1);
	if (rest[0]?.type === 'text') {
		const cleaned = rest[0].value.replace(/^\s*[:：]?\s*/, '');
		if (cleaned) rest[0] = { ...rest[0], value: cleaned };
		else rest.shift();
	}

	const bodyChildren = [];
	if (rest.length > 0) {
		bodyChildren.push({ ...first, children: rest });
	}
	bodyChildren.push(...node.children.slice(1));

	node.data = {
		...(node.data || {}),
		hProperties: {
			...(node.data?.hProperties || {}),
			className: ['pg-callout', `pg-callout--${kind}`],
			'data-callout': kind,
		},
	};

	const bodyNode = {
		type: 'blockquoteBody',
		data: {
			hName: 'div',
			hProperties: { className: ['pg-callout__body'] },
		},
		children: bodyChildren,
	};

	node.children = [makeTitleNode(kind, label), bodyNode];
}

export default function remarkCallouts() {
	const walk = (node) => {
		if (!node?.children) return;
		for (const child of node.children) {
			if (child.type === 'blockquote') {
				transformBlockquote(child);
			}
			walk(child);
		}
	};
	return (tree) => walk(tree);
}
