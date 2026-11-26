// UMA VEZ SO: extrai os 46 artigos do diario (public/blog-*.html) para dados
// (src/artigos/*.json + *.html) e as partes comuns (src/partes, src/modelos).
// Depois disso a fonte de verdade passa a ser src/, e public/blog-*.html sai do
// gerador (node src/build.js). Rodar de novo sobrescreve src/.
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const PUB = path.join(RAIZ, 'public');
const SRC = path.join(RAIZ, 'src');
const BASE = 'https://terraventureviagens.com.br';
const REF = 'blog-seguro-viagem.html';

const ler = f => fs.readFileSync(path.join(PUB, f), 'utf8').replace(/\r\n/g, '\n');
const escrever = (rel, txt) => {
  const p = path.join(SRC, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt.replace(/\n/g, '\r\n'), 'utf8');
};
const decodificar = s => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");
const NL = String.fromCharCode(10);
const un = (s, re, nome, f) => { const m = s.match(re); if (!m) throw new Error((f || '') + ': nao achei ' + nome); return m[1]; };

// ------------------------------------------------------------------ partes comuns, a partir do artigo de referencia
const ref = ler(REF);
const dRef = extrair(ref, REF);

const iTitle = ref.indexOf('    <title>');
const inicio = ref.slice(0, iTitle);
const iIcon = ref.indexOf('    <link rel="icon"');
const iFimPixel = ref.indexOf('<!-- End Meta Pixel Code -->') + '<!-- End Meta Pixel Code -->'.length;
const assets = ref.slice(iIcon, iFimPixel);
const iHeader = ref.indexOf('        <header class="navbar"');
const iFimHeader = ref.indexOf('</header>') + '</header>'.length;
const cabecalho = ref.slice(iHeader, iFimHeader);
const iFooter = ref.indexOf('        <footer class="footer">');
const iFimBody = ref.indexOf('</body>');
let rodape = ref.slice(iFooter, iFimBody);

// o link de WhatsApp da pagina aparece 3 vezes (menu, rodape, botao flutuante)
const waRef = dRef.waNav;
const trocaWa = s => s.split(waRef).join('{{wa}}');
let cab = trocaWa(cabecalho);
rodape = trocaWa(rodape).replace(/script\.js\?v=[a-f0-9]+/, 'script.js?v={{v_script}}');
if (!cab.includes('{{wa}}') || !rodape.includes('{{wa}}')) throw new Error('wa nao achado nas partes');
const assetsT = assets.replace(/terra\.css\?v=[a-f0-9]+/, 'terra.css?v={{v_terra}}');

escrever('partes/cabeca-inicio.html', inicio);
escrever('partes/cabeca-assets.html', assetsT);
escrever('partes/cabecalho.html', cab);
escrever('partes/rodape.html', rodape);

// ------------------------------------------------------------------ modelo do artigo (miolo entre as partes)
const iCanon = ref.indexOf('    <link rel="canonical"');
const iPixelFim = iFimPixel;
const iBcSchema = ref.indexOf('    <script type="application/ld+json">', iPixelFim);
const iFimHead = ref.indexOf('</head>');
const iBody = ref.indexOf('<body class="subpage">');
const iHero = ref.indexOf('    <section class="article-hero"');
const metas = ref.slice(ref.indexOf('    <meta property="og:type"'), iIcon);
const schemaPost = ref.slice(ref.indexOf('    <script type="application/ld+json">'), ref.indexOf('    <meta property="og:type"'));
const bc = ref.slice(iBcSchema, iFimHead);
const heroAteCorpo = ref.slice(iHero, ref.indexOf('<div class="article-content">') + '<div class="article-content">'.length);
const posCorpo = ref.slice(ref.lastIndexOf('            </div>\n        </div>\n    </section>', iFooter), iFooter);

const sub = (s, pares) => { let r = s; for (const [de, para] of pares) { if (!r.includes(de)) throw new Error('modelo: nao achei ' + de.slice(0, 60)); r = r.split(de).join(para); } return r; };
const imgAbs = BASE + '/' + dRef.imagem;
const modelo = [
  '{{cabeca_inicio}}',
  '    <title>{{titulo}}</title>',
  '    <link rel="canonical" href="{{canon}}">',
  sub(schemaPost, [
    [JSON.stringify(decodificar(dRef.h1).replace(/ /g, ' ')), '{{h1_json}}'],
    ['      "description": ' + JSON.stringify(decodificar(dRef.descricao).replace(/ /g, ' ')) + ',' + NL, '{{ld_descricao}}'],
    [imgAbs, '{{img_abs}}'],
    [BASE + '/' + dRef.slug, '{{url_pag}}'],
    ['"datePublished": "' + dRef.publicado + '"', '"datePublished": "{{publicado}}"'],
    ['"dateModified": "' + dRef.modificado + '"', '"dateModified": "{{modificado}}"'],
  ]).replace(/\n$/, ''),
  '{{metas}}',
  '{{cabeca_assets}}',
  sub(bc, [
    [JSON.stringify(decodificar(dRef.h1).replace(/ /g, ' ')), '{{h1_json}}'],
    [BASE + '/' + dRef.slug, '{{url_pag}}'],
  ]).replace(/\n$/, ''),
  '</head>',
  '<body class="subpage">',
  '{{cabecalho}}',
  '',
  sub(heroAteCorpo, [
    ["url('" + dRef.hero + "')", "url('{{hero}}')"],
    ['<span class="blog-tag">' + dRef.categoria + '</span>', '<span class="blog-tag">{{categoria}}</span>'],
    ['<h1>' + dRef.h1 + '</h1>', '<h1>{{h1}}</h1>'],
    ['<time datetime="' + dRef.publicado + '">' + dRef.publicadoBr + '</time>', '<time datetime="{{publicado}}">{{publicado_br}}</time>'],
  ]),
  '{{corpo}}',
  posCorpo.replace(/\n+$/, ''),
  '',
  '{{rodape}}',
  '</body>',
  '</html>',
].join('\n');
// o modelo e remontado com as partes; as partes ja trazem o recuo certo
escrever('modelos/artigo.html', modelo + '\n');

// ------------------------------------------------------------------ dados de cada artigo
function extrair(h, f) {
  const slug = f.replace(/\.html$/, '');
  const titulo = un(h, /<title>([\s\S]*?)<\/title>/, 'title', f);
  const ogTitle = un(h, /<meta property="og:title" content="([^"]*)"/, 'og:title', f);
  const twTitle = un(h, /<meta name="twitter:title" content="([^"]*)"/, 'twitter:title', f);
  const descricao = un(h, /<meta name="description"[\s\S]{0,40}?content="([^"]*)"/, 'description', f);
  const imagem = un(h, /<meta property="og:image" content="[^"]*\/([^"\/]+)"/, 'og:image', f);
  const h1 = un(h, /<h1>([\s\S]*?)<\/h1>/, 'h1', f);
  const categoria = un(h, /<span class="blog-tag">([^<]*)<\/span>/, 'categoria', f);
  const publicado = un(h, /<time datetime="([^"]+)"/, 'data', f);
  const publicadoBr = un(h, /<time datetime="[^"]+">([^<]*)<\/time>/, 'data br', f);
  const modificado = un(h, /"dateModified": "([^"]+)"/, 'dateModified', f);
  const hero = un(h, /class="article-hero"[^>]*url\('([^']*)'\)/, 'hero', f);
  const temOgDesc = /og:description/.test(h);
  const ldTemDesc = /"description":/.test(h.slice(h.indexOf('<head>'), h.indexOf('</head>')));
  const waNav = un(h, /<ul class="nav-links">[\s\S]*?<li><a href="(https:\/\/wa\.me\/[^"]*)"/, 'wa nav', f);
  return { slug, titulo, ogTitle, twTitle, descricao, imagem, hero, temOgDesc, ldTemDesc, h1, categoria, publicado, publicadoBr, modificado, waNav };
}

const arts = fs.readdirSync(PUB).filter(f => /^blog-.*\.html$/.test(f));
let n = 0;
for (const f of arts) {
  const h = ler(f);
  const d = extrair(h, f);
  const corpo = un(h, /<div class="article-content">\n([\s\S]*?)\n            <\/div>\n        <\/div>\n    <\/section>/, 'corpo', f);
  const dados = {
    slug: d.slug, titulo: d.titulo, descricao: d.descricao, imagem: d.imagem, h1: d.h1, categoria: d.categoria,
    publicado: d.publicado, modificado: d.modificado,
  };
  if (d.hero !== d.imagem) dados.hero = d.hero;
  if (!d.temOgDesc) dados.semOgDescricao = true;
  if (!d.ldTemDesc) dados.semDescricaoNoLd = true;
  if (d.ogTitle !== d.titulo) dados.ogTitulo = d.ogTitle;
  if (d.twTitle !== d.ogTitle) dados.twTitulo = d.twTitle;
  escrever('artigos/' + d.slug + '.json', JSON.stringify(dados, null, 2) + '\n');
  escrever('artigos/' + d.slug + '.html', corpo + '\n');
  n++;
}
console.log('extraidos', n, 'artigos; partes e modelo gravados em src/');
