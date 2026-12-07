// tests/resolucio.test.js — la resolució correcta de cada exemple («Veure la resolució correcta», a l'informe).
//
// Tots els exemples, generats o dels bancs, porten resolucio: comença amb l'enunciat, acaba amb la solució, i fins a la
// primera errada diu el mateix que la llibreta de l'alumne; a la línia de la primera errada hi ha la línia bona.
import fs from 'node:fs';
import { ok, informe } from './lib.js';
import { exempleSessio as sessioEq } from '../js/equacions/pagina.js';
import { exempleSessio as sessioPr } from '../js/prioritat/pagina.js';
import { exempleSessio as sessioFr } from '../js/fraccions/pagina.js';

const llegeix = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')).exemples;
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const final = L => L.join(' ').replace(/^(x )?= /, '');
// el valor d'un nombre sol: «7», «−5», «{39|20}», «−{11|9}», «{−11|9}» → [numerador, denominador]
const valor = s => {
    const t = s.replace(/\s/g, '').replace(/−/g, '-');
    let m = t.match(/^(-?)\{(-?\d+)\|(-?\d+)\}$/);
    if (m) return [(m[1] ? -1 : 1) * Number(m[2]), Number(m[3])];
    m = t.match(/^-?\d+$/);
    return m ? [Number(t), 1] : null;
};
const mateixValor = (a, b) => {
    const [p, q] = [valor(a), valor(b)];
    return !!p && !!q && p[0] * q[1] === q[0] * p[1];
};

function comprova(nom, ex) {
    const R = ex.resolucio;
    const te = Array.isArray(R) && R.length >= 2;
    ok(te, `${nom}: no té resolucio`);
    if (!te) return;
    ok(igual(R[0], ex.linies[0]), `${nom}: la resolució no comença amb l'enunciat`);
    ok(mateixValor(final(R[R.length - 1]), final([ex.solucio])), `${nom}: la resolució acaba amb ${final(R[R.length - 1])}, no amb ${ex.solucio}`);
    const js = Object.keys(ex.errades).map(Number);
    if (!js.length) return;
    const j1 = Math.min(...js);
    // la línia del decimal (fraccions) és un pas de més de l'alumne: d'allà endavant les línies ja no es corresponen
    if (ex.decimal && ex.decimal <= j1) return;
    for (let i = 1; i < j1; i++) ok(igual(R[i], ex.linies[i]), `${nom}: la línia ${i} de la resolució no és la de l'alumne`);
    ok(igual(R[j1], ex.errades[j1].fitxesBona), `${nom}: a la línia ${j1} la resolució no té la línia bona`);
}

for (const [act, sessio, banc] of [
    ['equacions', sessioEq, llegeix('data/banc.json')],
    ['prioritat', sessioPr, null],
    ['fraccions', sessioFr, llegeix('data/banc-fraccions.json')],
]) {
    for (let nivell = 1; nivell <= 5; nivell++)
        for (const base of [3, 4321])
            for (let i = 0; i < 6; i++) comprova(`${act} nivell ${nivell} base ${base} exercici ${i}`, sessio(i, { base, nivell, noerrors: true, banc: banc || undefined, negatius: base === 4321 }));
    for (const ex of banc || []) comprova(`${act} ${ex.banc}`, ex);
}
informe('resolucio');
