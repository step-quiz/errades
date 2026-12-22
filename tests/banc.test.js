// tests/banc.test.js — els exemples revisats de data/banc.json estan ben formats.
import fs from 'node:fs';
import { encaixaBanc } from '../js/equacions/nivells.js';
import { DESACTIVADES } from '../js/equacions/generador.js';
import { escrivible, valorFitxa } from '../js/motor/escriure.js';
import { ok, informe } from './lib.js';
import { encaixaBanc as encaixaMotor } from '../js/motor/banc.js';
import { DESACTIVADES as DESACT_FR } from '../js/fraccions/generador.js';
import { exempleSessio as sessioFr } from '../js/fraccions/pagina.js';
import { exempleSessio as sessioEq } from '../js/equacions/pagina.js';

const banc = JSON.parse(fs.readFileSync(new URL('../data/banc.json', import.meta.url), 'utf8')).exemples;
const tipus = Object.keys(JSON.parse(fs.readFileSync(new URL('../data/errors.json', import.meta.url), 'utf8')));
ok(Array.isArray(banc), 'data/banc.json té una llista «exemples»');
const ids = new Set();
for (const ex of banc) {
    const id = ex.banc || '?';
    ok(!ids.has(id), `${id}: identificador repetit`);
    ids.add(id);
    ok(ex.linies.every(l => l.filter(t => t === '=').length === 1), `${id}: cada línia ha de tenir un «=»`);
    const errs = Object.keys(ex.errades).map(Number);
    ok(!errs.includes(0), `${id}: l'enunciat no pot ser una errada`);
    for (let i = 1; i < ex.linies.length; i++)
        if (!errs.includes(i)) ok(/^(Aquesta línia (ja )?és correcta|En aquesta línia (no hi ha cap errada|tots els càlculs són correctes))/.test(ex.correctes[i] || ''), `${id}: falta el text de la línia ${i}`);
    for (const [j, e] of Object.entries(ex.errades)) {
        ok(tipus.includes(e.tipus), `${id}: tipus desconegut ${e.tipus}`);
        ok(e.perque.length === 3 && e.perque.filter(o => o[1]).length === 1, `${id}: «Per què?» amb 3 frases i una de certa`);
        ok(e.opcions.length === 3 && e.opcions.filter(o => o[1]).length === 1 && e.opcions.find(o => o[1])[0] === e.bona, `${id}: «Corregeix-la» amb la bona entre 3`);
        ok(e.terme >= 0 && ex.linies[j][e.terme] !== '=', `${id}: terme equivocat fora de lloc`);
        ok(Array.isArray(e.fitxesBona), `${id}: falten les fitxes de la línia bona`);
        if (escrivible(e, ex.linies[j])) ok(valorFitxa(e.fitxesBona[e.terme]) !== null, `${id}: el terme bo no es pot llegir`);
        ok(!e.expl.includes(e.bona), `${id}: l'explicació no pot dir la línia bona`);
    }
    // els exemples d'una regla desactivada (enquesta, 28/11/2026) no surten a cap nivell; els altres, almenys a un
    const desactivat = Object.values(ex.errades).some(e => DESACTIVADES.includes(e.tipus));
    ok([1, 2, 3, 4, 5].some(n => encaixaBanc(ex, n, true)) !== desactivat, `${id}: ${desactivat ? 'és d\'una regla desactivada i encara surt' : 'no encaixa amb cap nivell'}`);
}
ok(!/undefined|NaN/.test(JSON.stringify(banc)), 'cap text amb undefined o NaN');
console.log(`  ${banc.length} exemples al banc`);

// ---- El banc de fraccions (B1 i B2 del David, 30/11/2026): la mostra M01–M30 aprovada ----
const bancFr = JSON.parse(fs.readFileSync(new URL('../data/banc-fraccions.json', import.meta.url), 'utf8')).exemples;
const tipusFr = Object.keys(JSON.parse(fs.readFileSync(new URL('../data/errors-fraccions.json', import.meta.url), 'utf8')));
ok(Array.isArray(bancFr) && bancFr.length === 30, 'data/banc-fraccions.json: els 30 exemples de la mostra');
const idsFr = new Set(bancFr.map(ex => ex.banc));
ok(idsFr.size === bancFr.length && [...idsFr].every(id => /^mostra-M\d\d$/.test(id)), 'banc de fraccions: identificadors únics mostra-Mnn');
for (const ex of bancFr) {
    const id = ex.banc;
    ok(ex.activitat === 'fraccions' && (ex.nivell === 1 || ex.nivell === 2), `${id}: activitat i forma`);
    const errs = Object.keys(ex.errades).map(Number);
    ok(!errs.includes(0), `${id}: l'enunciat no pot ser una errada`);
    for (let i = 1; i < ex.linies.length; i++) if (!errs.includes(i)) ok(!!ex.correctes[i], `${id}: falta el text de la línia ${i}`);
    for (const e of Object.values(ex.errades)) {
        ok(tipusFr.includes(e.tipus) && !DESACT_FR.includes(e.tipus), `${id}: tipus ${e.tipus}`);
        ok(e.perque.length === 3 && e.perque.filter(o => o[1]).length === 1, `${id}: «Per què?» amb 3 frases i una de certa`);
        ok(e.opcions.length === 3 && e.opcions.filter(o => o[1]).length === 1, `${id}: «Corregeix-la» amb una bona entre 3`);
    }
    ok([1, 2, 3, 4, 5].some(n => encaixaMotor(ex, n, true, DESACT_FR)), `${id}: no encaixa amb cap nivell`);
}
ok(!/undefined|NaN/.test(JSON.stringify(bancFr)), 'banc de fraccions: cap text amb undefined o NaN');
// a la pàgina: més o menys 1 de cada 3, i cap no es repeteix dins d'una sessió (quan s'acaben, la resta surt del generador)
for (const [act, sessio, exemples, desactivades] of [['equacions', sessioEq, banc, DESACTIVADES], ['fraccions', sessioFr, bancFr, DESACT_FR]])
    for (const nivell of [1, 2, 3, 4, 5]) {
        const hiEncaixen = exemples.filter(ex => encaixaMotor(ex, nivell, false, desactivades)).length;
        let primers = 0;
        for (let base = 0; base < 60; base++) if (sessio(0, { base: 4242 + 31 * base, nivell, noerrors: false, banc: exemples }).banc) primers++;
        ok(primers > 8 && primers < 32, `${act}, nivell ${nivell}: ${primers} de 60 exercicis del banc (≈ 1 de 3)`);
        const vistos = [];
        for (let i = 0; i < 20; i++) {
            const ex = sessio(i, { base: 4242 + nivell, nivell, noerrors: false, banc: exemples });
            if (ex.banc) vistos.push(ex.banc);
        }
        ok(new Set(vistos).size === vistos.length && vistos.length <= hiEncaixen, `${act}, nivell ${nivell}: cap exemple del banc repetit en una sessió`);
    }
console.log(`  ${bancFr.length} exemples al banc de fraccions`);
informe('banc');
