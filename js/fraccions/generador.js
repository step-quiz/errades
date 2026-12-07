/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/fraccions/generador.js
 * ROL: Generador pur d'exemples d'operacions amb fraccions amb errades: un
 *      alumne fictici calcula una expressió línia a línia, i en una (o dues)
 *      línies aplica una regla errònia; les línies següents es calculen bé a
 *      partir de la línia equivocada. Decisions del David: artifact «Fraccions ·
 *      proposta · Localitza l'errada» (A1–A13, E1–E17, L1, R1–R5; 28–29/11/2026).
 * ARQUITECTURA:
 * - Expressió E = [{ o, x }]: o és null (el primer) o '+', '−', '·', ':'; x és
 *   { k: 'f', n, d, am? } (una fracció tal com està escrita; am = escrita a propòsit
 *   sense simplificar: amplificada, invertida o un enter n/1), { k: 'e', v } (un
 *   enter), { k: 'm', n: [...], d: [...] } (un producte per fer, {2 · 9|3 · 4}, A4)
 *   o { k: 'p', e: E } (un parèntesi, sense parèntesis a dins).
 * - Definició N1: una línia és una errada si no té el mateix valor que l'anterior
 *   (valors racionals exactes, Q).
 * - El procediment de l'alumne (pas), un pas per línia (A3): parèntesi (avança un
 *   pas a dins; si queda una sola fracció, desapareix) → fer els productes escrits
 *   ({2 · 9|3 · 4} → {18|12}) → simplificar els resultats (A6: pel m.c.d., de cop; mai
 *   les fraccions am) → la primera operació de cada cadena de · i : (una divisió es
 *   gira en una línia pròpia, A5: {3|4} : {2|5} → {3|4} · {5|2}; un producte s'escriu
 *   {3 · 5|4 · 2}) → les sumes i les restes: si tots els denominadors són iguals, es
 *   sumen tots els numeradors; si no, es redueix tot al m.c.m. (A3). Un enter, a
 *   vegades (o.enter, A7) s'escriu primer com a {n|1}; si no, s'opera directament.
 * - REGLES: les regles errònies aprovades (fes torna { E, dades } o null) amb
 *   l'explicació (expl) i les frases de «Per què?» (PERQUE), triades pel David.
 * - El format de l'exemple és el de js/prioritat/generador.js (el motor és el mateix).
 * DEPENDÈNCIES: js/motor/atzar.js, js/motor/exemple.js, js/motor/util.js.
 * ============================================================================
 */
import { creaAtzar, enter, tria, barreja } from '../motor/atzar.js';
import { opcionsPerque, opcionsCorregeix, termesEquivocats, NOMS, triaPerTipus, notaCompensades, problemesErrada, perPagina } from '../motor/exemple.js';
import { llista } from '../motor/util.js';

export { perPagina, creaAtzar };

// ---------- Racionals ----------
export const mcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
};
export const mcm = (a, b) => (a / mcd(a, b)) * b;
const Q = (n, d) => {
    if (d === 0) return null;
    const g = mcd(n, d) || 1,
        s = d < 0 ? -1 : 1;
    return { n: (s * n) / g, d: (s * d) / g };
};
const qop = (a, o, b) => {
    if (!a || !b) return null;
    if (o === '+') return Q(a.n * b.d + b.n * a.d, a.d * b.d);
    if (o === '−') return Q(a.n * b.d - b.n * a.d, a.d * b.d);
    if (o === '·') return Q(a.n * b.n, a.d * b.d);
    return b.n === 0 ? null : Q(a.n * b.d, a.d * b.n);
};
export const igualQ = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
const qText = q => (q.d === 1 ? ent(q.n) : fr(q.n, q.d));

// ---------- Expressions ----------
const F = (n, d, am = false) => (am ? { k: 'f', n, d, am: true } : { k: 'f', n, d });
const En = v => ({ k: 'e', v });
// un producte per fer: els factors sempre sense signe; s = −1 si el resultat és negatiu (−{2 · 3|3 · 4}; negatius, N3)
const M = (n, d, s = 1) => (s < 0 ? { k: 'm', n, d, s: -1 } : { k: 'm', n, d });
const Pa = e => ({ k: 'p', e });
const it = (o, x) => ({ o, x });
export const T = { F, En, M, Pa, it };
const ADD = ['+', '−'],
    MUL = ['·', ':'];

// una fracció negativa porta el signe davant: −{2|3} (N3; el numerador del text, sempre sense signe)
const fr = (n, d) => (typeof n === 'number' && n < 0 ? `−{${-n}|${d}}` : `{${n}|${d}}`);
/** Un enter amb el signe menys tipogràfic (−3). */
const ent = v => (v < 0 ? '−' + -v : String(v));
function xTxt(x) {
    if (x.k === 'f') return fr(x.n, x.d);
    if (x.k === 'e') return ent(x.v);
    if (x.k === 'm') return (x.s < 0 ? '−' : '') + fr(x.n.join(' · '), x.d.join(' · '));
    return `(${text(x.e)})`;
}
/** L'oposat d'un nombre (fracció, enter o producte), conservant si era «am». */
const oposat = x => (x.k === 'f' ? { ...x, n: -x.n } : x.k === 'e' ? En(-x.v) : x.k === 'm' ? M(x.n, x.d, x.s < 0 ? 1 : -1) : x);
/** Un nombre negatiu (fracció, enter o producte amb el signe davant). */
const negatiu = x => (x.k === 'f' && x.n < 0) || (x.k === 'e' && x.v < 0) || (x.k === 'm' && x.s < 0);
// darrere d'una operació, un negatiu va entre parèntesis: {1|2} − (−{1|3}) (N3)
const fitxa = (item, k) => (k === 0 ? xTxt(item.x) : negatiu(item.x) ? `${item.o} (${xTxt(item.x)})` : `${item.o} ${xTxt(item.x)}`);
export const text = E => E.map(fitxa).join(' ');
/** Les fitxes d'una línia: l'enunciat (i = 0) sense «=»; les altres, començant per «=». */
export const fitxes = (E, enunciat = false) => (enunciat ? E.map(fitxa) : ['=', ...E.map(fitxa)]);
export const textLinia = E => '= ' + text(E);

const prod = xs => xs.reduce((a, b) => a * b, 1);
function valX(x) {
    if (x.k === 'f') return Q(x.n, x.d);
    if (x.k === 'e') return Q(x.v, 1);
    if (x.k === 'm') return Q((x.s || 1) * prod(x.n), prod(x.d));
    return valor(x.e);
}
/** El valor exacte d'una expressió (Q) amb la prioritat de sempre; null si es divideix per 0. */
export function valor(E) {
    const termes = [];
    for (const { o, x } of E) {
        const v = valX(x);
        if (!v) return null;
        if (o === null || ADD.includes(o)) termes.push([o === '−' ? '−' : '+', v]);
        else {
            const t = termes[termes.length - 1];
            t[1] = qop(t[1], o, v);
            if (!t[1]) return null;
        }
    }
    return termes.reduce((s, [o, v]) => qop(s, o, v), Q(0, 1));
}

// ---------- El procediment de l'alumne ----------
const simplificable = x => x.k === 'f' && !x.am && (x.d === 1 || mcd(x.n, x.d) > 1);
/** L'etapa d'una llista (o de la línia sencera). */
export function etapa(E) {
    if (E.some(i => i.x.k === 'p')) return 'par';
    if (E.some(i => i.x.k === 'm')) return 'calc';
    if (E.some(i => simplificable(i.x))) return 'simp';
    // negatius (N2): un negatiu darrere d'un + o d'un − es treu del parèntesi en una línia pròpia, − (−{1|3}) → + {1|3},
    // un cop calculat i simplificat, i abans de multiplicar i de dividir
    if (E.some((i, k) => k > 0 && ADD.includes(i.o) && negatiu(i.x))) return 'sig';
    if (E.length > 1 && E.some(i => MUL.includes(i.o))) return 'md';
    if (E.length > 1) return 'as';
    return null;
}
/** Els inicis de cadena de · i : (la posició del primer factor de cada cadena). */
const cadenes = L => L.map((t, s) => s).filter(s => s + 1 < L.length && MUL.includes(L[s + 1].o) && (s === 0 || !MUL.includes(L[s].o)));
const simplifica = x => {
    const g = mcd(x.n, x.d);
    return x.d / g === 1 ? En(x.n / g) : F(x.n / g, x.d / g);
};
/** El pas correcte d'una operació de cadena (L[s] o L[s+1]): els ítems que la substitueixen i el que s'ha fet. */
function pasCadena(a, o, b, opc) {
    // un enter que s'opera: a vegades primer s'escriu com a {n|1} (A7)
    if (opc.enter && (a.x.k === 'e' || b.x.k === 'e')) {
        const fe = i => (i.x.k === 'e' ? it(i.o, F(i.x.v, 1, true)) : i);
        return { items: [fe(a), fe(b)], fet: { k: 'ent', vs: [a, b].filter(i => i.x.k === 'e').map(i => i.x.v) } };
    }
    if (o === ':') {
        // la inversa d'una fracció negativa també és negativa: −{3|4} → −{4|3}
        const sg = v => (v < 0 ? -1 : 1);
        if (b.x.k === 'f') return { items: [a, it('·', F(sg(b.x.n) * b.x.d, Math.abs(b.x.n), true))], fet: { k: 'inv', n: b.x.n, d: b.x.d } };
        if (b.x.k === 'e') return { items: [a, it('·', F(sg(b.x.v), Math.abs(b.x.v), true))], fet: { k: 'inv', n: b.x.v, d: 1 } };
        return null;
    }
    const nd = x => (x.k === 'f' ? [[x.n], [x.d]] : [[x.v], []]);
    const [na, da] = nd(a.x),
        [nb, db] = nd(b.x);
    if (!da.length && !db.length) return null; // dos enters: no es fa servir
    const ds = [...da, ...db];
    // la regla dels signes (N4): els factors sense signe i el signe del resultat davant; si el producte va darrere d'un
    // + o d'un −, el signe s'ajunta amb l'operació ({1|5} + {1|2} · (−{3|4}) → {1|5} − {1 · 3|2 · 4})
    const nums = [...na, ...nb],
        s = nums.filter(v => v < 0).length % 2 ? -1 : 1;
    const absN = nums.map(Math.abs);
    const fet = { k: da.length && db.length ? 'prod' : 'prodE', ...(nums.some(v => v < 0) ? { signe: s } : {}) };
    if (s < 0 && ADD.includes(a.o)) return { items: [it(a.o === '+' ? '−' : '+', M(absN, ds))], fet };
    return { items: [it(a.o, M(absN, ds, s))], fet };
}
/** El pas correcte d'un producte amb negatius, amb el signe girat (per a SIGNE_PRODUCTE). */
function producteAmbSigneGirat(a, b) {
    const p = pasCadena(a, '·', b, {});
    if (!p || p.items.length !== 1 || p.items[0].x.k !== 'm') return null;
    const { o, x } = p.items[0];
    // el signe amb què el producte entra a la línia (de l'operació i del davant); l'alumne l'escriu girat
    const correcte = (o === '−' ? -1 : 1) * (x.s || 1);
    if (ADD.includes(a.o)) return it(correcte > 0 ? '−' : '+', M(x.n, x.d));
    return it(a.o, M(x.n, x.d, correcte > 0 ? -1 : 1));
}
/**
 * Un pas d'una llista sense parèntesis. opc: { enter, cadena(L, s) → { items, dades } | undefined } (cadena:
 * per a les regles, que poden canviar una operació de cadena). Torna { L, fets, etapa } o null.
 */
function pasLlista(L, opc = {}) {
    const et = etapa(L);
    if (!et) return null;
    if (et === 'sig') {
        const fets = [];
        const out = L.map((i, k) => {
            if (k === 0 || !ADD.includes(i.o) || !negatiu(i.x)) return i;
            fets.push({ k: 'sig', o: i.o, t: xTxt(i.x) });
            return it(i.o === '+' ? '−' : '+', oposat(i.x));
        });
        return { L: out, fets, etapa: et };
    }
    if (et === 'calc') return { L: L.map(i => (i.x.k === 'm' ? it(i.o, F((i.x.s || 1) * prod(i.x.n), prod(i.x.d))) : i)), fets: [{ k: 'calc' }], etapa: et };
    if (et === 'simp') {
        const fets = [];
        const out = L.map(i => {
            if (!simplificable(i.x)) return i;
            fets.push({ k: 'simp', g: mcd(i.x.n, i.x.d), d: i.x.d });
            return it(i.o, simplifica(i.x));
        });
        return { L: out, fets, etapa: et };
    }
    if (et === 'md') {
        const out = [],
            fets = [];
        const cs = new Set(cadenes(L));
        for (let s = 0; s < L.length; s++) {
            if (!cs.has(s)) {
                out.push(L[s]);
                continue;
            }
            const r = (opc.cadena && opc.cadena(L, s)) || pasCadena(L[s], L[s + 1].o, L[s + 1], opc);
            if (!r) return null;
            out.push(...r.items);
            fets.push(r.fet || { k: 'regla' });
            s++;
        }
        return { L: out, fets, etapa: et };
    }
    // sumes i restes
    if (opc.enter && L.some(i => i.x.k === 'e'))
        return { L: L.map(i => (i.x.k === 'e' ? it(i.o, F(i.x.v, 1, true)) : i)), fets: [{ k: 'ent', vs: L.filter(i => i.x.k === 'e').map(i => i.x.v) }], etapa: et };
    const den = i => (i.x.k === 'f' ? i.x.d : 1);
    const ds = L.map(den);
    if (L.every(i => i.x.k === 'f') && ds.every(d => d === ds[0])) {
        const n = L.reduce((s, i) => s + (i.o === '−' ? -i.x.n : i.x.n), 0);
        return { L: [it(L[0].o, F(n, ds[0]))], fets: [{ k: 'sum', ns: L.map(i => [i.o, i.x.n]), n, d: ds[0] }], etapa: et };
    }
    const m = ds.reduce(mcm, 1);
    const out = L.map(i => {
        const v = i.x.k === 'f' ? i.x.n : i.x.v;
        return den(i) === m && i.x.k === 'f' ? i : it(i.o, F((v * m) / den(i), m, true));
    });
    return { L: out, fets: [{ k: 'red', m }], etapa: et };
}
/** Un parèntesi que ja és una sola fracció o un sol enter desapareix. */
const desfa = E => E.map(t => (t.x.k === 'p' && t.x.e.length === 1 ? it(t.o, t.x.e[0].x) : t));

/** Un pas correcte (o amb opc.cadena, per a les regles). Torna { E, fets, etapa } o null. */
export function pas(E, opc = {}) {
    const et = etapa(E);
    if (!et) return null;
    if (et === 'par') {
        const fets = [];
        const out = [];
        for (const t of E) {
            if (t.x.k !== 'p') {
                out.push(t);
                continue;
            }
            const p = pasLlista(t.x.e, opc);
            if (!p) return null;
            fets.push(...p.fets);
            out.push(it(t.o, Pa(p.L)));
        }
        return { E: desfa(out), fets, etapa: et };
    }
    const p = pasLlista(E, opc);
    return p && { E: p.L, fets: p.fets, etapa: et };
}
/** Tots els passos fins al final (null si alguna cosa no es pot fer o massa passos). */
export function resol(E, opc = {}) {
    const passos = [];
    let cur = E;
    for (let k = 0; k < 25 && etapa(cur); k++) {
        const p = pas(cur, opc);
        if (!p) return null;
        passos.push(p);
        cur = p.E;
    }
    return etapa(cur) ? null : passos;
}

// ---------- Regles errònies ----------
/**
 * Aplica f a la llista activa: la línia sencera o, a l'etapa dels parèntesis, la de dins d'un parèntesi (els altres
 * parèntesis avancen bé). f(L) torna { L, dades } o null.
 */
function aLlista(E, r, opc, f) {
    if (etapa(E) !== 'par') {
        const res = f(E);
        return res && { E: res.L, dades: res.dades };
    }
    const ps = E.map((t, i) => i).filter(i => E[i].x.k === 'p');
    for (const i of barreja(r, ps)) {
        const res = f(E[i].x.e);
        if (!res) continue;
        const out = [];
        for (let k = 0; k < E.length; k++) {
            if (E[k].x.k !== 'p') out.push(E[k]);
            else if (k === i) out.push(it(E[k].o, Pa(res.L)));
            else {
                const p = pasLlista(E[k].x.e, opc);
                if (!p) return null;
                out.push(it(E[k].o, Pa(p.L)));
            }
        }
        return { E: desfa(out), dades: res.dades };
    }
    return null;
}
/** Una regla que canvia una operació de cadena (· o :): la primera on cond(a, o, b) és certa; la resta, bé. */
function aCadena(E, r, opc, canvia) {
    return aLlista(E, r, opc, L => {
        if (etapa(L) !== 'md') return null;
        let dades = null;
        const p = pasLlista(L, {
            ...opc,
            cadena: (L2, s) => {
                if (dades) return undefined;
                const res = canvia(L2[s], L2[s + 1].o, L2[s + 1]);
                if (!res) return undefined;
                dades = res.dades;
                return { items: res.items, fet: { k: 'regla' } };
            },
        });
        return p && dades && { L: p.L, dades };
    });
}
const nomOp = o => ({ '·': 'la multiplicació', ':': 'la divisió', '+': 'la suma', '−': 'la resta' })[o];
const xT = x => (x.k === 'f' ? fr(x.n, x.d) : String(x.v));
const totesF = L => L.every(i => i.x.k === 'f');
// les regles d'abans dels negatius només s'apliquen a nombres positius (les seves frases parlen de positius)
const positiu = x => (x.k === 'f' && x.n > 0) || (x.k === 'e' && x.v > 0);
const totsPositius = L => L.every(i => positiu(i.x));
const nomesSumes = L => L.slice(1).every(i => i.o === '+');

/**
 * Regles que només surten amb nombres negatius (paràmetre negatius=1; N1–N4 del David, 30/11/2026). Sense negatius, el
 * generador no les fa servir (abans de N4, RESTA_NEGATIVA era «desactivada», A2).
 */
export const DESACTIVADES = ['RESTA_NEGATIVA', 'SIGNE_PRODUCTE', 'MENYS_PER_MENYS'];
const actiu = (id, opc) => !DESACTIVADES.includes(id) || !!opc.negatius;
/**
 * P1 (auditoria 2): la probabilitat de buscar un altre enunciat quan la primera errada cau a la línia 1. No val per a
 * DIVISIO_DENOMINADOR_IGUAL, que és rara (cal el mateix denominador i numeradors divisibles) i gairebé sempre és a la línia 1.
 */
export const EVITA_LINIA_1 = 0.85;
/** Quantes vegades l'alumne fictici escriu un enter com a {n|1} abans d'operar-lo (A7). */
export const PROPORCIO_ENTER = 0.5;
/** Els tipus que poden sortir amb cada forma d'enunciat (la baralla de la sessió). Els enters, només a la forma 2. */
const COMUNS = ['SUMA_NUM_DEN', 'SUMA_DENOMINADORS', 'NUMERADORS_IGUALS', 'PRODUCTE_EN_CREU', 'PRODUCTE_DENOMINADOR_IGUAL', 'DIVISIO_SENSE_INVERSA', 'INVERTEIX_PRIMERA', 'DIVISIO_DENOMINADOR_IGUAL', 'ESQUERRA_DRETA'];
export const TIPUS_PER_FORMA = { 1: COMUNS, 2: [...COMUNS, 'ENTER_DALT_I_BAIX', 'ENTER_AL_NUMERADOR'] };
/** La baralla de tipus d'una sessió: amb negatius (N1), també els tres tipus dels negatius. */
export const tipusPer = (forma, o = {}) => (o.negatius ? [...TIPUS_PER_FORMA[forma], ...DESACTIVADES] : TIPUS_PER_FORMA[forma]);

export const REGLES = {
    // E1: 1/4 + 5/6 → 6/10 (Siegler i altres, 2011; Llinares i Sánchez, 1988, error 6)
    SUMA_NUM_DEN: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'as' || !totesF(L) || !nomesSumes(L) || !totsPositius(L)) return null;
                const ds = L.map(i => i.x.d);
                if (ds.every(d => d === ds[0])) return null;
                const ns = L.map(i => i.x.n);
                return { L: [it(L[0].o, F(ns.reduce((a, b) => a + b), ds.reduce((a, b) => a + b)))], dades: { ns, ds } };
            });
        },
        expl: () => "Per sumar fraccions amb denominadors diferents, primer s'han de reduir a comú denominador.",
    },
    // E2: 3/10 + 5/10 → 8/20 (Siegler i altres, 2011; Jordan, Open University)
    SUMA_DENOMINADORS: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'as' || !totesF(L) || !nomesSumes(L) || !totsPositius(L)) return null;
                const d = L[0].x.d;
                if (!L.every(i => i.x.d === d)) return null;
                const ns = L.map(i => i.x.n);
                return { L: [it(L[0].o, F(ns.reduce((a, b) => a + b), d * L.length))], dades: { ns, d, k: L.length } };
            });
        },
        expl: () => 'Quan les fraccions tenen el mateix denominador, se sumen els numeradors i el denominador no canvia.',
    },
    // E3: 1/4 + 5/6 → 1/12 + 5/12 (LUMAT; Llinares i Sánchez, 1988, error 7)
    NUMERADORS_IGUALS: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'as' || !totesF(L) || !totsPositius(L)) return null;
                const ds = L.map(i => i.x.d);
                if (ds.every(d => d === ds[0])) return null;
                const m = ds.reduce(mcm, 1);
                const canviades = L.filter(i => i.x.d !== m).map(i => ({ n: i.x.n, d: i.x.d }));
                return { L: L.map(i => (i.x.d === m ? i : it(i.o, F(i.x.n, m, true)))), dades: { m, ds, canviades, ns: L.map(i => i.x.n) } };
            });
        },
        expl: () => "Quan es canvia el denominador d'una fracció, el numerador s'ha de multiplicar pel mateix nombre.",
    },
    // E7: 2/3 · 9/4 → {2 · 4|3 · 9} (LUMAT)
    PRODUCTE_EN_CREU: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== '·' || a.x.k !== 'f' || b.x.k !== 'f' || !positiu(a.x) || !positiu(b.x)) return null;
                const [p, q, s, t] = [a.x.n, a.x.d, b.x.n, b.x.d];
                return { items: [it(a.o, M([p, t], [q, s]))], dades: { a: p, b: q, c: s, d: t } };
            });
        },
        expl: () => 'Per multiplicar fraccions, es multipliquen els numeradors entre si i els denominadors entre si.',
    },
    // E8: 3/5 · 2/5 → {3 · 2|5} (Siegler i altres, 2011: 3/5 × 2/5 = 6/5)
    PRODUCTE_DENOMINADOR_IGUAL: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== '·' || a.x.k !== 'f' || b.x.k !== 'f' || a.x.d !== b.x.d || !positiu(a.x) || !positiu(b.x)) return null;
                return { items: [it(a.o, M([a.x.n, b.x.n], [a.x.d]))], dades: { a: a.x.n, c: b.x.n, d: a.x.d } };
            });
        },
        expl: () => 'En una multiplicació de fraccions, també es multipliquen els denominadors, encara que siguin iguals.',
    },
    // E9 (R2): 3/4 : 2/5 → 3/4 · 2/5 (no gira la segona fracció)
    DIVISIO_SENSE_INVERSA: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== ':' || a.x.k !== 'f' || b.x.k !== 'f' || a.x.n * b.x.n === a.x.d * b.x.d || !positiu(a.x) || !positiu(b.x)) return null;
                return { items: [a, it('·', b.x)], dades: { a: a.x.n, b: a.x.d, c: b.x.n, d: b.x.d } };
            });
        },
        expl: () => "Dividir per una fracció és multiplicar per la seva inversa: la segona fracció s'ha de girar.",
    },
    // E10 (R3): 3/4 : 2/5 → 4/3 · 2/5 (NZCER: gira la primera fracció)
    INVERTEIX_PRIMERA: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== ':' || a.x.k !== 'f' || b.x.k !== 'f' || a.x.n * b.x.d === a.x.d * b.x.n || !positiu(a.x) || !positiu(b.x)) return null;
                return { items: [it(a.o, F(a.x.d, a.x.n, true)), it('·', b.x)], dades: { a: a.x.n, b: a.x.d, c: b.x.n, d: b.x.d } };
            });
        },
        expl: () => 'Dividir per una fracció és multiplicar per la inversa de la segona fracció, la que divideix.',
    },
    // E11 (R4): 6/7 : 3/7 → 2/7 (Siegler i altres, 2011)
    DIVISIO_DENOMINADOR_IGUAL: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== ':' || a.x.k !== 'f' || b.x.k !== 'f' || a.x.d !== b.x.d || a.x.n % b.x.n !== 0 || b.x.n === 1 || !positiu(a.x) || !positiu(b.x)) return null;
                return { items: [it(a.o, F(a.x.n / b.x.n, a.x.d))], dades: { a: a.x.n, c: b.x.n, d: a.x.d } };
            });
        },
        expl: () => 'En una divisió de fraccions, el denominador no es queda igual: es multiplica per la inversa.',
    },
    // E12: 3 · 2/5 → {3 · 2|3 · 5} (Llinares i Sánchez, 1988, error 9; NCETM)
    ENTER_DALT_I_BAIX: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== '·' || a.x.k !== 'e' || b.x.k !== 'f' || !positiu(a.x) || !positiu(b.x)) return null;
                return { items: [it(a.o, M([a.x.v, b.x.n], [a.x.v, b.x.d]))], dades: { n: a.x.v, a: b.x.n, b: b.x.d } };
            });
        },
        expl: () => "Quan es multiplica un nombre enter per una fracció, l'enter només multiplica el numerador.",
    },
    // E13: 2 + 1/3 → 3/3 (NCTM 2012: 5 − 3/8 = 2/8; Llinares i Sánchez, 1988, error 9)
    ENTER_AL_NUMERADOR: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'as' || L.length < 2 || L[0].x.k !== 'e' || L[1].o !== '+' || L[1].x.k !== 'f' || !totsPositius(L.slice(0, 2))) return null;
                const n = L[0].x.v,
                    { n: a, d: b } = L[1].x;
                return { L: [it(L[0].o, F(n + a, b)), ...L.slice(2)], dades: { n, a, b } };
            });
        },
        expl: () => "Per sumar un nombre enter i una fracció, l'enter s'ha d'escriure com una fracció amb el mateix denominador.",
    },
    // E15: 1/2 + 2/3 · 3/4 → 7/6 · 3/4 (Tabak, 2019, com a la prioritat)
    ESQUERRA_DRETA: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'md' || L.length < 3 || !ADD.includes(L[1].o) || !MUL.includes(L[2].o)) return null;
                if (![L[0], L[1]].every(i => positiu(i.x))) return null;
                const v = qop(valX(L[0].x), L[1].o, valX(L[1].x));
                if (!v || v.n < 0) return null;
                const x = v.d === 1 ? En(v.n) : F(v.n, v.d);
                return { L: [it(L[0].o, x), ...L.slice(2)], dades: { a: xT(L[0].x), o: L[1].o, b: xT(L[1].x), m: L[2].o, c: xT(L[2].x) } };
            });
        },
        expl: d => `Les multiplicacions i les divisions van abans que les sumes i les restes: ${d.o === '+' ? 'la suma' : 'la resta'} no es podia fer encara.`,
    },
    // E17 (només amb negatius=1, N4): 4/9 − 7/9 → 3/9
    RESTA_NEGATIVA: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'as' || L.length !== 2 || !totesF(L) || !totsPositius(L) || L[1].o !== '−' || L[0].x.d !== L[1].x.d || L[1].x.n <= L[0].x.n) return null;
                return { L: [it(L[0].o, F(L[1].x.n - L[0].x.n, L[0].x.d))], dades: { a: L[0].x.n, b: L[1].x.n, d: L[0].x.d } };
            });
        },
        // P3 (el David, 30/11/2026)
        expl: d => `$${d.a} − ${d.b} = −${d.b - d.a}$. Té sentit que sigui un nombre negatiu, perquè el nombre que es resta és més gran.`,
    },
    // N4-2 (negatius=1): la regla dels signes en un producte, (−{2|3}) · (−{3|4}) → −{2 · 3|3 · 4} (com SIGNE_PRODUCTE
    // a la prioritat; Vlassis, 2004)
    SIGNE_PRODUCTE: {
        fes(E, r, opc = {}) {
            return aCadena(E, r, opc, (a, o, b) => {
                if (o !== '·' || !['f', 'e'].includes(a.x.k) || !['f', 'e'].includes(b.x.k) || (!negatiu(a.x) && !negatiu(b.x))) return null;
                if (a.x.k === 'e' && b.x.k === 'e') return null;
                const mal = producteAmbSigneGirat(a, b);
                if (!mal) return null;
                const pos = negatiu(a.x) === negatiu(b.x);
                return { items: [mal], dades: { fa: xTxt(a.x), fb: xTxt(b.x), positiu: pos, dos: negatiu(a.x) && negatiu(b.x) } };
            });
        },
        expl: d => (d.positiu ? 'En multiplicar dos nombres negatius, el resultat és positiu.' : 'En multiplicar un nombre positiu per un de negatiu, el resultat és negatiu.'),
    },
    // N4-3 (negatius=1): menys per menys, {1|2} − (−{1|3}) → {1|2} − {1|3} (Vlassis, 2004)
    MENYS_PER_MENYS: {
        fes(E, r, opc = {}) {
            return aLlista(E, r, opc, L => {
                if (etapa(L) !== 'sig') return null;
                const ks = L.map((i, k) => k).filter(k => k > 0 && L[k].o === '−' && negatiu(L[k].x));
                if (!ks.length) return null;
                const k0 = tria(r, ks);
                const out = L.map((i, k) => {
                    if (k === 0 || !ADD.includes(i.o) || !negatiu(i.x)) return i;
                    if (k === k0) return it('−', oposat(i.x)); // deixa el − i treu el signe de dins
                    return it(i.o === '+' ? '−' : '+', oposat(i.x));
                });
                return { L: out, dades: { b: xTxt(oposat(L[k0].x)) } };
            });
        },
        expl: d => `Restar un nombre negatiu és sumar el seu oposat: $− (−${d.b})$ és $+ ${d.b}$.`,
    },
};

// ---------- «Per què és una errada?» ----------
// Les frases que el David va marcar o reescriure a l'artifact (l'identificador de cada una, al costat). Les certes
// C1-C8 són de l'artifact «Frases certes més curtes» (30/11/2026): més curtes, perquè la certa no fos sempre la més
// llarga (P3). Se'n mostren la certa i 2 falses a l'atzar (opcionsPerque). Les condicions fan que una frase no digui res fals dels nombres.
const PERQUE = {
    SUMA_NUM_DEN(d) {
        return {
            bona: 'Ha sumat directament els numeradors i els denominadors, sense reduir a comú denominador.', // C1 (el David, 30/11)
            dolentes: [
                'És correcte, perquè les fraccions se sumen així: numerador amb numerador i denominador amb denominador.', // E1-3 (el David)
                `Ha sumat bé els numeradors, però havia de multiplicar els denominadors: $${d.ds.join(' · ')} = ${prod(d.ds)}$.`, // E1-4
                "S'ha equivocat perquè les fraccions amb denominadors diferents no es poden sumar.", // E1-6
            ],
        };
    },
    SUMA_DENOMINADORS(d) {
        return {
            bona: `Ha sumat correctament els numeradors, però el denominador havia de continuar sent $${d.d}$.`, // C2 (el David, 30/11)
            dolentes: [
                'És correcte, perquè quan sumem fraccions sumem els numeradors i també els denominadors.', // E2-3
                `S'ha equivocat perquè els denominadors s'han de multiplicar: $${Array(d.k).fill(d.d).join(' · ')} = ${d.d ** d.k}$.`, // E2-4 (el David; «perquè», 29/11)
                "S'ha equivocat perquè, quan els denominadors són iguals, s'han de multiplicar els numeradors.", // E2-6
            ],
        };
    },
    NUMERADORS_IGUALS(d) {
        const suma = llista(d.canviades.map(c => `$${c.n} + ${d.m - c.d}$`));
        // amb una sola fracció canviada, en singular (els textos de l'artifact són en plural)
        if (d.canviades.length === 1)
            return {
                bona: `El denominador comú és $${d.m}$, però el numerador de $${fr(d.canviades[0].n, d.canviades[0].d)}$ ha de ser $${(d.canviades[0].n * d.m) / d.canviades[0].d}$.`, // C3 (el David, 30/11)
                dolentes: [
                    `Ha canviat el denominador per $${d.m}$, però havia de sumar el mateix nombre al numerador: ${suma}.`, // E3-5
                    `S'ha equivocat perquè, si el denominador canvia, el numerador s'ha de multiplicar per $${d.m}$.`, // E3-6
                ],
            };
        return {
            bona: `El denominador comú és $${d.m}$, però els numeradors de ${llista(d.canviades.map(c => `$${fr(c.n, c.d)}$`))} han de ser ${llista(d.canviades.map(c => `$${(c.n * d.m) / c.d}$`))}.`, // C3 (el David, 30/11)
            dolentes: [
                `Ha canviat els denominadors per $${d.m}$, però havia de sumar el mateix nombre als numeradors: ${suma}.`, // E3-5
                `S'ha equivocat perquè, si els denominadors canvien, els numeradors s'han de multiplicar per $${d.m}$.`, // E3-6
                // E3-7: només amb dues fraccions i si el m.c.m. no és el producte (si ho és, seria el que cal fer)
                ...(d.ds.length === 2 && d.m !== d.ds[0] * d.ds[1] ? [`Ha canviat els denominadors per $${d.m}$, però havia de multiplicar $${d.ns[0]}$ per $${d.ds[1]}$ i $${d.ns[1]}$ per $${d.ds[0]}$.`] : []),
            ],
        };
    },
    PRODUCTE_EN_CREU(d) {
        return {
            bona: 'Ha multiplicat en creu com si fos una divisió de fraccions.', // C4 (el David, 30/11)
            dolentes: [
                'És correcte, perquè les fraccions sempre es multipliquen en creu.', // E7-3
                'Ha multiplicat en creu, però havia de sumar els numeradors i els denominadors.', // E7-4
                // E7-6 (el David): només si el segon denominador no és 1 (si ho és, seria el que cal fer)
                ...(d.d !== 1 ? [`S'ha equivocat perquè havia de fer això: $${fr(`${d.a} · ${d.c}`, d.b)}$.`] : []),
            ],
        };
    },
    PRODUCTE_DENOMINADOR_IGUAL(d) {
        return {
            bona: `Ha deixat el denominador $${d.d}$, però hauria d'haver escrit $${d.d * d.d}$.`, // C5 (el David, 30/11)
            dolentes: [
                'És correcte, perquè quan els denominadors són iguals es deixa el mateix denominador.', // E8-3
                `S'ha equivocat perquè els denominadors es sumen: $${d.d} + ${d.d} = ${2 * d.d}$.`, // E8-4 (el David)
                "S'ha equivocat perquè les fraccions amb el mateix denominador no es poden multiplicar.", // E8-6
            ],
        };
    },
    DIVISIO_SENSE_INVERSA(d) {
        return {
            bona: `Ha canviat la divisió per una multiplicació, però no ha girat $${fr(d.c, d.d)}$: havia de multiplicar per la inversa.`, // R2-2
            dolentes: [
                'És correcte, perquè per dividir fraccions es multipliquen els numeradors entre si i els denominadors entre si.', // R2-3
                'Ha canviat la divisió per una multiplicació, però havia de girar la primera fracció.', // R2-4
                // R2-5: només si de debò la segona és més petita
                ...(d.c * d.b < d.a * d.d ? ["S'ha equivocat perquè no es poden dividir fraccions quan la segona és més petita."] : []),
            ],
        };
    },
    INVERTEIX_PRIMERA(d) {
        return {
            bona: `Ha girat $${fr(d.a, d.b)}$, la primera fracció: s'havia de girar la segona, $${fr(d.c, d.d)}$.`, // R3-2
            dolentes: [
                'És correcte, perquè ha multiplicat per la inversa.', // R3-3
                `Ha girat la primera fracció, però havia de multiplicar $${d.a} · ${d.c}$ i $${d.b} · ${d.d}$, sense girar-ne cap.`, // R3-4
                `Ha calculat $${fr(d.c, d.d)} : ${fr(d.a, d.b)}$, i dona el mateix perquè la divisió és commutativa.`, // E10-5
            ],
        };
    },
    DIVISIO_DENOMINADOR_IGUAL(d) {
        return {
            bona: `Ha dividit els numeradors ($${d.a} : ${d.c}$) i ha copiat el denominador: així no es divideixen les fraccions.`, // C6 (el David, 30/11)
            dolentes: [
                'És correcte, perquè quan els denominadors són iguals es deixa el mateix denominador.', // E11-3
                "S'ha equivocat perquè les fraccions amb el mateix denominador no es poden dividir.", // E11-6
                // E11-7 (el David; «havia», 29/11): només si el resultat correcte és més gran que la primera fracció
                ...(d.a / d.c > d.a / d.d ? [`Està malament: havia de ser més petit que $${fr(d.a, d.d)}$, perquè dividir sempre fa més petit.`] : []),
            ],
        };
    },
    ENTER_DALT_I_BAIX(d) {
        return {
            bona: `El $${d.n}$ només multiplica el numerador, no el denominador.`, // C7 (el David, 30/11)
            dolentes: [
                `És correcte, perquè el $${d.n}$ multiplica el numerador i el denominador.`, // E12-3 (el David)
                `Només s'ha de multiplicar el $${d.n}$ pel denominador.`, // E12-4 (el David)
                "S'ha equivocat perquè un nombre enter no es pot multiplicar per una fracció.", // E12-7
            ],
        };
    },
    ENTER_AL_NUMERADOR(d) {
        return {
            bona: `Ha sumat $${d.n}$ al numerador: abans, el $${d.n}$ s'havia d'escriure amb denominador $${d.b}$, $${fr(d.n * d.b, d.b)}$.`, // E13-2
            dolentes: [
                'És correcte, perquè quan sumem un nombre enter a una fracció, el sumem al numerador.', // E13-3
                `Ha sumat $${d.n}$ al numerador, però també l'havia de sumar al denominador, i en total dona $${fr(d.n + d.a, d.n + d.b)}$.`, // E13-4 (el David)
                "S'ha equivocat perquè un nombre enter no es pot sumar a una fracció.", // E13-6
            ],
        };
    },
    ESQUERRA_DRETA(d) {
        const fet = `${d.a} ${d.o} ${d.b}`;
        return {
            bona: `Ha fet $${fet}$, però ${nomOp(d.m)} va abans que ${nomOp(d.o)}.`, // C8 (el David, 30/11)
            dolentes: [
                `S'ha equivocat perquè havia de començar per ${nomOp(d.o)}.`, // E15-3 (el David)
                `Ha fet $${fet}$, i havia de fer primer $${d.a} ${d.m} ${d.c}$.`, // E15-7
            ],
        };
    },
    RESTA_NEGATIVA(d) {
        return {
            bona: `Ha fet $${d.b} − ${d.a}$ en lloc de $${d.a} − ${d.b}$: el resultat havia de ser negatiu.`, // E17-2
            dolentes: [
                'És correcte: mai podem restar un nombre petit menys un nombre gran.', // E17-3
                `S'ha equivocat perquè havia de fer $${d.a} + ${d.b}$.`, // E17-4
                `Ha fet $${d.b} − ${d.a}$, i dona el mateix perquè la resta és commutativa.`, // E17-5
            ],
        };
    },
    // N4-2 i N4-3: propostes de Claude, aprovades pel David (artifact «Negatius en fraccions», P1 i P2, 30/11/2026)
    SIGNE_PRODUCTE(d) {
        const expr = `${d.fa} · ${d.fb.startsWith('−') ? `(${d.fb})` : d.fb}`;
        const malNegatiu = d.positiu; // l'alumne ha escrit el resultat amb el signe contrari
        return {
            bona: d.positiu ? `Ha posat el resultat negatiu, però $${expr}$ és positiu.` : `Ha posat el resultat positiu, però $${expr}$ és negatiu.`, // P1 (el David, 30/11: sense «menys per menys és més»)
            dolentes: [
                // només quan expliquen exactament el que ha escrit (B1–B4)
                ...(malNegatiu === d.fa.startsWith('−') ? ['És correcte, perquè el resultat porta el signe de la primera fracció.'] : []),
                ...(malNegatiu ? ['És correcte, perquè quan hi ha un nombre negatiu, el resultat sempre és negatiu.'] : ['És correcte, perquè en una multiplicació els signes no compten: només es multipliquen els nombres.']),
                "S'ha equivocat perquè les fraccions es multipliquen en creu.",
                "Ha posat bé el signe, però s'ha equivocat en multiplicar els denominadors.",
            ],
        };
    },
    MENYS_PER_MENYS(d) {
        return {
            bona: `Ha escrit $− ${d.b}$, però $− (−${d.b})$ és $+ ${d.b}$.`, // P2 i P1 (el David, 30/11)
            dolentes: [
                'És correcte, perquè en treure el parèntesi el signe de fora es queda i el de dins desapareix.',
                "És correcte, perquè dos signes − seguits s'ajunten en un de sol.",
                "S'ha equivocat perquè, quan es resta un nombre negatiu, el resultat sempre és negatiu.",
                ...(d.b.includes('{') ? [`Ha tret bé el parèntesi, però s'ha equivocat en el denominador de $${d.b}$.`] : []),
            ],
        };
    },
};
export const frasesPerque = (id, dades) => PERQUE[id](dades);

// ---------- Per què una línia bona és bona (L1 i R5, el David) ----------
function textBona(p) {
    const ks = [...new Set(p.fets.map(f => f.k))];
    if (p.etapa === 'par') return 'Aquesta línia és correcta: ha fet primer el parèntesi.'; // L1-7
    if (p.etapa === 'sig') {
        // negatius (N4; P4 aprovat pel David, 30/11/2026): $− (−{1|3})$ és $+ {1|3}$
        if (p.fets.length !== 1) return 'Aquesta línia és correcta: ha tret els parèntesis dels nombres negatius.';
        const { o, t } = p.fets[0];
        return 'Aquesta línia és correcta: $' + o + ' (' + t + ')$ és $' + (o === '−' ? '+' : '−') + ' ' + t.slice(1) + '$.';
    }
    if (p.etapa === 'calc') return 'En aquesta línia tots els càlculs són correctes.'; // L1-5
    if (p.etapa === 'simp')
        return p.fets.length === 1 ? `Aquesta línia és correcta: ha simplificat la fracció dividint entre $${p.fets[0].g}$.` : 'Aquesta línia és correcta: ha simplificat les fraccions.'; // L1-6
    if (ks.length === 1 && ks[0] === 'ent') {
        const vs = p.fets.flatMap(f => f.vs);
        return `Aquesta línia és correcta: ha escrit ${llista(vs.map(v => `$${ent(v)}$ com a $${fr(v, 1)}$`))}.`; // L1-8
    }
    if (ks.length === 1 && ks[0] === 'inv') return `Aquesta línia és correcta: ha multiplicat per la inversa de ${llista(p.fets.map(f => `$${f.d === 1 ? ent(f.n) : fr(f.n, f.d)}$`))}.`; // R5-1
    if (ks.length === 1 && ks[0] === 'prod') return 'Aquesta línia és correcta: ha multiplicat els numeradors entre si i els denominadors entre si.'; // L1-3, R5-2
    if (ks.length === 1 && ks[0] === 'red') return `Aquesta línia és correcta: ha reduït les fraccions a comú denominador, $${p.fets[0].m}$.`; // L1-1
    if (ks.length === 1 && ks[0] === 'sum') {
        const s = p.fets[0];
        const expr = s.ns.map(([o, n], k) => (k === 0 ? ent(n) : `${o} ${n}`)).join(' ');
        return `Aquesta línia és correcta: $${expr} = ${ent(s.n)}$, i el denominador no canvia.`; // L1-2
    }
    return 'Aquesta línia ja és correcta.';
}
function perQueBona(abans, despres) {
    for (const enter of [false, true]) {
        const p = pas(abans, { enter });
        if (p && textLinia(p.E) === textLinia(despres)) return textBona(p);
    }
    return 'Aquesta línia ja és correcta.';
}

// ---------- Enunciats ----------
// forma 1 (nivell 1): tres fraccions positives, dues operacions, sense parèntesis (A1)
// forma 2 (nivells 2–5): un parèntesi i, a vegades, un enter
function fraccio(r, d = null) {
    for (let k = 0; k < 50; k++) {
        const dd = d || enter(r, 2, 9);
        const n = enter(r, 1, 9);
        if (mcd(n, dd) === 1 && n !== dd) return F(n, dd);
    }
    return F(1, d || 2);
}
/** La fracció que va després d'una operació: a vegades amb el mateix denominador (E2, E8, E11). */
function segona(r, a, o) {
    if (a.k === 'f' && MUL.includes(o) && r() < 0.35) {
        if (o === ':' && r() < 0.6) {
            // un divisor del numerador (E11): 6/7 : 3/7
            const ds = [2, 3, 4].filter(c => a.n % c === 0 && c < a.n && mcd(c, a.d) === 1);
            if (ds.length) return F(tria(r, ds), a.d);
        }
        return fraccio(r, a.d);
    }
    if (a.k === 'f' && ADD.includes(o) && r() < 0.2) return fraccio(r, a.d);
    return fraccio(r);
}
const op = (r, pes) => {
    const u = r() * pes.reduce((a, b) => a + b[1], 0);
    let s = 0;
    for (const [o, p] of pes) if ((s += p) >= u) return o;
    return pes[0][0];
};
const OPS = [['+', 3], ['−', 2], ['·', 2], [':', 2]];
export function enunciat(r, forma, negatius = false) {
    const E = enunciatPositiu(r, forma);
    return negatius ? ambNegatiu(r, E) : E;
}
/**
 * Negatius (N2): sovint una de les fraccions de l'enunciat passa a ser negativa, al davant (−{2|3} · {3|4}) o darrere
 * d'una operació, entre parèntesis ({1|2} − (−{1|3})). Els denominadors, sempre positius.
 */
function ambNegatiu(r, E) {
    if (r() >= 0.8) return E;
    const fulles = [];
    const mira = (L, dins) => L.forEach((t, k) => (t.x.k === 'p' ? mira(t.x.e, true) : t.x.k === 'f' && fulles.push({ L, k, dins })));
    mira(E, false);
    if (!fulles.length) return E;
    const c = JSON.parse(JSON.stringify(E));
    const tria1 = tria(r, fulles.map((f, i) => i));
    let n = 0;
    const posa = L => L.forEach(t => (t.x.k === 'p' ? posa(t.x.e) : t.x.k === 'f' && n++ === tria1 && (t.x.n = -t.x.n)));
    posa(c);
    return c;
}
function enunciatPositiu(r, forma) {
    if (forma === 1) {
        const a = fraccio(r),
            o1 = op(r, OPS),
            b = segona(r, a, o1),
            o2 = op(r, OPS),
            c = segona(r, b, o2);
        return [it(null, a), it(o1, b), it(o2, c)];
    }
    const u = r();
    const parent = () => {
        const p = fraccio(r),
            o = op(r, [['+', 3], ['−', 2]]);
        return Pa([it(null, p), it(o, segona(r, p, o))]);
    };
    const mo = () => op(r, [['·', 1], [':', 1]]);
    if (u < 0.3) return [it(null, fraccio(r)), it(mo(), parent())]; // 3/4 : (1/2 + 1/4)
    if (u < 0.45) return [it(null, parent()), it(mo(), fraccio(r))]; // (1/2 + 1/4) · 2/3
    if (u < 0.6) {
        // 5/6 − (1/4 · 2/3)
        const a = fraccio(r),
            b = fraccio(r),
            o = mo();
        return [it(null, fraccio(r)), it(op(r, [['+', 1], ['−', 1]]), Pa([it(null, a), it(o, segona(r, a, o))]))];
    }
    if (u < 0.8) {
        // 2 + 1/3 · 3/4 o 2 + 1/3 : 3/4 (enter al davant d'una suma, E13 i E15)
        const a = fraccio(r),
            o = mo();
        return [it(null, En(enter(r, 1, 3))), it('+', a), it(o, segona(r, a, o))];
    }
    // 3 · 2/5 + 1/4 (un enter que multiplica, E12)
    const a = fraccio(r);
    return [it(null, En(enter(r, 2, 4))), it('·', a), it(op(r, [['+', 3], ['−', 2]]), fraccio(r))];
}
const LIMITS = { 1: [4, 6], 2: [5, 8] };
/** Cap nombre de més de dues xifres a cap línia i, sense negatius (A2), cap valor negatiu. */
function dinsMarge(E, negatius = false) {
    const v = valor(E);
    if (!v || (!negatius && v.n < 0)) return false;
    if ((text(E).match(/\d+/g) || []).some(s => Number(s) > 99)) return false;
    if (negatius) return true;
    const neg = x => negatiu(x) || (x.k === 'p' && x.e.some(i => neg(i.x)));
    return !E.some(i => neg(i.x)) && (etapa(E) !== 'as' || sumesPositives(E));
}
/** Una resta de fraccions amb el mateix denominador no ha de deixar el numerador negatiu a mitja suma. */
function sumesPositives(L) {
    let s = 0;
    for (const i of L) {
        const v = valX(i.x);
        s = (i.o === '−' ? -1 : 1) * v.n / v.d + s;
        if (s < 0) return false;
    }
    return true;
}
/** Les fraccions de l'enunciat no es repeteixen (tampoc amb el signe canviat). */
const llistaF = E => E.flatMap(t => (t.x.k === 'p' ? llistaF(t.x.e) : [xTxt(t.x).replace(/^−/, '')]));
const variat = E => new Set(llistaF(E)).size === llistaF(E).length;

// ---------- Injecció ----------
/**
 * Versemblança (A8, com a la prioritat): una errada no s'injecta a la línia j si en un pas anterior correcte
 * l'alumne ja tenia davant el mateix parany (la regla s'hi podia aplicar) i l'ha evitat. A tots els tipus.
 */
export function versemblant(id, linies, j, opc = {}) {
    for (let i = 1; i < j; i++) {
        if (!igualQ(valor(linies[i]), valor(linies[i - 1]))) continue;
        if (REGLES[id].fes(linies[i - 1], creaAtzar(i), opc)) return false;
    }
    return true;
}
function candidates(r, linies, des, opc, forma) {
    const out = [];
    const deLaForma = tipusPer(forma, opc);
    for (let j = Math.max(1, des); j < linies.length; j++) {
        const abans = linies[j - 1],
            v = valor(abans);
        for (const [id, regla] of Object.entries(REGLES)) {
            if (!actiu(id, opc) || !deLaForma.includes(id) || !versemblant(id, linies, j, opc)) continue;
            const res = regla.fes(abans, r, opc);
            if (!res) continue;
            const pass = resol(res.E, opc);
            if (!pass || igualQ(valor(res.E), v) || !valor(res.E)) continue;
            if (![res.E, ...pass.map(p => p.E)].every(E => dinsMarge(E, opc.negatius))) continue;
            out.push({ j, id, res, pass });
        }
    }
    return out;
}
const injecta = (linies, c) => [...linies.slice(0, c.j), c.res.E, ...c.pass.map(p => p.E)];

/**
 * Un exemple nou (pur i determinista).
 * @param {object} o { llavor, nivell (forma 1 o 2), errades (0–2), compensades, e0?, filtre?, tipus?, prefereix? }
 */
export function generaExemple({ llavor, nivell = 1, errades = 1, compensades = false, e0: fix = null, filtre = null, tipus = null, prefereix = [], negatius = false }) {
    const r = creaAtzar(llavor);
    const forma = nivell === 2 ? 2 : 1;
    const [mn, mx0] = fix ? [2, 25] : LIMITS[forma];
    const mx = mx0 + (errades === 2 ? 1 : 0);
    for (let intent = 0; intent < 1500; intent++) {
        const e0 = fix || enunciat(r, forma, negatius);
        const opc = { enter: r() < PROPORCIO_ENTER, ...(negatius ? { negatius: true } : {}) };
        if (!fix && !variat(e0)) continue;
        const pass = resol(e0, opc);
        if (!pass || !dinsMarge(e0, negatius) || !pass.every(p => dinsMarge(p.E, negatius))) continue;
        let linies = [e0, ...pass.map(p => p.E)];
        const marques = [];
        let ok = true;
        const passa = c => !filtre || filtre(c);
        const vol = k => c => !tipus || k > 0 || intent >= 750 || c.id === tipus;
        // Les parelles que es compensen gairebé sempre són DIVISIO_SENSE_INVERSA + PRODUCTE_EN_CREU: si la carta de la
        // baralla no en té cap després de 600 enunciats, l'exemple té dues errades que no es compensen (P2)
        const comp = compensades && errades === 2 && !(tipus && intent >= 600);
        if (comp) {
            const parells = [];
            for (const c1 of candidates(r, linies, 1, opc, forma).filter(passa).filter(vol(0))) {
                const l1 = injecta(linies, c1);
                for (const c2 of candidates(r, l1, c1.j + 1, opc, forma).filter(passa)) {
                    const l2 = injecta(l1, c2);
                    if (igualQ(valor(l2[l2.length - 1]), valor(e0))) parells.push([c1, c2, l2]);
                }
            }
            if (!parells.length) continue;
            // la carta de la baralla (o la primera preferida que hi sigui), com triaPerTipus: si no, un parell de
            // DIVISIO_SENSE_INVERSA + PRODUCTE_EN_CREU (que es compensen sovint) ompliria les sessions (P2)
            const ids = [...new Set(parells.map(p => p[0].id))];
            const id = [tipus, ...prefereix].find(t => ids.includes(t)) || tria(r, ids);
            const [c1, c2, l2] = tria(r, parells.filter(p => p[0].id === id));
            if (c1.j === 1 && intent < 900 && r() < EVITA_LINIA_1) continue;
            marques.push(c1, c2);
            linies = l2;
        } else {
            for (let k = 0; k < errades; k++) {
                const des = marques.length ? marques[marques.length - 1].j + 1 : 1;
                let cs = candidates(r, linies, des, opc, forma).filter(passa).filter(vol(k));
                if (k === errades - 1) cs = cs.filter(c => injecta(linies, c).length >= mn && injecta(linies, c).length <= mx);
                if (!cs.length) {
                    ok = false;
                    break;
                }
                const c = triaPerTipus(r, cs, prefereix);
                // P1: moltes errades només es poden fer a la primera línia (la primera operació de l'enunciat); sovint
                // es busca un altre enunciat perquè la primera errada no caigui gairebé sempre a la línia 1
                if (k === 0 && c.j === 1 && intent < 900 && c.id !== 'DIVISIO_DENOMINADOR_IGUAL' && r() < EVITA_LINIA_1) {
                    ok = false;
                    break;
                }
                marques.push(c);
                linies = injecta(linies, c);
            }
        }
        if (!ok || linies.length < mn || linies.length > mx) continue;
        if (!comp && errades === 2 && igualQ(valor(linies[linies.length - 1]), valor(e0))) continue;
        const ex = construeix(r, llavor, nivell, e0, linies, marques, comp, opc);
        if (valida(ex).length === 0) return ex;
    }
    throw new Error(`No s'ha pogut generar cap exemple de fraccions (llavor ${llavor}, nivell ${nivell})`);
}

/** Una variant equivocada de la línia bona per a «Corregeix-la»: un numerador o un denominador canviat. */
function retoca(r, bona) {
    const E = JSON.parse(JSON.stringify(bona));
    const llocs = [];
    const mira = L => L.forEach(i => (i.x.k === 'p' ? mira(i.x.e) : (i.x.k === 'f' || i.x.k === 'm' || i.x.k === 'e') && llocs.push(i.x)));
    mira(E);
    if (!llocs.length) return null;
    const x = tria(r, llocs);
    const dv = tria(r, [1, -1, 2]);
    if (x.k === 'e') x.v = Math.max(1, x.v + dv);
    else if (x.k === 'f') {
        if (r() < 0.5) x.n = Math.max(1, x.n + dv);
        else x.d = Math.max(2, x.d + dv);
    } else if (r() < 0.5) x.n[0] = Math.max(1, x.n[0] + dv);
    else x.d[0] = Math.max(1, x.d[0] + dv);
    // cap fracció del tipus n/n, que l'alumne descartaria sense pensar
    return x.k === 'f' && x.n === x.d ? null : E;
}

function construeix(r, llavor, nivell, e0, linies, marques, compensades, opc) {
    const sol = valor(linies[0]);
    const ex = {
        activitat: 'fraccions',
        llavor,
        nivell,
        alumne: tria(r, NOMS),
        linies: linies.map((E, i) => fitxes(E, i === 0)),
        errades: {},
        correctes: {},
        nota: null,
        solucio: qText(sol),
        _linies: linies,
    };
    for (const c of marques) {
        const abans = linies[c.j - 1];
        const bona = pas(abans, opc).E;
        const bonaF = fitxes(bona),
            malF = fitxes(linies[c.j]);
        const { terme, termes } = termesEquivocats(malF, bonaF);
        const fr2 = PERQUE[c.id](c.res.dades);
        const perque = opcionsPerque(r, fr2.bona, fr2.dolentes);
        const opcions = opcionsCorregeix(r, {
            bona,
            mala: linies[c.j],
            text: textLinia,
            admet: E => !!valor(E) && !igualQ(valor(E), valor(abans)),
            alternatives: Object.entries(REGLES)
                .filter(([id]) => id !== c.id && actiu(id, opc))
                .map(([, rg]) => () => rg.fes(abans, r, opc)?.E),
            retoca: () => retoca(r, bona),
        });
        ex.errades[c.j] = {
            tipus: c.id,
            terme,
            ...(termes.length > 1 ? { termes } : {}),
            expl: REGLES[c.id].expl(c.res.dades),
            bona: textLinia(bona),
            fitxesBona: bonaF,
            perque,
            opcions,
        };
    }
    for (let i = 1; i < linies.length; i++) if (!ex.errades[i]) ex.correctes[i] = perQueBona(linies[i - 1], linies[i]);
    // les línies bones que simplifiquen una sola fracció, i entre quin nombre: ambDecimal les busca aquí, no al text de
    // la frase, que pot canviar. No crida l'atzar: les llavors donen els mateixos exemples.
    ex.simplifica = {};
    for (let i = 1; i < linies.length; i++) {
        if (ex.errades[i]) continue;
        const p = pas(linies[i - 1], opc);
        if (p && p.etapa === 'simp' && p.fets.length === 1 && textLinia(p.E) === textLinia(linies[i])) ex.simplifica[i] = p.fets[0].g;
    }
    ex.compensades = !!compensades;
    if (compensades) ex.nota = notaCompensades(ex.solucio, { art: 'el resultat', adj: 'correcte' }, { art: 'el càlcul', adj: 'incorrecte' });
    return ex;
}

/** Comprova un exemple. Torna la llista de problemes ([] si és bo). */
export function valida(ex) {
    const p = [];
    const ls = ex._linies;
    if (!ls || ls.length < 3) return ['massa poques línies'];
    const err = Object.keys(ex.errades).map(Number);
    if (err.includes(0)) p.push("l'enunciat no pot ser una errada");
    if (ex.linies[0].includes('=')) p.push("l'enunciat no porta «=»");
    for (let i = 0; i < ls.length; i++) if (!valor(ls[i])) p.push(`línia ${i}: no té valor`);
    for (let i = 1; i < ls.length; i++) {
        if (ex.linies[i][0] !== '=' || ex.linies[i].filter(t => t === '=').length !== 1) p.push(`línia ${i}: ha de començar per un sol «=»`);
        const igual = igualQ(valor(ls[i - 1]), valor(ls[i]));
        if (err.includes(i) && igual) p.push(`línia ${i}: marcada com a errada però té el mateix valor que l'anterior`);
        if (!err.includes(i) && !igual) p.push(`línia ${i}: no té el mateix valor que l'anterior però no està marcada`);
        if (!err.includes(i) && !ex.correctes[i]) p.push(`línia ${i}: falta el text de per què és correcta`);
        if (textLinia(ls[i]) === textLinia(ls[i - 1])) p.push(`línia ${i}: és igual que l'anterior`);
    }
    if (etapa(ls[ls.length - 1]) !== null) p.push("l'última línia no és una fracció irreductible o un enter");
    for (const [j, e] of Object.entries(ex.errades)) {
        p.push(...problemesErrada(j, e));
        if (e.expl.includes(e.bona) || e.expl.includes('$' + e.bona.slice(2) + '$')) p.push(`errada ${j}: l'explicació ja diu com havia de quedar la línia`);
        if (!(e.terme >= 1 && e.terme < ex.linies[j].length)) p.push(`errada ${j}: terme equivocat fora de lloc`);
    }
    const tot = JSON.stringify({ ...ex, _linies: undefined });
    if (/undefined|NaN|Infinity|\[object|null\)/.test(tot)) p.push('hi ha textos amb undefined, NaN o [object');
    return p;
}

// ---------- Una línia correcta amb un decimal (D1 del David, 30/11/2026) ----------
/** Quina part dels exemples on es pot fer porta la línia decimal (nivells 3 i 5). */
export const PROPORCIO_DECIMAL = 1;
const ambComa = v => String(v).replace('.', ',');
/**
 * Als nivells 3 i 5 (els que no diuen quantes errades hi ha), de tant en tant l'alumne fictici simplifica en dos passos
 * i en el primer divideix entre 2 una fracció amb el numerador senar: {15|30} → {7,5|15} → {1|2}. Segons N1 les dues
 * línies són correctes (valen el mateix), i l'alumne real no les ha de marcar. Com a molt una per exemple.
 * Rep un exemple en format de perPagina() i en torna un de nou (o el mateix, si no s'hi pot fer o r() no ho vol).
 * Només a la simplificació d'una sola fracció n/d (ex.simplifica, que omple construeix(): {línia: g}; abans es buscava
 * el text L1-6 «dividint entre $g$», que es podia canviar) amb d parell (≥ 10) i n senar (> 5).
 */
export function ambDecimal(ex, r) {
    const cands = [];
    for (const [js, g] of Object.entries(ex.simplifica || {})) {
        const j = Number(js);
        if (j < 2 || ex.errades[j]) continue;
        ex.linies[j - 1].forEach((f, k) => {
            const fs = [...f.matchAll(/\{(\d+)\|(\d+)\}/g)];
            if (fs.length !== 1) return;
            const n = Number(fs[0][1]),
                d = Number(fs[0][2]);
            // nombres prou grans perquè l'alumne en vulgui fer la meitat (15/30 sí; 3/6 o 45/6, no)
            if (g > 1 && mcd(n, d) === g && d % 2 === 0 && n % 2 === 1 && n > 5 && d >= 10) cands.push({ j, k, n, d, g });
        });
    }
    if (!cands.length || r() >= PROPORCIO_DECIMAL) return ex;
    const c = cands[Math.floor(r() * cands.length)];
    const meitat = `{${ambComa(c.n / 2)}|${c.d / 2}}`;
    const nova = ex.linies[c.j - 1].map((f, k) => (k === c.k ? f.replace(`{${c.n}|${c.d}}`, meitat) : f));
    const desplaca = o => Object.fromEntries(Object.entries(o || {}).map(([i, v]) => [Number(i) >= c.j ? Number(i) + 1 : Number(i), v]));
    const correctes = desplaca(ex.correctes);
    correctes[c.j] = 'Aquesta línia és correcta: $' + meitat + '$ val el mateix que ${' + c.n + '|' + c.d + '}$.';
    correctes[c.j + 1] = 'Aquesta línia és correcta: ha simplificat la fracció dividint entre $' + ambComa(c.g / 2) + '$.';
    const simplifica = desplaca(ex.simplifica);
    simplifica[c.j + 1] = c.g / 2;
    return { ...ex, linies: [...ex.linies.slice(0, c.j), nova, ...ex.linies.slice(c.j)], errades: desplaca(ex.errades), correctes, simplifica, decimal: c.j };
}
