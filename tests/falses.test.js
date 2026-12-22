// tests/falses.test.js — les opcions falses de «Per què?» són falses de debò, amb els nombres de cada exercici.
//
// Una frase falsa en general pot ser certa per casualitat: «Hauria d'haver restat 4 − 2» dona la solució de 2x = 4, i
// «el numerador s'ha de multiplicar per 20» és el que cal fer amb {3|1}. Qui la tria perd un punt tenint raó. Aquí es
// llegeixen els nombres del text (tests/lector.js) i es comprova que el que proposa la frase no doni el resultat bo.
import fs from 'node:fs';
import { ok, informe } from './lib.js';
import { valor, solucio, iguals, suma, producte, oposat } from './lector.js';
import { exempleSessio as equacions } from '../js/equacions/pagina.js';
import { exempleSessio as prioritat } from '../js/prioritat/pagina.js';
import { exempleSessio as fraccions } from '../js/fraccions/pagina.js';
import * as EQ from '../js/equacions/generador.js';
import * as PR from '../js/prioritat/generador.js';
import * as FR from '../js/fraccions/generador.js';

const llegeix = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')).exemples;
const text = L => (Array.isArray(L) ? L.join(' ') : L);
const negatiu = t => String(t).replace(/^= /, '').trim().startsWith('−');
const prova = f => {
    try {
        return f();
    } catch (e) {
        return null; // una fórmula amb x, o una frase sense cap nombre
    }
};
const NOMBRE = String.raw`\(?−?(?:\d+|\{−?\d+\|−?\d+\})\)?`;
/** Els valors que proposa una frase: «3 − 5», «multiplicat 4 per −1», «restat 7 a 21», «{2|4}» sola. */
function proposats(frase) {
    const t = frase.replace(/\$|\*\*/g, '');
    const vs = [];
    const posa = v => v && vs.push(v);
    for (const [e] of t.matchAll(new RegExp(`${NOMBRE}(?: ?[−+·:] ?${NOMBRE})+`, 'g'))) posa(prova(() => valor(e)));
    for (const [, a, b] of t.matchAll(new RegExp(`multiplicat (${NOMBRE}) per (${NOMBRE})`, 'g'))) posa(prova(() => producte(valor(a), valor(b))));
    for (const [, a, b] of t.matchAll(new RegExp(`restat (${NOMBRE}) a (${NOMBRE})`, 'g'))) posa(prova(() => suma(valor(b), oposat(valor(a)))));
    for (const [, f] of t.matchAll(/: (\{−?\d+\|−?\d+\})/g)) posa(prova(() => valor(f)));
    return vs;
}
/** El numerador i el denominador escrits (sense simplificar) d'una fitxa de fraccions, o null. */
const fraccio = f => {
    const m = /\{(−?\d+)\|(\d+)\}/.exec(f || '');
    return m && { n: Number(m[1].replace('−', '-')), d: Number(m[2]) };
};

/** El problema d'una frase falsa, o null. abans, ara: les línies de fitxes; e: l'errada. */
function certa(activitat, frase, e, abans, ara) {
    const mal = ara[e.terme],
        bo = e.fitxesBona[e.terme];
    if (/revisar el signe/.test(frase) && mal !== undefined && bo !== undefined && !/^[+−]? ?0x?$/.test(bo) && negatiu(mal) !== negatiu(bo)) return 'el signe també és dolent';
    if (/és el nombre més gran/.test(frase)) {
        const gran = Number(/\$(\d+)\$ és el nombre més gran/.exec(frase)?.[1]);
        if (!(text(abans).match(/\d+/g) || []).every(x => Number(x) <= gran)) return `hi ha un nombre més gran que ${gran}`;
    }
    if (activitat === 'equacions') {
        // en aïllar la x: cap operació que proposi no pot donar la solució
        const L = text(abans);
        if (/^−?\d*x = −?\d+$/.test(L) && proposats(frase).some(v => iguals(v, solucio(L)))) return `dona la solució de ${L}`;
        if (/\*\*sumat\*\* la \$x\$/.test(frase) && /una \$x\$/.test(e.perque.find(o => o[1])[0])) return 'la x s\'havia de sumar de debò';
    }
    if (activitat === 'prioritat') {
        // «Ha fet A, però hauria d'haver fet B»: posant B on l'alumne ha posat el resultat d'A no pot sortir el valor bo
        const m = /Ha fet \$([^$]+)\$, però hauria d'haver fet \$([^$]+)\$/.exec(frase);
        const fet = m && prova(() => valor(m[1])),
            calia = m && prova(() => valor(m[2]));
        if (fet && calia)
            for (let k = 0; k < ara.length; k++)
                if (new RegExp(`(^|[^\\d])${fet.n}$`).test(ara[k])) {
                    const nova = ara.map((f, i) => (i === k ? f.replace(/\d+$/, `(${String(calia.n).replace('-', '−')})`) : f));
                    if (iguals(prova(() => valor(text(nova).replace(/^= /, ''))), valor(text(abans).replace(/^= /, '')))) return 'dona el resultat bo';
                }
    }
    if (activitat === 'fraccions' && e.tipus === 'NUMERADORS_IGUALS') {
        // les fraccions que han canviat de denominador sense canviar de numerador, i el numerador que havien de tenir
        const canviades = abans.map((f, k) => [fraccio(f), fraccio(ara[k])]).filter(([a, b]) => a && b && a.n === b.n && a.d !== b.d);
        const totes = f => canviades.length > 0 && canviades.every(([a, b]) => f(a, b) === (a.n * b.d) / a.d);
        if (/s'ha(n)? de multiplicar per/.test(frase) && totes((a, b) => a.n * b.d)) return 'multiplicar el numerador és el que calia fer';
        if (/sumar el mateix nombre/.test(frase) && totes((a, b) => a.n + b.d - a.d)) return 'sumar-hi el mateix nombre dona el numerador bo';
    }
    if (activitat === 'fraccions' && /DENOMINADOR/.test(e.tipus)) {
        const m = /denominadors (?:es sumen|s'han de multiplicar): \$[^$=]+= (\d+)\$/.exec(frase);
        if (m && fraccio(bo) && Number(m[1]) === fraccio(bo).d) return 'dona el denominador bo';
        if (m && fraccio(mal) && Number(m[1]) === fraccio(mal).d) return 'dona el denominador que ja ha escrit l\'alumne';
    }
    return null;
}

const vistes = {};
let n = 0;
function comprova(activitat, ex, on) {
    n++;
    for (const [j, e] of Object.entries(ex.errades))
        for (const [t, bona] of e.perque) {
            if (bona) continue;
            const p = certa(activitat, t, e, ex.linies[j - 1], ex.linies[j]);
            if (p) (vistes[`${activitat}: ${p}`] ||= []).push(`${on}: ${text(ex.linies[j - 1])}  →  ${text(ex.linies[j])}: «${t}»`);
        }
}
for (const ex of llegeix('data/banc.json')) comprova('equacions', ex, ex.banc);
for (const ex of llegeix('data/banc-fraccions.json')) comprova('fraccions', ex, ex.banc);
for (let nivell = 1; nivell <= 5; nivell++)
    for (let s = 0; s < 80; s++) {
        const o = { base: (s * 2654435761 + nivell * 97) >>> 0, nivell, noerrors: false },
            i = s % 6,
            on = `nivell ${nivell}, llavor ${o.base}, exercici ${i}`;
        comprova('equacions', equacions(i, { ...o, banc: [] }), on);
        comprova('prioritat', prioritat(i, o), on);
        comprova('fraccions', fraccions(i, { ...o, banc: [], negatius: s % 5 === 0 }), on);
    }

// Les coincidències són rares: les frases que porten nombres es proven, a més, amb tots els nombres petits.
/** Una errada feta a mà: la línia d'abans, la de l'alumne, la bona (en fitxes) i les frases. */
function aMa(activitat, tipus, frases, abans, ara, bona, terme = 1) {
    const on = `${tipus}, ${text(abans)}`;
    comprova(activitat, { linies: [abans, ara], errades: { 1: { tipus, terme, fitxesBona: bona, perque: [[frases.bona, true], ...frases.dolentes.map(t => [t, false])] } } }, on);
}
for (let A = -9; A <= 9; A++)
    for (let B = -40; B <= 40; B++)
        for (const tipus of ['COEFICIENT_OBLIDAT', 'DIVISIO_SIGNE', 'QUOCIENT_INVERTIT']) {
            if (A === 0 || A === 1 || B === 0) continue;
            const abans = EQ.T.linia([EQ.T.X(A)], [EQ.T.N(B)]);
            const r = EQ.REGLES[tipus].fes(abans, () => 0.5, 'div');
            if (!r) continue;
            const ara = EQ.fitxes(r.linia),
                bona = EQ.fitxes(EQ.aplica('div', abans)),
                terme = ara.length - 1;
            aMa('equacions', tipus, EQ.frasesErrada(tipus, r.dades, { op: 'div', abans, malF: ara, bonaF: bona, terme }), EQ.fitxes(abans), ara, bona, terme);
        }
for (let a = 1; a <= 25; a++)
    for (let b = 1; b <= 12; b++)
        for (let c = 1; c <= 12; c++)
            if (a > b) aMa('prioritat', 'SUMA_ABANS_RESTA', PR.frasesPerque('SUMA_ABANS_RESTA', { a, b, c, gran: a > b && a > c }), ['=', `${a}`, `− ${b}`, `+ ${c}`], ['=', `${a}`, `− ${b + c}`], ['=', `${a - b}`, `+ ${c}`]);
for (let d = 1; d <= 15; d++) {
    aMa('fraccions', 'SUMA_DENOMINADORS', FR.frasesPerque('SUMA_DENOMINADORS', { ns: [4, 7], d, k: 2 }), ['=', `{4|${d}}`, `+ {7|${d}}`], ['=', `{11|${2 * d}}`], ['=', `{11|${d}}`]);
    aMa('fraccions', 'SUMA_DENOMINADORS', FR.frasesPerque('SUMA_DENOMINADORS', { ns: [4, 7, 2], d, k: 3 }), ['=', `{4|${d}}`, `+ {7|${d}}`, `+ {2|${d}}`], ['=', `{13|${3 * d}}`], ['=', `{13|${d}}`]);
    if (d > 1) aMa('fraccions', 'PRODUCTE_DENOMINADOR_IGUAL', FR.frasesPerque('PRODUCTE_DENOMINADOR_IGUAL', { d }), ['=', `{4|${d}}`, `· {7|${d}}`], ['=', `{28|${d}}`], ['=', `{28|${d * d}}`]);
}
const mcm = (a, b) => {
    let m = a;
    while (m % b) m += a;
    return m;
};
for (let n1 = 1; n1 <= 7; n1++)
    for (let d1 = 1; d1 <= 9; d1++)
        for (let d2 = 1; d2 <= 9; d2++) {
            const m = mcm(d1, d2),
                n2 = 5,
                canviades = [[n1, d1], [n2, d2]].filter(([, d]) => d !== m).map(([n, d]) => ({ n, d }));
            if (d1 === d2) continue;
            aMa('fraccions', 'NUMERADORS_IGUALS', FR.frasesPerque('NUMERADORS_IGUALS', { m, canviades, ns: [n1, n2], ds: [d1, d2] }), ['=', `{${n1}|${d1}}`, `+ {${n2}|${d2}}`], ['=', `{${n1}|${m}}`, `+ {${n2}|${m}}`], ['=', `{${(n1 * m) / d1}|${m}}`, `+ {${(n2 * m) / d2}|${m}}`], d1 !== m ? 1 : 2);
        }

for (const [que, xs] of Object.entries(vistes)) ok(false, `${que} (${xs.length} vegades). Per exemple, ${xs[0]}`);
ok(n > 4000, `s'han comprovat pocs exercicis (${n})`);
console.log(`  ${n} errades comprovades`);
informe('falses');
