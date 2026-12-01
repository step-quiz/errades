# HANDOUT — cold-start brief for the next AI session (written 2026-11-29 16:05; next session Monday 2026-11-30, 15:00)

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

## Where things stand

Audit 2 (28/11/2026) is **complete** (stages 1–4; P8 and W3 not done, by David's decision; README «Audit 2»). Its
review artifacts are closed (audit `01cf84b6-…`, stage-3b texts `a8de492e-…`). Still open from before (STATE «Open
work»): the editor situations SAP, IX, DEN1, DEN2 (reviewed and done 30/11/2026). David tests the
site with pupils.

## Session of 30/11/2026 (update)

- New delivery rule (David): Claude commits, pushes, opens the PR and merges it into `main` (section «Working with David»).
- Fractions «for later», all approved and merged: bank (`data/banc-fraccions.json` = sample M01–M30, shared
  `js/motor/banc.js`), decimal line at levels 3 and 5 (`ambDecimal`), negatives (`negatius=1`, index row «Nombres
  negatius»; three negative-only types; P1: no «menys per menys és més» tags; P3: E17 explanation in David's words).
  README «Operations with fractions» describes all three.

- All four ZIPs of 29/11 are in their repos (errades `58daded`, operacions `ae707b5`).
- **The 29/11 artifacts cannot be read from a Claude Code session** (404: they were made from a claude.ai chat). In Claude
  Code use the `Artifact` tool (`read`, `list`, publish with `capabilities: {db:{}, user:{}}`) and `ArtifactData`
  (`list`, `batch` with `if_version`). David chose (dialog) to republish both open artifacts from Claude Code:
  - sample M01–M30, regenerated with the current generator: https://claude.ai/artifact/UXpXhkwBhYmWYaP2ce4pJQ
    — **closed** 30/11: 29 «Sí»; M11 «En parlem»: brackets must be as tall as the fractions → `fm()` wraps brackets
    outside fractions in `span.pg`, sized only in `.llibreta.fraccions .ln` (`css/llibreta.css`); test in `tests/motor.test.js`;
  - short true sentences C1–C8: https://claude.ai/artifact/9ePP2vPbiqVsu1EpVG6A9w — **closed**. Round 1: all «En
    parlem» with his own rewrites (`frases/C<n>-1`); taken as-is they made the true sentence the *shortest* in 65 %.
    Round 2: Claude's trims of his texts (no «Error:» prefix, C2 «numeradors» not «denominadors», C3 names the fraction
    instead of «la primera fracció»); he said «tot bé» (C4, C6 still showed «En parlem», taken as approved). Applied in
    `PERQUE` (`// C1`…`// C8`), tests, README, SPEC, STATE. P3 for fractions: longest 14 %, shortest 29 % (no warning).
- Editor situations SAP, IX, DEN1, DEN2: review artifact https://claude.ai/artifact/4azZaZBcRHcx6Mw859gKmP (8 points,
  all «Sí»), applied in `dades.json` (Claude's sentences F71, F74, F76, F79, F81, F85), `exporta.mjs` (cond
  `menysFraccio`), `frases.js` (marker `[termes sense denominador]`, apostrophe before 1/11), generator dades
  (`menys`, `sense`), editor `plantilla.html`/`index.html`, tests. The published editor artifact is not readable here
  and still shows the old texts.
- Pages republished from Claude Code are built from scratchpad copies of `eines/fraccions-mostra.mjs` output; their
  title is shortened to «Mostra de fraccions».

## Session of 29/11/2026: chapter 3, operations with fractions — what was done

The previous session stopped because the weekly token budget ran out. Everything below is verified unless marked.

**Delivered to David as ZIPs (he uploads each to `_uploads/`):**

| ZIP | Repo | Content | In the repo? |
|---|---|---|---|
| `errades-fraccions-etapa1.zip` | errades | stage 1: `js/fraccions/generador.js`, `data/errors-fraccions.json`, `tests/fraccions.test.js`, `eines/fraccions-mostra.mjs`, docs | **yes** (commit `9be526a`) |
| `errades-fraccions-etapa2.zip` | errades | stage 2: `fraccions.html`, `js/fraccions/pagina.js`, registration in `index.html`, `js/index.js`, `js/motor/nivells.js`, `activitat.js` (`CODIS.fraccions='LF'`), `llibreta.js` (`TEXTOS.fraccions`, 13-key keypad with «/», classes `.prioritat` + `.fraccions`), `css/llibreta.css`, tests incl. browser test, docs; generator P1/P2 fixes (below) | **check** (`git log`, `ls fraccions.html`) |
| `errades-fraccions-etapa2b.zip` | errades | level-2 label «Una errada. Operació amb parèntesis o nombres enters» (David, dialog 29/11), fractions added to the P3/P4 report in `tests/estadistica.test.js`, docs, this HANDOUT | **check** |
| `operacions-errades-fraccions-LF.zip` | **operacions** | `'errades-fraccions': 'LF'` in `js/exercise-codes.js`, README line | **check** (`git clone --depth 1 https://github.com/step-quiz/operacions`; grep `errades-fraccions`) |

If a ZIP is not in its repo, remind David to upload it (numbered steps). `etapa2b` contains every file of `etapa2`
too (all files changed since commit `9be526a`), so uploading `etapa2b` alone is enough.

**Tests at delivery:** errades `node tests/run-all.js` all green (fraccions 8400 checks, estadistica 332, docs 129) and
`tests/navegador/prova.mjs` 254 checks green (desktop + 360 px). operacions: `check-repo`, `modules`, `esm`,
`codi-verificacio`, `llegeix-codi`, `intents` green; its browser tests (`tests/navegador/prova-pissarra.js`,
`prova-activitats.js`) timed out in the cloud workspace (no local server/browser setup tried; not caused by a one-line
table change) and the full `run-all.js` was not completed: say so if David asks, and run it if you have time.

**Design decisions (all David's), artifacts and his answers.** All artifacts are on David's claude.ai account; read
them with the `claude-artifacts` tools (`read_artifact`, `db_list`, `db_write`, `read_comments`). Each page autosaves in
its db: `respostes/<id>` = `{decisio: 'si'|'no'|'despres'|'parlem', comentari}`, `frases/<id>-<n>` = `{tick, text}`
(text = his rewrite), `noves/<id>` = `{text}`, `general/general` = `{text}`, `rep/<id>` = `{text}` (Claude's replies,
shown in the page). `db_write` needs `ifVersion` for an existing doc (get it with `db_list`), ≤ 50 ops per call.

1. **«Fraccions · proposta · Localitza l'errada»** — slug `9643cb56-7bdc-4867-a9f1-79201ba2a0a8`
   (https://claude.ai/artifact/KZDAeYQ7sLmTzZdzBQnm3D). **Closed.** Points A1–A13 (design), E1–E17 (error types with
   sources and sentences), L1 (correct-line texts), R1–R5 (sentences rewritten for division by the inverse). Every
   answer and every reply is in its db; the outcome is in README «Operations with fractions» and SPEC §5.5. Summary:
   all A points «Sí» except A5 («En parlem»: «Jo explico la divisió com multiplicar per la fracció inversa») → division
   = multiply by the inverse, inverse in a line of its own (dialog). E4, E5, E6, E14, E16 «No» (E6 comment: pupils write
   `15/30 = 7,5/15` — not an error under N1; noted for the future). E17 «Sí» but needs negatives, which A2 excludes →
   kept in `DESACTIVADES` (dialog). R1–R5 «Sí» with no ticks → taken as «all sentences of the point» (told him).
   Typos he approved fixing: E2-4 «perquè», E11-7 «Està malament: havia».
2. **«Fraccions · mostra d'exemples · Localitza l'errada»** (superseded 30/11 by https://claude.ai/artifact/UXpXhkwBhYmWYaP2ce4pJQ) — slug `e372af5f-66a5-4a6e-b991-5e374f961d1b`
   (https://claude.ai/artifact/V618szidxjMxmtbQNjNwtn). **Open, no answers yet (29/11 16:00).** 30 generated examples
   (M01–M30), one per error type and form, two-error, compensated, error-free. Buttons «Sí, és bo / No / Més endavant /
   En parlem» + comment. Generated by `node eines/fraccions-mostra.mjs out.html` **before** the P1/P2 generator
   changes, so the same seeds now give other examples; the content (procedure, sentences) is unchanged. If you change
   the generator or sentences after his review, regenerate and republish the same slug (`list_files` first,
   `publish_files` with `slug` + `base_version`; capabilities `{db:{}, user:{}}` stay).
3. **«Fraccions · frases certes més curtes»** (superseded and **done** 30/11, see above) — slug `ffd84af4-0834-4bd0-b905-c8fbe44d545a`
   (https://claude.ai/artifact/YbPEwn36rXC47vjxJNwM7F). **Open, no answers yet.** P3 of the audit: the true «Per
   què?» sentence is the longest of the three in **88 %** of fraction examples (threshold 45 %). David chose (dialog)
   «Proposa'm frases». Points C1–C8 propose a shorter true sentence for E1, E2, E3, E7, E8, E11, E12, E15 (one tick +
   ✎ each). Measured with all 8: longest 12 %, shortest 15 %. The exact replacement strings (with the generator's
   template variables) are below; apply only the ones he approves («Sí, fes-ho»), with his ✎ text if he rewrote it:

   | Point | Type | New `bona` in `PERQUE` |
   |---|---|---|
   | C1 | `SUMA_NUM_DEN` | `Ha sumat els numeradors i els denominadors: primer havia de reduir a comú denominador.` |
   | C2 | `SUMA_DENOMINADORS` | `` `Ha sumat també els denominadors, però el denominador havia de continuar sent $${d.d}$.` `` |
   | C3 | `NUMERADORS_IGUALS` | `` `Ha canviat els denominadors per $${d.m}$, però els numeradors no els ha multiplicat pel mateix nombre.` `` and singular `` `Ha canviat el denominador per $${d.m}$, però el numerador no l'ha multiplicat pel mateix nombre.` `` |
   | C4 | `PRODUCTE_EN_CREU` | `Ha multiplicat en creu, i en una multiplicació es multiplica en línia.` |
   | C5 | `PRODUCTE_DENOMINADOR_IGUAL` | `` `Ha deixat el denominador $${d.d}$: en una multiplicació, també es multipliquen.` `` |
   | C6 | `DIVISIO_DENOMINADOR_IGUAL` | `` `Ha deixat el denominador $${d.d}$, com en una suma: havia de multiplicar per la inversa.` `` |
   | C7 | `ENTER_DALT_I_BAIX` | `` `Ha multiplicat també el denominador per $${d.n}$, i no s'havia de fer.` `` |
   | C8 | `ESQUERRA_DRETA` | `` `Ha fet $${fet}$ primer, però ${nomOp(d.m)} va abans.` `` |

   Then update the sentence comments (`// C1`…), the test that asserts E15-2's text in `tests/fraccions.test.js`, the
   README paragraph on sentences, and re-measure P3 (`node tests/estadistica.test.js | grep P3`).

**Generator changes made after stage 1 (in the etapa2 ZIP):** `EVITA_LINIA_1 = 0.85` — when the first error falls
on line 1, look for another statement (not for the rare `DIVISIO_DENOMINADOR_IGUAL`); `MAX_LINIA['fraccions 4'] = 0.55`
in `tests/estadistica.test.js` (level 4 floor ≈ 47 %; same exception as the order of operations); compensated pairs
are almost always `DIVISIO_SENSE_INVERSA` + `PRODUCTE_EN_CREU`, so when the deck card has no pair after 600 statements
the example gets two non-compensating errors (`comp` in `generaExemple`). README «Operations with fractions» explains
it. These were not reviewed by David: mention them if he asks why examples changed.

## What is left (in this order)

1. ~~Check the four ZIPs reached their repos~~ (done 30/11).
2. ~~Sample~~ (done 30/11). Was: when David says «Revisa artifact» about the **sample**: `db_list` `respostes` and `general`,
   `read_comments`, reply to every example in `rep/M01…M30`, fix what he asked (never rewrite his sentences without
   asking), tests, regenerate and republish the sample, ZIP.
3. ~~Short sentences~~ (done 30/11). Was: when he says «Revisa artifact» about the **short sentences** (artifact 3): apply the approved ones (table above),
   reply in `rep/C1…C8`, tests, ZIP. If he answers both artifacts at once, one ZIP for both.
4. ~~Editor situations SAP, IX, DEN1, DEN2~~ — done 30/11 (STATE «Open work» 3; artifact https://claude.ai/artifact/4azZaZBcRHcx6Mw859gKmP).
5. ~~Negatives, bank, decimals for fractions~~ — all done 30/11/2026 (PRs #3, #4, #5 and the P1–P7 follow-up; artifacts
   «Fraccions: més endavant» https://claude.ai/artifact/LLazw44X11Ybmj6LSNg2xo and «Negatius en fraccions»
   https://claude.ai/artifact/5HwwfCSTM6BLH48KSnLchZ). Left for later: B3, a bank for the order of operations; more bank
   lots for fractions (review batches of 30, like the equations lots).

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
