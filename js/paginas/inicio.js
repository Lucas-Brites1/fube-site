import { html, raw, th, icone, n0, pct, dataCurta, avatar, estiloArte } from "../base.js";
import { t, tp, k, imgJogo } from "../i18n.js";
import * as api from "../api.js";
import { CONFIG } from "../config.js";

import { NOTICIAS } from "../conteudo.js";
import { megas } from "./baixar.js";
import { cartaoMapa, imgNoticia } from "../pecas.js";
import { arrastaCubo } from "../cubo3d.js";

// Capturas reais do jogo que o cubo do topo mostra, uma por face.
// (nome e txt são chaves: saem traduzidos com t() na hora de mostrar)
const TELAS = [
  { nome: k("Partida"), img: "06d-partida", txt: k("A pista durante uma partida. Cada tecla tem um cubo, e a precisão e os julgamentos ficam ao lado.") },
  { nome: k("Biblioteca"), img: "01-selecao", txt: k("Na biblioteca, a capa da música aparece na frente de um dado. ← → troca a música e ↑ ↓ troca a dificuldade.") },
  { nome: k("Resultado"), img: "08-resultados", txt: k("No fim da música aparecem a nota, os pontos, cada julgamento e o erro de tempo, cedo ou tarde.") },
  { nome: k("X1"), img: "x1-2-06-partida", txt: k("No X1 online, os dois campos ficam lado a lado, e no meio aparece quem está na frente e por quanto.") },
  { nome: k("Editor"), img: "06-notas-selecao", txt: k("Editor de mapas: arraste a música para a janela, o Fube acha o BPM e monta a grade.") },
  { nome: k("Menu"), img: "00f2-menu-um-jogador", txt: k("No menu inicial, ← → troca entre Um jogador, Multijogador, Mapas, Ranking e as outras opções.") },
];
const MUSICA_DO_MENU = 2438724; // a música que toca no menu das capturas
const CHAMADA = 2554787;

// faces quadradas: recorte 1:1 de cada captura (-q 900px, -qp 540px)
const fonte = (x) => ({ srcset: `${imgJogo(x.img + "-qp.jpg")} 540w, ${imgJogo(x.img + "-q.jpg")} 900w`, src: imgJogo(x.img + "-qp.jpg") });

export default async function inicio(el) {
  document.title = t("Fube: jogo de ritmo 4K grátis, no estilo osu!mania e Quaver");
  const sets = api.mapas();
  let top = [];
  const [r, rel] = await Promise.all([api.ranking("fp").catch(() => null), api.release()]);
  if (r) top = r.lista.slice(0, 5);
  const tam = rel ? megas(rel.bytes) : "";

  const porPop = [...sets].sort((a, b) => b.id - a.id);
  const destaques = porPop.slice(0, 6);
  const faixas = [[0, 2.5], [2.5, 3.8], [3.8, 5], [5, 99]];
  const vitrine = faixas.map(([a, b]) => porPop.find((s) => { const st = s.d[s.d.length - 1].st; return st >= a && st < b; })).filter(Boolean);
  const [n1, ...ns] = NOTICIAS;
  const [img1] = imgNoticia(n1, "g");

  el.innerHTML = String(html`
  <section class="heroi" style="${estiloArte(MUSICA_DO_MENU, "g")}">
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
      <div class="tour">
        <div class="tour-cena" id="tourCena">
          <div class="tour-cubo" id="tourCubo">
            ${[0, 1, 2, 3].map((i) => html`<figure class="tour-face"><img alt="" draggable="false" decoding="async" sizes="(max-width: 760px) 80vw, 470px" ${raw(i < 2 ? `src="${fonte(TELAS[i]).src}" srcset="${fonte(TELAS[i]).srcset}"` : "")}></figure>`)}
            <div class="tour-tampa" aria-hidden="true"><svg><use href="#i-marca"/></svg></div>
          </div>
        </div>
        <div class="tour-pe">
          <div class="tour-abas" role="tablist" aria-label="${t("Telas do jogo")}">
            ${TELAS.map((x, i) => html`<button type="button" class="pilula ${i === 0 ? "on" : ""}" role="tab" aria-selected="${i === 0}" data-i="${i}">${t(x.nome)}</button>`)}
          </div>
          <p class="tour-legenda" id="tourLegenda" aria-live="polite">${t(TELAS[0].txt)}</p>
        </div>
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
        <div class="top-lista">
          ${top.length ? top.map((j) => html`<a href="#/jogador/${encodeURIComponent(j.nome)}"><span class="pos num">${j.rank}</span>${avatar(j.nome, 34)}<span style="min-width:0"><span class="nm">${j.nome}</span><span class="acc num">${pct(j.precisao)}</span></span><span class="val num">${n0(j.fp)} FP</span></a>`) : html`<p class="fraco" style="padding:18px">${t("Ninguém no ranking ainda. Quem fizer um recorde jogando com a conta aparece aqui.")}</p>`}
        </div>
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

  return tour(el);
}

/** O cubo das capturas: cada aba gira o cubo um quarto de volta e põe a tela na face que chega na frente. */
function tour(el) {
  const cena = el.querySelector("#tourCena");
  const cubo = el.querySelector("#tourCubo");
  const faces = [...cubo.querySelectorAll("img")];
  const abas = [...el.querySelectorAll(".tour-abas button")];
  const legenda = el.querySelector("#tourLegenda");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = TELAS.length;
  const mod = (a, n) => ((a % n) + n) % n;
  // pos: a face que está na frente, contando voltas (5 = uma volta e mais uma face); atual: a tela que ela mostra
  let pos = 0, atual = 0, timer = null, mexeu = false, parado = false;

  // já baixa as outras telas para o giro não mostrar face vazia
  for (const x of TELAS.slice(1)) { const im = new Image(); im.sizes = faces[0].sizes; im.srcset = fonte(x).srcset; im.src = fonte(x).src; }

  const ro = new ResizeObserver(() => cubo.style.setProperty("--w", cena.clientWidth + "px"));
  ro.observe(cena);

  const trocaFace = (slot, x) => {
    const im = faces[mod(slot, 4)];
    if (im.dataset.img === x.img) return;
    const f = fonte(x);
    im.dataset.img = x.img; im.srcset = f.srcset; im.src = f.src;
  };
  // frente, os dois lados e a de trás sempre com a tela certa: o giro (pela aba ou no arrasto) nunca mostra face vazia
  const vizinhas = (sentido = 1) => {
    trocaFace(pos, TELAS[atual]);
    trocaFace(pos + 1, TELAS[mod(atual + 1, N)]);
    trocaFace(pos - 1, TELAS[mod(atual - 1, N)]);
    trocaFace(pos + 2, TELAS[mod(atual + 2 * sentido, N)]);
  };
  const marcaAba = () => {
    abas.forEach((b, k) => { b.classList.toggle("on", k === atual); b.setAttribute("aria-selected", String(k === atual)); });
    legenda.textContent = t(TELAS[atual].txt);
  };
  const pousa = () => cubo.style.setProperty("--ang", `${-pos * 90}deg`);
  // anda d faces (arrasto): a tela acompanha a face
  const andar = (d) => { if (!d) return; pos += d; atual = mod(atual + d, N); vizinhas(Math.sign(d)); marcaAba(); };

  function ir(i, dir) {
    if (i === atual) return;
    pos += dir;
    atual = i;
    vizinhas(dir);
    pousa();
    marcaAba();
  }
  vizinhas();

  const lista = el.querySelector(".tour-abas");
  lista.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    mexeu = true;
    const i = Number(b.dataset.i);
    ir(i, i > atual ? 1 : -1);
  });
  lista.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const i = mod(atual + dir, N);
    mexeu = true;
    ir(i, dir);
    abas[i].focus();
  });

  // segurar e arrastar gira o cubo de verdade; ao soltar ele encaixa numa face e a aba acompanha
  const soltar = arrastaCubo({
    cena, cubo,
    angulo: () => -pos * 90,
    aoComecar: () => { mexeu = true; },
    aoGirar: (ang) => andar(Math.round(-ang / 90) - pos),
    aoSoltar: (alvo) => { andar(Math.round(-alvo / 90) - pos); pousa(); },
  });

  // gira sozinho até alguém mexer; para com o mouse em cima ou com a aba escondida
  cena.addEventListener("mouseenter", () => (parado = true));
  cena.addEventListener("mouseleave", () => (parado = false));
  if (!calmo) timer = setInterval(() => { if (!mexeu && !parado && !document.hidden) ir(mod(atual + 1, N), 1); }, 6500);

  return () => { clearInterval(timer); ro.disconnect(); soltar(); };
}
