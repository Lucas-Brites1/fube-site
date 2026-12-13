// Gera img/fundo-cubos.svg: cubos de vidro nas cores do jogo (Theme.CubePalette, sem a menta, que é da ação),
// soltos pelo fundo do site. Mais cubos nas bordas, poucos no meio (onde ficam os painéis), quase todos pequenos.
// Rodar: node ferramentas/fundo-cubos.mjs   (a semente fixa deixa o desenho sempre igual)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const L = 1600, A = 1000;
const SEMENTE = 4417;
// cores das pistas primeiro (coral, cobalto, rosa, lima), depois o resto da paleta do jogo
const CORES = ["#FF7A59", "#4A8DFF", "#FF5FA2", "#B8F04A", "#FF7A59", "#4A8DFF", "#FF5FA2", "#B8F04A", "#38D6F0", "#9B7BFF", "#FFB547"];

function prng(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = prng(SEMENTE);
const entre = (a, b) => a + (b - a) * r();
const f = (n) => Number(n.toFixed(1));

// um cubo isométrico de aresta s centrado em (0,0): tampa, lado esquerdo e lado direito
function cubo(s, cor, vidro) {
  const w = s * 0.866, h = s / 2;
  const tampa = [[0, -s], [w, -h], [0, 0], [-w, -h]];
  const esq = [[-w, -h], [0, 0], [0, s], [-w, h]];
  const dir = [[0, 0], [w, -h], [w, h], [0, s]];
  const p = (pts) => pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
  const traco = f(Math.max(0.9, Math.min(1.8, s / 14)));
  return `<g fill="${cor}" stroke="${cor}" stroke-width="${traco}" stroke-linejoin="round">` +
    `<polygon points="${p(tampa)}" fill-opacity="${f(0.34 * vidro)}" stroke-opacity=".9"/>` +
    `<polygon points="${p(esq)}" fill-opacity="${f(0.18 * vidro)}" stroke-opacity=".75"/>` +
    `<polygon points="${p(dir)}" fill-opacity="${f(0.08 * vidro)}" stroke-opacity=".6"/>` +
    `<path d="M${f(-w * 0.55)} ${f(-h * 1.45)} L0 ${f(-s * 0.78)}" stroke="#fff" stroke-opacity=".5" fill="none"/>` +
    `</g>`;
}

// faixas: borda esquerda, borda direita e o meio (pouco)
const FAIXAS = [
  { x0: 0, x1: 330, n: 15, grande: true },
  { x0: 1270, x1: 1600, n: 15, grande: true },
  { x0: 330, x1: 1270, n: 7, grande: false },
];
const postos = [];
for (const fx of FAIXAS) {
  let tent = 0, feitos = 0;
  while (feitos < fx.n && tent++ < 4000) {
    const sorte = r();
    const s = fx.grande && sorte > 0.9 ? entre(34, 54) : sorte > 0.6 ? entre(16, 26) : entre(7, 13);
    const x = entre(fx.x0 + 10, fx.x1 - 10), y = entre(20, A - 20);
    const raio = s * 1.1;
    if (postos.some((q) => Math.hypot(q.x - x, q.y - y) < q.raio + raio + 46)) continue;
    postos.push({ x, y, s, raio, cor: CORES[Math.floor(r() * CORES.length)], giro: entre(-14, 14) });
    feitos++;
  }
}

// os maiores ficam mais visíveis (perto); os pequenos, mais apagados (longe)
const corpo = postos
  .sort((a, b) => a.s - b.s)
  .map((q) => {
    const op = q.s > 30 ? 0.8 : q.s > 15 ? 0.62 : 0.45;
    return `<g transform="translate(${f(q.x)} ${f(q.y)}) rotate(${f(q.giro)})" opacity="${op}">${cubo(q.s, q.cor, 1)}</g>`;
  })
  .join("\n  ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" preserveAspectRatio="xMidYMid slice">
  <!-- Fundo do site do Fube: cubos de vidro nas cores do jogo. Gerado por ferramentas/fundo-cubos.mjs (semente ${SEMENTE}); não editar à mão. -->
  ${corpo}
</svg>
`;
const destino = fileURLToPath(new URL("../img/fundo-cubos.svg", import.meta.url));
writeFileSync(destino, svg);
console.log(`${postos.length} cubos → img/fundo-cubos.svg (${svg.length} bytes)`);
