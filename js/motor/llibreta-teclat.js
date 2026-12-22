/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/llibreta-teclat.js
 * ROL: La llibreta amb el teclat (G6): ↑/↓ i 1–9 trien la línia, Enter = «Comprova», Esc = desfés; a la fase del
 *      terme, ←/→ recorren els termes. La llibreta (js/motor/llibreta.js) hi lliga els esdeveniments.
 * ARQUITECTURA:
 * - creaTeclat({ contenidor, ex, cfg, S, ui, pinta }) → { tecla, teclaDocument }. teclaDocument: si el focus no
 *   és enlloc (en obrir la pàgina), el teclat també mana sobre la llibreta. ui.tsel: el terme amb el focus.
 * DEPENDÈNCIES: js/motor/estat.js.
 * ============================================================================
 */
import { comprova, seleccionable } from './estat.js';

export function creaTeclat({ contenidor, ex, cfg, S, ui, pinta }) {
    /** Fase del terme amb el teclat: ←/→ recorren els termes de la línia, Enter tria. */
    function teclaTerme(ev) {
        const L = ex.linies[S.actual],
            ids = L.map((t, j) => (t === '=' ? -1 : j)).filter(j => j >= 0);
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
            ev.preventDefault();
            let p = ids.indexOf(ui.tsel);
            p = p < 0 ? (ev.key === 'ArrowRight' ? 0 : ids.length - 1) : (p + (ev.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length;
            ui.tsel = ids[p];
            pinta();
            const b = contenidor.querySelector(`[data-tm="${ui.tsel}"]`);
            if (b) b.focus({ preventScroll: true });
        }
    }

    function tecla(ev) {
        if (ev.ctrlKey || ev.altKey || ev.metaKey) return; // les dreceres del navegador (Ctrl+0, Ctrl+2…) són del navegador
        if (!S.fi && S.fase === 'terme') return teclaTerme(ev);
        if (S.fi || S.fase !== 'busca') return;
        const k = ev.key,
            ult = ex.linies.length - 1;
        const busca = (des, pas) => {
            for (let i = des; i >= 0 && i <= ult; i += pas) if (seleccionable(S, ex, i)) return i;
            return S.sel;
        };
        let s = S.sel;
        if (/^[0-9]$/.test(k)) s = seleccionable(S, ex, +k) ? +k : S.sel;
        else if (k === 'ArrowDown') s = busca(s === null ? 0 : s + 1, 1);
        else if (k === 'ArrowUp') s = busca(s === null ? ult : s - 1, -1);
        else if (k === 'Escape') {
            S.sel = null;
            S.msg = null;
            pinta();
            contenidor.focus();
            return;
        } else if (k === 'Enter') {
            if (S.sel !== null && (ev.target === contenidor || ev.target === document.body)) {
                ev.preventDefault();
                comprova(S, ex, cfg);
                pinta(); // si s'obre una fase, el focus ja és al seu primer botó
                if (!contenidor.querySelector('.fase .b') && !S.fi) contenidor.focus();
            }
            return;
        } else return;
        ev.preventDefault();
        if (seleccionable(S, ex, s)) S.sel = s;
        pinta();
        contenidor.focus();
    }

    // Si el focus no és enlloc (en obrir la pàgina), el teclat també mana sobre la llibreta
    const teclaDocument = ev => {
        if (document.activeElement === document.body || document.activeElement === null) tecla(ev);
    };
    return { tecla, teclaDocument };
}
