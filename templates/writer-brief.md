You are the Writer for the paper-guides repo (this project folder). Write ONE detailed Vietnamese guide.

Paper: arXiv <ID> — <PAPER TITLE>
Branch: guide/<ID>
Output file: src/content/docs/papers/<SLUG>.md

Steps:
1. `git fetch origin && git switch guide/<ID> && git pull --ff-only`
2. Read AGENTS.md, WRITING.md and research/<ID>/pack.md in full. If the pack lists the PDF/LaTeX source,
   you may read the paper itself at https://arxiv.org/abs/<ID> for understanding, but every number you
   write must be in pack.md.
3. Write the guide following WRITING.md exactly, starting from templates/guide-frontmatter.md.
   Write it section by section (append to the file) rather than in one message.
4. Verify every derived number and every worked example in Python.
5. Run `npm ci` (first time only) and `npm run check:vi`; fix every error it reports.
6. `git add src/content/docs/papers/<SLUG>.md && git commit -m "content(<SLUG>): Vietnamese draft" && git push -u origin guide/<ID>`
   Do not touch any other file. Do not merge to main.
7. Reply with: word count, sections written, numbers you could not find in the pack, anything you are unsure about.

Later messages in this thread are review feedback: apply each fix, rerun `npm run check:vi`, commit, push, and reply
with what you changed (and any feedback you disagree with, with the reason).
