// tests/respostes.test.js — el bloc «Les teves respostes» del final (js/motor/llibreta-respostes.js) i el registre de
// js/motor/estat.js d'on surt: cada pas hi és, en ordre, i la resta de punts dona el mateix que la franja.
import { nouEstat, selecciona, comprova, triaTerme, triaPerque, triaCorreccio, escriuCorreccio, capMes, punts, CONFIG_PER_DEFECTE } from '../js/motor/estat.js';
import { respostesFinal } from '../js/motor/llibreta-respostes.js';
import * as EQ from '../js/equacions/pagina.js';
import { ok, igual, informe } from './lib.js';

// 2·(x + 4) = 13 − 7x, errada a la línia 1
const EX = {
    alumne: 'la Marta',
    linies: [['2·(x + 4)', '=', '13', '− 7x'], ['2x', '+ 4', '=', '13', '− 7x'], ['2x', '+ 7x', '=', '13', '− 4'], ['9x', '=', '9'], ['x', '=', '1']],
    errades: {
        1: { tipus: 'DISTRIBUTIVA', terme: 1, expl: 'El 2 multiplica tots els termes.', bona: '2x + 8 = 13 − 7x', fitxesBona: ['2x', '+ 8', '=', '13', '− 7x'], perque: [['frase a', false], ['frase **b**', true], ['frase c', false]], opcions: [['x = 4', false], ['y = 2', false], ['2x + 8 = 13 − 7x', true]] },
    },
    correctes: {},
};
// dues errades: línies 1 i 3
const EX2 = {
    ...EX,
    linies: [...EX.linies.slice(0, 3), ['9x', '=', '10'], ['x', '=', '1']],
    errades: { 1: EX.errades[1], 3: { tipus: 'X', terme: 2, expl: 'e', bona: '9x = 9', perque: [['p', true], ['q', false], ['r', false]], opcions: [['9x = 9', true], ['s', false], ['t', false]] } },
};
const cfg = { ...CONFIG_PER_DEFECTE };
const linia = (S, ex, i, c = cfg) => (selecciona(S, ex, i), comprova(S, ex, c), S);
const pla = (S, ex) => respostesFinal(S, ex).pla;

// Tot bé: tres «Bé», cap línia de punts
let S = nouEstat();
linia(S, EX, 1);
triaTerme(S, EX, cfg, 1);
triaPerque(S, EX, cfg, 1);
triaCorreccio(S, EX, cfg, 2);
igual(S.registre.map(p => p.t), ['troba', 'terme', 'perque', 'corregeix'], 'registre: troba, terme, perque, corregeix');
ok(S.registre.every(p => p.e === 1), 'registre: tot és de la línia 1');
let r = respostesFinal(S, EX);
ok((r.html.match(/class="si"/g) || []).length === 4 && !/class="no"/.test(r.html), 'tot bé: quatre «Bé» i cap «No»');
ok(!/rs-punts/.test(r.html), 'tot bé: sense línia de punts (la franja ja diu +10)');
ok(/Has trobat el terme equivocat, <span class="fx">\+4<\/span>\./.test(r.html), 'el terme, sense l\'espai del signe');
ok(/<b>b<\/b>/.test(r.html), 'la frase certa de «Per què?», tal com és (amb la negreta)');
ok(!/respostes-l/.test(r.html), 'una errada: sense títol «Línia 1»');

// Una línia bona tocada, «Per què?» i «Corregeix-la» equivocats: 10 − 2 − 1 − 1 = 6
S = nouEstat();
linia(S, EX, 2);
linia(S, EX, 1);
triaTerme(S, EX, cfg, 1);
triaPerque(S, EX, cfg, 0);
triaCorreccio(S, EX, cfg, 0);
r = respostesFinal(S, EX);
igual(punts(S), 6, 'una línia bona i dues respostes equivocades: 6 punts');
ok(r.pla.includes('Punts: 10 − 2 − 1 − 1 = 6.'), 'la resta de punts, en ordre, dona el mateix que la franja');
ok(r.pla.includes('No: Has tocat la línia 2, que era correcta (2 punts menys).'), 'la línia bona tocada, amb els punts');
ok(r.pla.includes('Has triat: frase a') && r.pla.includes('La certa: frase b'), '«Per què?» equivocat: la triada i la certa');
ok(r.pla.includes('Corregeix-la: has triat $x = 4$') === false && r.pla.includes('Corregeix-la: has triat x igual a 4 (1 punt menys).'), '«Corregeix-la» equivocat: la triada, sense repetir la bona');
ok(!r.html.includes('2x + 8') && !r.pla.includes('2x més 8'), 'la línia bona no es repeteix al bloc (és a la llibreta)');

// Un terme bo triat abans de l'equivocat
S = nouEstat();
linia(S, EX, 1);
triaTerme(S, EX, cfg, 0);
triaTerme(S, EX, cfg, 1);
triaPerque(S, EX, cfg, 1);
triaCorreccio(S, EX, cfg, 2);
ok(pla(S, EX).includes('Has triat 2x, que era correcte (2 punts menys).') && pla(S, EX).includes('Punts: 10 − 2 = 8.'), 'un terme bo triat: 2 punts menys');

// No la troba: tres línies bones, li ensenyem l'errada i l'explicació es queda al bloc
S = nouEstat();
linia(S, EX, 2);
linia(S, EX, 3);
linia(S, EX, 4);
r = respostesFinal(S, EX);
ok(S.fi && punts(S) === 0, 'tres línies bones: s\'acaba amb 0 punts');
ok(r.pla.includes("No has trobat la línia 1: te l'hem ensenyada.") && r.pla.includes('El 2 multiplica tots els termes.'), "l'errada ensenyada, amb la seva explicació");
ok(r.pla.includes("Punts: 0, perquè t'hem hagut d'ensenyar la resposta."), '0 punts: per què');

// Escriure (escriu=1): un intent equivocat i un de bo
{
    const ce = { ...cfg, escriu: true };
    S = nouEstat();
    linia(S, EX, 1, ce);
    triaTerme(S, EX, ce, 1);
    triaPerque(S, EX, ce, 1);
    escriuCorreccio(S, EX, ce, '+5');
    escriuCorreccio(S, EX, ce, '+8');
    r = respostesFinal(S, EX);
    ok(S.fi && r.pla.includes('has escrit més 5, i no era així (1 punt menys)') && r.pla.includes('has escrit més 8.'), 'escriure: els dos intents');
    ok(r.pla.includes('Punts: 10 − 1 = 9.'), 'escriure: 9 punts');
}

// Dues errades: un apartat per errada; les respostes de la primera no es perden
S = nouEstat();
linia(S, EX2, 1);
triaTerme(S, EX2, cfg, 1);
triaPerque(S, EX2, cfg, 0);
triaCorreccio(S, EX2, cfg, 2);
linia(S, EX2, 3);
triaTerme(S, EX2, cfg, 2);
triaPerque(S, EX2, cfg, 0);
triaCorreccio(S, EX2, cfg, 0);
r = respostesFinal(S, EX2);
ok(S.fi && /Línia 1\..*Línia 3\./.test(r.pla), 'dues errades: «Línia 1» i «Línia 3», en ordre');
ok(r.pla.indexOf('frase a') < r.pla.indexOf('Línia 3.'), 'dues errades: el «Per què?» de la primera és al seu apartat');

// Cap errada, sense dir quantes n'hi ha: «No hi ha cap errada» primer malament i després bé
{
    const c0 = { ...cfg, anuncia: false };
    S = nouEstat();
    capMes(S, EX, c0);
    linia(S, EX, 1, c0);
    triaTerme(S, EX, c0, 1);
    triaPerque(S, EX, c0, 1);
    triaCorreccio(S, EX, c0, 2);
    capMes(S, EX, c0);
    r = respostesFinal(S, EX);
    ok(S.fi && r.pla.includes("Has dit que no hi havia cap errada, i n'hi havia (2 punts menys).") && r.pla.includes("Has vist que no n'hi havia cap més."), '«No hi ha cap errada»: malament i bé');
    ok(r.pla.indexOf('cap errada, i') < r.pla.indexOf('Has trobat la línia 1') && r.pla.indexOf('Has trobat') < r.pla.indexOf('cap més.'), "«No hi ha cap errada»: a l'apartat de la línia que buscava; el final, al final");
}

// Una sessió desada abans del registre: se'n reconstrueix un
S = nouEstat();
linia(S, EX, 2);
linia(S, EX, 1);
triaTerme(S, EX, cfg, 1);
triaPerque(S, EX, cfg, 0);
triaCorreccio(S, EX, cfg, 2);
const antic = { ...S, registre: undefined };
delete antic.registre;
r = respostesFinal(antic, EX);
ok(r.pla.includes('Has tocat la línia 2') && r.pla.includes('Has trobat la línia 1.') && r.pla.includes('Has triat: frase a') && r.pla.includes('Punts: 10 − 2 − 1 = 7.'), 'sessió antiga: el bloc es reconstrueix');

// Exemples reals: per a 300 exercicis jugats a l'atzar, la resta de punts del bloc dona sempre el mateix que la franja
{
    let n = 0;
    for (let b = 1; b <= 300; b++) {
        const nivell = 1 + (b % 5);
        const ex = EQ.exempleSessio(0, { base: b, nivell, noerrors: nivell === 3 || nivell === 5 });
        const c = { ...cfg, anuncia: !(nivell === 3 || nivell === 5) };
        const T = nouEstat();
        let rnd = b * 7 + 3;
        const atzar = m => ((rnd = (rnd * 1103515245 + 12345) % 2147483648), rnd % m);
        for (let g = 0; g < 40 && !T.fi; g++) {
            if (T.fase === 'busca') {
                if (!c.anuncia && atzar(4) === 0) capMes(T, ex, c);
                else linia(T, ex, 1 + atzar(ex.linies.length - 1), c);
            } else if (T.fase === 'terme') triaTerme(T, ex, c, atzar(ex.linies[T.actual].length));
            else if (T.fase === 'perque') triaPerque(T, ex, c, atzar(3));
            else if (T.fase === 'corregeix') triaCorreccio(T, ex, c, atzar(3));
        }
        if (!T.fi) continue;
        n++;
        const t = respostesFinal(T, ex).pla;
        const m = t.match(/Punts: (?:[^=.]*= )?(\d+)/);
        ok(m ? +m[1] === punts(T) : punts(T) === 10, `exercici ${b} (nivell ${nivell}): els punts del bloc (${m && m[1]}) són els de la franja (${punts(T)})`);
        ok(!/undefined|NaN/.test(t), `exercici ${b}: cap «undefined»`);
    }
    ok(n > 200, `prou exercicis acabats (${n})`);
}
informe('respostes');
