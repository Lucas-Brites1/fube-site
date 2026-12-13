// Gera os ícones do site a partir dos ícones do jogo (fube/Assets/Fube/Scripts/Runtime/UI/BarIcon.cs) e grava o
// sprite em index.html, entre <!-- fube-icons: início --> e <!-- fube-icons: fim -->.
//
//   node ferramentas/icones.mjs
//
// O desenho é o mesmo do jogo: tudo feito de cubos e blocos numa grade de 30×30, uma cor em três tons (topo cheio,
// frente/lado esquerdo 68–70%, lado direito 42%, misturados com a cor de trás) e o contorno na cor de trás para
// separar as peças. No site a cor é a do texto (currentColor) e a cor de trás é --icf (padrão: o chão do site;
// num botão menta, a menta). Os ícones que o jogo já tem vêm portados função por função; os que o site precisa
// e o jogo não tem (busca, menu, notícias, jogadores, teclado, pista, copiar, fechar, idioma, info, mapas, dado)
// foram desenhados com as mesmas peças.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const n2 = (x) => String(+x.toFixed(2));
const v = (x, y) => ({ x, y });
const add = (a, b) => v(a.x + b.x, a.y + b.y);
const sub = (a, b) => v(a.x - b.x, a.y - b.y);
const mul = (a, s) => v(a.x * s, a.y * s);
const dir = (g) => v(Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180));
const P = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${n2(p.x)} ${n2(p.y)}`).join("");

// tom: número de 0 a 1 (o T do jogo) ou "h" (a cor de trás)
const tons = new Set();
const nomeTom = (t) => {
  if (t === "h") return "h";
  const pct = Math.round(t * 100);
  tons.add(pct);
  return String(pct);
};

class Icone {
  constructor() { this.el = []; }
  poly(t, ...pts) { this.el.push(`<path class="fi-f${nomeTom(t)}" d="${P(pts)}Z"/>`); }
  stroke(t, w, fecha, ...pts) { this.el.push(`<path class="fi-s${nomeTom(t)}" stroke-width="${n2(w)}" d="${P(pts)}${fecha ? "Z" : ""}"/>`); }
  disc(t, c, r) { this.el.push(`<circle class="fi-f${nomeTom(t)}" cx="${n2(c.x)}" cy="${n2(c.y)}" r="${n2(r)}"/>`); }
  // arco em graus no sentido da tela (y para baixo, ângulo crescendo no sentido horário), como o Painter2D
  arcD(c, r, de, ate) {
    if (ate - de >= 360) return null;
    const a = add(c, mul(dir(de), r)), b = add(c, mul(dir(ate), r));
    return `M${n2(a.x)} ${n2(a.y)}A${n2(r)} ${n2(r)} 0 ${ate - de > 180 ? 1 : 0} 1 ${n2(b.x)} ${n2(b.y)}`;
  }
  arcStroke(t, w, c, r, de, ate) {
    const d = this.arcD(c, r, de, ate);
    if (d === null) this.el.push(`<circle class="fi-s${nomeTom(t)}" stroke-width="${n2(w)}" cx="${n2(c.x)}" cy="${n2(c.y)}" r="${n2(r)}"/>`);
    else this.el.push(`<path class="fi-s${nomeTom(t)}" stroke-width="${n2(w)}" d="${d}"/>`);
  }
  // forma clara com contorno escuro (setas, ▶, !)
  outlined(contorno, ...pts) { this.stroke("h", contorno, true, ...pts); this.poly(1, ...pts); }

  // cubo isométrico: centro e raio (do centro a um vértice do contorno)
  cube(cx, cy, r, topoAberto = false, alfa = 1) {
    const c = v(cx, cy), w = r * 0.866;
    const top = add(c, v(0, -r)), ur = add(c, v(w, -r / 2)), lr = add(c, v(w, r / 2));
    const bot = add(c, v(0, r)), ll = add(c, v(-w, r / 2)), ul = add(c, v(-w, -r / 2));
    this.poly(topoAberto ? "h" : alfa, top, ur, c, ul);
    this.poly(0.68 * alfa, ul, c, bot, ll);
    this.poly(0.42 * alfa, c, ur, lr, bot);
    this.el.push(`<path class="fi-sh" stroke-width="1.1" d="${P([ul, c, ur])}M${n2(c.x)} ${n2(c.y)}L${n2(bot.x)} ${n2(bot.y)}"/>`);
    if (topoAberto) this.stroke(alfa, 1.6, true, top, ur, c, ul);
  }
  // caixa de frente com o topo inclinado: x, y = canto de cima da frente; d = fundo (sobe para a direita)
  block(x, y, w, h, d, alfa = 1) { this.blockBack(x, y, w, h, d, alfa); this.front(x, y, w, h, alfa); }
  blockBack(x, y, w, h, d, alfa = 1) {
    this.poly(alfa, v(x, y), v(x + d, y - d), v(x + w + d, y - d), v(x + w, y));
    this.poly(0.42 * alfa, v(x + w, y), v(x + w + d, y - d), v(x + w + d, y + h - d), v(x + w, y + h));
  }
  front(x, y, w, h, alfa = 1) { this.poly(0.7 * alfa, v(x, y), v(x + w, y), v(x + w, y + h), v(x, y + h)); }
  // contorno de um bloco inteiro na cor de trás (separa do que está atrás)
  blockOutline(x, y, w, h, d, larg = 2.4) {
    const s = [v(x, y), v(x + d, y - d), v(x + w + d, y - d), v(x + w + d, y + h - d), v(x + w, y + h), v(x, y + h)];
    this.stroke("h", larg, true, ...s);
    this.poly("h", ...s);
  }
  plus(cx, cy, half, th, d, contorno = false) {
    const x0 = cx - half, x1 = cx - th / 2, x2 = cx + th / 2, x3 = cx + half;
    const y0 = cy - half, y1 = cy - th / 2, y2 = cy + th / 2, y3 = cy + half;
    if (contorno) {
      const cruz = [v(x1, y0), v(x2, y0), v(x2, y1), v(x3, y1), v(x3, y2), v(x2, y2), v(x2, y3), v(x1, y3), v(x1, y2), v(x0, y2), v(x0, y1), v(x1, y1)];
      const des = cruz.map((p) => add(p, v(d, -d)));
      this.stroke("h", 2.6, true, ...cruz); this.stroke("h", 2.6, true, ...des);
      this.poly("h", ...cruz); this.poly("h", ...des);
    }
    this.blockBack(x1, y0, th, y3 - y0, d);
    this.blockBack(x0, y1, x3 - x0, th, d);
    this.front(x1, y0, th, y3 - y0);
    this.front(x0, y1, x3 - x0, th);
  }
  // traço com volume: a sombra sobe para a direita, como o lado dos blocos
  line3D(larg, fundo, ...pts) {
    this.stroke("h", larg + 2.2, false, ...pts.map((p) => add(p, v(fundo, -fundo))));
    for (let s = 1; s <= 3; s++) this.stroke(0.42, larg, false, ...pts.map((p) => add(p, mul(v(fundo, -fundo), s / 3))));
    this.stroke("h", larg + 2.2, false, ...pts);
    this.stroke(1, larg, false, ...pts);
  }
}

// ------------------------------------------------------------------ portados do jogo (mesmos números)
const DO_JOGO = {
  Note: (g) => g.cube(15, 15, 13),
  Download: (g) => {
    g.cube(15, 19.5, 10, true);
    g.outlined(2.4, v(13, 1), v(17, 1), v(17, 10), v(21, 10), v(15, 17), v(9, 10), v(13, 10));
  },
  Podium: (g) => {
    g.block(2, 17, 8, 11, 2.5, 0.75);
    g.block(19.5, 20, 7.5, 8, 2.5, 0.6);
    g.block(10, 12, 9.5, 16, 2.5);
    const c = v(15.5, 5.2);
    g.poly(1, ...Array.from({ length: 10 }, (_, i) => add(c, mul(dir(-90 + i * 36), i % 2 === 0 ? 4.8 : 2.0))));
  },
  Versus: (g) => {
    g.cube(8, 17.5, 7.5);
    g.cube(22, 12.5, 7.5, false, 0.85);
    g.outlined(1.8, v(16.5, 3), v(12.5, 15), v(15.5, 15), v(13.5, 27), v(18, 13), v(15, 13));
  },
  Pencil: (g) => {
    g.cube(12, 16, 11);
    const d = dir(135), n = v(-d.y, d.x), back = v(27, 3), hw = 3;
    const tipBase = add(back, mul(d, 15)), tip = add(back, mul(d, 20.5));
    g.outlined(3, sub(back, mul(n, hw)), sub(tipBase, mul(n, hw)), tip, add(tipBase, mul(n, hw)), add(back, mul(n, hw)));
    g.poly("h", sub(tipBase, mul(n, hw)), tip, add(tipBase, mul(n, hw)));
    g.poly(0.55, sub(tipBase, mul(n, hw - 1.1)), sub(tip, mul(d, 1.6)), add(tipBase, mul(n, hw - 1.1)));
    const q = sub(add(back, mul(d, 20.5)), mul(d, 2.2));
    g.poly(1, sub(q, mul(n, 0.9)), tip, add(q, mul(n, 0.9)));
    g.stroke("h", 1.2, false, sub(add(back, mul(d, 3.5)), mul(n, hw)), add(add(back, mul(d, 3.5)), mul(n, hw)));
  },
  Exit: (g) => {
    g.cube(20.5, 15, 9);
    g.outlined(2.4, v(2, 15), v(10, 8.5), v(10, 12.4), v(21.5, 12.4), v(21.5, 17.6), v(10, 17.6), v(10, 21.5));
  },
  ListAdd: (g) => {
    g.block(1.5, 6.5, 15, 4, 3);
    g.block(1.5, 14, 15, 4, 3, 0.82);
    g.block(1.5, 21.5, 8.5, 4, 3, 0.64);
    g.plus(21, 20.5, 6.6, 3.6, 2.2, true);
  },
  Check: (g) => g.line3D(4.2, 2.2, v(5.5, 16.5), v(12.5, 23.5), v(25, 9)),
  CaretDown: (g) => g.line3D(4, 2, v(6.5, 11), v(15, 19.5), v(23.5, 11)),
  CaretUp: (g) => g.line3D(4, 2, v(6.5, 20), v(15, 11.5), v(23.5, 20)),
  ChevronLeft: (g) => g.line3D(4, 2, v(19.5, 5), v(9.5, 15), v(19.5, 25)),
  ChevronRight: (g) => g.line3D(4, 2, v(10.5, 5), v(20.5, 15), v(10.5, 25)),
  Help: (g) => {
    g.cube(15, 15, 13);
    const c = v(15, 10.8), d = g.arcD(c, 4, -165, 35) + "L15 17.2";
    g.el.push(`<path class="fi-sh" stroke-width="5.6" d="${d}"/>`);
    g.el.push(`<path class="fi-s${nomeTom(1)}" stroke-width="3.1" d="${d}"/>`);
    g.disc("h", v(15, 22.2), 3.1);
    g.disc(1, v(15, 22.2), 1.9);
  },
  Timing: (g) => {
    g.cube(15, 15, 13);
    const c = v(15, 15.5);
    g.disc("h", c, 7.4);
    g.arcStroke(1, 1.7, c, 6.2, 0, 360);
    g.stroke(1, 1.9, false, c, v(15, 11.2));
    g.stroke(1, 1.9, false, c, v(18.3, 17.2));
  },
  Metronome: (g) => {
    g.poly(0.42, v(20.5, 27), v(23.5, 25), v(19.3, 3.2), v(16.8, 4.5));
    g.poly(1, v(12.2, 4.5), v(16.8, 4.5), v(19.3, 3.2), v(14.7, 3.2));
    g.poly(0.7, v(7.5, 27), v(20.5, 27), v(16.8, 4.5), v(12.2, 4.5));
    g.poly("h", v(10.4, 23.8), v(17.6, 23.8), v(15.6, 9.5), v(12.4, 9.5));
    g.stroke("h", 3.8, false, v(14, 22.4), v(21, 6.5));
    g.stroke(1, 2, false, v(14, 22.4), v(21, 6.5));
    g.disc("h", v(18.1, 13.1), 2.9);
    g.disc(1, v(18.1, 13.1), 1.8);
  },
  Hold: (g) => {
    g.block(9.6, 4.5, 10.8, 15, 2.4, 0.5);
    g.cube(15, 20.5, 8.2);
  },
  Speaker: (g) => {
    g.cube(9.5, 15, 8.5);
    const c = v(11.5, 15);
    g.arcStroke(1, 2.3, c, 8.8, -42, 42);
    g.arcStroke(0.65, 2.3, c, 13.4, -38, 38);
  },
};

// ------------------------------------------------------------------ novos, com as mesmas peças
const NOVOS = {
  // Mapas: três cubos empilhados (muitos mapas)
  mapas: (g) => {
    g.cube(9, 20.5, 7.6, false, 0.82);
    g.cube(21, 20.5, 7.6, false, 0.64);
    g.cube(15, 10, 7.6);
  },
  // Jogadores: duas figuras de cabeça-cubo e corpo de bloco, a de trás mais apagada
  jogadores: (g) => {
    g.cube(21, 8.2, 4.8, false, 0.62);
    g.block(16, 16.5, 9.5, 9, 2.4, 0.62);
    g.blockOutline(4.5, 19.5, 11, 8.5, 2.6, 2.2);
    g.cube(11, 10.5, 5.4);
    g.block(4.5, 19.5, 11, 8.5, 2.6);
  },
  // Notícias: a folha de bloco com foto, manchete e linhas
  noticias: (g) => {
    g.block(3, 8, 20, 19, 3.5);
    g.poly("h", v(6, 11), v(12.5, 11), v(12.5, 17.5), v(6, 17.5));
    g.stroke("h", 2, false, v(15.2, 12), v(20, 12));
    g.stroke("h", 1.5, false, v(15.2, 15.6), v(20, 15.6));
    g.stroke("h", 1.5, false, v(6, 21), v(20, 21));
    g.stroke("h", 1.5, false, v(6, 24.2), v(15.5, 24.2));
  },
  // Busca: a lupa com um cubo dentro e o cabo com volume
  busca: (g) => {
    g.line3D(4, 2, v(19, 19), v(26, 26));
    const c = v(12.5, 12.5);
    g.arcStroke("h", 6, c, 8.3, 0, 360);
    g.disc("h", c, 6.8);
    g.cube(12.5, 12.8, 5.2);
    g.arcStroke(1, 3, c, 8.3, 0, 360);
  },
  // Menu: três lajes
  menu: (g) => {
    g.block(3, 8, 21, 3.8, 3);
    g.block(3, 14.5, 21, 3.8, 3, 0.85);
    g.block(3, 21, 21, 3.8, 3, 0.7);
  },
  // Dado (a biblioteca do jogo): o cubo com as pintas
  dado: (g) => {
    g.cube(15, 15, 13);
    g.disc("h", v(15, 8.5), 2);
    g.disc("h", v(7.1, 14.35), 1.7);
    g.disc("h", v(11.6, 22.15), 1.7);
    for (const p of [v(17.8, 16.6), v(20.6, 18.25), v(23.4, 19.9)]) g.disc("h", p, 1.5);
  },
  // Info: o cubo com um i na frente (o par do ! do jogo)
  info: (g) => {
    g.cube(15, 15, 13);
    g.disc("h", v(15, 8.3), 3.2);
    g.disc(1, v(15, 8.3), 2);
    g.outlined(2.4, v(13.6, 12.6), v(16.4, 12.6), v(16.4, 22.6), v(13.6, 22.6));
  },
  // Pista: os quatro cubos de baixo e duas notas descendo (sem as linhas, que viram ruído pequeno)
  pista: (g) => {
    g.cube(11.5, 13.5, 3.7, false, 0.8);
    g.cube(25.5, 6.5, 3.7, false, 0.8);
    for (const x of [4.5, 11.5, 18.5, 25.5]) g.cube(x, 23.5, 3.7);
  },
  // Teclado: quatro teclas (D F J K) em cima da base, cada uma com o contorno que separa da vizinha
  teclado: (g) => {
    g.block(1, 22.5, 27.5, 4, 2.4, 0.55);
    for (let i = 0; i < 4; i++) { g.blockOutline(1.6 + 6.9 * i, 12, 4.7, 9, 2.2, 1.5); g.block(1.6 + 6.9 * i, 12, 4.7, 9, 2.2); }
  },
  // Copiar: duas folhas de bloco, a da frente com contorno
  copiar: (g) => {
    g.block(10, 5.5, 14, 15, 3, 0.6);
    g.blockOutline(4, 12, 14, 15, 3);
    g.block(4, 12, 14, 15, 3);
  },
  // Fechar: dois traços com volume se cruzando
  fechar: (g) => {
    g.line3D(4, 2, v(7.5, 7.5), v(22.5, 22.5));
    g.line3D(4, 2, v(22.5, 7.5), v(7.5, 22.5));
  },
  // Idioma: duas teclas, 文 na de trás e A na da frente
  idioma: (g) => {
    g.block(13, 5, 14, 12.5, 3, 0.6);
    g.stroke("h", 1.6, false, v(21.5, 7), v(21.5, 7.4));
    g.stroke("h", 1.5, false, v(17.8, 9.2), v(25.2, 9.2));
    g.stroke("h", 1.5, false, v(18.8, 10.6), v(24.6, 15.6));
    g.stroke("h", 1.5, false, v(24.6, 10.6), v(18.8, 15.6));
    g.blockOutline(2.5, 16.5, 12, 11.5, 3);
    g.block(2.5, 16.5, 12, 11.5, 3);
    g.stroke("h", 1.7, false, v(5.4, 25.6), v(8.5, 18.8), v(11.6, 25.6));
    g.stroke("h", 1.7, false, v(6.7, 23.1), v(10.3, 23.1));
  },
};

// id no site → desenho
const SITE = {
  cubo: DO_JOGO.Note, mapas: NOVOS.mapas, baixar: DO_JOGO.Download, ranking: DO_JOGO.Podium,
  jogadores: NOVOS.jogadores, noticias: NOVOS.noticias, comojogar: DO_JOGO.Help, busca: NOVOS.busca,
  menu: NOVOS.menu, x1: DO_JOGO.Versus, editor: DO_JOGO.Pencil, colecoes: DO_JOGO.ListAdd, dado: NOVOS.dado,
  seta: DO_JOGO.ChevronRight, sobe: DO_JOGO.CaretUp, desce: DO_JOGO.CaretDown, voltar: DO_JOGO.ChevronLeft,
  sair: DO_JOGO.Exit, info: NOVOS.info, check: DO_JOGO.Check, pista: NOVOS.pista, teclado: NOVOS.teclado,
  copiar: NOVOS.copiar, fechar: NOVOS.fechar, som: DO_JOGO.Speaker, idioma: NOVOS.idioma, relogio: DO_JOGO.Timing,
  metronomo: DO_JOGO.Metronome, segurada: DO_JOGO.Hold,
};

const simbolos = Object.entries(SITE).map(([id, f]) => {
  const g = new Icone();
  f(g);
  return `      <symbol id="i-${id}" viewBox="0 0 30 30">${g.el.join("")}</symbol>`;
});

// Os tons: currentColor misturado com a cor de trás (--icf), como o T(a) do jogo. Quem não tem color-mix fica com a cor cheia.
const mix = (pct) => (pct >= 100 ? "currentColor" : `color-mix(in srgb,currentColor ${pct}%,var(--icf,#0A0C11))`);
const regras = [
  ".fi-fh{fill:var(--icf,#0A0C11)}",
  ".fi-sh{fill:none;stroke:var(--icf,#0A0C11);stroke-linecap:round;stroke-linejoin:round}",
  ...[...tons].sort((a, b) => b - a).flatMap((p) => [
    `.fi-f${p}{fill:currentColor;fill:${mix(p)}}`,
    `.fi-s${p}{fill:none;stroke:currentColor;stroke:${mix(p)};stroke-linecap:round;stroke-linejoin:round}`,
  ]),
];

const bloco = `<!-- fube-icons: início (gerado por ferramentas/icones.mjs, não edite à mão) -->
      <style>${regras.join("")}</style>
${simbolos.join("\n")}
      <!-- fube-icons: fim -->`;

const arq = join(raiz, "index.html");
let html = readFileSync(arq, "utf8");
const marcas = /<!-- fube-icons: início[\s\S]*?<!-- fube-icons: fim -->/;
if (marcas.test(html)) html = html.replace(marcas, bloco);
else {
  const antigo = /<g fill="none" stroke="currentColor"[^>]*>[\s\S]*?<\/g>/;
  if (!antigo.test(html)) throw new Error("não achei o sprite em index.html");
  html = html.replace(antigo, bloco);
}
writeFileSync(arq, html);
console.log(`${simbolos.length} ícones, ${tons.size} tons → index.html (${bloco.length} bytes)`);
