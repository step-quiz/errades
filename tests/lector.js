// tests/lector.js — llegeix les fórmules tal com les veu l'alumne i les calcula, amb nombres racionals exactes.
//
// A posta, no fa servir res dels generadors ni de les seves dades internes: només el text («2 · (x − 3)», «{35|x}»,
// «3^2», «7,5»). Així, un error del generador no es pot amagar darrere del mateix error a la prova.
const mcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
};
/** Un racional simplificat, { n, d } amb d > 0. */
export const R = (n, d = 1n) => {
    n = BigInt(n);
    d = BigInt(d);
    if (d === 0n) throw new Error('divisió per zero');
    if (d < 0n) [n, d] = [-n, -d];
    const k = mcd(n, d) || 1n;
    return { n: n / k, d: d / k };
};
export const iguals = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
export const suma = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
export const producte = (a, b) => R(a.n * b.n, a.d * b.d);
export const oposat = a => R(-a.n, a.d);
export const invers = a => R(a.d, a.n);
const ZERO = R(0),
    UN = R(1);

// Polinomis en x (la llista de coeficients) i quocients de polinomis { p, q }: n'hi ha prou per a {35|x} = 5
const poda = p => {
    p = p.slice();
    while (p.length > 1 && p[p.length - 1].n === 0n) p.pop();
    return p;
};
const pSuma = (a, b) => poda(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => suma(a[i] || ZERO, b[i] || ZERO)));
const pProducte = (a, b) => {
    const o = Array(a.length + b.length - 1).fill(ZERO);
    a.forEach((x, i) => b.forEach((y, j) => (o[i + j] = suma(o[i + j], producte(x, y)))));
    return poda(o);
};
const Q = (p, q = [UN]) => ({ p, q });
const qSuma = (a, b) => Q(pSuma(pProducte(a.p, b.q), pProducte(b.p, a.q)), pProducte(a.q, b.q));
const qProducte = (a, b) => Q(pProducte(a.p, b.p), pProducte(a.q, b.q));
const qOposat = a => Q(a.p.map(oposat), a.q);
const qInvers = a => {
    if (a.p.length === 1 && a.p[0].n === 0n) throw new Error('divisió per zero');
    return Q(a.q, a.p);
};

/** Una expressió en text → el seu quocient de polinomis. Operadors: + − · : / ^, parèntesis, {a|b} i decimals amb coma. */
function llegeix(text) {
    const s = String(text).replace(/−/g, '-');
    const fitxes = s.match(/\d+(?:,\d+)?|[-+·:/()|{}^x]/g) || [];
    if (fitxes.join('') !== s.replace(/\s/g, '')) throw new Error(`no entenc «${text}»`);
    let k = 0;
    const menja = c => {
        if (fitxes[k++] !== c) throw new Error(`esperava «${c}» a «${text}»`);
    };
    function sumes() {
        let a = termes();
        while (fitxes[k] === '+' || fitxes[k] === '-') a = fitxes[k++] === '+' ? qSuma(a, termes()) : qSuma(a, qOposat(termes()));
        return a;
    }
    function termes() {
        let negatiu = false;
        while (fitxes[k] === '-' || fitxes[k] === '+') if (fitxes[k++] === '-') negatiu = !negatiu;
        let a = factor();
        while (['·', ':', '/'].includes(fitxes[k])) a = fitxes[k++] === '·' ? qProducte(a, factor()) : qProducte(a, qInvers(factor()));
        return negatiu ? qOposat(a) : a;
    }
    function factor() {
        // 3x i 2(x + 1): sense signe de multiplicar
        let a = atom();
        while (fitxes[k] === 'x' || fitxes[k] === '(') a = qProducte(a, atom());
        return a;
    }
    function atom() {
        const c = fitxes[k++];
        let a;
        if (/^\d/.test(c || '')) {
            const [e, f = ''] = c.split(',');
            a = Q([R(BigInt(e + f), 10n ** BigInt(f.length))]);
        } else if (c === 'x') a = Q([ZERO, UN]);
        else if (c === '(') {
            a = sumes();
            menja(')');
        } else if (c === '{') {
            const n = sumes();
            menja('|');
            const d = sumes();
            menja('}');
            a = qProducte(n, qInvers(d));
        } else throw new Error(`no entenc «${text}»`);
        if (fitxes[k] === '^') {
            const e = Number(fitxes[k + 1]);
            k += 2;
            let r = a;
            for (let i = 1; i < e; i++) r = qProducte(r, a);
            a = r;
        }
        return a;
    }
    const r = sumes();
    if (k !== fitxes.length) throw new Error(`sobra text a «${text}»`);
    return r;
}
/** El valor d'una expressió sense x. */
export function valor(text) {
    const { p, q } = llegeix(text);
    if (p.length > 1 || q.length > 1) throw new Error(`hi ha una x a «${text}»`);
    return producte(p[0], invers(q[0]));
}
/** La solució d'una equació «A = B» de primer grau, o null si no en té exactament una. */
export function solucio(text) {
    const costats = String(text).split('=');
    if (costats.length !== 2) throw new Error(`no és una equació: «${text}»`);
    const { p, q } = qSuma(llegeix(costats[0]), qOposat(llegeix(costats[1])));
    if (p.length !== 2) return null;
    const x = producte(oposat(p[0]), invers(p[1]));
    // la solució no pot anul·lar cap denominador
    let v = ZERO,
        w = UN;
    for (const c of q) {
        v = suma(v, producte(c, w));
        w = producte(w, x);
    }
    return v.n === 0n ? null : x;
}
