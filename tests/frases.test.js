// tests/frases.test.js — les frases de «Per què?» de l'editor del David (js/equacions/frases.js).
import fs from 'node:fs';
import { render, posaParaula, formaMembre, exempleAmbParaula, exempleAmbEstil, clausEstil, oposat, DIAGNOSI } from '../js/equacions/frases.js';
import { FRASES } from '../js/equacions/frases-dades.js';
import { generaExemple, REGLES, T, aplica, fitxes, frasesErrada } from '../js/equacions/generador.js';
import { ok, igual, informe } from './lib.js';
const TIPUS = JSON.parse(fs.readFileSync(new URL('../data/errors.json', import.meta.url), 'utf8'));

// ---- El llenguatge de plantilles ----
igual(render('El $[c]$ per [x].', { c: '4', x: 'x' }), 'El $4$ per $x$.', 'un valor fora de $…$ es posa en fórmula');
igual(render('[Els termes] han canviat.', { 'Els termes': 'El $−1$ i el $+x$' }), 'El $−1$ i el $+x$ han canviat.', 'un valor que ja porta $ es posa tal qual');
igual(render('Ha fet ${[B]|[A]}$.', { A: '3', B: '−12' }), 'Ha fet ${−12|3}$.', 'fracció');
igual(render('El -[x] i -3.', { x: 'x' }), 'El −$x$ i −3.', 'el guionet davant d\'una xifra o d\'un valor és un menys');
igual(render("Hauria d'haver restat $[B]$ - $[A]$.", { A: '−14', B: '42' }), "Hauria d'haver restat $42$ − $(−14)$.", 'un negatiu després d\'un operador va entre parèntesis');
igual(render('Resta $[B] - [A]$.', { A: '+3', B: '7' }), 'Resta $7 − 3$.', 'un + després d\'un operador no s\'escriu');
igual(render('Càlcul: $[c]$.', { c: '−8' }), 'Càlcul: $−8$.', 'els dos punts no són cap operador');
igual(render('El \\oposite{[a]}, el \\signe{[b]} i el \\nosign{[c]}.', { a: '−1', b: '3', c: '−23' }), 'El $+1$, el $+3$ i el $23$.', 'macros fora de fórmula');
igual(render('Un $\\bold{\\oposite{[b]}}$.', { b: '3' }), 'Un $**−3**$.', 'negreta i oposat dins d\'una fórmula');
igual(render('Ha \\bold{oblidat} el \\bold{$[x]$ sencer}.', { x: '3x' }), 'Ha **oblidat** el $**3x**$** sencer**.', 'la negreta no travessa cap $');
igual(render('Caldria \\bold{tots } els termes.', {}), 'Caldria **tots** els termes.', "l'espai de dins de la negreta queda fora");
igual(render('El signe del $[b]$, el $[b]$ i al $[b]$.', { b: '1' }), "El signe de l'$1$, l'$1$ i a l'$1$.", "«de l'1» (situacions, D1)");
igual(render('El $[b]$ i del $[b]$.', { b: '11' }), "L'$11$ i de l'$11$.", "«l'11»");
igual(render('Del $[b]$, el $[c]$ i el $[d]$.', { b: '12', c: '−1', d: '7' }), 'Del $12$, el $−1$ i el $7$.', "cap apòstrof davant de 12, −1 o 7");
igual(render('El $[a]$ i el $[b]$.', { a: '1' }), null, 'si falta un valor, la frase no surt');
igual(render('[al membre] [costat]', { costat: "de l'esquerra" }), "[al membre] de l'esquerra", '[costat] és text; els de «membre» es deixen');
igual(oposat('−9x + 10'), '9x − 10', "l'oposat de dos termes");

// ---- La paraula «membre» ----
igual(posaParaula("[Al membre] [costat]; [l'altre membre]; [els dos membres]; [del membre]", 'membre'), "Al membre [costat]; l'altre membre; els dos membres; del membre", 'membre (masculí)');
igual(posaParaula("[al membre]; [l'altre membre]; [els dos membres]; [el seu membre]; [membres]", 'banda'), "a la banda; l'altra banda; les dues bandes; la seva banda; bandes", 'banda (femení)');
igual(formaMembre('al seu membre', 'part'), 'a la seva part', 'part (femení)');
igual(formaMembre('el membre', 'costat'), 'el costat', 'costat (masculí)');
igual(posaParaula('[al membre]', 'xyz'), 'al membre', 'una paraula desconeguda és «membre»');
const ex0 = { errades: { 2: { perque: [['El $+3$ ha canviat de [membre].', true]] } } };
igual(exempleAmbParaula(ex0, 'costat').errades[2].perque[0][0], 'El $+3$ ha canviat de costat.', 'exempleAmbParaula');
igual(ex0.errades[2].perque[0][0], 'El $+3$ ha canviat de [membre].', "exempleAmbParaula no toca l'original");

// ---- Les dades: totes les frases de cada situació existeixen ----
for (const [sid, s] of Object.entries(FRASES.situacions))
    for (const id of [s.bona, ...s.dolentes.map(d => d.id), ...(s.reserva || [])]) ok(typeof FRASES.frases[id] === 'string', `${sid}: falta la frase ${id}`);

// ---- Molts exemples: cada «Per què?» té frases diferents i cap marcador sense resoldre ----
DIAGNOSI.actiu = true;
for (const nivell of [1, 2, 3, 4, 5]) for (const errades of [1, 2]) for (let s = 1; s <= 150; s++) generaExemple({ llavor: s, nivell, errades });
const vistes = {};
for (const v of DIAGNOSI.vistes) {
    vistes[v.sid] = (vistes[v.sid] || 0) + 1;
    for (const t of [v.bona, ...v.dolentes]) {
        const fet = posaParaula(t, 'banda');
        ok(!/[[\]\\]|undefined|null|NaN|\u0003|\u0004/.test(fet), `${v.sid}: queda alguna cosa sense resoldre: ${fet}`);
        ok((fet.split('$').length - 1) % 2 === 0, `${v.sid}: un $ sense tancar: ${fet}`);
        ok((fet.split('**').length - 1) % 2 === 0, `${v.sid}: una negreta sense tancar: ${fet}`);
    }
}
DIAGNOSI.actiu = false;
for (const sid of ['DIST', 'DSIG2', 'ST1', 'ST2', 'SC1', 'SC2', 'TNS1', 'TNS2', 'CU', 'CAL1', 'CAL2', 'CAL3', 'OI1', 'OI3', 'OI4', 'CO', 'DS', 'QI', 'SAP', 'IX', 'DEN1', 'DEN2'])
    ok(vistes[sid] > 0, `el generador fa servir la situació ${sid}`);

// ---- Situacions rares, fetes a mà ----
const { X, N, P, linia } = T;
const amb = (id, l, op, r = () => 0.1) => {
    const res = REGLES[id].fes(l, r, op);
    const bona = aplica(op, l);
    const malF = fitxes(res.linia),
        bonaF = fitxes(bona);
    const terme = malF.findIndex((t, i) => t !== '=' && t !== bonaF[i]);
    return frasesErrada(id, res.dades, { op, abans: l, malF, bonaF, terme });
};
// DSIG1: 5x − (x + 3) = 9 → 5x − x + 3 = 9
const d1 = amb('DIST_SIGNE', linia([X(5), P(-1, 3)], [N(9)]), 'exp');
igual(d1.sid, 'DSIG1', '−(x + 3) és la situació DSIG1');
ok(d1.bona.includes('$+3$') && d1.bona.includes('$**−3**$'), `DSIG1, frase bona: ${d1.bona}`);
ok(d1.dolentes.length >= 2, `DSIG1: almenys dos distractors (${d1.dolentes.length})`);
ok(d1.dolentes.some(t => t.includes('$5x$')), 'DSIG1: el terme de davant del parèntesi');
// DSIG1 sense terme davant: −(x + 3) = 9 → el distractor del terme d'abans no surt, i n'hi ha prou amb la reserva
const d1b = amb('DIST_SIGNE', linia([P(-1, 3)], [N(9)]), 'exp');
ok(d1b.dolentes.length >= 2 && !d1b.dolentes.some(t => t.includes("encara hi ha")), `DSIG1 sense terme d'abans: ${d1b.dolentes.join(' | ')}`);

// ---- El banc: les frases desades tampoc no tenen res per resoldre (fora de «membre») ----
const banc = JSON.parse(fs.readFileSync(new URL('../data/banc.json', import.meta.url), 'utf8')).exemples;
for (const ex of banc)
    for (const e of Object.values(ex.errades))
        for (const [t] of e.perque) ok(!/[[\]\\]|undefined|null/.test(posaParaula(t)), `${ex.banc}: ${t}`);

// DEN1 i DEN2 (situacions, 30/11/2026): F85 només amb una fracció amb un − davant (E1); F81 en singular o en plural (E2)
{
    let vistos = 0;
    for (let s = 1; s <= 300; s++) {
        let ex;
        try {
            ex = generaExemple({ llavor: s, nivell: 2, errades: 1, filtre: c => c.id === 'DENOMINADORS' });
        } catch (e) {
            continue;
        }
        for (const e of Object.values(ex.errades)) {
            if (e.tipus !== 'DENOMINADORS') continue;
            vistos++;
            const l0 = ex.linies[0].map(String);
            const menys = l0.some(x => /^− \{/.test(x));
            const txt = e.perque.map(o => o[0]).join(' | ');
            if (!menys) ok(!/només canvia el signe del primer terme/.test(txt), `DEN2 F85 sense cap fracció amb − davant (llavor ${s})`);
            const sense = l0.filter(x => x !== '=' && !/\{/.test(x)).length;
            if (/el terme que no té denominador/.test(txt)) ok(sense === 1, `F81 en singular amb un sol terme sense denominador (llavor ${s})`);
            if (/els termes que no tenen denominador/.test(txt)) ok(sense > 1, `F81 en plural amb més d'un terme (llavor ${s})`);
        }
    }
    ok(vistos > 20, 'DENOMINADORS: prou exemples per a les proves de DEN1 i DEN2');
}

// ---------- L'estil del professor: mètode (transposició o balança), «aïllar» o «trobar el valor», noms ----------
{
    igual(clausEstil({}), [], 'estil per defecte: cap variant');
    igual(clausEstil({ metode: 'balanca', noms: true }), ['noms+balanca', 'balanca', 'noms'], 'les claus, de la més concreta a la més general');
    for (const [id, vs] of Object.entries(FRASES.variants))
        for (const [k, t] of Object.entries(vs)) {
            ok(FRASES.frases[id] !== undefined, `variant ${id}.${k}: la frase existeix`);
            ok(k.split('+').every(x => ['noms', 'balanca', 'trobar'].includes(x)), `variant ${id}.${k}: clau coneguda`);
            ok(!/passa|passar|canviat de \[membre\]/.test(t) || !k.includes('balanca'), `variant ${id}.${k}: la balança no parla de passar termes`);
        }
    const estils = [{ metode: 'balanca' }, { aillar: 'trobar' }, { noms: true }, { metode: 'balanca', aillar: 'trobar', noms: true }];
    const vistes = new Set();
    let ambVariants = 0;
    for (let s = 1; s <= 400; s++) {
        const ex = generaExemple({ llavor: s * 31, nivell: 1 + (s % 2), errades: 1 });
        for (const e of Object.values(ex.errades)) {
            if (e.explV) Object.keys(e.explV).forEach(k => vistes.add('expl:' + e.tipus + ':' + k));
            for (const o of e.perque) if (o[2]) { ambVariants++; Object.keys(o[2]).forEach(k => vistes.add('perque:' + k)); }
        }
        for (const est of estils) {
            const x = exempleAmbParaula(exempleAmbEstil(ex, est), 'banda');
            for (const e of Object.values(x.errades)) {
                ok(e.explV === undefined && e.perque.every(o => o.length === 2), 'exempleAmbEstil treu les variants de l\'exemple');
                ok(e.perque.filter(o => o[1]).length === 1, 'una sola frase certa amb qualsevol estil');
                ok(new Set(e.perque.map(o => o[0])).size === e.perque.length, `${e.tipus}: les frases continuen sent diferents amb ${JSON.stringify(est)}`);
                for (const t of [e.expl, ...e.perque.map(o => o[0])]) {
                    ok(!/\[[^\]]*\]/.test(t), `${e.tipus}: sense marcadors per resoldre: ${t}`);
                    if (est.metode === 'balanca') ok(!/membre/.test(t), `${e.tipus}: la paraula triada també a les variants: ${t}`);
                }
                if (est.metode === 'balanca' && ['SIGNE_TRANSPOSAR', 'OPERACIO_INVERSA', 'COEFICIENT_OBLIDAT', 'DIVIDEIX_UN_TERME'].includes(e.tipus))
                    ok(!/passa|passar/.test(e.expl), `${e.tipus}: amb la balança l'explicació no parla de passar termes: ${e.expl}`);
            }
        }
    }
    ok(ambVariants > 50, 'prou frases amb variants als exemples generats');
    for (const k of ['perque:balanca', 'perque:trobar', 'perque:noms', 'perque:noms+balanca', 'expl:SIGNE_TRANSPOSAR:balanca', 'expl:OPERACIO_INVERSA:trobar', 'expl:QUOCIENT_INVERTIT:trobar', 'expl:COEFICIENT_OBLIDAT:balanca+trobar'])
        ok(vistes.has(k), `surt alguna variant ${k}`);
    // per defecte, res no canvia
    const ex = generaExemple({ llavor: 99, nivell: 1, errades: 1 });
    const def = exempleAmbEstil(ex, {});
    for (const [j, e] of Object.entries(def.errades)) {
        igual(e.expl, ex.errades[j].expl, 'per defecte, la mateixa explicació');
        igual(e.perque, ex.errades[j].perque.map(o => o.slice(0, 2)), 'per defecte, les mateixes frases');
    }
}

informe('frases');
