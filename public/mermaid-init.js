import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs';

function getThemeConfig(isDark) {
	if (isDark) {
		return {
			theme: 'base',
			themeVariables: {
				darkMode: true,
				background: 'transparent',
				fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
				fontSize: '14px',
				primaryColor: '#1f2e2d',
				primaryTextColor: '#e9f2f0',
				primaryBorderColor: '#5ec4b6',
				secondaryColor: '#212734',
				secondaryTextColor: '#e2e9f8',
				secondaryBorderColor: '#86a9ee',
				tertiaryColor: '#2d231d',
				tertiaryTextColor: '#f5e4d4',
				tertiaryBorderColor: '#f0a46b',
				lineColor: '#91aba7',
				textColor: '#d4d9d7',
				mainBkg: '#1f2e2d',
				nodeBorder: '#4daea1',
				clusterBkg: '#171c1e',
				clusterBorder: '#334040',
				edgeLabelBackground: '#1a1f21',
				titleColor: '#f1f3f2',
			},
		};
	}
	return {
		theme: 'base',
		themeVariables: {
			darkMode: false,
			background: 'transparent',
			fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
			fontSize: '14px',
			primaryColor: '#e6f3f1',
			primaryTextColor: '#143330',
			primaryBorderColor: '#0f6b63',
			secondaryColor: '#edf1f8',
			secondaryTextColor: '#1f3052',
			secondaryBorderColor: '#3b5998',
			tertiaryColor: '#fbf0e6',
			tertiaryTextColor: '#542a10',
			tertiaryBorderColor: '#b55d24',
			lineColor: '#5b706d',
			textColor: '#2c312f',
			mainBkg: '#e6f3f1',
			nodeBorder: '#0f6b63',
			clusterBkg: '#f4f2ec',
			clusterBorder: '#d6d0c4',
			edgeLabelBackground: '#ffffff',
			titleColor: '#1d201f',
		},
	};
}

let renderSeq = 0;

async function renderDiagrams() {
	const blocks = Array.from(document.querySelectorAll('pre.mermaid'));
	if (!blocks.length) return;

	const isDark = document.documentElement.dataset.theme === 'dark';
	mermaid.initialize({
		startOnLoad: false,
		securityLevel: 'strict',
		flowchart: { curve: 'basis', padding: 14, htmlLabels: true },
		...getThemeConfig(isDark),
	});

	for (const el of blocks) {
		if (!el.dataset.mermaidSrc) {
			el.dataset.mermaidSrc = el.textContent ?? '';
		}
		const src = el.dataset.mermaidSrc;
		const id = `pg-mermaid-${++renderSeq}`;
		try {
			const { svg } = await mermaid.render(id, src);
			el.innerHTML = svg;
			el.dataset.mermaidRendered = isDark ? 'dark' : 'light';
			el.classList.remove('pg-mermaid-error');
		} catch (err) {
			el.textContent = src;
			el.classList.add('pg-mermaid-error');
			console.warn('Mermaid render failed:', err);
		}
	}
}

renderDiagrams();

const observer = new MutationObserver((mutations) => {
	for (const m of mutations) {
		if (m.type === 'attributes' && m.attributeName === 'data-theme') {
			renderDiagrams();
			break;
		}
	}
});

observer.observe(document.documentElement, {
	attributes: true,
	attributeFilter: ['data-theme'],
});
