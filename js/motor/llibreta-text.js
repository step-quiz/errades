/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/llibreta-text.js
 * ROL: Els textos fixos de la llibreta i el format de les fórmules: funcions pures, sense DOM (les fa servir
 *      js/motor/llibreta.js, que les reexporta, i js/motor/sessio.js).
 * ARQUITECTURA:
 * - fm(s): una expressió en HTML (fraccions {a|b} apilades, x en cursiva, potències 3^2, parèntesis alts a fraccions).
 * - txt(s): un text amb fórmules entre $…$ i **negreta**. Hi posa els apòstrofs de l'1 i de l'11 («l'$1$»), i textPla també.
 * - parts(L) / partsTxt(s): els dos membres d'una línia (de fitxes o de text).
 * - llegible(s) i textPla(s): el text per al lector de pantalla («{35|x} = 5» → «35 partit per x igual a 5»).
 * - TEXTOS (per activitat), TEXTOS_ETAPA2 (consignes, etiquetes, rètols) i textSolucio(activitat, solucio), el text
 *   de la solució per al lector de pantalla.
 * - Tot passa per esc(): el contingut és nostre, però així no hi ha cap camí per injectar marques.
 * DEPENDÈNCIES: js/motor/util.js.
 * ============================================================================
 */
import { esc, apostrofa } from './util.js';

/** Marca els parèntesis que no són dins d'una fracció (\u0001(\u0002), perquè fm els posi en un <span class="pg">. */
const marcaParentesis = s => {
    let fondaria = 0,
        o = '';
    for (const c of String(s)) {
        if (c === '{') fondaria++;
        else if (c === '}') fondaria--;
        o += fondaria === 0 && (c === '(' || c === ')') ? '\u0001' + c + '\u0002' : c;
    }
    return o;
};
/** Una expressió: fraccions {a|b} apilades, la x en cursiva i les potències (3^2) amb l'exponent a dalt. Els parèntesis
 *  de fora de les fraccions van dins de <span class="pg">: a les fraccions, el CSS els fa alts com una fracció apilada;
 *  a les altres activitats no canvia res. */
export const fm = s =>
    esc(marcaParentesis(s))
        .replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>')
        .replace(/x/g, '<i>x</i>')
        .replace(/\^(\d+)/g, '<sup>$1</sup>')
        .replace(/\u0001(.)\u0002/g, '<span class="pg">$1</span>');
/** Els membres d'una línia de fitxes: [esquerre, hi ha «=», dret]. Sense «=» (l'enunciat de prioritat), tot és el dret. */
export const parts = L => {
    const q = L.indexOf('=');
    return q < 0 ? [[], false, L, 0] : [L.slice(0, q), true, L.slice(q + 1), q + 1];
};
/** El mateix per a una línia en text: «2x + 4 = 13», «= 3 + 8» o «3 + 4 · 2». */
export const partsTxt = s => {
    if (s.startsWith('= ')) return ['', true, s.slice(2)];
    const k = s.indexOf(' = ');
    return k < 0 ? ['', false, s] : [s.slice(0, k), true, s.slice(k + 3)];
};
export const TEXTOS = {
    equacions: {
        fet: 'ha resolt aquesta equació',
        on: "que no es pot deduir de l'anterior",
        ons: 'que, cadascuna, no es pot deduir de la línia anterior',
        teclat: ['7', '8', '9', '⌫', '4', '5', '6', 'x', '1', '2', '3', '/', '+', '0', '−'],
        exemple: '+8',
    },
    prioritat: { fet: 'ha calculat aquesta expressió', on: "on s'ha equivocat", ons: "on s'ha equivocat", teclat: ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', '0'], exemple: '12' },
    // la fracció s'escriu 13/12
    fraccions: { fet: 'ha calculat aquesta expressió', on: "on s'ha equivocat", ons: "on s'ha equivocat", teclat: ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', '/', '0'], exemple: '3/4' },
};
/**
 * Els textos fixos de la llibreta (aprovats pel David; vegeu docs/SPEC.md): la consigna de cada fase, les etiquetes
 * de les respostes, la demostració del traç i els rètols.
 */
export const TEXTOS_ETAPA2 = {
    terme: n => `Toca el terme equivocat de la línia ${n}.`,
    perque: 'Tria per què és una errada.',
    corregeix: n => `Tria com ha de quedar la línia ${n}.`,
    escriu: 'Escriu com ha de ser el terme encerclat.',
    // «Per què?» ja contestat, plegat en una línia mentre es corregeix la línia
    be: 'Bé',
    no: 'No',
    perque2: 'Per què?',
    trobades: (k, n) => `Trobades: ${k}${n === null ? '' : ` de ${n}`}`,
    intents: q => (q === 1 ? 'Queda 1 intent.' : q ? `Queden ${q} intents.` : 'Cap intent restant.'),
    demo: "Així s'encercla: fes una volta amb el dit al voltant de la línia.",
    compara: 'Compara-la amb aquesta',
    arrossega: "Aquestes línies arrosseguen l'errada",
    // la mateixa frase quan només n'hi ha una
    arrossegaUna: "Aquesta línia arrossega l'errada",
    // el rètol de la solució correcta, l'última línia de la llibreta en acabar
    solucio: activitat => (activitat === 'equacions' ? 'la solució' : 'el resultat'),
};
/**
 * La solució correcta, al final d'un exercici amb errades que no es compensen: sense
 * aquesta línia, el resultat bo no sortia enlloc. Amb errades compensades ja ho diu ex.nota.
 */
export const textSolucio = (activitat, solucio) =>
    activitat === 'prioritat' || activitat === 'fraccions' ? `El resultat correcte és $${solucio}$.` : `La solució correcta és $${solucio}$.`;
/** Un text amb fórmules entre $…$ i **negreta** (les frases de «Per què?»). */
export const txt = s =>
    apostrofa(s)
        .split('$')
        .map((p, k) => (k % 2 ? `<span class="fx">${fm(p)}</span>` : esc(p).replace(/\n/g, '<br>')))
        .join('')
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
/**
 * Una expressió per al lector de pantalla: «{35|x} = 5» → «35 partit per x igual a 5».
 * Accepta una línia de fitxes o un text de fórmula.
 */
export const llegible = s =>
    String(Array.isArray(s) ? s.join(' ') : s)
        .replace(/\*\*/g, '')
        .replace(/\$/g, '')
        .replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1 partit per $2')
        .replace(/\^(\d+)/g, ' elevat a $1')
        .replace(/·/g, ' per ')
        .replace(/ : /g, ' entre ')
        .replace(/=/g, ' igual a ')
        .replace(/\+/g, ' més ')
        .replace(/−|-(?=[\dx(])/g, ' menys ')
        .replace(/\s+/g, ' ')
        .trim();
/** Un missatge en text pla per a la regió aria-live: les fórmules ($…$) es llegeixen amb llegible(). */
export const textPla = s =>
    apostrofa(s)
        .replace(/\*\*/g, '')
        .split('$')
        .map((p, k) => (k % 2 ? llegible(p) : p))
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
