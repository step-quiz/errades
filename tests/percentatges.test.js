// tests/percentatges.test.js — el generador de percentatges (js/percentatges/generador.js).
import * as gen from '../js/percentatges/generador.js';
import { ok, igual, informe } from './lib.js';

const { generaExemple, valida, perPagina, valor, resol, text, fitxes, REGLES, T, creaAtzar, versemblant, TIPUS_PER_FORMA, TIPUS_PROBLEMA, PERCENTATGES, Q, D, qTxt, plaDe, frasesPerque, igualQ } = gen;
const { N, Pa, it } = T;
const L = (...items) => items.map(([o, x]) => it(o, Array.isArray(x) ? Pa(L(...x)) : N(x)));

// Nombres exactes i text amb coma
igual([qTxt(D('0.15')), qTxt(Q(1200)), qTxt(D('1.2')), qTxt(Q(1, 8)), qTxt(D('0.05'))], ['0,15', '1200', '1,2', '0,125', '0,05'], 'text decimal amb coma');
igual(valor(L([null, 80], ['+', 12])), Q(92), '80 + 12 = 92');
ok(valor(L([null, 60], [':', 18])) === null, '60 : 18 no és un decimal: no té valor');
igual(valor(L([null, 1], [':', 8])), Q(1, 8), '1 : 8 = 0,125 (3 decimals, es pot)');
ok(valor(L([null, 1], [':', 16])) === null, '1 : 16 = 0,0625 té massa decimals');

// El procediment: un pas per línia
const passos = E => resol(E).map(p => text(p.E));
igual(passos(L([null, 80], ['+', 15], ['·', 80], [':', 100])), ['80 + 1200 : 100', '80 + 12', '92'], 'part en dos passos (F1): 80 + 15 · 80 : 100');
igual(passos(L([null, 150], ['·', D('1.2')], ['·', D('0.9')])), ['180 · 0,9', '162'], 'successius: 150 · 1,2 · 0,9');
igual(passos(L([null, [[null, 50], ['−', 40]]], [':', 40], ['·', 100])), ['10 : 40 · 100', '0,25 · 100', '25'], 'variació: el parèntesi va primer');
igual(passos(L([null, 20], [':', 50], ['·', 100])), ['0,4 · 100', '40'], 'quin: 20 : 50 · 100');
igual(fitxes(L([null, 80], ['+', 12])), ['=', '80', '+ 12'], 'fitxes: «=» i els termes');

// Cada regla, amb l'exemple de l'artifact
const pla = c => plaDe(c);
const ENUN = [it(null, { k: 't', text: 'x', v: Q(1) })];
const regla = (id, c) => {
    const ctx = { ...c, pla: pla(c) };
    const res = REGLES[id].fes(ENUN, creaAtzar(1), ctx);
    return res ? text(res.E) : null;
};
const part = { tipus: 'part', p: 15, q: 240, s: 1, metode: 'D' };
const mes = { tipus: 'mes', p: 15, q: 80, s: 1, metode: 'AD' };
const menys = { tipus: 'menys', p: 25, q: 80, s: -1, metode: 'AD' };
const succ = { tipus: 'succ', p: 20, p2: 10, q: 150, s: 1, s2: -1 };
const inv = { tipus: 'inv', p: 20, s: 1, q: 75, F: Q(90) };
const quin = { tipus: 'quin', a: 20, b: 50, p: 40, s: 1 };
const ex1 = regla('PERCENT_COM_NOMBRE', part);
ok(['240 · 15', '240 : 15'].includes(ex1), 'R1: ' + ex1);
igual(regla('PERCENT_COM_NOMBRE', { ...part, metode: 'C' }), '15 · 240', 'R1: oblida dividir entre 100');
ok(['240 · 1,5'].includes(regla('COMA_DECIMAL', part)), 'R2: 15 % → 1,5');
igual(regla('COMA_DECIMAL', { tipus: 'part', p: 5, q: 80, s: 1, metode: 'D' }), '80 · 0,5', 'R2: 5 % → 0,5');
igual(regla('COMA_DECIMAL', { tipus: 'mes', p: 5, q: 80, s: 1, metode: 'B' }), '80 · 1,5', 'R2: l\'índex 1,05 → 1,5');
igual(regla('COMA_DECIMAL', { tipus: 'menys', p: 5, q: 80, s: -1, metode: 'B' }), '80 · 0,5', 'R2: l\'índex 0,95 → 0,5');
igual(regla('COMA_DECIMAL', { tipus: 'mes', p: 15, q: 80, s: 1, metode: 'B' }), null, 'R2: no a l\'índex d\'un percentatge de dues xifres');
igual(regla('COMA_DECIMAL', { ...part, p: 10 }), null, 'R2: no amb un múltiple de 10 (10 % → 1)');
igual(regla('NOMES_LA_PART', mes), '80 · 0,15', 'R3: 80 + 80 · 0,15 → 80 · 0,15');
igual(regla('NOMES_LA_PART', { ...mes, metode: 'AC' }), '15 · 80 : 100', 'R3 amb · 15 : 100');
igual(regla('NOMES_LA_PART', { ...mes, metode: 'B' }), '80 · 0,15', 'R3: 1,15 → 0,15');
igual(regla('NOMES_LA_PART', menys), null, 'R3: només amb augments');
igual(regla('RESTA_EL_NOMBRE', menys), '80 − 25', 'R4: 80 − 25 % → 80 − 25');
igual(regla('RESTA_EL_NOMBRE', mes), '80 + 15', 'R4: també amb augments');
igual(regla('RESTA_EL_NOMBRE', { ...mes, metode: 'B' }), null, 'R4: no amb l\'índex');
igual(regla('PERCENTATGES_SUMATS', succ), '150 · 1,1', 'R5: +20 % −10 % → +10 %');
igual(regla('INVERS_MULTIPLICA', inv), '90 · 0,8', 'R6: 90 : 1,2 → 90 · 0,8');
igual(regla('INVERS_MULTIPLICA', { tipus: 'inv', p: 25, s: -1, F: Q(60) }), '60 · 1,25', 'R6: la disminució del 25 %');
igual(regla('DIVIDEIX_AL_REVES', quin), '50 : 20 · 100', 'R8: 50 : 20 · 100');
const fes = (id, E, c = {}) => REGLES[id].fes(E, creaAtzar(2), { pla: [], ...c });
igual(text(fes('PER_100_MAL', L([null, D('0.4')], ['·', 100])).E).length > 0, true, 'R9: dona un nombre sol');
for (const s of [1, 2, 3, 4, 5, 6]) {
    const w = REGLES.PER_100_MAL.fes(L([null, D('0.4')], ['·', 100]), creaAtzar(s));
    ok(['0,4', '4', '400'].includes(text(w.E)), 'R9: 0,4 · 100 → ' + text(w.E));
}
igual(fes('PER_100_MAL', L([null, 20], [':', 50])), null, 'R9: només el × 100 final');
for (const s of [1, 2, 3, 4, 5, 6]) {
    const w = REGLES.COMA_PRODUCTE.fes(L([null, 80], ['·', D('0.15')]), creaAtzar(s));
    ok(['1,2', '120'].includes(text(w.E)), 'R10: 80 · 0,15 → ' + text(w.E));
}
igual(fes('COMA_PRODUCTE', L([null, 80], ['·', 15])), null, 'R10: només si hi ha un factor decimal');
igual(fes('COMA_PRODUCTE', L([null, D('0.4')], ['·', 100])), null, 'R10: el × 100 és de PER_100_MAL');
igual(fes('PER_100_MAL', L([null, 80], ['+', 12])), null, 'R9: no a una suma');
// R7 el va rebutjar el David (8/12/2026)
ok(!('DIVIDEIX_PER_LA_NOVA' in REGLES) && Object.keys(REGLES).length === 9, 'no hi ha cap regla R7: 9 regles');

// La frase falsa mai no és la certa
const dades = { p: 15, mode: 'mult', q: 80, s: 1, p2: 10, g: D('0.8'), i: D('1.2'), i1: D('1.2'), i2: D('0.9'), bo: D('0.15'), a: 20, b: 50, x: D('0.4'), v: D('12'), w: D('1.2'), petit: true, mal: Q(3, 2) };
// Les frases del David (artifact de la mostra, 9/12/2026), literals; els nombres de la línia hi van entre $…$
const fr = (id, d) => frasesPerque(id, { ...dades, ...d });
igual(fr('PERCENT_COM_NOMBRE', { mode: 'div', p: 20 }).bona, 'El 20 % no vol dir dividir per $20$, sinó que cal multiplicar per $20$ i després dividir per $100$.', 'M01 (David)');
igual(fr('COMA_DECIMAL', { p: 15, bo: D('0.15'), ix: false }).bona, 'Per calcular el 15 % cal multiplicar per $0,15$.', 'M02 (David)');
igual(fr('NOMES_LA_PART', { p: 25 }).bona, 'Ha calculat només el 25 %, però el problema demana el valor final: havia de sumar-lo al valor inicial.', 'M03 (aprovada sense canvis)');
igual(fr('RESTA_EL_NOMBRE', { p: 25, s: 1 }).bona, "Ha sumat $25$ al valor inicial, però hauria d'haver sumat el 25 % del valor inicial.", 'M04 (David)');
igual(fr('COMA_PRODUCTE', { a: D('60'), b: D('0.7'), v: D('42'), w: D('4.2'), petit: true }).bona, "S'ha equivocat calculant, perquè $60 · 0,7 = 42$.", 'M05 (David)');
igual(fr('COMA_PRODUCTE', { a: D('60'), b: D('0.7'), v: D('42'), w: D('4.2'), petit: true }).dolentes[0], "S'ha equivocat calculant, perquè $60 · 0,7 = 420$.", 'COMA_PRODUCTE: l\'altra posició de la coma');
// cap frase falsa no repeteix cap nombre del problema amb un valor cert: les igualtats de COMA_PRODUCTE són falses
for (const petit of [true, false]) {
    const f = fr('COMA_PRODUCTE', { a: D('80'), b: D('0.15'), v: D('12'), w: petit ? D('1.2') : D('120'), petit });
    ok(f.dolentes.every(x => !/= 12\$/.test(x)), 'COMA_PRODUCTE: cap distractor no diu la igualtat certa');
}
for (const id of Object.keys(REGLES)) {
    const f = frasesPerque(id, { ...dades, mode: id === 'PER_100_MAL' ? 'oblida' : 'mult' });
    ok(f.dolentes.length >= 2 && !f.dolentes.includes(f.bona), `${id}: la bona no és entre les dolentes i n'hi ha prou`);
    ok(typeof REGLES[id].expl() === 'string', `${id}: té explicació`);
}

// Generació: tots els nivells, tots els exemples vàlids
const tipusVistos = new Set(), problemes = new Set();
let n = 0;
for (const forma of [1, 2])
    for (const errades of [0, 1, 2])
        for (let s = 1; s <= 120; s++) {
            const ex = generaExemple({ llavor: s * 17 + forma, nivell: forma, errades, compensades: errades === 2 && s % 3 === 0 });
            n++;
            const p = valida(ex);
            ok(p.length === 0, `forma ${forma}, ${errades} errades, llavor ${s * 17 + forma}: ${p.join('; ')}`);
            ok(Object.keys(ex.errades).length === errades, `forma ${forma}: ${errades} errades`);
            const ls = ex._linies;
            // F2: res de «€» ni «%» a les línies de càlcul; decimals amb coma; la línia 0, sense «=»
            ok(ex.linies.slice(1).every(l => l.every(f => !/[€%.]/.test(f))), `cap «€», «%» ni punt decimal a les línies de càlcul (${ex.linies.map(l => l.join(' '))})`);
            ok(ex.linies[0].length === 1 && !ex.linies[0][0].includes('='), "l'enunciat és una sola fitxa sense «=»");
            // N1: cada línia val el mateix que l'anterior si no és una errada (la línia 0 val la resposta)
            for (let i = 1; i < ls.length; i++) ok(igualQ(valor(ls[i]), valor(ls[i - 1])) !== (i in ex.errades), `N1, línia ${i}: ${ex.linies.map(l => l.join(' ')).join(' ⏎ ')}`);
            ok(ex.solucio === qTxt(valor(ls[0])) || errades > 0, 'la solució és el valor de la línia 0');
            for (const e of Object.values(ex.errades)) tipusVistos.add(e.tipus);
            problemes.add(forma + ex.problema);
            if (forma === 1) {
                ok(TIPUS_PROBLEMA[1].includes(ex.problema), `forma 1: tipus de problema ${ex.problema}`);
                ok(ex.resolucio.slice(1).every(l => l.every(f => !/,/.test(f.replace(/^[·:+−] ?/, '')) || /0,|1,|0,\d/.test(f))), 'forma 1: només decimals en els factors');
            }
            for (const e of Object.values(ex.errades)) ok(!e.perque.some(o => !o[1] && o[0] === e.perque.find(q => q[1])[0]), 'distractor repetit');
        }
ok(n === 720, 'tots els exemples generats');
// Persones i entrades: sempre enters; quantitats amb sentit (cap poble de 20 habitants)
for (let s = 1; s <= 300; s++) {
    const ex = generaExemple({ llavor: s * 13, nivell: 2, errades: 0 });
    const e = ex.linies[0][0];
    if (/habitants|entrades|alumnes/.test(e) && !/Quin tant per cent/.test(e) && !/passen de|De \d/.test(e)) ok(!ex.solucio.includes(','), 'resposta entera quan es compten unitats: ' + e + ' → ' + ex.solucio);
    const q = Number((e.match(/(?:de|té|conté|fa|costa|,) (\d+) (?:habitants|alumnes|entrades|litres|km|€)/) || [])[1] || 100);
    ok(!/habitants|alumnes/.test(e) || q >= 100 || /Quin tant per cent|De \d/.test(e), 'quantitat massa petita: ' + e);
}
for (const id of Object.keys(REGLES)) ok(tipusVistos.has(id), `la regla ${id} surt en algun exemple`);
ok([...Object.values(TIPUS_PROBLEMA[2])].every(t => problemes.has('2' + t)), 'tots els tipus de problema surten a la forma 2');
// Determinisme
const a = generaExemple({ llavor: 99, nivell: 2, errades: 1 }), b = generaExemple({ llavor: 99, nivell: 2, errades: 1 });
igual(perPagina(a), perPagina(b), 'la mateixa llavor dona el mateix exemple');
// Les dues errades que es compensen, de debò
let comp = 0;
for (let s = 1; s <= 60; s++) {
    const ex = generaExemple({ llavor: s * 5, nivell: 2, errades: 2, compensades: true });
    if (ex.compensades) {
        comp++;
        ok(igualQ(valor(ex._linies[ex._linies.length - 1]), valor(ex._linies[0])), 'compensades: l\'última línia val la resposta');
        ok(!!ex.nota, 'compensades: porta la nota');
    }
}
ok(comp >= 3, `hi ha exemples amb errades que es compensen (${comp} de 60)`);
// Els tipus de la baralla de la sessió i els percentatges per forma
ok(TIPUS_PER_FORMA[1].every(t => TIPUS_PER_FORMA[2].includes(t)) && TIPUS_PER_FORMA[2].length === 9, 'TIPUS_PER_FORMA: la forma 2 té els 9 tipus');
ok(!TIPUS_PER_FORMA[1].includes('PERCENTATGES_SUMATS') && TIPUS_PER_FORMA[1].includes('COMA_PRODUCTE'), 'TIPUS_PER_FORMA: la forma 1 no porta els tipus dels problemes de la forma 2');
ok(PERCENTATGES[1].every(p => [5, 10, 15, 20, 25, 30, 40, 50, 75].includes(p)) && PERCENTATGES[2].includes(21) && PERCENTATGES[2].includes(4), 'N1: percentatges de cada forma');
// Versemblança: COMA_PRODUCTE no es posa si abans ja ha fet bé un producte decimal
const lin = [ENUN, L([null, 150], ['·', D('1.2')], ['·', D('0.9')]), L([null, 180], ['·', D('0.9')]), L([null, D('162')])];
ok(versemblant('COMA_PRODUCTE', lin, 2) === true && versemblant('COMA_PRODUCTE', lin, 3) === false, 'versemblança: no a la línia 3 si el pas 2 ja era un producte decimal ben fet');
informe('percentatges');
