// tests/docs.test.js — la documentació i el codi diuen el mateix.
import fs from 'node:fs';
import { REGLES } from '../js/equacions/generador.js';
import { ok, informe } from './lib.js';
const llegeix = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const tipus = Object.keys(JSON.parse(llegeix('data/errors.json'))).filter(k => !k.startsWith('_'));
const regles = Object.keys(REGLES);
ok(JSON.stringify(tipus.sort()) === JSON.stringify(regles.slice().sort()), `data/errors.json i REGLES no tenen els mateixos tipus (${tipus} / ${regles})`);
const readme = llegeix('README.md'), spec = llegeix('docs/SPEC.md');
for (const r of regles) {
    ok(readme.includes('`' + r + '`'), `README.md no parla de ${r}`);
    ok(spec.includes('`' + r + '`'), `docs/SPEC.md no parla de ${r}`);
}
// El mateix per a la prioritat d'operacions
import { REGLES as REGLES_P } from '../js/prioritat/generador.js';
const tipusP = Object.keys(JSON.parse(llegeix('data/errors-prioritat.json'))).filter(k => !k.startsWith('_'));
ok(JSON.stringify(tipusP.sort()) === JSON.stringify(Object.keys(REGLES_P).sort()), 'data/errors-prioritat.json i REGLES de prioritat no tenen els mateixos tipus');
for (const r of Object.keys(REGLES_P)) {
    ok(readme.includes('`' + r + '`'), `README.md no parla de ${r}`);
    ok(spec.includes('`' + r + '`'), `docs/SPEC.md no parla de ${r}`);
}
// El mateix per a les fraccions (etapa 1, 29/11/2026)
import { REGLES as REGLES_F } from '../js/fraccions/generador.js';
const tipusF = Object.keys(JSON.parse(llegeix('data/errors-fraccions.json'))).filter(k => !k.startsWith('_'));
ok(JSON.stringify(tipusF.sort()) === JSON.stringify(Object.keys(REGLES_F).sort()), 'data/errors-fraccions.json i REGLES de fraccions no tenen els mateixos tipus');
for (const r of Object.keys(REGLES_F)) {
    ok(readme.includes('`' + r + '`'), `README.md no parla de ${r}`);
    ok(spec.includes('`' + r + '`'), `docs/SPEC.md no parla de ${r}`);
}
// El mateix per als percentatges (etapa 1, 8/12/2026)
import { REGLES as REGLES_PC } from '../js/percentatges/generador.js';
const tipusPC = Object.keys(JSON.parse(llegeix('data/errors-percentatges.json'))).filter(k => !k.startsWith('_'));
ok(JSON.stringify(tipusPC.sort()) === JSON.stringify(Object.keys(REGLES_PC).sort()), 'data/errors-percentatges.json i REGLES de percentatges no tenen els mateixos tipus');
for (const r of Object.keys(REGLES_PC)) {
    ok(readme.includes('`' + r + '`'), `README.md no parla de ${r}`);
    ok(spec.includes('`' + r + '`'), `docs/SPEC.md no parla de ${r}`);
}
// Fitxers comuns: porten l'avís i no s'han tocat aquí
for (const f of ['js/comu/punts.js', 'js/comu/seguent.js', 'css/seguent.css']) ok(/FITXER COMÚ/.test(llegeix(f)), `${f} no porta l'avís de FITXER COMÚ`);
// El bloc de regles comunes de CLAUDE.md
ok(/<!-- regles-comunes:inici -->[\s\S]*<!-- regles-comunes:fi -->/.test(llegeix('CLAUDE.md')), 'CLAUDE.md no té el bloc de regles comunes');
// Cap petició a tercers a les pàgines (els enllaços <a href="https://…"> no són peticions)
for (const f of ['index.html', 'equacions.html', 'prioritat.html', 'fraccions.html', 'banc-errors.html', 'css/tokens.css']) ok(!/(?<!href=")https?:\/\/(?!errades\.step-quiz)/.test(llegeix(f).replace(/<!--[\s\S]*?-->/g, '')), `${f} fa peticions a un altre domini`);
// Els textos dels botons que diuen els documents són els de la llibreta (auditoria C5)
const llibreta = llegeix('js/motor/llibreta.js');
for (const b of ['No hi ha cap errada', 'No hi ha cap més errada', 'Per què?', 'Corregeix-la']) {
    ok(llibreta.includes(b), `js/motor/llibreta.js no té el botó «${b}»`);
    ok(readme.includes('«' + b + '»') || spec.includes('«' + b + '»'), `cap document no esmenta el botó «${b}»`);
}
ok(!/«No n'hi ha cap més»/.test(readme + spec), "README/SPEC encara diuen «No n'hi ha cap més»");
ok(!/Pupil: Kalam/.test(spec), 'SPEC R2 encara diu Kalam per a l\'alumne');
// C7: les capçaleres fan complir «cap petició a tercers», i el JavaScript no escriu cap atribut style (la CSP no els deixa)
const capc = llegeix('_headers');
ok(/\/\*\n[^/]*Content-Security-Policy: default-src 'self';/.test(capc), "_headers: Content-Security-Policy amb default-src 'self' per a totes les pàgines");
ok(/Referrer-Policy: no-referrer/.test(capc) && /X-Content-Type-Options: nosniff/.test(capc) && /Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\)/.test(capc), '_headers: Referrer-Policy, nosniff i Permissions-Policy');
for (const f of fs.readdirSync(new URL('../js/', import.meta.url), { recursive: true }).filter(f => f.endsWith('.js'))) ok(!/style="/.test(llegeix('js/' + f)), `js/${f} escriu un atribut style (la CSP el bloquejaria)`);
for (const f of ['index.html', 'equacions.html', 'prioritat.html', 'fraccions.html']) ok(!/<script>|<style>|style="|\son[a-z]+="/.test(llegeix(f)), `${f}: cap script, estil ni gestor en línia (CSP)`);
// C6: la còpia del workflow de proves passa també la prova del navegador
ok(/tests\/navegador\/prova\.mjs/.test(llegeix('docs/workflows/tests.yml')), 'docs/workflows/tests.yml no passa la prova del navegador');
// B4 (auditoria 3): el workflow de GitHub és la còpia de docs/workflows (la prova del navegador també corre a la CI)
ok(llegeix('.github/workflows/tests.yml') === llegeix('docs/workflows/tests.yml'), '.github/workflows/tests.yml i docs/workflows/tests.yml no són iguals');
// B3 (auditoria integral, 7/12/2026): les constants que els documents citen amb el seu valor («`NOM` = 0.6») valen
// això al codi (el README deia PROPORCIO_ESQUERRA = 0.6 i el codi tenia 1)
{
    const moduls = ['js/motor/exemple.js', 'js/motor/banc.js', 'js/motor/sessio.js', 'js/motor/nivells.js', 'js/motor/estat.js', 'js/equacions/generador.js', 'js/prioritat/generador.js', 'js/fraccions/generador.js'];
    const exp = {};
    for (const m of moduls) Object.assign(exp, await import('../' + m));
    const valor = s => (s.includes('/') ? s.split('/').map(Number).reduce((a, b) => a / b) : Number(s.replace(',', '.')));
    let n = 0;
    for (const f of ['README.md', 'docs/STATE.md', 'docs/SPEC.md', 'HANDOUT.md'])
        for (const [, nom, v] of llegeix(f).matchAll(/`([A-Z][A-Z0-9_]{3,})` *= *(\d+(?:[.,]\d+)?(?:\/\d+)?)/g)) {
            if (!(nom in exp)) continue;
            n++;
            ok(Math.abs(exp[nom] - valor(v)) < 1e-9, `${f}: ${nom} = ${v}, però el codi diu ${exp[nom]}`);
        }
    ok(n >= 5, `B3: s'han trobat poques constants citades als documents (${n})`);
}
informe('docs');
