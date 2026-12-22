/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/util.js
 * ROL: Petites eines que fan servir diversos mòduls (auditoria 2, C4).
 * ARQUITECTURA:
 * - esc(s): text segur dins d'HTML.
 * - menys(n): un enter amb el signe menys tipogràfic (−3).
 * - llista(xs, buit): «a, b i c» (buit si la llista és buida).
 * - apostrofa(t): «el $1$» → «l'$1$», «del $11$» → «de l'$11$» (u i onze comencen per vocal), en un text amb fórmules.
 * - escala(el): quants píxels de pantalla fa un píxel CSS de l'element (el mode projector amplia la pàgina amb zoom).
 * - mcd(a, b) (0 si tots dos són 0) i mcm(a, b): els fan servir els generadors.
 * - esTactil(): hi ha algun punter tàctil (any-pointer: coarse): un Chromebook tàctil en mode
 *   portàtil també ho és (auditoria T4). Decideix el llaç i el teclat de la pàgina.
 * - puntPrincipalTactil(): el punter principal és tàctil (pointer: coarse). Només per no posar
 *   el focus al camp d'escriure, que obriria el teclat del sistema.
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const menys = n => (n < 0 ? '−' + Math.abs(n) : String(n));
export const llista = (xs, buit) => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' i ' + xs[xs.length - 1] : xs.length ? xs[0] : buit);
const coincideix = q => typeof matchMedia === 'function' && matchMedia(q).matches;
export const esTactil = () => coincideix('(any-pointer: coarse)');
export const puntPrincipalTactil = () => coincideix('(pointer: coarse)');
/** getBoundingClientRect() i els esdeveniments van en píxels de pantalla; left, top, width i els SVG, en píxels CSS. */
export function escala(el) {
    if (el.currentCSSZoom) return el.currentCSSZoom;
    // un navegador que no ho diu: es mesura (offsetWidth és un enter, i sense ampliació ha de donar 1 exacte)
    const z = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1;
    return Math.abs(z - 1) < 0.01 ? 1 : z;
}
/** Només davant d'un 1 o un 11 que no continuen amb una altra xifra («el $11x$» → «l'$11x$», però «el $12$»). */
const APOSTROF = { el: "l'", El: "L'", del: "de l'", Del: "De l'", al: "a l'", Al: "A l'" };
export const apostrofa = t =>
    String(t).replace(/(^|[^\p{L}])(el|El|del|Del|al|Al) (\*\*)?\$(?=(?:1|11)(?!\d))/gu, (m, ab, art, neg = '') => ab + APOSTROF[art] + neg + '$');
export const mcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
};
export const mcm = (a, b) => (a / mcd(a, b)) * b;
