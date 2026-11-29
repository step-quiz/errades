// tests/codi.test.js — el codi per al professor (auditoria 2, W1) i el repàs (W2).
// js/motor/codi-verificacio.js és una còpia idèntica de la d'operacions: ha de complir els mateixos vectors fixos
// (operacions/tests/codi-verificacio.test.js, també a step-quiz/cb).
import { ok, informe } from './lib.js';
import * as CV from '../js/motor/codi-verificacio.js';
import { xifraResultat, EXERCICIS_REPAS } from '../js/motor/sessio.js';
import { CODIS, exempleGenerat } from '../js/motor/activitat.js';
import * as PR from '../js/prioritat/generador.js';
import * as EQ from '../js/equacions/generador.js';

const VECTORS = [
    'Gabc-1206-0930-EN-1-3-10-075-111211143111214111311112141111',
    'Yqxz-0311-1805-EQ-2-5-10-100-11111111111111111111111111111111111111111111111111',
];
for (const codi of VECTORS) {
    const [cap, dm, hm, ex, d, s, qq, nnn, res] = codi.split('-');
    ok(CV.lletraNova(+nnn, +dm.slice(0, 2), +dm.slice(2), +hm.slice(0, 2), +hm.slice(2), cap.slice(1), CV.cosDelCodi(ex, d, s, qq, res)) === cap[0], `vector fix ${codi.slice(0, 20)}…`);
}
// un codi d'aquí: LE, nivell 3, 1 sessió, 6 exercicis, nota 7,5
const codi = CV.construeixCodiV2({ salt: 'abc', ara: new Date(2026, 10, 28, 9, 5), exCode: CODIS.equacions, dif: '3', sessions: '1', questions: '06', notaInt: 75, results: '123412'.padEnd(30, '0') });
ok(/^[A-Z]abc-2811-0905-LE-3-1-06-075-1234120{24}$/.test(codi), 'codi v2 amb LE: ' + codi);
ok(CODIS.equacions === 'LE' && CODIS.prioritat === 'LP', 'LE i LP (el David)');
ok(CODIS.fraccions === 'LF', 'LF (A11, el David 29/11/2026)');
ok([10, 9, 7, 6, 1, 0].map(xifraResultat).join('') === '122334', '10 → 1, 7–9 → 2, 1–6 → 3, 0 → 4');
ok(EXERCICIS_REPAS === 4, 'el repàs té 4 exercicis');

// W2: el repàs només fa servir els tipus que han costat (si encaixen amb el nivell)
for (const [G, nivell, tipus] of [[PR, 1, ['SUMA_ABANS_RESTA']], [EQ, 1, ['INVERS_X', 'CALCUL']]]) {
    let bons = 0;
    for (let i = 0; i < 12; i++) {
        const ex = exempleGenerat(G, nivell, false, 4242, i, tipus);
        if (Object.values(ex.errades).length && Object.values(ex.errades).some(e => tipus.includes(e.tipus))) bons++;
    }
    ok(bons >= 10, `repàs: ${bons} de 12 exemples amb un tipus que ha costat (${tipus.join(', ')})`);
}
const fora = exempleGenerat(PR, 1, false, 4242, 0, ['POTENCIA_DESPRES']);
ok(Object.keys(fora.errades).length > 0, 'repàs amb un tipus que no encaixa amb el nivell: la baralla normal');

informe('codi');
