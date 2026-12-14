import { html, th, icone, n0, pct, dataCurta, avatar, estiloArte } from "../base.js";
import { t, tp, imgJogo } from "../i18n.js";
import * as api from "../api.js";
import { CONFIG } from "../config.js";

import { NOTICIAS } from "../conteudo.js";
import { megas } from "./baixar.js";
import { cartaoMapa, imgNoticia } from "../pecas.js";
import { bandeira } from "../paises.js";
import { TELAS } from "../telas-do-jogo.js";

const MUSICA_DO_MENU = 2438724; // a música que toca no menu das capturas
const CHAMADA = 2554787;
const TEMPO = 6500; // quanto cada foto fica na tela

// cada foto em 800 px e em 1600 px: o navegador escolhe pela largura da coluna e pela densidade da tela
const fonte = (x) => ({ src: imgJogo(x.img + "-p.jpg"), srcset: `${imgJogo(x.img + "-p.jpg")} 800w, ${imgJogo(x.img + ".jpg")} 1600w` });
const TAMANHOS = "(max-width: 1060px) calc(100vw - 32px), 700px";

export default async function inicio(el) {
  document.title = t("Fube: jogo de ritmo 4K grátis, no estilo osu!mania e Quaver");
  const sets = api.mapas();
  const rel = await api.release();
  const tam = rel ? megas(rel.bytes) : "";

  const porPop = [...sets].sort((a, b) => b.id - a.id);
  const destaques = porPop.slice(0, 6);
  const faixas = [[0, 2.5], [2.5, 3.8], [3.8, 5], [5, 99]];
  const vitrine = faixas.map(([a, b]) => porPop.find((s) => { const st = s.d[s.d.length - 1].st; return st >= a && st < b; })).filter(Boolean);
  const [n1, ...ns] = NOTICIAS;
  const [img1] = imgNoticia(n1, "p");
  const f0 = fonte(TELAS[0]);

  el.innerHTML = String(html`
  <section class="heroi" style="${estiloArte(MUSICA_DO_MENU, "p")}">
    <div class="wrap">
      <div>
        <h1 class="lockup"><svg aria-hidden="true"><use href="#i-marca"/></svg>FUBE<span class="so-leitor">${t(", jogo de ritmo 4K")}</span></h1>
        <p class="tag">${th("Jogo de ritmo <b>4K</b> grátis para Windows, com mapas da comunidade, ranking online, X1 contra outro jogador e editor de mapas.")}</p>
        <div class="acoes">
          <a class="btn btn-prim btn-grande" href="#/baixar">${icone("baixar")} ${t("Baixar para Windows")} <span class="dica">${rel ? tam || CONFIG.download.tag : t("em breve")}</span></a>
          <a class="btn btn-sec btn-grande" href="#/como-jogar">${t("Como jogar")}</a>
        </div>
        <p class="meta"><span>${icone("teclado")} ${t("Teclas {0}", "D F J K")}</span><span>${icone("x1")} ${t("X1 online")}</span><span>${icone("editor")} ${t("Editor de mapas")}</span></p>
      </div>
      <div class="telas" id="telas">
        <div class="telas-quadro" id="telasQuadro" role="tabpanel" aria-labelledby="telasAba0">
          <img class="on" src="${f0.src}" srcset="${f0.srcset}" sizes="${TAMANHOS}" alt="${t(TELAS[0].txt)}" width="1600" height="900" decoding="async" fetchpriority="high" data-img="${TELAS[0].img}">
          <img alt="" width="1600" height="900" decoding="async" sizes="${TAMANHOS}">
        </div>
        <div class="telas-abas" role="tablist" aria-label="${t("Telas do jogo")}">
          ${TELAS.map((x, i) => html`<button type="button" role="tab" id="telasAba${i}" aria-controls="telasQuadro" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${t(x.nome)}</button>`)}
        </div>
        <div class="telas-pe">
          <p class="telas-legenda" aria-hidden="true">${t(TELAS[0].txt)}</p>
          <button type="button" class="btn-txt telas-pausa" id="telasPausa"></button>
        </div>
        <p class="so-leitor" id="telasAviso" aria-live="polite"></p>
      </div>
    </div>
  </section>

  <div class="wrap inicio-grade">
    <div class="coluna">
      <section class="painel" aria-labelledby="tNoticias">
        <div class="painel-cab"><h2 id="tNoticias">${t("Notícias")}</h2><a class="btn-txt" href="#/noticias">${t("Todas as notícias")} ${icone("seta")}</a></div>
        <a class="noticia-destaque" href="#/noticias/${n1.slug}">
          <span class="img"><img src="${img1}" alt="" loading="lazy"></span>
          <span class="txt">
            <h3>${t(n1.titulo)}</h3>
            <p>${t(n1.resumo)}</p>
            <span class="meta-n"><span class="chip" style="--c:${n1.cor}">${t(n1.tag)}</span><time datetime="${n1.data}">${dataCurta(Date.parse(n1.data))}</time></span>
          </span>
        </a>
        ${ns.slice(0, 3).map((n) => html`<a class="noticia-linha" href="#/noticias/${n.slug}">
          <img src="${imgNoticia(n, "d")[0]}" alt="" loading="lazy">
          <span style="min-width:0"><h3>${t(n.titulo)}</h3><p>${t(n.resumo)}</p></span>
          <time datetime="${n.data}">${dataCurta(Date.parse(n.data))}</time>
        </a>`)}
      </section>

      <section aria-labelledby="tVitrine" style="display:grid;gap:12px">
        <div class="res-cab"><h2 id="tVitrine">${t("Um mapa de cada faixa de estrelas")}</h2><a class="btn-txt" href="#/mapas">${tp(sets.length, "Todos os {0} mapas")} ${icone("seta")}</a></div>
        <div class="grade-mapas">${vitrine.map(cartaoMapa)}</div>
      </section>
    </div>

    <aside class="coluna">
      <section class="painel" aria-labelledby="tMais">
        <div class="painel-cab"><h2 id="tMais">${t("No pack inicial")}</h2><a class="btn-txt" href="#/mapas">${t("Ver")} ${icone("seta")}</a></div>
        ${destaques.map((s) => html`<a class="linha-arte" href="#/mapas/${s.id}" style="${estiloArte(s.id, "p")}">
          <span style="min-width:0"><b>${s.t}</b><small>${s.a} · ${th("mapa de {0}", html`<span class="mapeador">${s.c}</span>`)}</small></span>
          <span class="contador num" style="color:var(--text-2)">${t("{0} dif.", s.d.length)}</span>
        </a>`)}
      </section>

      <section class="painel" aria-labelledby="tTop">
        <div class="painel-cab"><h2 id="tTop">${t("Topo do ranking")}</h2><a class="btn-txt" href="#/rankings">${t("Ranking")} ${icone("seta")}</a></div>
        <div class="top-lista" id="topLista"><p class="fraco" style="padding:18px">${t("Carregando…")}</p></div>
      </section>
    </aside>
  </div>

  <div class="wrap">
    <section class="chamada" style="${estiloArte(CHAMADA, "g")}">
      ${rel ? html`<div>
        <h2>${t("Como instalar")}</h2>
        <p>${t("Um .zip sem instalador. Extraia, abra o Fube.exe, entre com a conta ou jogue sem, e busque mapas direto no jogo.")}</p>
      </div>
      <a class="btn btn-prim btn-grande" href="#/baixar">${icone("baixar")} ${t("Baixar o Fube")} ${tam ? html`<span class="dica">${tam}</span>` : ""}</a>` : html`<div>
        <h2>${t("A versão {0} ainda não foi publicada", CONFIG.download.tag)}</h2>
        <p>${tp(sets.length, "Vai ser um .zip sem instalador: extrair, abrir o Fube.exe e jogar. Os {0} mapas desta página você busca direto no jogo.")}</p>
      </div>
      <a class="btn btn-prim btn-grande" href="#/baixar">${icone("baixar")} ${t("Ver o download")}</a>`}
    </section>
  </div>`);

  topoRanking(el);
  return telas(el);
}

/** O quadro "Topo do ranking": os 5 primeiros, a lista vazia ou, se o servidor não respondeu, o aviso com "Tentar de novo". */
async function topoRanking(el) {
  const box = el.querySelector("#topLista");
  let r = null;
  try { r = await api.ranking(); } catch { r = null; }
  if (!r) {
    box.innerHTML = String(html`<p class="fraco" style="padding:18px">${t("Não deu para ler o ranking agora.")} <button type="button" class="btn-txt" data-denovo>${t("Tentar de novo")}</button></p>`);
    box.querySelector("[data-denovo]").onclick = () => { box.innerHTML = String(html`<p class="fraco" style="padding:18px">${t("Carregando…")}</p>`); topoRanking(el); };
    return;
  }
  const top = r.lista.slice(0, 5);
  box.innerHTML = String(top.length
    ? html`${top.map((j) => html`<a href="#/jogador/${encodeURIComponent(j.nome)}"><span class="pos num">${j.rank}</span>${avatar(j.nome, 34)}<span style="min-width:0"><span class="nm">${bandeira(j.pais)}${j.nome}</span><span class="acc num">${pct(j.precisao)}</span></span><span class="val num">${n0(j.fp)} FP</span></a>`)}`
    : html`<p class="fraco" style="padding:18px">${t("Ninguém no ranking ainda. Quem fizer um recorde jogando com a conta aparece aqui.")}</p>`);
}

/**
 * As fotos do topo: uma tela do jogo por vez, trocando a cada 6,5 s. Para com o mouse em cima da foto, com o foco do
 * teclado nas abas, com a aba do navegador escondida ou pelo botão Pausar; com o movimento reduzido do sistema, começa
 * parada. Só a primeira foto vem com a página: as outras são baixadas 2 s antes da vez delas (ou no clique da aba).
 * O leitor de tela só ouve a legenda quando a pessoa troca a foto.
 */
function telas(el) {
  const raiz = el.querySelector("#telas");
  const quadro = el.querySelector("#telasQuadro");
  const imgs = [...quadro.querySelectorAll("img")];
  const abas = [...raiz.querySelectorAll('[role="tab"]')];
  const legenda = raiz.querySelector(".telas-legenda");
  const aviso = el.querySelector("#telasAviso");
  const pausa = el.querySelector("#telasPausa");
  const N = TELAS.length;
  let atual = 0, frente = 0, timer = 0, preTimer = 0;
  let pausado = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = false, foco = false;
  const baixadas = new Set([TELAS[0].img]);

  const preCarregar = (i) => {
    const x = TELAS[i];
    if (baixadas.has(x.img)) return;
    baixadas.add(x.img);
    const f = fonte(x), im = new Image();
    im.sizes = TAMANHOS; im.srcset = f.srcset; im.src = f.src;
  };

  function mostrar(i, manual) {
    if (i === atual) return;
    atual = i;
    const x = TELAS[i];
    const nova = imgs[1 - frente], velha = imgs[frente];
    const entrar = () => {
      if (atual !== i) return;
      nova.alt = t(x.txt);
      velha.alt = "";
      nova.classList.add("on");
      velha.classList.remove("on");
      frente = 1 - frente;
    };
    nova.onload = null;
    if (nova.dataset.img === x.img && nova.complete) entrar();
    else {
      const f = fonte(x);
      nova.onload = entrar;
      nova.dataset.img = x.img;
      nova.srcset = f.srcset;
      nova.src = f.src;
      baixadas.add(x.img);
    }
    abas.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    quadro.setAttribute("aria-labelledby", abas[i].id);
    legenda.textContent = t(x.txt);
    if (manual) aviso.textContent = t(x.txt);
    seguir();
  }

  function seguir() {
    clearTimeout(timer);
    clearTimeout(preTimer);
    raiz.classList.remove("andando");
    pausa.textContent = pausado ? t("Continuar") : t("Pausar");
    if (pausado || mouse || foco || document.hidden) return;
    void raiz.offsetWidth; // recomeça a barrinha da aba do zero
    raiz.classList.add("andando");
    const prox = (atual + 1) % N;
    preTimer = setTimeout(() => preCarregar(prox), TEMPO - 2000);
    timer = setTimeout(() => mostrar(prox, false), TEMPO);
  }

  const lista = raiz.querySelector('[role="tablist"]');
  lista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) mostrar(Number(b.dataset.i), true);
  });
  lista.addEventListener("keydown", (e) => {
    const alvo = { ArrowRight: atual + 1, ArrowLeft: atual - 1, Home: 0, End: N - 1 }[e.key];
    if (alvo == null) return;
    e.preventDefault();
    const i = (alvo + N) % N;
    mostrar(i, true);
    abas[i].focus();
  });
  lista.addEventListener("focusin", () => { foco = true; seguir(); });
  lista.addEventListener("focusout", (e) => { if (!lista.contains(e.relatedTarget)) { foco = false; seguir(); } });
  quadro.addEventListener("mouseenter", () => { mouse = true; seguir(); });
  quadro.addEventListener("mouseleave", () => { mouse = false; seguir(); });
  pausa.addEventListener("click", () => { pausado = !pausado; seguir(); });
  const visivel = () => seguir();
  document.addEventListener("visibilitychange", visivel);
  seguir();

  return () => {
    clearTimeout(timer);
    clearTimeout(preTimer);
    document.removeEventListener("visibilitychange", visivel);
  };
}
