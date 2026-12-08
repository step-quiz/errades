/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/llibreta-respostes.js
 * ROL: El bloc «Les teves respostes» del final de l'exercici: el que ha fet l'alumne real, pas per pas, fora de la
 *      llibreta de l'alumne fictici. Funcions pures, sense DOM (les fa servir js/motor/llibreta.js).
 * ARQUITECTURA:
 * - Dues veus separades: la llibreta (l'alumne fictici i les correccions del professor, amb ✓ i ✗) es queda
 *   sencera a dalt; aquí, a sota, només les respostes de l'alumne real, cadascuna amb «Bé» (lila) o «No» (gris),
 *   sempre amb paraules, i els punts que ha costat cada «No». La línia bona no es repeteix: és a la llibreta.
 * - respostesFinal(S, ex) → { html, pla }: pla és el mateix en text, per al lector de pantalla.
 * - Es llegeix de S.registre (js/motor/estat.js). Una sessió desada abans que hi hagués registre se'n reconstrueix
 *   un d'aproximat amb S.revisades, S.trobades, S.ajuda i S.respostes.
 * - Amb dues errades, un apartat per errada («Línia 2», «Línia 5»); amb una, sense títol.
 * - L'última fila, els punts com a resta («Punts: 10 − 2 − 1 = 7.»), només si se n'ha perdut algun.
 * - Els textos, a TEXTOS_FINAL. Les frases de «Per què?» són les del generador, sense tocar-les.
 * DEPENDÈNCIES: js/motor/estat.js, js/motor/llibreta-text.js, js/motor/util.js, js/comu/punts.js.
 * ============================================================================
 */
import { errades, punts, PUNTS_PER_FALLADA } from './estat.js';
import { txt, textPla } from './llibreta-text.js';
import { esc } from './util.js';
import { PUNTS_MAX, puntsAmbErrors } from '../comu/punts.js';

/** Els punts que treu cada intent fallat (una línia bona, un terme bo, «No hi ha cap errada» quan n'hi ha). */
const PUNTS_PER_ERROR = PUNTS_MAX - puntsAmbErrors(1);
const menys = p => `${p} ${p === 1 ? 'punt' : 'punts'} menys`;
/** Una fórmula dins d'un text: sense «$», perquè no en pugui trencar el format (també el que ha escrit l'alumne). */
const f = s => '$' + String(s).replace(/[$]/g, '') + '$';
/** Un terme de la línia, sense l'espai de després del signe: «+ 8» → «+8». */
const terme = t => f(String(t).replace(/^([+−·:]) /, '$1'));
const termes = ts => ts.map(terme).join(' i ');

export const TEXTOS_FINAL = {
    titol: 'Les teves respostes',
    linia: k => `Línia ${k}`,
    be: 'Bé',
    no: 'No',
    tocada: i => `Has tocat la línia ${i}, que era correcta (${menys(PUNTS_PER_ERROR)}).`,
    trobada: k => `Has trobat la línia ${k}.`,
    ensenyada: k => `No has trobat la línia ${k}: te l'hem ensenyada.`,
    terme: t => `Has trobat el terme equivocat, ${terme(t)}.`,
    termeUnDeDos: 'Has trobat un dels dos termes equivocats.',
    termeBo: (ts, llac) => `Has ${llac ? 'encerclat' : 'triat'} ${termes(ts)}, que ${ts.length > 1 ? 'eren correctes' : 'era correcte'} (${menys(PUNTS_PER_ERROR)}).`,
    termeEnsenyat: "T'hem ensenyat el terme equivocat.",
    perque: 'Per què és una errada?',
    perqueMenys: `Per què és una errada? (${menys(PUNTS_PER_FALLADA)})`,
    hasTriat: 'Has triat:',
    laCerta: 'La certa:',
    corregeixBe: 'Corregeix-la: has triat la línia bona.',
    corregeixNo: t => `Corregeix-la: has triat ${f(t)} (${menys(PUNTS_PER_FALLADA)}).`,
    escritBe: t => `Corregeix-la: has escrit ${f(t)}.`,
    escritNo: t => (t ? `Corregeix-la: has escrit ${f(t)}, i no era així (${menys(PUNTS_PER_FALLADA)}).` : `Corregeix-la: no has escrit res (${menys(PUNTS_PER_FALLADA)}).`),
    capNo: mes => `Has dit que no hi havia cap ${mes ? 'més errada' : 'errada'}, i n'hi havia (${menys(PUNTS_PER_ERROR)}).`,
    capBe: mes => (mes ? "Has vist que no n'hi havia cap més." : 'Has vist que no hi havia cap errada.'),
    totes: 'No hi havia cap errada: totes les línies eren correctes.',
    punts: (resta, p) => `Punts: ${PUNTS_MAX} ${resta.map(r => `− ${r}`).join(' ')} = ${p}.`,
    puntsAjuda: "Punts: 0, perquè t'hem hagut d'ensenyar la resposta.",
};

/** Un registre aproximat per a una sessió desada abans que n'hi hagués (no sap l'ordre ni els termes). */
function reconstrueix(S, ex) {
    const ks = errades(ex),
        reg = [];
    for (const i of S.revisades || []) reg.push({ t: 'linia', i, e: ks.find(k => k > i) ?? null });
    for (const k of ks) {
        if (!(S.trobades || []).includes(k)) continue;
        const r = (S.respostes || {})[k] || {},
            e = ex.errades[k];
        const ensenyada = (S.ajuda || []).includes(k) && r.perque === undefined && r.corregeix === undefined;
        reg.push({ t: ensenyada ? 'ensenya' : 'troba', e: k });
        if (r.perque !== undefined) reg.push({ t: 'perque', e: k, j: r.perque, ok: !!(e.perque[r.perque] || [])[1] });
        if (r.corregeix !== undefined) reg.push({ t: 'corregeix', e: k, j: r.corregeix, ok: !!(e.opcions[r.corregeix] || [])[1] });
    }
    return reg;
}

/** Una fila: { ok, tx } o, a «Per què?», { ok, tx, frases: [[classe, etiqueta, frase]] }. */
function fila(pas, ex) {
    const T = TEXTOS_FINAL,
        e = pas.e === null || pas.e === undefined ? null : ex.errades[pas.e];
    const bons = e ? e.termes || [e.terme] : [];
    switch (pas.t) {
        case 'linia':
            return { ok: false, tx: T.tocada(pas.i) };
        case 'troba':
            return { ok: true, tx: T.trobada(pas.e) };
        case 'ensenya':
            return { ok: false, tx: T.ensenyada(pas.e), sub: e && e.expl };
        case 'terme':
            if (pas.ok) return { ok: true, tx: bons.length > 1 ? T.termeUnDeDos : T.terme(ex.linies[pas.e][bons[0]]) };
            return { ok: false, tx: T.termeBo((pas.js || []).filter(j => !bons.includes(j)).map(j => ex.linies[pas.e][j]), pas.llac) };
        case 'termeEnsenyat':
            return { ok: false, tx: T.termeEnsenyat };
        case 'perque': {
            const certa = e.perque.find(([, b]) => b);
            if (pas.ok) return { ok: true, tx: T.perque, frases: [['certa', '', certa[0]]] };
            return { ok: false, tx: T.perqueMenys, frases: [['triada', T.hasTriat, e.perque[pas.j][0]], ['certa', T.laCerta, certa[0]]] };
        }
        case 'corregeix':
            return pas.ok ? { ok: true, tx: T.corregeixBe } : { ok: false, tx: T.corregeixNo(e.opcions[pas.j][0]) };
        case 'escriu':
            return pas.ok ? { ok: true, tx: T.escritBe(pas.text) } : { ok: false, tx: T.escritNo(pas.text) };
        case 'cap':
            return pas.ok ? { ok: true, tx: T.capBe(pas.mes) } : { ok: false, tx: T.capNo(pas.mes) };
        case 'totes':
            return { ok: false, tx: T.totes };
        default:
            return null;
    }
}

/** Els punts que ha costat cada pas (en l'ordre en què han passat). */
const costa = pas =>
    (pas.t === 'linia' || (pas.t === 'terme' && !pas.ok) || (pas.t === 'cap' && !pas.ok) ? PUNTS_PER_ERROR : 0) ||
    ((pas.t === 'perque' || pas.t === 'corregeix' || pas.t === 'escriu') && !pas.ok ? PUNTS_PER_FALLADA : 0);

export function respostesFinal(S, ex) {
    const T = TEXTOS_FINAL;
    const reg = S.registre && S.registre.length ? S.registre : reconstrueix(S, ex);
    const ks = errades(ex);
    // els apartats: un per errada, en ordre, i al final el que no és de cap errada
    const grups = [...ks.map(k => ({ k, passos: reg.filter(p => p.e === k) })), { k: null, passos: reg.filter(p => p.e === null || p.e === undefined) }].filter(g => g.passos.length);
    const ambTitol = ks.length > 1;
    let html = `<section class="respostes" aria-label="${esc(T.titol)}"><h3 class="respostes-t">${esc(T.titol)}</h3>`;
    const pla = [T.titol + '.'];
    for (const g of grups) {
        if (ambTitol && g.k !== null) {
            html += `<h4 class="respostes-l">${esc(T.linia(g.k))}</h4>`;
            pla.push(T.linia(g.k) + '.');
        }
        html += '<ul class="rs">';
        for (const pas of g.passos) {
            const r = fila(pas, ex);
            if (!r) continue;
            const v = r.ok ? T.be : T.no;
            let cos = `<p>${txt(r.tx)}</p>`;
            for (const [cls, et, frase] of r.frases || []) cos += `<p class="rs-frase ${cls}">${et ? `<span class="rs-et">${esc(et)}</span> ` : ''}${txt(frase)}</p>`;
            if (r.sub) cos += `<p class="rs-frase">${txt(r.sub)}</p>`;
            html += `<li class="${r.ok ? 'si' : 'no'}"><span class="rs-v">${esc(v)}</span><div class="rs-tx">${cos}</div></li>`;
            pla.push(`${v}: ${textPla(r.tx)}${(r.frases || []).map(([, et, frase]) => `${et ? ' ' + et : ''} ${textPla(frase)}`).join('')}${r.sub ? ' ' + textPla(r.sub) : ''}`);
        }
        html += '</ul>';
    }
    // els punts, com a resta, si se n'ha perdut algun; si la resta no dona el que diu la franja (un registre
    // reconstruït), només el total
    const p = punts(S);
    let lp = '';
    if ((S.ajuda || []).length) lp = T.puntsAjuda;
    else {
        const resta = reg.map(costa).filter(Boolean);
        const total = PUNTS_MAX - resta.reduce((a, b) => a + b, 0);
        if (resta.length) lp = total === p ? T.punts(resta, p) : `Punts: ${p}.`;
    }
    if (lp) {
        html += `<p class="rs-punts">${esc(lp)}</p>`;
        pla.push(lp);
    }
    html += '</section>';
    return { html, pla: pla.join(' ') };
}
