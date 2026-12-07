/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/fraccions/pagina.js
 * ROL: Punt d'entrada de fraccions.html: com és l'exemple i-èsim d'una sessió
 *      d'operacions amb fraccions. La resta (adreça, sessió, capçalera) és de
 *      js/motor/activitat.js.
 * ARQUITECTURA:
 * - Nivells: js/motor/nivells.js (comuns); la forma 1 (nivell 1) són tres
 *   fraccions sense parèntesis, i la forma 2 (nivells 2–5) porta un parèntesi o
 *   un enter (decisions A1 i A10 del David, 29/11/2026).
 * - Banc (B1 i B2 del David, 30/11/2026): més o menys 1 exemple de cada 3 surt de
 *   data/banc-fraccions.json si n'hi ha cap que encaixi amb el nivell, sense repetir-ne
 *   cap dins d'una sessió (js/motor/banc.js, com a les equacions). El repàs, només del generador.
 * - Decimals (D1 del David, 30/11/2026): als nivells 3 i 5, de tant en tant una línia
 *   correcta amb un decimal, {15|30} = {7,5|15} (generador.ambDecimal); no als exemples del banc.
 * - Negatius (N1–N4, 30/11/2026): amb negatius=1 a l'adreça, el generador fa servir
 *   nombres negatius i els tres tipus d'errada dels negatius (opció «Nombres negatius» de l'índex).
 * DEPENDÈNCIES: generador.js, js/motor/banc.js, js/motor/activitat.js.
 * ============================================================================
 */
import * as generador from './generador.js';
import { exempleDelBanc } from '../motor/banc.js';
import { creaAtzar } from '../motor/atzar.js';
import { engega, exempleGenerat, llavorExercici } from '../motor/activitat.js';

/** L'exemple i-èsim d'una sessió: del banc o del generador (pur, per a les proves). */
export function exempleSessio(i, { base, nivell, noerrors, banc = [], repas = null, negatius = false }) {
    const extra = negatius ? { negatius: true } : {};
    if (repas) return exempleGenerat(generador, nivell, false, base, i, repas, extra);
    // amb negatius, cap exemple del banc (tots són positius)
    const delBanc = negatius ? null : exempleDelBanc(i, { base, nivell, noerrors, banc, desactivades: generador.DESACTIVADES });
    if (delBanc) return delBanc;
    const ex = exempleGenerat(generador, nivell, noerrors, base, i, null, extra);
    // D1: als nivells que no diuen quantes errades hi ha, de tant en tant una línia correcta amb un decimal ({15|30} = {7,5|15})
    return nivell === 3 || nivell === 5 ? generador.ambDecimal(ex, creaAtzar((llavorExercici(base, i) ^ 0x1d3a5f7b) >>> 0)) : ex;
}

engega({
    activitat: 'fraccions',
    taxonomia: 'data/errors-fraccions.json',
    dades: { banc: 'data/banc-fraccions.json' },
    exemple: (i, { base, par, dades, repas }) =>
        exempleSessio(i, { base, nivell: par.nivell, noerrors: par.noerrors, banc: (dades.banc && Array.isArray(dades.banc.exemples) && dades.banc.exemples) || [], repas, negatius: par.negatius }),
});
