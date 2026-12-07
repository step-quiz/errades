// tests/empremta.test.js — les mateixes llavors donen exactament els mateixos exemples.
//
// Una reorganització del codi (C1 i C3 de l'auditoria 3) no ha de canviar cap exemple. Aquesta prova genera
// milers d'exemples de les tres activitats (tots els nivells, amb i sense «Sense errada», banc, repàs, decimals,
// negatius, errades compensades, enunciats fixos de les eines) i en compara una empremta (SHA-1) amb la desada.
//
// Si un canvi HA de canviar els exemples (una regla nova, U2…), executa  node tests/empremta.test.js --mostra
// i copia les empremtes noves a EMPREMTES, en el mateix commit, dient-ho al missatge.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { ok, informe } from './lib.js';

const EMPREMTES = {
    equacions: '350412e3657c1d86fb1a6b64e67009e2ac4ed6fa',
    prioritat: 'd779d3b3f5e16bd913298936e02497e0bbc8acec',
    fraccions: '4db759e815dd2d22dc6efb11f5e70e41292dbd50',
};

const llegeix = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const sha = xs => crypto.createHash('sha1').update(xs.map(x => JSON.stringify(x)).join('\n')).digest('hex');
const segur = f => {
    try {
        return f();
    } catch (e) {
        return { error: String(e.message || e) };
    }
};

const E = await import('../js/equacions/pagina.js');
const P = await import('../js/prioritat/pagina.js');
const F = await import('../js/fraccions/pagina.js');
const GE = await import('../js/equacions/generador.js');
const GP = await import('../js/prioritat/generador.js');
const GF = await import('../js/fraccions/generador.js');
const banc = llegeix('data/banc.json').exemples;
const bancF = llegeix('data/banc-fraccions.json').exemples;

const sessions = (pag, extra = {}) => {
    const out = [];
    for (const nivell of [1, 2, 3, 4, 5])
        for (const noerrors of [false, true])
            for (const base of [7, 1234, 98765])
                for (let i = 0; i < 6; i++) out.push(segur(() => pag.exempleSessio(i, { base, nivell, noerrors, ...extra })));
    return out;
};
const directes = (G, extres = [{}]) => {
    const out = [];
    for (const ex of extres)
        for (const nivell of [1, 2])
            for (const [errades, compensades] of [[0, false], [1, false], [2, false], [2, true]])
                for (let s = 1; s <= 12; s++) out.push(segur(() => G.generaExemple({ llavor: s, nivell, errades, compensades, ...ex })));
    return out;
};
const ambTipus = G => {
    const out = [];
    for (const forma of [1, 2])
        for (const t of G.TIPUS_PER_FORMA[forma])
            for (let s = 1; s <= 3; s++) out.push(segur(() => G.generaExemple({ llavor: s, nivell: forma, errades: 1, tipus: t, prefereix: G.TIPUS_PER_FORMA[forma] })));
    return out;
};

const empremtes = {};
{
    const xs = [...sessions(E, { banc }), ...sessions(E, { banc, membre: 'costat' }), ...directes(GE), ...ambTipus(GE)];
    // repàs i enunciat fix amb filtre (com eines/banc-errors.mjs)
    for (let i = 0; i < 4; i++) xs.push(segur(() => E.exempleSessio(i, { base: 55, nivell: 2, noerrors: false, banc, repas: ['SIGNE_TRANSPOSAR', 'CALCUL'] })));
    const e0 = GE.T.linia([GE.T.X(4), GE.T.N(3)], [GE.T.N(23)]);
    for (let s = 1; s <= 6; s++) xs.push(segur(() => GE.generaExemple({ llavor: s, nivell: 1, errades: 1, e0, filtre: c => c.id === 'OPERACIO_INVERSA' })));
    empremtes.equacions = sha(xs);
}
{
    const xs = [...sessions(P), ...directes(GP), ...ambTipus(GP)];
    for (let i = 0; i < 4; i++) xs.push(segur(() => P.exempleSessio(i, { base: 55, nivell: 2, noerrors: false, repas: ['ESQUERRA_DRETA', 'SIGNE_PRODUCTE'] })));
    const { N, it } = GP.T;
    const e0 = [it('+', N(20)), it('−', N(3)), it('+', N(4)), it('·', N(5))];
    for (let s = 1; s <= 6; s++) xs.push(segur(() => GP.generaExemple({ llavor: s, nivell: 1, errades: 1, e0, filtre: c => c.id === 'ESQUERRA_DRETA' })));
    empremtes.prioritat = sha(xs);
}
{
    const xs = [...sessions(F, { banc: bancF }), ...sessions(F, { banc: bancF, negatius: true }), ...directes(GF, [{}, { negatius: true }]), ...ambTipus(GF)];
    for (let i = 0; i < 4; i++) xs.push(segur(() => F.exempleSessio(i, { base: 55, nivell: 2, noerrors: false, banc: bancF, repas: ['PRODUCTE_EN_CREU'] })));
    empremtes.fraccions = sha(xs);
}

if (process.argv.includes('--mostra')) console.log(JSON.stringify(empremtes, null, 4));
for (const [act, h] of Object.entries(empremtes)) ok(h === EMPREMTES[act], `${act}: els exemples han canviat (empremta ${h}, desada ${EMPREMTES[act]})`);
informe('empremta');
