// eines/percentatges-frases.mjs — l'artifact de revisió de les frases de «Per què?» de percentatges, frase per frase.
//
//   node eines/percentatges-frases.mjs [sortida.html]   (per defecte: percentatges-frases.html, a la carpeta on ets)
//
// - Una targeta per cada tipus d'errada (i variant) amb les frases que el generador hi pot oferir: la certa i les falses.
//   Cada frase és un camp editable que ja conté la frase actual: si no s'edita, es dona per bona.
// - Es desen només les frases canviades (col·lecció frases: original i text nou), els comentaris de grup (grups),
//   el comentari general (general) i les respostes de Claude (rep). Sense la base de dades, es desa al navegador i hi
//   ha «Copia els canvis».
// - Les frases són plantilles (js/percentatges/generador.js, PERQUE): la pàgina en mostra una instància amb nombres
//   concrets; el canvi s'ha d'entendre amb els nombres com a paràmetres. No va al web públic.
import fs from 'node:fs';
import { frasesPerque, Q } from '../js/percentatges/generador.js';

// instàncies: id, regla, nom, línia equivocada d'exemple, dades de la regla
const CASOS = [
    ['R1-div', 'PERCENT_COM_NOMBRE', 'El percentatge com un nombre qualsevol · divideix', 'Calcula el 20 % de 60 €.  →  60 : 20', { mode: 'div', p: 20 }],
    ['R1-mult', 'PERCENT_COM_NOMBRE', 'El percentatge com un nombre qualsevol · multiplica només', 'Calcula el 20 % de 60 €.  →  60 · 20', { mode: 'mult', p: 20 }],
    ['R2-pd', 'COMA_DECIMAL', 'Coma mal posada · el percentatge com a decimal', 'Calcula el 15 % de 40 €.  →  40 · 1,5', { p: 15, mal: Q(3, 2), bo: Q(15, 100), ix: false }],
    ['R2-ix', 'COMA_DECIMAL', 'Coma mal posada · l\'índex', 'Un preu de 80 € puja un 5 %.  →  80 · 1,5', { p: 5, mal: Q(3, 2), bo: Q(21, 20), ix: true, s: 1 }],
    ['R3', 'NOMES_LA_PART', 'Només la part', 'Un preu de 80 € puja un 25 %.  →  80 · 0,25', { p: 25, part: true, via: 'A' }],
    ['R4-mes', 'RESTA_EL_NOMBRE', 'Suma o resta el nombre del percentatge · augment', 'Un preu de 80 € puja un 25 %.  →  80 + 25', { p: 25, q: Q(1, 4), s: 1 }],
    ['R4-menys', 'RESTA_EL_NOMBRE', 'Suma o resta el nombre del percentatge · disminució', 'Un preu de 80 € baixa un 25 %.  →  80 − 25', { p: 25, q: Q(1, 4), s: -1 }],
    ['R5', 'PERCENTATGES_SUMATS', 'Percentatges successius sumats', 'Un preu de 200 € puja un 20 % i després baixa un 30 %.  →  200 · 0,9', { p: 20, p2: 30, s: 1, s2: -1, f: Q(9, 10), i1: Q(6, 5), i2: Q(7, 10) }],
    ['R6-mes', 'INVERS_MULTIPLICA', 'Percentatge invers · després d\'un augment', 'Després de pujar un 20 %, un preu és de 120 €. Preu inicial?  →  120 · 0,8', { p: 20, s: 1, g: Q(4, 5), i: Q(6, 5) }],
    ['R6-menys', 'INVERS_MULTIPLICA', 'Percentatge invers · després d\'una disminució', 'Després de baixar un 20 %, un preu és de 80 €. Preu inicial?  →  80 · 1,2', { p: 20, s: -1, g: Q(6, 5), i: Q(4, 5) }],
    ['R8', 'DIVIDEIX_AL_REVES', 'Divideix al revés', 'Quin tant per cent és 24 € de 40 €?  →  40 : 24 · 100', { a: 24, b: 40 }],
    ['R9-oblida', 'PER_100_MAL', 'El × 100 final · l\'oblida', 'Quin tant per cent és 24 € de 40 €?  →  0,6', { mode: 'oblida', x: Q(3, 5), w: Q(3, 5) }],
    ['R9-per10', 'PER_100_MAL', 'El × 100 final · el fa per 10', 'Quin tant per cent és 24 € de 40 €?  →  6', { mode: 'per10', x: Q(3, 5), w: Q(6, 1) }],
    ['R9-per1000', 'PER_100_MAL', 'El × 100 final · el fa per 1000', 'Quin tant per cent és 24 € de 40 €?  →  600', { mode: 'per1000', x: Q(3, 5), w: Q(600, 1) }],
    ['R10-petit', 'COMA_PRODUCTE', 'Coma mal col·locada en un producte · massa petit', 'Calcula el 70 % de 60 €.  →  60 · 0,7 = 4,2', { a: Q(60, 1), b: Q(7, 10), v: Q(42, 1), w: Q(21, 5), petit: true }],
    ['R10-gran', 'COMA_PRODUCTE', 'Coma mal col·locada en un producte · massa gran', 'Calcula el 70 % de 60 €.  →  60 · 0,7 = 420', { a: Q(60, 1), b: Q(7, 10), v: Q(42, 1), w: Q(420, 1), petit: false }],
];
const grups = CASOS.map(([id, regla, nom, linia, dades]) => {
    const f = frasesPerque(regla, dades);
    return { id, nom, linia, frases: [{ id: id + '-1', rol: 'certa', text: f.bona }, ...f.dolentes.map((text, k) => ({ id: id + '-' + (k + 2), rol: 'falsa', text }))] };
});

const html = `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Percentatges · frases de «Per què?» · Localitza l'errada</title>
<style>
/* VOICE: the teacher's editing copy; plain and dense.
   IDEA: every sentence is an editable field already holding the current text; an unedited sentence is an approved one.
   PICTURE: none; the sentences are the page.
   COLOUR and TYPE: system sans, one accent; a changed sentence gets an accent bar and the original under it.
   LAYOUT: one 900px column, sticky counter bar, one card per error type. */
:root{color-scheme:light dark;--bg:light-dark(#fff,#15181e);--ink:light-dark(#1d2330,#e8eaf0);--soft:light-dark(#5b6475,#a4acbb);--line:light-dark(#d9dde6,#363c48);--card:light-dark(#f6f7fa,#1d2129);--acc:light-dark(#3d5bd6,#8ea2ff);--accbg:light-dark(#eef1fd,#232a44);--ok:light-dark(#2f6f3e,#8fd19e);--no:light-dark(#b3261e,#ff8a80)}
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
.grup{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:16px 0;background:var(--card)}
.grup h2{font-size:17px;margin:0 0 2px}.grup .linia{font-size:14px;color:var(--soft);margin:0 0 10px}
.fr{margin:0 0 12px;padding-left:10px;border-left:3px solid transparent}
.fr.can{border-left-color:var(--acc)}
.fr .cap{display:flex;gap:10px;align-items:baseline;font-size:13px;color:var(--soft)}
.fr .rol{font-weight:600}.fr .rol.certa{color:var(--ok)}
.fr .pa{margin-left:auto}
textarea{width:100%;font:inherit;font-size:16px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);resize:vertical}
.fr textarea{min-height:48px;margin-top:2px}
.fr.can textarea{background:var(--accbg)}
.orig{font-size:13px;color:var(--soft);margin:4px 0 0}.orig b{font-weight:600}
.orig button{margin-left:8px}
.gc{margin-top:6px}.gc label{font-size:14px;color:var(--soft)}
.rep{margin:10px 0 0;padding:8px 10px;border-left:3px solid var(--acc);font-size:14px;color:var(--soft);white-space:pre-wrap}
.desat{font-size:12px;color:var(--soft);min-height:1em}
.final{margin:28px 0 48px}h3{font-size:19px;margin:24px 0 6px}
:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
main.filtre .grup:not(.te){display:none}main.filtre .fr:not(.can){display:none}
@media(max-width:600px){h1{font-size:22px}.estat{margin-left:0;width:100%}}
</style>
</head>
<body>
<header><div class="in">
 <h1>Percentatges: frases de «Per què?»</h1>
 <p class="ajuda">He redactat de nou les frases a partir de les teves respostes (M01–M05). Cada frase és un camp que ja conté el text actual: <b>si no la toques, vol dir que la dones per bona</b>; si la canvies, es marca i es desa sola. A cada targeta hi ha la frase certa i les falses que el generador pot oferir, amb nombres concrets d'una línia d'exemple. Els nombres entre <code>$…$</code> són matemàtiques: a la pàgina de l'alumne es veuran com a fórmula. Les frases són plantilles: quan en canviïs una, entendré els nombres com a paràmetres.</p>
 <p class="ajuda">Les falses han de ser creïbles però falses amb aquella línia; la certa no hauria de ser sempre la més llarga. Quan acabis, digues-me «Revisa artifact».</p>
</div></header>
<div class="barra"><div class="in">
 <span class="compt" id="compt">0 frases canviades</span>
 <button type="button" class="boto" id="filtre" aria-pressed="false">Només les canviades</button>
 <button type="button" class="boto" id="copia">Copia els canvis</button>
 <span class="estat" id="estat" role="status">Connectant amb el desat…</span>
</div></div>
<main class="in" id="llista"></main>
<div class="in final">
 <h3>Comentari general</h3>
 <label class="vh" for="general">Comentari general</label>
 <textarea id="general" rows="3" placeholder="Si vols dir-me alguna cosa de totes les frases, escriu-la aquí."></textarea>
 <div class="desat" id="desat-general"></div>
</div>
<script>
{
const GRUPS = ${JSON.stringify(grups).replace(/</g, '\\u003c')};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = s => document.querySelector(s);
const CLAU = 'frases-percentatges-v1';
const ORIG = {};
for (const g of GRUPS) for (const f of g.frases) ORIG[f.id] = f.text;
const F = {}, C = {};
let GEN = '', bd = null;
const paraules = s => (String(s).trim().match(/\\S+/g) || []).length;
$('#llista').innerHTML = GRUPS.map(g => '<section class="grup" id="g-' + g.id + '"><h2>' + esc(g.nom) + '</h2><p class="linia">' + esc(g.linia) + '</p>' +
 g.frases.map(f => '<div class="fr" id="f-' + f.id + '"><div class="cap"><span class="rol ' + f.rol + '">' + (f.rol === 'certa' ? 'Certa' : 'Falsa') + '</span><span class="pa"></span></div>' +
  '<label class="vh" for="t-' + f.id + '">Frase ' + f.id + '</label><textarea id="t-' + f.id + '" data-f="' + f.id + '" rows="2">' + esc(f.text) + '</textarea>' +
  '<div class="orig" hidden><b>Original:</b> <span class="o"></span><button type="button" class="boto" data-torna="' + f.id + '">Torna a l\\'original</button></div><div class="desat" data-desat="' + f.id + '"></div></div>').join('') +
 '<div class="gc"><label for="c-' + g.id + '">Comentari sobre aquesta targeta (opcional)</label><textarea id="c-' + g.id + '" data-c="' + g.id + '" rows="2"></textarea><div class="desat" data-desat-g="' + g.id + '"></div></div><div class="rep" hidden></div></section>').join('');
const text = id => (F[id] && F[id].text != null ? F[id].text : ORIG[id]);
function estat(t, avis) { const e = $('#estat'); e.textContent = t; e.classList.toggle('avis', !!avis); }
function pinta() {
 let n = 0;
 for (const g of GRUPS) {
  let te = false;
  for (const f of g.frases) {
   const el = document.getElementById('f-' + f.id), ta = el.querySelector('textarea'), t = text(f.id), can = t !== ORIG[f.id];
   if (can) { n++; te = true; }
   el.classList.toggle('can', can);
   if (document.activeElement !== ta) ta.value = t;
   el.querySelector('.pa').textContent = paraules(t) + ' paraules';
   el.querySelector('.orig').hidden = !can;
   el.querySelector('.o').textContent = ORIG[f.id];
  }
  const sec = document.getElementById('g-' + g.id);
  sec.classList.toggle('te', te);
  const tc = sec.querySelector('[data-c]');
  if (document.activeElement !== tc) tc.value = (C[g.id] && C[g.id].comentari) || '';
 }
 if (document.activeElement !== $('#general')) $('#general').value = GEN;
 $('#compt').textContent = n + (n === 1 ? ' frase canviada' : ' frases canviades') + ' de ' + Object.keys(ORIG).length;
}
function desaLocal() { try { localStorage.setItem(CLAU, JSON.stringify({ F, C, GEN })); } catch (e) {} }
const tm = {};
function desa(cami, dades, on, esborra) {
 desaLocal();
 const marca = t => { if (on) on.textContent = t; };
 if (!bd) { marca('Desat en aquest navegador'); return; }
 clearTimeout(tm[cami]);
 marca('Desant…');
 tm[cami] = setTimeout(async () => {
  try {
   const d = bd.doc(cami);
   if (esborra) { if (typeof d.delete === 'function') await d.delete(); else await d.set({ canviada: false, actualitzat: new Date().toISOString() }); }
   else await d.set({ ...dades, actualitzat: new Date().toISOString() });
   marca('Desat ✓'); estat('Desat automàtic connectat.');
  } catch (e) { marca('No s\\'ha pogut desar'); estat('No s\\'ha pogut desar. Torna-ho a provar o fes servir «Copia els canvis».', true); }
 }, 500);
}
function canvia(id, t) {
 const g = GRUPS.find(x => x.frases.some(f => f.id === id));
 const marca = document.querySelector('[data-desat="' + id + '"]');
 if (t === ORIG[id]) { delete F[id]; pinta(); desa('frases/' + id, null, marca, true); return; }
 F[id] = { canviada: true, grup: g.id, original: ORIG[id], text: t };
 pinta();
 desa('frases/' + id, F[id], marca, false);
}
document.addEventListener('input', ev => {
 const t = ev.target;
 if (t.dataset.f) canvia(t.dataset.f, t.value);
 else if (t.dataset.c) { const id = t.dataset.c; C[id] = { comentari: t.value }; desa('grups/' + id, C[id], document.querySelector('[data-desat-g="' + id + '"]')); }
 else if (t.id === 'general') { GEN = t.value; desa('general/general', { text: t.value }, $('#desat-general')); }
});
document.addEventListener('click', ev => {
 const b = ev.target.closest('[data-torna]');
 if (!b) return;
 const id = b.dataset.torna;
 document.getElementById('t-' + id).value = ORIG[id];
 canvia(id, ORIG[id]);
});
$('#filtre').addEventListener('click', ev => {
 const on = ev.currentTarget.getAttribute('aria-pressed') !== 'true';
 ev.currentTarget.setAttribute('aria-pressed', String(on));
 $('#llista').classList.toggle('filtre', on);
});
$('#copia').addEventListener('click', async () => {
 const can = Object.keys(F).map(id => id + '\\n  original: ' + ORIG[id] + '\\n  nova: ' + F[id].text);
 const com = Object.keys(C).filter(k => C[k].comentari && C[k].comentari.trim()).map(k => k + ': ' + C[k].comentari.trim());
 const t = 'Frases de percentatges · canvis\\n' + (can.length ? can.join('\\n') : '(cap frase canviada)') + (com.length ? '\\nComentaris:\\n' + com.join('\\n') : '') + (GEN.trim() ? '\\nGeneral: ' + GEN.trim() : '');
 try { await navigator.clipboard.writeText(t); estat('Canvis copiats: enganxa\\'ls al xat si el desat automàtic no funciona.'); }
 catch (e) { estat('No he pogut copiar. Escriu-me «Revisa artifact» i els llegiré del desat.', true); }
});
try { const l = JSON.parse(localStorage.getItem(CLAU) || 'null'); if (l) { Object.assign(F, l.F || {}); Object.assign(C, l.C || {}); GEN = l.GEN || ''; } } catch (e) {}
pinta();
(async () => {
 const host = window.claude;
 let d = null;
 if (host && typeof host.use === 'function') { try { d = await host.use('db'); } catch (e) { d = null; } }
 if (!d) { estat('No puc connectar amb el desat de l\\'artifact: els canvis es queden en aquest navegador. Quan acabis, fes servir «Copia els canvis» i enganxa\\'ls al xat.', true); return; }
 bd = d;
 estat('Desat automàtic connectat.');
 bd.collection('frases').onSnapshot(s => { for (const k of Object.keys(F)) if (!s.docs.some(x => x.id === k) && !tm['frases/' + k]) delete F[k]; for (const x of s.docs) { const v = x.data(); if (v && v.canviada && !tm['frases/' + x.id]) F[x.id] = v; else if (v && v.canviada === false) delete F[x.id]; } pinta(); desaLocal(); });
 bd.collection('grups').onSnapshot(s => { for (const x of s.docs) C[x.id] = x.data(); pinta(); });
 bd.collection('general').onSnapshot(s => { for (const x of s.docs) if (x.id === 'general') GEN = x.data().text || ''; pinta(); });
 bd.collection('rep').onSnapshot(s => { for (const x of s.docs) { const el = document.querySelector('#g-' + CSS.escape(x.id) + ' .rep'); if (el) { el.hidden = false; el.textContent = 'Claude: ' + (x.data().text || ''); } } });
})();
}
</script>
</body>
</html>
`;
const sortida = process.argv[2] || 'percentatges-frases.html';
fs.writeFileSync(sortida, html);
console.log(`${sortida}: ${grups.length} targetes, ${grups.reduce((n, g) => n + g.frases.length, 0)} frases`);
for (const g of grups) for (const f of g.frases) console.log(`${f.id.padEnd(12)} ${f.rol.padEnd(5)} ${f.text}`);
