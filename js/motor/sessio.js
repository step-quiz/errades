/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/sessio.js
 * ROL: Una sessió de N exemples: el comptador de dalt, la franja «Següent» del
 *      final de cada exemple (fitxer comú) i la pantalla final amb la nota.
 * ARQUITECTURA:
 * - iniciaSessio({ llibreta, progres, final, total, exemple, cfg }) on
 *   exemple(i) torna l'exemple i-èsim (0, 1, …) del generador de l'activitat.
 * - Cada exercici es genera un sol cop i es desa sencer amb la sessió (exs): l'informe i el repàs parlen sempre dels
 *   exercicis que l'alumne ha fet, i un exercici a mitges continua igual encara que entretant es publiqui una versió nova.
 * - 🔄 (refresca, altre(i)) canvia només l'exercici d'ara, i només mentre és net: s'amaga, sense moure res, quan hi ha
 *   algun intent gastat o alguna resposta equivocada (els esborraria), amb l'exercici acabat, al repàs i al final.
 * - Cada exemple (un «exercici», auditoria C11) s'acaba amb mostraSeguent() de
 *   js/comu/seguent.js, amb el títol «Exercici finalitzat» i els punts (C4): la
 *   llibreta es queda a la vista fins que l'alumne prem «Següent» (o Enter).
 * - Nota final sobre 10: punts / (10 · N) · 10, amb coma decimal.
 * - Progrés (auditoria D2): un punt per exercici a la capçalera (fets plens, el d'ara
 *   amb un anell) i els punts guanyats; el text «Exercici n de N» només per al lector
 *   de pantalla.
 * - Sessió desada (auditoria E2): a cada canvi, la llavor, els exercicis, els resultats i
 *   l'estat de l'exercici a mig fer van a localStorage (clau = la pàgina i els
 *   paràmetres de l'adreça), vàlids 12 hores. En tornar a obrir la mateixa adreça
 *   (recarregar, pestanya descartada o tancada), es continua on era; també la
 *   pantalla final. «Torna a començar» l'esborra. Cap dada personal.
 * - Pantalla final com la d'operacions (auditoria E3, el David, 28/11/2026): «Resum»,
 *   una línia per exercici amb els punts, «La nota és: 7,5 / 10», el trofeu i els
 *   botons «📋 Informe», «🎯 Repassa les que t'han costat» (W2), «📝 Copiar codi» (W1) i «🔄 Tornar a jugar» (amb confirmació). L'informe: els
 *   encerts (10 punts) i les errades, cada exercici amb l'enunciat i, de cada errada,
 *   el tipus (nomTipus), la línia equivocada i la bona, i «Veure la resolució correcta» (les línies de l'alumne al costat
 *   de les de la resolució bona, ex.resolucio). Colors R1: lila i gris, mai
 *   verd ni vermell; la línia bona, amb la lletra i el bolígraf del professor. Cap enllaç a
 *   l'índex (E1: és del professorat).
 * - Amb cfg.nota === false (paràmetre nota=0, auditoria P10), la pantalla final no mostra la nota ni el trofeu:
 *   només els punts de cada exercici.
 * - Codi per al professor (W1): js/motor/codi-finestra.js, es fa un sol cop en acabar i es desa amb la sessió.
 * DEPENDÈNCIES: js/motor/llibreta.js, js/comu/seguent.js, js/comu/punts.js.
 * ============================================================================
 */
import { creaLlibreta, fm } from './llibreta.js';
import { esc } from './util.js';
import { posaIconaCodi, generaCodi, avisaCodiLlest, obreFinestraCodi } from './codi-finestra.js';
import { mostraSeguent, amagaSeguent, textPunts } from '../comu/seguent.js';
import { PUNTS_MAX } from '../comu/punts.js';

export const nota = (punts, total) => (total ? Math.round((punts / (PUNTS_MAX * total)) * 100) / 10 : 0);
export const notaTxt = v => String(v).replace('.', ',');

/** Quant de temps val una sessió desada (una jornada d'escola). */
export const VIGENCIA_MS = 12 * 3600 * 1000;
/**
 * La xifra de cada exercici al codi per al professor (auditoria 2 W1; el David, 28/11/2026). Al codi d'operacions,
 * 1, 2 o 3 és l'intent de l'encert i 4 una fallada; aquí: 10 punts → 1, 7–9 → 2, 1–6 → 3, 0 (li han ensenyat l'errada) → 4.
 */
export const xifraResultat = p => (p >= PUNTS_MAX ? 1 : p >= 7 ? 2 : p >= 1 ? 3 : 4);
/** Quants exercicis té el repàs «Repassa les que t'han costat» (W2, el David). */
export const EXERCICIS_REPAS = 4;

const PREFIX = 'errades-sessio:';
/** La clau de la sessió desada: la pàgina (sense «.html», que Cloudflare treu) i els paràmetres de l'adreça. */
export const clauSessio = (loc = location) => PREFIX + loc.pathname.replace(/\.html$/, '') + loc.search;
/** Treu les sessions caducades: cada enllaç diferent en deixa una, i ningú més no les esborraria. */
export function netejaCaducades(ara = Date.now()) {
    try {
        for (const k of Object.keys(localStorage)) {
            if (!k.startsWith(PREFIX)) continue;
            let d = null;
            try {
                d = JSON.parse(localStorage.getItem(k));
            } catch (e) {
                /* no s'entén: també sobra */
            }
            if (!d || !(ara - d.t < VIGENCIA_MS)) localStorage.removeItem(k);
        }
    } catch (e) {
        /* sense localStorage */
    }
}
/**
 * Si l'alumne ja ha fet algun pas: un exercici acabat, la sessió acabada o alguna resposta a l'exercici d'ara (triar una
 * línia sense comprovar-la no compta). Només llavors es desa la sessió: obrir l'enllaç i marxar no la guarda, i qui
 * torna a entrar troba un exemple nou.
 */
export const ambPassos = d => !!d && (!!d.fi || (Array.isArray(d.resultats) && d.resultats.length > 0) || !!(d.S && Array.isArray(d.S.registre) && d.S.registre.length));
/** La sessió desada amb aquesta clau, si n'hi ha, encara val i l'alumne hi havia fet algun pas; si no, null. */
export function llegeixDesat(clau, ara = Date.now()) {
    try {
        const d = JSON.parse(localStorage.getItem(clau) || 'null');
        if (!d || d.v !== 1 || !(ara - d.t < VIGENCIA_MS) || !Array.isArray(d.resultats) || !ambPassos(d)) return null;
        return d;
    } catch (e) {
        return null;
    }
}
function desa(clau, dades) {
    if (!clau) return;
    if (!ambPassos(dades)) return esborra(clau);
    try {
        localStorage.setItem(clau, JSON.stringify({ ...dades, v: 1, t: Date.now() }));
    } catch (e) {
        /* sense localStorage (o ple): la sessió continua igual, sense desar */
    }
}
function esborra(clau) {
    try {
        if (clau) localStorage.removeItem(clau);
    } catch (e) {
        /* res */
    }
}

/**
 * clau: on es desa la sessió (null: no es desa); llavor(): la llavor dels exemples, que també es desa;
 * desat: la sessió desada que s'ha de continuar (llegeixDesat), o null; altre(i): un altre exemple per a l'exercici i (🔄).
 */
export function iniciaSessio({ llibreta, progres, final, total, exemple, altre = null, cfg, onNova, clau = null, llavor = () => null, desat = null, nomTipus = () => '', codi = null, onRepas = null, torna = null, refresca = null }) {
    const resultats = desat ? desat.resultats.slice(0, total) : [];
    // (una sessió desada abans que s'hi desessin els exercicis no en porta: es tornen a generar)
    const exs = desat && Array.isArray(desat.exs) ? desat.exs.slice(0, total).map(ex => (ex && Array.isArray(ex.linies) && ex.errades ? ex : null)) : [];
    const enunciat = ex => lin(ex.linies[0]);
    /** Un exercici per al lloc i. Si l'enunciat ja ha sortit en aquesta sessió (amb 🔄 pot passar), en busca un altre. */
    function nouExercici(i, fes) {
        const vistos = new Set(exs.filter(Boolean).map(enunciat));
        let ex = fes(i);
        for (let k = 0; altre && k < 10 && vistos.has(enunciat(ex)); k++) ex = altre(i);
        return ex;
    }
    const exercici = i => exs[i] || (exs[i] = nouExercici(i, exemple));
    // W1: el codi per al professor (js/motor/codi-finestra.js, el d'operacions): es fa un sol cop, en acabar, i es desa
    let codiFet = (desat && desat.codi) || null;
    if (codi) {
        posaIconaCodi(() => (codiFet ? { codi: codiFet } : { falten: total - resultats.length, unitat: ['exercici', 'exercicis'] }));
        avisaCodiLlest(!!codiFet);
    }
    let actual = null,
        index = 0;
    const net = S => !!altre && !!S && !S.fi && !S.errors && !S.fallades && !S.ajuda.length;
    const posaRefresca = S => refresca && refresca.classList.toggle('amagat', !net(S));

    /** Els punts de progrés (D2): un per exercici, i els punts guanyats; el text sencer, per al lector de pantalla. */
    function posaProgres(acabada = false) {
        const fets = resultats.reduce((s, r) => s + r, 0);
        const pp = Array.from({ length: total }, (_, k) =>
            k < resultats.length ? `<i class="fet${resultats[k] === 0 ? ' zero' : ''}"></i>` : k === index && !acabada ? '<i class="ara"></i>' : '<i></i>'
        ).join('');
        const llegit = acabada ? `Activitat finalitzada · ${fets} de ${PUNTS_MAX * total} punts` : `Exercici ${index + 1} de ${total} · ${textPunts(fets).replace('+', '')}`;
        const vist = acabada ? `${fets} de ${PUNTS_MAX * total} punts` : textPunts(fets).replace('+', '');
        progres.innerHTML = `<span class="vh">${llegit}</span><span aria-hidden="true"><span class="pp">${pp}</span> · ${vist}</span>`;
    }

    function obre(i, estat = null) {
        if (actual) actual.destrueix();
        final.hidden = true;
        llibreta.hidden = false;
        const ex = exercici(i);
        index = i;
        posaProgres();
        actual = creaLlibreta(llibreta, ex, cfg, {
            estat,
            onAcaba(p) {
                // (en continuar una sessió desada amb l'exercici ja acabat, el resultat ja hi és)
                if (resultats.length <= i) resultats.push(p);
                posaProgres();
                const ultima = resultats.length >= total;
                mostraSeguent({
                    punts: p,
                    encert: p > 0,
                    ultima,
                    lloc: llibreta.parentElement,
                    // sempre el mateix títol: els punts ja diuen com ha anat (auditoria C4, el David, 28/11/2026)
                    titol: 'Exercici finalitzat',
                    onSeguent: () => (ultima ? acaba() : obre(i + 1)),
                });
            },
            onCanvi(S) {
                desa(clau, { llavor: llavor(), i, resultats, S, exs });
                posaRefresca(S);
            },
        });
        // A partir del segon exemple (després de «Següent»), el focus va a la llibreta per poder seguir amb el
        // teclat; al primer no, perquè el navegador no hi dibuixi el contorn de focus en obrir la pàgina.
        if (i > 0 && !estat) {
            llibreta.focus({ preventScroll: true });
            llibreta.scrollIntoView({ block: 'nearest' });
        }
    }

    const lin = L => (Array.isArray(L) ? L.join(' ') : String(L));

    /** «Tornar a jugar», com a operacions: amb confirmació (la sessió desada s'esborra). */
    function tornaAJugar() {
        // al repàs, «Tornar a jugar» torna a començar la sessió de l'enllaç (torna)
        if (torna) {
            if (actual) actual.destrueix();
            actual = null;
            amagaSeguent();
            return torna();
        }
        if (typeof confirm === 'function' && !confirm('Segur que vols tornar a començar?')) return;
        codiFet = null;
        if (codi) avisaCodiLlest(false);
        resultats.length = 0;
        exs.length = 0;
        esborra(clau);
        if (typeof onNova === 'function') onNova();
        obre(0);
    }
    /** Els tipus d'errada dels exercicis que no han tingut 10 punts, sense repetir (W2). */
    const tipusCostats = () => [...new Set(resultats.flatMap((p, i) => (p < PUNTS_MAX ? Object.values(exercici(i).errades || {}).map(e => e.tipus) : [])))];
    const botons = (ambInforme = true) =>
        `<div class="acc final-acc">${ambInforme ? '<button type="button" class="b pri" id="informe">📋 Informe</button>' : ''}${
            onRepas && tipusCostats().length ? '<button type="button" class="b" id="repassa">🎯 Repassa les que t\'han costat</button>' : ''
        }${codi ? '<button type="button" class="b" id="copia-codi">📝 Copiar codi</button>' : ''}<button type="button" class="b" id="torna">🔄 Tornar a jugar</button></div>`;
    function lligaBotons() {
        const inf = final.querySelector('#informe');
        if (inf) inf.addEventListener('click', informe);
        const rep = final.querySelector('#repassa');
        if (rep) rep.addEventListener('click', repassa);
        const cc = final.querySelector('#copia-codi');
        if (cc) cc.addEventListener('click', obreFinestraCodi);
        final.querySelector('#torna').addEventListener('click', tornaAJugar);
    }

    /**
     * W2: una sessió curta (EXERCICIS_REPAS) amb els tipus d'errada dels exercicis que han costat. No es desa, no dona
     * codi i no proposa un altre repàs; «Tornar a jugar» torna a començar la sessió de l'enllaç.
     */
    function repassa() {
        const r = onRepas(tipusCostats());
        iniciaSessio({ llibreta, progres, final, total: r.total, exemple: r.exemple, cfg, onNova, nomTipus, torna: tornaAJugar });
    }

    /** Un exercici a l'informe: l'enunciat i, de cada errada, el tipus, la línia equivocada i la bona. */
    function itemInforme(i) {
        const ex = exercici(i),
            p = resultats[i],
            ks = Object.keys(ex.errades || {})
                .map(Number)
                .sort((a, b) => a - b);
        const errs = ks.length
            ? ks
                  .map(k => {
                      const e = ex.errades[k],
                          nom = nomTipus(e.tipus);
                      return `<div class="inf-e"><div class="inf-l">Línia ${k}${nom ? ` · ${esc(nom)}` : ''}</div><div class="inf-ll"><span class="inf-mal">${fm(lin(ex.linies[k]))}</span><span class="inf-fl" aria-hidden="true">→</span><span class="inf-bona">${fm(e.bona)}</span></div></div>`;
                  })
                  .join('')
            : '<div class="inf-l">No hi havia cap errada.</div>';
        return `<li class="inf-i ${p === PUNTS_MAX ? 'ok' : 'ko'}"><div class="inf-cap"><b>Exercici ${i + 1}</b><span>${textPunts(p).replace('+', '')}</span></div><div class="inf-enunciat">${fm(lin(ex.linies[0]))}</div>${errs}${ks.length ? resolucioInforme(ex) : ''}</li>`;
    }

    /**
     * «Veure la resolució correcta»: les línies de l'alumne fictici al costat de les de l'enunciat resolt bé. Els
     * exemples erronis ensenyen més quan l'alumne els pot comparar amb la resolució correcta (Booth et al., 2013;
     * Durkin i Rittle-Johnson, 2012). Plegat, perquè l'informe no s'allargui; un <details> no necessita JavaScript.
     */
    function resolucioInforme(ex) {
        if (!Array.isArray(ex.resolucio) || !ex.resolucio.length) return '';
        const columna = (titol, ls, mal = {}) =>
            `<div class="inf-col"><div class="inf-l">${esc(titol)}</div><ol class="inf-ls">${ls
                .map((L, k) => `<li${mal[k] ? ' class="inf-mal-l"' : ''}><span class="inf-n" aria-hidden="true">${k}</span><span class="inf-tx">${fm(lin(L))}</span></li>`)
                .join('')}</ol></div>`;
        return `<details class="inf-res"><summary>Veure la resolució correcta</summary><div class="inf-cols">${columna(
            'Com ho ha fet ' + (ex.alumne || "l'alumne"),
            ex.linies,
            ex.errades
        )}${columna('La resolució correcta', ex.resolucio)}</div></details>`;
    }

    /**
     * L'informe (el botó «📋 Informe»): els exercicis amb 10 punts i els que cal repassar. No es diu «Encerts» /
     * «Errades», perquè «errada» és l'errada de l'alumne fictici (auditoria P9, 28/11/2026).
     */
    function informe() {
        const ok = [],
            ko = [];
        resultats.forEach((p, i) => (p === PUNTS_MAX ? ok : ko).push(itemInforme(i)));
        final.innerHTML = `<div class="informe"><h2>Resum de les teves respostes</h2>
<h3 class="inf-t ok">Amb 10 punts (${ok.length})</h3><ul class="inf-llista">${ok.join('') || '<li class="inf-buit">Encara cap exercici amb 10 punts.</li>'}</ul>
<h3 class="inf-t ko">Per repassar (${ko.length})</h3><ul class="inf-llista">${ko.join('') || '<li class="inf-buit">Res per repassar: partida perfecta 🎉</li>'}</ul>
${botons(false)}</div>`;
        lligaBotons();
        final.scrollIntoView({ block: 'start' });
    }

    function acaba() {
        if (actual) actual.destrueix();
        actual = null;
        amagaSeguent();
        posaRefresca(null);
        llibreta.hidden = true;
        const fets = resultats.reduce((s, r) => s + r, 0);
        const v = nota(fets, total);
        posaProgres(true);
        if (codi && !codiFet) {
            codiFet = generaCodi({ ...codi, sessions: 1, questions: total, nota10: v, resultats: resultats.map(xifraResultat) });
            avisaCodiLlest(true);
        }
        desa(clau, { llavor: llavor(), fi: true, resultats, codi: codiFet, exs });
        final.hidden = false;
        final.innerHTML = `<div class="resum-final"><h2>Resum</h2>
<div class="final-layout"><div class="final-summary"><ol class="resum">${resultats
            .map((p, i) => `<li><span>Exercici ${i + 1}</span><span>${textPunts(p).replace('+', '')}</span></li>`)
            .join('')}</ol>
${cfg.nota === false ? '' : `<div class="nota"><div class="nota-t">La nota és:</div><div class="nota-v">${notaTxt(v)} / 10</div></div>`}</div>
${cfg.nota === false ? '' : '<div class="trofeu" aria-hidden="true">🏆</div>'}</div>
${botons()}</div>`;
        lligaBotons();
        final.querySelector('#informe').focus({ preventScroll: true });
    }

    // 🔄: un altre exercici en lloc del d'ara; els altres es queden
    if (refresca)
        refresca.onclick = () => {
            if (!net(actual && actual.estat)) return;
            exs[index] = nouExercici(index, altre);
            obre(index);
        };
    if (desat && (desat.fi || resultats.length >= total)) acaba();
    else if (desat) {
        // l'exercici a mitges continua on era si s'ha desat sencer; si no, torna a començar (els punts ja guanyats es queden)
        const i = Math.min(desat.i ?? resultats.length, total - 1);
        if (desat.S && exs[i] && (i === resultats.length - 1 || i === resultats.length)) obre(i, desat.S);
        else obre(resultats.length);
    } else obre(0);
    return { resultats };
}
