// Uso: node montar.js  → gera ../index.html e ../placas-e-regras.pdf (o PDF precisa do Playwright)
const fs = require('fs'), path = require('path'); const l = f => fs.readFileSync(path.join(__dirname, f));
const { PLACA } = require('./leitor.js');
const fontes = `@font-face{font-family:"Numeros";font-weight:100 900;src:url(data:font/woff2;base64,${l('numeros.woff2').toString('base64')}) format("woff2")}
@font-face{font-family:"Texto";font-weight:100 900;src:url(data:font/woff2;base64,${l('texto.woff2').toString('base64')}) format("woff2")}`;
const pag = l('jogo.html').toString().replace('/*FONTES*/', () => fontes + `\n@font-face{font-family:"Nome";font-weight:400 800;src:url(data:font/woff2;base64,${l('nome.woff2').toString('base64')}) format("woff2")}`).replace('<!--NOME-->', () => [...'BYTE-PRONTO'].map((c, i) => `<i${i > 4 ? ' class="on"' : ''} style="--i:${i}">${c}</i>`).join('')).replace('/*ICONES*/', () => ['placas', 'um', 'zero'].map(n => `${n}:'data:image/webp;base64,${l('icones/' + n + '.webp').toString('base64')}'`).join(',')).replace('/*ABA*/', () => l('icones/aba.svg').toString('base64')).replace('/*LEITOR*/', () => '\n' + l('leitor.js').toString());
fs.writeFileSync(path.join(__dirname, '../index.html'), pag);
const desenhoPlaca = new Function('PLACA', pag.match(/function desenhoPlaca[\s\S]*?\n}/)[0] + ';return desenhoPlaca')(PLACA);
const placa = b => `<section><svg viewBox="0 0 210 297" width="210mm" height="297mm">${desenhoPlaca(b).replace(' rx="4"', '')}</svg></section>`;
const chao = [[128, 64], [32, 16], [8, 4], [2, 1]].map(p => `<section class="chao">${p.map(v => `<div><b>${v}</b></div>`).join('')}</section>`).join('');
const tabela = `<section class="tab"><h1>Tabela das letras</h1><p>Cada letra maiúscula tem um número na tabela ASCII. Em binário, ela ocupa 1 byte.</p><div class="g">${Array.from({ length: 26 }, (_, i) => `<div><b>${String.fromCharCode(65 + i)}</b><span>${65 + i}</span><i>${(65 + i).toString(2).padStart(8, '0')}</i></div>`).join('')}</div></section>`;
const html = l('regras.html').toString().replace('/*FONTES*/', () => fontes).replace('/*LOGO*/', () => l('icones/logo.svg').toString('base64')).replace('<!--PLACAS-->', () => placa(0) + placa(1) + chao + tabela);
(async () => {
  const b = await require('playwright').chromium.launch(), p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(__dirname, '../placas-e-regras.pdf'), format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } }); await b.close();
})();
