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
const versoes = { v_terra: hash('terra.css'), v_site: hash('site.css'), v_artigo: hash('artigo.css'), v_script: hash('script.js') };

function preencher(texto, vars) {
  // duas passadas: partes dentro do modelo, depois as variaveis (que tambem aparecem nas partes)
  let t = texto;
  for (let k = 0; k < 2; k++) {
    t = t.replace(/\{\{([a-z_0-9]+)\}\}/g, (m, nome) => {
      if (nome in partes) return partes[nome];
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
    wa: d.wa || 'https://wa.me/5551994596233?text=' + encodeURIComponent('Olá, Nicholas e Giovana! Li o artigo "' + h1txt + '" e gostaria de uma consultoria de viagem.'),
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

const n = gerarArtigos();
console.log('gerados ' + n + ' artigos em ' + SAIDA);
