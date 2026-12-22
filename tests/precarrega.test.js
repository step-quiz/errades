// tests/precarrega.test.js — les pàgines d'activitat porten la llista exacta dels mòduls que carreguen.
//
// Si falla: node eines/precarrega.mjs
import fs from 'node:fs';
import { ok, informe } from './lib.js';
import { PAGINES, moduls, bloc, posa } from '../eines/precarrega.mjs';

const llegeix = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
for (const [f, entrada] of Object.entries(PAGINES)) {
    const html = llegeix(f);
    ok(html.includes(bloc(entrada)) && posa(html, entrada) === html, `${f}: la llista de mòduls no és al dia (node eines/precarrega.mjs)`);
    for (const m of moduls(entrada)) ok(fs.existsSync(new URL('../' + m, import.meta.url)), `${f}: no existeix ${m}`);
    // l'avís de càrrega ha de ser abans de l'script de l'activitat, i fora dels mòduls: si en falla un, no se n'executa cap
    ok(html.indexOf('<script src="js/avis-carrega.js"></script>') > 0 && html.indexOf('js/avis-carrega.js') < html.indexOf('<script type="module"'), `${f}: js/avis-carrega.js, just abans del mòdul`);
    ok(!moduls(entrada).includes('js/avis-carrega.js'), `${f}: js/avis-carrega.js no pot ser un mòdul`);
}
informe('precarrega');
