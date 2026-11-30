/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/equacions/nivells.js
 * ROL: El que els nivells tenen de propi a les equacions: quins exemples del
 *      banc (data/banc.json) encaixen amb un nivell (encaixaBanc). Pur. Les
 *      etiquetes dels nivells són a js/motor/nivells.js (auditoria 2, C2).
 * ARQUITECTURA:
 * - Què vol dir cada nivell (forma, errades, si s'anuncia) és comú a les dues
 *   activitats: js/motor/nivells.js (parametres).
 * - encaixaBanc mira el nombre d'errades, la forma de l'enunciat (1: sense
 *   parèntesis, 4–6 línies; 2: amb parèntesis, 6–8 línies) i que cap errada
 *   no sigui d'una regla desactivada (DESACTIVADES del generador).
 * - PROPORCIO_BANC: més o menys 1 exemple de cada 3 surt del banc (R6).
 * DEPENDÈNCIES: js/equacions/generador.js (DESACTIVADES).
 * ============================================================================
 */
import { DESACTIVADES } from './generador.js';
import { encaixaBanc as encaixa, PROPORCIO_BANC } from '../motor/banc.js';

/** Es pot fer servir aquest exemple del banc (data/banc.json) en aquest nivell? (js/motor/banc.js) */
export const encaixaBanc = (ex, nivell, noerrors) => encaixa(ex, nivell, noerrors, DESACTIVADES);
export { PROPORCIO_BANC };
