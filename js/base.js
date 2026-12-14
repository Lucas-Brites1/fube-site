// Utilidades do site: HTML seguro, números e datas na língua escolhida, cores do Fube, FP, janelas de acerto, capas e avatares.
import { t, tp, k, texto, preencher, cultura, lingua } from "./i18n.js";

// ---------------------------------------------------------------- HTML seguro

export class Raw {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
export const raw = (s) => new Raw(String(s));

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

function val(v) {
  if (v == null || v === false) return "";
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(val).join("");
  return esc(String(v));
}

/** Template que escapa tudo que entra, menos o que já é html`` ou raw(). */
export function html(strings, ...vals) {
  let out = "";
  strings.forEach((s, i) => {
    out += s;
    if (i < vals.length) out += val(vals[i]);
  });
  return new Raw(out);
}

/**
 * Texto traduzido que leva HTML (<b>, <strong>, <code>…) e peças html`` nos {0}, {1}…: th("Aperte {0}", tecla("Enter")).
 * O texto vem dos dicionários do site (confiável); os valores são escapados como no html``.
 */
export function th(chave, ...args) {
  return new Raw(preencher(texto(chave), args, val));
}

// ---------------------------------------------------------------- números e datas (na língua escolhida, pelo Intl)

const formatos = new Map();
/** Um Intl.NumberFormat/DateTimeFormat/RelativeTimeFormat da língua atual (guardado por língua). */
function fmt(tipo, op) {
  const chave = cultura() + tipo;
  let f = formatos.get(chave);
  if (!f) {
    f = tipo.startsWith("d") ? new Intl.DateTimeFormat(cultura(), op) : tipo.startsWith("r") ? new Intl.RelativeTimeFormat(cultura(), op) : new Intl.NumberFormat(cultura(), op);
    formatos.set(chave, f);
  }
  return f;
}
export const n0 = (x) => fmt("n0", { maximumFractionDigits: 0 }).format(Math.round(x || 0));
export const n1 = (x) => fmt("n1", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x || 0);
export const n2 = (x) => fmt("n2", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x || 0);
/** Número com até 2 casas, sem zeros sobrando (1,5 · 3 · 98,5). */
export const nx = (x) => fmt("nx", { maximumFractionDigits: 2 }).format(x || 0);
/** Precisão de 0 a 1 → "98,50%" (o símbolo e o espaço seguem a língua). */
export const pct = (acc) => fmt("pc", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(acc || 0);
/** Porcentagem sem casas sobrando: 0,98 → "98%", 0,985 → "98,5%". */
export const pctx = (x) => fmt("px", { style: "percent", maximumFractionDigits: 2 }).format(x || 0);
export const estrelas = (st, casas = 1) => (casas === 2 ? n2(st) : n1(st)) + "★";
export const fp = (x) => n0(x) + " FP";

export function duracao(seg) {
  seg = Math.max(0, Math.round(seg || 0));
  const m = Math.floor(seg / 60), s = seg % 60;
  return m + ":" + String(s).padStart(2, "0");
}

export function horas(seg) {
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60);
  return h > 0 ? t("{0} h {1} min", h, m) : t("{0} min", m);
}

/** "12 dez 2026" (em pt-BR sem o "de" e o ponto do Intl, como o site sempre mostrou). */
export function data(ts) {
  return dataIntl(ts, true);
}
/** "12 dez" */
export function dataCurta(ts) {
  return dataIntl(ts, false);
}
function dataIntl(ts, ano) {
  const f = fmt(ano ? "da" : "dc", ano ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" });
  const d = new Date(ts);
  if (lingua() !== "pt-BR") return f.format(d);
  return f.formatToParts(d).filter((p) => p.type !== "literal").map((p) => (p.type === "month" ? p.value.replace(".", "") : p.value)).join(" ");
}
/** "há 3 dias" a partir de uma data de referência (agora, em geral). */
export function ha(ts, agora = Date.now()) {
  const s = Math.max(0, (agora - ts) / 1000);
  const curto = fmt("rs", { numeric: "always", style: "short" });
  const longo = fmt("rl", { numeric: "auto" });
  if (s < 60) return longo.format(0, "second");
  if (s < 3600) return curto.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return curto.format(-Math.floor(s / 3600), "hour");
  const d = Math.floor(s / 86400);
  if (d < 30) return d === 1 ? longo.format(-1, "day") : fmt("ra", { numeric: "always" }).format(-d, "day");
  return fmt("ra", { numeric: "always" }).format(-Math.floor(d / 30), "month");
}
/** Ordem alfabética na língua escolhida. */
export const comparar = (a, b) => String(a).localeCompare(String(b), cultura());

// ---------------------------------------------------------------- aleatório com semente

export function prng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) {
    h ^= c.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---------------------------------------------------------------- cores do Fube (Theme.cs)

export const COR = {
  ground: "#0A0C11", panel: "#11141B", panelHi: "#171B24", line: "#232835", lineStrong: "#333A4A",
  text: "#EEF1F6", text2: "#A0A8B8", text3: "#6D7586",
  mint: "#3BE59A", cobalt: "#4A8DFF", danger: "#FF5A64", warn: "#FFC94A",
};

/** Paleta dos cubos da pista (Theme.CubePalette). */
export const PALETA = ["#3BE59A", "#4A8DFF", "#FF5FA2", "#FFB547", "#9B7BFF", "#38D6F0", "#FF7A59", "#B8F04A", "#E6EAF2", "#FF4D5E"];

/** Os julgamentos, com os nomes e as cores do jogo (o nome sai na língua escolhida; .toUpperCase() dá o do HUD). */
export const JULG = [
  { get nome() { return t("julgamento::Perfeito"); }, cor: "#F3F0FF" },
  { get nome() { return t("julgamento::Ótimo"); }, cor: "#FFD84A" },
  { get nome() { return t("julgamento::Bom"); }, cor: "#6BE38A" },
  { get nome() { return t("julgamento::OK"); }, cor: "#4FB3FF" },
  { get nome() { return t("julgamento::Ruim"); }, cor: "#B98CFF" },
  { get nome() { return t("julgamento::Errou"); }, cor: "#FF5A64" },
];

const STOPS = ["#3BE59A", "#38D6F0", "#4A8DFF", "#9B7BFF", "#FF5FA2", "#FF7A59", "#FF4D5E"].map(rgb);

export function rgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export const hex = ([r, g, b]) => "#" + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, t) => hex(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * t));
export const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

/** Cor de uma dificuldade pelas estrelas: verde nas fáceis, azul, violeta, rosa e vermelho nas difíceis. */
export function corNivel(st) {
  const x = Math.max(0, Math.min(STOPS.length - 1.001, (st || 0) - 1));
  const i = Math.floor(x), t = x - i;
  return hex(STOPS[i].map((v, k) => v + (STOPS[i + 1][k] - v) * t));
}

export function nota(acc) {
  if (acc >= 0.99) return "S+";
  if (acc >= 0.95) return "S";
  if (acc >= 0.9) return "A";
  if (acc >= 0.8) return "B";
  if (acc >= 0.7) return "C";
  return "D";
}
export function corNota(g) {
  return { "S+": "#F3F0FF", S: "#FFD84A", A: "#3BE59A", B: "#4A8DFF", C: "#B98CFF", F: "#FF5A64" }[g] || "#FF8A5A";
}

// ---------------------------------------------------------------- FP e janelas (mesmas contas do jogo)

/** Números do FP (Core/FubePoints.cs no jogo). */
export const FP = { escala: 26.6, potEstrelas: 2.1, piso: 0.75, potPrecisao: 2.2, frenesi: 0.3 };

/**
 * Os mods (Core/Mods.cs no jogo e private.fube_mods_mult no servidor): código guardado no recorde → [nome, multiplicador].
 * Oculto e Pulso não combinam; o resto empilha (até ×1,79).
 */
export const MODS = {
  OC: [k("Oculto"), 1.06], NB: [k("Neblina"), 1.06], PU: [k("Pulso"), 1.08], MI: [k("Miragem"), 1.06],
  EB: [k("Embaralhar"), 1.08], DA: [k("Dado"), 1.05], DB: [k("Dobro"), 1.25], VD: [k("Vidro"), 1.04],
};
/** Os códigos de um recorde ("OC DB", "oc+db"…), sem repetidos e só os que existem. */
export const codigosMods = (txt) => [...new Set(String(txt || "").toUpperCase().split(/[\s,+]+/))].filter((c) => MODS[c]);
/** O multiplicador de FP e pontos: o produto dos mods ligados (1 sem mods). Aceita os códigos ou já o número. */
export const multMods = (mods) => (typeof mods === "number" ? mods : codigosMods(mods).reduce((m, c) => m * MODS[c][1], 1));
/** "Oculto + Dobro", na língua escolhida. */
export const nomesMods = (txt) => codigosMods(txt).map((c) => t(MODS[c][0])).join(" + ");

/**
 * FP de um recorde: 26,6 × estrelas^2,1 × ((precisão − 75%) ÷ 25%)^2,2 × (1 + 0,3 × frenesi) × mods, com frenesi = parte
 * do mapa jogada com o frenesi aceso (0 a 1, as partes agitadas pesam mais). 3,5★: 98% ≈ 400, 100% ≈ 480.
 */
export function fpDe(st, acc, frenesi = 0, mods = 1) {
  if (!(st > 0)) return 0;
  const a = Math.min(1, Math.max(0, (acc - FP.piso) / (1 - FP.piso)));
  const f = Math.min(1, Math.max(0, frenesi || 0));
  return FP.escala * Math.pow(st, FP.potEstrelas) * Math.pow(a, FP.potPrecisao) * (1 + FP.frenesi * f) * multMods(mods);
}

// ---------------------------------------------------------------- pontos e frenesi (Core/ScoreState.cs e Core/Frenzy.cs)

/** Pontos de cada julgamento antes dos multiplicadores: perfeito, ótimo, bom, ok, ruim, erro. */
export const PONTOS_JULG = [1000, 980, 660, 330, 160, 0];
/** Multiplicador do combo: +1× a cada 100 de combo, até ×11 no combo 1000. */
export const multCombo = (combo) => 1 + Math.min(Math.max(0, combo), 1000) / 100;
/**
 * Frenesi: enchendo (antes de soltar), quanto cada julgamento põe no cubo; aceso, quanto muda por nota. Encher do zero
 * pede 30 PERFEITOS; depois de apagar o cubo trinca e enche na metade da velocidade. Aceso, cada nota vale ×2.
 */
export const FRENESI = {
  enchendo: [0.034, 0.024, 0.01, 0, -0.12, -0.3],
  aceso: [0.006, 0.002, -0.04, -0.1, -0.25, -0.5],
  trincado: 0.5,
  encher: 30,
  bonus: 2,
  janelaMs: 2000,
  foraDaConta: 40,
};

/** O máximo de pontos num mapa com tantos julgamentos (notas + fins de seguradas): tudo PERFEITO e o frenesi assim que dá. */
export function pontosMax(total) {
  let s = 0;
  for (let k = 0; k < total; k++) s += Math.round(PONTOS_JULG[0] * multCombo(k) * (k >= FRENESI.encher ? FRENESI.bonus : 1));
  return s;
}

/** Pontos aproximados de uma jogada pela contagem dos julgamentos (erros espalhados) e pelo frenesi aceso (0 a 1). */
export function pontosDe(total, cont, frenesi = 0) {
  const base = cont.reduce((s, x, j) => s + x * PONTOS_JULG[j], 0) / Math.max(1, total);
  const pedacos = (cont[5] || 0) + 1;
  const seg = Math.round(total / pedacos);
  let soma = 0;
  for (let k = 0; k < seg; k++) soma += multCombo(k);
  const aceso = (Math.max(0, total - FRENESI.encher) / Math.max(1, total)) * Math.min(1, Math.max(0, frenesi));
  return Math.round(base * soma * pedacos * (1 + (FRENESI.bonus - 1) * aceso));
}

/** Soma dos FP: do melhor para o pior, cada um valendo 5% menos que o anterior. */
export function somaFp(lista) {
  return [...lista].sort((a, b) => b - a).reduce((s, x, i) => s + x * Math.pow(0.95, i), 0);
}

function janela(od, a0, a5, a10) {
  const ms = od > 5 ? a5 + ((a10 - a5) * (od - 5)) / 5 : od < 5 ? a5 + ((a5 - a0) * (od - 5)) / 5 : a5;
  return Math.floor(ms + 1e-9) + 0.5;
}
const SPREAD = [1, 0.8, 0.6, 0.45, 0.3, 0.2];

/** Janelas do Fube (HitWindows.For): as da OD, alargadas nos mapas fáceis (até 1,5★ o Perfeito vale ±50 ms). */
export function janelas(od, st) {
  od = Math.max(0, Math.min(10, od));
  const base = [
    janela(od, 22.4, 19.4, 13.9), janela(od, 64, 49, 34), janela(od, 97, 82, 67),
    janela(od, 127, 112, 97), janela(od, 151, 136, 121), janela(od, 188, 173, 158),
  ];
  const ease = st > 0 ? Math.max(0, Math.min(1, (4 - st) / 2.5)) : 0;
  if (ease <= 0) return { ms: base, ease: 0 };
  const grow = Math.max(0, 50.5 - base[0]) * ease;
  return { ms: base.map((b, j) => b + Math.round(grow * SPREAD[j])), ease };
}

// ---------------------------------------------------------------- status dos mapas

export const STATUS = {
  ranked: { get nome() { return t("Ranqueado"); }, get plural() { return t("Ranqueados"); }, cor: "#4A8DFF" },
  pending: { get nome() { return t("Pendente"); }, get plural() { return t("Pendentes"); }, cor: "#FFC94A" },
  wip: { get nome() { return t("Em produção"); }, get plural() { return t("plural::Em produção"); }, cor: "#A0A8B8" },
};
/** Os outros status do catálogo do mirror, com os nomes e as cores da tela Baixar mapas do jogo. */
export const STATUS_MIRROR = {
  loved: { get nome() { return t("Amado"); }, get plural() { return t("Amados"); }, cor: "#FF5FA2" },
  qualified: { get nome() { return t("Qualificado"); }, get plural() { return t("Qualificados"); }, cor: "#38D6F0" },
  approved: { get nome() { return t("Aprovado"); }, cor: "#3BE59A" },
  graveyard: { get nome() { return t("Abandonado"); }, cor: "#A0A8B8" },
};

// ---------------------------------------------------------------- capa gerada (sem arte de terceiros)

export function iso(x, y, s, cor, vidro, out) {
  const h = s * 0.866;
  const top = `${x},${y - s} ${x + h},${y - s / 2} ${x},${y} ${x - h},${y - s / 2}`;
  const esq = `${x - h},${y - s / 2} ${x},${y} ${x},${y + s} ${x - h},${y + s / 2}`;
  const dir = `${x},${y} ${x + h},${y - s / 2} ${x + h},${y + s / 2} ${x},${y + s}`;
  if (vidro) {
    const st = `stroke="${cor}" stroke-width="1.4" stroke-linejoin="round"`;
    out.push(`<polygon points="${esq}" fill="${rgba(cor, 0.1)}" ${st} stroke-opacity=".7"/>`);
    out.push(`<polygon points="${dir}" fill="${rgba(cor, 0.06)}" ${st} stroke-opacity=".7"/>`);
    out.push(`<polygon points="${top}" fill="${rgba(cor, 0.16)}" ${st}/>`);
  } else {
    out.push(`<polygon points="${esq}" fill="${cor}"/>`);
    out.push(`<polygon points="${dir}" fill="${mix(cor, "#05070B", 0.42)}"/>`);
    out.push(`<polygon points="${top}" fill="${mix(cor, "#FFFFFF", 0.28)}"/>`);
  }
}

const capas = new Map();

/**
 * Capa de um mapa, desenhada pelo site: a escada das dificuldades em cubos isométricos (uma coluna por
 * dificuldade, altura pelas estrelas, cor do nível) sobre o fundo escuro, com cubos de vidro soltos.
 */
export function capa(set, { w = 320, h = 180 } = {}) {
  const key = set.id + ":" + w + "x" + h;
  if (capas.has(key)) return capas.get(key);
  const r = prng(set.id || hash(set.t));
  const diffs = set.d.slice(-7);
  const topo = diffs[diffs.length - 1].st;
  const cor = corNivel(topo);
  const gid = "g" + set.id + w;
  const out = [];
  out.push(`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`);
  out.push(`<defs><radialGradient id="${gid}" cx="${0.25 + r() * 0.5}" cy="${0.35 + r() * 0.3}" r="0.75">` +
    `<stop offset="0" stop-color="${cor}" stop-opacity=".34"/><stop offset=".55" stop-color="${cor}" stop-opacity=".06"/>` +
    `<stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient></defs>`);
  out.push(`<rect width="${w}" height="${h}" fill="#0D1016"/><rect width="${w}" height="${h}" fill="url(#${gid})"/>`);
  // grade isométrica bem apagada
  const g = 22;
  for (let i = -12; i < 24; i++) {
    out.push(`<path d="M${i * g * 1.732} 0 l${h * 1.732} ${h}" stroke="#FFFFFF" stroke-opacity=".035" stroke-width="1"/>`);
    out.push(`<path d="M${i * g * 1.732} 0 l${-h * 1.732} ${h}" stroke="#FFFFFF" stroke-opacity=".035" stroke-width="1"/>`);
  }
  // cubos de vidro soltos (atrás)
  const soltos = 2 + Math.floor(r() * 4);
  for (let k = 0; k < soltos; k++) {
    const c = corNivel(diffs[Math.floor(r() * diffs.length)].st);
    iso(r() * w, 20 + r() * (h - 30), 8 + r() * 14, c, true, out);
  }
  // escada das dificuldades
  const altMax = Math.max(...diffs.map((d) => Math.max(1, Math.min(8, Math.round(d.st)))));
  const s = Math.min(30, (h * 0.66) / (altMax + 1.2), (w * 0.62) / (diffs.length * 1.75 + 0.6));
  const passoX = s * 0.866 * 1.75, passoY = s * 0.5 * (r() < 0.5 ? -0.75 : 0.35);
  const largura = (diffs.length - 1) * passoX;
  const x0 = w / 2 - largura / 2 + (r() - 0.5) * w * 0.12;
  const y0 = h * 0.72 - ((diffs.length - 1) * passoY) / 2;
  const ordem = diffs.map((d, i) => i);
  if (passoY < 0) ordem.reverse(); // as de trás primeiro
  for (const i of ordem) {
    const d = diffs[i];
    const alt = Math.max(1, Math.min(8, Math.round(d.st)));
    const c = corNivel(d.st);
    for (let k = 0; k < alt; k++) iso(x0 + i * passoX, y0 + i * passoY - k * s, s, c, k === alt - 1 && r() < 0.25, out);
  }
  out.push(`</svg>`);
  const svg = out.join("");
  capas.set(key, svg);
  return svg;
}

// ---------------------------------------------------------------- arte real dos mapas (img/mapas, tirada da biblioteca do jogo)

let idsArte = null;
/** O mapa tem arte local? (os do pack têm, fora os marcados sa: 1; mapas vindos só do online, não) */
export function temArte(id) {
  if (!idsArte) idsArte = new Set((window.FUBE_MAPAS || []).filter((s) => !s.sa).map((s) => s.id));
  return idsArte.has(Number(id));
}
// a arte dos sets do catálogo do mirror: os endereços que o catboy informa (o fundo do set, guardado pelo osu!)
const artesDeFora = new Map();
/** Guarda a arte de um set que não é do pack (set.arte = { p, g }), para os cartões e o cabeçalho acharem. */
export function registrarArte(set) {
  if (set && set.arte && (set.arte.p || set.arte.g)) artesDeFora.set(Number(set.id), set.arte);
}
/** Caminho da arte: "p" = 480×270 (listas), "g" = 1600×600 (cabeçalhos). */
export function arteUrl(id, tam = "p") {
  if (temArte(id)) return `img/mapas/${Number(id)}-${tam}.jpg`;
  const f = artesDeFora.get(Number(id));
  return f ? f[tam] || f.p || f.g || null : null;
}
/** style="--arte:url(...)" com o endereço completo (url() relativo numa variável CSS seria lido a partir de css/). */
export function varArte(u) {
  return u ? `--arte:url("${new URL(u, document.baseURI).href}")` : "";
}
/** style="--arte:url(...)" com a arte de um mapa, para os fundos feitos em CSS. */
export function estiloArte(id, tam = "g") {
  return varArte(arteUrl(id, tam));
}
/** Capa de um mapa: a arte real, ou a capa desenhada quando não há arte. */
export function imgCapa(set, { tam = "p", cls = "", w = 320, h = 180 } = {}) {
  const u = set && arteUrl(set.id, tam);
  if (u) return raw(`<img class="${cls}" src="${esc(u)}" alt="" loading="lazy" decoding="async" onerror="this.style.visibility=&#39;hidden&#39;">`);
  return raw(`<span class="${cls}">${set ? capa(set, { w, h }) : ""}</span>`);
}
/** Um tracinho por dificuldade, na cor do nível (como a lista de baixar mapas do jogo). */
export function pontosDif(set, max = 14) {
  const d = set.d;
  const vis = d.slice(0, max).map((x) => `<i style="--c:${corNivel(x.st)}"></i>`).join("");
  const mais = d.length > max ? `<span class="mais">+${d.length - max}</span>` : "";
  return raw(`<span class="pontos-dif" role="img" aria-label="${esc(tp(d.length, "{0} dificuldade|{0} dificuldades"))}">${vis}${mais}</span>`);
}
/** Cubinho isométrico de uma cor (seletor de dificuldade). */
export function cuboMini(cor) {
  const out = [];
  iso(12, 11.6, 9, cor, false, out);
  return raw(`<svg viewBox="0 0 24 24" aria-hidden="true">${out.join("")}</svg>`);
}

// ---------------------------------------------------------------- avatar

/** Avatar do jogador: quadrado na cor da paleta dos cubos com a inicial (como o cartão do jogo). */
export function avatar(nome, tam = 36, foto = null) {
  const c = PALETA[hash(nome) % 8];
  const ini = (nome || "?").replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "?";
  if (foto) return html`<span class="avatar" style="--av:${tam}px"><img src="${foto}" alt=""></span>`;
  return html`<span class="avatar" style="--av:${tam}px;--avc:${c}" aria-hidden="true">${ini}</span>`;
}

// ---------------------------------------------------------------- pequenas peças de UI

export function icone(nome, cls = "ic") {
  return raw(`<svg class="${cls}" aria-hidden="true"><use href="#i-${nome}"/></svg>`);
}

export function tecla(t) {
  return html`<kbd class="kbd">${t}</kbd>`;
}

/** Linha de 0 a 10 estrelas com um quadradinho por dificuldade (como a lista de baixar mapas). */
export function linhaDificuldades(set) {
  const pts = set.d.map((d) => {
    const x = Math.max(0, Math.min(10, d.st)) * 10;
    return `<i style="left:${x}%;--c:${corNivel(d.st)}"></i>`;
  });
  return raw(`<span class="linha-dif" aria-hidden="true">${pts.join("")}</span>`);
}

export function faixaEstrelas(set) {
  const a = set.d[0].st, b = set.d[set.d.length - 1].st;
  return set.d.length > 1 && Math.abs(b - a) >= 0.05 ? `${n1(a)} – ${n1(b)}★` : `${n1(b)}★`;
}

/** Escada: dez quadradinhos por linha, um por estrela, na cor da dificuldade. */
export function escada(st) {
  const cheio = Math.round(st);
  const c = corNivel(st);
  let s = "";
  for (let i = 0; i < 10; i++) s += `<i class="${i < cheio ? "on" : ""}"></i>`;
  return raw(`<span class="escada" style="--c:${c}" aria-label="${esc(t("{0} estrelas", n1(st)))}">${s}</span>`);
}

export function chipStatus(s) {
  const st = STATUS[s] || STATUS_MIRROR[s] || STATUS.ranked;
  return html`<span class="chip" style="--c:${st.cor}">${st.nome}</span>`;
}

export function chipNota(g, grande = false) {
  return html`<span class="${grande ? "nota nota-g" : "nota"}" style="--c:${corNota(g)}">${g}</span>`;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function debounce(fn, ms) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/** Lê ?a=b do hash (#/mapas?q=jack). */
export function params(qs) {
  const p = new URLSearchParams(qs || "");
  return Object.fromEntries(p.entries());
}
export function qs(obj) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) if (v !== "" && v != null && v !== false) p.set(k, v);
  const s = p.toString();
  return s ? "?" + s : "";
}

/** Cubo isométrico de contorno (para "vazio", 404 e erro). */
export function glifoCubo() {
  return `<svg class="glifo" viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">
    <path d="M60 14 100 37v46L60 106 20 83V37Z"/><path d="M20 37l40 23 40-23M60 60v46" opacity=".7"/>
    <path d="M60 14 100 37 60 60 20 37Z" fill="currentColor" fill-opacity=".12"/></svg>`;
}
