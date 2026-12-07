/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/generacio.js
 * ROL: El que fan igual els generadors de càlcul línia a línia (prioritat d'operacions i operacions amb
 *      fraccions; una activitat nova del mateix estil també): buscar on es pot injectar una errada, el bucle que
 *      prova enunciats fins que en surt un exemple vàlid, muntar l'exemple i validar-lo. Cada activitat només
 *      diu la seva matemàtica, amb una «activitat» de ganxos (vegeu creaGenerador).
 * ARQUITECTURA:
 * - Expressions E = [{ o, x }] (o: null, '+', '−', '·', ':'); cadenes(L), ADD, MUL, nomOp i injecta són comuns.
 * - candidates(A, r, linies, des, ctx): cada línia j ≥ des i cada regla que s'hi pot aplicar (A.permesa), amb la
 *   línia equivocada (regla.fes, l'única que fa servir l'atzar) i les línies que en surten (A.resol).
 * - creaGenerador(A) → generaExemple(o): el bucle d'enunciats (fins a 1500). Crida l'atzar sempre en el mateix ordre
 *   que els generadors d'abans: les mateixes llavors donen els mateixos exemples (tests/empremta.test.js).
 * - construeixExemple(r, A, …): l'objecte de l'exemple (el format de js/motor/llibreta.js) i les opcions de «Per
 *   què?» i «Corregeix-la» de cada errada.
 * - validaCalcul(ex, A, extra): les comprovacions de valida() que són iguals a les dues activitats.
 * DEPENDÈNCIES: js/motor/atzar.js, js/motor/exemple.js.
 * ============================================================================
 */
import { creaAtzar, tria } from './atzar.js';
import { opcionsPerque, opcionsCorregeix, termesEquivocats, NOMS, triaPerTipus, notaCompensades, problemesErrada, evitaLinia } from './exemple.js';

export const ADD = ['+', '−'],
    MUL = ['·', ':'];
/** On comença cada cadena de · i : (la posició del primer factor). */
export const cadenes = L => L.map((t, s) => s).filter(s => s + 1 < L.length && MUL.includes(L[s + 1].o) && (s === 0 || !MUL.includes(L[s].o)));
export const nomOp = o => ({ '·': 'la multiplicació', ':': 'la divisió', '+': 'la suma', '−': 'la resta' })[o];
/** Les línies amb l'errada c: les d'abans, la línia equivocada i les que se'n dedueixen bé. */
export const injecta = (linies, c) => [...linies.slice(0, c.j), c.res.E, ...c.pass.map(p => p.E)];

/**
 * Les injeccions possibles a partir de la línia des. A (l'activitat): regles, permesa(id, linies, j, ctx, forma),
 * fes(regla, abans, r, ctx), resol(E, ctx), valor(E), teValor(v), igual(a, b), dinsMarge(E, ctx, forma).
 * ctx: el que l'activitat ha decidit per a aquest enunciat (a fraccions, opc: enter, negatius).
 */
export function candidates(A, r, linies, des, ctx, forma) {
    const permesa = A.permeses ? A.permeses(ctx, forma) : null;
    const out = [];
    for (let j = Math.max(1, des); j < linies.length; j++) {
        const abans = linies[j - 1],
            v = A.valor(abans);
        for (const [id, regla] of Object.entries(A.regles)) {
            if (!(permesa ? permesa(id, linies, j) : A.permesa(id, linies, j, ctx, forma))) continue;
            const res = A.fes(regla, abans, r, ctx);
            if (!res) continue;
            const pass = A.resol(res.E, ctx);
            if (!pass || A.igual(A.valor(res.E), v) || !A.teValor(A.valor(res.E))) continue;
            if (![res.E, ...pass.map(p => p.E)].every(E => A.dinsMarge(E, ctx, forma))) continue;
            out.push({ j, id, res, pass });
        }
    }
    return out;
}

/**
 * El generador d'una activitat. A, a més del que fa servir candidates():
 * - nom: per al missatge d'error; limits: { 1: [mn, mx], 2: [mn, mx] }; maxFix: el màxim de línies amb un enunciat fix;
 * - enunciat(r, { forma, fix, intent, o }) → { e0, linies, ctx } o null (es prova un altre enunciat);
 * - abandonaCompensades(intent, tipus): true si en aquest intent les errades ja no s'han de compensar;
 * - parellsPerTipus: a les compensades, primer el tipus de la carta (o d'un preferit), després el parell;
 * - evita, limitEvita: les línies on la primera errada no ha de caure gaire sovint (evitaLinia, a exemple.js);
 * - construeix(r, { llavor, nivell, e0, linies, marques, compensades, ctx, resolucio }) i valida(ex); resolucio: les línies
 *   de l'enunciat resolt bé, abans de posar-hi les errades (l'informe les ensenya al costat de les de l'alumne).
 */
export function creaGenerador(A) {
    return function generaExemple(o) {
        const { llavor, nivell = 1, errades = 1, compensades = false, e0: fix = null, filtre = null, tipus = null, prefereix = [] } = o;
        const r = creaAtzar(llavor);
        const forma = nivell === 2 ? 2 : 1;
        // amb un enunciat fix (eines del banc i del banc d'errades), el nombre de línies és el que surti
        const [mn, mx0] = fix ? [2, A.maxFix] : A.limits[forma];
        const mx = mx0 + (errades === 2 ? 1 : 0); // amb dues errades, una línia més
        for (let intent = 0; intent < 1500; intent++) {
            const en = A.enunciat(r, { forma, fix, intent, o });
            if (!en) continue;
            const { e0, ctx } = en;
            let linies = en.linies;
            const cs = (ls, des) => candidates(A, r, ls, des, ctx, forma);
            const marques = [];
            let ok = true;
            const passa = c => !filtre || filtre(c);
            const fuig = (c, k) => evitaLinia(r, c, { k, intent, forma, errades }, A.evita, A.limitEvita);
            // tipus: la primera errada ha de ser d'aquest tipus (la meitat dels intents); prefereix: per a les altres, els
            // tipus preferits, en ordre (les cartes que vénen de la baralla de la sessió)
            const vol = k => c => !tipus || k > 0 || intent >= 750 || c.id === tipus;
            const comp = compensades && errades === 2 && !A.abandonaCompensades(intent, tipus);
            if (comp) {
                const parells = [];
                for (const c1 of cs(linies, 1).filter(passa).filter(vol(0))) {
                    const l1 = injecta(linies, c1);
                    for (const c2 of cs(l1, c1.j + 1).filter(passa)) {
                        const l2 = injecta(l1, c2);
                        if (A.igual(A.valor(l2[l2.length - 1]), A.valor(e0))) parells.push([c1, c2, l2]);
                    }
                }
                if (!parells.length) continue;
                let triats = parells;
                if (A.parellsPerTipus) {
                    const ids = [...new Set(parells.map(p => p[0].id))];
                    const id = [tipus, ...prefereix].find(t => ids.includes(t)) || tria(r, ids);
                    triats = parells.filter(p => p[0].id === id);
                }
                const [c1, c2, l2] = tria(r, triats);
                if (fuig(c1, 0)) continue;
                marques.push(c1, c2);
                linies = l2;
            } else {
                for (let k = 0; k < errades; k++) {
                    const des = marques.length ? marques[marques.length - 1].j + 1 : 1;
                    let c = cs(linies, des).filter(passa).filter(vol(k));
                    if (k === errades - 1) c = c.filter(x => injecta(linies, x).length >= mn && injecta(linies, x).length <= mx);
                    if (!c.length) {
                        ok = false;
                        break;
                    }
                    const tri = triaPerTipus(r, c, prefereix);
                    if (fuig(tri, k)) {
                        ok = false;
                        break;
                    }
                    marques.push(tri);
                    linies = injecta(linies, tri);
                }
            }
            if (!ok || linies.length < mn || linies.length > mx) continue;
            if (!comp && errades === 2 && A.igual(A.valor(linies[linies.length - 1]), A.valor(e0))) continue;
            // compensades: si de debò es compensen; demanades: el que es va demanar (la prioritat ho fa servir)
            const ex = A.construeix(r, { llavor, nivell, e0, linies, marques, compensades: comp, demanades: compensades, ctx, resolucio: en.linies });
            if (A.valida(ex).length === 0) return ex;
        }
        throw new Error(`No s'ha pogut generar cap exemple de ${A.nom} (llavor ${llavor}, nivell ${nivell})`);
    };
}

/**
 * L'objecte de l'exemple. A: activitat, fitxes(E, enunciat), textLinia(E), solucio (text), errada(c) →
 * { bona, frases: { bona, dolentes }, expl, admet, alternatives, retoca }, correcta(i) → el text de la línia bona i.
 * L'atzar: el nom de l'alumne, i de cada errada les opcions de «Per què?» i després les de «Corregeix-la».
 */
export function construeixExemple(r, A, { llavor, nivell, linies, marques, resolucio }) {
    const ex = {
        activitat: A.activitat,
        llavor,
        nivell,
        alumne: tria(r, NOMS),
        linies: linies.map((E, i) => A.fitxes(E, i === 0)),
        errades: {},
        correctes: {},
        nota: null,
        solucio: A.solucio,
        resolucio: resolucio.map((E, i) => A.fitxes(E, i === 0)),
        _linies: linies,
    };
    for (const c of marques) {
        const e = A.errada(c);
        const bonaF = A.fitxes(e.bona),
            malF = A.fitxes(linies[c.j]);
        const { terme, termes } = termesEquivocats(malF, bonaF);
        const perque = opcionsPerque(r, e.frases.bona, e.frases.dolentes);
        const opcions = opcionsCorregeix(r, { bona: e.bona, mala: linies[c.j], text: A.textLinia, admet: e.admet, alternatives: e.alternatives, retoca: e.retoca });
        ex.errades[c.j] = {
            tipus: c.id,
            terme,
            ...(termes.length > 1 ? { termes } : {}),
            expl: e.expl,
            bona: A.textLinia(e.bona),
            fitxesBona: bonaF,
            perque,
            opcions,
        };
    }
    for (let i = 1; i < linies.length; i++) if (!ex.errades[i]) ex.correctes[i] = A.correcta(i);
    return ex;
}

/** La nota de les errades compensades d'un càlcul (prioritat i fraccions). */
export const notaCalcul = solucio => notaCompensades(solucio, { art: 'el resultat', adj: 'correcte' }, { art: 'el càlcul', adj: 'incorrecte' });

/**
 * Les comprovacions comunes d'un exemple de càlcul. A: valor(E), teValor(v), igual(a, b), etapa(E), textLinia(E);
 * textos: { senseValor: i => …, final: … }; extra(i): problemes de més de la línia i (o []).
 */
export function validaCalcul(ex, A) {
    const p = [];
    const ls = ex._linies;
    if (!ls || ls.length < 3) return ['massa poques línies'];
    const err = Object.keys(ex.errades).map(Number);
    if (err.includes(0)) p.push("l'enunciat no pot ser una errada");
    if (ex.linies[0].includes('=')) p.push("l'enunciat no porta «=»");
    for (let i = 0; i < ls.length; i++) if (!A.teValor(A.valor(ls[i]))) p.push(A.textos.senseValor(i));
    for (let i = 1; i < ls.length; i++) {
        if (ex.linies[i][0] !== '=' || ex.linies[i].filter(t => t === '=').length !== 1) p.push(`línia ${i}: ha de començar per un sol «=»`);
        const igual = A.igual(A.valor(ls[i - 1]), A.valor(ls[i]));
        if (err.includes(i) && igual) p.push(`línia ${i}: marcada com a errada però té el mateix valor que l'anterior`);
        if (!err.includes(i) && !igual) p.push(`línia ${i}: no té el mateix valor que l'anterior però no està marcada`);
        if (!err.includes(i) && !ex.correctes[i]) p.push(`línia ${i}: falta el text de per què és correcta`);
        if (A.extra) p.push(...A.extra(ls, i));
    }
    if (A.etapa(ls[ls.length - 1]) !== null) p.push(A.textos.final);
    for (const [j, e] of Object.entries(ex.errades)) {
        p.push(...problemesErrada(j, e));
        if (e.expl.includes(e.bona) || e.expl.includes('$' + e.bona.slice(2) + '$')) p.push(`errada ${j}: l'explicació ja diu com havia de quedar la línia`);
        if (!(e.terme >= 1 && e.terme < ex.linies[j].length)) p.push(`errada ${j}: terme equivocat fora de lloc`);
    }
    const tot = JSON.stringify({ ...ex, _linies: undefined });
    if (/undefined|NaN|Infinity|\[object|null\)/.test(tot)) p.push('hi ha textos amb undefined, NaN o [object');
    return p;
}
