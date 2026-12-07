// eines/resolucio-banc.mjs — afegeix la resolució correcta (resolucio) als exemples dels bancs.
//
//   node eines/resolucio-banc.mjs            (escriu data/banc.json i data/banc-fraccions.json)
//   node eines/resolucio-banc.mjs --prova    (no escriu res: només diu què canviaria)
//
// Els exemples generats ja porten resolucio (les línies de l'enunciat resolt bé, abans de posar-hi les errades); els
// dels bancs es van escriure abans. Aquesta eina llegeix l'enunciat de cada exemple del banc, el resol amb el
// generador de l'activitat i en desa les línies amb el mateix format que linies. Torna-la a executar si s'afegeix un
// lot al banc d'equacions; el de fraccions l'escriu eines/fraccions-mostra.mjs --banc, que ja porta resolucio.
import fs from 'node:fs';
import * as EQ from '../js/equacions/generador.js';
import * as FR from '../js/fraccions/generador.js';

const arrel = new URL('../', import.meta.url);
const prova = process.argv.includes('--prova');
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- Equacions: termes com «4·(x − 1)», «− 2·(4x − 8)», «−9x», «+ x», «26», «− 23» ----
function termeEq(f) {
    const s = f.replace(/\s+/g, '').replace(/−/g, '-');
    let m;
    if ((m = s.match(/^([+-]?\d*)·\((\d*)x([+-]\d+)\)$/))) {
        const c = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
        return EQ.T.P(c, Number(m[3]), m[2] === '' ? 1 : Number(m[2]));
    }
    if ((m = s.match(/^([+-]?\d*)x$/))) return EQ.T.X(m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]));
    if ((m = s.match(/^[+-]?\d+$/))) return EQ.T.N(Number(s));
    throw new Error('terme desconegut: ' + f);
}
function resolEq(ex) {
    const fs0 = ex.linies[0],
        k = fs0.indexOf('=');
    const e0 = EQ.T.linia(fs0.slice(0, k).map(termeEq), fs0.slice(k + 1).map(termeEq));
    return [e0, ...EQ.resol(e0).map(p => p.linia)].map(EQ.fitxes);
}

// ---- Fraccions: «{1|2}», «3», «· {7|2}», «+ ({2|3} + {8|3})» ----
function factorFr(s) {
    let m;
    if ((m = s.match(/^\{(\d+)\|(\d+)\}$/))) return FR.T.F(Number(m[1]), Number(m[2]));
    if ((m = s.match(/^\d+$/))) return FR.T.En(Number(s));
    if ((m = s.match(/^\((.*)\)$/))) return FR.T.Pa(llistaFr(m[1]));
    throw new Error('factor desconegut: ' + s);
}
// una llista «a + b · c» (dins d'un parèntesi; els bancs no en tenen de niats)
function llistaFr(s) {
    const parts = s.split(/ ([+−·:]) /);
    const out = [FR.T.it('+', factorFr(parts[0]))];
    for (let i = 1; i < parts.length; i += 2) out.push(FR.T.it(parts[i], factorFr(parts[i + 1])));
    return out;
}
// l'enunciat: una fitxa per element, «{1|2}» o «· {7|2}» (l'operació, un espai i el factor)
const enunciatFr = fs0 =>
    fs0.map((f, i) => {
        const m = i > 0 && f.match(/^([+−·:]) (.*)$/);
        return m ? FR.T.it(m[1], factorFr(m[2])) : FR.T.it('+', factorFr(f));
    });
function resolFr(ex) {
    const E = enunciatFr(ex.linies[0]);
    const js = Object.keys(ex.errades).map(Number);
    const j1 = js.length ? Math.min(...js) : ex.linies.length;
    // l'alumne escriu els enters com {n|1} o no (opc.enter): la resolució que coincideix amb les seves línies bones
    const opcions = [{ enter: false }, { enter: true }].map(opc => {
        const passos = FR.resol(E, opc);
        const ls = passos && [FR.fitxes(E, true), ...passos.map(p => FR.fitxes(p.E))];
        let n = 0;
        while (ls && n < Math.min(j1, ls.length) && igual(ls[n], ex.linies[n])) n++;
        if (ls && js.length && igual(ls[j1], ex.errades[j1].fitxesBona)) n++;
        return { ls, n };
    });
    return opcions.filter(o => o.ls).sort((a, b) => b.n - a.n)[0].ls;
}

for (const [fitxer, resol] of [['data/banc.json', resolEq], ['data/banc-fraccions.json', resolFr]]) {
    const url = new URL(fitxer, arrel);
    const dades = JSON.parse(fs.readFileSync(url, 'utf8'));
    let canvis = 0;
    for (const ex of dades.exemples) {
        const res = resol(ex);
        if (!igual(res[0], ex.linies[0])) throw new Error(`${ex.banc}: la resolució no comença amb l'enunciat`);
        if (!igual(ex.resolucio, res)) canvis++;
        ex.resolucio = res;
    }
    console.log(`${fitxer}: ${canvis} de ${dades.exemples.length} exemples ${prova ? 'canviarien' : 'actualitzats'}`);
    if (!prova) fs.writeFileSync(url, JSON.stringify(dades, null, 1) + '\n');
}
