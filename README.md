# Paper Guides

Detailed walkthroughs of ML papers, in Vietnamese and English: https://tungnguyenlam.github.io/paper-guides/

Guides are AI-written: Qwen4 (via Hermes) extracts a sourced research pack from each paper, Gemini writes the
Vietnamese guide, Qwen and Gemini review it, and Qwen translates it to English. Pages marked **draft** have not
been reviewed by a person. How it works: [AGENTS.md](AGENTS.md) · style: [WRITING.md](WRITING.md).

## UI & Authoring Conventions

- **Self-hosted typography:** `Source Serif 4 Variable` (headings/titles), `Be Vietnam Pro` (body/UI, Vietnamese-optimized), and `JetBrains Mono Variable` (code/arXiv IDs), all bundled via `@fontsource*` packages — no external font CDN.
- **Editorial callouts:** `src/lib/remark-callouts.mjs` automatically converts blockquotes starting with any of these bold prefixes (colon inside or outside `**…**`, case-insensitive) into styled callout cards in both `.md` and `.mdx`:
  - Question callout (indigo): `> **Câu hỏi sâu:**` / `> **Deep question:**`
  - Pitfall callout (amber/terracotta): `> **Bẫy thường gặp:**` / `> **Common pitfalls:**` (also `Common pitfall:`)
  - Takeaway callout (teal): `> **Bài học rút ra:**` / `> **Takeaway:**` (also `Key takeaway:`)
- **Original paper card & side-by-side reader:** `src/components/PageTitle.astro` automatically renders a paper metadata card (with links to arXiv abstract, PDF, HTML, and the GitHub `research/<id>/pack.md` file) and a desktop **Read side by side** / **Đọc song song** split panel on every page whose frontmatter includes `arxiv`. The panel supports switching between arXiv **HTML** and **PDF** and falls back to opening the paper in a new tab if embedding is blocked.
- **Reading guide:** `src/content/docs/how-to-read.mdx` and `src/content/docs/en/how-to-read.mdx` share the slug `how-to-read` so Starlight's language switcher maps between them directly.
- **Diagrams & math:** Mermaid diagrams in ```` ```mermaid ```` fences follow Starlight's theme toggle via `public/mermaid-init.js`. Display KaTeX blocks and Markdown tables scroll horizontally inside their own containers on narrow screens. Use `:---:` in Markdown tables to center numeric columns.
