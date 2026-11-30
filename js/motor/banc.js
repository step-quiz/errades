/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/banc.js
 * ROL: Els exemples triats (el banc) d'una activitat: quins encaixen amb un
 *      nivell i quin surt a l'exercici i-èsim d'una sessió. Pur, sense DOM.
 *      Comú a equacions (data/banc.json, R6) i fraccions (data/banc-fraccions.json,
 *      B1 i B2 del David, 30/11/2026).
 * ARQUITECTURA:
 * - encaixaBanc(ex, nivell, noerrors, desactivades): el nombre d'errades, la
 *   forma de l'enunciat (ex.nivell; si no en té, amb parèntesis és la 2) i que
 *   cap errada no sigui d'una regla desactivada.
 * - PROPORCIO_BANC: més o menys 1 exemple de cada 3 surt del banc (R6).
 * - exempleDelBanc(): la k-èsima vegada que un exercici surt del banc, agafa la
 *   posició k d'una permutació del banc feta amb la llavor de la sessió (cap
 *   exemple no es repeteix fins que no han sortit tots; auditoria E1). Les
 *   opcions es barregen amb la llavor de l'exercici. Si no surt del banc, torna null.
 * DEPENDÈNCIES: atzar.js, activitat.js (llavorExercici).
 * ============================================================================
 */
import { creaAtzar, barreja } from './atzar.js';
import { llavorExercici } from './activitat.js';

export const PROPORCIO_BANC = 1 / 3;

/** Es pot fer servir aquest exemple del banc en aquest nivell? */
export function encaixaBanc(ex, nivell, noerrors, desactivades = []) {
    const n = Object.keys(ex.errades || {}).length;
    const forma = ex.nivell === 1 || ex.nivell === 2 ? ex.nivell : ex.linies[0].some(t => t.includes('(')) ? 2 : 1;
    if (n === 0) return !!noerrors;
    if (Object.values(ex.errades).some(e => desactivades.includes(e.tipus))) return false;
    if (nivell === 1) return forma === 1 && n === 1;
    if (nivell === 2) return forma === 2 && n === 1;
    if (nivell === 3) return n === 1;
    if (nivell === 4) return n === 2;
    return n === 1 || n === 2;
}

/** L'atzar de l'exercici i: el primer valor decideix si surt del banc (R6). */
const atzarExercici = (base, i) => creaAtzar((llavorExercici(base, i) ^ 0x5bd1e995) >>> 0);

/** L'exemple del banc de l'exercici i, o null si aquest exercici surt del generador. */
export function exempleDelBanc(i, { base, nivell, noerrors, banc = [], desactivades = [] }) {
    const delBanc = banc.filter(b => encaixaBanc(b, nivell, noerrors, desactivades));
    if (!delBanc.length || atzarExercici(base, i)() >= PROPORCIO_BANC) return null;
    let k = 0;
    for (let j = 0; j < i; j++) if (atzarExercici(base, j)() < PROPORCIO_BANC) k++;
    const volta = Math.floor(k / delBanc.length);
    const ordre = barreja(creaAtzar(((base ^ 0x2c1b3c6d) + volta * 104729) >>> 0), delBanc);
    const ex = ordre[k % delBanc.length];
    const r = creaAtzar((llavorExercici(base, i) ^ 0x68e31da4) >>> 0);
    const errades = {};
    for (const [j, e] of Object.entries(ex.errades || {})) errades[j] = { ...e, perque: barreja(r, e.perque), opcions: barreja(r, e.opcions) };
    return { ...ex, errades };
}
