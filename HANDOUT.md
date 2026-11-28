# HANDOUT — cold-start brief for the next AI session (2026-11-28)

You are taking over `step-quiz/errades` («Localitza l'errada»). Read in this order: this file, `CLAUDE.md` (hard
rules), `docs/STATE.md` (what the project is today and what is open), `README.md` (files, parameters, generators,
rule tables, template language). `docs/SPEC.md` is the original specification with the IDs of David's decisions;
`docs/HISTORY.md` is the 25–28/11 log (historical, never authoritative). If a document and the code disagree, the
code wins: fix the document.

## Working with David

- Speak **Catalan** to him; MD documents in **English**, written for an AI. He is a maths teacher (realistic,
  documented pupil errors only; he reviews every example) and a C programmer, 6/10 with web tooling.
- **Delivery = a ZIP** whose root is the repo root. He uploads it to `_uploads/`; `unzip-upload.yml` extracts and
  commits; Cloudflare Pages publishes. **Never** create branches, commits or merges yourself. Never write
  `[skip ci]`, `[ci skip]` or `[cf-pages-skip]` anywhere. Put only files you changed in the ZIP: a stale copy
  overwrites his own edits (he edits files himself), so start from the latest repo state he gives you.
- **A ZIP cannot delete files.** For a deletion, give him numbered steps with a copy-paste block for the Codespace
  (`git pull`, `git rm …`, `git commit -m "…"`, `git push`) and explain each command.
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

## Where things stand

Audit 2 (28/11/2026) is **complete** (stages 1–4; P8 and W3 not done, by David's decision; README «Audit 2»). Its
review artifacts are closed (audit `01cf84b6-…`, stage-3b texts `a8de492e-…`). Still open from before (STATE «Open
work»): the editor situations SAP, IX, DEN1, DEN2 with Claude's sentences that David has not reviewed. David tests the
site with pupils.

## Next task: chapter 3, operations with fractions (PROPOSAL, nothing built yet)

David wants a third activity: «Localitza l'errada» with operations with fractions. **First discuss the proposal below
with him in a review artifact** (one point per decision; where he picks sentences or error types, one tick per item
with ✎ to rewrite it and a field for his own; autosave in the artifact db). Build nothing before he answers.

**Where a new activity plugs in.** Model it on the order-of-operations activity (`js/prioritat/`): a line is an
expression without «=», each correct step computes some operations.
- `fraccions.html` (copy of `prioritat.html`: same CSS incl. `css/codi.css`; no inline script or style, the CSP in
  `_headers` forbids them) and `js/fraccions/pagina.js` (`exempleSessio` + `engega({ activitat: 'fraccions',
  taxonomia: 'data/errors-fraccions.json', exemple })`, ~25 lines; see `js/prioritat/pagina.js`).
- `js/fraccions/generador.js`: `REGLES` (one per error type: `fes(E, r)` → wrong line or null, `expl`), `PERQUE`
  (true sentence + ~5 distractors per type), `DESACTIVADES`, `TIPUS_PER_FORMA`, `generaExemple({ llavor, nivell,
  errades, compensades, e0, filtre, tipus, prefereix })`, `valida`, `perPagina`, correct-line texts. Reuse
  `js/motor/exemple.js` (`opcionsPerque`, `opcionsCorregeix`, `termesEquivocats`, `NOMS`, `triaPerTipus`,
  `notaCompensades`, `problemesErrada`) and `js/motor/util.js`. `exempleGenerat` (`js/motor/activitat.js`) already
  does levels, the session deck of error types and the fallbacks; the review session (W2) comes for free.
- `data/errors-fraccions.json` (type → `nom`, `explicacio`; `tests/docs.test.js` checks it matches `REGLES`).
- Registration: `PAGINES` and the `<option>` (`js/index.js`, `index.html`); `NIVELLS.fraccions` (`js/motor/nivells.js`;
  only level 2's label differs per activity); `CODIS.fraccions` (`js/motor/activitat.js`) and `'errades-fraccions'` in
  `operacions/js/exercise-codes.js` (separate ZIP for that repo, like `LE`/`LP`; **`LF` is free**); the per-activity
  texts and keypad in `js/motor/llibreta.js` (`TEXTOS`, keyed by activity: `{ fet, on, ons, teclat, exemple }`; fractions
  need `/` on the keypad) and the `.prioritat` layout class there (decide if fractions share it).
- Fractions already render: `{a|b}` inside `$…$` or a line is a fraction (`fm()` in `llibreta.js`).
- Tests: add the activity to `tests/nivells.test.js`, `tests/estadistica.test.js`, `tests/motor.test.js`,
  `tests/docs.test.js`, `tests/codi.test.js`, a generator test like `tests/prioritat.test.js`, and a short pass in
  `tests/navegador/prova.mjs`.

**Design proposal to put to David** (all his decisions; he wants only realistic, documented pupil errors):
1. Levels, same scheme as the others (`js/motor/nivells.js`: 1–2 announced, 3 unannounced, 4 two errors, 5 one or two
   unannounced; compensating pairs from 4). Form 1: two fractions, one operation (+, −, ·, :), positive. Form 2: three
   fractions or a mixed expression with priority and brackets; negative fractions?
2. Correct steps: lcm and equivalent fractions → add numerators → simplify; product → simplify; quotient → multiply by
   the inverse → simplify. One line per step, or several operations per line as in the order of operations?
3. Candidate error types (each needs his yes): adding numerators and denominators; common denominator but numerators
   copied unchanged; wrong equivalent numerator (multiplied by the other denominator, not by the factor); cross
   product in a multiplication; quotient without inverting, or inverting the first fraction; simplifying by
   subtracting, or dividing only the numerator; cancelling across a sum ((a+b)/b → a); sign of a subtracted fraction
   when the numerator has several terms; a whole number written n/n instead of n/1; adding before multiplying.
4. «Per què?» sentences in his style (paragraph «How David writes distractors» above) and short correct-line texts
   (paragraph «Correct lines»). Propose them; he ticks or rewrites each one.
5. Exercise code `LF`; points → digit as the others (`xifraResultat`).
6. A bank of hand-checked examples (like `data/banc.json`)? Probably not in the first version.
