# paper-guides — agent rules

Bilingual (Vietnamese + English) site of detailed paper walkthroughs, published at
https://tungnguyenlam.github.io/paper-guides/ (Astro Starlight, GitHub Pages, deploys on push to `main`).
Owner reads it to study papers. Workspace hub: `~/Programming/amdserver/projects/paper-guides/` (amdserver).

## Roles

| Role | Who | Where | Does |
|---|---|---|---|
| Operator | Hermes (Qwen4-35B-A3B) | VPS `hermes-tung`, clone `~/paper-guides` | queue, research pack, review, translation, merge, deploy |
| Writer | Gemini Helium (T3, provider `AGYFrench`, model `gemini-helium`, `thought_level=high`) | amdserver, clone `~/Programming/paper-guides` | writes the Vietnamese guide from the research pack |
| Concept reviewer | Gemini web (Neon, "Deeper analysis") via Hermes skill `ask-gemini-web` | VPS managed Chrome | flags conceptual errors in the draft |

Why this split: Qwen4 is reliable when the facts are in front of it (extracting, checking, translating) and
unreliable when it explains from memory. Helium writes well but must not invent numbers. See the hub WORKLOG.

## Layout

```
research/<arxiv-id>/pack.md      research pack (Operator) — the ONLY source of numbers for the guide
research/<arxiv-id>/src/         downloaded PDF / LaTeX source (gitignored)
src/content/docs/papers/<slug>.md      Vietnamese guide (default locale, URL /papers/<slug>/)
src/content/docs/en/papers/<slug>.md   English guide (same slug, URL /en/papers/<slug>/)
templates/                       research-pack.md, guide-frontmatter.md, writer-brief.md
WRITING.md                       how a guide is written (style + structure) — the Writer must follow it
scripts/check.mjs                content checks; `npm run check` = checks + build + rendered-math check
```

Slug: short kebab-case name + arXiv id with a dash, e.g. `wamology-2612-29375`.

## Pipeline (one paper at a time)

1. **Request.** The owner asks Hermes ("viết 2612.29375"). Hermes appends `{id, requested}` to
   `~/paper-reading/guide-queue.json` on the VPS. The `Paper guide worker` cron job takes the oldest pending item.
2. **Research pack (Operator).** `git switch -c guide/<id>` from fresh `main`. Download the PDF and, if available,
   the LaTeX source (`https://arxiv.org/e-print/<id>`) into `research/<id>/src/`. Find the official code / config /
   model card. Fill `templates/research-pack.md` into `research/<id>/pack.md`: every number and formula with its
   source and location (§, table, equation, file:line). Unfindable → write "UNVERIFIED", never guess.
   Commit only `pack.md`; push the branch.
3. **Draft (Writer).** Operator calls `t3_start` (host `amdserver`, project `~/Programming/paper-guides`) with
   `templates/writer-brief.md` filled in. The Writer checks out the branch, writes the Vietnamese guide,
   runs `npm run check:vi`, commits and pushes. Keep the thread id: all feedback goes to the same thread.
4. **Review (Operator), at most 2 rounds.**
   - Every number in the guide must appear in `pack.md` (same value, same meaning). Recompute derived numbers in Python.
   - Concept review: send each major section (with the relevant pack excerpt) to Gemini web via `ask-gemini-web`,
     asking only for factual/conceptual errors. Ignore style opinions.
   - Send one consolidated list of concrete fixes with `t3_send` to the same thread; wait; pull.
5. **Translate (Operator).** Write `src/content/docs/en/papers/<slug>.md`: same frontmatter (translate title, description, banner), structure, headings, formulas and
   diagrams; translate prose only; never change numbers or math.
   Callouts: VI `**Câu hỏi sâu:**` / `**Bẫy thường gặp:**` / `**Bài học rút ra:**` → EN `**Deep question:**` / `**Common pitfalls:**` / `**Takeaway:**` (exact labels; the site styles them, see README).
6. **Publish (Operator → GitHub Action).** `git fetch origin && git merge --no-edit origin/main` into the guide branch (never rebase or force-push),
   `npm run check` on the VPS, push the **guide branch** (never push `main`). `.github/workflows/promote-guide.yml` then checks that
   VI+EN exist, the branch contains main and `npm run check` passes, fast-forwards `main` and starts the deploy. Wait for
   `curl -sf https://tungnguyenlam.github.io/paper-guides/papers/<slug>/` (poll ~every 60 s, up to 15 min); if it never goes live, read
   `https://api.github.com/repos/tungnguyenlam/paper-guides/actions/runs?branch=guide/<id>&per_page=3` and report. Then mark the
   queue item done and reply to the owner with both links.

## Rules

- `status: draft` always. Only the owner sets `reviewed`.
- No number, dimension, dataset size, score or hyperparameter that is not in `pack.md`.
- Never force-push `main`, never rewrite history, never commit `research/*/src/` or secrets.
- If the Writer is unavailable (amdserver off, T3 not running, Antigravity quota exhausted): leave the item
  `pending`, tell the owner once, retry on a later run. Do not let Qwen write the guide instead.
- Run `npm run check` before every push to `main`. Fix the cause; never weaken `scripts/check.mjs` to pass.

## Commands

```bash
npm ci                 # install
npm run dev            # http://localhost:4321/paper-guides/
npm run check:vi       # Writer: content checks without requiring the English file
npm run check          # full: content checks + astro build + rendered-math check
```
