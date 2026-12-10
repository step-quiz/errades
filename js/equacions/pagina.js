/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/equacions/pagina.js
 * ROL: Punt d'entrada d'equacions.html: com és l'exemple i-èsim d'una sessió
 *      d'equacions (del banc o del generador).
 * ARQUITECTURA:
 * - Paràmetres: js/motor/parametres.js (comuns a les tres activitats).
 * - Què vol dir cada nivell: js/equacions/nivells.js.
 * - Banc (R6): més o menys 1 exemple de cada 3 surt de data/banc.json, si n'hi
 *   ha cap que encaixi amb el nivell; la resta, del generador. Dins d'una sessió,
 *   cap exemple del banc no es repeteix fins que no han sortit tots (auditoria E1),
 *   i les seves opcions es barregen amb la llavor de l'exercici.
 * - «membre» (paràmetre de l'adreça): la paraula de les frases de «Per què?»
 *   (exempleAmbParaula, frases.js), per als exemples generats i els del banc.
 * - «metode», «aillar» i «noms»: l'estil del professor (exempleAmbEstil, frases.js) tria les variants que porta
 *   l'exemple; s'aplica abans de la paraula, perquè les variants també porten marcadors de «membre».
 * - La resta (adreça, sessió desada, capçalera, informe) és de js/motor/activitat.js.
 * DEPENDÈNCIES: generador.js, frases.js, nivells.js, js/motor/activitat.js.
 * ============================================================================
 */
import * as generador from './generador.js';
import { DESACTIVADES } from './generador.js';
import { exempleAmbParaula, exempleAmbEstil } from './frases.js';
import { exempleDelBanc } from '../motor/banc.js';
import { engega, exempleGenerat } from '../motor/activitat.js';
import { llegeixParametres } from '../motor/parametres.js';

export { llegeixParametres };

/** L'exemple i-èsim d'una sessió: del banc o del generador (pur, per a les proves). */
export function exempleSessio(i, { base, nivell, noerrors, banc = [], membre = 'membre', estil = {}, repas = null }) {
    const text = ex => exempleAmbParaula(exempleAmbEstil(ex, estil), membre);
    // el repàs: només del generador, amb els tipus que han costat i sempre amb alguna errada
    if (repas) return text(exempleGenerat(generador, nivell, false, base, i, repas));
    return text(exempleBrut(i, { base, nivell, noerrors, banc }));
}
function exempleBrut(i, { base, nivell, noerrors, banc }) {
    return exempleDelBanc(i, { base, nivell, noerrors, banc, desactivades: DESACTIVADES }) || exempleGenerat(generador, nivell, noerrors, base, i);
}

engega({
    activitat: 'equacions',
    taxonomia: 'data/errors.json',
    dades: { banc: 'data/banc.json' },
    exemple: (i, { base, par, dades, repas }) =>
        exempleSessio(i, { base, nivell: par.nivell, noerrors: par.noerrors, banc: (dades.banc && Array.isArray(dades.banc.exemples) && dades.banc.exemples) || [], membre: par.membre, estil: { metode: par.metode, aillar: par.aillar, noms: par.noms }, repas }),
});
