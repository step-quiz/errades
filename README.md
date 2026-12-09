# Localitza l'errada — `step-quiz/errades`

Static site (HTML, CSS, ES modules; no build, no server, no third-party requests). Published by Cloudflare
Pages on every commit to `main`. Student-facing text is Catalan; this file is for an AI or a developer.

A fictitious pupil («la Marta», «en Pau»…) solves an exercise in a squared-paper notebook and makes an error.
The real student must:

1. **find** the first line that cannot be deduced from the line above (tap it — or circle it with the finger, R3 —
   then «Comprova»; keyboard:
   ↑/↓ or the line number 1–9, Enter, Esc). «Comprova» appears only next to the selected line, on its left (phones,
   ≤ 560 px: in the bottom bar); tapping the selected line again is also «Comprova» (audit C10). Lines are numbered
   0, 1, 2…: line 0 is the statement and cannot be selected (not-allowed cursor). A circled number means «the error
   can still be here»: line 0, the lines already checked and, once an error is found, every line above it (they are
   known to be correct: ✓, audit B4) have no circle;
2. **explain** it («Per què és una errada?», 3 sentences about that very line: one true and two false ones chosen at random from the error's distractors, `DISTRACTORS_PERQUE`);
3. **fix** it («Com hauria de quedar la línia?», 3 options).

Status: stages 1, 2 and 5 (lasso), the order-of-operations part of stage 7 and stages 1–2 of the fractions chapter
done (see [`docs/STATE.md`](docs/STATE.md)). Three activities with the same engine and the same levels 1–5 (one or two
errors, announced or not, compensating pairs, error-free examples with `noerrors=1`, a term phase at every level):
**first-degree equations** (`equacions.html`, plus a curated bank `data/banc.json`) and **order of operations**
(`prioritat.html`, generated only) and **operations with fractions** (`fraccions.html`, generated only; code `LF`
not yet known to `operacions`). The index (`index.html`) chooses the activity and every URL parameter.

## Files

| Path | Role |
|---|---|
| `index.html`, `js/index.js`, `css/index.css` | Index and link generator for teachers: one narrow panel of «label | select» rows (like `operacions`). Activity (`pagina()`; the other rows stay hidden until one is chosen), level (short labels, `NIVELLS`; only level 2 depends on the activity), examples (1–10), attempts (1–5), «Repartiment» (different per pupil / same for everyone → `llavorNova()` seed), gesture, `noerrors`, `escriu`, «Paraula» (`membre`, equations only), «Nombres negatius» (`negatius`, fractions only, P7). Hidden rows need `.fila-sel[hidden] { display: none }` (`display: grid` would win). `enllac()` is pure (tested; the test also reads the link back with `llegeixParametres`). |
| `css/peu.css`, `vendor/img/cc-by-nc-sa.svg`, `icon.png` | Index only: floating footer pill (author, school, licences; same look as `operacions`), self-hosted CC badge (a redraw: no third-party requests), and the sneaker logo that links to `https://step-quiz.net/`. |
| `js/motor/parametres.js` | URL parameters shared by the three activities (`llegeixParametres`, `encerclaDe`, `llavorNova`; re-exports `esTactil`). |
| `js/motor/activitat.js` | What every activity page does (audit 2, C1): `engega({ activitat, taxonomia, dades, exemple })` reads the URL, loads the JSON files (all awaited; a missing one is `null`, the page still runs), restores the saved session, writes the header (`capcalera`) and starts the session; `llavorExercici(base, i)` = base + i·7919; `exempleGenerat(generador, nivell, noerrors, llavor)` (falls back to non-compensating errors). Each page is then only «what is example i». |
| `js/motor/util.js` | Small shared helpers (C4): `esc`, `menys`, `llista`, `mcd`, `mcm` («a, b i c»), `esTactil` (`any-pointer: coarse`: lasso and on-page keypad) and `puntPrincipalTactil` (`pointer: coarse`: only to avoid focusing the typing field, which would open the system keyboard). |
| `fraccions.html`, `js/fraccions/pagina.js` | The operations-with-fractions activity (bank `data/banc-fraccions.json` since 30/11/2026, B1/B2), same shape as `prioritat.html`. The notebook gets the classes `.prioritat` (centred «= expression» lines) and `.fraccions` (taller lines, A10). |
| `prioritat.html`, `js/prioritat/pagina.js` | The order-of-operations activity (no bank): only `exempleSessio()` (pure, tested) and the `engega` call. Levels: `js/motor/nivells.js` (`forma` 1 = level 1, 2 = levels 2–5). |
| `js/prioritat/generador.js` | **Pure, seeded generator** of order-of-operations examples (expression lists, the pupil's procedure, mal-rules, all texts including the «Per què?» sentences in `PERQUE`, `valida()`). |
| `js/motor/generacio.js` | The generation loop shared by the order-of-operations and fractions generators (C1 of audit 3): `creaGenerador(A)` (statement, candidate errors with `candidates()`, retries, compensating pairs, `valida`) with per-activity hooks, `construeixExemple()` (the `perPagina()` example from the lines and marks), `validaCalcul()` and `notaCalcul()`; helpers `ADD`, `MUL`, `cadenes`, `nomOp`, `injecta`. Each generator ends with its `ACTIVITAT` object and `generaExemple = creaGenerador(ACTIVITAT)`. Same random-call order as before: same seeds, same examples (`tests/empremta.test.js`). Equations keep their own loop (different shape: two members, the sentence editor). |
| `data/errors-prioritat.json` | Order-of-operations taxonomy. Keys = its `REGLES`. |
| `js/fraccions/generador.js` | **Pure, seeded generator** of operations-with-fractions examples (chapter 3, stage 1 of 3, 29/11/2026; no page yet): exact rationals, the pupil's procedure, the mal-rules David approved, all texts (`PERQUE`, `expl`, correct-line texts), `valida()`. See «Operations with fractions». |
| `data/errors-fraccions.json` | Fractions taxonomy. Keys = its `REGLES`. |
| `js/percentatges/generador.js` | **Pure, seeded generator** of percentage examples (stage 1 of 4, 8/12/2026; no page yet): exact rationals (`Q`) printed as decimals with a comma, the pupil's procedure, the nine approved mal-rules, all texts (`PERQUE` redone in David's style, under his review; `expl`, correct-line text), `valida()`. The statement is **line 0 in text** (`{ k: 't', text, v: answer }`). See «Percentages». |
| `data/errors-percentatges.json` | Percentages taxonomy. Keys = its `REGLES`. |
| `eines/percentatges-mostra.mjs` | Writes the self-contained review page of the generated percentage examples (one per error type, the three ×100 variants, one per problem type, two-error, compensating and no-error cases; `node eines/percentatges-mostra.mjs out.html`), published as a claude.ai review artifact (never on the public site). |
| `eines/percentatges-frases.mjs` | Writes the sentence-by-sentence review page of the «Per què?» sentences of every percentage rule (true + false sentences with concrete numbers; each an editable field, only changed ones saved with the original), published as a claude.ai review artifact. |
| `eines/resolucio-banc.mjs` | Adds `resolucio` (the correct resolution shown in the report) to `data/banc.json` and `data/banc-fraccions.json`: parses each statement, solves it with the activity's generator (fractions: with or without writing wholes as {n|1}, whichever matches the pupil's lines). `--prova` writes nothing. |
| `eines/fraccions-mostra.mjs` | Writes the self-contained review page of 30 generated fraction examples (`node eines/fraccions-mostra.mjs out.html`), published as a claude.ai review artifact (never on the public site). |
| `js/motor/llac.js` | Pure lasso geometry (R3): `avalua(points, lines)` → `{ linia, termes }` or `{ torna }`. |
| `equacions.html`, `js/equacions/pagina.js` | The first-degree equations activity: `exempleSessio()` (pure, tested: bank or generator, see the `data/banc.json` row) and the `engega` call (`data/errors.json`, `data/banc.json`). |
| `js/motor/nivells.js` | What each level means in the three activities (`parametres`: statement form, number of errors, compensating pairs, announced or not) and the only table of level labels (`NIVELLS[activitat][n]` = `{ index, errades, detall }`, C2), used by the index and by `capcalera(activitat, nivell, noerrors)`: «Nivell 1 · una errada, sense parèntesis»; with `noerrors=1` the count is not said (P12): «Nivell 1 · sense parèntesis · pot ser que no hi hagi cap errada». Pure. |
| `js/motor/atzar.js`, `js/motor/exemple.js` | Shared by both generators: the seeded randomness (`creaAtzar`, `enter`, `tria`, `barreja`, `signe`) and the common scaffolding (C3): «Per què?» options (`DISTRACTORS_PERQUE` = 2, `opcionsPerque`), «Corregeix-la» options (`opcionsCorregeix`: other rules first, then retouched lines, same random-call order as before), `termesEquivocats`, `NOMS` (the 32 fictitious pupils David chose, many origins; `tria(r, NOMS)` per example), `triaPonderada`, `frasaCorrecta`, `notaCompensades`, `problemesErrada` (the checks of `valida()` common to both), `perPagina`. Pure. |
| `js/motor/banc.js` | Shared by equations and fractions (30/11/2026): `encaixaBanc(ex, nivell, noerrors, desactivades)` (number of errors, statement form, no deactivated rule), `PROPORCIO_BANC` = 1/3, `exempleDelBanc(i, …)` (the seeded no-repeat deck, below; `null` when exercise i comes from the generator). Pure. |
| `js/equacions/nivells.js` | Equations only: `encaixaBanc` bound to the equations' `DESACTIVADES` (logic in `js/motor/banc.js`), `PROPORCIO_BANC`. Pure. |
| `data/banc.json` | Curated examples approved by David (R6), in `perPagina()` format, each with `banc: "lot1-B05"` (batch and card id of the review artifact); about 1 example in 3 comes from here when one fits the level. Within a session the bank examples are dealt from a seeded shuffled deck (`exempleDelBanc` in `js/motor/banc.js`: no repeats until the deck runs out), and the «Per què?» sentences and «Corregeix-la» options of each bank example are shuffled with the example's own seed (audit 2, E1). `tests/banc.test.js` checks their structure. |
| `data/banc-fraccions.json` | Fractions bank (David, B1/B2, 30/11/2026): lot 1 = the 30-example sample M01–M30 he approved on 30/11/2026 (`banc: "mostra-M01"`…), written by `node eines/fraccions-mostra.mjs out.html --banc`. Same dealing as the equations bank (1 in 3, no repeats in a session). Checked in `tests/banc.test.js`. |
| `js/equacions/generador.js` | **Pure, seeded generator** of erroneous examples (exact rationals, the pupil's procedure, mal-rules, explanations and correct-line texts, `valida()`). The «Per què?» sentences come from `frases.js` (`frasesErrada`). |
| `js/equacions/frases.js` | Pure: the «Per què?» sentences of David's sentence editor. Template renderer (`render`: markers, `$…$`, fractions, `\bold`, `\oposite`, `\signe`, `\nosign`, position references, `[mal]`/`[bo]`, a negative value after an operator in brackets), the situation and marker values of each rule (`situacio`), sentence choice with conditions and reserves (`perque`), and the «membre» word (`posaParaula`, `exempleAmbParaula`). |
| `js/equacions/frases-dades.js` | **Generated** by `node eines/frases-editor/exporta.mjs` (never edit by hand): sentence templates and, per situation, the true sentence, the distractors (optional `cond`) and reserves. |
| `data/errors.json` | Error taxonomy: name and description of each type. Keys = `REGLES`. |
| `js/motor/estat.js` | Pure state machine of one example (select, check, attempts ladder, term phase, «Per què?», «Corregeix-la» by choice or typing, points) and `S.registre`, the log of every step for the end block. |
| `js/motor/escriure.js` | Pure: is a correction typeable (`escrivible`), reading what the student typed (`llegeix`), comparing values (`correcte`). |
| `js/motor/llibreta.js` | DOM: draws the notebook (`creaLlibreta`: state, `pinta()`, clicks, touch, focus, the typing field) and re-exports the text helpers of `llibreta-text.js`; `alinea()` gives every line the widest member width (`--ma`, `--mb`) so «=» stays on one vertical even when a line overflows. |
| `js/motor/llibreta-respostes.js` | Pure: the block «Les teves respostes» at the end of an example (`respostesFinal(S, ex)` → `{ html, pla }`, texts in `TEXTOS_FINAL`), from `S.registre`. See «End of an example». |
| `js/motor/llibreta-text.js` | Pure text helpers of the notebook: texts per activity (`cfg.activitat`, `TEXTOS`, `TEXTOS_ETAPA2`, `textSolucio`); `parts()` splits a line («A = B», «= expr» or a statement without «=»); `^n` is drawn as an exponent; `fm()` wraps brackets outside fractions in `span.pg` (in the fractions activity `css/llibreta.css` makes them as tall as a stacked fraction, sample M11); `txt()` (`$…$`, `**bold**`), `llegible()` (lines in words for screen readers), `textPla()`. |
| `js/motor/llibreta-llac.js`, `js/motor/llibreta-teclat.js` | The notebook's lasso strokes (`creaLlac`: pointer events → `avalua()` of `llac.js` → `marcaLlac`) and keyboard (`creaTeclat`: arrows, Enter, Escape, the term cursor). Both get `{ contenidor, ex, cfg, S, ui, pinta }` from `creaLlibreta`; `ui` holds the little state they share with it (`tsel`, `ignoraClic`). |
| `js/motor/codi-verificacio.js`, `js/motor/codi-finestra.js`, `css/codi.css` | Identical copies of `operacions` (audit 2, W1): the v2 verification code (`construeixCodiV2`, control letter) and the fixed «Codi» icon with its window (`posaIconaCodi`, `generaCodi`, `obreFinestraCodi`). Keep them identical to operacions (and cb); `tests/codi.test.js` checks the fixed vectors. The variables `css/codi.css` needs (`--panel-bg`, `--text-main`…) are aliases in `css/tokens.css`; the header leaves room for the icon (`css/pagina.css`). |
| `js/motor/sessio.js` | A session of N examples: progress dots in the header (one per example; the text «Exercici n de N · p punts» only for screen readers), «Següent» band, final screen like the one of `operacions` (audit E3): «Resum», one line per example with its points, «La nota és: 7,5 / 10», a trophy, «📋 Informe» (correct examples = 10 points, and the rest; each with its statement and, for each error, its type — `nomTipus`, from `data/errors.json` / `data/errors-prioritat.json` — the wrong line struck and the right one in the teacher's pen, and a folded «Veure la resolució correcta» (`<details>`, no JS: two columns, «Com ho ha fet …» = the pupil's lines with the wrong ones struck, and «La resolució correcta» = `ex.resolucio`; stacked under 560 px; audit 3, P2); R1 colours, no green or red) and «🔄 Tornar a jugar» (with a confirmation, as in `operacions`; no «Copiar codi» until the verification code, project stage 3). Saves the session in `localStorage` (`clauSessio()`: page + URL parameters; valid 12 h, `VIGENCIA_MS`): seed, example, results and the state of the example in progress (`onCanvi` of `creaLlibreta`, which restores it with `estat`); reopening the same address continues, also the final screen; «Torna a començar» deletes it. No personal data. |
| `css/tokens.css` | Colours with meaning (two layers, R1) and the self-hosted fonts. |
| `css/pagina.css`, `css/llibreta.css` | Page structure and buttons; the notebook. |
| `js/comu/punts.js`, `js/comu/seguent.js`, `css/seguent.css`, `LICENSE`, `LLICENCIA.md` | **Shared files** from `step-quiz/step-quiz-commons` (`comuns.json`, web `errades`). Never edit here. |
| `HANDOUT.md` | Cold-start brief for the next AI session: how to work with David and the recurring procedures (sentence editor rounds, deletions). |
| `eines/frases-editor/` | Sources of the sentence editor, artifact «Frases de «Per què és una errada?» · Equacions (editor nou)», https://claude.ai/artifact/9bXYd1w2wk9GsL1mGZj8ys (slug `459b38ba-e06d-4ebd-a5c6-0564025c1fce`, capabilities `{db:{}, user:{}}`). `dades.json`: the catalogue (v2; situations with their markers, sample and sentences; `desactivada: true` hides one; `reserva` lists reserve sentences). `plantilla.html` + `dades.json` → `index.html` (replace `/*DADES*/`, escape `</`). `prova.mjs`, `prova-focus.mjs`: Playwright tests with a mocked `window.claude`. `exporta.mjs`: `dades.json` + `editor-db.json` (what David wrote, read from the artifact's db by Claude) → `js/equacions/frases-dades.js`. `banc.mjs`: rewrites the «Per què?» sentences of `data/banc.json`. Not part of the site. |
| `banc-errors.html`, `eines/banc-errors.mjs`, `eines/banc-errors.plantilla.html` | **Teachers' review page** (the department survey, closed on 28/11; keep v3 unchanged as its record): one example per error type of both activities, numbered 1…28 (equations first, in `data/errors.json` order, then order of operations), each with the error circled, the correct line and the explanation; buttons «M'agrada molt / M'agrada / No m'agrada» and an optional comment, kept in `localStorage` (`banc-errors-v3`). «Copia codi amb les preferències» copies a plain-text code (`BANC-ERRORS v3`, a legend line, one line per example `n MM\|M\|N\|- [ \| comment]`, `FI`). `banc-errors.html#resultats` reads the codes back (pasted text or the .docx of the e-mails) and computes the tally with David's weights (MM +3, M +2, not rated 0, N −4), ranking, quartiles and comments, all in the browser. Self-contained (data, CSS, JS and the two fonts in base64). **Generated, never edit by hand:** `node eines/banc-errors.mjs`; bump `VERSIO` in the script whenever the set of examples changes. |
| `vendor/fonts/` | Patrick Hand (OFL 1.1, the pupil's handwriting since 28/11/2026, `size-adjust: 115%`), Kalam (OFL 1.1, now only embedded by `eines/banc-errors.mjs`) and Permanent Marker (Apache 2.0), latin subsets, with their licences. |
| `tests/` | Node tests (`run-all.js`; `motor.test.js` covers `util`, `nivells` labels and the shared scaffolding; `empremta.test.js` keeps a SHA-1 fingerprint of thousands of generated examples of the three activities, so a code reorganisation that changes any example fails: when a change *must* change them, run `node tests/empremta.test.js --mostra` and copy the new fingerprints, saying so in the commit) and a Playwright smoke test (`navegador/prova.mjs`, served with the CSP of `_headers`; any CSP violation fails it). Both run in CI (`.github/workflows/tests.yml`, copy in `docs/workflows/`). |
| `docs/STATE.md`, `docs/SPEC.md`, `docs/HISTORY.md`, `docs/enquesta-banc-errors.md` | Current state (authoritative after the code), original specification with David's decision IDs, the 25–28/11 log (historical only), the department survey (tally, comments, decision). `docs/workflows/` holds copies of the GitHub workflows. |
| `_headers` | Cloudflare Pages headers: cache, and (C7) `Content-Security-Policy: default-src 'self'` (no inline scripts, styles or `style="…"` attributes: positions are set with CSSOM), `Referrer-Policy: no-referrer`, `nosniff`, `Permissions-Policy` closing camera, microphone and location. `banc-errors.html` (inline script, style and fonts) has its own CSP; `eines/` has none. `tests/docs.test.js` checks it. |
| `package.json` | Only `"type": "module"` so that Node reads `js/` as ES modules in the tests. No dependencies. |

## URL parameters (`equacions.html`, `prioritat.html` and `fraccions.html`)

| Parameter | Values | Default | Meaning |
|---|---|---|---|
| `nivell` | 1–5 | 1 | 1: one error, no brackets (4–6 lines). 2: one error, brackets (6–8 lines). 3: one error, count not announced. 4: two errors, announced, ≈30 % compensating. 5: one or two, not announced, ≈30 % of the two-error ones compensating. Every level asks for the wrong term after the line. |
| `escriu` | 0, 1 | 0 | 1: in «Corregeix-la» the student types the circled term, corrected (on-page keypad: digits, x, +, −, /), instead of choosing the line. Any writing with the same value is accepted (10/2 = 5). Errors that change the line's structure (`TERMES_NO_SEMBLANTS`) still use the 3 options. |
| `encercla` | 0, 1 | (absent = auto) | R3. 1: the student circles the line with the finger or by dragging the mouse (a short tap still selects); 0: tap only; absent: circle on touch screens (`pointer: coarse`), tap with a mouse. |
| `noerrors` | 0, 1 | 0 | 1: at every level ≈1 example in 5 has no error, and the count is never announced (button «No hi ha cap errada» / «No hi ha cap més errada»). |
| `totaloperations` | 1–20 | 6 | Examples per session. |
| `maxintents` | 1–5 | 3 | Attempts per example: 1st miss explains the tapped line, 2nd adds the direction, the last one shows the error (0 points). |
| `llavor` | integer ≥ 0 | random | Seed: the same seed gives the same examples (the index offers it as the select «Repartiment: Iguals per a tothom»; it generates the seed, there is no free seed field). |
| `membre` | `membre`, `costat`, `banda`, `part` | `membre` | Equations only (index row «Paraula»). The word for the two sides of the equation in the «Per què?» sentences, with gender and plural handled (`membre`, `costat` masculine; `banda`, `part` feminine): «a la banda de la dreta», «l'altra banda», «les dues bandes». |
| `nota` | 0, 1 | 1 | Index row «Nota final». 0: the final screen and the «Informe» show only the points, no mark out of 10 and no 🏆 (`cfg.nota === false`; audit 2, P10). |

## Header and layout (audit, stage 3)

Activity pages: one sticky header line (`.barra`: title, level in grey with an ellipsis, progress dots and points on
the right; no «← Activitats», the index is for teachers); `scroll-padding-top` and `fesVisible()` keep content out
from under it. On screens up to 720 px high (Chromebooks), lines are 48 px and the top spacing is smaller, so a
7-line example fits in about 650 px. Order of operations (`.llibreta.prioritat`): the line grid is
`--ma | = | --mb` with exact widths, centred.

## A calm screen (David, 28/11/2026)

Every addition makes the screen fuller for a 13–15-year-old. Before adding a control, a chip, a label or a
sentence, look for one to remove or merge; prefer plain text to boxed «pills»; show only what the current step
needs (e.g. «Trobades» and the attempts are plain text, an answered «Per què?» folds into one line, a right answer
gives no message: the notebook marks say it).

## Nothing moves by itself (audit, 28/11/2026)

David's rule: no small layout movements. The left column of every line (`--aside`: 15 rem at ≥ 1000 px, where the
activity page widens to 1140 px; 12 rem at 760–999 px (tablets, page 1040 px); 7.5 rem below; 0 on phones, 1.75 rem
there with the lasso) holds «Comprova» and, at ≥ 760 px (`AMPLE` in `llibreta.js`), the messages of the search phase
(`.msg-cv`, absolutely positioned: from the line down, or upwards on the last two lines). Below 760 px those messages
(and, on phones, «Comprova») go to a fixed bar at the bottom
(`.barra-msg`, with the line number); the page always reserves its space (`.pagina.activitat`). The phases
(term, «Per què?», «Corregeix-la») still open under the line. `scrollbar-gutter: stable`; `.linies` keeps a right
padding so a selected line's border never touches the scrollbar; on phones the ✓/✗ is a badge on the line number.
After every repaint, pointer clicks are ignored for 300 ms (`BLOQUEIG_MS`, keyboard clicks are not), so a double
tap never answers the question that appears under the finger (audit T2). Hover styles apply only with a mouse:
`html.tacte` (last pointer was a finger or a pen, set in `llibreta.js`) disables them (audit T1). Touch screens are
detected with `any-pointer: coarse`, so a touch Chromebook in laptop mode also gets the lasso (audit T4).

## Feedback (audit, 28/11/2026, stage 2)

Beside the notebook's first sentence, in plain text (class `.chip`, no box): «Trobades: 1 de 2» only when the
sentence does not already say it (two errors, or «Trobades: 1» when the count is not announced), and the attempts
left in words, «Queden 2 intents.» / «Queda 1 intent.» / «Cap intent restant.» (`TEXTOS_ETAPA2.intents`). Under it, David's search
instruction; in the phases and at the end it is hidden but keeps its height (`.ins-pila`), so the header never
changes height: the phase question is only in the panel (its `h3`); screen readers still hear `consignaFase()`.
Under the line, one block (`.bloc`): an answered «Per què?» folded into one plain-text line (`.plegat`: «Bé Per què?»
or «No Per què?» + the true sentence; the chosen wrong sentence appears in the end block), the
message and the current question (`.fase`). While a phase is open, a right answer gives no message in the panel (the
notebook says it: the box, the ✗, the circle; the live region still announces it), nor does «Per què?» (the folded
line says it); a «No», a shown term and warnings stay. Messages during the exercise carry no points: the costs are
only in the end block (David's text review, see «Audit 3», stage N1). «Corregeix-la» is a moment of concentration
(David, 8/12/2026): the line above is faded too (`enJoc()`), at ≥ 760 px the folded «Per què?» and the question go
to the left column at the panel's height (`.q-marge`, absolutely positioned: no layout shift; `alMarge()`), so the
panel holds only the options, and with the three options (not with `escriu=1`) a fixed veil darkens the whole
viewport by 15 % (`.enfosqueix`, z-index 950, fades in over 0.2 s) while the error line (`.ln.focus`, white), the
option buttons and the margin question stay above it (`.concentra`, z-index 960; `concentra()`). After a corrected line the
message does not judge: «Línia 2 corregida. Encara en queda una.» (`corregida()`). A label that takes no room (`.etiqueta`, C9):
«Compara-la amb aquesta» on the line above in the term phase. The end of an example is described in «End of an
example» below. With the lasso, the first time in a browser (`localStorage` `errades-demo-encercla`) a circle draws
itself around the statement (line 0: no hint) with a caption (C8). Each example is an «Exercici» (`Exercici 1 de 6`,
C11); the band at its end always says «Exercici finalitzat» and the points (C4). The band is neutral (white, grey
border, dark title, points in blue: an override in `css/pagina.css`, because `css/seguent.css` is shared): lilac is
kept for the real student's answers. All the new fixed texts are in
`TEXTOS_ETAPA2` (`js/motor/llibreta-text.js`).

## End of an example (audit 3, stage 3c)

Two voices, never mixed. On top, the **notebook** complete and closed: the fictitious pupil's lines, the teacher's
✓/✗, circles, strike-outs and red corrections, and, when the pupil's answer is wrong and the errors do not compensate
(then `ex.nota` says it), the right answer as the notebook's **last line**: no number, teacher's pen, «=» aligned,
margin label «la solució» / «el resultat» (`solucioHTML()`, `TEXTOS_ETAPA2.solucio`; screen readers get
`textSolucio()`). The lines that carry a corrected error are faded with a thin grey bar beside their numbers and the
label «Aquestes línies arrosseguen l'errada» («Aquesta línia…» for one) in the empty left column (`.r-marge`; on
phones, at the right of the line); one stretch per error, ending at the next error (`trams()`). No brackets. The
search instruction and the chips are hidden but keep their room; the lasso's dotted strip is blanked (keeps its
width). No panel under the error line and no loose message («Molt bé.» spoke only of the last answer).

Under the notebook, **«Les teves respostes»** (`js/motor/llibreta-respostes.js`, `respostesFinal(S, ex)` → `{ html,
pla }`, `pla` announced to screen readers): one row per step of the real student, «Bé» (lilac) or «No» (grey), always
in words, each «No» with the points it cost: correct lines touched, the line found or shown (with the explanation),
the term, «Per què?» (right: «Bé» + the true sentence; wrong: «No», the chosen sentence in grey and the true one in
lilac), «Corregeix-la» (the right line is not repeated: it is in the notebook), «No hi ha cap (més) errada». Two
errors: one section per error («Línia 2», «Línia 5»), so the first error's answers no longer vanish. Last row, only if
points were lost: «Punts: 10 − 2 − 1 = 7.» (or «Punts: 0, perquè…» when something had to be shown). The rows come from
`S.registre` (every step, in order, with the error it belongs to; `js/motor/estat.js`); a session saved before the log
existed gets an approximate one. The band «Exercici finalitzat +n punts» is a shared file and is unchanged.
`tests/respostes.test.js` checks the log, the texts and, on 300 random plays, that the subtraction equals `punts()`.

## Layout notes (David, 7/12/2026)

- **Index:** the logo (40 px; 30 px under 700 px of height) and the title (22–28 px) sit at the top and the panel rows are
  tight, so that with an activity chosen (all rows + link) «Obre» is visible without scrolling and not covered by the
  fixed footer, on a ~750 px viewport and on a 650 px Chromebook (`tests/navegador/prova.mjs` checks it at 1366×768).
  The help of each setting (`data-ajuda` on the `<select>`, formerly a `title` tooltip that touch screens never show)
  appears in `#act-ajuda`, a line with its height reserved, when the field has the focus or the mouse (audit 3, U1).
- **Notebook, equations:** `.ex` has `justify-content: start`, so the block of the line (columns `--ma`, «=», `--mb`, equal
  on every line, hence «=» still aligned) sits next to the line number and to «Comprova» (just left of the number)
  instead of being centred in a 900–1140 px wide line. `.llibreta.prioritat .ex` (also used by fractions) is still
  centred (D3), by decision pending David's.

## Lasso (R3)

On `.linies`, a pointer stroke longer than 8 px that starts on a line becomes a lasso (`touch-action: none` on the
lines while searching, so the finger draws instead of scrolling; shorter strokes are ordinary taps). The left column
of the notebook (`--aside`) carries a fine isometric dot pattern whenever the lasso is on (`.linies.encercla::before`):
there the finger scrolls the page (audit T3, no hint text, David 28/11/2026). `llac.avalua`: closed
stroke → the terms whose centre is inside the polygon; terms of one line → that line, and 1–2 enclosed terms are
remembered; terms of several lines, too small, or no clear line → «Has de tornar a marcar-ho, perquè …» (`llacDubtos`).
An open stroke (underline) or a closed one with no term inside picks the line it covers vertically. The stroke stays
drawn (dashed, translucent blue `--traca`, audit F3) until «Comprova». While the finger is still down (class `.dibuixant` on the notebook) no line
looks selected or hovered and «Comprova» is hidden: the line is marked only when the finger lifts. On a hit (`comprova`):
if a remembered term is a wrong term, the message is «Molt bé, has localitzat la línia i el terme…» and the term
phase is skipped; if only correct terms were enclosed, the line counts as found but it is a failed attempt and the
term phase runs («L'errada està en aquesta línia, però encara has de localitzar el terme…»). With no enclosed term (or a tap /
mouse click) the term phase runs without losing points.

**Term phase (every level, David 26/11/2026).** After the line is found, its terms become buttons in place, with
exactly the box of the written term (dashed `outline`, no border or padding: nothing moves) and a touch area of at
least 44 × 44 px (`.tb::after`, audit T6); the student taps the wrong term (keyboard: ←/→, Enter). Each correct term chosen is a failed attempt and shares the
counter with wrong lines (`S.errors`, `maxintents`); when the attempts run out, the wrong term is circled, the
example is worth 0 and the example goes on to «Per què?». If the line has only one candidate term (tokens other than «=» and «x», `termeUnic(ex, i)` in `estat.js`), the term phase is skipped: the message is «Molt bé, en aquesta línia hi ha una errada.» and «Per què?» follows (audit 2, P6).

## Audit 3 («Auditoria integral», 7/12/2026)

Review artifact https://claude.ai/artifact/4UBv9kpm7wbh9DwgDkxwsc (18 points; 17 «Sí», P5 «Més endavant»). Stage 1:
**B1** levels 3 and 5 no longer give the number of errors in the header (`SENSE_NOMBRE` in `js/motor/nivells.js`);
**B2** the chosen wrong option of an answered question is no longer struck through; **B3** documents and code comments
brought up to date, and `tests/docs.test.js` checks every constant the documents quote as «`NAME` = value»; **B4** the
browser test runs in CI (`.github/workflows/tests.yml` = `docs/workflows/tests.yml`); **B5** single line after a
corrected error: no brackets, singular label; **C2** `ambDecimal` reads `ex.simplifica` ({line: divisor}, filled by
`construeix()` of the fractions generator) instead of parsing the correct-line sentence (same seeds, same examples:
checked with a fingerprint of 1 600 examples); **C4** code comments say *why*, decision IDs and dates go to SPEC/README
(rule in `CLAUDE.md`; applied to each file when it is touched); **U1** index help line; **P1** right answer at the end.
Stage 2 (code only; nothing changes on screen): **C1** the generation loop the order-of-operations and fractions
generators had in two copies is now one, `js/motor/generacio.js` (each generator keeps its rules, texts and hooks;
`mcd`/`mcm` moved to `js/motor/util.js`); **C3** `js/motor/llibreta.js` (738 lines) split into `llibreta.js`
(drawing, clicks), `llibreta-text.js` (pure text helpers), `llibreta-llac.js` (lasso) and `llibreta-teclat.js`
(keyboard). `tests/empremta.test.js` proves the same seeds still give exactly the same examples. Stage 2b: **U2** the
first error no longer falls so often on the same line (a pupil would learn «look at line 1 first»): `evitaLinia()` in
`js/motor/exemple.js`, used by the three generators with their table `EVITA_LINIA` ({form: {errors: {line:
probability}}, `fixos`}): when the first error falls on a listed line, another statement is tried with that
probability, except for the `fixos` types, which can only go on one line (removing brackets or denominators, the
first operation of a fraction statement…), and only during the first `limitEvita` attempts. Ceiling in
`tests/estadistica.test.js`: 35 % (was 45 %), with three exceptions that cannot go lower without changing which types
appear: order of operations level 1 (60 %, lines 1–2 only), level 4 (45 %, was 55 %) and level 5 (40 %), where the
first of two errors must leave room for the second. Measured on 600 sessions: one-error levels 28–35 %, level 4
39–46 %, level 5 34–38 % (before: up to 45 % at one-error levels, 51 % at level 4). Examples change (new fingerprints);
generation time unchanged (fractions worst case: 0.3 → 0.4 s for 6 exercises). Stage 3: **P2** «Veure la resolució
correcta» in the report (the research behind erroneous examples: they teach more when compared with the correct
solution; Booth et al., 2013; Durkin and Rittle-Johnson, 2012). Every example now carries `resolucio`: the lines of the
statement solved correctly, in the format of `linies` (the generators keep the correct lines they had before injecting
the errors; order of operations: from the first error on, the resolution continues from that error's right line,
because the pupil sometimes does a left addition first). The two banks got theirs from `eines/resolucio-banc.mjs`
(parses each statement and solves it with the generator; run it again after adding a batch to `data/banc.json`).
`tests/resolucio.test.js`: every resolution starts with the statement, ends with the solution's value and matches
the pupil's lines up to the first error, with the right line there. New fingerprints (only the new field changed:
checked by hashing without it). The next stages are listed in
`docs/STATE.md` («Open work», item 0). Stage 3c (end of an example; requested by David on 7/12/2026 after the
stages above): review artifact «Final de l'exercici · Localitza l'errada»
https://claude.ai/artifact/S4f2VpGbyEyAoSzQmYF3m1 (slug `caf721cd-c3c5-436e-bc56-79274d745e20`; same db layout).
Approved: O1 the rule «notebook and teacher together and whole, the real student's answers in a block apart»; O2
layout A (answers under the notebook); O3 during the exercise as before, the block appears when the last question is
answered, without scrolling; O4 instruction and chips hidden at the end; L1 no brackets; L2 the right line only once,
in the notebook; L3 the solution as the notebook's last line; L4 correct lines touched are listed with their cost; L5
lasso strip blanked; R1 one section per error; R2 «Per què?» kept as «Bé» + true sentence or «No» + both; R3 no loose
final message; R4 each «No» carries its points. N1 (lilac used for the band and the progress dots too) «En parlem»:
David wants to improve how information is shown during the whole exercise, not only at the end (next review). N2 «No»:
phones are not a priority (laptops and tablets first). See «End of an example».

Stage N1 (information during the exercise; requested by David on 8/12/2026): review artifact «Durant l'exercici ·
Localitza l'errada» https://claude.ai/artifact/P72KRyzWqDeVQunJQ6twHa (slug `b3005343-4484-481c-af2d-9183d19336c1`;
db `respostes/<id>`, `rep/<id>`, `general/general`). Approved: P1 the top instruction hidden in the phases (question
only in the panel); P2 no success message in the panel during the phases; P3 (David: «what you think best») the
answered «Per què?» folded into one line; P4 a neutral message between errors; M1 option C, the left-margin message
column also on tablets (≥ 760 px); M2 the cost of each failed attempt said in the moment; C1 «Trobades» only when
useful, attempts in words without a box; V1 neutral final band. General comment: margins, fonts and padding must
keep the student on finding errors and on knowing whether they were right; no long sentences. See «Feedback».
Pupil names (8/12/2026): David chose 32 names (16 girls, 16 boys, many origins; few traditional Catalan ones) in the
artifact «Noms de l'alumnat» https://claude.ai/artifact/5g3gEe7oYtvtZYxz4nR9wG (slug
`25d8360a-cc1a-4ceb-90b2-fe96d414de9b`). They replace `NOMS`; each generated example draws one at random. The bank
examples got new fixed names, dealt from a seeded shuffled deck (each name about equally often; option «reparteix»).
Fingerprints updated: verified to differ only in the `alumne` field.
Text review of N1 (artifact «Textos de durant l'exercici», https://claude.ai/artifact/5QUxgZDGhiC8dnDsBeNBXy, slug
`23abe46f-f4c8-4f1c-8dc2-956933279ac4`): David removed every «(n punts menys)» from the messages of the moment (M2 is
withdrawn: costs only in the end block), and rewrote the attempts («Queden 3 intents.»), the wrong-term messages,
«No hi ha cap errada» when there is one, and the default correct-line sentence («En aquesta línia no hi ha cap
errada.», also in the generators and both banks; fingerprints updated, verified to differ only in that sentence).

## Audit 2 (28/11/2026), stage 1

Review artifact «Auditoria · Localitza l'errada» (slug `01cf84b6-1c0f-4a64-bb8a-f2eeb8e7bd24`; db collections
`respostes` = David's answers, `rep` = Claude's replies). Done in stage 1:
- **E1** bank: no repeats within a session, shuffled sentences and options (see `data/banc.json` row).
- **E2** a correct «No hi ha cap errada» / «No hi ha cap més errada» (`capMes`) replaces the previous message with
  «Molt bé…», unless that message is the one naming an error that was shown (`S.ajuda`).
- **E3** focus ring 2 px, `--focus: #3d5bd6` (`css/tokens.css`), only on `:focus-visible` (keyboard); David: focus
  helps when used sparingly, never as decoration. Screen readers: `llegible(s)` in `llibreta-text.js` reads lines in words («partit per», «elevat a», «per»,
  «entre», «igual a», «més», «menys») for the `aria-label`s of lines, terms and the correction; one persistent
  live region `#anunci-llibreta` (`.vh`, `aria-live="polite"`) announces each message (`anuncia()` in `pinta`).
- **P6** single-term lines skip the term phase (see «Term phase»).
- **P9** final screen texts: «Amb 10 punts (n)», «Per repassar (n)», «Encara cap exercici amb 10 punts.»,
  «Res per repassar: partida perfecta 🎉»; the instruction says «…, però ha comès una errada.» / «dues errades.».
- **P10** URL parameter `nota` (table above).
- **P11** 8 more first names in both generators' `NOMS`.
- **C5** docs match the code: Patrick Hand (R2), 1-point penalty in «Per què?»/«Corregeix-la» (E2/E5), button
  «No hi ha cap més errada»; `tests/docs.test.js` checks the button labels.
Not done, by David's decision: P8, W3.

Stage 2 (code only; nothing changes for pupils except P12 and «sense dir-ho»): C1 `js/motor/activitat.js`; C2 one
label table in `js/motor/nivells.js`, «sense dir-ho» everywhere (David); P12 header with `noerrors`; C3 the common
generator scaffolding in `js/motor/exemple.js`; C4 `js/motor/util.js`, dead parameters removed (`generaExemple`'s
`TIPUS`, `ensenya`'s text), the longest template lines split; C7 security headers; C6 the browser test in CI. The
same seeds give the same examples as before (checked with a fingerprint of 9 600 examples, both activities, all
levels, with and without `noerrors`). 
Stage 3a (code and statistics): **P2** no rule weights (`pes` removed): the generator picks a type first, all
applicable types equal (`triaPerTipus` in `js/motor/exemple.js`), then the line, then the injection. Within a session
the types come like cards from a deck shuffled with the session seed (`tipusSessio`; one card per error, counting the
errors of the previous exercises): the first error of each exercise is forced to its card during the first half of the
attempts (`generaExemple({ …, tipus, prefereix })`), the second one prefers the next cards. `TIPUS_PER_FORMA` in each
generator lists the types that fit each statement form. **P1** the left-to-right correct step (order of operations,
above) and the uniform choice of the line. **P5** misconception-based «Corregeix-la» options (above). Statistics in
`tests/estadistica.test.js` (fails): no single line holds more than 35 % of the first errors (order of operations
level 1: 60 %, structurally only lines 1–2; level 4: 45 %; level 5: 40 %; audit 3, U2); every listed type appears and none outside the list; at most
10 % of sessions repeat a first-error type 3 times (30 % at levels 4–5); at most 55 % (order of operations) / 35 %
(equations) of the shown false «Corregeix-la» options are retouched (`DIAGNOSI_CORREGEIX`). It also prints warnings
(no failure) for P3 (true sentence the only one with digits > 30 %, the longest > 45 %) and P4 (true sentence gives a
value only the right «Corregeix-la» option has > 10 %), until David's new sentences are in. Before → after, 200
sessions: order of operations level 1, error on line 1: 87 % → 56 %; level-1 sessions with a type 3 times: 96 % → 0 %;
retouched order-of-operations options: 87 % → 43 %. Taps on overlapping 44 px term zones now pick the term under the
finger (`clic` in `llibreta.js`). Stage 3b (David's texts, review artifact «Textos de l'etapa 3b», slug `a8de492e-…`): **P3** the order-of-operations
«Per què?» distractors are David's (B1–B8; how he writes them: HANDOUT «How David writes distractors»), each with the
conditions that keep it false and true to the numbers (`d.principi`: the list is the whole line, from `aLlista`;
`SIGNE_PRODUCTE` passes the next term, `seg`); **P4** F53, F63 and F67 rewritten by David without the value
(`eines/frases-editor/dades.json`, exported, editor republished); **P7** correct-line texts (above). The bank was
refreshed (`banc.mjs`). Statistics now: the P4 warning is gone; P3 «only one with digits» is gone for order of
operations.

Stage 4 (W1, W2; David's answers 28/11/2026): **W1** the teacher code, format v2 of `operacions`, made once when the
session ends, saved with the session (same code after reloading) and shown by the «Codi» icon (top right; before the
end it says how many exercises are left) and the final button «📝 Copiar codi». Fields: exercise code `LE` (equations)
or `LP` (order of operations) (`CODIS` in `js/motor/activitat.js`; also in `operacions/js/exercise-codes.js`, so its
analyser reads them as «errades-equacions» / «errades-prioritat»), D = level, 1 session, QQ = number of exercises, the
mark ×10, and one digit per exercise (`xifraResultat`: 10 points → 1, 7–9 → 2, 1–6 → 3, 0 → 4), padded to 30.
**W2** the final button «🎯 Repassa les que t'han costat», only if some exercise had fewer than 10 points: a session of
`EXERCICIS_REPAS` = 4 examples from the generator (never the bank), whose deck only has the error types of those
exercises (`exempleGenerat(…, nomesTipus)`; if none fits the level, the normal deck), always with errors. It is not
saved, gives no code and offers no further review; its «Tornar a jugar» starts the link's session again (with the
usual confirmation). Tests: `tests/codi.test.js`, browser test (code format and control letter, same code after
reloading, the review from a saved session).

## Order of operations (`js/prioritat/generador.js`)

Expression `E = [{ o, x }]` (`o` null / `+` / `−` / `·` / `:`; `x` an integer, a bracket without brackets or
powers inside, or a power `b^e`). Lines: the statement without «=», then «= …». The pupil's procedure does one
level per line: brackets (each advances one step, all at once; a bracket that is a number disappears) → all powers →
the first operation of every `·`/`:` chain → the first `+`/`−` (left to right). An error = a line whose value
differs from the line above. Level 1: naturals, `+ − · :`, ≤ 5 numbers, no negatives anywhere (4–6 lines). Levels
2–5: brackets, powers, some negative numbers (written «(−3)» after an operator), ≤ 6 numbers, ≤ 2 brackets/powers
(5–8 lines, one more with two errors). Statements never repeat a number (David, batch 2, C11). Exact divisions only.

| id | Wrong step | Source |
|---|---|---|
| `ESQUERRA_DRETA` | `6 + 5 · 2 → 11 · 2` (a `+`/`−` done before a `·`/`:` because it comes first; also inside brackets) | Tabak (2019): ≈80 % of 240 pupils; Bye et al. (2024) |
| `SUMA_ABANS_RESTA` | `10 − 3 + 2 → 10 − 5` | the «literal» reading of the acronym (University of Portsmouth study) |
| `PRODUCTE_ABANS_DIVISIO` | `24 : 2 · 3 → 24 : 6` | same |
| `PARENTESI_IGNORAT` | `2 · (11 − 1) → 22 − 1`. **Deactivated** (survey 28/11, `DESACTIVADES`). | classic; no source read |
| `POTENCIA_PER_EXPONENT` | `3^2 → 6` (every power of the step: `2·3^2 + 5^2 → 2·6 + 10`) | classic; no source read |
| `POTENCIA_DESPRES` | `2 · 3^2 → 6^2` | classic; no source read |
| `RESTA_NEGATIVA` | `15 − 27 → 12` (two positive numbers, the second larger) | parallels `CALCUL` («signe») of the equations |
| `RESTA_GIRADA` | `3 − 8 · 5 → 40 − 3` (product done right, moved to the front, subtraction reversed; only when the product is larger than the first number and is the only product of the step) | David's pupil, 27/11/2026 |
| `SIGNE_PRODUCTE` | `(−8) · 8 → 64` | parallels the sign errors in Gasa and Erbaş et al. |

No weights (audit 2, P2): see «Audit 2», stage 3. «Corregeix-la» distractors (P5): first the wrong line with only one
operation of its step done right (`passosSolts`: `21 · 2 − 25 : 5 → 21 · 2 − 5` or `42 − 25 : 5`; for a one-operation
step, the pupil's next line if it still has an operation) and other rules' lines for the same step, then `retoca()` (one
result of the correct step computed with another operation, never 0 or invented negatives). The fictitious pupil
reads left to right whenever the value does not change (P1, `PROPORCIO_ESQUERRA` = 1 since 28/11/2026, `pasEsquerra`;
the probability of taking such a step when it exists): `20 − 3 + 4 · 5 → 17 + 4 · 5` is a correct
line (the value does not change; its text: «ha restat primer $20 − 3$, i el valor no canvia»), so the left-to-right
error can fall on the next line (`17 + 4 · 5 → 21 · 5`).

Points per example (all three activities, `punts()` in `js/motor/estat.js`): 10, minus 2 per failed attempt (a correct
line marked as wrong, a correct term chosen, «No hi ha cap més errada» too early; `puntsAmbErrors` of the shared
`punts.js`), minus 1 per wrong answer in «Per què?» or «Corregeix-la», typed attempts included (`S.fallades`,
`PUNTS_PER_FALLADA`; audit C5-A, David 28/11/2026), floor 0; 0 if the error had to be shown. Final mark out of 10.
No verification code yet (stage 3).

## Operations with fractions (`js/fraccions/generador.js`)

Chapter 3, **stages 1 and 2 of 3 done** (29/11/2026): generator, taxonomy, tests, review sample; the page
`fraccions.html` (index option «Operacions amb fraccions», `NIVELLS.fraccions` with level 2 «Una errada. Operació amb
parèntesis o nombres enters» (David, 29/11/2026), `CODIS.fraccions = 'LF'`, `TEXTOS.fraccions` with a 13-key keypad including «/» and the example «3/4»,
A9–A11) and its browser test. Stage 3 (code `LF` in `operacions/js/exercise-codes.js`) was delivered as a separate ZIP for that repository the same day. Every decision below is David's, from the review artifact «Fraccions ·
proposta · Localitza l'errada» (slug `9643cb56-7bdc-4867-a9f1-79201ba2a0a8`; points A1–A13, E1–E17, L1, R1–R5).

Expression `E = [{ o, x }]`, `x` one of: a fraction as written `{ k: 'f', n, d, am? }` (`am`: deliberately not
simplified — amplified to the common denominator, an inverted divisor, a whole written `n/1`), a whole `{ k: 'e', v }`,
a product still to compute `{ k: 'm', n: [...], d: [...] }` (shown `{2 · 9|3 · 4}`, A4) or a bracket. Values are exact
rationals; N1: a line is an error if its value differs from the line above. The pupil's procedure, one step per line
(A3): the bracket (one step inside; it disappears when one item is left) → compute the written products → simplify
every result that can be simplified, by the gcd at once (A6; never the `am` fractions; the last line is irreducible)
→ the first operation of every `·`/`:` chain (a division is first rewritten with the inverse of the divisor in a line
of its own, A5: `3/4 : 2/5 → 3/4 · 5/2 → {3 · 5|4 · 2}`) → additions and subtractions: same denominators → add all
numerators in one line; otherwise reduce everything to the lcm in one line (A3). A whole number is sometimes
(`PROPORCIO_ENTER` = 0.5, per example, A7) written `n/1` in a line of its own first, otherwise operated directly
(`2 + 1/4 → 8/4 + 1/4`, `3 · 2/5 → {3 · 2|5}`). Under N1, not simplifying or using a common denominator larger than
the lcm is never an error (A6).

Level 1 (form 1): three positive fractions, two operations, no brackets, 4–6 lines. Levels 2–5 (form 2): one bracket
or a whole number (`3/4 : (1/2 + 1/4)`, `2 + 1/3 · 3/4`, `3 · 2/5 + 1/4`…), 5–8 lines (one more with two errors).
Statement denominators 2–9, irreducible, never repeated; no number above 99 in any line and no negative number
anywhere (A1, A2). Some products and quotients share the denominator (`segona()`), so `PRODUCTE_DENOMINADOR_IGUAL`
and `DIVISIO_DENOMINADOR_IGUAL` can occur. Plausibility filter (A8) on every type, as in the order of operations.

| id | Artifact | Wrong step | Source |
|---|---|---|---|
| `SUMA_NUM_DEN` | E1 | `1/4 + 5/6 → 6/10` (only additions, different denominators) | Siegler, Thompson & Schneider (2011); Llinares & Sánchez (1988), error 6 |
| `SUMA_DENOMINADORS` | E2 | `3/10 + 5/10 → 8/20` (only additions, equal denominators) | Siegler et al. (2011); Jordan (Open University) |
| `NUMERADORS_IGUALS` | E3 | `1/4 + 5/6 → 1/12 + 5/12` | LUMAT (Finland); Llinares & Sánchez, error 7 |
| `PRODUCTE_EN_CREU` | E7 | `2/3 · 9/4 → {2 · 4\|3 · 9}` | LUMAT |
| `PRODUCTE_DENOMINADOR_IGUAL` | E8 | `3/5 · 2/5 → {3 · 2\|5}` | Siegler et al. (2011) |
| `DIVISIO_SENSE_INVERSA` | E9, R2 | `3/4 : 2/5 → 3/4 · 2/5` | Siegler et al. (2011); NZCER |
| `INVERTEIX_PRIMERA` | E10, R3 | `3/4 : 2/5 → 4/3 · 2/5` (not when the quotient is 1) | NZCER; Cognitive Science Society (adults) |
| `DIVISIO_DENOMINADOR_IGUAL` | E11, R4 | `6/7 : 3/7 → 2/7` (numerators divisible) | Siegler et al. (2011) |
| `ENTER_DALT_I_BAIX` | E12 | `3 · 2/5 → {3 · 2\|3 · 5}` (form 2 only) | Llinares & Sánchez, error 9; NCETM |
| `ENTER_AL_NUMERADOR` | E13 | `2 + 1/3 → 3/3` (form 2 only) | NCTM 2012; Llinares & Sánchez, error 9 |
| `ESQUERRA_DRETA` | E15 | `1/2 + 2/3 · 3/4 → 7/6 · 3/4` (never a negative partial result) | Tabak (2019) |
| `RESTA_NEGATIVA` | E17 | `4/9 − 7/9 → 3/9`. Only with `negatius=1` (N4, 30/11/2026; before that «deactivated», A2). | Brown & Burton (1978) |
| `SIGNE_PRODUCTE` | N4-2 | `(−{2\|3}) · (−{3\|4}) → −{2 · 3\|3 · 4}`; `{1\|2} · (−{3\|4}) → {1 · 3\|2 · 4}`. Only with `negatius=1`. | Vlassis (2004); like `SIGNE_PRODUCTE` of the order of operations |
| `MENYS_PER_MENYS` | N4-3 | `{1\|2} − (−{1\|3}) → {1\|2} − {1\|3}`. Only with `negatius=1`. | Vlassis (2004) |

Rejected by David (not in the code): E4 numerator times the other denominator, E5 simplifying by subtracting, E6
simplifying only the numerator (his remark: pupils write `15/30 = 7,5/15`, which N1 cannot call an error), E14 a whole
written `n/n`, E16 the minus sign before a bracket. `TIPUS_PER_FORMA`: the nine types without whole numbers at both
forms, plus `ENTER_DALT_I_BAIX` and `ENTER_AL_NUMERADOR` at form 2; `candidates()` never injects a type outside the
form (a whole can appear in a level-1 result, but level 1 stays free of whole-number errors). P1 (first error not
always on the same line): many types can only happen at the statement's first operation, so `generaExemple` looks for
another statement 95 % of the times the first error falls on line 1 (`EVITA_LINIA`; not for `DIVISIO_DENOMINADOR_IGUAL`,
`ESQUERRA_DRETA` and `ENTER_DALT_I_BAIX`, which only fit there); ceilings: README «Audit 3», U2. Compensating pairs are almost always `DIVISIO_SENSE_INVERSA` + `PRODUCTE_EN_CREU` (not inverting, then
multiplying crosswise, gives the right value): when the session's deck card has no pair after 600 statements, the
example gets two errors that do not compensate (P2).

«Per què?» sentences (`PERQUE`): exactly the ones David ticked or rewrote, each marked in the code with its artifact id
(E1-3, R2-5…); his rewrites are verbatim except: «perquè» in E2-4 and «Està malament: havia» in E11-7 (typos he asked
to fix), E7-6 written in the project notation (`{2 · 9|3}` instead of LaTeX) with a final full stop, and E3 in the
singular when only one fraction changes denominator. Conditions keep distractors true to the numbers (E3-7 only with two
fractions whose lcm is not the product; E7-6 not when the second denominator is 1; R2-5 only if the divisor is smaller;
E11-7 only if the true result is larger than the first fraction). E15 has exactly 2 distractors (both always shown).
**Negative numbers (N1–N4, David, 30/11/2026; URL `negatius=1`, index row «Nombres negatius» for fractions only, P7;
review artifact «Negatius en fraccions», https://claude.ai/artifact/5HwwfCSTM6BLH48KSnLchZ, P1–P7, 30/11/2026):** `enunciat` makes one statement fraction negative 80 % of the time, in front (`−{2|3} · {3|4}`) or after an operator in
brackets (`{1|2} − (−{1|3})`); denominators are always positive and the sign is always in front (N3: never `{−2|3}`).
Products carry the sign in front with unsigned factors (`M(n, d, s)`: `−{2 · 3|3 · 4}`); after a + or a −, the sign of a
product is merged into the operation (`{1|5} + {1|2} · (−{3|4}) → {1|5} − {1 · 3|2 · 4}`); the inverse of a negative fraction
is negative. New step `sig` (after `calc` and `simp`, before `md`): a negative after a + or a − loses its brackets in a
line of its own (`− (−{1|3}) → + {1|3}`; correct-line text «Aquesta línia és correcta: $− (−{1|3})$ és $+ {1|3}$.»). The eleven
earlier rules only fire on positive operands (`positiu`, `totsPositius`): their sentences talk about positive numbers. The
three negative-only types (`DESACTIVADES` = `RESTA_NEGATIVA`, `SIGNE_PRODUCTE`, `MENYS_PER_MENYS`) join the session deck
(`tipusPer(forma, { negatius })`, used by `exempleGenerat` in `js/motor/activitat.js`) only with `negatius=1`; no bank
examples then (they are all positive). The «Per què?» sentences of `SIGNE_PRODUCTE` and `MENYS_PER_MENYS` and the `sig` text are
Claude's, approved by David (P1, P2, P4), without the «menys per menys és més» / «més per menys és menys» tag (P1:
«de TOTES les frases»); E17's explanation is his (P3: «$35 − 54 = −19$. Té sentit que sigui un nombre negatiu, perquè el
nombre que es resta és més gran.»). Sign brackets are allowed at level 1 (P5). Without `negatius=1` every example is identical to before (300-example fingerprint).

**Decimal line (D1, David, 30/11/2026):** at levels 3 and 5 (errors not announced), generated examples (never bank ones)
get, whenever possible, one correct line where the pupil halves a fraction with an odd numerator before simplifying:
`{21|18} → {10,5|9} → {7|6}` (`ambDecimal` in `generador.js`, called by `pagina.js`; only on a single-fraction
simplification line, numerator > 5 and odd, denominator ≥ 10 and even). Both lines are correct under N1; texts
«Aquesta línia és correcta: ${10,5|9}$ val el mateix que ${21|18}$.» and «… ha simplificat la fracció dividint entre
$1,5$.». About 1 exercise in 15 at those levels. No comma key is needed (D2): a decimal line is never wrong.

The **true** sentences of E1, E2, E3, E7, E8, E11, E12 and E15 were replaced on 30/11/2026 (review artifact «Frases
certes més curtes», https://claude.ai/artifact/9ePP2vPbiqVsu1EpVG6A9w, points C1–C8, marked `// C1`… in the code):
David's own rewrites, trimmed or lengthened by Claude and approved by him, so that the true sentence is neither
systematically the longest nor the shortest of the three (audit P3). Measured over 200 examples: longest 14 % (was 88 %),
shortest 29 %. C3 names the fraction and its correct numerator («el numerador de ${8|3}$ ha de ser $24$»; plural with
`llista` when several fractions change); C5 writes the correct denominator `d·d` (both denominators are equal in that rule).
Correct-line texts (L1, R5): common denominator (L1-1), numerators (L1-2), product (L1-3, R5-2), inverse (R5-1),
computed products (L1-5), simplification (L1-6; «les fraccions» for several), bracket (L1-7), whole as `n/1` (L1-8);
anything else «En aquesta línia no hi ha cap errada.». L1-9 is unused: the pupil never reduces a sum before a product.

## Percentages (`js/percentatges/generador.js`)

**Stage 1 of 4 done** (8/12/2026): generator, taxonomy, tests (`tests/percentatges.test.js`), review sample
(`eines/percentatges-mostra.mjs`). Stage 2 (page `percentatges.html`, index option, `NIVELLS.percentatges`,
`TEXTOS.percentatges`, keypad with a comma, browser test), stage 3 (David reviews the «Per què?» sentences, redone from his answers on M01–M05, in the
sentence-by-sentence artifact; M01, M02, M04 and M05 are his literal sentences, M03 was accepted unchanged) and stage 4 (code `LT` in `operacions/js/exercise-codes.js`) are pending. Every
decision is David's, from the review artifact «Percentatges · proposta · Localitza l'errada»
(https://claude.ai/artifact/GWUcNmeFk24Zje8ZPCvWrm, slug `7d96aa19-392d-46a7-84bc-15ef1ea90092`; points F1–F3, N1–N2, L1,
R1–R10, E1–E2; all «Sí» except R7 «No»; dialog of 8/12/2026 for the questions it raised).

**Line 0 is a short statement in text** (one sentence, never two lines: `Un preu de 80 € puja un 15 %. Preu final?`);
the pupil's lines below it are pure arithmetic, never with «€» or «%», decimals with a comma (`0,15`, never `0.15` nor
`15/100`). N1 applies to the step statement → line 1 too: line 0 is worth the correct answer, so a wrong plan on line 1
(`80 · 0,15` for an increase) is an error. Expression `E`: items `{ o, x }`, `x` = `{ k: 'n', v: Q, tag? }`,
`{ k: 'p', e }` (a bracket, only in the percentage change) or `{ k: 't', text, v }` (line 0). The pupil's step is the one
of the order of operations (brackets → first operation of every `·`/`:` chain → first `+`/`−`). A number is printed with
at most 3 decimals; an operation whose result is not such a decimal (`60 : 18`) has no value, so a rule that would produce
it is simply not applicable. `tag` marks the role of a number in the pupil's **plan** (`ctx.pla`, line 1): `pd` the
percentage as a decimal (`0,15`), `pn` the percentage as a number (`15`), `c100` the 100, `ix` an index (`1,15`).

Problem types (`TIPUS_PROBLEMA`; form 1 = level 1, form 2 = levels 2–5, as in the other activities): `part` (p % of q),
`mes` / `menys` (an increase or a decrease), and, only in form 2, `succ` (two successive percentages), `inv` (the initial
value), `quin` (which percentage is a of b) and `var` (percentage change). Methods (F1, «A l'atzar»): the part is computed
as `q · 0,15` or as `15 · q : 100`; an increase as the part added (`q + q · 0,15` / `q + 15 · q : 100`, one chain: `80 +
15 · 80 : 100 → 80 + 1200 : 100 → 80 + 12 → 92`) or with the index (`q · 1,15`); successive percentages and the inverse
always with indices (`150 · 1,2 · 0,9`, `90 : 1,2`); `quin` = `a : b · 100`, `var` = `(b − a) : a · 100`, the `· 100`
being a visible step and the last line a plain number (F3). Numbers (N1): form 1 percentages 5, 10, 15, 20, 25, 30, 40,
50, 75 and bases that are multiples of 20 (so the part is whole); form 2 adds 4, 8, 12, 18, 21, 35, 60, bases that are
multiples of 10 and results with at most 2 decimals; successive percentages ≤ 50, mostly of opposite sign. Six contexts
(N2: price, village inhabitants, concert tickets, school pupils, route km, tank litres; `CONTEXTOS`), each with a
minimum quantity (`mn`: no village of 20 inhabitants) and, for those that count units (`discret`), a whole-number answer.
Limits: 3–5 lines (form 1), 3–7 (form 2), one more with two errors.

| id | Artifact | Wrong step | Where |
|---|---|---|---|
| `PERCENT_COM_NOMBRE` | R1 | `15 % de 240`: `240 : 15`, `240 · 15`, or `15 · 240` (forgets `: 100`) | line 1; part, increase, decrease |
| `COMA_DECIMAL` | R2 | `5 % → 0,5`, `4 % → 0,4`, `15 % → 1,5`; the index only for one-digit percentages (`1,05 → 1,5`, `0,95 → 0,5`). Never for multiples of 10 (`10 % → 1` is no comma mistake) | line 1 |
| `NOMES_LA_PART` | R3 | an increase gives only the part: `80 + 80 · 0,15 → 80 · 0,15`; index `1,15 → 0,15` | line 1; increase |
| `RESTA_EL_NOMBRE` | R4 | `80 − 25 % → 80 − 25` (or `80 + 15`); not with the index | line 1; increase, decrease |
| `PERCENTATGES_SUMATS` | R5 | `150 · 1,2 · 0,9 → 150 · 1,1` | line 1; successive |
| `INVERS_MULTIPLICA` | R6 | `90 : 1,2 → 90 · 0,8` (the opposite index, multiplied) | line 1; inverse |
| `DIVIDEIX_AL_REVES` | R8 | `20 : 50 · 100 → 50 : 20 · 100` | line 1; which percentage |
| `PER_100_MAL` | R9 | `0,4 · 100 → 0,4`, `4` or `400` (forgets the `· 100`, or does it by 10 or 1000; David's comment) | the `x · 100` line; which percentage, change |
| `COMA_PRODUCTE` | R10 | `80 · 0,15 → 1,2` (70 %) or `120` (30 %); not at the `x · 100` step (that one is `PER_100_MAL`: the same wrong line would have two explanations) | any product with a decimal factor |

R7 (dividing by the new quantity in a percentage change) was **rejected by David**: no entry. A percentage-change problem
therefore only gets `PER_100_MAL` and `COMA_PRODUCTE`. The rules are tied to one line (the plan, the `· 100` or the
product), so `EVITA_LINIA` lists them all as `fixos`: about 70 % of the first errors fall on line 1 in form 2 and 88 % in
form 1 (measured over 400 examples; see «Known limits» in `docs/STATE.md`). `COMA_PRODUCTE` fits almost every problem, so only `PROPORCIO_COMA` = 0.35
of the single-error statements allow it (always allowed with two errors, where it is the usual second error); filtered by
`versemblant()` like the order-of-operations rules (not after a correct decimal product). Compensating pairs are rare:
after 100 statements without one, the example has two errors that do not compensate.

The «Per què?» sentences in `PERQUE` imitate David's style (his sentences for M01–M05 are tested verbatim in
`tests/percentatges.test.js`; style rules in `HANDOUT.md`) and are **still under his review** in the sentence-by-sentence
artifact (never shown to pupils yet; the page does not exist). The statements are
generated, not curated: no bank for now.

## How the generator works

1. A statement for the level (integer solution 75–80 % of the time, otherwise an irreducible fraction).
2. The pupil's procedure, one operation per line, only when it changes something: `exp` (remove brackets),
   `red1` (add like terms on each side), `tra` (x terms left, numbers right), `red2` (`ax = b`), `div`
   (`x = b/a` written as a fraction), `simp` (simplify).
3. One step is replaced by a **mal-rule** applied to the previous line; every later line is recomputed
   correctly from the wrong one. A wrong line must have a different solution from the line above.
4. Texts: the explanation of the error (never the correct line: it comes before «Corregeix-la»), 3 «Per què?»
   sentences built from the line's own numbers (one true and `DISTRACTORS_PERQUE` = 2 false ones, picked at random
   from all the distractors that apply; David, 28/11/2026). They come from David's sentence editor
   (`js/equacions/frases.js`, data in `frases-dades.js`): each rule maps to a *situation* (e.g. `DIST_SIGNE` with
   `−(x + b)` → `DSIG1`, otherwise `DSIG2`; `CALCUL` → `CAL1`/`CAL2`/`CAL3` by type; `OPERACIO_INVERSA` → `OI1`
   (resta and inversa), `OI3`, `OI4`) with its marker values; a distractor whose `cond` does not hold (`exp`,
   `red1`, `tra`, `xPositiva`, `xNegativa`, `AdiferentB`, `menysFraccio` = some fraction has a − in front) or whose
   marker has no value in this example (`[altre terme]`, `[altre càlcul]`, `[terme d'abans]`, `[termes sense denominador]`
   when no term lacks a denominator) is skipped; with fewer than 2 left, the situation's
   `reserva` fills in (an example that still has fewer is discarded by `valida()`). Bold is written `**…**` and
   drawn by `txt()` in `llibreta-text.js`. `render()` writes the article before 1 and 11 with an apostrophe («el $1$» →
   «l'$1$», «del $11$» → «de l'$11$», «al» → «a l'»; review artifact «Situacions SAP, IX, DEN», D1, 30/11/2026).
   `[termes sense denominador]` (DEN1, DEN2) is text: «el terme que no té denominador» or «els termes que no tenen
   denominador». The «membre» markers stay in the example and the page resolves them
   (`exempleAmbParaula`, URL `membre`). Every rule has a situation (deactivated ones too, hidden in the editor);
   a rule without one makes `frasesErrada` throw. 3 «Corregeix-la» options (the
   correct line and two wrong ones), and, for each correct line, a short texts David chose (audit 2, P7, review artifact L1–L6, 28/11/2026): equations: transposing and reducing «En aquesta
   línia no hi ha cap errada.» (was «Aquesta línia ja és correcta.» until the N1 text review); distributive «En aquesta línia no hi ha cap errada, perquè ha aplicat la propietat distributiva
   correctament.»; denominators «Aquesta línia és correcta: ha multiplicat [els dos membres] de l'equació per $m$.» (m =
   lcm); sign change «Aquesta línia és correcta: ha canviat el signe de tots els termes.»; dividing, simplifying, x in the
   denominator «Aquesta línia és correcta.» (`perQueBona(op, abans)`, exported; `eines/frases-editor/banc.mjs` rewrites the
   bank's texts with it). Order of operations: brackets «Aquesta línia és correcta: ha fet primer el parèntesi, $3 + 4 =
   7$.»; powers «… ha fet primer la potència, $3^2 = 9$.»; products and quotients «En aquesta línia tots els càlculs són
   correctes.»; sums «En aquesta línia no hi ha cap errada.»; the left-to-right step keeps its P1 text.
5. `valida()` checks every condition (each unmarked line is equivalent to the one above, each marked one is
   not, last line is `x = value`, numbers in range, options well formed, no `undefined`/`NaN`); the generator
   only returns examples that pass.

Template language of the «Per què?» sentences (`render()` in `js/equacions/frases.js`; the editor's
`plantilla.html` renders the same):

- `[marker]`: a value of the example (each situation lists its markers and a sample value); outside `$…$` it is
  set as a formula, unless the value already contains `$` or is text (`[costat]` = «de l'esquerra» / «de la
  dreta»). A sentence whose marker has no value in an example is not used.
- `$…$` a formula, `${a|b}$` a fraction; an ASCII `-` before a digit, `x`, `$`, `[`, `\` or between spaces is
  a minus `−`. A negative value right after `+`, `−`, `·` (or `:` inside a formula) is put in brackets.
- `\bold{…}` bold (output `**…**`, never across a `$`), `\oposite{…}` the opposite with its sign (−1 → +1,
  x → −x), `\signe{…}` the value with its sign (3 → +3), `\nosign{…}` without sign (−23 → 23).
- `[mal]` / `[bo]`: the wrongly written term and what it should have been; `[abans|alumne|bona].[esq|dre].n`:
  term n (from 1) of a side of the line above, the pupil's line or the correct line.
- «Membre» markers `[membre] [membres] [el membre] [al membre] [Al membre] [del membre] [l'altre membre]
  [el seu membre] [al seu membre] [els dos membres]` stay in the example; the page replaces them with the word of
  the URL parameter `membre`, with gender and plural (`posaParaula`).

Deactivated rules: `DESACTIVADES` (in each generator) lists rules, or `RULE:variant`, that the generator never
uses (neither as the error nor as a «Corregeix-la» option) and whose bank examples `encaixaBanc` skips. Filled after
the department survey (`docs/enquesta-banc-errors.md`, 28/11/2026): equations `DIST_SUMA`, `CANVI_SIGNE_PARCIAL`,
`SUMA_ABANS_PRODUCTE:x`; order of operations `PARENTESI_IGNORAT`. Remove an entry to bring the rule back.

Mal-rules (`REGLES`):

| id | Step | Wrong line |
|---|---|---|
| `DISTRIBUTIVA` | exp | `2·(x + 4) → 2x + 4` |
| `DIST_SIGNE` | exp | `−2·(x − 3) → −2x − 6` |
| `SUMA_ABANS_PRODUCTE` | exp | `3 + 2·(x − 4) = 3x − 2 → 5·(x − 4) = 3x − 2` (65 %) or `→ 5x − 4 = 3x − 2` (adds the number before the bracket to its factor; only `a + c·(…)` with a, c > 0 and a single bracket in the line; form E now has a + sign 40 % of the time so it can appear; David, teachers' review page v1, item 13) The `5x − 4` variant is **deactivated** (survey 28/11, `SUMA_ABANS_PRODUCTE:x`). |
| `DIST_SUMA` | exp | `x − 2·(3x + 6) = 3x + 7 → x − 5x − 12 = 3x + 7` (outer factor added to the inner x-coefficient: sign(c)·(\|c\| + m); only for `c·(mx + b)` with m ≥ 2, \|c\| ≥ 2; David's real error) **Deactivated** (survey 28/11, `DESACTIVADES`). |
| `SIGNE_TRANSPOSAR` | tra | `3x − 6 = x + 4 → 3x − x = 4 − 6`; 35 % of the time when ≥ 2 terms move, all keep their sign: `5x + 3 = 2x + 9 → 5x + 2x = 9 + 3` (Erbaş YK26). Errors with two wrong terms store `termes: [i, j]`; the term phase accepts either |
| `SIGNE_COPIAT` | exp, red1, tra (30 %: two terms when possible) | `9x + 7 = 3x − 23 → 9x − 3x = 23 − 7` (a term that is only copied in this step loses or gains a visible minus; never the leading positive term, whose sign is not written) |
| `TERMES_NO_SEMBLANTS` | tra, red1 | tra: `2x + 6 = x + 10 → 8x = x + 10`; red1: `2x + 3 + 4x = 18 → 9x = 18` (side with ≥ 2 x-terms and ≥ 1 number, all numbers \|n\| ≤ 15) |
| `COEFICIENT_U` | red1, red2 | `3x + x + 6x = 4 − 2x → 9x = 4 − 2x`; `5x − x = 9 − 1 → 5x = 8` (a lone ±x is not counted; David's real error) |
| `CALCUL` | red1, red2 | `8x + 4x = −3 + 15 → 12x = −12` (sign of the result) or `→ 12x = −18` (adds the absolute values of opposite-sign terms); `−3 − 15 → +18` or `→ −12`. Only two-term sums with at least one negative term (David, bank batch 1, B07) |
| `OPERACIO_INVERSA` | div | `3x = 12 → x = 9` (B − A), `x = −9` (A − B, likelier when \|A\| > \|B\|), `x = 36` (A·B), `x = 15` (A + B) (Erbaş et al. 2009, YK06/YK03/YK05) |
| `COEFICIENT_OBLIDAT` | div | `3x = 12 → x = 12` (Erbaş et al. 2009, YK01) |
| `DIVISIO_SIGNE` | div | `−3x = 9 → x = 9/3` |
| `QUOCIENT_INVERTIT` | div | `2x = 16 → x = 2/16`; the «twin» case `12x = 3 → x = 12/3` (pupil thinks 3 : 12 is impossible) gets its own explanation when \|A\| > \|B\| (David, review page v1, item 12) |
| `INVERS_X` | inv | `30/x = 5 → x = 30·5` (correct: `5x = 30`). New term kind `I(a)` = a/x (only with numbers around it; `solucio` handles it), product term `M(a, b)` = a·b (simplified by `simp`), new op `inv` (a/x = B → Bx = a); level-1 form I `a/x + c = d` (David, 26/11/2026) |
| `CANVI_SIGNE_PARCIAL` | neg | `−4x + 5 − 3x = 6 − x → 4x − 5 + 3x = 6 + x` or `→ 4x + 5 + 3x = −6 + x`: one term keeps its sign. New op `neg` (all signs changed) only when the left side starts with x-terms that are all negative and the right side has an x-term; level-2 form K `−ax + b − cx = d − ex` (David) **Deactivated** (survey 28/11, `DESACTIVADES`). |
| `DENOMINADORS` | den | `(3x + 5)/2 − (x − 4)/3 = 5x → 9x + 15 − 2x − 8 = 30x` (variant `signe`: the − before a fraction does not change the numerator's second term) or `→ 9x + 15 − 2x + 8 = 5x` (variant `sense`: terms without a denominator not multiplied). New term kind `D(s, m, b, den)` = s·(mx + b)/den, new op `den` (multiply by the lcm, expanded directly); level-2 form L (David) |

Lines containing the new kinds (`i`, `d`, `m`) only accept the three new rules (`NOVES` in `candidates`). With a fixed statement (`e0`) neither line-count limits nor number margins apply. `OPS` is now `den, exp, neg, red1, tra, red2, inv, div, simp`.
