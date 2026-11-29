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
 * - No hi ha banc (A12): tots els exemples surten del generador.
 * DEPENDÈNCIES: generador.js, js/motor/activitat.js.
 * ============================================================================
 */
import * as generador from './generador.js';
import { engega, exempleGenerat } from '../motor/activitat.js';

/** L'exemple i-èsim d'una sessió (pur, per a les proves). */
export const exempleSessio = (i, { base, nivell, noerrors, repas = null }) => exempleGenerat(generador, nivell, repas ? false : noerrors, base, i, repas);

engega({
    activitat: 'fraccions',
    taxonomia: 'data/errors-fraccions.json',
    exemple: (i, { base, par, repas }) => exempleSessio(i, { base, nivell: par.nivell, noerrors: par.noerrors, repas }),
});
