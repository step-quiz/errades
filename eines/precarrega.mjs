// Escriu a cada pàgina d'activitat la llista dels mòduls que necessita (<link rel="modulepreload">).
//
//   node eines/precarrega.mjs            posa la llista al dia a les tres pàgines
//
// Per què: sense la llista, el navegador descobreix els mòduls en tandes (baixa un fitxer, hi llegeix els import, baixa
// els següents…), i cada tanda costa una anada i tornada al servidor. Amb la llista, els demana tots de cop.
// tests/precarrega.test.js comprova que la llista digui el mateix que els import: si s'afegeix, es treu o es canvia de
// lloc un mòdul, s'ha de tornar a executar aquest script.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ARREL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PAGINES = { 'equacions.html': 'js/equacions/pagina.js', 'prioritat.html': 'js/prioritat/pagina.js', 'fraccions.html': 'js/fraccions/pagina.js' };
const INICI = '    <!-- els mòduls de la pàgina: node eines/precarrega.mjs -->\n';
const LLISTA = /    <!-- els mòduls de la pàgina[^>]*-->\n(?:    <link rel="modulepreload"[^>]*>\n)*/;

/** Tots els mòduls que acaba carregant un mòdul, ell inclòs, en l'ordre en què el navegador els trobaria. */
export function moduls(entrada) {
    const vistos = [entrada];
    for (const f of vistos)
        for (const [, d] of fs.readFileSync(path.join(ARREL, f), 'utf8').matchAll(/^(?:import|export)\b[^;'"]*?(?:from\s*)?['"](\.[^'"]+)['"]/gm)) {
            const g = path.posix.join(path.posix.dirname(f), d);
            if (!vistos.includes(g)) vistos.push(g);
        }
    return vistos;
}
/** El bloc que ha de portar la pàgina. */
export const bloc = entrada => INICI + moduls(entrada).map(m => `    <link rel="modulepreload" href="${m}">\n`).join('');
/** La pàgina amb el bloc al dia (al final del <head>). */
export function posa(html, entrada) {
    const net = html.replace(LLISTA, '');
    return net.replace('</head>', bloc(entrada) + '</head>');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
    for (const [f, entrada] of Object.entries(PAGINES)) {
        const p = path.join(ARREL, f),
            abans = fs.readFileSync(p, 'utf8'),
            ara = posa(abans, entrada);
        if (ara !== abans) fs.writeFileSync(p, ara);
        console.log(`${f}: ${moduls(entrada).length} mòduls${ara === abans ? ' (ja era al dia)' : ''}`);
    }
