/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/percentatges/generador.js
 * ROL: Generador pur d'exemples de percentatges amb errades: un alumne fictici resol un problema curt (la línia 0 és
 *      l'enunciat, en text) amb una cadena de càlculs, i en una (o dues) línies aplica una regla errònia; les línies
 *      següents es calculen bé a partir de la línia equivocada. Decisions del David: artifact «Percentatges · proposta ·
 *      Localitza l'errada» (F1–F3, N1–N2, L1, R1–R10 (R7 no), E1–E2; 8/12/2026).
 * ARQUITECTURA:
 * - Nombres: racionals exactes Q { n, d }; es veuen sempre com a decimals amb coma (com a molt 3 decimals). Cap línia
 *   no porta «€» ni «%»: només l'enunciat.
 * - Expressió E = [{ o, x }]: o és null (el primer) o '+', '−', '·', ':'; x és { k: 'n', v: Q, tag? } (un nombre),
 *   { k: 'p', e: E } (un parèntesi, sense parèntesis a dins) o { k: 't', text, v: Q } (només a la línia 0: l'enunciat, amb
 *   la resposta com a valor). tag marca el paper d'un nombre al pla de l'alumne ('pd' el percentatge en decimal, 'pn' el
 *   percentatge en nombre, 'c100' el 100, 'ix' un índex 1,15); les regles de la línia 1 s'hi basen.
 * - Definició N1: una línia és una errada si no té el mateix valor que l'anterior; la línia 0 val la resposta correcta, i
 *   per tant la línia 1 també s'ha de poder deduir de l'enunciat (decisió del David, 8/12/2026).
 * - El procediment de l'alumne (pas): parèntesis → la primera operació de cada cadena de · i : → la primera suma o resta.
 *   La línia 1 és el «pla» (ctx.pla): com plantejar el problema; els passos que en surten són els de sempre.
 * - Tipus de problema: part (a % de q), mes i menys (un augment o una disminució), succ (dos percentatges successius),
 *   inv (el valor inicial), quin (quin % és a de b) i var (variació percentual). La forma 1 (nivell 1) només porta els tres
 *   primers i resultats enters; la forma 2, tots.
 * - REGLES: les regles errònies (fes torna { E, dades } o null; ctx.pla és la línia 1 bona), amb l'explicació (expl) i les
 *   frases de «Per què?» (PERQUE). Les frases imiten l'estil del David (vegeu PERQUE); les revisa ell a l'artifact de frases.
 * - El bucle que prova enunciats, l'objecte de l'exemple i valida() són de js/motor/generacio.js (comú amb les altres
 *   activitats); aquí, ACTIVITAT (al final) en diu la matemàtica.
 * DEPENDÈNCIES: js/motor/atzar.js, js/motor/exemple.js, js/motor/generacio.js, js/motor/util.js.
 * ============================================================================
 */
import { creaAtzar, enter, tria, barreja } from '../motor/atzar.js';
import { perPagina } from '../motor/exemple.js';
import { ADD, MUL, cadenes, creaGenerador, construeixExemple, notaCalcul, validaCalcul } from '../motor/generacio.js';
import { mcd } from '../motor/util.js';

export { perPagina, creaAtzar };

// ---------- Racionals ----------
export const Q = (n, d = 1) => {
    if (d === 0) return null;
    const g = mcd(n, d) || 1,
        s = d < 0 ? -1 : 1;
    return { n: (s * n) / g, d: (s * d) / g };
};
export const igualQ = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
/** Decimals d'un racional (null si no és decimal, com 1/3). */
function decimals(q) {
    let d = q.d,
        a = 0,
        b = 0;
    while (d % 2 === 0) (d /= 2), a++;
    while (d % 5 === 0) (d /= 5), b++;
    return d === 1 ? Math.max(a, b) : null;
}
/** Els decimals que pot tenir un nombre de la llibreta. */
export const MAX_DECIMALS = 3;
const qop = (a, o, b) => {
    if (!a || !b) return null;
    if (o === '+') return Q(a.n * b.d + b.n * a.d, a.d * b.d);
    if (o === '−') return Q(a.n * b.d - b.n * a.d, a.d * b.d);
    if (o === '·') return Q(a.n * b.n, a.d * b.d);
    return b.n === 0 ? null : Q(a.n * b.d, a.d * b.n);
};
/** Una operació de la llibreta: null si el resultat no és decimal o té massa decimals (60 : 18). */
const opera = (a, o, b) => {
    const r = qop(a, o, b);
    if (!r) return null;
    const k = decimals(r);
    return k !== null && k <= MAX_DECIMALS ? r : null;
};
/** Un decimal a partir d'un text amb punt: D('1.15'). */
export const D = s => {
    const [i, f = ''] = String(s).split('.');
    return Q(Number(i + f), 10 ** f.length);
};
/** El text d'un nombre: decimals amb coma, sense separador de milers. */
export const qTxt = q => {
    const k = decimals(q) ?? 0;
    const e = Math.abs((q.n * 10 ** k) / q.d);
    let s = String(e).padStart(k + 1, '0');
    if (k) s = s.slice(0, -k) + ',' + s.slice(-k);
    return (q.n < 0 ? '−' : '') + s;
};

// ---------- Expressions ----------
const N = (v, tag) => {
    const x = { k: 'n', v: typeof v === 'number' ? Q(v) : typeof v === 'string' ? D(v) : v };
    if (tag) x.tag = tag;
    return x;
};
const Pa = e => ({ k: 'p', e });
const it = (o, x) => ({ o, x });
export const T = { N, Pa, it };
const pct = p => Q(p, 100);
/** L'índex d'un augment (s > 0) o d'una disminució (s < 0): 1,15 o 0,75. */
const indexQ = (p, s) => qop(Q(1), s > 0 ? '+' : '−', pct(p));

const xTxt = x => (x.k === 'n' ? qTxt(x.v) : x.k === 't' ? x.text : `(${text(x.e)})`);
const fitxa = (item, k) => (k === 0 ? xTxt(item.x) : `${item.o} ${xTxt(item.x)}`);
export const text = E => E.map(fitxa).join(' ');
/** Les fitxes d'una línia: l'enunciat (i = 0) és una sola fitxa de text; les altres, començant per «=». */
export const fitxes = (E, enunciat = false) => (enunciat ? E.map(fitxa) : ['=', ...E.map(fitxa)]);
export const textLinia = E => '= ' + text(E);
const esEnunciat = E => E.length === 1 && E[0].x.k === 't';

function valX(x) {
    return x.k === 'n' || x.k === 't' ? x.v : valor(x.e);
}
/** El valor exacte d'una expressió amb la prioritat de sempre (null si no és un decimal de com a molt 3 xifres). */
export function valor(E) {
    const termes = [];
    for (const { o, x } of E) {
        const v = valX(x);
        if (!v) return null;
        if (o === null || ADD.includes(o)) termes.push([o === '−' ? '−' : '+', v]);
        else {
            const t = termes[termes.length - 1];
            t[1] = opera(t[1], o, v);
            if (!t[1]) return null;
        }
    }
    let s = Q(0);
    for (const [o, v] of termes) {
        s = opera(s, o, v);
        if (!s) return null;
    }
    return s;
}

// ---------- El procediment de l'alumne ----------
export function etapa(E) {
    if (esEnunciat(E)) return null;
    if (E.some(i => i.x.k === 'p')) return 'par';
    if (E.length > 1 && E.some(i => MUL.includes(i.o))) return 'md';
    if (E.length > 1) return 'as';
    return null;
}
/**
 * Un pas d'una llista plana de nombres. h.calc(a, o, b) pot canviar un resultat (per a les regles errònies).
 * Torna { L, fets } o null. fets: els resultats nous, en ordre.
 */
function pasLlista(L, h = {}) {
    const calc = (a, o, b) => {
        const v = h.calc ? h.calc(a, o, b) : undefined;
        return v === undefined ? opera(a, o, b) : v;
    };
    const fets = [];
    if (L.some(t => MUL.includes(t.o))) {
        const out = [];
        const cs = new Set(cadenes(L));
        for (let s = 0; s < L.length; s++) {
            if (cs.has(s)) {
                const r = calc(L[s].x.v, L[s + 1].o, L[s + 1].x.v);
                if (!r) return null;
                out.push(it(L[s].o, N(r)));
                fets.push({ a: L[s].x.v, o: L[s + 1].o, b: L[s + 1].x.v, r });
                s++;
            } else out.push(L[s]);
        }
        return { L: out, fets };
    }
    const r = calc(L[0].x.v, L[1].o, L[1].x.v);
    if (!r) return null;
    fets.push({ a: L[0].x.v, o: L[1].o, b: L[1].x.v, r });
    return { L: [it(L[0].o, N(r)), ...L.slice(2)], fets };
}
/** Un parèntesi que ja és un nombre desapareix. */
const desfa = E => E.map(t => (t.x.k === 'p' && t.x.e.length === 1 ? it(t.o, N(t.x.e[0].x.v)) : t));

/** Un pas correcte (o amb h.calc, per a les regles). Torna { E, fets, etapa } o null. */
export function pas(E, h = {}) {
    const et = etapa(E);
    if (!et) return null;
    if (et === 'par') {
        const fets = [],
            out = [];
        for (const t of E) {
            if (t.x.k !== 'p') {
                out.push(t);
                continue;
            }
            const p = pasLlista(t.x.e, h);
            if (!p) return null;
            fets.push(...p.fets);
            out.push(it(t.o, Pa(p.L)));
        }
        return { E: desfa(out), fets, etapa: et };
    }
    const p = pasLlista(E, h);
    return p && { E: p.L, fets: p.fets, etapa: et };
}
/** Tots els passos fins a un sol nombre (null si alguna operació no és decimal o massa passos). */
export function resol(E) {
    const passos = [];
    let cur = E;
    for (let k = 0; k < 20 && etapa(cur); k++) {
        const p = pas(cur);
        if (!p) return null;
        passos.push(p);
        cur = p.E;
    }
    return etapa(cur) ? null : passos;
}

// ---------- Els problemes (el pla de l'alumne) ----------
export const TIPUS_PROBLEMA = { 1: ['part', 'mes', 'menys'], 2: ['part', 'mes', 'menys', 'succ', 'inv', 'quin', 'var'] };
/** Percentatges de la forma 1 (tots donen enters amb una base múltiple de 20) i els que s'hi afegeixen a la forma 2 (N1). */
const P1 = [5, 10, 15, 20, 25, 30, 40, 50, 75];
const P2 = [...P1, 4, 8, 12, 18, 21, 35, 60];
export const PERCENTATGES = { 1: P1, 2: P2 };

/** El pla (la línia 1 bona) d'un problema. Cada nombre porta el seu paper (tag), de què depenen les regles. */
export function plaDe(c) {
    const o = c.s > 0 ? '+' : '−';
    switch (c.tipus) {
        case 'part':
            return c.metode === 'D' ? [it(null, N(c.q)), it('·', N(pct(c.p), 'pd'))] : [it(null, N(c.p, 'pn')), it('·', N(c.q)), it(':', N(100, 'c100'))];
        case 'mes':
        case 'menys':
            if (c.metode === 'AD') return [it(null, N(c.q)), it(o, N(c.q)), it('·', N(pct(c.p), 'pd'))];
            if (c.metode === 'AC') return [it(null, N(c.q)), it(o, N(c.p, 'pn')), it('·', N(c.q)), it(':', N(100, 'c100'))];
            return [it(null, N(c.q)), it('·', N(indexQ(c.p, c.s), 'ix'))];
        case 'succ':
            return [it(null, N(c.q)), it('·', N(indexQ(c.p, c.s), 'ix')), it('·', N(indexQ(c.p2, c.s2), 'ix'))];
        case 'inv':
            return [it(null, N(c.F)), it(':', N(indexQ(c.p, c.s), 'ix'))];
        case 'quin':
            return [it(null, N(c.a)), it(':', N(c.b)), it('·', N(100, 'c100'))];
        default: // var
            return [it(null, Pa([it(null, N(c.s > 0 ? c.b : c.a)), it('−', N(c.s > 0 ? c.a : c.b))])), it(':', N(c.a)), it('·', N(100, 'c100'))];
    }
}

// Els enunciats, per context. S(q): el subjecte amb la quantitat; vUp i vDown, els verbs; preg, la pregunta.
const CONTEXTOS = {
    preu: {
        mn: 40, // la quantitat més petita que té sentit en aquest context
        discret: false, // es compten unitats senceres: la resposta no pot tenir decimals
        u: '€',
        S: q => `Un preu de ${q} €`,
        vUp: 'puja',
        vDown: 'baixa',
        preg: 'Preu final?',
        inv: (p, q, s) => `${s > 0 ? `Després de pujar un ${p} %` : `Després d'una rebaixa del ${p} %`}, un abric costa ${q} €. Preu inicial?`,
        quin: (a, b) => `Quin tant per cent és ${a} € de ${b} €?`,
        var: (a, b) => `El preu d'un llibre passa de ${a} € a ${b} €.`,
        varQ: s => (s > 0 ? 'Quin tant per cent ha augmentat?' : 'Quin tant per cent ha baixat?'),
    },
    poble: {
        mn: 200, // la quantitat més petita que té sentit en aquest context
        discret: true, // es compten unitats senceres: la resposta no pot tenir decimals
        u: 'habitants',
        S: q => `Un poble de ${q} habitants`,
        vUp: 'augmenta',
        vDown: 'disminueix',
        preg: 'Quants habitants té ara?',
        inv: (p, q, s) => `Després ${s > 0 ? "d'augmentar" : 'de disminuir'} un ${p} %, un poble té ${q} habitants. Quants en tenia abans?`,
        quin: (a, b) => `De ${b} habitants, ${a} són joves. Quin tant per cent?`,
        var: (a, b) => `Els habitants d'un poble passen de ${a} a ${b}.`,
        varQ: s => (s > 0 ? 'Quin tant per cent han augmentat?' : 'Quin tant per cent han disminuït?'),
    },
    concert: {
        mn: 100, // la quantitat més petita que té sentit en aquest context
        discret: true, // es compten unitats senceres: la resposta no pot tenir decimals
        u: 'entrades',
        S: q => `Les ${q} entrades venudes d'un concert`,
        vUp: 'augmenten',
        vDown: 'disminueixen',
        preg: 'Quantes entrades hi ha ara?',
        inv: (p, q, s) => `Després ${s > 0 ? "d'augmentar" : 'de disminuir'} un ${p} %, un concert té ${q} entrades venudes. Quantes en tenia abans?`,
        quin: (a, b) => `De ${b} entrades, se'n venen ${a}. Quin tant per cent?`,
        var: (a, b) => `Les entrades d'un concert passen de ${a} a ${b}.`,
        varQ: s => (s > 0 ? 'Quin tant per cent han augmentat?' : 'Quin tant per cent han disminuït?'),
    },
    institut: {
        mn: 200, // la quantitat més petita que té sentit en aquest context
        discret: true, // es compten unitats senceres: la resposta no pot tenir decimals
        u: 'alumnes',
        S: q => `Un institut de ${q} alumnes`,
        vUp: 'augmenta',
        vDown: 'disminueix',
        preg: 'Quants alumnes té ara?',
        inv: (p, q, s) => `Després ${s > 0 ? "d'augmentar" : 'de disminuir'} un ${p} %, un institut té ${q} alumnes. Quants en tenia abans?`,
        quin: (a, b) => `De ${b} alumnes, ${a} van en bus. Quin tant per cent?`,
        var: (a, b) => `Els alumnes d'un institut passen de ${a} a ${b}.`,
        varQ: s => (s > 0 ? 'Quin tant per cent han augmentat?' : 'Quin tant per cent han disminuït?'),
    },
    ruta: {
        mn: 20, // la quantitat més petita que té sentit en aquest context
        discret: false, // es compten unitats senceres: la resposta no pot tenir decimals
        u: 'km',
        S: q => `Una ruta de ${q} km`,
        vUp: "s'allarga",
        vDown: "s'escurça",
        preg: 'Quants km fa ara?',
        inv: (p, q, s) => `Després ${s > 0 ? "d'allargar-se" : "d'escurçar-se"} un ${p} %, una ruta fa ${q} km. Quants en feia abans?`,
        quin: (a, b) => `En una ruta de ${b} km, ${a} km són de pujada. Quin tant per cent?`,
        var: (a, b) => `Una ruta passa de ${a} km a ${b} km.`,
        varQ: s => (s > 0 ? "Quin tant per cent s'ha allargat?" : "Quin tant per cent s'ha escurçat?"),
    },
    diposit: {
        mn: 20, // la quantitat més petita que té sentit en aquest context
        discret: false, // es compten unitats senceres: la resposta no pot tenir decimals
        u: 'litres',
        S: q => `La capacitat d'un dipòsit, ${q} litres,`,
        vUp: 'augmenta',
        vDown: 'disminueix',
        preg: 'Quants litres té ara?',
        inv: (p, q, s) => `Després ${s > 0 ? "d'augmentar" : 'de disminuir'} un ${p} %, un dipòsit conté ${q} litres. Quants en contenia abans?`,
        quin: (a, b) => `Un dipòsit de ${b} litres en conté ${a}. Quin tant per cent és ple?`,
        var: (a, b) => `Un dipòsit passa de ${a} litres a ${b} litres.`,
        varQ: s => (s > 0 ? 'Quin tant per cent ha augmentat?' : 'Quin tant per cent ha disminuït?'),
    },
};
export const NOMS_CONTEXT = Object.keys(CONTEXTOS);

/** L'enunciat (la línia 0) en text. */
export function textEnunciat(c) {
    const cx = CONTEXTOS[c.context];
    const v = s => (s > 0 ? cx.vUp : cx.vDown);
    switch (c.tipus) {
        case 'part':
            return `Calcula el ${c.p} % de ${qTxt(Q(c.q))} ${cx.u}.`;
        case 'mes':
        case 'menys':
            return `${cx.S(qTxt(Q(c.q)))} ${v(c.s)} un ${c.p} %. ${cx.preg}`;
        case 'succ':
            return `${cx.S(qTxt(Q(c.q)))} ${v(c.s)} un ${c.p} % i, després, ${v(c.s2)} un ${c.p2} %. ${cx.preg}`;
        case 'inv':
            return cx.inv(c.p, qTxt(c.F), c.s);
        case 'quin':
            return cx.quin(qTxt(Q(c.a)), qTxt(Q(c.b)));
        default:
            return `${cx.var(qTxt(Q(c.a)), qTxt(Q(c.b)))} ${cx.varQ(c.s)}`;
    }
}

// Quantitats de base: la forma 1, múltiples de 20 (així una part sempre és entera); la forma 2, múltiples de 10
const BASES_1 = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 240, 300, 360, 400, 500];
const base = (r, forma, mn) => (forma === 1 ? tria(r, BASES_1.filter(b => b >= mn)) : 10 * enter(r, Math.ceil(mn / 10), 90));
const signeA = r => (r() < 0.5 ? 1 : -1);

/** Els nombres d'un problema nou (o null si no surten bé: es prova un altre). */
function problema(r, forma) {
    const tipus = tria(r, forma === 1 ? TIPUS_PROBLEMA[1] : TIPUS_PROBLEMA[2]);
    const P = forma === 1 ? P1 : P2;
    const context = tria(r, NOMS_CONTEXT);
    const mn = CONTEXTOS[context].mn;
    const c = { tipus, context, p: tria(r, P), s: tipus === 'menys' ? -1 : 1 };
    if (tipus === 'part') {
        c.q = base(r, forma, mn);
        c.metode = tria(r, ['D', 'C']);
    } else if (tipus === 'mes' || tipus === 'menys') {
        c.q = base(r, forma, mn);
        c.metode = tria(r, ['AD', 'AC', 'B']);
    } else if (tipus === 'succ') {
        c.q = base(r, forma, mn);
        // dos percentatges raonables i, sovint, un d'augment i un de disminució (el cas clàssic)
        const moderats = P.filter(x => x <= 50);
        c.p = tria(r, moderats);
        c.p2 = tria(r, moderats);
        c.s = signeA(r);
        c.s2 = r() < 0.7 ? -c.s : c.s;
    } else if (tipus === 'inv') {
        c.s = signeA(r);
        c.q = base(r, forma, mn);
        const F = qop(Q(c.q), '·', indexQ(c.p, c.s));
        if (decimals(F) > 2 || (CONTEXTOS[context].discret && F.d !== 1)) return null;
        c.F = F;
    } else if (tipus === 'quin') {
        c.b = tria(r, [20, 25, 40, 50, 60, 80, 120, 150, 200, 250, 400, 500].filter(b => b >= mn));
        const ks = [5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 80].filter(k => (c.b * k) % 100 === 0);
        if (!ks.length) return null;
        c.a = (c.b * tria(r, ks)) / 100;
    } else {
        c.s = signeA(r);
        c.a = tria(r, [20, 25, 40, 50, 60, 80, 100, 120, 150, 200, 250, 400, 500, 800].filter(a => a >= mn));
        const b = qop(Q(c.a), '·', indexQ(c.p, c.s));
        if (b.d !== 1) return null;
        c.b = b.n;
    }
    return c;
}

// ---------- Regles errònies ----------
/** Una línia 1 equivocada és acceptable: es resol fins al final i no val el mateix que l'enunciat. */
const copia = E => JSON.parse(JSON.stringify(E));
const llistaX = E => E.flatMap(t => (t.x.k === 'p' ? llistaX(t.x.e) : t.x.k === 'n' ? [t.x] : []));
const els = (ctx, tag) => ctx.pla.findIndex(t => t.x.tag === tag);
/** El pla amb l'ítem k canviat. */
const canvia = (ctx, k, f) => ctx.pla.map((t, i) => (i === k ? f(t) : t));
const pn = p => Q(p, 1);
/** Els tipus de problema on pot caure cada regla. */
const PER_TIPUS = {
    PERCENT_COM_NOMBRE: ['part', 'mes', 'menys'],
    COMA_DECIMAL: ['part', 'mes', 'menys'],
    NOMES_LA_PART: ['mes'],
    RESTA_EL_NOMBRE: ['mes', 'menys'],
    PERCENTATGES_SUMATS: ['succ'],
    INVERS_MULTIPLICA: ['inv'],
    DIVIDEIX_AL_REVES: ['quin'],
    PER_100_MAL: ['quin', 'var'],
    COMA_PRODUCTE: ['part', 'mes', 'menys', 'succ', 'inv', 'quin', 'var'],
};
/** La mateixa regla amb moltes formes: tria una a l'atzar entre les que són acceptables. */
const triaVariant = (r, variants) => {
    for (const v of barreja(r, variants)) {
        const res = v();
        if (res && resol(res.E) && valor(res.E)) return res;
    }
    return null;
};

export const REGLES = {
    // 15 % de 240 → 240 : 15, 240 · 15 o 15 · 240 (sense dividir entre 100)
    PERCENT_COM_NOMBRE: {
        fes(E, r, ctx) {
            if (!esEnunciat(E)) return null;
            const kd = els(ctx, 'pd'),
                kn = els(ctx, 'pn'),
                p = ctx.p;
            if (kd >= 0)
                return triaVariant(r, [
                    () => ({ E: canvia(ctx, kd, t => it(t.o, N(pn(p)))), dades: { mode: 'mult', p } }),
                    () => ({ E: canvia(ctx, kd, t => it(':', N(pn(p)))), dades: { mode: 'div', p } }),
                ]);
            if (kn >= 0) return { E: ctx.pla.filter(t => t.x.tag !== 'c100'), dades: { mode: 'oblida', p } };
            return null;
        },
        expl: () => `El percentatge no es pot tractar com un nombre qualsevol: un tant per cent vol dir «per cada cent».`,
    },
    // 5 % → 0,5 (o 15 % → 1,5): la coma, un lloc de menys
    COMA_DECIMAL: {
        fes(E, r, ctx) {
            // un percentatge múltiple de 10 donaria 10 % → 1 o 20 % → 2: no és una coma mal posada
            if (!esEnunciat(E) || ctx.p % 10 === 0) return null;
            const p = ctx.p;
            const kd = els(ctx, 'pd');
            if (kd >= 0) return { E: canvia(ctx, kd, t => it(t.o, N(Q(p, 10)))), dades: { p, mal: Q(p, 10), bo: pct(p), ix: false } };
            const kx = els(ctx, 'ix');
            // només l'índex d'un percentatge d'una xifra: 1,05 → 1,5 i 0,95 → 0,5
            if (kx >= 0 && p < 10) {
                const mal = qop(Q(1), ctx.s > 0 ? '+' : '−', Q(p, 10));
                return { E: canvia(ctx, kx, t => it(t.o, N(mal))), dades: { p, mal, bo: indexQ(p, ctx.s), ix: true, s: ctx.s } };
            }
            return null;
        },
        expl: () => `El percentatge no s'ha passat bé a decimal: la coma s'ha de moure dos llocs.`,
    },
    // 80 + 15 % → 80 · 0,15 (el resultat és l'augment, no el preu final)
    NOMES_LA_PART: {
        fes(E, r, ctx) {
            if (!esEnunciat(E) || ctx.s < 0) return null;
            if (ctx.metode === 'B') {
                const kx = els(ctx, 'ix');
                return { E: canvia(ctx, kx, () => it('·', N(pct(ctx.p)))), dades: { p: ctx.p, part: true, via: 'B' } };
            }
            return { E: [it(null, ctx.pla[1].x), ...ctx.pla.slice(2)], dades: { p: ctx.p, part: true, via: 'A' } };
        },
        expl: () => `Aquest resultat és només l'augment: el problema demana el valor final.`,
    },
    // 80 − 25 % → 80 − 25 (resta el nombre del percentatge)
    RESTA_EL_NOMBRE: {
        fes(E, r, ctx) {
            if (!esEnunciat(E) || ctx.metode === 'B') return null;
            return { E: [ctx.pla[0], it(ctx.s > 0 ? '+' : '−', N(ctx.p))], dades: { p: ctx.p, q: ctx.q, s: ctx.s } };
        },
        expl: () => `El percentatge és una part del nombre, no una quantitat que es pugui sumar o restar tal qual.`,
    },
    // +20 % i després −10 % → +10 %
    PERCENTATGES_SUMATS: {
        fes(E, r, ctx) {
            if (!esEnunciat(E)) return null;
            const net = qop(qop(pct(ctx.p), '·', Q(ctx.s)), '+', qop(pct(ctx.p2), '·', Q(ctx.s2)));
            const f = qop(Q(1), '+', net);
            return f && { E: [ctx.pla[0], it('·', N(f))], dades: { p: ctx.p, p2: ctx.p2, s: ctx.s, s2: ctx.s2, f, i1: indexQ(ctx.p, ctx.s), i2: indexQ(ctx.p2, ctx.s2) } };
        },
        expl: () => `Dos percentatges successius no es poden sumar: el segon s'aplica sobre una quantitat que ja ha canviat.`,
    },
    // 90 : 1,2 → 90 · 0,8 (per tornar enrere, aplica l'operació contrària)
    INVERS_MULTIPLICA: {
        fes(E, r, ctx) {
            if (!esEnunciat(E)) return null;
            const g = indexQ(ctx.p, -ctx.s);
            return { E: [ctx.pla[0], it('·', N(g))], dades: { p: ctx.p, s: ctx.s, g, i: indexQ(ctx.p, ctx.s) } };
        },
        expl: () => `Per tornar al valor inicial no n'hi ha prou de fer l'operació contrària amb el mateix percentatge: el percentatge es va aplicar sobre el valor inicial.`,
    },
    // 20 de 50: 20 : 50 → 50 : 20
    DIVIDEIX_AL_REVES: {
        fes(E, r, ctx) {
            if (!esEnunciat(E)) return null;
            return { E: [it(null, N(ctx.b)), it(':', N(ctx.a)), it('·', N(100))], dades: { a: ctx.a, b: ctx.b } };
        },
        expl: () => `La part va al numerador i el total, al denominador: no pot sortir més del 100 % si la part és més petita que el total.`,
    },
    // 0,4 · 100 → 0,4 (o 4 o 400): oblida el · 100, o el fa per 10 o per 1000
    PER_100_MAL: {
        fes(E, r) {
            if (E.length !== 2 || E[1].o !== '·' || E[1].x.k !== 'n' || E[1].x.v.n !== 100 || E[1].x.v.d !== 1 || E[0].x.k !== 'n') return null;
            const x = E[0].x.v;
            const vs = [
                { mode: 'oblida', w: x },
                { mode: 'per10', w: qop(x, '·', Q(10)) },
                { mode: 'per1000', w: qop(x, '·', Q(1000)) },
            ];
            const v = tria(r, vs);
            return { E: [it(null, N(v.w))], dades: { x, ...v } };
        },
        expl: () => `Per passar a tant per cent, s'ha de multiplicar per 100.`,
    },
    // 80 · 0,15 = 1,2 (o 120): la coma d'un producte decimal, mal posada
    COMA_PRODUCTE: {
        fes(E, r) {
            // el pas × 100 d'un tant per cent és de PER_100_MAL: amb la mateixa línia errònia, les frases no es poden distingir
            if (E.length === 2 && E[1].o === '·' && E[1].x.k === 'n' && E[1].x.v.n === 100 && E[1].x.v.d === 1) return null;
            let d = null;
            const gran = r() < 0.7;
            const p = pas(E, {
                calc: (a, o, b) => {
                    if (d || o !== '·' || (decimals(a) === 0 && decimals(b) === 0)) return undefined;
                    const v = qop(a, '·', b);
                    if (!v || v.n === 0) return undefined;
                    const w = qop(v, gran ? ':' : '·', Q(10));
                    if (decimals(w) === null || decimals(w) > MAX_DECIMALS) return undefined;
                    d = { a, b, v, w, petit: gran };
                    return w;
                },
            });
            return p && d && { E: p.E, dades: d };
        },
        expl: () => `La coma del resultat d'un producte amb decimals no és al lloc correcte: el resultat ha de tenir tants decimals com tenen els dos factors junts.`,
    },
};
/** Regles que el generador no fa servir (R7 «dividir per la quantitat nova» el David la va rebutjar, 8/12/2026: no té entrada). */
export const DESACTIVADES = [];
/** Els tipus de regla que poden sortir amb cada forma d'enunciat (la baralla de la sessió). */
export const TIPUS_PER_FORMA = {
    1: Object.keys(REGLES).filter(id => PER_TIPUS[id].some(t => TIPUS_PROBLEMA[1].includes(t))),
    2: Object.keys(REGLES),
};
/** Les regles estan lligades a una línia (la 1, o la del producte o del × 100): no té sentit evitar-ne cap. */
export const EVITA_LINIA = { fixos: Object.keys(REGLES) };

// ---------- «Per què és una errada?» ----------
// Estil après de les frases del David (artifact de la mostra, M01–M05, 9/12/2026): una frase curta que diu què és
// cert, sovint «No vol dir X, sinó que cal Y» o «Ha fet X, però hauria d'haver fet Y»; amb els nombres de la línia; sense
// «Per tant» ni explicacions llargues. Les falses comencen igual que la certa i són el que creuria un alumne amb una
// concepció errònia. DEL DAVID, literals: la certa de PERCENT_COM_NOMBRE (dividir per p), la de COMA_DECIMAL (percentatge
// sol), la de RESTA_EL_NOMBRE i la de COMA_PRODUCTE (M01, M02, M04, M05). La de NOMES_LA_PART és la de M03, que va aprovar
// sense canviar. La resta són redaccions de Claude a partir d'aquestes: el David les revisa a l'artifact de frases.
const t = q => qTxt(q);
const PERQUE = {
    PERCENT_COM_NOMBRE(d) {
        const p = d.p,
            fet = d.mode === 'div' ? 'dividir' : 'multiplicar només';
        return {
            bona:
                d.mode === 'div'
                    ? `El ${p} % no vol dir dividir per $${p}$, sinó que cal multiplicar per $${p}$ i després dividir per $100$.`
                    : `El ${p} % no vol dir multiplicar només per $${p}$, sinó que cal multiplicar per $${p}$ i després dividir per $100$.`,
            // la forma és la de la certa (i la llargada, semblant): que la certa no sigui la més llarga
            dolentes: [
                `El ${p} % no vol dir ${fet} per $${p}$, sinó que cal multiplicar per $${p}$ i després sumar $100$.`,
                `El ${p} % no vol dir ${fet} per $${p}$, sinó que cal dividir per $${p}$ i després multiplicar per $100$.`,
                `El ${p} % no vol dir ${fet} per $${p}$, sinó que cal multiplicar per $100$ i després dividir per $${p}$.`,
                `El ${p} % no vol dir ${fet} per $${p}$, sinó que cal dividir per $100$ i res més.`,
            ],
        };
    },
    COMA_DECIMAL(d) {
        const lab = d.ix ? (d.s > 0 ? `un augment del ${d.p} %` : `una disminució del ${d.p} %`) : `el ${d.p} %`;
        return {
            bona: `Per calcular ${lab} cal multiplicar per $${t(d.bo)}$.`,
            dolentes: [
                `Per calcular ${lab} cal multiplicar per $${d.p}$.`,
                `Per calcular ${lab} cal dividir per $${d.p}$.`,
                `És correcte: per calcular ${lab} cal multiplicar per $${t(d.mal)}$.`,
                d.ix ? `Per calcular ${lab} cal multiplicar per $${t(pct(d.p))}$.` : `Per calcular ${lab} cal multiplicar per $${t(Q(d.p, 1000))}$.`,
            ],
        };
    },
    NOMES_LA_PART(d) {
        return {
            bona: `Ha calculat només el ${d.p} %, però el problema demana el valor final: havia de sumar-lo al valor inicial.`,
            dolentes: [
                `Ha calculat només el ${d.p} %, però el problema demana el valor final: havia de restar-lo al valor inicial.`,
                `Ha calculat només el ${d.p} %, però el problema demana el valor final: havia de sumar $${d.p}$ al valor inicial.`,
                `Ha calculat només el ${d.p} %, però el problema demana el valor final: havia de multiplicar-lo per $${d.p}$.`,
                `És correcte: un augment del ${d.p} % és el ${d.p} % del valor inicial.`,
            ],
        };
    },
    RESTA_EL_NOMBRE(d) {
        const v = d.s > 0 ? 'sumat' : 'restat',
            c = d.s > 0 ? 'restat' : 'sumat';
        return {
            bona: `Ha ${v} $${d.p}$ al valor inicial, però hauria d'haver ${v} el ${d.p} % del valor inicial.`,
            dolentes: [
                `Ha ${v} $${d.p}$ al valor inicial, però hauria d'haver ${c} el ${d.p} % del valor inicial.`,
                `Ha ${v} $${d.p}$ al valor inicial, però hauria d'haver multiplicat el valor inicial per $${d.p}$.`,
                `Ha ${v} $${d.p}$ al valor inicial, però hauria d'haver ${v} $${t(pct(d.p))}$ al valor inicial.`,
                `És correcte: ${d.s > 0 ? 'un augment' : 'una disminució'} del ${d.p} % vol dir ${d.s > 0 ? 'sumar' : 'restar'} $${d.p}$.`,
            ],
        };
    },
    PERCENTATGES_SUMATS(d) {
        return {
            bona: `Ha ajuntat els dos percentatges en un de sol, però hauria d'haver multiplicat per $${t(d.i1)}$ i després per $${t(d.i2)}$.`,
            dolentes: [
                `Ha ajuntat els dos percentatges en un de sol, però hauria d'haver multiplicat $${d.p}$ per $${d.p2}$.`,
                `Ha ajuntat els dos percentatges en un de sol, però hauria d'haver aplicat només el ${d.p2} %.`,
                ...(igualQ(d.i1, d.i2) ? [] : [`Ha ajuntat els dos percentatges en un de sol, però hauria d'haver multiplicat per $${t(d.i1)}$ i després per $${t(d.i1)}$.`]),
                `Ha ajuntat els dos percentatges en un de sol, però hauria d'haver sumat $${d.p}$ i $${d.p2}$ al valor inicial.`,
                `És correcte: dos percentatges successius es poden ajuntar en un de sol.`,
            ],
        };
    },
    INVERS_MULTIPLICA(d) {
        return {
            bona: `Ha multiplicat per $${t(d.g)}$, però hauria d'haver dividit per $${t(d.i)}$.`,
            dolentes: [
                `Ha multiplicat per $${t(d.g)}$, però hauria d'haver ${d.s > 0 ? 'restat' : 'sumat'} el ${d.p} % al valor final.`,
                `Ha multiplicat per $${t(d.g)}$, però hauria d'haver dividit per $${t(d.g)}$.`,
                `Ha multiplicat per $${t(d.g)}$, però hauria d'haver dividit per $${d.p}$.`,
                `És correcte: per desfer ${d.s > 0 ? "l'augment" : 'la disminució'} del ${d.p} % cal fer l'operació contrària amb el mateix ${d.p} %.`,
            ],
        };
    },
    DIVIDEIX_AL_REVES(d) {
        const [a, b] = [t(Q(d.a)), t(Q(d.b))];
        return {
            bona: `Ha dividit $${b} : ${a}$, però hauria d'haver dividit $${a} : ${b}$.`,
            dolentes: [
                `Ha dividit $${b} : ${a}$, però hauria d'haver multiplicat $${a} · ${b}$.`,
                `Ha dividit $${b} : ${a}$, però hauria d'haver restat $${b} − ${a}$.`,
                `Ha dividit $${b} : ${a}$, però hauria d'haver dividit $${a} : 100$.`,
                `És correcte: en un tant per cent sempre es divideix el nombre més gran entre el més petit.`,
            ],
        };
    },
    PER_100_MAL(d) {
        const x = t(d.x),
            alt = { oblida: '$10$', per10: '$1000$', per1000: '$10$' }[d.mode];
        const inici = d.mode === 'oblida' ? `Ha escrit $${x}$` : `Ha multiplicat $${x}$ per $${d.mode === 'per10' ? 10 : 1000}$`;
        return {
            bona: `${inici}, però hauria d'haver multiplicat $${x}$ per $100$.`,
            dolentes: [
                `${inici}, però hauria d'haver dividit $${x}$ per $100$.`,
                `${inici}, però hauria d'haver afegit $100$ al nombre $${x}$.`,
                `${inici}, però hauria d'haver multiplicat $${x}$ per ${alt}.`,
                d.mode === 'oblida' ? `És correcte: $${x}$ ja és el tant per cent.` : `És correcte: per passar a tant per cent cal multiplicar per $${d.mode === 'per10' ? 10 : 1000}$.`,
            ],
        };
    },
    COMA_PRODUCTE(d) {
        // l'altra posició errònia de la coma: si va escriure v/10, l'altra és v · 10, i al revés
        const altre = d.petit ? qop(d.v, '·', Q(10)) : qop(d.v, ':', Q(10));
        return {
            bona: `S'ha equivocat calculant, perquè $${t(d.a)} · ${t(d.b)} = ${t(d.v)}$.`,
            dolentes: [
                `S'ha equivocat calculant, perquè $${t(d.a)} · ${t(d.b)} = ${t(altre)}$.`,
                `S'ha equivocat calculant, perquè s'havia de fer $${t(d.a)} : ${t(d.b)}$.`,
                `S'ha equivocat calculant, perquè s'havia de fer $${t(d.a)} + ${t(d.b)}$.`,
                `És correcte, perquè $${t(d.a)} · ${t(d.b)} = ${t(d.w)}$.`,
            ],
        };
    },
};
/** Les frases de «Per què?» d'una errada (la bona i els distractors). */
export const frasesPerque = (id, dades) => PERQUE[id](dades);

// ---------- Per què una línia bona és bona ----------
const perQueBona = () => 'En aquesta línia no hi ha cap errada.';

// ---------- Versemblança ----------
/**
 * Una errada de coma d'un producte (COMA_PRODUCTE) no s'injecta a la línia j si en un pas anterior correcte l'alumne ja
 * havia fet bé un producte amb decimals. Les altres regles són de plantejament o del × 100: sense filtre.
 */
export const FILTRADES = ['COMA_PRODUCTE'];
export function versemblant(id, linies, j) {
    if (!FILTRADES.includes(id)) return true;
    for (let i = 2; i < j; i++) {
        if (!igualQ(valor(linies[i]), valor(linies[i - 1]))) continue;
        if (REGLES[id].fes(linies[i - 1], creaAtzar(i))) return false;
    }
    return true;
}

// ---------- Marge, «Corregeix-la» ----------
const MAXIM = 20000;
/** Cap línia no té nombres negatius ni enormes. */
function dinsMarge(E) {
    const v = valor(E);
    if (!v || v.n < 0 || v.n / v.d > MAXIM) return false;
    return llistaX(E).every(x => x.v.n >= 0 && x.v.n / x.v.d <= MAXIM);
}
/** Una variant equivocada de la línia bona, per a «Corregeix-la»: un nombre amb la coma desplaçada o canviat un xic. */
function retoca(r, bona) {
    const nombres = [];
    const visita = (E, camí) =>
        E.forEach((tt, i) => {
            if (tt.x.k === 'p') visita(tt.x.e, [...camí, i]);
            else if (tt.x.k === 'n') nombres.push([...camí, i]);
        });
    visita(bona, []);
    const c = tria(r, nombres);
    const E = copia(bona);
    let ref = E;
    for (const i of c.slice(0, -1)) ref = ref[i].x.e;
    const item = ref[c[c.length - 1]];
    const v = item.x.v;
    const vs = [qop(v, '·', Q(10)), qop(v, ':', Q(10)), qop(v, '+', Q(1)), qop(v, '−', Q(1))].filter(w => w && w.n > 0 && decimals(w) !== null && decimals(w) <= MAX_DECIMALS);
    item.x = N(tria(r, vs));
    return E;
}

// ---------- L'exemple ----------
/** La línia j bona: la 1 és el pla; les altres, el pas de sempre a partir de la línia d'abans. */
const bonaLinia = (linies, j, ctx) => (j === 1 ? ctx.pla : pas(linies[j - 1]).E);
function resolucioDes(resolucio, linies, marques, ctx) {
    if (!marques.length) return resolucio;
    const j = Math.min(...marques.map(c => c.j));
    const bona = bonaLinia(linies, j, ctx);
    return [...linies.slice(0, j), bona, ...(resol(bona) || []).map(p => p.E)];
}
function construeix(r, o) {
    const { llavor, nivell, e0, linies, marques, compensades, ctx, resolucio } = o;
    const ex = construeixExemple(
        r,
        {
            activitat: 'percentatges',
            fitxes,
            textLinia,
            solucio: qTxt(valor(e0)),
            errada: c => {
                const abans = linies[c.j - 1];
                return {
                    bona: bonaLinia(linies, c.j, ctx),
                    frases: PERQUE[c.id](c.res.dades),
                    expl: REGLES[c.id].expl(c.res.dades),
                    admet: E => !!valor(E) && !igualQ(valor(E), valor(abans)),
                    // les altres regles a la mateixa línia, i la mateixa línia amb un nombre retocat
                    alternatives: Object.entries(REGLES)
                        .filter(([id]) => id !== c.id && !DESACTIVADES.includes(id) && PER_TIPUS[id].includes(ctx.tipus))
                        .map(([, rg]) => () => rg.fes(abans, r, ctx)?.E),
                    retoca: () => retoca(r, bonaLinia(linies, c.j, ctx)),
                };
            },
            correcta: () => perQueBona(),
        },
        { llavor, nivell, linies, marques, resolucio: resolucioDes(resolucio, linies, marques, ctx) },
    );
    ex.compensades = !!compensades;
    ex.problema = ctx.tipus;
    if (compensades) ex.nota = notaCalcul(ex.solucio);
    return ex;
}

/** Comprova un exemple. Torna la llista de problemes ([] si és bo). */
export const valida = ex =>
    validaCalcul(ex, {
        valor,
        teValor: v => !!v,
        igual: igualQ,
        etapa,
        textos: { senseValor: i => `línia ${i}: no té valor`, final: "l'última línia no és un sol nombre" },
        extra: (ls, i) => (textLinia(ls[i]) === textLinia(ls[i - 1]) ? [`línia ${i}: és igual que l'anterior`] : []),
    });

// ---------- El bucle comú ----------
const LIMITS = { 1: [3, 5], 2: [3, 7] };
/** Quina part dels enunciats amb una errada admet COMA_PRODUCTE. */
export const PROPORCIO_COMA = 0.35;
/** Totes les línies bones d'un problema tenen nombres enters (forma 1) o com a molt 2 decimals (forma 2), llevat dels factors. */
function nombresBons(linies, forma) {
    return linies.slice(1).every(E => llistaX(E).every(x => (x.tag === 'pd' || x.tag === 'ix' ? true : forma === 1 ? x.v.d === 1 : (decimals(x.v) ?? 9) <= 2)));
}
/** L'activitat per al bucle comú (js/motor/generacio.js): la matemàtica dels percentatges. */
const ACTIVITAT = {
    nom: 'percentatges',
    regles: REGLES,
    limits: LIMITS,
    maxFix: 8,
    permesa: (id, linies, j, ctx) => !DESACTIVADES.includes(id) && PER_TIPUS[id].includes(ctx.tipus) && (id !== 'COMA_PRODUCTE' || ctx.coma) && versemblant(id, linies, j),
    fes: (regla, abans, r, ctx) => regla.fes(abans, r, ctx),
    resol: E => resol(E),
    valor: E => valor(E),
    teValor: v => !!v,
    igual: igualQ,
    dinsMarge: E => dinsMarge(E),
    enunciat(r, { forma, fix, o }) {
        if (fix) return null;
        const c = problema(r, forma);
        if (!c) return null;
        const pla = plaDe(c);
        const resposta = valor(pla);
        if (!resposta) return null;
        const pass = resol(pla);
        if (!pass) return null;
        const e0 = [it(null, { k: 't', text: textEnunciat(c), v: resposta })];
        const linies = [e0, pla, ...pass.map(p => p.E)];
        if (!linies.every(dinsMarge) || !nombresBons(linies, forma)) return null;
        // la resposta d'un problema de tant per cent és entera, i la línia 1 no és ja el resultat
        if (c.tipus === 'quin' || c.tipus === 'var') if (resposta.d !== 1) return null;
        // quan es compten persones o entrades, la resposta és entera
        if (CONTEXTOS[c.context].discret && !['quin', 'var'].includes(c.tipus) && resposta.d !== 1) return null;
        // COMA_PRODUCTE es pot aplicar a gairebé tots els problemes: només en una part dels enunciats d'una errada (que no
        // sigui la meitat de les errades), i sempre quan en calen dues (la segona sol ser d'aquest tipus o de PER_100_MAL)
        return { e0, linies, ctx: { ...c, pla, coma: o.errades === 2 || r() < PROPORCIO_COMA } };
    },
    // les errades que es compensen són rares: si en cent enunciats no n'ha sortit cap, l'exemple en té dues que no es compensen
    abandonaCompensades: intent => intent >= 100,
    parellsPerTipus: false,
    evita: EVITA_LINIA,
    limitEvita: 0,
    construeix: (r, o) => construeix(r, o),
    valida: ex => valida(ex),
};

/**
 * Un exemple nou (pur i determinista).
 * @param {object} o { llavor, nivell (forma 1 o 2), errades (0–2), compensades, filtre?, tipus?, prefereix? }
 */
export const generaExemple = creaGenerador(ACTIVITAT);
