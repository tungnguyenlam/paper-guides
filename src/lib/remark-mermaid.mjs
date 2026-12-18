// Turns ```mermaid fences into <pre class="mermaid"> before Expressive Code sees them;
// public/mermaid-init.js renders them in the browser.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default function remarkMermaid() {
	const walk = (node) => {
		if (!node.children) return;
		node.children = node.children.map((child) =>
			child.type === 'code' && child.lang === 'mermaid'
				? { type: 'html', value: `<pre class="mermaid not-content">${esc(child.value)}</pre>` }
				: (walk(child), child),
		);
	};
	return (tree) => walk(tree);
}
