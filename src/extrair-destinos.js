// UMA VEZ SO: extrai as 35 paginas de destino (public/<slug>.html) para dados em src/destinos/
// (<slug>.json, <slug>.cabeca.html, <slug>.html, <slug>.depois.html) e o rodape em src/partes/.
// Depois disso a fonte de verdade passa a ser src/, e as paginas saem do gerador (node src/build.js).
// Rodar de novo sobrescreve src/destinos.
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const PUB = path.join(RAIZ, 'public');
const SRC = path.join(RAIZ, 'src');
const NL = String.fromCharCode(10);

const ler = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, NL);
const escrever = (rel, txt) => {
  const p = path.join(SRC, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt.split(NL).join('\r\n'), 'utf8');
};
const un = (s, re, nome, f) => { const m = s.match(re); if (!m) throw new Error(f + ': nao achei ' + nome); return m[1]; };

// slugs: os cartoes da pagina /destinos
const lista = ler(path.join(PUB, 'destinos.html'));
const slugs = [...lista.matchAll(/class="dest-card" href="\/([^"]+)"/g)].map(m => m[1]);
if (slugs.length !== 35) throw new Error('esperava 35 destinos, achei ' + slugs.length);

// mapa artigo -> imagem local, para os cartoes do diario
const imagemDoArtigo = {};
for (const f of fs.readdirSync(path.join(SRC, 'artigos')).filter(x => x.endsWith('.json'))) {
  const d = JSON.parse(ler(path.join(SRC, 'artigos', f)));
  const arq = d.hero || d.imagem;
  if (arq && !/^https?:/.test(arq)) imagemDoArtigo['/' + d.slug] = arq;
}

const rodapes = {};
let cauda = '';
const sharp = require(path.join(RAIZ, 'node_modules', 'sharp'));
fs.mkdirSync(path.join(PUB, 'blog-mini'), { recursive: true });

(async () => {
  let n = 0;
  for (const slug of slugs) {
    const f = slug + '.html';
    const h = ler(path.join(PUB, f));

    const cabeca = h.slice(h.indexOf('<head>') + '<head>'.length + 1, h.indexOf('</head>'));
    const destino = un(h, /<body class="subpage" data-destino="([^"]*)">/, 'data-destino', f);
    const wa = un(h, /<ul class="nav-links">[\s\S]*?<li><a href="(https:\/\/wa\.me\/[^"]*)"/, 'wa do menu', f);
    const eyebrow = un(h, /<span class="eyebrow">([\s\S]*?)<\/span>/, 'eyebrow', f);
    const h1 = un(h, /<h1 class="hero-title">([\s\S]*?)<\/h1>/, 'h1', f);
    const subtitle = un(h, /<p class="hero-subtitle">([\s\S]*?)<\/p>/, 'subtitle', f);
    const hero = un(h, /\.destination-hero \{[^}]*url\('([^']+)'\)/, 'imagem do hero', f);

    // miolo: depois do link de voltar, ate o fim do container
    const iCont = h.indexOf('<section class="destination-content">');
    const iFimSecao = h.indexOf('</section>', iCont);
    let miolo = h.slice(iCont, iFimSecao);
    miolo = miolo.slice(miolo.indexOf('<div class="container">') + '<div class="container">'.length + 1);
    miolo = miolo.replace(/\n        <\/div>\n    $/, '');
    const reVoltar = /^            <a href="([^"]+)" class="back-link"><i class="fas fa-arrow-left"><\/i> Voltar aos Destinos<\/a>\n\s*\n?/;
    const mv = miolo.match(reVoltar);
    if (!mv) throw new Error(f + ': link de voltar inesperado');
    const voltar = mv[1];
    miolo = miolo.slice(mv[0].length);

    // CTA final vira um cartao com titulo (o botao fica exatamente como era)
    const reCta = /            <div class="text-center mt-5 scroll-reveal fade-up"(?: style="margin-top: 50px;")?>\n\s*(<a href="\/#contato" class="btn-primary btn-large">[^<]*<\/a>)\s*\n\s*<\/div>/;
    const cta = miolo.match(reCta);
    if (!cta) throw new Error(f + ': CTA nao achado');
    miolo = miolo.replace(reCta, () => `            <div class="destino-cta">
                <h2>Vamos desenhar a sua viagem?</h2>
                <p>Conte o básico e a gente volta com um roteiro só seu, sem compromisso.</p>
                ${cta[1]}
            </div>`);

    // depois do conteudo: diario e, em Paris, o depoimento
    let depois = h.slice(iFimSecao + '</section>'.length, h.indexOf('<footer class="footer">')).replace(/^\n+/, '').replace(/\s+$/, '') + '\n';
    // fotos nos cartoes do diario
    const partes = depois.split(/(<li><a href="\/blog-[^"]+">)/);
    for (let i = 1; i < partes.length; i += 2) {
      const href = partes[i].match(/href="([^"]+)"/)[1];
      const arq = imagemDoArtigo[href];
      if (!arq || !fs.existsSync(path.join(PUB, arq))) continue;
      const mini = path.join(PUB, 'blog-mini', arq);
      if (!fs.existsSync(mini)) await sharp(path.join(PUB, arq)).resize(720, 480, { fit: 'cover', position: 'attention' }).webp({ quality: 70 }).toFile(mini);
      partes[i] = partes[i] + '<img class="diario-img" src="blog-mini/' + arq + '" width="720" height="480" loading="lazy" decoding="async" alt="">';
    }
    depois = partes.join('');

    // rodape (igual em todas, menos o texto do WhatsApp): vira parte comum
    const iRod = h.indexOf('<footer class="footer">');
    const iFimRod = h.indexOf('</footer>', iRod) + '</footer>'.length;
    let rod = h.slice(iRod, iFimRod).split(wa).join('{{wa}}').replace(/\s+$/, '');
    (rodapes[rod] = rodapes[rod] || []).push(slug);
    // cauda (script e botao flutuante): igual para todas; Santiago, Paris e Japao tinham um script de animacao proprio, que o script.js ja cobre
    if (slug === 'patagonia') cauda = h.slice(iFimRod).split(wa).join('{{wa}}').replace(/script\.js\?v=[a-f0-9]+/, 'script.js?v={{v_script}}').replace(/\s+$/, '');

    escrever('destinos/' + slug + '.json', JSON.stringify({ slug, destino, voltar, wa, eyebrow, h1, subtitle, hero }, null, 2) + NL);
    escrever('destinos/' + slug + '.cabeca.html', cabeca);
    escrever('destinos/' + slug + '.html', miolo + NL);
    escrever('destinos/' + slug + '.depois.html', depois);
    n++;
  }
  const variantes = Object.entries(rodapes).sort((a, b) => b[1].length - a[1].length);
  console.log('extraidos ' + n + ' destinos; variantes de rodape: ' + variantes.length + ' (' + variantes.map(v => v[1].length).join(', ') + ')');
  if (variantes.length > 1) console.log('rodape diferente em: ' + variantes.slice(1).map(v => v[1].join(',')).join(' | '));
  if (variantes.length > 1) throw new Error('rodape ainda com variantes');
  escrever('partes/rodape-destino.html', variantes[0][0] + NL + NL + cauda.replace(/^\n+/, '') + NL);
})();
