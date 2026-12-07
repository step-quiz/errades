// tests/motor.test.js — les peces comunes del motor (auditoria 2: C1, C2, C3, C4, P12).
import { ok, informe } from './lib.js';
import { esc, menys, llista } from '../js/motor/util.js';
import { NIVELLS, capcalera } from '../js/motor/nivells.js';
import { termesEquivocats, triaPerTipus, tipusSessio, notaCompensades, problemesErrada, evitaLinia } from '../js/motor/exemple.js';
import { llavorExercici } from '../js/motor/activitat.js';
import { creaAtzar } from '../js/motor/atzar.js';
import { fm } from '../js/motor/llibreta.js';

// util
ok(esc(`<a href="x">l'u & d</a>`) === '&lt;a href=&quot;x&quot;&gt;l&#39;u &amp; d&lt;/a&gt;', 'esc');
ok(menys(-3) === '−3' && menys(4) === '4' && menys(0) === '0', 'menys');
ok(fm('({2|3} + 1) · {(1)|2}') === '<span class="pg">(</span><span class="fr"><span>2</span><span>3</span></span> + 1<span class="pg">)</span> · <span class="fr"><span>(1)</span><span>2</span></span>', 'fm: parèntesis de fora de les fraccions en span.pg (M11)');
ok(llista(['a', 'b', 'c']) === 'a, b i c' && llista(['a']) === 'a' && llista([], 'res') === 'res', 'llista «a, b i c»');

// C2 i P12: una sola taula; la capçalera
for (const act of ['equacions', 'prioritat', 'fraccions']) for (let n = 1; n <= 5; n++) ok(NIVELLS[act][n] && NIVELLS[act][n].index && NIVELLS[act][n].errades, `etiquetes ${act} ${n}`);
ok(!JSON.stringify(NIVELLS).includes('advertir'), "cap etiqueta diu «sense advertir-ho» (el David: «sense dir-ho»)");
ok(capcalera('equacions', 1, false) === 'Nivell 1 · una errada, sense parèntesis', 'capçalera nivell 1');
ok(capcalera('equacions', 4, false) === 'Nivell 4 · dues errades', 'capçalera nivell 4');
ok(capcalera('equacions', 1, true) === 'Nivell 1 · sense parèntesis · pot ser que no hi hagi cap errada', 'P12: amb noerrors no es diu quantes errades hi ha');
ok(capcalera('equacions', 4, true) === 'Nivell 4 · pot ser que no hi hagi cap errada', 'P12: nivell 4 amb noerrors');
// B1 (auditoria integral, 7/12/2026): els nivells 3 i 5 no diuen quantes errades hi ha, ni a la capçalera
for (const act of ['equacions', 'prioritat', 'fraccions'])
    for (const n of [3, 5]) {
        ok(capcalera(act, n, false) === `Nivell ${n} · no et diem quantes errades hi ha`, `B1: capçalera ${act} ${n}`);
        ok(capcalera(act, n, true) === `Nivell ${n} · no et diem quantes errades hi ha · pot ser que no hi hagi cap errada`, `B1: capçalera ${act} ${n} amb noerrors`);
    }
ok(capcalera('prioritat', 2, false) === 'Nivell 2 · una errada, amb parèntesis o potències', 'capçalera prioritat 2');
ok(capcalera('fraccions', 2, false) === 'Nivell 2 · una errada, amb parèntesis o nombres enters', 'capçalera fraccions 2 (A10, el David 29/11/2026)');
for (const act of ['equacions', 'prioritat', 'fraccions']) for (let n = 1; n <= 5; n++) ok(!/errades?,|una errada ·|dues errades ·/.test(capcalera(act, n, true)), `P12: ${act} ${n} amb noerrors no compta errades`);

// C3: la bastida comuna
const t = termesEquivocats(['=', '2', '+', '5'], ['=', '2', '+', '3']);
ok(t.terme === 3 && t.termes.length === 1 && t.termes[0] === 3, 'termesEquivocats: un terme');
ok(termesEquivocats(['a', '=', 'b'], ['c', '=', 'd'], [2]).terme === 2, 'termesEquivocats: la marca mana');
// P2: tots els tipus valen igual, encara que un tingui moltes més injeccions possibles; la preferència mana
const r = creaAtzar(7);
const compta = { a: 0, b: 0 };
const cs = [{ id: 'a', j: 1 }, { id: 'a', j: 1 }, { id: 'a', j: 2 }, { id: 'a', j: 2 }, { id: 'b', j: 3 }];
for (let i = 0; i < 4000; i++) compta[triaPerTipus(r, cs).id]++;
ok(Math.abs(compta.a - compta.b) < 300, `triaPerTipus: pesos iguals per tipus (${compta.a}/${compta.b})`);
ok(triaPerTipus(r, cs, ['c', 'b']).id === 'b', 'triaPerTipus: el primer preferit que es pot aplicar');
// P2: la baralla de la sessió: cap tipus repetit fins que no han sortit tots
const baralla = ['A', 'B', 'C', 'D', 'E'];
ok([0, 1, 2].every(v => new Set(baralla.map((t, k) => tipusSessio(99, v * 5 + k, baralla))).size === 5), 'tipusSessio: cada volta, tots els tipus un cop');
ok(tipusSessio(99, 3, []) === null, 'tipusSessio sense tipus');
ok(/^El resultat \$7\$ és correcte, .* el càlcul és incorrecte, encara que doni el resultat correcte per casualitat\.$/.test(notaCompensades(7, { art: 'el resultat', adj: 'correcte' }, { art: 'el càlcul', adj: 'incorrecte' })), 'notaCompensades');
ok(problemesErrada(1, { perque: [['a', true], ['b', false], ['c', false]], opcions: [['x', true], ['y', false], ['z', false]], bona: 'x' }).length === 0, 'problemesErrada: bo');
ok(problemesErrada(1, { perque: [['a', true], ['a', false], ['c', false]], opcions: [['x', true], ['y', false]], bona: 'y' }).length === 4, 'problemesErrada: quatre problemes');

// C1
ok(llavorExercici(5, 2) === 5 + 2 * 7919 && llavorExercici(4294967295, 1) === (4294967295 + 7919) >>> 0, 'llavorExercici');

// P1 (auditoria 3): el text de la solució correcta
{
    const { textSolucio } = await import('../js/motor/llibreta.js');
    ok(textSolucio('equacions', 'x = −{2|5}') === 'La solució correcta és $x = −{2|5}$.', 'P1: equacions');
    ok(textSolucio('prioritat', '8') === 'El resultat correcte és $8$.', 'P1: prioritat');
    ok(textSolucio('fraccions', '{67|21}') === 'El resultat correcte és ${67|21}$.', 'P1: fraccions');
}
// U2: evitaLinia només descarta la primera errada, a les línies de la taula, abans del límit, i no els tipus fixos
{
    const taula = { 2: { 1: { 1: 1 } }, fixos: ['DENOMINADORS'] };
    let crides = 0;
    const r = () => (crides++, 0.5);
    const o = { k: 0, intent: 0, forma: 2, errades: 1 };
    ok(evitaLinia(r, { id: 'CALCUL', j: 1 }, o, taula, 10) === true, 'U2: línia de la taula');
    ok(evitaLinia(r, { id: 'DENOMINADORS', j: 1 }, o, taula, 10) === false, 'U2: tipus fix');
    ok(evitaLinia(r, { id: 'CALCUL', j: 1 }, { ...o, k: 1 }, taula, 10) === false, 'U2: només la primera errada');
    ok(evitaLinia(r, { id: 'CALCUL', j: 1 }, { ...o, intent: 10 }, taula, 10) === false, 'U2: passat el límit');
    ok(evitaLinia(r, { id: 'CALCUL', j: 2 }, o, taula, 10) === false && evitaLinia(r, { id: 'CALCUL', j: 1 }, { ...o, forma: 1 }, taula, 10) === false, 'U2: fora de la taula');
    ok(crides === 1, `U2: l'atzar només es fa servir amb p > 0 (${crides} crides)`);
}
informe('motor');
