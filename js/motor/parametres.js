/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/parametres.js
 * ROL: Els paràmetres de l'adreça, iguals per a totes les activitats
 *      (equacions.html, prioritat.html, fraccions.html) i per a l'índex que fa els enllaços.
 * ARQUITECTURA:
 * - llegeixParametres(cerca) és pur: nivell (1–5, per defecte 1), noerrors (0/1),
 *   escriu (0/1), encercla (0/1; sense el paràmetre, -1 = automàtic),
 *   totaloperations (1–20, per defecte 6), maxintents (1–5, per defecte 3),
 *   llavor (enter ≥ 0; la mateixa llavor dona els mateixos exemples),
 *   membre (la paraula per als dos costats de l'equació a les frases de «Per què?»:
 *   membre, costat, banda o part; per defecte membre),
 *   metode (equacions: transposicio, per defecte, o balanca), aillar (aillar, per defecte, o trobar: «trobar el
 *   valor de la incògnita»), noms (0/1: «el coeficient», «el terme independent»), per a les frases i les explicacions,
 *   nota (0/1, per defecte 1: amb nota=0 la pantalla final no mostra la nota ni el trofeu; auditoria P10).
 * - encerclaDe(par, tactil): R3, encerclar amb el dit per defecte a les pantalles
 *   tàctils (qualsevol, també un Chromebook tàctil en mode portàtil) i tocar amb el
 *   ratolí, tret que l'adreça digui el contrari.
 * DEPENDÈNCIES: Cap.
 * ============================================================================
 */
/** Les paraules que es poden triar per a «membre» (js/equacions/frases.js en fa el gènere i el plural). */
export const PARAULES_MEMBRE = ['membre', 'costat', 'banda', 'part'];

export function llegeixParametres(cerca) {
    const p = new URLSearchParams(cerca);
    const ent = (k, def, min, max) => {
        const v = Number.parseInt(p.get(k), 10);
        return Number.isInteger(v) && v >= min && v <= max ? v : def;
    };
    const llavor = Number.parseInt(p.get('llavor'), 10);
    return {
        nivell: ent('nivell', 1, 1, 5),
        noerrors: ent('noerrors', 0, 0, 1) === 1,
        escriu: ent('escriu', 0, 0, 1) === 1,
        encercla: p.has('encercla') ? ent('encercla', -1, 0, 1) : -1,
        total: ent('totaloperations', 6, 1, 20),
        maxIntents: ent('maxintents', 3, 1, 5),
        llavor: Number.isInteger(llavor) && llavor >= 0 ? llavor : null,
        membre: PARAULES_MEMBRE.includes(p.get('membre')) ? p.get('membre') : 'membre',
        metode: p.get('metode') === 'balanca' ? 'balanca' : 'transposicio',
        aillar: p.get('aillar') === 'trobar' ? 'trobar' : 'aillar',
        noms: ent('noms', 0, 0, 1) === 1,
        nota: ent('nota', 1, 0, 1) === 1,
        // fraccions: nombres negatius (N1 del David, 30/11/2026); opció «Nombres negatius» de l'índex
        negatius: ent('negatius', 0, 0, 1) === 1,
        // per projectar a classe: lletra gran, sense punts ni codi, intents sense límit, «Mostra la resposta», «Un altre»
        projector: ent('projector', 0, 0, 1) === 1,
    };
}

export const encerclaDe = (par, tactil) => (par.encercla === -1 ? !!tactil : par.encercla === 1);

// esTactil (any-pointer: coarse, auditoria T4) és a util.js; es reexporta per a les pàgines
export { esTactil } from './util.js';

export const llavorNova = () => {
    try {
        return crypto.getRandomValues(new Uint32Array(1))[0];
    } catch (e) {
        return Math.floor(Math.random() * 2 ** 32);
    }
};
