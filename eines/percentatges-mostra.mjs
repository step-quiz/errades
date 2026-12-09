// eines/percentatges-mostra.mjs — la mostra d'exemples de percentatges perquè el David la revisi abans que la vegi cap
// alumne (etapa 1 de l'activitat de percentatges, E1; 8/12/2026).
//
//   node eines/percentatges-mostra.mjs [sortida.html]   (per defecte: percentatges-mostra.html, a la carpeta on ets)
//
// - Exemples del generador (js/percentatges/generador.js): un de cada tipus d'errada (els de la forma 1 no es repeteixen a la
//   forma 2), les tres variants del ×100, un de cada tipus de problema, quatre amb dues errades, dos amb errades que es compensen, dos sense cap errada
//   i un a l'atzar. Per a cada cas, el més curt i amb els nombres més petits d'unes quantes llavors.
// - La pàgina és autònoma (un sol fitxer) i es publica com a artifact de revisió de claude.ai: a cada exemple, els
//   botons de decisió i un comentari, desats a la base de dades de l'artifact (col·leccions respostes, general i
//   rep = Claude). Sense la base de dades, es desa al navegador i hi ha «Copia les respostes».
// - No va al web públic: no l'afegiu a l'arrel del repositori.
import fs from 'node:fs';
import { generaExemple, valida, perPagina, TIPUS_PER_FORMA, TIPUS_PROBLEMA } from '../js/percentatges/generador.js';

const arrel = new URL('../', import.meta.url);
const TIPUS = JSON.parse(fs.readFileSync(new URL('data/errors-percentatges.json', arrel), 'utf8'));
const nombres = ex => (ex.linies.slice(1).flat().join(' ').match(/\d+/g) || []).map(Number);
const punts = ex => ex.linies.length * 100 + Math.max(0, ...nombres(ex));
function millor(o, llavors = 80) {
    const cands = [];
    for (let s = 1; s <= llavors; s++)
        try {
            const ex = generaExemple({ llavor: s, ...o });
            if (!valida(ex).length) cands.push(ex);
        } catch (e) {
            /* una altra llavor */
        }
    return cands.sort((a, b) => punts(a) - punts(b))[0];
}
const items = [];
const afegeix = (titol, ex) => items.push({ titol, ex: perPagina(ex) });
const NOMS_PROBLEMA = { part: 'un percentatge d\'una quantitat', mes: 'un augment', menys: 'una disminució', succ: 'dos percentatges successius', inv: 'el valor inicial', quin: 'quin tant per cent és a de b', var: 'variació percentual' };
// una errada, un exemple: els tipus de la forma 1 també surten a la forma 2 amb la mateixa frase, i no es repeteixen
const vists = new Set();
for (const forma of [1, 2])
    for (const t of TIPUS_PER_FORMA[forma]) {
        if (vists.has(t)) continue;
        vists.add(t);
        afegeix(`${forma === 1 ? 'Nivell 1 (i també nivells 2–5)' : 'Nivells 2–5'} · ${TIPUS[t].nom}`, millor({ nivell: forma, errades: 1, filtre: c => c.id === t }));
    }
// les tres variants de «multiplica per 100 malament»: oblida el ×100, el fa ×10, el fa ×1000
for (const mode of ['oblida', 'per10', 'per1000']) {
    const ex = millor({ nivell: 2, errades: 1, filtre: c => c.id === 'PER_100_MAL' && c.res.dades.mode === mode });
    if (ex) afegeix(`Nivells 2–5 · multiplicar per 100 malament, variant «${mode}»`, ex);
}
// un de cada tipus de problema, amb una errada qualsevol
for (const p of TIPUS_PROBLEMA[2]) {
    const cands = [];
    for (let s = 1; s <= 200; s++)
        try {
            const ex = generaExemple({ llavor: s * 3, nivell: 2, errades: 1 });
            if (ex.problema === p && !valida(ex).length) cands.push(ex);
        } catch (e) {
            /* una altra llavor */
        }
    afegeix(`Nivells 2–5 · problema: ${NOMS_PROBLEMA[p]}`, cands.sort((a, b) => punts(a) - punts(b))[0]);
}
for (const s of [3, 8, 15, 22]) afegeix('Nivell 4 · dues errades', generaExemple({ llavor: s, nivell: 2, errades: 2 }));
let comp = 0;
for (let s = 1; s <= 400 && comp < 2; s++)
    try {
        const ex = generaExemple({ llavor: s, nivell: 2, errades: 2, compensades: true });
        if (!ex.compensades) continue;
        afegeix('Nivell 4 o 5 · dues errades que es compensen', ex);
        comp++;
    } catch (e) {
        /* una altra llavor */
    }
afegeix('Nivell 1 · sense cap errada (noerrors=1)', generaExemple({ llavor: 5, nivell: 1, errades: 0 }));
afegeix('Nivells 2–5 · sense cap errada (noerrors=1)', generaExemple({ llavor: 6, nivell: 2, errades: 0 }));
afegeix('Nivells 2–5 · una errada a l\'atzar', generaExemple({ llavor: 57, nivell: 2, errades: 1 }));
const dades = items.map((it, k) => ({ id: 'M' + String(k + 1).padStart(2, '0'), titol: it.titol, ex: it.ex, noms: Object.fromEntries(Object.values(it.ex.errades).map(e => [e.tipus, TIPUS[e.tipus].nom])) }));

const html = `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Percentatges · mostra d'exemples · Localitza l'errada</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap">
<style>
/* VOICE: the department's review copy; calm and dense.
   IDEA: each example is the pupil's notebook page with the teacher's red pen on the wrong lines.
   PICTURE: the notebooks themselves (Patrick Hand on squared paper).
   COLOUR and TYPE: same palette as the proposal artifact; red only for errors.
   LAYOUT: one 900px column, sticky counter bar, one card per example. */
:root{color-scheme:light dark;--bg:light-dark(#fff,#15181e);--ink:light-dark(#1d2330,#e8eaf0);--soft:light-dark(#5b6475,#a4acbb);--line:light-dark(#d9dde6,#363c48);--card:light-dark(#f6f7fa,#1d2129);--acc:light-dark(#3d5bd6,#8ea2ff);--ok:light-dark(#2f6f3e,#8fd19e);--okbg:light-dark(#e9f4ec,#1e3325);--no:light-dark(#b3261e,#ff8a80);--nobg:light-dark(#f8ebe7,#3a221c);--paper:light-dark(#fdfdf8,#1b1e24);--grid:light-dark(#dfe7ef,#2a3140);--pencil:light-dark(#2a3a8c,#c9d3ff)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip}
.in{max-width:900px;margin:0 auto;padding:0 16px}
header{padding:24px 0 8px}h1{font-size:26px;line-height:1.15;margin:0 0 10px}
.ajuda{color:var(--soft);margin:0 0 8px}
.barra{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:8px 0}
.barra .in{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap}
.compt{font-weight:600}.estat{color:var(--soft);font-size:14px;margin-left:auto}.estat.avis{color:#b4451f}
.boto{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:8px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer;min-height:36px}
.boto[aria-pressed=true]{border-color:var(--acc);color:var(--acc);font-weight:600}
.punt{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:16px 0;background:var(--card)}
.punt.contestat{border-color:color-mix(in srgb,var(--ok) 45%,var(--line))}
.punt h2{font-size:17px;margin:0 0 6px}.punt h2 code{font-size:13px;color:var(--soft);font-weight:500;margin-left:6px}
.llib{background-color:var(--paper);background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:22px 22px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0;overflow-x:auto}
.ll{display:grid;grid-template-columns:2em minmax(0,1fr);gap:0 6px;align-items:center;padding:3px 0}
.ll .n{font:12px system-ui,sans-serif;color:var(--soft)}
.ll .f{font:24px/1.2 "Patrick Hand",cursive;color:var(--pencil);white-space:nowrap}
.ll .f .t{margin-right:.3em}
.ll.enun .f{white-space:normal;font-size:20px}
.ll.mal .f .t.mal{outline:2px solid var(--no);border-radius:8px;padding:0 3px}
.ll .q{grid-column:2;font-size:13px;color:var(--soft);line-height:1.35}
.ll.mal .q{color:var(--no)}
.fr-a{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.05;margin:0 1px;font-size:.9em}
.fr-a>span:first-child{border-bottom:1.5px solid currentColor;padding:0 3px}.fr-a>span:last-child{padding:0 3px}
.det{font-size:14px;margin:6px 0 0 2.6em;border-left:3px solid var(--no);padding:4px 10px}
.det p{margin:4px 0}.det ul{margin:2px 0 6px;padding-left:18px}.det li.bona{font-weight:600}
.lb{font-size:12px;color:var(--soft);text-transform:none}
.nota{font-size:14px;color:var(--soft);margin:6px 0}
.preg{font-weight:600;margin:10px 0 0}
.dec{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}
.dec button{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 14px;font:inherit;font-size:15px;cursor:pointer;min-height:40px}
.dec button[aria-pressed=true]{background:var(--okbg);border-color:var(--ok);color:var(--ok);font-weight:600}
.dec button[data-v=no][aria-pressed=true]{background:var(--nobg);border-color:var(--no);color:var(--no)}
textarea{width:100%;margin:8px 0 0;font:inherit;font-size:16px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);min-height:44px}
.rep{margin:10px 0 0;padding:8px 10px;border-left:3px solid var(--acc);font-size:14px;color:var(--soft);white-space:pre-wrap}
.desat{font-size:12px;color:var(--soft);min-height:1em}
.final{margin:28px 0 48px}h3{font-size:19px;margin:24px 0 6px}
:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
main.filtre .punt.contestat{display:none}
@media(max-width:600px){h1{font-size:22px}.estat{margin-left:0;width:100%}.det{margin-left:0}}
</style>
</head>
<body>
<header><div class="in">
 <h1>Percentatges: ${dades.length} exemples del generador per revisar</h1>
 <p class="ajuda">Etapa 1 de l'activitat de percentatges. La línia 0 és l'enunciat; la resta, la solució de l'alumne fictici. Un exemple de cada tipus d'errada (sense repetir-los entre nivells), les tres variants del ×100, un de cada tipus de problema, quatre amb dues errades, dos amb errades que es compensen, dos sense cap errada i un a l'atzar. Les línies equivocades porten el requadre vermell al terme; a sota hi ha l'explicació, les tres frases de «Per què?» (la certa, en negreta) i les tres opcions de «Corregeix-la» (la bona, en negreta). <b>Les frases de «Per què?» són les redactades a partir de les teves respostes; les revisaràs frase per frase en un altre artifact. Aquí digues-me només si l'exemple és bo.</b></p>
 <p class="ajuda">A cada exemple: <b>Sí, és bo</b>, <b>No</b>, <b>Més endavant</b> o <b>En parlem</b>, i un comentari si cal. Tot es desa sol. Quan acabis, digues-me «Revisa artifact».</p>
</div></header>
<div class="barra"><div class="in">
 <span class="compt" id="compt">0 exemples contestats</span>
 <button type="button" class="boto" id="filtre" aria-pressed="false">Sense resposta</button>
 <button type="button" class="boto" id="copia">Copia les respostes</button>
 <span class="estat" id="estat" role="status">Connectant amb el desat…</span>
</div></div>
<main class="in" id="llista"></main>
<div class="in final">
 <h3>Comentari general</h3>
 <label class="vh" for="general">Comentari general</label>
 <textarea id="general" rows="3" placeholder="Si vols dir-me alguna cosa de tota la mostra, escriu-la aquí."></textarea>
 <div class="desat" id="desat-general"></div>
</div>
<script>
{
const DADES = ${JSON.stringify(dades).replace(/</g, '\\u003c')};
const PREG = ['Sí, és bo', 'No', 'Més endavant', 'En parlem'];
const VAL = ['si', 'no', 'despres', 'parlem'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fm = s => esc(s).replace(/\\{([^|{}]+)\\|([^|{}]+)\\}/g, '<span class="fr-a"><span>$1</span><span>$2</span></span>');
const tx = s => String(s).split('$').map((p, k) => (k % 2 ? fm(p) : esc(p))).join('');
const $ = s => document.querySelector(s);
const CLAU = 'mostra-percentatges-v1';
const R = {};
let GEN = '', bd = null;
function llibreta(d) {
 const ex = d.ex;
 return '<div class="llib">' + ex.linies.map((l, i) => {
  const e = ex.errades[i];
  const termes = e ? (e.termes || [e.terme]) : [];
  const f = l.map((t, j) => '<span class="t' + (termes.includes(j) ? ' mal' : '') + '">' + fm(t) + '</span>').join('');
  const q = i === 0 ? '' : e ? '✗ ' + esc(d.noms[e.tipus]) : tx(ex.correctes[i] || '');
  let det = '';
  if (e) det = '<div class="det"><p><span class="lb">Explicació:</span> ' + tx(e.expl) + '</p><p class="lb">Per què?</p><ul>' +
   e.perque.map(o => '<li' + (o[1] ? ' class="bona"' : '') + '>' + tx(o[0]) + '</li>').join('') + '</ul><p class="lb">Corregeix-la</p><ul>' +
   e.opcions.map(o => '<li' + (o[1] ? ' class="bona"' : '') + '>' + fm(o[0]) + '</li>').join('') + '</ul></div>';
  return '<div class="ll' + (i === 0 ? ' enun' : '') + (e ? ' mal' : '') + '"><span class="n">' + i + '</span><span class="f">' + f + '</span>' + (q ? '<span class="q">' + q + '</span>' : '') + '</div>' + det;
 }).join('') + '</div>' + (ex.nota ? '<p class="nota">Nota: ' + tx(ex.nota) + '</p>' : '');
}
$('#llista').innerHTML = DADES.map(d => '<section class="punt" id="' + d.id + '"><h2>' + d.id + ' · ' + esc(d.titol) + '<code>llavor ' + d.ex.llavor + '</code></h2>' +
 '<p class="nota">' + esc(d.ex.alumne.charAt(0).toUpperCase() + d.ex.alumne.slice(1)) + ' ha resolt aquest problema. Resposta correcta: ' + tx('$' + d.ex.solucio + '$') + '.</p>' + llibreta(d) +
 '<p class="preg">L\\'exemple és bo?</p><div class="dec" role="group" aria-label="Decisió ' + d.id + '">' + PREG.map((t, k) => '<button type="button" data-dec="' + d.id + '" data-v="' + VAL[k] + '" aria-pressed="false">' + t + '</button>').join('') + '</div>' +
 '<label class="vh" for="c-' + d.id + '">Comentari ' + d.id + '</label><textarea id="c-' + d.id + '" data-com="' + d.id + '" rows="2" placeholder="Comentari (opcional)"></textarea><div class="desat" data-desat="' + d.id + '"></div><div class="rep" hidden></div></section>').join('');
function estat(t, avis) { const e = $('#estat'); e.textContent = t; e.classList.toggle('avis', !!avis); }
function pinta() {
 let n = 0;
 for (const d of DADES) {
  const r = R[d.id] || {}, sec = document.getElementById(d.id);
  if (r.decisio) n++;
  sec.classList.toggle('contestat', !!r.decisio);
  sec.querySelectorAll('[data-dec]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === r.decisio)));
  const ta = sec.querySelector('[data-com]');
  if (document.activeElement !== ta) ta.value = r.comentari || '';
 }
 if (document.activeElement !== $('#general')) $('#general').value = GEN;
 $('#compt').textContent = n + ' de ' + DADES.length + ' exemples contestats';
}
function desaLocal() { try { localStorage.setItem(CLAU, JSON.stringify({ R, GEN })); } catch (e) {} }
const tm = {};
function desa(cami, dades, on) {
 desaLocal();
 const marca = t => { if (on) on.textContent = t; };
 if (!bd) { marca('Desat en aquest navegador'); return; }
 clearTimeout(tm[cami]);
 marca('Desant…');
 tm[cami] = setTimeout(async () => {
  try { await bd.doc(cami).set({ ...dades, actualitzat: new Date().toISOString() }); marca('Desat ✓'); estat('Desat automàtic connectat.'); }
  catch (e) { marca('No s\\'ha pogut desar'); estat('No s\\'ha pogut desar. Torna-ho a provar o fes servir «Copia les respostes».', true); }
 }, 500);
}
document.addEventListener('click', ev => {
 const b = ev.target.closest('[data-dec]');
 if (!b) return;
 const id = b.dataset.dec, r = R[id] || {};
 R[id] = { comentari: '', ...r, decisio: r.decisio === b.dataset.v ? '' : b.dataset.v };
 pinta();
 desa('respostes/' + id, R[id], document.querySelector('[data-desat="' + id + '"]'));
});
document.addEventListener('input', ev => {
 const t = ev.target;
 if (t.dataset.com) { const id = t.dataset.com; R[id] = { decisio: '', ...(R[id] || {}), comentari: t.value }; desa('respostes/' + id, R[id], document.querySelector('[data-desat="' + id + '"]')); }
 else if (t.id === 'general') { GEN = t.value; desa('general/general', { text: t.value }, $('#desat-general')); }
});
$('#filtre').addEventListener('click', ev => {
 const on = ev.currentTarget.getAttribute('aria-pressed') !== 'true';
 ev.currentTarget.setAttribute('aria-pressed', String(on));
 $('#llista').classList.toggle('filtre', on);
});
const NOMDEC = Object.fromEntries(VAL.map((v, k) => [v, PREG[k]]));
$('#copia').addEventListener('click', async () => {
 const t = 'Mostra de percentatges · respostes\\n' + DADES.map(d => { const r = R[d.id] || {}; return d.id + ': ' + (NOMDEC[r.decisio] || '—') + (r.comentari && r.comentari.trim() ? ' · ' + r.comentari.trim() : ''); }).join('\\n') + (GEN.trim() ? '\\nGeneral: ' + GEN.trim() : '');
 try { await navigator.clipboard.writeText(t); estat('Respostes copiades: enganxa-les al xat si el desat automàtic no funciona.'); }
 catch (e) { estat('No he pogut copiar. Escriu-me «Revisa artifact» i les llegiré del desat.', true); }
});
try { const l = JSON.parse(localStorage.getItem(CLAU) || 'null'); if (l) { Object.assign(R, l.R || {}); GEN = l.GEN || ''; } } catch (e) {}
pinta();
(async () => {
 const host = window.claude;
 let d = null;
 if (host && typeof host.use === 'function') { try { d = await host.use('db'); } catch (e) { d = null; } }
 if (!d) { estat('No puc connectar amb el desat de l\\'artifact: les respostes es queden en aquest navegador. Quan acabis, fes servir «Copia les respostes» i enganxa-les al xat.', true); return; }
 bd = d;
 estat('Desat automàtic connectat.');
 bd.collection('respostes').onSnapshot(s => { for (const x of s.docs) R[x.id] = x.data(); pinta(); desaLocal(); });
 bd.collection('general').onSnapshot(s => { for (const x of s.docs) if (x.id === 'general') GEN = x.data().text || ''; pinta(); });
 bd.collection('rep').onSnapshot(s => { for (const x of s.docs) { const el = document.querySelector('#' + CSS.escape(x.id) + ' .rep'); if (el) { el.hidden = false; el.innerHTML = 'Claude: ' + fm(x.data().text || ''); } } });
})();
}
</script>
</body>
</html>
`;
const args = process.argv.slice(2);
const sortida = args[0] || 'percentatges-mostra.html';
fs.writeFileSync(sortida, html);
console.log(`${sortida}: ${dades.length} exemples`);
for (const d of dades) console.log(`${d.id} ${d.titol.padEnd(58)} ${d.ex.linies.map(l => l.join(' ')).join('  |  ')}`);
