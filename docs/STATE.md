# Localitza l'errada — current state (2026-12-07)

What the project is **today**, for an AI or a developer. Update it in the same commit as any change, by editing the
paragraph that changed (do not append a dated log: the log of 25–28/11 is `docs/HISTORY.md`, historical only).
Authority: the code, then this file and `README.md` (how it works, file table, rule tables), then `docs/SPEC.md`
(the original specification and the IDs of David's decisions). `HANDOUT.md` says how to work with David.

## Stages (SPEC §9)

| Stage | Status |
|---|---|
| 1 Skeleton, taxonomy, equation generator, notebook page, «Per què?», «Corregeix-la», points | done |
| 2 Five levels, two errors, compensating pairs, `noerrors`, typed correction (`escriu=1`), curated bank, term phase | done |
| 3 Verification code `LE` + analyser in `operacions` | done 28/11/2026 (audit 2, W1: `LE` and `LP`; the operacions ZIP adds them to its table) |
| 4 Projector mode | done 9/12/2026 (`projector=1`, README «URL parameters»; audit 3, stage 5) |
| 5 Lasso (R3) | done |
| 6 «Caça l'errada del solucionari» in `step-quiz/sol` | dropped (David, 9/12/2026): do not propose it again |
| 7 Other topics: order of operations | done (`prioritat.html`); fractions: stages 1–3 done 29/11/2026 (`fraccions.html`; `LF` ZIP for operacions delivered) |

## The three activities

- **Equations** (`equacions.html`), **order of operations** (`prioritat.html`) and **operations with fractions**
  (`fraccions.html`) share `js/motor/*`: state machine, notebook, lasso, session, URL parameters, levels
  (`js/motor/nivells.js`), randomness (`js/motor/atzar.js`), bank (`js/motor/banc.js`) and the «Per què?» options
  (`js/motor/exemple.js`). Each activity has its generator, its taxonomy (`data/errors.json`,
  `data/errors-prioritat.json`, `data/errors-fraccions.json`) and its page script.
- **Levels** (all three): 1 one error, announced, form 1 (equations: no brackets, forms A, B, G, I, 4–6 lines;
  order of operations: no brackets, powers or negatives); 2 one error, announced, form 2 (equations forms C, D, E,
  F, H, K, L, 6–8 lines); 3 one error, not announced; 4 two errors, announced, ≈30 % compensating; 5 one or two,
  not announced. `noerrors=1`: ≈1 example in 5 without errors and the count is never announced. The page header of
  levels 3 and 5 never says how many errors there are either: «Nivell 3 · no et diem quantes errades hi ha» (audit 3,
  B1, 7/12/2026; before, it said «una errada, sense dir-ho»).
- **Banks:** fractions `data/banc-fraccions.json` (30 examples, sample M01–M30); equations: curated bank `data/banc.json` (39 examples reviewed by David; ≈1 in 3 examples when one fits
  the level; the 3 `DIST_SUMA` examples lot3-D06–D08 never show because the rule is deactivated) and the URL
  parameter `membre` (word for the sides of the equation in «Per què?»).

## Error rules

Active rules are in the README tables (no weights since audit 2, P2: README «Audit 2»). **Deactivated** after the department survey (`DESACTIVADES` in
each generator; `docs/enquesta-banc-errors.md`): equations `DIST_SUMA`, `CANVI_SIGNE_PARCIAL` and the `5x − 4`
variant of `SUMA_ABANS_PRODUCTE`; order of operations `PARENTESI_IGNORAT`. Their code, taxonomy entries and editor
situations (hidden) are kept; removing an entry from the list brings the rule back. Statement form K was made for
`CANVI_SIGNE_PARCIAL` and still appears as an ordinary level-2 statement.

Plausibility filters (David, «Versemblança de les errades»): an error is not injected at a line if an earlier
correct step already showed the student can do exactly that — equations `versemblant()` for TERMES_NO_SEMBLANTS
(`jaDistingeix`), COEFICIENT_U and CALCUL (same two-term calculation); order of operations `versemblant()` for
`FILTRADES`. Other rules are unfiltered on purpose.

## Interaction (as built)

- Find the first line that cannot be deduced from the one above (N1). Lines are numbered from 0; line 0 is the
  statement and cannot be chosen. Errors are located top-down: an error line checked while an earlier one is
  pending gets an info message and costs nothing.
- Attempts ladder (`maxintents`, default 3): a correct line marked as wrong is explained («Aquesta línia és
  correcta, perquè …») and costs 2 points; the second miss adds the direction; at the limit the error is shown and
  the example is worth 0.
- Term phase at every level: after the line, the wrong term; a correct term chosen costs an attempt. A lasso that
  encloses the wrong term skips the phase.
- «Per què és una errada?»: the true sentence and **2** distractors chosen at random (`DISTRACTORS_PERQUE`); a
  wrong answer there or in «Corregeix-la» costs 1 point (audit C5-A, 28/11/2026; it used to cost nothing, E5). «Corregeix-la»: 3 lines, or (`escriu=1`) type the circled term.
- Compensating pairs: a `.pista` reminds the student to compare with the previous line as written.
- Header, progress and session (audit stage 3; README «Header and layout», `sessio.js` row): one-line sticky header
  with progress dots, no way back to the teachers' index, the session continues after a reload (12 h), Patrick Hand;
  final screen «Resum» + «📋 Informe» + «🔄 Tornar a jugar» (with confirmation), like `operacions`.
- Feedback (audit stage 2, redone in stage N1; README «Feedback»): «Trobades» only when useful and the attempts in
  words, plain text; the phase question only in the panel; no success message during the phases; the answered
  «Per què?» folded into one line; no points in the messages of the moment (end block only); labels, lasso demo once per
  browser, «Exercici n de N», neutral band «Exercici finalitzat».
- Touch and stability (UI/UX audit of 28/11/2026, stage 1; README «Nothing moves by itself»): search-phase messages
  in the left column (≥ 760 px) or a fixed bottom bar; tap the selected line again = «Comprova»; lines above a
  found error are ✓ and not selectable; 300 ms click lock after each repaint; hover only with a mouse; dot strip to
  scroll with the finger when the lasso is on; selected line in blue; level 2 of equations is labelled «equacions més
  llargues» (form K has no brackets).
- All fixed interface texts were rewritten by David on 27/11 (they live in `js/motor/*.js`, `js/index.js` and the
  generators). Never change their wording without asking him.

## «Per què?» sentences

- **Equations:** David's sentence editor is the only source. Artifact «Frases de «Per què és una errada?» ·
  Equacions (editor nou)», https://claude.ai/artifact/9bXYd1w2wk9GsL1mGZj8ys (slug
  `459b38ba-e06d-4ebd-a5c6-0564025c1fce`, this account), db collections `frases`, `situacions`, `general`, `rep`.
  Catalogue `eines/frases-editor/dades.json` (v2, 26 situations: 21 from the first editor + SAP, IX, DEN1, DEN2 and
  the hidden CSP; DSUMA is hidden too). `exporta.mjs` → `js/equacions/frases-dades.js`; `js/equacions/frases.js`
  renders them (template language in the README); `banc.mjs` rewrites the bank's sentences. The generator has no
  sentences of its own any more: a rule without a situation is an error (`frasesErrada`).
- **David's rules for his sentences:** never add or move `\bold` (Q2, 28/11); keep the distractors false for every
  example of the situation; F53–F58 were dictated by him.
- Distractors whose marker has no value in an example (`[altre terme]`, `[altre càlcul]`, `[terme d'abans]`) are
  skipped; `cond` restricts a distractor to a step (`exp`, `red1`, `tra`), to the sign of a lone x, or to |A| ≠ |B|;
  `reserva` sentences fill in when fewer than 2 remain (ST1 F18 + F20, CAL1 F51, DSIG1 F08).
- Bank: 38 of its 42 «Per què?» come from the editor; 4 `CALCUL` errors with a plain wrong value (lot1-B08 line 2,
  B18 line 4, B19 lines 2 and 4) match no situation and keep their older sentences (the true one and 2 distractors).
- **Order of operations:** sentences in `PERQUE` of `js/prioritat/generador.js` (not in an editor yet).

## Teachers' review page and survey

`banc-errors.html` v3 (28 examples, generated by `node eines/banc-errors.mjs`) was the department survey. It is
closed: 8 answers, tally and decision in `docs/enquesta-banc-errors.md`. The page also reads the answers back
(`banc-errors.html#resultats`: paste the codes or load the .docx). Keep v3 unchanged as the survey record.

## Review artifacts (claude.ai)

On the **current** account (readable with the artifact tools): the new sentence editor (above), «Revisió de les
frases» (`33855f4c-353c-496d-b944-0b66a4bc00aa`, closed) and «Revisió del projecte errades»
(`ab178c59-2e05-41d6-93da-99ea9d99eab5`, closed). On **another** account (not readable from here; history only):
the first sentence editor (`1f8b92d4-…`), «Textos de Localitza l'errada», «Localitza l'errada» (SPEC decisions),
the bank batches 1–3, «Errades documentades a la recerca» and «Versemblança de les errades».

## Open work

0. **Audit 3 («Auditoria integral», 7/12/2026)**: review artifact https://claude.ai/artifact/4UBv9kpm7wbh9DwgDkxwsc
   (slug `1c1739a9-3152-4499-85be-95df7914db97`; db `respostes/<id>` = David `{decisio, comentari}`, `rep/<id>` = Claude,
   `general/general`). 17 «Sí», P5 (a new activity) «Més endavant». Done in stage 1 (README «Audit 3»): B1, B2, B3, B4,
   B5, C2, C4, U1, P1. Stage 2 done: C1 (`js/motor/generacio.js`, fingerprint test `tests/empremta.test.js`), C3
   (`llibreta.js` split in four); 2b: U2 (`EVITA_LINIA`, ceiling 35 % with exceptions at levels 4 and 5 and order of
   operations level 1: README «Audit 3»); 3a: P2 «Veure la resolució correcta» in the report (`ex.resolucio`); 3c: the
   end of an example (separate review artifact https://claude.ai/artifact/S4f2VpGbyEyAoSzQmYF3m1, slug
   `caf721cd-c3c5-436e-bc56-79274d745e20`; 13 points approved, N1 «En parlem», N2 «No»; README «End of an example»).
   Its new texts (`TEXTOS_FINAL`, `TEXTOS_ETAPA2.solucio`) are under review: artifact «Textos del final de l'exercici»
   https://claude.ai/artifact/HN41QjhCm8bjYvHGAxMEKM (slug `8482b0de-6bc0-41c2-ab5e-349222e533ec`; db `frases/<id>` =
   `{original, nou, canviada}`, `grups/<g>` = `{comentari}`, `rep/<id>` = Claude); David edited none: all approved.
   N1 done (information during the exercise): review artifact https://claude.ai/artifact/P72KRyzWqDeVQunJQ6twHa
   (slug `b3005343-4484-481c-af2d-9183d19336c1`; P1–P4, M1 «C», M2, C1, V1 approved; README «Audit 3», «Feedback»).
   Its texts were reviewed by David (artifact «Textos de durant l'exercici»,
   https://claude.ai/artifact/5QUxgZDGhiC8dnDsBeNBXy, slug `23abe46f-f4c8-4f1c-8dc2-956933279ac4`; same db layout):
   no points in the messages of the moment, new wording applied (README «Audit 3»). «Corregeix-la» as a moment of
   concentration (line above half faded, `.fila.mig` 0.7, readable; question in the left column, 15 % veil except the line and the options; README
   «Feedback») done. Pupil names done: David chose 32 fictitious pupils (`NOMS` in `js/motor/exemple.js`, random per
   example; new fixed names dealt into both banks; README «Audit 3») in the artifact «Noms de l'alumnat» https://claude.ai/artifact/5g3gEe7oYtvtZYxz4nR9wG
   (slug `25d8360a-cc1a-4ceb-90b2-fe96d414de9b`; db `tria/<id>` = `{forma, triat, genere, grup, propi?}` (only names
   he touched; the 20 current names start selected), `opcions/general` = `{banc: 'reparteix'|'fixos', comentari}`,
   `rep/general` = Claude). Then
   stages, each tested by David before the following one: (3b) P3 review artifact for long true sentences, done:
   artifact «Frases certes massa llargues» https://claude.ai/artifact/91t6WKk39rp98gXdyAMcF8 (slug
   `40e898ff-4a2a-42e7-be9a-97dec9b2ebcf`; db `frases/<id>` = `{original, nou, canviada}` (editor templates, apply in
   `eines/frases-editor/dades.json` + `exporta.mjs`), `grups/<g>` = `{comentari}`, `rep/<id>` = Claude). Groups: the
   situations where the true sentence is almost always the longest (OI1/OI3/OI4, ST1, ST2, CAL1, CAL2, SC1, SAP) or
   always the shortest (CO; CU 47 %), measured over 3000 generated examples, levels 1–5. David rewrote 9 sentences
   (C01, F16, F22, F26, F44, F53, F55, F71, Nmwyscz912w1; applied in `dades.json`, exported, bank refreshed, editor
   `index.html` rebuilt). Result, levels 1–5: true sentence longest 52 % → 29 %; the test's measure (levels 1–2) 57 % →
   47 % (warning, ceiling 45 %). Still high: OI1 72 %, ST1 64 %, SC1 63 %, SAP 63 %, SC2 100 % (its distractor F22
   became shorter), CAL2 now the shortest in 58 %. Round 2 done: artifact «Frases certes massa llargues · 2a ronda» https://claude.ai/artifact/B7WnxWsk1aNdAbsmWbqiyh (slug `51e4359c-5abf-4a6f-8190-b6140c25d25c`; same db layout; groups OI1, ST1, SC1, SC2, SAP, CAL2 with a live estimate over real shown triples). David rewrote 14 sentences (README «Audit 3»). Levels 1–5: 29 % → 18 %; the test (levels 1–2) 47 % → 33 %, no warning. Side effects left as they are (a possible later round): ST2 true sentence F22 (now longer) the longest in 100 % (138 of 4200 errors), CAL1 true sentence F44 (now shorter) the shortest in 84 %, ST1 64 %, SAP 63 % (19 errors); (4) P7 rule A9 «divide only one term»: rule `DIVIDEIX_UN_TERME` implemented (op `tra`, on a line `ax + b = c`, |a| ≥ 2; `x = c/a − b` or `x + b = c/a`, half each; the division need not be exact). Such a line only exists in form 1 (levels without parentheses), so it is in `TIPUS_PER_FORMA[1]` only; the session deck has no weights (each type once per round), so «weight 3» was not applicable. Editor situation `DUT`, sentences A9b/A9d1–3 drafted by Claude. Done, with round 3 of 3b: artifact «Frases certes massa llargues · 3a ronda» https://claude.ai/artifact/HubDhF28FoH1Ao93eTmqsT (slug `88e9fb93-99c9-4cbe-83cd-c4ad574b0d4e`; same db layout as rounds 1–2). David rewrote A9b, A9d3, F22, F44. True sentence the longest / shortest: ST2 100 % → 42 %, CAL1 shortest 85 % → longest 14 %, DUT shortest 29 %; (5) P4 projector page: done (README «URL parameters», `projector`; David's choices, dialog 9/12/2026: URL parameter plus an index button, large type, no points or code, unlimited attempts, «Mostra la resposta», «Un altre»). P6 error types in the teacher code (needs `step-quiz/operacions`): **deferred** by David to some future time; do not start it unasked.
1. David tests the published site with pupils; expect feedback rounds.
2. UI/UX audit (artifact «Auditoria UI/UX · Localitza l'errada», slug `1aa80142-a720-405f-8115-e8a5ce6e7593`, db
   collections `rep` = David's answers, `respostes` = mine). Stage 1 (touch and stability) and stage 2 (feedback
   and texts, README «Feedback»; texts approved in category X, X2 with David's wording; then simplified after his
   «too full» warning: one «Trobades» chip, two options in answered questions, plain-text steps, lighter dots) done.
   Stage 3 done: D1 compact sticky header, D2 progress dots replacing the text, D3 centred order-of-operations lines,
   E1 no «← Activitats» nor «Tria una altra activitat», E2 session saved in `localStorage` for 12 h (David asked to
   save as much as possible: it also survives closing the tab), F1 Patrick Hand. E3 done too: final screen and «Informe»
   like `operacions` (README, `sessio.js` row). The audit is complete.
3. ~~Sentence editor: SAP, IX, DEN1, DEN2~~ — done 30/11/2026 (review artifact «Situacions SAP, IX, DEN»,
   https://claude.ai/artifact/4azZaZBcRHcx6Mw859gKmP, points S1, S2, I1, I2, D1, D2, E1, E2, all «Sí»): F71, F74, F76, F79,
   F85 rewritten (Claude's sentences, approved), F85 with cond `menysFraccio`, F81 with the marker
   `[termes sense denominador]` (singular/plural), apostrophe before 1 and 11 in `render()`. The editor artifact
   (`9bXYd1w2…`) cannot be read from Claude Code sessions: `dades.json` and `index.html` are updated in the repo, the
   published editor still shows the old texts until it is republished from claude.ai.
4. Survey ideas not done: a distributive case with a term before the bracket (`2x + 6(x − 3)`); check item 22's
   comment (adding all positives, then all negatives).
5. Open questions for David (dialog): raise the frequency of the newer rules (each ≈1 % of generated errors)?
   Allow single-power statements for `POTENCIA_PER_EXPONENT`? Order-of-operations sentences in an editor?
6. Research proposals left for later (David): A8 factor subtracted, C2 more arithmetic errors at levels 4–5 (A9 is
   done: rule `DIVIDEIX_UN_TERME`, audit 3 stage 4).
7. Stage 4 (projector) done 9/12/2026; stage 6 dropped. After that (David, 9/12/2026): the session is saved only once
   the pupil has taken a step, a discreet «🔄» in the header gives another example, and an answered-right «Per què?» folds
   to the true sentence alone (no «Bé Per què?»); README `sessio.js` row and «Feedback».
   The footer of the index (author, school, CC BY-NC-SA / MIT) is also on the three activity pages, static (`.peu-flux`).
   Teacher language for equations (replacing the «Paraula» row): review artifact «Les frases de les equacions: com parla
   el professor» https://claude.ai/artifact/Y7EGE3ieYoqqd3gwfZ7PaT (slug `fbe9ef33-dcf3-4167-9dc4-5ebeb876525c`; db
   `respostes/<id>` = `{decisio, comentari}`, `general/general`, `rep/<id>` = Claude). David's decisions (10/12/2026):
   V1 yes, the chosen side word everywhere; V2 no «equacions equivalents»; V3 two forms, «aïllar la incògnita x»
   (default) / «trobar el valor de la incògnita x»; V4 option for «coeficient» / «terme independent», default as today
   (the concrete number); M1 option «Mètode», transposició (default) / balança; M2 one option for every step (always one
   method, explanations too); M3 Claude drafts the balance sentences, David edits them sentence by sentence; M4 no neutral
   method; C1 a «Frases» row that opens a pop-up window (not a dropdown); C2 live example sentences in it, «clean, easy,
   intuitive, nice»; C3 saved with the per-activity preferences and passed in the link; C4 equations first.
   Stages: (1) V1 **done** (`canviaMembre()` in `js/equacions/frases.js` rewrites «membre» in `expl` and the correct-line
   texts); (2) **done 10/12/2026** (URL parameters `metode`, `aillar`, `noms`; README «Variants»): sentence-by-sentence artifact «Frases noves: balança, «trobar el valor» i coeficient»
   https://claude.ai/artifact/JjorSjekqnNFUYipBPVo4v (slug `8fa5782c-3f72-42f2-8531-9e7a03c5b29b`; db `frases/<id>` =
   `{original, nou, canviada}` where original is Claude's draft, `grups/<g>`, `rep/<id>`; groups B balance «Per què?», E
   balance explanations, T transposition explanations for OI/CO, which today say «dividir els dos membres», V «trobar el valor»,
   N coefficient names; new markers `[als dos membres]`, `[dels termes]`). David edited 26 of 29 drafts; Claude applied
   them as written except two approved fixes (B-F24 «dividir [els dos membres]», «l'oposat [dels termes]»), composed
   F53 «noms+balanca» from his two texts, and gave the balance version of the OI explanation his «En canvi, …». The
   transposition explanations of OPERACIO_INVERSA and COEFICIENT_OBLIDAT changed by default (T group, M2). Round 2 (group comments):
   balance versions of the ST1 reserve sentences F18 and F20, and the default QUOCIENT_INVERTIT explanations now match
   the «trobar» ones («i en canvi ha dividit a l'inrevés»; the twin case only gives the division, without «Que el
   numerador sigui més petit…»). (3) **done 10/12/2026**: the index row «Frases»
   (summary «membre · transposició · aïllar») opens a `<dialog>` inside the form with the four selects and three live
   example sentences; the choices are saved with the per-activity preferences and go into the link. Next (C4): the same
   for prioritat and fraccions, if David wants it. Still open: the fraction reviews (section «Fractions») and,
   deferred by David, P6 error types in the teacher code (needs `step-quiz/operacions`).
8. Audit 2 (artifact «Auditoria · Localitza l'errada», slug `01cf84b6-1c0f-4a64-bb8a-f2eeb8e7bd24`, db `respostes` =
   David, `rep` = Claude; README «Audit 2»). Stage 1 done (E1, E2, E3, P6, P9, P10, P11, C5). P8 and W3: no
   (David). Next, each delivered and tested before the following one:
   - Stage 2 done (README «Audit 2»): C1, C2 + P12 («sense dir-ho», David 28/11/2026), C3, C4, C7, C6. The CI
     workflow change is in `docs/workflows/tests.yml`; David pastes it into `.github/workflows/tests.yml` on GitHub.
   - Stage 3a done (README «Audit 2»): P1, P2, P5 and `tests/estadistica.test.js`.
   - Stage 3b done (README «Audit 2»). David chose a review artifact, not the editor: artifact «Textos de l'etapa 3b · Localitza l'errada»,
     slug `a8de492e-a896-4038-981e-3c6ba98a562a`. Since version 5 (David asked for it) one checkbox per sentence: db
     `frases/<point>-<n>` = `{tick, text}` (text = his rewrite, use it verbatim), `noves/<point>` = `{text}` (his own sentences,
     one per line), `general/general`, `rep/<point>` = Claude. Points B4–B8 = P3, D1–D3 = P4, L1–L6 = P7; B1–B3 already in
     the code (old answers in `respostes`). Unticked sentences are not used. Source: `/home/claude/revisio3c/index.html`
     (not in the repo; the page is self-contained). On «Revisa artifact», apply only what he
     approved, with his exact wording from the comments. Original plan: P3 (order-of-operations sentences in the editor, distractors with the line's numbers; editor warning when
     the true sentence is much longer), P4 (mark OI, QI, DS in the editor for David to rewrite without the value), P7
     (correct-line texts that say the operation, for David to review). All texts are David's: propose, never apply.
   - Stage 4 done (README «Audit 2»): W1 (code `LE` / `LP`; operacions gets them in its own ZIP) and W2. Audit 2 is
     complete (P8 and W3 not done, by David's decision).
9. Fractions «for later» (review artifact «Fraccions: més endavant», https://claude.ai/artifact/LLazw44X11Ybmj6LSNg2xo,
   30/11/2026, all 9 points «Sí»), in three stages: **(1) bank — done** (`data/banc-fraccions.json` = approved sample
   M01–M30, shared `js/motor/banc.js`; B3: order-of-operations bank later); **(2) decimals — done** (D1 (a): now and then a correct
   line like `{15|30} = {7,5|15}`, levels 3 and 5 only, at most one per example, correct-line text «Aquesta línia és
   correcta: ${7,5|15}$ val el mateix que ${15|30}$.»; no comma key needed (D2); README «Operations with fractions»); (3) negatives — **done** (README «Operations with fractions»; review artifact «Negatius en fraccions» P1–P7 approved
   30/11/2026, index row «Nombres negatius»): N1–N4: index option
   «Nombres negatius» (`negatius=1`, off by default, all levels), negative fractions in statements and results, sign
   always in front (`−{2|3}`, in brackets after an operator), denominators positive; new types E17 `RESTA_NEGATIVA`
   (enable), sign rule in products/quotients, «menys per menys» `a − (−b) → a − b`; their «Per què?» sentences and a
   sample go to David in a review artifact before pupils see them.

## Fractions (chapter 3)

Design approved by David in the review artifact «Fraccions · proposta · Localitza l'errada» (slug
`9643cb56-7bdc-4867-a9f1-79201ba2a0a8`, this account; db `respostes`, `frases`, `noves`, `general`, `rep` = Claude;
rounds 1 and 2 closed 29/11/2026). README «Operations with fractions» and SPEC §5.5 hold every decision. Stage 1 is
in the repository: `js/fraccions/generador.js`, `data/errors-fraccions.json`, `tests/fraccions.test.js`,
`eines/fraccions-mostra.mjs`. The 30-example sample is the review artifact «Fraccions · mostra d'exemples ·
Localitza l'errada» (slug `e372af5f-66a5-4a6e-b991-5e374f961d1b`; db `respostes/<M01–M30>` = `{decisio, comentari}`,
`general/general`, `rep` = Claude; regenerate with `node eines/fraccions-mostra.mjs out.html` and republish). Stage 2 (the
page `fraccions.html`, index, levels, code `LF`, keypad, browser test) is done too (29/11/2026, at David's request
before the sample review). Sample reviewed 30/11/2026 (republished with the current generator: https://claude.ai/artifact/UXpXhkwBhYmWYaP2ce4pJQ;
the 29/11 artifacts cannot be read from Claude Code sessions): 29 of 30 «Sí»; M11 asked for brackets as tall as the
fractions (done: `span.pg` in `fm()`, CSS only for the fractions notebook lines). Done
30/11/2026: shorter true «Per què?» sentences C1–C8 (artifact «Frases certes més curtes»,
https://claude.ai/artifact/9ePP2vPbiqVsu1EpVG6A9w): the true sentence is now the longest in 14 % of fraction examples
(was 88 %; audit P3 asks < 45 %) and the shortest in 29 %. The level-2 label became «Una errada. Operació
amb parèntesis o nombres enters» (David, 29/11/2026). Stage 3: `'errades-fraccions': 'LF'` in
`operacions/js/exercise-codes.js` and its README, delivered as a separate ZIP on 29/11/2026 (check it is in
`step-quiz/operacions` before relying on the analyser reading `LF`).

## Known limits

- Generated examples can have large numbers (`5·(x − 5) = −x − 55`); the bank and ranges limit it.
- Situations with |A| = |B| (OI, CO, DS) can run out of distractors; `valida()` rejects such examples and the
  generator picks another error.
- A ZIP upload cannot delete files: deletions are done by David with `git rm` (see `HANDOUT.md`).
