// tests/recalcul.test.js — torna a calcular cada exercici a partir del text, tal com el veu l'alumne (tests/lector.js).
//
// Per a cada exemple (generat a tots els nivells, amb «Sense errada» i amb nombres negatius, i els dels bancs):
//   · dues línies seguides valen el mateix, tret de les que porten una errada, que no valen el mateix (N1);
//   · la solució, la resolució correcta i la línia bona de cada errada són equivalents a la línia de sobre;
//   · de les 3 opcions de «Corregeix-la», només la bona és correcta, i cap no és la línia que ja ha escrit l'alumne;
//   · les igualtats que diuen els textos certs són certes.
import fs from 'node:fs';
import { ok, informe } from './lib.js';
import { valor, solucio, iguals } from './lector.js';
import { exempleSessio as equacions } from '../js/equacions/pagina.js';
import { exempleSessio as prioritat } from '../js/prioritat/pagina.js';
import { exempleSessio as fraccions } from '../js/fraccions/pagina.js';

const llegeix = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')).exemples;
const BANC = llegeix('data/banc.json'),
    BANC_FR = llegeix('data/banc-fraccions.json');
const text = L => (Array.isArray(L) ? L.join(' ') : L);

function comprova(activitat, ex, on) {
    const v = activitat === 'equacions' ? solucio : s => valor(s.replace(/^= /, ''));
    const linies = ex.linies.map(text),
        vs = linies.map(v),
        errades = Object.keys(ex.errades).map(Number);
    const be = (cond, que) => ok(cond, `${activitat} ${on}: ${que}`);
    for (let i = 1; i < linies.length; i++)
        be(iguals(vs[i - 1], vs[i]) !== errades.includes(i), `línia ${i} ${errades.includes(i) ? 'marcada com a errada, però equival a la de sobre' : 'no equival a la de sobre i no està marcada'}: ${linies[i - 1]}  →  ${linies[i]}`);
    be(iguals(v(ex.solucio), vs[0]), `la solució no és ${ex.solucio}: ${linies[0]}`);
    for (const L of ex.resolucio) be(iguals(v(text(L)), vs[0]), `la resolució correcta té una línia que no ho és: ${text(L)}`);
    be(errades.length !== 2 || iguals(vs[vs.length - 1], vs[0]) === !!ex.nota, 'la nota d\'errades compensades no toca');
    const certs = Object.values(ex.correctes);
    for (const [j, e] of Object.entries(ex.errades)) {
        be(iguals(v(e.bona), vs[j - 1]), `la línia bona no ho és: ${linies[j - 1]}  →  ${e.bona}`);
        for (const [t, bona] of e.opcions) {
            be(iguals(v(t), vs[j - 1]) === bona, `«Corregeix-la»: ${t} ${bona ? 'no és' : 'també és'} correcta després de ${linies[j - 1]}`);
            be(t !== linies[j], `«Corregeix-la» ofereix la línia de l'alumne: ${t}`);
        }
        be(new Set(e.opcions.map(o => o[0])).size === 3 && new Set(e.perque.map(o => o[0])).size === 3, `opcions repetides a la línia ${j}`);
        certs.push(e.expl, e.perque.find(o => o[1])[0]);
    }
    for (const t of certs)
        for (const [, igualtat] of t.matchAll(/\$([^$x]*=[^$x]*)\$/g)) {
            const costats = igualtat.split('=').map(valor);
            be(costats.every(c => iguals(c, costats[0])), `una igualtat falsa en un text cert: ${t}`);
        }
}

for (const ex of BANC) comprova('equacions', ex, ex.banc);
for (const ex of BANC_FR) comprova('fraccions', ex, ex.banc);
let n = BANC.length + BANC_FR.length;
for (let nivell = 1; nivell <= 5; nivell++)
    for (let s = 0; s < 60; s++) {
        const o = { base: (s * 2654435761 + nivell * 97) >>> 0, nivell, noerrors: s % 4 === 0 },
            i = s % 6,
            on = `(nivell ${nivell}, llavor ${o.base}, exercici ${i})`;
        comprova('equacions', equacions(i, { ...o, banc: [] }), on);
        comprova('prioritat', prioritat(i, o), on);
        comprova('fraccions', fraccions(i, { ...o, banc: [], negatius: s % 3 === 0 }), on);
        n += 3;
    }
console.log(`  ${n} exemples recalculats a partir del text`);
informe('recalcul');
