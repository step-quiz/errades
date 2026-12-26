// tests/navegador/regressions.mjs — una prova per a cada errada que havia arribat al web i que només es veu al navegador.
//
// La crida tests/navegador/prova.mjs, que li passa el navegador, l'adreça del servidor i ok(). Per executar només aquesta
// part:  CHROME=/usr/bin/google-chrome node tests/navegador/prova.mjs --regressions
export async function regressions({ navegador, BASE, ok, errada, valors }) {
    console.log('· regressions');
    const pagina = async (opcions = {}) => {
        const ctx = await navegador.newContext({ viewport: { width: 1366, height: 768 }, ...opcions });
        const pg = await ctx.newPage();
        const fallades = [];
        pg.on('pageerror', e => fallades.push(String(e)));
        // «Segur que vols tornar a començar?»
        pg.on('dialog', d => d.accept());
        return { pg, fallades, tanca: () => ctx.close() };
    };
    const obre = async (pg, adreca) => {
        await pg.goto(BASE + adreca);
        await pg.waitForSelector('#llibreta .ln');
    };
    // cada pantalla nova no fa cas dels tocs durant 300 ms
    const clica = async (pg, sel) => (await pg.waitForTimeout(320), pg.click(sel));
    const net = t => t.replace(/\s+/g, '');
    const enunciat = async pg => net(await pg.textContent('#llibreta .fila[data-i="0"] .ex'));
    const hiEs = (pg, sel) => pg.locator(sel).count();
    const desada = pg => pg.evaluate(() => JSON.parse(Object.entries(localStorage).find(([k]) => k.startsWith('errades-sessio:'))?.[1] || 'null'));
    const llegit = pg => pg.textContent('#progres .vh');
    /** Acaba l'exercici de qualsevol manera (triant la primera opció): el que importa és arribar a la franja del final. */
    async function acaba(pg) {
        for (let k = 0; k < 40 && !(await hiEs(pg, '.franja-final')); k++) {
            if (await hiEs(pg, '#llibreta .fase .b')) await clica(pg, '#llibreta .fase .b >> nth=0');
            else if (await hiEs(pg, '#llibreta .tb')) await clica(pg, `#llibreta .tb >> nth=${k % (await hiEs(pg, '#llibreta .tb'))}`);
            else {
                await clica(pg, '#llibreta [data-l] >> nth=0');
                if (await hiEs(pg, '#llibreta [data-a=comprova]')) await clica(pg, '#llibreta [data-a=comprova]');
            }
        }
    }

    // ---------- 🔄 canvia només l'exercici d'ara, i només mentre no s'hi ha fallat ----------
    {
        const { pg, fallades, tanca } = await pagina();
        await obre(pg, 'prioritat.html?totaloperations=3');
        const fets = [];
        const lloc = () => pg.evaluate(() => {
            const { left, top, width } = document.querySelector('#llibreta').getBoundingClientRect();
            return JSON.stringify([...['#progres', '#nivell'].map(s => document.querySelector(s).getBoundingClientRect()), left, top, width]);
        });
        const abans = await lloc();
        for (let i = 0; i < 3; i++) {
            if (i === 1) {
                const e = await enunciat(pg);
                await clica(pg, '#refresca');
                ok((await enunciat(pg)) !== e, '🔄 posa un altre exercici');
            }
            fets.push(await enunciat(pg));
            ok(await pg.isVisible('#refresca'), `🔄 es veu en començar l'exercici ${i + 1}`);
            await acaba(pg);
            ok(!(await pg.isVisible('#refresca')), "🔄 no hi és amb l'exercici acabat");
            await clica(pg, '#btn-next');
        }
        ok(!(await pg.isVisible('#refresca')), '🔄 no hi és a la pantalla final');
        await pg.click('#informe');
        const informe = () => pg.$$eval('.inf-i', xs => xs.map(x => [Number(x.querySelector('.inf-cap b').textContent.match(/\d+/)[0]), x.querySelector('.inf-enunciat').textContent.replace(/\s+/g, '')]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
        ok(JSON.stringify(await informe()) === JSON.stringify(fets), `l'informe ensenya els exercicis que l'alumne ha fet (${fets} / ${await informe()})`);
        const { codi } = await desada(pg);
        await clica(pg, '#repassa');
        await pg.waitForSelector('#llibreta .ln');
        ok(/^Exercici 1 de 4/.test(await llegit(pg)) && !(await pg.isVisible('#refresca')), '🔄 no hi és durant el repàs');
        // qui torna a carregar la pàgina durant el repàs troba el mateix final i el mateix codi
        await pg.reload();
        await pg.waitForSelector('#final:not([hidden])');
        ok((await desada(pg)).codi === codi, 'el codi del professor no canvia');
        await pg.click('#informe');
        ok(JSON.stringify(await informe()) === JSON.stringify(fets), "en recarregar, l'informe és el mateix");
        await clica(pg, '#torna');
        await pg.waitForSelector('#llibreta .ln');
        ok((await pg.isVisible('#refresca')) && (await lloc()) === abans, '«Tornar a jugar»: 🔄 torna a sortir i res no s\'ha mogut');
        ok(fallades.length === 0, '🔄: ' + fallades.join(' | '));
        await tanca();
    }
    {
        // un intent gastat: 🔄 ja no el pot esborrar
        const { pg, tanca } = await pagina();
        await obre(pg, 'prioritat.html?nivell=2');
        for (let k = 0; k < 8 && (await pg.textContent('.chip.intents')).includes('3'); k++) {
            if (await hiEs(pg, '#llibreta .tb')) await clica(pg, `#llibreta .tb >> nth=${k % (await hiEs(pg, '#llibreta .tb'))}`);
            else if (await hiEs(pg, '#llibreta .fase .b')) break;
            else {
                await clica(pg, '#llibreta [data-l] >> nth=0');
                await clica(pg, '#llibreta [data-a=comprova]');
            }
        }
        const gastat = !(await pg.textContent('.chip.intents')).includes('3');
        ok((await pg.isVisible('#refresca')) === !gastat, "🔄 s'amaga quan s'ha gastat un intent");
        await tanca();
    }
    {
        // «Iguals per a tothom»: sense 🔄, i «Tornar a jugar» dona els mateixos exercicis
        const { pg, tanca } = await pagina();
        await obre(pg, 'prioritat.html?totaloperations=1&llavor=11');
        const e = await enunciat(pg);
        ok((await hiEs(pg, '#refresca')) === 0, 'amb una llavor compartida no hi ha 🔄');
        await acaba(pg);
        await clica(pg, '#btn-next');
        await pg.click('#torna');
        await pg.waitForSelector('#llibreta .ln');
        ok((await enunciat(pg)) === e, 'amb una llavor compartida, «Tornar a jugar» repeteix els mateixos exercicis');
        await tanca();
    }

    // ---------- La sessió desada porta els exercicis sencers ----------
    {
        const { pg, fallades, tanca } = await pagina();
        await obre(pg, 'equacions.html?totaloperations=3');
        await acaba(pg);
        await clica(pg, '#btn-next');
        const e = await enunciat(pg);
        await clica(pg, '#llibreta [data-l="1"]');
        await clica(pg, '#llibreta [data-a=comprova]');
        const punts = (await desada(pg)).resultats;
        // com si s'hagués publicat una versió que, amb la mateixa llavor, fa uns altres exercicis
        const canvia = f => pg.evaluate(f => {
            const k = Object.keys(localStorage).find(k => k.startsWith('errades-sessio:')),
                d = JSON.parse(localStorage.getItem(k));
            d.llavor = 12345;
            if (f === 'antiga') delete d.exs;
            localStorage.setItem(k, JSON.stringify(d));
        }, f);
        await canvia('nova');
        await pg.reload();
        await pg.waitForSelector('#llibreta .ln');
        ok((await enunciat(pg)) === e && (await desada(pg)).S.registre.length > 0, 'un exercici a mitges continua igual encara que el generador hagi canviat');
        // una sessió desada sense els exercicis (d'una versió anterior): aquest torna a començar i els punts es queden
        await canvia('antiga');
        await pg.reload();
        await pg.waitForSelector('#llibreta .ln');
        const d = await desada(pg);
        ok(/^Exercici 2 de 3/.test(await llegit(pg)) && JSON.stringify(d.resultats) === JSON.stringify(punts) && d.S.registre.length === 0, "una sessió antiga: l'exercici torna a començar i els punts es conserven");
        // les sessions caducades s'esborren soles
        await pg.evaluate(() => {
            localStorage.setItem('errades-sessio:/vella', JSON.stringify({ v: 1, t: Date.now() - 13 * 3600 * 1000, resultats: [5] }));
            localStorage.setItem('errades-sessio:/trencada', '{');
            localStorage.setItem('una-altra-cosa', 'x');
        });
        await pg.reload();
        await pg.waitForSelector('#llibreta .ln');
        const claus = await pg.evaluate(() => Object.keys(localStorage));
        ok(!claus.some(k => /vella|trencada/.test(k)) && claus.includes('una-altra-cosa') && claus.some(k => /^errades-sessio:\/equacions/.test(k)), `les sessions caducades s'esborren (${claus})`);
        ok(fallades.length === 0, 'sessió desada: ' + fallades.join(' | '));
        await tanca();
    }

    // ---------- Projector: el traç surt sota el dit, i totes les línies es veuen ----------
    for (const mida of [{ width: 1920, height: 950 }, { width: 1280, height: 660 }]) {
        const on = `projector ${mida.width}×${mida.height}`;
        const { pg, fallades, tanca } = await pagina({ viewport: mida });
        for (const [act, nivell] of [['equacions', 2], ['prioritat', 2], ['fraccions', 1], ['fraccions', 2]])
            for (const llavor of [1, 2, 3, 4]) {
                await obre(pg, `${act}.html?projector=1&nivell=${nivell}&llavor=${llavor}`);
                await pg.evaluate(() => document.fonts.ready);
                const m = await pg.evaluate(() => ({ baix: document.querySelector('.linies').getBoundingClientRect().bottom, alt: innerHeight, z: Number(getComputedStyle(document.querySelector('.pagina')).zoom) }));
                ok(m.z >= 1 && (m.baix <= m.alt || m.z === 1), `${on}, ${act} ${nivell}, llavor ${llavor}: s'han de veure totes les línies (${JSON.stringify(m)})`);
            }
        await obre(pg, 'equacions.html?projector=1&encercla=1&nivell=1&llavor=5');
        await pg.waitForSelector('.demo ellipse');
        const caixa = s => pg.evaluate(s => {
            const r = document.querySelector(s).getBoundingClientRect();
            return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
        }, s);
        const [dem, en] = [await caixa('.demo ellipse'), await caixa('.fila[data-i="0"] .ex')];
        ok(dem.x0 < en.x1 && dem.x1 > en.x0 && (dem.y0 + dem.y1) / 2 > en.y0 && (dem.y0 + dem.y1) / 2 < en.y1, `${on}: la demostració encercla l'enunciat`);
        const r = await pg.locator('#llibreta .fila[data-i="1"] .ex').boundingBox();
        const pts = Array.from({ length: 25 }, (_, k) => {
            const a = (k / 24) * 2 * Math.PI - Math.PI / 2;
            return [r.x + r.width / 2 + (r.width / 2 + 16) * Math.cos(a), r.y + r.height / 2 + (r.height / 2 + 5) * Math.sin(a)];
        });
        await pg.waitForTimeout(320);
        await pg.mouse.move(...pts[0]);
        await pg.mouse.down();
        for (const p of pts.slice(1)) await pg.mouse.move(...p);
        const t = await caixa('svg.traca path');
        await pg.mouse.up();
        const xs = pts.map(p => p[0]),
            ys = pts.map(p => p[1]);
        ok([t.x0 - Math.min(...xs), t.x1 - Math.max(...xs), t.y0 - Math.min(...ys), t.y1 - Math.max(...ys)].every(d => Math.abs(d) < 8), `${on}: el traç es dibuixa sota el dit`);
        ok((await pg.locator('#llibreta .ln.sel .n').textContent()) === '1', `${on}: el traç tria la línia encerclada`);
        ok(fallades.length === 0, `${on}: ` + fallades.join(' | '));
        await tanca();
    }

    // ---------- El teclat ----------
    {
        const { pg, tanca } = await pagina();
        const { llavor, linia, terme } = errada;
        await obre(pg, `equacions.html?totaloperations=2&escriu=1&llavor=${llavor}`);
        await pg.focus('#llibreta');
        await pg.keyboard.press('Control+2');
        await pg.keyboard.press('Meta+1');
        await pg.keyboard.press('Alt+ArrowDown');
        ok((await hiEs(pg, '#llibreta .ln.sel')) === 0, 'les dreceres del navegador no trien cap línia');
        await clica(pg, `#llibreta [data-l="${linia}"]`);
        await clica(pg, '#llibreta [data-a=comprova]');
        await pg.waitForTimeout(320);
        await pg.focus(`#llibreta [data-tm="${terme}"]`);
        // Enter premut massa estona: la primera pulsació compta, i les repeticions no
        for (let k = 0; k < 6; k++) await pg.keyboard.down('Enter');
        await pg.keyboard.up('Enter');
        ok((await hiEs(pg, '#llibreta [data-pq]')) === 3, 'mantenir Enter premut no contesta la pregunta següent');
        // la casella buida no és una resposta
        await clica(pg, '#llibreta [data-pq="0"]');
        const abans = (await desada(pg)).S.fallades;
        await clica(pg, '[data-escriu] button[type=submit]');
        ok((await pg.textContent('#llibreta .msg')) === 'Escriu el terme abans de comprovar.' && (await desada(pg)).S.fallades === abans, '«Comprova» amb la casella buida no treu cap punt');
        await pg.fill('#escrit', valors.dolent);
        await clica(pg, '[data-escriu] button[type=submit]');
        ok((await desada(pg)).S.fallades === abans + 1, 'una resposta equivocada, sí');
        await tanca();
    }

    // ---------- L'índex, en tornar enrere des d'una activitat ----------
    {
        const { pg, tanca } = await pagina();
        await pg.goto(BASE + 'index.html');
        await pg.selectOption('#act-activitat', 'fraccions');
        await pg.selectOption('#act-nivell', '3');
        await pg.selectOption('#act-total', '4');
        await pg.selectOption('[name=reparteix]', '1');
        const enllac = await pg.inputValue('#act-enllac');
        await pg.click('#act-obre');
        await pg.waitForSelector('#llibreta .ln');
        await pg.goBack();
        await pg.waitForSelector('#act-params:not([hidden])', { timeout: 3000 }).catch(() => {});
        ok((await pg.isVisible('#act-params')) && (await pg.inputValue('#act-enllac')) === enllac && (await pg.inputValue('#act-nivell')) === '3', "índex: en tornar enrere hi ha la mateixa configuració i el mateix enllaç");
        await tanca();
    }

    // ---------- Un script de fora que no es carrega no és cap avaria ----------
    {
        const { pg, tanca } = await pagina();
        await pg.route('**/equacions.html*', async r => {
            const resp = await r.fetch();
            const html = (await resp.text()).replace('</body>', '<script defer src="https://static.cloudflareinsights.com/beacon.min.js"></script></body>');
            await r.fulfill({ response: resp, body: html });
        });
        await pg.route('https://static.cloudflareinsights.com/**', r => r.abort());
        await pg.goto(BASE + 'equacions.html?llavor=3');
        await pg.waitForSelector('#llibreta .ln', { timeout: 5000 }).catch(() => {});
        await pg.waitForTimeout(300);
        ok((await hiEs(pg, '#llibreta .ln')) > 0 && !(await hiEs(pg, '.avis-carrega')), "si es bloqueja l'script d'estadístiques de Cloudflare, no surt cap avís");
        await tanca();
    }

    // ---------- Si un fitxer no es pot carregar ----------
    for (const [que, patro] of [['un mòdul', '**/js/motor/estat.js'], ['el banc', '**/data/banc.json']]) {
        const { pg, tanca } = await pagina();
        await pg.route(patro, r => r.abort());
        await pg.goto(BASE + 'equacions.html?llavor=3');
        await pg.waitForSelector('.avis-carrega', { timeout: 5000 }).catch(() => {});
        ok((await pg.locator('.avis-carrega').innerText().catch(() => '')).includes("No s'ha pogut carregar l'activitat.") && !(await pg.isVisible('#llibreta')) && !(await pg.textContent('#progres')).includes('Carregant'), `si falla ${que}, surt un avís`);
        await pg.unroute(patro);
        await pg.click('.avis-carrega button').catch(() => {});
        await pg.waitForSelector('#llibreta .ln', { timeout: 5000 }).catch(() => {});
        ok((await hiEs(pg, '#llibreta .ln')) > 0 && !(await hiEs(pg, '.avis-carrega')), `si falla ${que}, «Torna-ho a provar» obre l'activitat`);
        await tanca();
    }
}
