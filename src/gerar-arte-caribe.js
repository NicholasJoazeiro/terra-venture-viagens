// Gera a arte provisoria dos destinos do Caribe (public/caribe-<slug>.svg): sol, mar, ondas e coqueiro.
// Ilustracao, nao foto. Quando houver foto de verdade, e so trocar o arquivo no JSON do destino (campo hero) e no cartao.
const fs = require('fs');
const path = require('path');

const PALETAS = {
  'punta-cana': { ceu1: '#FFE9B8', ceu2: '#FFC98A', sol: '#FFF6DA', mar1: '#35C2C1', mar2: '#0E8C9B', areia: '#F6E3B4', folha: '#1F5A3E' },
  'cancun': { ceu1: '#FFD9C7', ceu2: '#FF9E8A', sol: '#FFF1E6', mar1: '#3BC6BE', mar2: '#127C8C', areia: '#F8E8C8', folha: '#245B3B' },
  'aruba': { ceu1: '#CFEAF7', ceu2: '#8CC8EC', sol: '#FFF3C4', mar1: '#2FAAD6', mar2: '#0F6E9E', areia: '#F7EBCB', folha: '#2C6A45' },
  'curacao': { ceu1: '#FADCE8', ceu2: '#F29BBB', sol: '#FFF0D6', mar1: '#2FB5C9', mar2: '#17728F', areia: '#F6E4C2', folha: '#2A6544' },
  'jamaica': { ceu1: '#F9EBB5', ceu2: '#EDBE4F', sol: '#FFF8DB', mar1: '#33B7A5', mar2: '#0F7A72', areia: '#F2E0AE', folha: '#1C5A34' },
  'bahamas': { ceu1: '#D9F1EE', ceu2: '#9FDDD6', sol: '#FFF1D8', mar1: '#47D1C9', mar2: '#16929C', areia: '#F8DDD2', folha: '#2A6A4C' },
};

function svg(p) {
  const fronda = (rot, escala) => `<path transform="translate(212 438) rotate(${rot}) scale(${escala})" d="M0 0 C 40 -34, 118 -34, 150 8 C 112 -2, 56 -6, 0 8 Z" fill="${p.folha}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" preserveAspectRatio="xMidYMid slice" role="img">
  <defs>
    <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ceu1}"/><stop offset="1" stop-color="${p.ceu2}"/></linearGradient>
    <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mar1}"/><stop offset="1" stop-color="${p.mar2}"/></linearGradient>
  </defs>
  <rect width="640" height="800" fill="url(#ceu)"/>
  <circle cx="438" cy="300" r="132" fill="${p.sol}" opacity=".55"/>
  <circle cx="438" cy="300" r="84" fill="${p.sol}"/>
  <rect y="470" width="640" height="330" fill="url(#mar)"/>
  <path d="M0 512 C 90 490, 170 534, 260 512 S 450 490, 640 516 V 800 H 0 Z" fill="#fff" opacity=".14"/>
  <path d="M0 568 C 110 540, 200 590, 320 566 S 530 544, 640 574 V 800 H 0 Z" fill="#fff" opacity=".14"/>
  <path d="M0 636 C 120 606, 230 660, 350 634 S 540 612, 640 640 V 800 H 0 Z" fill="${p.mar2}" opacity=".45"/>
  <path d="M0 700 C 140 668, 250 724, 400 696 S 560 680, 640 704 V 800 H 0 Z" fill="${p.areia}"/>
  <path d="M0 756 C 160 728, 300 770, 640 742 V 800 H 0 Z" fill="${p.areia}" opacity=".85"/>
  <path d="M150 740 C 168 640, 196 540, 214 440" fill="none" stroke="#6B4A2B" stroke-width="13" stroke-linecap="round"/>
  ${fronda(-12, 1)}${fronda(-40, .9)}${fronda(-72, .8)}
  <g transform="translate(212 438) scale(-1 1)">
    <path d="M0 0 C 40 -34, 118 -34, 150 8 C 112 -2, 56 -6, 0 8 Z" fill="${p.folha}"/>
    <path transform="rotate(-30)" d="M0 0 C 40 -34, 118 -34, 150 8 C 112 -2, 56 -6, 0 8 Z" fill="${p.folha}"/>
    <path transform="rotate(-62) scale(.85)" d="M0 0 C 40 -34, 118 -34, 150 8 C 112 -2, 56 -6, 0 8 Z" fill="${p.folha}"/>
  </g>
  <circle cx="206" cy="450" r="9" fill="#6B4A2B"/>
</svg>
`;
}

// versao larga (1600x700), para a capa dos artigos
function svgLarga(p) {
  const F = 'M0 0 C 40 -34, 118 -34, 150 8 C 112 -2, 56 -6, 0 8 Z';
  const fr = (rot, esc, espelho) => '<path transform="translate(330 330) ' + (espelho ? 'scale(-1 1) ' : '') + 'rotate(' + rot + ') scale(' + esc + ')" d="' + F + '" fill="' + p.folha + '"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice" role="img">
  <defs>
    <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ceu1}"/><stop offset="1" stop-color="${p.ceu2}"/></linearGradient>
    <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mar1}"/><stop offset="1" stop-color="${p.mar2}"/></linearGradient>
  </defs>
  <rect width="1600" height="700" fill="url(#ceu)"/>
  <circle cx="1180" cy="250" r="190" fill="${p.sol}" opacity=".5"/>
  <circle cx="1180" cy="250" r="118" fill="${p.sol}"/>
  <rect y="380" width="1600" height="320" fill="url(#mar)"/>
  <path d="M0 420 C 220 396, 420 446, 640 420 S 1100 396, 1600 424 V 700 H 0 Z" fill="#fff" opacity=".14"/>
  <path d="M0 480 C 260 452, 480 506, 760 480 S 1240 454, 1600 484 V 700 H 0 Z" fill="#fff" opacity=".14"/>
  <path d="M0 550 C 280 520, 540 576, 820 548 S 1300 520, 1600 552 V 700 H 0 Z" fill="${p.mar2}" opacity=".45"/>
  <path d="M0 616 C 320 584, 600 640, 940 612 S 1360 592, 1600 620 V 700 H 0 Z" fill="${p.areia}"/>
  <path d="M0 672 C 380 644, 760 690, 1600 660 V 700 H 0 Z" fill="${p.areia}" opacity=".85"/>
  <path d="M262 660 C 280 560, 308 450, 328 340" fill="none" stroke="#6B4A2B" stroke-width="14" stroke-linecap="round"/>
  ${fr(-12, 1.15, false)}${fr(-42, 1.05, false)}${fr(-74, .92, false)}${fr(-12, 1.15, true)}${fr(-42, 1.05, true)}${fr(-74, .92, true)}
  <circle cx="326" cy="342" r="10" fill="#6B4A2B"/>
</svg>
`;
}

const saida = path.join(__dirname, '..', 'public');
for (const [slug, p] of Object.entries(PALETAS)) fs.writeFileSync(path.join(saida, 'caribe-' + slug + '.svg'), svg(p));
fs.writeFileSync(path.join(saida, 'caribe-punta-cana-larga.svg'), svgLarga(PALETAS['punta-cana']));
console.log('arte gerada:', Object.keys(PALETAS).join(', '));
