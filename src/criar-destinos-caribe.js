// UMA VEZ SO: cria os arquivos-fonte dos destinos do Caribe em src/destinos/ (json, cabeca, corpo e "depois").
// Depois disso a fonte de verdade sao esses arquivos; as paginas saem do gerador (node src/build.js).
// Os textos falam de furacoes e do que cada lugar oferece. Datas e clima mudam: a pagina diz que a equipe confere na hora do roteiro.
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const SRC = path.join(RAIZ, 'src');
const BASE = 'https://terraventureviagens.com.br';
const NL = String.fromCharCode(10);
const escrever = (rel, txt) => {
  const p = path.join(SRC, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt.split(NL).join('\r\n'), 'utf8');
};
const lerJson = rel => JSON.parse(fs.readFileSync(path.join(SRC, rel), 'utf8').replace(/\r\n/g, NL));

const DESTINOS = [
  {
    slug: 'punta-cana', nome: 'Punta Cana', pais: 'República Dominicana', subtitle: 'Resort à beira-mar, areia clara e mar calmo. A melhor janela vai de dezembro a abril.',
    titulo: 'Punta Cana | Destinos Terra Venture',
    descricao: 'Punta Cana sem surpresa: furacões de junho a novembro, a melhor época de dezembro a abril e o que o destino oferece de verdade.',
    estilo: 'praia',
    intro: ['O Caribe que mais combina com resort',
      'Punta Cana fica na ponta leste da República Dominicana e foi pensada em torno do resort com tudo incluído: praia de areia clara, mar calmo na maior parte do ano e pouca necessidade de planejar o dia.',
      'Não é o destino para quem quer cidade, história e gastronomia de rua. É o destino para descansar de verdade, em família ou a dois, e sair do hotel só para um ou outro passeio.'],
    caps: [
      ['Temporada de furacões: de junho a novembro', 'A temporada de furacões do Atlântico vai de 1º de junho a 30 de novembro, com pico entre agosto e outubro. Punta Cana está na rota possível dessas tempestades. Isso não quer dizer que toda viagem nesses meses dê errado, e sim que o risco existe, que o tempo é mais instável e que vale contratar seguro com cobertura para cancelamento e interrupção.'],
      ['A melhor janela: de dezembro a abril', 'De dezembro a abril chove menos, o calor é mais ameno e o mar fica mais calmo. É também a época mais cheia e mais cara, principalmente no fim de ano e no Carnaval. Maio e novembro funcionam como meio-termo, com preço menor e um pouco mais de chuva.'],
      ['O que Punta Cana oferece de verdade', 'Resorts com tudo incluído em Bávaro, Cap Cana e Uvero Alto, praias longas de areia clara, piscinas, esportes aquáticos e campos de golfe. Entre os passeios, a Ilha Saona, o cenote Hoyo Azul e um dia na zona colonial de Santo Domingo, Patrimônio Mundial da UNESCO. Vida noturna e gastronomia fora do hotel existem, mas são o ponto menos forte.'],
      ['O que saber antes de embarcar', 'Em parte do ano, principalmente entre a primavera e o verão do Hemisfério Norte, o sargaço pode chegar às praias. Varia de ano para ano e de praia para praia, então a gente confere antes de fechar. O voo do Brasil costuma ter conexão, e o traslado do aeroporto até o resort é curto. Passaporte e documentos a gente confere para a sua viagem.'],
    ],
  },
  {
    slug: 'cancun', nome: 'Cancún e Riviera Maya', pais: 'México', subtitle: 'Praia, cenotes e ruínas maias no mesmo roteiro. Tempo mais seco de novembro a abril.',
    titulo: 'Cancún e Riviera Maya | Destinos Terra Venture',
    descricao: 'Cancún e Riviera Maya: praia, cenotes e ruínas maias, com a temporada de furacões de junho a novembro e a melhor época de novembro a abril.',
    estilo: 'praia',
    intro: ['Praia e história na mesma viagem',
      'O Caribe mexicano junta a zona hoteleira de Cancún, as praias mais tranquilas da Riviera Maya e sítios maias que dá para visitar em passeios de um dia.',
      'É um bom meio-termo para quem quer descansar, mas não quer passar a viagem inteira dentro do hotel.'],
    caps: [
      ['Furacões e sargaço', 'A temporada de furacões vai de junho a novembro, com mais risco entre agosto e outubro, e a península de Yucatán já foi atingida por tempestades fortes. Fora isso, de abril a agosto o sargaço costuma pesar em algumas praias do lado do Caribe. Por isso a gente olha praia por praia antes de indicar onde ficar.'],
      ['A melhor janela: de novembro a abril', 'De novembro a abril o tempo é mais seco e o calor, mais ameno. De maio a outubro é mais quente, úmido e chuvoso, com preço menor. O fim de ano e a Semana Santa são os períodos mais disputados.'],
      ['O que o Caribe mexicano oferece de verdade', 'Cancún tem zona hoteleira, vida noturna e passeios de barco até Isla Mujeres. A Riviera Maya, com Playa del Carmen, Puerto Morelos e Tulum, tem praias mais calmas, cenotes para nadar e ruínas como Tulum e Chichén Itzá, esta em um passeio de dia inteiro. Cozumel é conhecida pelo mergulho.'],
      ['O que saber antes de embarcar', 'Escolher onde ficar muda a viagem: Cancún é mais animada, Tulum é mais rústica e mais cara, Playa del Carmen fica no meio. Os passeios às ruínas são longos, e vale sair cedo. Passaporte e documentos a gente confere para a sua viagem.'],
    ],
  },
  {
    slug: 'aruba', nome: 'Aruba', pais: 'Aruba', subtitle: 'Sol quase o ano todo, vento constante e fora da rota principal dos furacões.',
    titulo: 'Aruba | Destinos Terra Venture',
    descricao: 'Aruba: clima seco quase o ano todo, fora da rota principal dos furacões, com praias de areia branca, vento para kitesurf e deserto no interior.',
    estilo: 'praia',
    intro: ['O Caribe de céu aberto',
      'Aruba fica ao sul da faixa onde os furacões costumam passar, tem clima seco e vento constante, e entrega o que muita gente procura no Caribe: praia boa e sol quase todos os dias.',
      'A ilha é pequena, fácil de percorrer e funciona bem para quem quer misturar descanso, esporte e boa mesa.'],
    caps: [
      ['Furacões: risco baixo, mas não zero', 'A ilha está fora da faixa principal dos furacões do Atlântico e raramente é atingida de forma direta. Entre junho e novembro, tempestades que passam por perto podem trazer chuva e mar agitado. Ainda assim, é uma das escolhas mais previsíveis do Caribe para viajar nesses meses.'],
      ['A melhor época: o ano todo, com ressalvas', 'O clima é seco e ensolarado o ano inteiro. Chove mais, em pancadas curtas, entre outubro e janeiro. De dezembro a abril é a alta temporada, com preço mais alto. Fora dela os preços caem e o tempo continua bom.'],
      ['O que Aruba oferece de verdade', 'Praias de areia branca e mar calmo, como Eagle Beach e Palm Beach, esportes ligados ao vento, como windsurf e kitesurf, snorkel em naufrágios, o Parque Nacional Arikok com paisagem de deserto e uma boa oferta de restaurantes em Oranjestad.'],
      ['O que saber antes de embarcar', 'O vento é constante: refresca o calor e também levanta areia e ondas em algumas praias. Quem busca verde e selva vai encontrar paisagem seca. O voo do Brasil geralmente tem conexão, e a gente confere documentos e seguro para a sua viagem.'],
    ],
  },
  {
    slug: 'curacao', nome: 'Curaçao', pais: 'Curaçao', subtitle: 'Cidade colorida, mergulho de primeira e fora da rota principal dos furacões.',
    titulo: 'Curaçao | Destinos Terra Venture',
    descricao: 'Curaçao: Willemstad colorida, praias escondidas e ótimo mergulho, fora da rota principal dos furacões.',
    estilo: 'praia',
    intro: ['Cor, história e mar transparente',
      'Curaçao mistura praias pequenas e escondidas, casario holandês pintado de cores vivas e um dos melhores mergulhos do Caribe.',
      'É um destino mais de explorar do que de ficar o dia todo no hotel: cada praia fica numa enseada diferente, e a capital merece uma tarde de caminhada.'],
    caps: [
      ['Furacões: fora do cinturão', 'Como Aruba, a ilha fica ao sul da faixa principal dos furacões. Raramente é atingida de forma direta, e a temporada de junho a novembro costuma trazer, no máximo, mais chuva e mar agitado.'],
      ['A melhor época: seco e quente o ano todo', 'O clima é seco e quente o ano inteiro, com um período um pouco mais chuvoso entre outubro e janeiro. A alta temporada vai de dezembro a abril.'],
      ['O que Curaçao oferece de verdade', 'Willemstad, com o centro histórico reconhecido pela UNESCO, praias pequenas como Playa Kenepa, mergulho e snorkel com tartarugas e um interior seco com cavernas e trilhas.'],
      ['O que saber antes de embarcar', 'As praias são menores, e muitas exigem carro alugado para chegar. A ilha é mais urbana e menos de resort fechado que Punta Cana. Para quem gosta de mergulhar, vale levar equipamento básico ou reservar o aluguel com antecedência.'],
    ],
  },
  {
    slug: 'jamaica', nome: 'Jamaica', pais: 'Jamaica', subtitle: 'Música, cachoeira e praia. A melhor janela fica entre dezembro e abril.',
    titulo: 'Jamaica | Destinos Terra Venture',
    descricao: 'Jamaica: praia, cachoeiras, montanhas e música. Temporada de furacões de junho a novembro e melhor época de dezembro a abril.',
    estilo: 'praia',
    intro: ['Mais do que praia',
      'A Jamaica tem praia, mas também cachoeira, montanha, café, música ao vivo e uma cultura forte, que aparece na comida e nas ruas.',
      'É o destino para quem quer sentir o lugar, e não só se hospedar nele.'],
    caps: [
      ['Furacões: de junho a novembro', 'A Jamaica está dentro da faixa dos furacões do Atlântico. A temporada vai de junho a novembro, com pico entre agosto e outubro, e nesses meses a chuva e o mar agitado são mais comuns.'],
      ['A melhor janela: de dezembro a abril', 'De meados de dezembro a abril é o período mais seco e agradável. Maio e junho têm calor e algumas chuvas. De agosto a outubro é a época de maior risco, e vale ter seguro e flexibilidade nas reservas.'],
      ['O que a Jamaica oferece de verdade', 'Negril, com a Seven Mile Beach e o pôr do sol, Montego Bay, perto do aeroporto e de muitos resorts, Ocho Rios, com cachoeiras como a Dunn\'s River Falls, e as Blue Mountains, região do café. Música e culinária local fazem parte do roteiro.'],
      ['O que saber antes de embarcar', 'Muitos hotéis têm tudo incluído, mas o melhor da ilha costuma estar fora deles. Com guia e transporte combinados antes, você sai do resort sem perder tempo. A gente monta o roteiro para equilibrar descanso e passeio.'],
    ],
  },
  {
    slug: 'bahamas', nome: 'Bahamas', pais: 'Bahamas', subtitle: 'Mais de setecentas ilhas de água turquesa. Março a maio, no melhor momento.',
    titulo: 'Bahamas | Destinos Terra Venture',
    descricao: 'Bahamas: ilhas de água turquesa, Nassau e Exumas. Temporada de furacões de junho a novembro e melhor época de março a maio.',
    estilo: 'praia',
    intro: ['Um arquipélago, vários roteiros',
      'As Bahamas são mais de setecentas ilhas, e cada grupo entrega uma viagem diferente. Nassau e Paradise Island têm resort e cassino, enquanto as Exumas oferecem mar cristalino e até porcos que nadam.',
      'A escolha da ilha define o tipo de viagem, o custo e o tempo de deslocamento.'],
    caps: [
      ['Furacões: de junho a novembro', 'A temporada vai de junho a novembro, com pico entre agosto e outubro, e o arquipélago já foi atingido por furacões fortes. Vale evitar o pico ou escolher reservas com cancelamento flexível e seguro.'],
      ['A melhor janela: de dezembro a maio', 'O clima é mais seco e agradável de dezembro a maio. De março a maio o tempo costuma ser bom e o preço, menor que no fim de ano. No verão faz mais calor, e chove em pancadas.'],
      ['O que as Bahamas oferecem de verdade', 'Nassau e Paradise Island, com resort, cassino e parque aquático, as Exumas, para barco, snorkel e os porcos nadadores, e Harbour Island, em Eleuthera, famosa pela areia rosada.'],
      ['O que saber antes de embarcar', 'Chegar às ilhas menores exige barco ou avião pequeno, e isso pesa no custo e no tempo. O destino é caro. Por isso a gente define cedo se o foco é Nassau, mais prático, ou as ilhas, mais bonitas e mais trabalhosas.'],
    ],
  },
];

const DIARIO = {
  'punta-cana': ['blog-punta-cana-quando-ir', 'blog-seguro-viagem', 'blog-melhor-epoca-viajar'],
  default: ['blog-seguro-viagem', 'blog-melhor-epoca-viajar'],
};

const waDe = nome => 'https://wa.me/5551994596233?text=' + encodeURIComponent('Olá, Nicholas! Vi a página sobre ' + nome + ' e gostaria de uma consultoria de viagem.');

function cabeca(d) {
  const url = BASE + '/' + d.slug;
  const img = BASE + '/caribe-' + d.slug + '.svg';
  return `    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script>if('IntersectionObserver'in window)document.documentElement.classList.add('js')</script>
    <title>${d.titulo}</title>
    <link rel="canonical" href="${url}">
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      "name": "${d.nome}",
      "description": "${d.descricao}",
      "image": "${BASE}/og-image.jpg",
      "url": "${url}",
      "inLanguage": "pt-BR",
      "provider": {
        "@type": "TravelAgency",
        "name": "Terra Venture Viagens",
        "url": "https://terraventureviagens.com.br/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://terraventureviagens.com.br/icon.webp"
        }
      }
    }
    </script>
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${d.titulo}">
    <meta property="og:description" content="${d.descricao}">
    <meta property="og:image" content="${BASE}/og-image.jpg">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:site_name" content="Terra Venture Viagens">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${d.titulo}">
    <meta name="twitter:description" content="${d.descricao}">
    <meta name="twitter:image" content="${BASE}/og-image.jpg">
    <link rel="icon" type="image/webp" href="icon.webp">
    <meta name="description" content="${d.descricao}">
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" media="print" onload="this.media='all';this.onload=null">
    <noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"></noscript>
    <!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1383241600338162');
fbq('track', 'PageView');
</script>
<noscript><img alt="" height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=1383241600338162&ev=PageView&noscript=1"
/></noscript>
<!-- End Meta Pixel Code -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://terraventureviagens.com.br/" },
        { "@type": "ListItem", "position": 2, "name": "Destinos", "item": "https://terraventureviagens.com.br/destinos" },
        { "@type": "ListItem", "position": 3, "name": "${d.nome}", "item": "${url}" }
      ]
    }
    </script>
`;
}

function corpo(d) {
  const [h2, lead, p] = d.intro;
  const caps = d.caps.map(([t, x]) => `            <div class="storytelling chapter">
                <h3>${t}</h3>
                <p>${x}</p>
            </div>
`).join(NL);
  return `<div class="storytelling">
                <h2 class="section-title">${h2}</h2>
                <p class="lead">${lead}</p>
                <p>${p}</p>
            </div>

${caps}
            <div class="destino-cta">
                <h2>Vamos desenhar a sua viagem?</h2>
                <p>Conte o básico e a gente volta com um roteiro só seu, sem compromisso.</p>
                <a href="/#contato" class="btn-primary btn-large">Desenhar meu Roteiro em ${d.nome}</a>
            </div>`;
}

function depois(d) {
  const slugs = DIARIO[d.slug] || DIARIO.default;
  const itens = slugs.map(s => {
    const a = lerJson('artigos/' + s + '.json');
    const arq = s === 'blog-punta-cana-quando-ir' ? 'aviao-janela-noite.webp' : (a.hero && !/^https?:/.test(a.hero) ? a.hero : a.imagem);
    return `                <li><a href="/${s}"><img class="diario-img" src="blog-mini/${arq}" width="720" height="480" loading="lazy" decoding="async" alt=""><span class="diario-tag">${a.categoria}</span><strong>${a.h1}</strong><span class="diario-desc">${a.descricao}</span></a></li>`;
  }).join(NL);
  return `    <section class="no-diario">
        <div class="container">
            <h2>No diário</h2>
            <p class="no-diario-intro">${slugs.length > 1 ? 'Textos do diário que ajudam a escolher a época.' : 'Um texto do diário que fala deste destino.'}</p>
            <ul class="diario-lista">
${itens}
            </ul>
        </div>
    </section>
`;
}

for (const d of DESTINOS) {
  escrever('destinos/' + d.slug + '.json', JSON.stringify({
    slug: d.slug, destino: d.nome, voltar: '/destinos', wa: waDe(d.nome), eyebrow: d.pais, h1: d.nome, subtitle: d.subtitle, hero: 'caribe-' + d.slug + '.svg',
  }, null, 2) + NL);
  escrever('destinos/' + d.slug + '.cabeca.html', cabeca(d));
  escrever('destinos/' + d.slug + '.html', corpo(d) + NL);
  escrever('destinos/' + d.slug + '.depois.html', depois(d));
}
// dados do cartao para as listas (home e /destinos), usados por outro script
fs.writeFileSync(path.join(__dirname, 'caribe-dados.json'), JSON.stringify(DESTINOS.map(d => ({ slug: d.slug, nome: d.nome, pais: d.pais, estilo: d.estilo })), null, 2));
console.log('destinos do Caribe criados:', DESTINOS.map(d => d.slug).join(', '));
