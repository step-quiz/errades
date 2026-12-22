/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/llibreta-llac.js
 * ROL: Encerclar amb el dit (R3, cfg.encercla): sobre les línies, un traç marca una línia (i 1–2 termes). La
 *      geometria és a js/motor/llac.js; la llibreta (js/motor/llibreta.js) hi lliga els esdeveniments.
 * ARQUITECTURA:
 * - creaLlac({ contenidor, ex, cfg, S, ui, pinta }) → { actiu, cami, inici, mou, fi, cancel }.
 * - Un toc curt (menys de 8 px de traç) continua sent un toc: el clic normal tria la línia. Mentre es dibuixa, cap
 *   línia no es veu marcada: es marca quan s'aixeca el dit. Després d'un traç, ui.ignoraClic fa que el clic que el
 *   navegador hi afegeix no compti.
 * - El traç només comença sobre una línia: la columna de l'esquerra és per desplaçar la pàgina amb el dit.
 * - Els punts i les caixes van en píxels CSS (dividits per escala()): al mode projector la pàgina és ampliada.
 * DEPENDÈNCIES: js/motor/estat.js, js/motor/llac.js, js/motor/util.js.
 * ============================================================================
 */
import { marcaLlac, llacDubtos, seleccionable } from './estat.js';
import { avalua, llargada } from './llac.js';
import { escala } from './util.js';

export function creaLlac({ contenidor, ex, cfg, S, ui, pinta }) {
    const actiu = () => !!cfg.encercla && !S.fi && S.fase === 'busca';
    const cami = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
    let dib = null; // { lin, r, z, id, pts, actiu }; z: l'ampliació de la pàgina
    function inici(ev) {
        if (!actiu() || ev.button > 0) return;
        const lin = ev.target.closest('.linies');
        // el traç comença sobre una línia; la columna de l'esquerra és per desplaçar la pàgina amb el dit (T3)
        if (!lin || !contenidor.contains(lin) || ev.target.closest('[data-a]') || !ev.target.closest('.ln')) return;
        const r = lin.getBoundingClientRect(),
            z = escala(lin);
        dib = { lin, r, z, id: ev.pointerId, pts: [[(ev.clientX - r.left) / z, (ev.clientY - r.top) / z]], actiu: false };
    }
    function mou(ev) {
        if (!dib || ev.pointerId !== dib.id) return;
        const p = [(ev.clientX - dib.r.left) / dib.z, (ev.clientY - dib.r.top) / dib.z],
            ult = dib.pts[dib.pts.length - 1];
        if (Math.hypot(p[0] - ult[0], p[1] - ult[1]) < 2) return;
        dib.pts.push(p);
        // fins que el traç no fa 8 px, encara pot ser un toc
        if (!dib.actiu && llargada(dib.pts) >= 8) {
            dib.actiu = true;
            // mentre es dibuixa, cap línia no es veu marcada: es marca quan s'aixeca el dit (el David, 26/11/2026)
            contenidor.classList.add('dibuixant');
            try {
                dib.lin.setPointerCapture(ev.pointerId);
            } catch (e) {
                /* sense captura també funciona */
            }
        }
        if (dib.actiu) {
            ev.preventDefault();
            const path = dib.lin.querySelector('svg.traca path');
            if (path) path.setAttribute('d', cami(dib.pts));
        }
    }
    function fi(ev) {
        if (!dib || ev.pointerId !== dib.id) return;
        const d = dib;
        dib = null;
        contenidor.classList.remove('dibuixant');
        if (!d.actiu) return; // un toc: el clic normal tria la línia
        ui.ignoraClic = true;
        setTimeout(() => (ui.ignoraClic = false), 0);
        // les caixes de les línies i dels termes, en les coordenades del traç
        const rel = el => {
            const r = el.getBoundingClientRect();
            return { l: (r.left - d.r.left) / d.z, t: (r.top - d.r.top) / d.z, r: (r.right - d.r.left) / d.z, b: (r.bottom - d.r.top) / d.z };
        };
        const linies = [...d.lin.querySelectorAll('.fila')].map(f => {
            const ln = f.querySelector('.ln'),
                rl = rel(ln),
                ex1 = ln.querySelector(':scope > .ex');
            const termes = ex1
                ? [...ex1.querySelectorAll(':scope > .ma > .t, :scope > .mb > .t')].map(t => {
                      const r = rel(t);
                      return { j: +t.dataset.j, cx: (r.l + r.r) / 2, cy: (r.t + r.b) / 2 };
                  })
                : [];
            return { i: +f.dataset.i, t: rl.t, b: rl.b, termes };
        });
        const res = avalua(d.pts, linies);
        if (res.torna) llacDubtos(S, res.torna);
        else if (res.linia === 0) llacDubtos(S, "en l'enunciat no pot haver-hi cap errada.");
        else if (!seleccionable(S, ex, res.linia)) llacDubtos(S, 'aquesta línia ja està revisada.');
        else marcaLlac(S, ex, res.linia, res.termes, d.pts);
        pinta();
    }
    function cancel(ev) {
        if (dib && ev.pointerId === dib.id) {
            dib = null;
            contenidor.classList.remove('dibuixant');
            pinta();
        }
    }
    return { actiu, cami, inici, mou, fi, cancel };
}
