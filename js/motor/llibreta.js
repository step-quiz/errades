/**
 * ============================================================================
 * PROJECTE: Localitza l'errada (step-quiz/errades)
 * FITXER: js/motor/llibreta.js
 * ROL: Pinta un exemple a la llibreta i n'atén el ratolí, el dit i el teclat.
 *      La lògica és a js/motor/estat.js; aquí només hi ha DOM.
 * ARQUITECTURA:
 * - creaLlibreta(contenidor, ex, cfg, { onAcaba }) → { estat, destrueix }.
 *   onAcaba(punts, estat) es crida un sol cop, quan l'exemple s'acaba.
 * - Dues capes de color (docs/SPEC.md §3): la llibreta (errada = vermell del
 *   professor, línia correcta = ✓ de llapis) i la resposta de l'alumne
 *   (encert lila / no encert gris, sempre amb text). La correcció del professor
 *   va amb una altra lletra (Permanent Marker).
 * - Totes les línies alineades pel «=»: cada línia és una graella
 *   «membre esquerre | = | membre dret», i alinea() dona a totes les línies
 *   l'ample del membre més llarg (--ma, --mb): el «=» no es mou ni quan una
 *   línia no hi cap.
 * - Teclat: ↑/↓ i 1–9 trien la línia, Enter = «Comprova», Esc = desfés.
 * - Encerclar amb el dit (cfg.encercla): sobre les línies, un traç marca una
 *   línia (i 1–2 termes); la geometria és a js/motor/llac.js. Un toc curt continua
 *   sent un toc. Mentre es busca, el dit no desplaça la pàgina sobre les línies; la
 *   columna de l'esquerra (trama de punts) sí que la desplaça.
 * - Res no es mou sol: els missatges de la fase de buscar
 *   van a la columna de l'esquerra (pantalles ≥ 1000 px) o a una barra fixa a baix
 *   (més estretes; al mòbil també «Comprova»), per sobre del contingut.
 *   Tornar a tocar la línia triada = «Comprova». Després de pintar, 300 ms
 *   sense tocs. El «hover», només amb el ratolí (html.tacte).
 * - Feedback: xip d'intents i consigna
 *   de la fase d'ara (sense canviar l'alçada), un sol bloc sota la línia amb les
 *   respostes ja contestades a la vista, rètols i la demostració del traç (un cop
 *   per navegador). Els textos nous, a TEXTOS_ETAPA2.
 * - Tres activitats (cfg.activitat): 'equacions' (cada línia «A = B»), 'fraccions' (com la prioritat) i 'prioritat'
 *   (l'enunciat sense «=» i cada línia «= expressió»): parts() separa els membres.
 * - Lector de pantalla: cada línia i cada terme porten un nom llegible
 *   (llegible(): «35 partit per x igual a 5») i els missatges s'anuncien des d'una sola regió aria-live
 *   (#anunci-llibreta), fora de la llibreta.
 * - En acabar, dues veus separades: a dalt la llibreta sencera (les línies d'en Wei, les correccions del professor
 *   i la solució correcta com a última línia, en vermell i sense número); a sota, el bloc «Les teves respostes»
 *   (js/motor/llibreta-respostes.js). Cap missatge solt, cap panell sota la línia, ni la consigna de buscar ni els
 *   xips (el seu lloc es queda buit, perquè res no es mogui), ni la trama de punts del traç.
 * - Les línies que arrosseguen una errada ja corregida: esvaïdes, amb una ratlla gris al marge del número i un rètol
 *   a la columna de l'esquerra. Un tram per errada, que s'acaba a l'errada següent.
 * - Fórmules: el format de text del generador ({a|b} = fracció; $…$ als textos;
 *   **…** = negreta a les frases de «Per què?»).
 *   Tot el que s'escriu passa per esc(): el contingut és nostre, però així no
 *   hi ha cap cami per injectar marques.
 * DEPENDÈNCIES: js/motor/estat.js.
 * ============================================================================
 */
import { nouEstat, selecciona, comprova, triaTerme, triaPerque, triaCorreccio, escriuAra, escriuCorreccio, capMes, errades, punts, seleccionable, arrossega, intentsQueden } from './estat.js';
import { esc, esTactil, puntPrincipalTactil } from './util.js';
import { fm, parts, partsTxt, TEXTOS, TEXTOS_ETAPA2, textSolucio, txt, maj, llegible, textPla } from './llibreta-text.js';
import { respostesFinal } from './llibreta-respostes.js';
import { creaLlac } from './llibreta-llac.js';
import { creaTeclat } from './llibreta-teclat.js';

// els textos i el format de les fórmules, per a qui ja els importava d'aquí (sessio.js, proves)
export { fm, parts, TEXTOS_ETAPA2, textSolucio, txt, llegible, textPla };

const DEMO_CLAU = 'errades-demo-encercla'; // localStorage: la demostració del traç ja s'ha vist en aquest navegador
let demoFeta = false; // i, en tot cas, només un cop per pàgina
// El «hover» només amb el ratolí: amb el dit o el llapis, el navegador deixa el gris i la vora negra
// enganxats al lloc tocat, i el botó nou que hi surt semblaria triat. html.tacte = l'últim punter no és un ratolí.
if (typeof document !== 'undefined' && typeof addEventListener === 'function') {
    const arrel = document.documentElement;
    addEventListener('pointerdown', e => arrel.classList.toggle('tacte', e.pointerType !== 'mouse'), true);
    addEventListener('pointermove', e => e.pointerType === 'mouse' && arrel.classList.remove('tacte'), true);
}
const mm = q => (typeof matchMedia === 'function' ? matchMedia(q) : { matches: false, addEventListener() {}, removeEventListener() {} });
/** Pantalles amples (Chromebook, tablet horitzontal): el missatge de la fase de buscar va a la columna de l'esquerra. */
const AMPLE = mm('(min-width: 1000px)');
/** Pantalles estretes (mòbil): «Comprova» va a la barra de baix, perquè no hi ha columna a l'esquerra. */
const ESTRET = mm('(max-width: 560px)');
/** Després de pintar, durant aquest temps un toc no compta: un doble toc no respon la pregunta que surt sota el dit. */
const BLOQUEIG_MS = 300;

export function creaLlibreta(contenidor, ex, cfg, { onAcaba, onCanvi, estat } = {}) {
    // estat: el d'una sessió desada: l'exemple continua on era
    const S = estat ? Object.assign(nouEstat(), estat) : nouEstat();
    // ui: el que comparteixen la llibreta, el traç i el teclat. tsel: el terme amb el focus del teclat a la fase del
    // terme; ignoraClic: després d'un traç, el clic que el navegador hi afegeix no compta
    const ui = { tsel: null, ignoraClic: false };
    let acabat = false,
        valorEscrit = '', // el que l'alumne porta escrit a «Corregeix-la» (es conserva en tornar a pintar)
        bloqueig = 0; // fins quan no compten els tocs
    const n = errades(ex).length;
    const T = TEXTOS[cfg.activitat] || TEXTOS.equacions;
    contenidor.classList.toggle('encercla', !!cfg.encercla);
    // Una sola regió aria-live per a tots els exercicis, fora de la llibreta (que es torna a pintar sencera)
    let anunci = document.getElementById('anunci-llibreta');
    if (!anunci) {
        anunci = document.createElement('div');
        anunci.id = 'anunci-llibreta';
        anunci.className = 'vh';
        anunci.setAttribute('aria-live', 'polite');
        contenidor.after(anunci);
    }
    let anunciat = '';
    /** Diu al lector de pantalla el missatge nou i la tasca de la fase d'ara (només si han canviat); en acabar, les respostes. */
    function anuncia(final) {
        const cf = consignaFase();
        const t = final ? final.pla : [S.msg ? textPla(S.msg.text) : '', cf || ''].filter(Boolean).join(' ');
        if (t && t !== anunciat) anunci.textContent = t;
        anunciat = t;
    }
    // les fraccions fan servir la disposició de la prioritat (línies «= expressió», centrades), i les línies són més altes
    contenidor.classList.toggle('prioritat', cfg.activitat === 'prioritat' || cfg.activitat === 'fraccions');
    contenidor.classList.toggle('fraccions', cfg.activitat === 'fraccions');

    /**
     * Totes les línies (i les correccions) amb el mateix ample de membre esquerre i de membre dret:
     * així el «=» queda a la mateixa vertical encara que un membre no hi càpiga (pantalles estretes).
     */
    function alinea() {
        const lin = contenidor.querySelector('.linies');
        if (!lin) return;
        lin.style.removeProperty('--ma');
        lin.style.removeProperty('--mb');
        let a = 0,
            b = 0;
        lin.querySelectorAll('.ex > .ma').forEach(e => (a = Math.max(a, e.getBoundingClientRect().width)));
        lin.querySelectorAll('.ex > .mb').forEach(e => (b = Math.max(b, e.getBoundingClientRect().width)));
        lin.style.setProperty('--ma', Math.ceil(a) + 'px');
        lin.style.setProperty('--mb', Math.ceil(b) + 'px');
    }

    /** La consigna en dues files: què ha fet l'alumne fictici i, a sota, què ha de fer l'alumne. */
    function consigna() {
        const qui = `${maj(ex.alumne)} ${T.fet}`;
        const v = cfg.encercla ? 'encercla' : 'toca';
        if (n === 0 || !cfg.anuncia) return [qui + '.', `Si hi ha alguna línia ${T.on}, ${v}-la; si no n'hi ha cap, indica-ho.`];
        if (n === 1) return [qui + ', però ha comès una errada.', `${maj(v)} la primera línia ${T.on}.`];
        return [qui + ', però ha comès dues errades.', `${maj(v)} les dues línies ${T.ons}.`];
    }

    function expr(i) {
        const L = ex.linies[i],
            [esq, igual, dre, des] = parts(L),
            e = ex.errades[i],
            trobada = S.trobades.includes(i);
        // A la fase del terme, els termes de la línia són botons al mateix lloc (sense ampliar-la)
        const tria = S.fase === 'terme' && S.actual === i;
        const cercle = trobada && e && (S.termes[i] || S.ajuda.includes(i));
        const terme = (t, j) =>
            tria
                ? `<button type="button" class="tb${ui.tsel === j ? ' sel' : ''}" data-tm="${j}" aria-label="Terme ${esc(llegible(t))}">${fm(t)}</button>`
                : `<span class="t${cercle && (e.termes || [e.terme]).includes(j) ? ' mal' : ''}" data-j="${j}">${fm(t)}</span>`;
        const a = esq.map((t, j) => terme(t, j)).join(''),
            b = dre.map((t, j) => terme(t, j + des)).join('');
        // Corregida: només es ratlla el membre que no coincideix amb el de la línia bona
        let ra = '',
            rb = '';
        if (trobada && S.corregides[i]) {
            const [ba, , bb] = partsTxt(e.bona);
            if (esq.join(' ') !== ba) ra = ' ratlla';
            if (dre.join(' ') !== bb) rb = ' ratlla';
        }
        return `<span class="ex"><span class="ma${ra}">${a}</span><span class="t">${igual ? '=' : ''}</span><span class="mb${rb}">${b}</span></span>`;
    }

    /** La línia bona, amb la lletra del professor i el «=» a la mateixa vertical que els altres. */
    function correccio(bona) {
        const [ba, igual, bb] = partsTxt(bona);
        return `<span class="corr ex" aria-label="Seria correcte d'aquesta manera: ${esc(llegible(bona))}"><span class="ma">${fm(ba)}</span><span class="t">${igual ? '=' : ''}</span><span class="mb">${fm(bb)}</span></span>`;
    }

    /**
     * Els trams de línies que arrosseguen una errada ja corregida, [des, fins]: de la línia de després de l'errada fins
     * a la de just abans de l'errada següent (o fins al final). Cap, mentre en quedi alguna per trobar.
     */
    function trams() {
        const ks = errades(ex);
        if (ks.some(k => !S.trobades.includes(k))) return [];
        return ks
            .map((k, q) => [k + 1, (q + 1 < ks.length ? ks[q + 1] : ex.linies.length) - 1, k])
            .filter(([des, fins, k]) => S.corregides[k] && des <= fins);
    }

    /** En una fase («Per què?», «Corregeix-la») només compten la línia equivocada i l'anterior. */
    const enJoc = i => S.actual !== null && (i === S.actual || i === S.actual - 1);

    /** La solució correcta com a última línia de la llibreta: sense número, amb el bolígraf del professor i el «=» alineat. */
    function solucioHTML() {
        const s = cfg.activitat === 'prioritat' || cfg.activitat === 'fraccions' ? '= ' + ex.solucio : ex.solucio;
        const [a, igual, b] = partsTxt(s);
        return `<div class="fila solucio-f"><div class="cv"></div><div class="ln fora solucio-l" aria-label="${esc(textPla(textSolucio(cfg.activitat, ex.solucio)))}"><span class="n"></span><span class="corr ex"><span class="ma">${fm(a)}</span><span class="t">${igual ? '=' : ''}</span><span class="mb">${fm(b)}</span></span><span class="tags"></span></div><span class="r-marge" aria-hidden="true">${esc(TEXTOS_ETAPA2.solucio(cfg.activitat))}</span></div>`;
    }

    function liniaHTML(i) {
        const trobada = S.trobades.includes(i),
            revisada = S.revisades.includes(i);
        // Les línies es numeren 0, 1, 2…: la 0 és l'enunciat. El número encerclat vol dir «encara pot ser aquí»
        // En acabar, ✓ a totes les línies bones d'abans de la primera errada
        // Un cop trobada la primera errada, les línies d'abans ja se sap que són bones: ✓ i sense cercle
        const primera = errades(ex)[0];
        const bonaFinal = i > 0 && !trobada && (S.fi ? primera === undefined || i < primera : primera !== undefined && i < primera && S.trobades.includes(primera));
        const candidata = i > Math.max(0, ...S.trobades) && !revisada && !S.fi;
        let cls = 'ln' + (i === 0 ? ' enunciat' : '') + (candidata ? '' : ' fora');
        if (trobada) cls += ' err';
        if (S.sel === i) cls += ' sel';
        if (trobada && S.corregides[i]) cls += ' tat';
        if (S.fase === 'terme' && i === S.actual - 1) cls += ' ref';
        let marques = '';
        if (trobada) marques += `<span class="mk e" title="Línia amb errada">✗</span>`;
        else if (revisada || bonaFinal) marques += '<span class="mk c" title="Línia correcta">✓</span>';
        const corr = trobada && S.corregides[i] ? correccio(ex.errades[i].bona) : '';
        // la línia de sobre, a la fase del terme: un rètol que no ocupa lloc
        const ref = cls.includes(' ref') ? `<span class="etiqueta" aria-hidden="true">${esc(TEXTOS_ETAPA2.compara)}</span>` : '';
        const dins = `<span class="n">${i}</span>${expr(i)}<span class="tags">${marques}</span>${corr}${ref}`;
        const ln = seleccionable(S, ex, i)
            ? `<button type="button" class="${cls}" data-l="${i}" aria-pressed="${S.sel === i}" aria-label="Línia ${i}: ${esc(llegible(ex.linies[i]))}">${dins}</button>`
            : `<div class="${cls}"${i === 0 ? ' title="A l\'enunciat no pot haver-hi cap errada"' : ''}>${dins}</div>`;
        // «Comprova» només surt quan hi ha una línia triada, just a la seva esquerra; al mòbil, a la barra
        const cv = S.sel === i && S.fase === 'busca' && !S.fi && !ESTRET.matches ? '<button type="button" class="b pri" data-a="comprova">Comprova</button>' : '';
        // A les pantalles amples, el missatge de la fase de buscar va en aquesta columna, per sobre de res: no mou cap línia
        const msg = filaMsg === i ? `<div class="msg-cv${cv ? ' amb-b' : ''}${i >= ex.linies.length - 2 ? ' baix' : ''}">${msgHTML()}</div>` : '';
        const atenua = S.fase !== 'busca' && S.fase !== 'fi' && !enJoc(i);
        return `<div class="fila${atenua ? ' atenua' : ''}${cv ? ' amb-cv' : ''}${trobada ? ' trobada' : ''}" data-i="${i}"><div class="cv">${cv}${msg}</div>${ln}</div>`;
    }

    // els missatges s'anuncien des d'una sola regió aria-live que no es torna a crear: vegeu anuncia()
    const msgHTML = () => `<div class="msg ${S.msg.tipus}">${txt(S.msg.text)}</div>`;

    /** Una pregunta ja contestada: la triada i la correcta, marcades amb text. */
    function respostaHTML(titol, opcions, triada, format, cls = '') {
        const T2 = TEXTOS_ETAPA2;
        // només la triada i la correcta: la tercera no hi afegeix res (pantalla més neta)
        return `<div class="resposta"><p class="resposta-t">${esc(titol)}</p><ul class="resp">${opcions
            .map(([t, bona], j) => {
                if (!bona && j !== triada) return '';
                const et = bona ? (j === triada ? T2.laTevaCorrecta : T2.laCorrecta) : T2.laTeva;
                return `<li class="${bona ? 'bona' : 'triada'}"><span class="tx${cls}">${format(t)}</span><span class="et">${esc(et)}</span></li>`;
            })
            .join('')}</ul></div>`;
    }

    /**
     * Tot el que va sota la línia i, en un sol bloc: les preguntes ja contestades, el missatge (el que acaba
     * de passar) i la pregunta d'ara. Sense res de tot això, només el missatge.
     */
    function blocHTML(i) {
        const e = ex.errades[i],
            r = S.respostes[i] || {},
            ara = S.actual === i && !S.fi && S.fase !== 'busca';
        let h = '';
        if (e && r.perque !== undefined) h += respostaHTML('Per què és una errada?', e.perque, r.perque, txt);
        if (e && r.corregeix !== undefined) h += respostaHTML(`Com hauria de quedar la línia ${i} per ser correcta?`, e.opcions, r.corregeix, fm, ' mat');
        h += msgHTML();
        if (ara) h += faseHTML();
        return `<div class="sota"><div class="bloc">${h}</div></div>`;
    }

    /** Què ha de fer ara l'alumne, a les fases; a la fase de buscar, la consigna del David. */
    function consignaFase() {
        if (S.fi || S.fase === 'busca') return null;
        const T2 = TEXTOS_ETAPA2;
        if (S.fase === 'terme') return T2.terme(S.actual);
        if (S.fase === 'perque') return T2.perque;
        return escriuAra(S, ex, cfg) ? T2.escriu : T2.corregeix(S.actual);
    }

    /**
     * La demostració del traç: el primer cop en aquest navegador, un cercle es dibuixa sol al voltant de
     * l'enunciat (la línia 0, que no pot tenir cap errada: no dona cap pista) i s'esborra.
     */
    function demo() {
        if (demoFeta || !cfg.encercla) return;
        try {
            if (localStorage.getItem(DEMO_CLAU)) return;
        } catch (e) {
            /* sense localStorage, es mostra cada cop que s'obre la pàgina */
        }
        const lin = contenidor.querySelector('.linies'),
            ts = [...contenidor.querySelectorAll('.fila[data-i="0"] .ex .t')].filter(t => t.textContent.trim());
        if (!lin || !ts.length || S.sel !== null || S.msg || S.fase !== 'busca') return;
        demoFeta = true;
        try {
            localStorage.setItem(DEMO_CLAU, '1');
        } catch (e) {
            /* res */
        }
        const r = lin.getBoundingClientRect(),
            q = ts.map(t => t.getBoundingClientRect()),
            x0 = Math.min(...q.map(b => b.left)) - r.left,
            x1 = Math.max(...q.map(b => b.right)) - r.left,
            y0 = Math.min(...q.map(b => b.top)) - r.top,
            y1 = Math.max(...q.map(b => b.bottom)) - r.top;
        const cx = (x0 + x1) / 2,
            cy = (y0 + y1) / 2,
            rx = (x1 - x0) / 2 + 22,
            ry = (y1 - y0) / 2 + 10;
        const el = document.createElement('div');
        el.className = 'demo';
        el.setAttribute('aria-hidden', 'true');
        const u = v => v.toFixed(1);
        const ellipse = `<ellipse pathLength="1" cx="${u(cx)}" cy="${u(cy)}" rx="${u(rx)}" ry="${u(ry)}" transform="rotate(-4 ${u(cx)} ${u(cy)})"/>`;
        el.innerHTML = `<svg>${ellipse}</svg><span class="etiqueta">${esc(TEXTOS_ETAPA2.demo)}</span>`;
        // la posició, per CSSOM i no amb un atribut style: la Content-Security-Policy no permet estils en línia
        const et = el.querySelector('.etiqueta');
        et.style.left = Math.max(0, cx - rx).toFixed(0) + 'px';
        et.style.top = (cy + ry + 6).toFixed(0) + 'px';
        lin.append(el);
        const treu = () => el.remove();
        setTimeout(treu, 4200);
        contenidor.addEventListener('pointerdown', treu, { once: true });
    }
    /** Un missatge de la fase de buscar (la línia bona, «revisa les de sobre», el traç…): no obre cap fase sota la línia. */
    const msgBusca = () => !!S.msg && !S.fi && S.fase === 'busca';
    let filaMsg = null; // la fila on va el missatge, a les pantalles amples (la calcula pinta())

    /** Pantalles estretes: el missatge i, al mòbil, «Comprova», en una barra fixa a baix, que no mou res. */
    function barraHTML() {
        const ambCv = S.sel !== null && S.fase === 'busca' && !S.fi && ESTRET.matches;
        const ambMsg = msgBusca() && !AMPLE.matches;
        if (!ambCv && !ambMsg) return '';
        const k = S.msgLinia ?? S.sel;
        return `<div class="barra-msg">${k !== null ? `<span class="n" aria-label="Línia ${k}">${k}</span>` : ''}<div class="barra-cos">${ambMsg ? msgHTML() : ''}</div>${
            ambCv ? '<button type="button" class="b pri" data-a="comprova">Comprova</button>' : ''
        }</div>`;
    }

    function faseHTML() {
        const e = ex.errades[S.actual];
        // errades compensades: la línia s'ha de comparar amb la de sobre tal com està escrita
        const k = arrossega(ex, S.actual),
            avis = k === null ? '' : `<p class="pista">Compara-la amb la línia ${S.actual - 1} tal com està escrita, encara que arrossegui l'errada de la línia ${k}.</p>`;
        // «Toca'l a la línia N» ja no hi és: ho diu la consigna de dalt
        if (S.fase === 'terme') return `<div class="fase"><h3>Quin terme està malament?</h3>${avis}</div>`;
        if (S.fase === 'perque')
            return `<div class="fase"><h3>Per què és una errada?</h3>${avis}<div class="opc">${e.perque
                .map(([t], j) => `<button type="button" class="b" data-pq="${j}">${txt(t)}</button>`)
                .join('')}</div></div>`;
        if (escriuAra(S, ex, cfg))
            return `<div class="fase escriu"><h3>Com hauria de ser el terme encerclat per ser correcte?</h3>${avis}
<form class="escriu-fila" data-escriu><label class="vh" for="escrit">El terme correcte</label>
<input id="escrit" class="escrit" type="text" autocomplete="off" spellcheck="false" inputmode="${esTactil() ? 'none' : 'text'}" placeholder="per exemple, ${T.exemple}">
<button type="submit" class="b pri">Comprova</button></form>
<div class="teclat${T.teclat.length === 12 ? ' t12' : ''}" aria-label="Teclat">${T.teclat
                .map(k => `<button type="button" class="b tk" data-k="${k}">${k}</button>`)
                .join('')}</div></div>`;
        if (S.fase === 'corregeix')
            return `<div class="fase"><h3>Com hauria de quedar la línia ${S.actual} per ser correcta?</h3>${avis}<div class="opc">${e.opcions
                .map(([t], j) => `<button type="button" class="b mat" data-co="${j}">${fm(t)}</button>`)
                .join('')}</div></div>`;
        return '';
    }

    /** Desplaça la finestra el mínim perquè es vegi el bloc [des, fins] (sense la franja `baix` de sota); si no hi cap, n'ensenya el començament. */
    function fesVisible(des, fins, baix = 0) {
        if (!des || !fins) return;
        // dalt: el que tapa la capçalera fixa; baix: el que tapa la barra fixa de baix
        const cap = document.querySelector('.barra'),
            dalt = cap ? Math.max(0, cap.getBoundingClientRect().bottom) : 0;
        const marge = 12,
            a = des.getBoundingClientRect().top - marge - dalt,
            b = fins.getBoundingClientRect().bottom + marge,
            alt = innerHeight - baix;
        let dy = 0;
        if (b - a > alt || a < 0) dy = a; // no hi cap (b − a = alçada del bloc + dalt), o és a sobre: el començament
        else if (b > alt) dy = b - alt;
        if (dy) scrollBy({ top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }

    function pinta() {
        const teniaFocus = contenidor.contains(document.activeElement) || document.activeElement === contenidor;
        const [f1, f2] = consigna();
        // en acabar, els xips ja no serveixen: s'amaguen, però ocupen el mateix lloc
        let h = `<div class="cap-ex"><div class="fila-ins"><p class="ins">${esc(f1)}</p><div class="chips${S.fi ? ' amagat' : ''}">`;
        // un sol xip per a les errades (pantalla més neta): «Trobades: 0 de 1», o «Trobades: 0»
        const q = intentsQueden(S, cfg);
        const boles = '●'.repeat(q) + '○'.repeat(cfg.maxIntents - q);
        h += `<span class="chip">${esc(TEXTOS_ETAPA2.trobades(S.trobades.length, cfg.anuncia ? n : null))}</span>`;
        h += `<span class="chip intents" aria-label="${esc(TEXTOS_ETAPA2.intentsAria(q, cfg.maxIntents))}">${esc(TEXTOS_ETAPA2.intents)}: <span class="punts-i">${boles}</span></span></div></div>`;
        // La consigna de la fase d'ara; la de buscar hi és sempre, amagada a les fases i en acabar (l'ordre ja s'ha
        // complert), perquè l'alçada no canviï
        const cf = consignaFase();
        h += `<div class="ins-pila"><p class="ins${cf || S.fi ? ' amagat' : ''}">${esc(f2)}</p>${cf ? `<p class="ins">${esc(cf)}</p>` : ''}</div></div>`;
        h += `<div class="linies${llac.actiu() ? ' llac' : ''}${cfg.encercla ? ' encercla' : ''}${S.fi ? ' fi' : ''}">`;
        const tr = trams();
        const mb = msgBusca();
        filaMsg = mb && AMPLE.matches ? (S.msgLinia ?? 1) : null;
        let msgPosat = false;
        for (let i = 0; i < ex.linies.length; i++) {
            const t = tr.find(([des]) => des === i);
            if (t) {
                const una = t[0] === t[1];
                h += `<div class="arrossega"><span class="r-marge" aria-hidden="true">${esc(una ? TEXTOS_ETAPA2.arrossegaUna : TEXTOS_ETAPA2.arrossega)}</span>`;
            }
            h += liniaHTML(i);
            // El missatge i la fase, just a sota de la línia de què parlen: així la línia anterior, la línia,
            // el missatge i les opcions queden junts i caben a la pantalla. Els de la fase de buscar no hi van.
            // En acabar, res: les respostes van al bloc de sota de la llibreta.
            if (S.msg && !mb && !S.fi && S.msgLinia === i) {
                h += blocHTML(i);
                msgPosat = true;
            }
            if (tr.some(([, fins]) => fins === i)) h += '</div>';
        }
        // la solució correcta, amb la lletra del professor, com a última línia de la llibreta, si la de l'alumne
        // fictici no ho és (amb errades compensades, ja ho diu ex.nota)
        if (S.fi && n > 0 && ex.solucio && !ex.nota) h += solucioHTML();
        if (cfg.encercla) h += `<svg class="traca" aria-hidden="true"><path d="${S.traca ? llac.cami(S.traca) : ''}"/></svg>`;
        h += '</div>';
        if (S.msg && !mb && !S.fi && !msgPosat) h += `<div class="sota sense-linia">${msgHTML()}</div>`;
        if (!S.fi && S.fase === 'busca' && (n === 0 || !cfg.anuncia))
            h += `<div class="acc"><button type="button" class="b" data-a="cap">${S.trobades.length ? 'No hi ha cap més errada' : 'No hi ha cap errada'}</button></div>`;
        if (S.fi && ex.nota) h += `<div class="msg info">${txt(ex.nota)}</div>`;
        const final = S.fi ? respostesFinal(S, ex) : null;
        if (final) h += final.html;
        h += barraHTML();
        contenidor.innerHTML = h;
        bloqueig = performance.now() + BLOQUEIG_MS;
        alinea();
        const escrit = contenidor.querySelector('#escrit');
        if (escrit) {
            escrit.value = valorEscrit;
            if (!puntPrincipalTactil()) escrit.focus({ preventScroll: true });
        } else if (teniaFocus && !S.fi) {
            const b = contenidor.querySelector('.fase .b');
            (b || contenidor).focus({ preventScroll: true });
        }
        // Amb una fase oberta, s'han de veure la línia anterior, la línia equivocada, el missatge i totes les opcions
        const fase = contenidor.querySelector('.fase');
        const barra = contenidor.querySelector('.barra-msg');
        if (fase) fesVisible(contenidor.querySelector(`.fila[data-i="${Math.max(0, S.actual - 1)}"]`), fase);
        else if (filaMsg !== null) fesVisible(contenidor.querySelector(`.fila[data-i="${filaMsg}"]`), contenidor.querySelector('.msg-cv'));
        else if (barra) {
            // la línia de què parla la barra no pot quedar amagada a sota
            const k = S.sel ?? S.msgLinia,
                f = k !== null && contenidor.querySelector(`.fila[data-i="${k}"]`);
            if (f) fesVisible(f, f, barra.getBoundingClientRect().height + 12);
        }
        if (S.fi && !acabat) {
            acabat = true;
            if (typeof onAcaba === 'function') onAcaba(punts(S), S);
        }
        anuncia(final);
        // la sessió es desa a cada canvi
        if (typeof onCanvi === 'function') onCanvi(S);
    }

    // Encerclar amb el dit: js/motor/llibreta-llac.js
    const llac = creaLlac({ contenidor, ex, cfg, S, ui, pinta });

    function clic(ev) {
        // ev.detail = 0: un clic del teclat (Enter, espai), que no es bloqueja
        if (ui.ignoraClic || (ev.detail > 0 && performance.now() < bloqueig)) return;
        const b = ev.target.closest('button');
        if (!b || !contenidor.contains(b)) return;
        const d = b.dataset;
        if (d.k !== undefined) {
            const inp = contenidor.querySelector('#escrit');
            if (!inp) return;
            inp.value = d.k === '⌫' ? inp.value.slice(0, -1) : inp.value + d.k;
            valorEscrit = inp.value;
            return;
        }
        if (d.tm !== undefined) {
            ui.tsel = null;
            // les zones tàctils (44 px) de dos termes estrets es poden encavalcar: mana el terme que hi ha sota el dit
            let tm = +d.tm;
            if (ev.detail > 0) {
                const sota = [...(b.closest('.fila') || b.parentElement).querySelectorAll('.tb')].find(t => {
                    const q = t.getBoundingClientRect();
                    return ev.clientX >= q.left && ev.clientX <= q.right && ev.clientY >= q.top && ev.clientY <= q.bottom;
                });
                if (sota) tm = +sota.dataset.tm;
            }
            triaTerme(S, ex, cfg, tm);
        } else if (d.l !== undefined) {
            // tornar a tocar la línia triada també és «Comprova»
            if (S.sel === +d.l && S.fase === 'busca') comprova(S, ex, cfg);
            else selecciona(S, ex, +d.l);
        }
        else if (d.pq !== undefined) triaPerque(S, ex, cfg, +d.pq);
        else if (d.co !== undefined) triaCorreccio(S, ex, cfg, +d.co);
        else if (d.a === 'comprova') comprova(S, ex, cfg);
        else if (d.a === 'cap') capMes(S, ex, cfg);
        else return;
        pinta();
    }

    // El teclat: js/motor/llibreta-teclat.js
    const { tecla, teclaDocument } = creaTeclat({ contenidor, ex, cfg, S, ui, pinta });
    function envia(ev) {
        if (!ev.target.matches('[data-escriu]')) return;
        ev.preventDefault();
        const inp = contenidor.querySelector('#escrit');
        valorEscrit = '';
        escriuCorreccio(S, ex, cfg, inp ? inp.value : '');
        pinta();
    }
    const escriuInput = ev => {
        if (ev.target.id === 'escrit') valorEscrit = ev.target.value;
    };
    contenidor.addEventListener('submit', envia);
    contenidor.addEventListener('input', escriuInput);
    contenidor.addEventListener('click', clic);
    contenidor.addEventListener('keydown', tecla);
    document.addEventListener('keydown', teclaDocument);
    contenidor.addEventListener('pointerdown', llac.inici);
    contenidor.addEventListener('pointermove', llac.mou);
    contenidor.addEventListener('pointerup', llac.fi);
    contenidor.addEventListener('pointercancel', llac.cancel);
    // la mida de la lletra canvia amb l'amplada (560px) i quan s'acaben de carregar les lletres
    addEventListener('resize', alinea);
    // en passar d'una mida de pantalla a una altra, el missatge i «Comprova» canvien de lloc
    AMPLE.addEventListener('change', pinta);
    ESTRET.addEventListener('change', pinta);
    // la demostració del traç, quan les lletres ja hi són (el cercle es calcula sobre la mida real dels termes)
    if (document.fonts && document.fonts.ready)
        document.fonts.ready.then(() => {
            alinea();
            demo();
        });
    else demo();
    pinta();
    return {
        estat: S,
        destrueix() {
            contenidor.removeEventListener('click', clic);
            contenidor.removeEventListener('submit', envia);
            contenidor.removeEventListener('input', escriuInput);
            contenidor.removeEventListener('keydown', tecla);
            document.removeEventListener('keydown', teclaDocument);
            contenidor.removeEventListener('pointerdown', llac.inici);
            contenidor.removeEventListener('pointermove', llac.mou);
            contenidor.removeEventListener('pointerup', llac.fi);
            contenidor.removeEventListener('pointercancel', llac.cancel);
            removeEventListener('resize', alinea);
            AMPLE.removeEventListener('change', pinta);
            ESTRET.removeEventListener('change', pinta);
        },
    };
}
