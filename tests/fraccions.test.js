// tests/fraccions.test.js — el generador d'operacions amb fraccions (js/fraccions/generador.js).
import * as gen from '../js/fraccions/generador.js';
import { exempleGenerat } from '../js/motor/activitat.js';
import { escrivible, valorFitxa } from '../js/motor/escriure.js';
import { ok, igual, informe } from './lib.js';

const { generaExemple, valida, perPagina, valor, resol, text, fitxes, REGLES, T, creaAtzar, versemblant, DESACTIVADES, TIPUS_PER_FORMA, igualQ } = gen;
const { F, En, Pa, it } = T;
const L = (...items) => items.map(([o, x]) => it(o, Array.isArray(x) ? F(...x) : typeof x === 'number' ? En(x) : x));

// Valor i procediment (A3–A7)
igual(valor(L([null, [1, 2]], ['+', [2, 3]], ['·', [3, 4]])), { n: 1, d: 1 }, '1/2 + 2/3 · 3/4 = 1');
igual(valor(L([null, [3, 4]], [':', [2, 5]])), { n: 15, d: 8 }, '3/4 : 2/5 = 15/8');
const passos = (E, o) => resol(E, o).map(p => text(p.E));
igual(passos(L([null, [5, 6]], ['−', [1, 4]], ['·', [2, 3]])), ['{5|6} − {1 · 2|4 · 3}', '{5|6} − {2|12}', '{5|6} − {1|6}', '{4|6}', '{2|3}'], 'A3, A4, A6: el producte escrit, simplificar, mateix denominador');
igual(passos(L([null, [3, 4]], [':', Pa(L([null, [1, 2]], ['+', [1, 4]]))])), ['{3|4} : ({2|4} + {1|4})', '{3|4} : {3|4}', '{3|4} · {4|3}', '{3 · 4|4 · 3}', '{12|12}', '1'], 'A5: girar la segona fracció és una línia pròpia');
igual(passos(L([null, [1, 4]], ['+', [5, 6]])), ['{3|12} + {10|12}', '{13|12}'], 'A3: comú denominador i després els numeradors');
igual(passos(L([null, 2], ['+', [1, 4]]), { enter: true }), ['{2|1} + {1|4}', '{8|4} + {1|4}', '{9|4}'], 'A7: a vegades escriu l\'enter com a {n|1}');
igual(passos(L([null, 2], ['+', [1, 4]]), { enter: false }), ['{8|4} + {1|4}', '{9|4}'], 'A7: i a vegades l\'opera directament');
igual(passos(L([null, 3], ['·', [2, 5]])), ['{3 · 2|5}', '{6|5}'], 'A7: un enter per una fracció');
igual(fitxes(L([null, [1, 4]], ['+', [5, 6]]), true), ['{1|4}', '+ {5|6}'], "les fitxes de l'enunciat, sense «=»");

// Cada regla, amb l'exemple de l'artifact
const fa = (id, E, o = {}) => {
    const res = REGLES[id].fes(E, creaAtzar(1), o);
    return res ? text(res.E) : null;
};
igual(fa('SUMA_NUM_DEN', L([null, [1, 4]], ['+', [5, 6]])), '{6|10}', 'E1: 1/4 + 5/6 → 6/10');
igual(fa('SUMA_DENOMINADORS', L([null, [3, 10, true]], ['+', [5, 10, true]])), '{8|20}', 'E2: 3/10 + 5/10 → 8/20');
igual(fa('NUMERADORS_IGUALS', L([null, [1, 4]], ['+', [5, 6]])), '{1|12} + {5|12}', 'E3: 1/4 + 5/6 → 1/12 + 5/12');
igual(fa('PRODUCTE_EN_CREU', L([null, [2, 3]], ['·', [9, 4]])), '{2 · 4|3 · 9}', 'E7: 2/3 · 9/4 → {2 · 4|3 · 9}');
igual(fa('PRODUCTE_DENOMINADOR_IGUAL', L([null, [3, 5]], ['·', [2, 5]])), '{3 · 2|5}', 'E8: 3/5 · 2/5 → {3 · 2|5}');
igual(fa('DIVISIO_SENSE_INVERSA', L([null, [3, 4]], [':', [2, 5]])), '{3|4} · {2|5}', 'E9 (R2): 3/4 : 2/5 → 3/4 · 2/5');
igual(fa('INVERTEIX_PRIMERA', L([null, [3, 4]], [':', [2, 5]])), '{4|3} · {2|5}', 'E10 (R3): 3/4 : 2/5 → 4/3 · 2/5');
igual(fa('DIVISIO_DENOMINADOR_IGUAL', L([null, [6, 7]], [':', [3, 7]])), '{2|7}', 'E11: 6/7 : 3/7 → 2/7');
igual(fa('ENTER_DALT_I_BAIX', L([null, 3], ['·', [2, 5]])), '{3 · 2|3 · 5}', 'E12: 3 · 2/5 → {3 · 2|3 · 5}');
igual(fa('ENTER_AL_NUMERADOR', L([null, 2], ['+', [1, 3]])), '{3|3}', 'E13: 2 + 1/3 → 3/3');
igual(fa('ESQUERRA_DRETA', L([null, [1, 2]], ['+', [2, 3]], ['·', [3, 4]])), '{7|6} · {3|4}', 'E15: 1/2 + 2/3 · 3/4 → 7/6 · 3/4');
igual(fa('RESTA_NEGATIVA', L([null, [4, 9]], ['−', [7, 9]])), '{3|9}', 'E17 (preparada): 4/9 − 7/9 → 3/9');
igual(fa('SUMA_NUM_DEN', L([null, [1, 4]], ['−', [1, 6]])), null, 'E1: només amb sumes');
igual(fa('SUMA_DENOMINADORS', L([null, [1, 4]], ['+', [5, 6]])), null, 'E2: només amb el mateix denominador');
igual(fa('PRODUCTE_DENOMINADOR_IGUAL', L([null, [2, 3]], ['·', [9, 4]])), null, 'E8: només amb el mateix denominador');
igual(fa('DIVISIO_DENOMINADOR_IGUAL', L([null, [5, 7]], [':', [3, 7]])), null, 'E11: només si els numeradors es divideixen');
igual(fa('INVERTEIX_PRIMERA', L([null, [3, 4]], [':', [3, 4]])), null, 'E10: no si la divisió val 1 (girar la primera donaria el mateix)');
igual(fa('ESQUERRA_DRETA', L([null, [1, 2]], ['−', [2, 3]], ['·', [3, 4]])), null, 'E15: no si la resta donaria negatiu (A2)');
igual(fa('PRODUCTE_EN_CREU', L([null, [1, 2]], ['+', Pa(L([null, [2, 3]], ['·', [9, 4]]))])), '{1|2} + {2 · 4|3 · 9}', 'E7: també dins d\'un parèntesi');

// Les frases: les falses no diuen res fals dels nombres (condicions de l'artifact)
const fr = (id, E) => gen.frasesPerque(id, REGLES[id].fes(E, creaAtzar(1)).dades);
ok(!fr('NUMERADORS_IGUALS', L([null, [1, 2]], ['+', [1, 3]])).dolentes.some(t => /multiplicar \$1\$ per \$3\$/.test(t)), 'E3-7: no surt si el m.c.m. és el producte');
ok(fr('NUMERADORS_IGUALS', L([null, [1, 4]], ['+', [5, 6]])).dolentes.includes('Ha canviat els denominadors per $12$, però havia de multiplicar $1$ per $6$ i $5$ per $4$.'), 'E3-7: surt si el m.c.m. no és el producte');
ok(!fr('PRODUCTE_EN_CREU', [it(null, F(3, 4)), it('·', F(2, 1, true))]).dolentes.some(t => /havia de fer això/.test(t)), 'E7-6: no surt si el segon denominador és 1');
ok(!fr('DIVISIO_SENSE_INVERSA', L([null, [1, 4]], [':', [2, 5]])).dolentes.some(t => /més petita/.test(t)), 'R2-5: només si la segona és més petita');
igual(fr('ESQUERRA_DRETA', L([null, [1, 2]], ['+', [2, 3]], ['·', [3, 4]])).bona, 'Ha fet ${1|2} + {2|3}$, però la multiplicació va abans que la suma.', 'C8');
igual(fr('NUMERADORS_IGUALS', L([null, [1, 4]], ['+', [5, 6]])).bona, 'El denominador comú és $12$, però els numeradors de ${1|4}$ i ${5|6}$ han de ser $3$ i $10$.', 'C3, en plural');
igual(fr('NUMERADORS_IGUALS', L([null, [1, 2]], ['+', [1, 4]])).bona, 'El denominador comú és $4$, però el numerador de ${1|2}$ ha de ser $2$.', 'C3, en singular');
igual(fr('PRODUCTE_DENOMINADOR_IGUAL', L([null, [3, 5]], ['·', [2, 5]])).bona, "Ha deixat el denominador $5$, però hauria d'haver escrit $25$.", 'C5');
igual(fr('SUMA_DENOMINADORS', L([null, [3, 10, true]], ['+', [5, 10, true]])).dolentes[1], "S'ha equivocat perquè els denominadors s'han de multiplicar: $10 · 10 = 100$.", 'E2-4, amb «perquè»');
for (const id of Object.keys(REGLES)) ok(typeof REGLES[id].expl === 'function', `${id}: té explicació`);

// Molts exemples de cada forma: vàlids, deterministes, amb el nombre d'errades i tots els tipus de la forma
const vistos = { 1: {}, 2: {} };
const LIMITS = { 1: [4, 6], 2: [5, 8] };
for (const nivell of [1, 2])
    for (const errades of nivell === 1 ? [0, 1] : [0, 1, 2])
        for (let s = 1; s <= 200; s++) {
            let ex;
            try {
                ex = generaExemple({ llavor: s, nivell, errades });
            } catch (e) {
                ok(false, `nivell ${nivell}, ${errades} errades, llavor ${s}: ${e.message}`);
                continue;
            }
            const p = valida(ex);
            ok(p.length === 0, `nivell ${nivell}, llavor ${s}: ${p.join('; ')}`);
            ok(Object.keys(ex.errades).length === errades, `nivell ${nivell}, llavor ${s}: ${errades} errades`);
            const [mn, mx0] = LIMITS[nivell];
            const mx = mx0 + (errades === 2 ? 1 : 0);
            ok(ex.linies.length >= mn && ex.linies.length <= mx, `nivell ${nivell}, llavor ${s}: ${ex.linies.length} línies`);
            const tot = ex.linies.flat().join(' ');
            ok(!(tot.match(/\d+/g) || []).some(n => Number(n) > 99), `llavor ${s}: cap nombre de més de dues xifres (A1)`);
            ok(!/[−-]\d|\{−/.test(tot.replace(/ − /g, ' ')), `llavor ${s}: cap nombre negatiu (A2)`);
            if (nivell === 1) ok(!/\(/.test(ex.linies[0].join(' ')) && ex.linies[0].length === 3, `nivell 1, llavor ${s}: tres fraccions sense parèntesis`);
            if (nivell === 2) ok(/\(/.test(ex.linies[0].join(' ')) || ex.linies[0].some(t => /^\d+$/.test(t)), `nivell 2, llavor ${s}: un parèntesi o un enter`);
            if (s <= 30) igual(perPagina(generaExemple({ llavor: s, nivell, errades })), perPagina(ex), `llavor ${s}: determinista`);
            for (const [j, e] of Object.entries(ex.errades)) {
                vistos[nivell][e.tipus] = (vistos[nivell][e.tipus] || 0) + 1;
                ok(TIPUS_PER_FORMA[nivell].includes(e.tipus), `nivell ${nivell}, llavor ${s}: ${e.tipus} no és de la forma`);
                ok(e.perque.every(o => /^[A-ZÀ-Ú$]/.test(o[0]) && o[0].endsWith('.')), `llavor ${s}: frases amb majúscula i punt`);
                if (escrivible(e, ex.linies[j])) ok(valorFitxa(e.fitxesBona[e.terme]) !== null, `llavor ${s}: terme per escriure llegible`);
            }
        }
for (const f of [1, 2]) for (const t of TIPUS_PER_FORMA[f]) ok(vistos[f][t] > 0, `forma ${f}: no surt mai ${t}`);
for (const t of DESACTIVADES) ok(!vistos[1][t] && !vistos[2][t], `surt la regla desactivada ${t}`);
console.log(`  nivell 1: ${JSON.stringify(vistos[1])}\n  nivell 2: ${JSON.stringify(vistos[2])}`);

// Compensades i sessions dels cinc nivells (amb la baralla de tipus del motor)
let comp = 0;
for (let s = 1; s <= 60; s++) {
    try {
        const c = generaExemple({ llavor: s, nivell: 2, errades: 2, compensades: true });
        ok(valida(c).length === 0 && c.nota && igualQ(valor(c._linies[c._linies.length - 1]), valor(c._linies[0])), `compensades, llavor ${s}`);
        comp++;
    } catch (e) {
        /* n'hi pot haver que no en tinguin */
    }
}
ok(comp >= 10, `poques compensades possibles: ${comp} de 60`);
for (const nivell of [1, 2, 3, 4, 5])
    for (const noerrors of [false, true])
        for (let i = 0; i < 25; i++) {
            const ex = exempleGenerat(gen, nivell, noerrors, 700 * nivell, i);
            ok(ex.activitat === 'fraccions' && ex.linies[1][0] === '=' && !ex._linies, `sessió nivell ${nivell}, exemple ${i}`);
        }
// La baralla aconsegueix cada tipus que demana
for (const f of [1, 2])
    for (const t of TIPUS_PER_FORMA[f]) {
        const ex = generaExemple({ llavor: 99, nivell: f, errades: 1, tipus: t });
        igual(Object.values(ex.errades)[0].tipus, t, `forma ${f}: es pot demanar ${t}`);
    }

// Versemblança (A8): qui ja ha multiplicat bé dues fraccions no multiplica en creu després
{
    const E0 = L([null, [2, 3]], ['·', [9, 4]], ['+', Pa(L([null, [1, 5]], ['·', [3, 7]]))]);
    const ls = [E0, ...resol(E0).map(p => p.E)];
    const j = ls.findIndex((E, i) => i > 1 && REGLES.PRODUCTE_EN_CREU.fes(E, creaAtzar(1)) && i);
    ok(j < 0 || !versemblant('PRODUCTE_EN_CREU', ls, j + 1), 'versemblança: després d\'un producte ben fet, no en creu');
    ok(versemblant('PRODUCTE_EN_CREU', [E0, E0], 1), 'versemblança: sense cap pas anterior, la regla es pot aplicar');
}

// Les línies correctes (L1, R5): el text diu el pas
{
    const ex = generaExemple({ llavor: 1, nivell: 1, errades: 0, e0: L([null, [5, 6]], ['−', [1, 4]], [':', [2, 3]]) });
    const t = Object.values(ex.correctes);
    ok(t.some(x => x.startsWith('Aquesta línia és correcta: ha multiplicat per la inversa de ${2|3}$')), 'R5-1: la inversa');
    ok(t.some(x => x === 'Aquesta línia és correcta: ha multiplicat els numeradors entre si i els denominadors entre si.'), 'L1-3: el producte');
    ok(t.some(x => /ha reduït les fraccions a comú denominador/.test(x)), 'L1-1: comú denominador');
    ok(t.some(x => /i el denominador no canvia\.$/.test(x)), 'L1-2: els numeradors');
}

// D1 (el David, 30/11/2026): la línia correcta amb un decimal, {15|30} = {7,5|15}, només als nivells 3 i 5
{
    const { exempleSessio } = await import('../js/fraccions/pagina.js');
    const val = s => {
        const m = /\{([\d,]+)\|(\d+)\}/.exec(s);
        return m ? Number(m[1].replace(',', '.')) / Number(m[2]) : null;
    };
    let amb = 0;
    for (const nivell of [1, 2, 3, 4, 5])
        for (let i = 0; i < 300; i++) {
            const ex = exempleSessio(i, { base: 31, nivell, noerrors: true, banc: [] });
            if (!ex.decimal) continue;
            amb++;
            const j = ex.decimal;
            ok(nivell === 3 || nivell === 5, `D1: només als nivells 3 i 5 (nivell ${nivell})`);
            ok(!ex.errades[j] && !ex.errades[j + 1], `D1: la línia decimal i la següent són correctes (exercici ${i})`);
            ok(/^Aquesta línia és correcta: \$\{\d+,5\|\d+\}\$ val el mateix que \$\{\d+\|\d+\}\$\.$/.test(ex.correctes[j]), `D1: text de la línia decimal (${ex.correctes[j]})`);
            ok(/dividint entre \$\d+(,5)?\$\.$/.test(ex.correctes[j + 1]), `D1: text de la simplificació següent (${ex.correctes[j + 1]})`);
            const dec = ex.linies[j].find(f => /\{\d+,5\|/.test(f));
            const abans = ex.linies[j - 1].find((f, k) => f !== ex.linies[j][k]);
            ok(dec && abans && Math.abs(val(dec) - val(abans)) < 1e-12, `D1: la fracció decimal val el mateix (${abans} → ${dec})`);
            ok(ex.linies.every((l, k) => k === 0 || l[0] === '='), 'D1: totes les línies comencen per «=»');
            for (let k = 1; k < ex.linies.length; k++) ok(!!ex.errades[k] || !!ex.correctes[k], `D1: la línia ${k} té errada o text`);
        }
    ok(amb > 10, `D1: prou exemples amb la línia decimal (${amb})`);
    const ex0 = gen.perPagina(gen.generaExemple({ llavor: 3, nivell: 2, errades: 1 }));
    ok(gen.ambDecimal(ex0, () => 0.99) === ex0 || gen.PROPORCIO_DECIMAL === 1, 'D1: amb r() alt i proporció < 1 no canvia res');
}

// Negatius (N1–N4 del David, 30/11/2026): amb negatius=1, exemples vàlids, notació amb el signe davant, els tres tipus nous
{
    const vistosN = {};
    let ambNeg = 0;
    for (const nivell of [1, 2])
        for (let s = 1; s <= 150; s++) {
            const ex = generaExemple({ llavor: s, nivell, errades: 1 + (s % 3 === 0 ? 1 : 0), negatius: true });
            const p = valida(ex);
            ok(!p.length, `negatius, nivell ${nivell}, llavor ${s}: ${p.join('; ')}`);
            const pp = perPagina(ex);
            const tot = JSON.stringify({ ...pp, llavor: 0 });
            ok(!/-\d|\{−|\|−/.test(tot), `negatius, llavor ${s}: el signe va davant de la fracció i és «−» (${(tot.match(/.{15}(-\d|\{−|\|−).{5}/) || [''])[0]})`);
            if (/−\{|−\d/.test(JSON.stringify(pp.linies))) ambNeg++;
            for (const e of Object.values(ex.errades)) vistosN[e.tipus] = (vistosN[e.tipus] || 0) + 1;
            // darrere d'una operació, un negatiu sempre va entre parèntesis
            for (const l of pp.linies) for (const f of l.slice(1)) if (/^[+−·:] −/.test(f)) ok(false, `negatiu sense parèntesis: «${f}»`);
        }
    ok(ambNeg > 150, `negatius: la majoria d'exemples porten algun negatiu (${ambNeg} de 300)`);
    for (const t of ['RESTA_NEGATIVA', 'SIGNE_PRODUCTE', 'MENYS_PER_MENYS']) ok(vistosN[t] > 0, `negatius: surt ${t}`);
    // les regles d'abans no toquen nombres negatius
    ok(fa('SUMA_NUM_DEN', L([null, [-1, 4]], ['+', [5, 6]])) === null, 'les regles d\'abans només amb positius');
    // el pas dels signes i la regla dels signes
    igual(text(resol(L([null, [1, 2]], ['−', [-1, 3]]))[0].E), '{1|2} + {1|3}', 'menys per menys és més (pas propi)');
    igual(text(resol(L([null, [-2, 3]], ['·', [-3, 4]]))[0].E), '{2 · 3|3 · 4}', 'menys per menys en un producte');
    igual(text(resol(L([null, [1, 5]], ['+', [1, 2]], ['·', [-3, 4]]))[0].E), '{1|5} − {1 · 3|2 · 4}', 'el signe del producte s\'ajunta amb la suma');
    igual(text(resol(L([null, [1, 2]], [':', [-3, 4]]))[0].E), '{1|2} · (−{4|3})', 'la inversa d\'una fracció negativa és negativa');
    igual(fa('MENYS_PER_MENYS', L([null, [1, 2]], ['−', [-1, 3]])), '{1|2} − {1|3}', 'N4-3: 1/2 − (−1/3) → 1/2 − 1/3');
    igual(fa('SIGNE_PRODUCTE', L([null, [-2, 3]], ['·', [-3, 4]])), '−{2 · 3|3 · 4}', 'N4-2: (−2/3) · (−3/4) → −{2 · 3|3 · 4}');
    igual(fa('RESTA_NEGATIVA', L([null, [4, 9]], ['−', [7, 9]])), '{3|9}', 'E17 (N4-1): 4/9 − 7/9 → 3/9');
    // sense negatius, cap negatiu
    for (let s = 1; s <= 40; s++) ok(!/−\{|\(−/.test(JSON.stringify(perPagina(generaExemple({ llavor: s, nivell: 2, errades: 1 })).linies)), `sense negatius=1, cap negatiu (llavor ${s})`);
}

informe('fraccions');
