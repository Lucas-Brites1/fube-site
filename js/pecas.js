// Peças repetidas entre páginas: cabeçalho com arte, cartão de mapa, linha de recorde, avisos e imagens das notícias.
import {
  html, raw, th, icone, n0, n1, pct, imgCapa, estiloArte, varArte, pontosDif, faixaEstrelas, chipStatus, chipNota,
  corNivel, duracao, ha, estrelas, nx, nomesMods, multMods,
} from "./base.js";
import * as api from "./api.js";
import { CONFIG } from "./config.js";
import { t, k, imgJogo } from "./i18n.js";

/** Link que manda um set para o jogo (fube://set/<id>). null com o protocolo desligado ou id que não é número. */
export const linkNoJogo = (setId) => (CONFIG.protocolo && /^\d+$/.test(String(setId)) ? `${CONFIG.protocolo}://set/${setId}` : null);

/**
 * Cabeçalho de página: a arte de um mapa atrás, título, uma linha de texto e, se houver, abas presas embaixo.
 * credito: o mapa da arte, com link, no canto (a arte é dos mapeadores, então diz de onde veio).
 */
export function cabecalho({ titulo, sub = "", set = null, arte = "", abas = null, extra = "" }) {
  return html`<section class="cab" style="${arte ? varArte(arte) : set ? estiloArte(set.id, "g") : ""}">
    <div class="wrap">
      <h1>${titulo}${extra}</h1>
      ${sub ? html`<p class="sub">${sub}</p>` : ""}
      ${abas ? html`<nav class="abas" aria-label="${t("Seções")}">${abas}</nav>` : html`<div class="cab-fim"></div>`}
      ${set ? html`<p class="cab-credito">${t("Arte:")} <a href="#/mapas/${set.id}">${set.t}</a></p>` : ""}
    </div>
  </section>`;
}

/** Cartão de mapa da lista: capa à esquerda, a arte esmaecida atrás, um tracinho por dificuldade. */
export function cartaoMapa(s) {
  const topo = s.d[s.d.length - 1];
  return html`<a class="cmapa" href="#/mapas/${s.id}">
    <span class="cmapa-fundo" style="${estiloArte(s.id, "p")}" aria-hidden="true"></span>
    ${imgCapa(s, { cls: "cmapa-capa", w: 232, h: 212 })}
    <span class="cmapa-info">
      <h3 title="${s.t}">${s.t}</h3>
      <span class="art">${s.a}</span>
      <span class="por">${th("mapa de {0}", html`<b>${s.c}</b>`)}<span class="num"> · ${duracao(topo.len)} · ${n0(topo.bpm)} BPM</span></span>
      <span class="cmapa-pe">${chipStatus(s.s)}${pontosDif(s, 10)}<span class="st num">${faixaEstrelas(s)}</span></span>
    </span>
  </a>`;
}

/** Os mods de um recorde em texto ("Oculto + Dobro"), na cor dos mods do jogo. Vazio sem mods. */
export function textoMods(codigos) {
  const nomes = nomesMods(codigos);
  return nomes ? html`<span class="mods-txt" title="${t("Mods: ×{0} nos pontos e no FP", nx(multMods(codigos)))}">${nomes}</span>` : "";
}

/** Uma jogada (recorde) com a capa do mapa, nota, precisão e FP. peso = fator da soma (0,95^i). Mapa fora do site: sem link. */
export function linhaJogada(j, { peso = null, agora = api.agora() } = {}) {
  const set = api.mapa(j.setId);
  const cor = corNivel(j.estrelas);
  const mods = textoMods(j.mods);
  const dentro = html`
    <span class="mini">${imgCapa(set || { id: 0, t: j.titulo, d: [{ st: j.estrelas }] }, { w: 160, h: 90 })}</span>
    <span style="min-width:0">
      <span class="tt">${j.titulo}</span>
      <span class="sub"><span class="st" style="color:${cor}">${n1(j.estrelas)}★</span> ${j.versao} · ${j.artista}${mods ? html` · ${mods}` : ""} · ${ha(j.quando, agora)}</span>
    </span>
    <span class="nota-col">${chipNota(j.nota)}</span>
    <span class="vals num"><b>${n0(j.fp)} FP</b><small>${pct(j.precisao)}${peso != null ? html` · ${t("vale {0}", n0(j.fp * peso))}` : ""}</small></span>`;
  return set ? html`<a class="jogada" href="#/mapas/${set.id}?d=${j.difId}">${dentro}</a>` : html`<div class="jogada">${dentro}</div>`;
}

export { estrelas };

// ---------------------------------------------------------------- capturas do jogo nas notícias

// (a captura sai na língua escolhida quando existir em img/jogo/<cod>/, senão em pt-BR; a legenda sempre traduzida)
const IMG_NOTICIA = {
  "pontuacao-nova": ["06k-frenesi-pontos", k("Uma partida com o frenesi aceso. As notas soltam chamas, o multiplicador do combo está em ×1,29 e cada nota vale o dobro de pontos.")],
  "x1-um-contra-um": ["x1-2-06-partida", k("Uma partida de X1: o seu campo à esquerda, o do adversário à direita.")],
  "editor-de-mapas": ["06-notas-selecao", k("O editor no modo Compor, com notas selecionadas.")],
  "colecoes-e-playlists": ["c14-muitas-playlists", k("A tela de playlists (F7).")],
  "ajustes-em-cubo": ["03-ajustes", k("Os Ajustes, com uma aba em cada face do cubo.")],
  "mapas-faceis-mais-generosos": ["08-resultados", k("A tela de resultado, com o erro de tempo de cada nota.")],
  "pista-de-4-cubos": ["06d-partida", k("A pista de 4 cubos durante uma partida.")],
};

/** Captura do jogo de uma notícia: [caminho, legenda]. "g" = 1600 px, "p" = 800 px, "d" = recorte de um detalhe (miniaturas). */
export function imgNoticia(n, tam = "p") {
  const [b, legenda] = IMG_NOTICIA[n.slug] || ["00f2-menu-um-jogador", k("O menu do Fube.")];
  return [imgJogo(`${b}${tam === "g" ? "" : "-" + tam}.jpg`), t(legenda)];
}

/** O n-ésimo mapa mais novo do pack: cada página usa um diferente como arte do cabeçalho. */
export function setDeCapa(n) {
  const lista = [...api.mapas()].sort((a, b) => b.id - a.id);
  return lista[n % lista.length] || null;
}
