# HANDOUT — cold-start brief for the next AI session (updated 2026-12-08)

You are taking over `step-quiz/errades` («Localitza l'errada»). Read in this order: this file, `CLAUDE.md` (hard
rules), `docs/STATE.md` (what the project is today and what is open), `README.md` (files, parameters, generators,
rule tables, template language). `docs/SPEC.md` is the original specification with the IDs of David's decisions;
`docs/HISTORY.md` is the 25–28/11 log (historical, never authoritative). If a document and the code disagree, the
code wins: fix the document.

## Working with David

- Speak **Catalan** to him; MD documents in **English**, written for an AI. He is a maths teacher (realistic,
  documented pupil errors only; he reviews every example) and a C programmer, 6/10 with web tooling.
- **Delivery (David, 30/11/2026, replaces the ZIP rule):** Claude commits, pushes, opens the pull request and merges it
  into `main` itself (`gh api` REST: `POST repos/{o}/{r}/pulls`, then `PUT …/pulls/{n}/merge`). Work on the session's
  `claude/…` branch, starting from the latest `origin/main` (David may still edit files or upload ZIPs himself). Run the
  tests before every commit. Never write `[skip ci]`, `[ci skip]` or `[cf-pages-skip]` anywhere (Cloudflare Pages
  publishes every commit of `main`). Deleting files is now a normal `git rm` in the commit. The ZIP workflow
  (`_uploads/`, `unzip-upload.yml`) still works if David prefers it for a given change.
- Give upload, commit and test steps numbered, with copy-paste blocks, and explain what each one does.
- Decisions: **only** with the multiple-choice dialog (≤ 4 questions, 2–4 options, the recommended one first with
  «(Recomanat)»). **≥ 5 points to decide → a review artifact** (categories, IDs, «Sí, fes-ho / No / Més endavant /
  En parlem», comment, autosave in the artifact db, counter, «Sense resposta» filter; replies in `rep/<id>`). When
  he says **«Revisa artifact»**, read his answers, reply to every point inside the artifact and do what he approved.
- In artifact code never name anything `claude`; test the page with a mocked `window.claude` before publishing.
- Before delivering: `node tests/run-all.js` (all green) and, if the UI changed,
  `CHROME=/usr/bin/google-chrome node tests/navegador/prova.mjs` (Playwright: `npm install --no-save playwright-core`).
  Tell him the result.

## Procedures

**Sentence editor round** (David says «Revisa artifact» on https://claude.ai/artifact/9bXYd1w2wk9GsL1mGZj8ys,
slug `459b38ba-e06d-4ebd-a5c6-0564025c1fce`):
1. `db_list` the collections `frases`, `situacions`, `general`, `rep`, and read the artifact's comments.
   `frases/<id>`: `{text, nova, autor:'david'|'claude', de?}` (`N…` ids are copies the editor made when he typed in a
   shared sentence; `de` = the original). `situacions/<id>`: `{bona, dolentes:[{id, cond?}], comentari}` — the truth
   about which sentence belongs where; a situation missing from the collection uses `dades.json`.
2. Check every sentence against its situation's sample (true sentence true, distractors false for *every* example
   of the situation, markers that exist there). Answer his comments in `rep/<id>` (`db_write` needs `ifVersion` on
   existing docs, ≤ 50 ops per call). With ≥ 5 points to decide, a review artifact.
3. Write `eines/frases-editor/editor-db.json` = `{ "frases": {id: data}, "situacions": {id: data} }`, then
   `node eines/frases-editor/exporta.mjs`, `node eines/frases-editor/banc.mjs`, the tests, the ZIP.
4. Never rewrite his text; never add or move `\bold`. You may rewrite sentences with `autor:'claude'`.
5. To change the editor page: edit `plantilla.html` and/or `dades.json`, rebuild `index.html` (replace `/*DADES*/`
   with `dades.json`, `</` escaped), run `prova.mjs` and `prova-focus.mjs`, republish the same artifact (read its
   version first; the capabilities `{db:{}, user:{}}` stay).

**Style David taught for sentences** (apply when you write one): name the wrongly written term («És una errada
escriure 23, hauria de ser −23»); say what should have been done with «Hauria d'haver…» / «Caldria haver…»; link
cause and consequence with «: per tant,»; keep it short; no article before numbers after the verb («multiplicar 4
per −1»); use the «membre» markers (`[membre]`, `[al membre]`, `[Al membre]`, `[del membre]`, `[l'altre membre]`…),
never the word «membre» itself.

**How David writes distractors** (artifact «Textos de l'etapa 3b», B1–B4, 28/11/2026): each false sentence is what a
pupil with a real misconception would believe, with the line's numbers: a false rule stated as a rule («les restes
*sempre* van abans que les sumes»); an irrelevant criterion (the biggest number, the one that comes first, the division
being exact); a confusion of operations (3² = 3 + 3); a false account of what was done («Ha dividit 36 : 3
correctament. Després, s'ha equivocat…»); even «És correcte, perquè…», but only when the misconception explains exactly
what is written (3² = 3 + 3 = 6). False sentences start like the true one («S'ha equivocat perquè…», «Ha fet…, però…»)
so the form gives nothing away; never a bare «ha fet bé». About five per situation; 2 are shown at random. A sentence
must never state something false about the numbers themselves (add a condition instead).

**Correct lines** (David, P7): short. «Aquesta línia ja és correcta.» or «En aquesta línia no hi ha cap errada.»; say
what was done only where he chose to (distributive, denominators, sign change, brackets, powers).

**New error rule:** generator rule + `expl`, a situation in the editor catalogue and `situacio()` in
`js/equacions/frases.js` (equations) or a `PERQUE` entry (order of operations), the taxonomy JSON, README and SPEC
rows, tests. Only rules David asked for or real pupils' errors.

## Where things stand (7/12/2026)

- Three activities live (equations, order of operations, fractions with banks, decimals and negatives); audits 1 and 2
  complete; every review artifact up to 30/11 is closed. David tests the site with pupils.
- **Audit 3 («Auditoria integral», 7/12/2026)** is the open work: review artifact
  https://claude.ai/artifact/4UBv9kpm7wbh9DwgDkxwsc (slug `1c1739a9-3152-4499-85be-95df7914db97`; db `respostes/<id>` =
  David's `{decisio, comentari}`, `rep/<id>` = Claude's replies, `general/general`). Stages 1, 2 (C1, C3), 2b (U2), 3a (P2) and 3c (end of an example, its own artifact) are done (README «Audit 3»);
  the next stages are in `docs/STATE.md` («Open work», item 0). Reply in `rep/<id>` after each stage.
- **Percentages (8/12/2026):** the fourth activity is being built in stages (`docs/STATE.md` «Percentages»; README «Percentages»). Stage 1
  (generator, tests, sample tool) is in the repository; David approved the design in the review artifact «Percentatges · proposta»
  (https://claude.ai/artifact/GWUcNmeFk24Zje8ZPCvWrm, slug `7d96aa19-392d-46a7-84bc-15ef1ea90092`; 17 «Sí», R7 «No»; replies to
  his comments in `rep/<id>`). Its «Per què?» sentences were redone from his answers on the sample (M01–M05 are his literal sentences); the rest are Claude's imitation under review in the sentence-by-sentence artifact: never treat them as David's until he approves them.
- The day-by-day notes of the sessions of 29 and 30/11/2026 (fractions chapter, ZIP checks, artifact rounds) moved to
  `docs/HISTORY.md` («Sessions of 29–30/11/2026»): history only.
- Artifacts made from a claude.ai chat cannot be read from a Claude Code session (404); those made here can.

## Mistakes to avoid (already anticipated)

- **Fractions not amplified on purpose are simplified.** A fraction built with `F(n, d)` that is reducible makes the
  line's stage `simp`, so no rule applies there; amplified / inverted / `n/1` fractions must be `F(n, d, true)` (`am`).
  Tests that build lines by hand must use `am` for `{5|10}`-like fractions.
- **N1 is about values:** not simplifying, a larger common denominator, `7,5/15`, reducing a sum before a product — none
  is an error. A rule whose wrong line has the same value is silently discarded by `candidates()`.
- **A distractor must never be true:** e.g. «havia de multiplicar 1 per 6 i 5 per 4» is the correct method when the lcm
  is the product; «havia de dividir numeradors i denominadors» is a valid way to divide fractions. Use conditions
  (`...(cond ? [frase] : [])`), and test them.
- **Markdown tables:** `{a|b}` inside a table cell breaks the table; write `{a\|b}` (already done in README/SPEC).
- **Template literals:** in JS, `$${x}$` prints `$` + x + `$`; a literal `${` in a backtick string interpolates. Data
  strings with `$\{…}` belong in double quotes.
- **Line-1 concentration (P1) and deck repetition (P2)** are structural for fractions; check `tests/estadistica.test.js`
  after any generator change, and look at the warnings, not only the ✓.
- **The operacions test suite is long** (> 10 min, browser tests hang here): run its relevant tests one by one with
  `timeout`, never `run-all.js` in the foreground without a timeout.
- **Artifacts:** after `publish_files` of a new page, call `declare_capabilities` with `{db:{}, user:{}}` (otherwise no
  autosave); test with Playwright and a mocked `window.claude` (`use('db')` → in-memory `doc().set`,
  `collection().onSnapshot`) before publishing; values from the db are rendered escaped (`fm()` escapes first).
- **Ask before building on an ambiguity** that changes the generator (David answered A5, E17, typos, label, P3 and
  stage 3 by dialog in minutes). Decisions with ≥ 5 points go to a review artifact, never to chat.
- **ZIP only the changed files**, and start from the latest repo (`git pull`): David edits files himself.
