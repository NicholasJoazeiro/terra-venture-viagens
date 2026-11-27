// Gerador do site. Le src/ e escreve os HTML em public/ (ou na pasta de --saida).
// Sem dependencias. Uso:
//   node src/build.js                      escreve em public/
//   node src/build.js --saida <pasta>      escreve em outra pasta (para comparar)
//
// Fonte de verdade: src/artigos/<slug>.json (campos) + <slug>.html (corpo),
// src/partes (cabecalho, rodape, head) e src/modelos (esqueleto da pagina).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = path.resolve(__dirname, '..');
const PUB = path.join(RAIZ, 'public');
const SRC = __dirname;
const BASE = 'https://terraventureviagens.com.br';

const i = process.argv.indexOf('--saida');
const SAIDA = i > -1 ? path.resolve(process.argv[i + 1]) : PUB;

const ler = rel => fs.readFileSync(path.join(SRC, rel), 'utf8').replace(/\r\n/g, '\n');
const decodificar = s => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");
const hash = f => crypto.createHash('sha1').update(fs.readFileSync(path.join(PUB, f))).digest('hex').slice(0, 8);

const partes = {
  cabeca_inicio: ler('partes/cabeca-inicio.html'),
  cabeca_assets: ler('partes/cabeca-assets.html'),
  cabecalho: ler('partes/cabecalho.html'),
  rodape: ler('partes/rodape.html'),
};
const modeloArtigo = ler('modelos/artigo.html');
const versoes = { v_site: hash('site.css'), v_artigo: hash('artigo.css'), v_destino: hash('destino.css'), v_script: hash('script.js') };

function preencher(texto, vars) { return preencherCom(texto, vars, partes); }
function preencherCom(texto, vars, listaDePartes) {
  // duas passadas: partes dentro do modelo, depois as variaveis (que tambem aparecem nas partes)
  let t = texto;
  for (let k = 0; k < 2; k++) {
    t = t.replace(/\{\{([a-z_0-9]+)\}\}/g, (m, nome) => {
      if (nome in listaDePartes) return listaDePartes[nome];
      if (nome in vars) return String(vars[nome]);
      throw new Error('variavel sem valor: ' + nome);
    });
  }
  return t;
}

const NL = String.fromCharCode(10);

function metasArtigo(d, v) {
  const m = (atrib, nome, valor) => '    <meta ' + atrib + '="' + nome + '" content="' + valor + '">';
  return [
    m('property', 'og:type', 'website'),
    m('property', 'og:url', v.canon),
    m('property', 'og:title', v.og_titulo),
    d.semOgDescricao ? null : m('property', 'og:description', v.descricao),
    m('property', 'og:image', v.img_abs),
    m('property', 'og:locale', 'pt_BR'),
    m('property', 'og:site_name', 'Terra Venture Viagens'),
    m('name', 'twitter:card', 'summary_large_image'),
    m('name', 'twitter:title', v.tw_titulo),
    d.semOgDescricao ? null : m('name', 'twitter:description', v.descricao),
    m('name', 'twitter:image', v.img_abs),
    m('name', 'description', v.descricao),
  ].filter(Boolean).join(NL);
}

function variaveisArtigo(d, corpo) {
  const h1txt = decodificar(d.h1).replace(/ /g, ' ');
  const [a, m, dia] = d.publicado.split('-');
  const v = Object.assign({}, versoes, {
    titulo: d.titulo, descricao: d.descricao, imagem: d.imagem, h1: d.h1, categoria: d.categoria,
    publicado: d.publicado, modificado: d.modificado, publicado_br: dia + '/' + m + '/' + a,
    canon: BASE + '/' + d.slug, url_pag: BASE + '/' + d.slug,
    img_abs: BASE + '/' + d.imagem,
    h1_json: JSON.stringify(h1txt), desc_json: JSON.stringify(decodificar(d.descricao).replace(/ /g, ' ')),
    og_titulo: d.ogTitulo || d.titulo, tw_titulo: d.twTitulo || d.ogTitulo || d.titulo,
    wa: d.wa || 'https://wa.me/5551994596233?text=' + encodeURIComponent('Olá, Nicholas! Li o artigo "' + h1txt + '" e gostaria de uma consultoria de viagem.'),
    corpo: corpo.replace(/\n$/, ''),
    hero: d.hero || d.imagem,
  });
  v.metas = metasArtigo(d, v);
  v.ld_descricao = d.semDescricaoNoLd ? '' : '      "description": ' + v.desc_json + ',' + NL;
  return v;
}

function gerarArtigos() {
  const dir = path.join(SRC, 'artigos');
  const slugs = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''));
  fs.mkdirSync(SAIDA, { recursive: true });
  for (const slug of slugs) {
    const d = JSON.parse(ler('artigos/' + slug + '.json'));
    const corpo = ler('artigos/' + slug + '.html');
    const html = preencher(modeloArtigo, variaveisArtigo(d, corpo));
    fs.writeFileSync(path.join(SAIDA, slug + '.html'), html.replace(/\n/g, '\r\n'), 'utf8');
  }
  return slugs.length;
}

// ------------------------------------------------------------------ destinos
// A cabeca de cada destino (title, canonical, metas, JSON-LD) vem pronta, como estava; so os assets mudam.
function cabecaDestino(raw) {
  let h = raw;
  const tira = (de, ate, nome) => {
    const i = h.indexOf(de); const j = h.indexOf(ate, i + de.length);
    if (i < 0 || j < 0) throw new Error('cabeca do destino: nao achei ' + nome);
    h = h.slice(0, i) + h.slice(j + ate.length).replace(/^\n/, '');
  };
  // bloco das fontes do Google: dois preconnect e o <link> (que em Japao vem em varias linhas)
  const iFonte = h.indexOf('    <link rel="preconnect" href="https://fonts.googleapis.com">');
  const kFonte = h.indexOf('display=swap', iFonte);
  if (iFonte >= 0 && kFonte >= 0) {
    const fimFonte = h.indexOf('>', kFonte) + 1;
    h = h.slice(0, iFonte) + h.slice(fimFonte).replace(/^\n/, '');
  }
  if (h.includes('    <style>')) tira('    <style>', '</style>', 'estilo do hero');
  const css = '    <link rel="stylesheet" href="terra.css?v=';
  let i = h.indexOf(css);
  let j = h.indexOf('>', i) + 1;
  // destinos novos nao trazem o link do terra.css: os CSS entram antes do Meta Pixel
  if (i < 0) { i = h.indexOf('    <!-- Meta Pixel Code -->'); j = i; if (i < 0) throw new Error('cabeca do destino: sem ponto para os CSS'); }
  h = h.slice(0, i) + [
    '    <link rel="preload" href="fonts/figtree-wght.woff2" as="font" type="font/woff2" crossorigin>',
    '    <link rel="preload" href="fonts/fraunces-logo.woff2" as="font" type="font/woff2" crossorigin>',
    '    <link rel="stylesheet" href="site.css?v=' + versoes.v_site + '">',
    '    <link rel="stylesheet" href="destino.css?v=' + versoes.v_destino + '">',
  ].join(NL) + (j === i ? NL : '') + h.slice(j);
  return '<!DOCTYPE html>' + NL + '<html lang="pt-BR">' + NL + '<head>' + NL + h.replace(/\s+$/, '') + NL + '</head>';
}

function gerarDestinos() {
  const dir = path.join(SRC, 'destinos');
  if (!fs.existsSync(dir)) return 0;
  const slugs = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''));
  const modelo = ler('modelos/destino.html');
  const partesDestino = Object.assign({}, partes, { rodape: ler('partes/rodape-destino.html') });
  fs.mkdirSync(SAIDA, { recursive: true });
  for (const slug of slugs) {
    const d = JSON.parse(ler('destinos/' + slug + '.json'));
    const vars = Object.assign({}, versoes, d, {
      cabeca: cabecaDestino(ler('destinos/' + slug + '.cabeca.html')),
      corpo: ler('destinos/' + slug + '.html').replace(/\n$/, ''),
      depois: ler('destinos/' + slug + '.depois.html').replace(/\n$/, ''),
    });
    const html = preencherCom(modelo, vars, partesDestino);
    fs.writeFileSync(path.join(SAIDA, slug + '.html'), html.replace(/\n/g, '\r\n'), 'utf8');
  }
  return slugs.length;
}

const n = gerarArtigos();
console.log('gerados ' + n + ' artigos em ' + SAIDA);
const nd = gerarDestinos();
console.log('gerados ' + nd + ' destinos em ' + SAIDA);
