# How a guide is written

A guide reads like a strong tutor walking the reader through one paper: **why** before **how**, no hidden
step, every result checked, the reader's confusion predicted, and a way to test themselves at the end.
The reader is a master's-level ML student who knows the basics (backprop, attention, CNNs, probability)
but not this paper's subfield. They want to understand the paper well enough to explain it, critique it
and build on it.

The reference example of the voice is the Week 11 Generative Models guide this style was distilled from
(motivation-first sections, full derivations, worked numbers, "Câu hỏi sâu", "Bẫy thường gặp", cheat sheet, quiz).

## Sources

- **`research/<id>/pack.md` is the only source of numbers.** Architecture sizes, dataset sizes, scores,
  hyperparameters, speedups: copy them from the pack and cite them inline as *(§4.2, Table 3)*.
  If the pack says UNVERIFIED or has no value, write that the paper does not give it. Never fill from memory.
- Background ideas (what attention or a VAE is) may come from your knowledge, but keep them short and link
  the idea to how *this paper* uses it.
- Toy numerical examples you invent to explain a mechanism are fine — label them **Ví dụ minh hoạ** so
  they are never mistaken for the paper's numbers.

## Structure

Frontmatter: copy `templates/guide-frontmatter.md`. Then:

1. **Phạm vi & thông tin paper** — title, authors, link, one paragraph: what problem, what result.
2. **Mục lục.**
3. **Bối cảnh & Motivation** — the problem, why earlier approaches fall short (`flowchart TD`: each
   approach → "Vấn đề: …" → next), and the paper's 3 main contributions.
4. **Kiến thức nền cần có** — only what the reader needs and may not know; one short subsection each.
5. **Phương pháp** — per component: Motivation → Ý tưởng chính → Cơ chế (step by step, with a
   `flowchart LR` of the data flow) → formulas with every symbol defined → *Tại sao …?* → `> **Câu hỏi sâu:**`.
   Show tensor shapes through the pipeline when the paper gives them.
6. **Chứng minh / Lập luận chi tiết** — every derivation the paper relies on, one step per line in
   `\begin{aligned}` with the reason for non-obvious steps. If the paper skips steps, fill them in and say so.
7. **Ví dụ tính tay** — at least one small worked example of the core mechanism with concrete numbers
   (labelled Ví dụ minh hoạ), verified in Python, ending with a ✓ check.
8. **Thí nghiệm** — what was measured, on what, against which baselines; a table of the key numbers from the
   pack; what each result rules in or out; ablations and what they show.
9. **Hạn chế & câu hỏi mở** — the paper's own limitations, plus your critical questions (`> **Câu hỏi sâu:**`).
10. **So sánh tổng hợp** — table vs the closest prior methods (rows = criteria, columns = methods).
11. **Cheat sheet** — notation table + key equations + one-paragraph summary.
12. **Mini-Quiz tự kiểm tra** — 4–6 questions that test understanding, answers in `<details>`.

Length follows the paper: typically 5,000–9,000 words of Vietnamese.

## Voice

- Vietnamese, technical terms kept in English and paired on first use: **Mixture of Experts** (hỗn hợp chuyên gia).
- Causal arrows ⟹ / $\implies$ for consequences. **Bold** key terms and final results, never whole sentences.
- Lively tutor tone sparingly (about once per subsection): *điểm yếu chí mạng*, *câu hỏi kinh điển*, *hệ quả cực đẹp*.
- Close each major unit with `> **Bài học rút ra:**` and a bridge to the next.
- `> **Bẫy thường gặp:** (1) …; (2) …` with concrete misreadings of the paper.

## Formatting (the build checks these)

- Number sections `## 1.`, `### 1.1`; `---` between major sections.
- Math: inline `$...$`, display `$$...$$` on their own lines. **Never put math in a code fence** and never use
  `\(` `\)` `\[` `\]`. `\mid` for conditionals, `\mathbf{}` on final answers.
- Mermaid: ```` ```mermaid ```` fences, quote every label, `<br/>` for line breaks, plain text or Unicode
  (φ, Σ, ≤) — no LaTeX in labels.
- Tables: numeric columns centered (`:---:`).
- Starlight asides are available: `:::note`, `:::tip`, `:::caution`, `:::danger` (closing `:::`).
- Do not start the body with a `# H1` — Starlight renders the frontmatter `title` as the page title.
