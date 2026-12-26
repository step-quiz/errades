/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/avis-carrega.js
 * ROL: «No s'ha pogut carregar l'activitat.» amb el botó «Torna-ho a provar», quan falla algun fitxer. Sense això,
 *      «Carregant…» es quedaria a la pantalla per sempre.
 * ARQUITECTURA:
 * - És un script normal, no un mòdul: si un sol mòdul no es carrega, no se n'executa cap, i un mòdul no podria avisar.
 *   Les pàgines el posen just abans de l'script de l'activitat.
 * - Quan falla un mòdul (o un dels que importa), l'etiqueta <script> rep un «error»: no puja, però es pot capturar.
 *   Només compten els scripts d'aquest web: Cloudflare hi pot afegir el de les seves estadístiques, la CSP de _headers el
 *   bloqueja, i l'activitat funciona igualment.
 * - Una petició que no respon no dona cap error: si al cap de TEMPS_MS l'activitat no s'ha engegat, també avisa.
 * - window.avisCarrega.mostra() i .treu(): js/motor/activitat.js els fa servir (si falla el banc, i en engegar).
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */
(function () {
    const TEMPS_MS = 20000;
    const llibreta = () => document.getElementById('llibreta');
    let avis = null;
    function mostra() {
        if (avis || !llibreta()) return;
        document.getElementById('progres').textContent = '';
        llibreta().hidden = true;
        avis = document.createElement('div');
        avis.className = 'avis-carrega';
        avis.setAttribute('role', 'alert');
        avis.innerHTML = '<p>No s\'ha pogut carregar l\'activitat.</p><button type="button" class="b pri">Torna-ho a provar</button>';
        avis.querySelector('button').addEventListener('click', () => location.reload());
        llibreta().before(avis);
    }
    function treu() {
        if (!avis) return;
        avis.remove();
        avis = null;
        llibreta().hidden = false;
    }
    window.avisCarrega = { mostra, treu };
    const nostre = s => new URL(s.src, location.href).origin === location.origin;
    addEventListener('error', e => e.target instanceof HTMLScriptElement && nostre(e.target) && mostra(), true);
    setTimeout(() => window.__erradesEngegat || mostra(), TEMPS_MS);
})();
