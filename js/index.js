/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/index.js
 * ROL: El generador d'enllaços de l'índex (per al professorat): l'activitat
 *      (equacions, prioritat d'operacions o operacions amb fraccions) i tots els paràmetres, en un sol
 *      panell de desplegables (com l'índex d'operacions).
 * ARQUITECTURA:
 * - enllac(base, valors) i pagina(activitat) són purs (tests/index.test.js).
 * - Paràmetres (els llegeix js/motor/parametres.js): nivell, noerrors, escriu,
 *   encercla (auto = no s'escriu), totaloperations, maxintents, llavor (buida =
 *   no s'escriu), membre (només equacions: membre, costat, banda o part), negatius (només
 *   fraccions: 1 = amb nombres negatius, P7 del David, 30/11/2026), nota (0 = sense
 *   nota ni trofeu a la pantalla final; auditoria P10). Els valors
 *   per defecte no s'escriuen, perquè l'enllaç quedi curt.
 * - Les etiquetes dels nivells (curtes; només el 2 canvia amb l'activitat) són a js/motor/nivells.js.
 * - Fins que no es tria l'activitat, els paràmetres i l'enllaç són amagats.
 * - «Repartiment» (selector) substitueix el camp de la llavor: «Iguals per a
 *   tothom» genera una llavor (llavorNova) i la deixa només a l'enllaç.
 * DEPENDÈNCIES: js/motor/parametres.js (llavorNova), js/motor/nivells.js (NIVELLS).
 * ============================================================================
 */
import { llavorNova, PARAULES_MEMBRE } from './motor/parametres.js';
import { NIVELLS } from './motor/nivells.js';

export const PER_DEFECTE = { nivell: '1', noerrors: '0', escriu: '0', encercla: 'auto', totaloperations: '6', maxintents: '3', llavor: '', membre: 'membre', metode: 'transposicio', aillar: 'aillar', noms: '0', nota: '1', negatius: '0' };
const LIMITS = { nivell: [1, 5], noerrors: [0, 1], escriu: [0, 1], encercla: [0, 1], totaloperations: [1, 20], maxintents: [1, 5], llavor: [0, 4294967295], noms: [0, 1], nota: [0, 1], negatius: [0, 1] };
// els paràmetres que són una paraula d'una llista (l'enllaç només els porta si no són la de per defecte)
const PARAULES_PARAMETRE = { membre: PARAULES_MEMBRE, metode: ['transposicio', 'balanca'], aillar: ['aillar', 'trobar'] };
export const PAGINES = { equacions: 'equacions.html', prioritat: 'prioritat.html', fraccions: 'fraccions.html' };
export const pagina = activitat => PAGINES[activitat] || PAGINES.equacions;

// les etiquetes dels nivells: una sola taula per a l'índex i les pàgines (js/motor/nivells.js, auditoria 2 C2)
export { NIVELLS };

export function enllac(base, valors) {
    const p = new URLSearchParams();
    for (const k of Object.keys(PER_DEFECTE)) {
        const brut = valors[k] === undefined ? '' : String(valors[k]).trim();
        if (PARAULES_PARAMETRE[k]) {
            // una paraula, no un nombre: només si és una de les que es poden triar i no és la de per defecte
            if (PARAULES_PARAMETRE[k].includes(brut) && brut !== PER_DEFECTE[k]) p.set(k, brut);
            continue;
        }
        if ((k === 'encercla' && (brut === 'auto' || brut === '')) || (k === 'llavor' && brut === '')) continue;
        const [mn, mx] = LIMITS[k];
        let v = Number.parseInt(brut, 10);
        if (!Number.isInteger(v)) {
            if (k === 'encercla' || k === 'llavor') continue;
            v = Number(PER_DEFECTE[k]);
        }
        v = Math.min(mx, Math.max(mn, v));
        if (String(v) !== PER_DEFECTE[k]) p.set(k, String(v));
    }
    const q = p.toString();
    return base + (q ? '?' + q : '');
}

/**
 * Els desplegables del segon bloc, que es recorden d'un dia per l'altre i per a cada activitat (localStorage,
 * CLAU_PREFERENCIES: { equacions: { encercla, … }, prioritat: {…}, fraccions: {…} }).
 */
export const PREFERENCIES = ['encercla', 'noerrors', 'escriu', 'nota', 'membre', 'negatius'];
export const CLAU_PREFERENCIES = 'errades-preferencies';
const netes = d => Object.fromEntries(PREFERENCIES.filter(k => d && typeof d[k] === 'string').map(k => [k, d[k]]));
/** Les preferències desades d'una activitat ({} si no n'hi ha). Un format antic, pla, val per a totes. */
export function llegeixPreferencies(act) {
    try {
        const d = JSON.parse(localStorage.getItem(CLAU_PREFERENCIES) || '{}');
        return netes(d[act] && typeof d[act] === 'object' ? d[act] : d);
    } catch (e) {
        return {};
    }
}
function desaPreferencies(act, p) {
    try {
        let d = JSON.parse(localStorage.getItem(CLAU_PREFERENCIES) || '{}');
        if (!Object.keys(PAGINES).some(a => d[a])) d = {};
        d[act] = p;
        localStorage.setItem(CLAU_PREFERENCIES, JSON.stringify(d));
    } catch (e) {
        /* sense localStorage: no es recorda, i prou */
    }
}

if (typeof document !== 'undefined') {
    const form = document.getElementById('form-act');
    const params = document.getElementById('act-params');
    const camp = document.getElementById('act-enllac');
    const obre = document.getElementById('act-obre');
    // el mateix exercici, per projectar-lo a classe (js/motor/activitat.js, projecta)
    const projecta = document.getElementById('act-projecta');
    const avis = document.getElementById('act-copiat');
    const selNivell = document.getElementById('act-nivell');
    const filaMembre = document.getElementById('fila-membre');
    const filaNegatius = document.getElementById('fila-negatius');
    let activitat = '';
    let llavor = '';
    let nivellsDe = '';
    const omple = act => {
        if (act === nivellsDe) return;
        const triat = selNivell.value || '1';
        selNivell.replaceChildren(
            ...[1, 2, 3, 4, 5].map(n => {
                const o = document.createElement('option');
                o.value = String(n);
                o.textContent = n + ' · ' + NIVELLS[act][n].index;
                return o;
            })
        );
        selNivell.value = triat;
        nivellsDe = act;
    };
    const posa = () => {
        const valors = Object.fromEntries(new FormData(form).entries());
        if (!(valors.activitat in PAGINES)) return;
        activitat = valors.activitat;
        params.hidden = false;
        omple(activitat);
        valors.nivell = selNivell.value;
        if (valors.reparteix === '1') {
            if (llavor === '') llavor = String(llavorNova());
        } else llavor = '';
        valors.llavor = llavor;
        // la paraula «membre» només té sentit a les equacions
        filaMembre.hidden = activitat !== 'equacions';
        if (activitat !== 'equacions') delete valors.membre;
        // els nombres negatius, només a fraccions (P7 del David, 30/11/2026)
        filaNegatius.hidden = activitat !== 'fraccions';
        if (activitat !== 'fraccions') delete valors.negatius;
        const url = enllac(new URL(pagina(activitat), location.href).href, valors);
        camp.value = url;
        obre.href = url;
        projecta.href = url + (url.includes('?') ? '&' : '?') + 'projector=1';
        avis.textContent = '';
    };
    // L'ajuda de cada camp: un rètol emergent (title) no surt mai a una tauleta; per això va a la línia #act-ajuda, que té
    // el lloc reservat (no mou res), mentre el camp té el ratolí a sobre o el focus. Quan el ratolí en surt o el focus
    // se'n va, la línia queda buida: una explicació que es queda a la vista sense el camp al costat confon.
    const ajuda = document.getElementById('act-ajuda');
    const mostraAjuda = el => {
        const fila = el && el.closest && el.closest('.fila-sel');
        const s = fila && fila.querySelector('[data-ajuda]');
        ajuda.textContent = s ? s.dataset.ajuda : '';
    };
    form.addEventListener('focusin', e => mostraAjuda(e.target));
    form.addEventListener('focusout', () => (ajuda.textContent = ''));
    form.addEventListener('pointerover', e => mostraAjuda(e.target));
    form.addEventListener('pointerout', e => {
        // només en sortir de la fila (no en passar d'un fill a un altre de la mateixa fila)
        const fila = e.target.closest && e.target.closest('.fila-sel');
        if (fila && !fila.contains(e.relatedTarget)) ajuda.textContent = '';
    });
    // Les preferències del professor (el segon bloc: com es marca la línia, si hi pot haver exemples sense errada, com es
    // corregeix, la nota final, la paraula «membre» i els nombres negatius): es desen al navegador per a cada activitat, i
    // en triar-ne una es recuperen. L'activitat, el nivell i la resta depenen de cada classe i no es desen. Cap dada personal.
    const recupera = act => {
        for (const k of PREFERENCIES) {
            const sel = form.elements[k];
            const v = llegeixPreferencies(act)[k] ?? (PER_DEFECTE[k] === undefined ? sel.options[0].value : PER_DEFECTE[k]);
            if (sel && [...sel.options].some(o => o.value === v)) sel.value = v;
        }
    };
    form.elements.activitat.addEventListener('input', () => recupera(form.elements.activitat.value));
    form.addEventListener('change', e => {
        const act = form.elements.activitat.value;
        if (act in PAGINES && PREFERENCIES.includes(e.target.name)) desaPreferencies(act, Object.fromEntries(PREFERENCIES.map(k => [k, form.elements[k].value])));
    });
    form.addEventListener('input', posa);
    form.addEventListener('change', posa);
    form.addEventListener('submit', e => e.preventDefault());
    document.getElementById('act-copia').addEventListener('click', () => {
        const fet = () => (avis.textContent = 'Enllaç copiat.');
        const aMa = () => {
            camp.focus();
            camp.select();
            avis.textContent = 'Selecciona l’enllaç i copia’l (Ctrl+C).';
        };
        try {
            navigator.clipboard.writeText(camp.value).then(fet, aMa);
        } catch (e) {
            aMa();
        }
    });
}
