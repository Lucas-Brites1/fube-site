// Roteador (#/…), barra de cima, gaveta do celular, cartão do jogador, busca rápida (Ctrl+K) e o seletor de idioma.
import { html, raw, icone, avatar, n0, pct, imgCapa, faixaEstrelas, debounce, glifoCubo, qs } from "./base.js";
import * as api from "./api.js";
import { t, k, LINGUAS, lingua, linguaInicial, carregar, mudarLingua, traduzirDom } from "./i18n.js";

// Cada página só é baixada quando abre (import() no roteador): o Rankings não traz o código do Como jogar, por exemplo.
const pg = (carregar, nome = "default") => () => carregar().then((m) => m[nome]);
const inicio = pg(() => import("./paginas/inicio.js"));
const baixar = pg(() => import("./paginas/baixar.js"));
const mapas = pg(() => import("./paginas/mapas.js"));
const mapa = pg(() => import("./paginas/mapa.js"));
const rankings = pg(() => import("./paginas/rankings.js"));
const jogadores = pg(() => import("./paginas/jogadores.js"));
const perfil = pg(() => import("./paginas/perfil.js"));
const conta = pg(() => import("./paginas/conta.js"));
const noticias = pg(() => import("./paginas/noticias.js"), "noticias");
const noticia = pg(() => import("./paginas/noticias.js"), "noticia");
const changelog = pg(() => import("./paginas/noticias.js"), "changelog");
const comoJogar = pg(() => import("./paginas/como-jogar.js"));

const NAV = [
  { href: "#/", nome: k("Início"), ic: "cubo", rota: "" },
  { href: "#/baixar", nome: k("Baixar"), ic: "baixar", rota: "baixar" },
  { href: "#/mapas", nome: k("Mapas"), ic: "mapas", rota: "mapas" },
  { href: "#/rankings", nome: k("Rankings"), ic: "ranking", rota: "rankings" },
  { href: "#/jogadores", nome: k("Jogadores"), ic: "jogadores", rota: "jogadores" },
  { href: "#/noticias", nome: k("Notícias"), ic: "noticias", rota: "noticias" },
  { href: "#/como-jogar", nome: k("Como jogar"), ic: "comojogar", rota: "como-jogar" },
];

const ROTAS = [
  [/^$/, inicio],
  [/^baixar$/, baixar],
  [/^mapas$/, mapas],
  [/^mapas\/(\d+)$/, mapa],
  [/^rankings$/, rankings],
  [/^jogadores$/, jogadores],
  [/^jogador\/(.+)$/, perfil],
  [/^(entrar|criar-conta|conta)$/, conta],
  [/^noticias$/, noticias],
  [/^noticias\/([\w-]+)$/, noticia],
  [/^changelog$/, changelog],
  [/^como-jogar$/, comoJogar],
];

const app = document.getElementById("app");
let limpar = null; // a página atual pode deixar uma função de limpeza (canvas, teclas…)
let rotaAtual = null;
let vez = 0; // conta as trocas de rota: uma página que chega depois de outra troca é descartada

function lerHash() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [caminho, busca = ""] = h.split("?");
  return { caminho: caminho.replace(/\/$/, ""), busca };
}

/** Desenha a rota do endereço. forcar: refaz mesmo se for a mesma (troca de idioma), sem voltar ao topo. */
async function rotear(op = {}) {
  const { caminho, busca } = lerHash();
  const secao = caminho.split("/")[0];
  // trocar entre Entrar e Criar conta só troca a aba, sem refazer a página
  if (!op.forcar && rotaAtual && /^(entrar|criar-conta)$/.test(caminho) && /^(entrar|criar-conta)$/.test(rotaAtual.caminho) && window.__trocarConta) {
    window.__trocarConta(caminho);
    rotaAtual = { caminho, busca };
    marcarNav(secao);
    return;
  }
  // só os filtros mudaram (busca de mapas, página do ranking): a página atualiza sozinha
  if (!op.forcar && rotaAtual && rotaAtual.caminho === caminho && window.__mesmaRota) {
    rotaAtual = { caminho, busca };
    window.__mesmaRota(busca);
    return;
  }
  window.__mesmaRota = null;
  window.__trocarConta = null;
  limpar?.();
  limpar = null;
  rotaAtual = { caminho, busca };
  marcarNav(secao);
  if (!op.forcar) fecharGaveta();

  let carregar = null, args = [];
  for (const [re, fn] of ROTAS) {
    const m = caminho.match(re);
    if (m) { carregar = fn; args = m.slice(1); break; }
  }
  const el = document.createElement("div");
  el.className = "pagina";
  const minha = ++vez;
  if (!carregar) {
    el.innerHTML = String(pagina404());
    trocar(el, op);
    return;
  }
  // se a página demora (código ou dados chegando), a tela já troca e mostra "Carregando…"
  const aviso = op.forcar ? 0 : setTimeout(() => { if (minha === vez) mostrarCarregando(); }, 200);
  let modulo = false;
  try {
    const pagina = await carregar();
    modulo = true;
    const r = await pagina(el, { args, busca, ir });
    if (minha !== vez) { if (typeof r === "function") r(); return; } // outra rota chegou antes
    if (typeof r === "function") limpar = r;
    trocar(el, op);
  } catch (e) {
    console.error(e);
    if (minha !== vez) return;
    el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${t("Não deu para abrir esta página")}</h1><p>${t("Confira a sua internet e tente de novo. Se a internet estiver normal, o servidor pode estar fora do ar.")}</p>
      <div class="vazio-acoes"><button class="btn btn-prim" type="button" data-denovo>${t("Tentar de novo")}</button><a class="btn btn-sec" href="#/">${icone("voltar")} ${t("Voltar ao início")}</a></div></div></div>`);
    // o navegador guarda a falha de um import(): nesse caso só recarregar a página tenta de novo
    el.querySelector("[data-denovo]").onclick = () => (modulo ? rotear({ forcar: true }) : location.reload());
    trocar(el, op);
  } finally {
    clearTimeout(aviso);
  }
}

function mostrarCarregando() {
  const el = document.createElement("div");
  el.className = "pagina";
  el.innerHTML = String(html`<div class="wrap carregando" role="status"><p>${t("Carregando…")}</p></div>`);
  app.replaceChildren(el);
}


function trocar(el, op = {}) {
  app.replaceChildren(el);
  if (op.forcar) {
    // troca de idioma: fica no mesmo ponto da página e o foco continua no seletor
    window.scrollTo({ top: Math.min(op.y || 0, document.documentElement.scrollHeight - innerHeight), behavior: "instant" in window ? "instant" : "auto" });
    return;
  }
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  app.focus({ preventScroll: true });
}

export function ir(hash) {
  if (location.hash === hash) rotear();
  else location.hash = hash;
}

function pagina404() {
  document.title = t("Página não encontrada no Fube");
  return html`<div class="wrap erro404"><div>
    ${raw(glifoCubo())}
    <h1>${t("Página não encontrada")}</h1>
    <p>${t("Esse endereço não existe no site. Volte para o início ou busque um mapa.")}</p>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-prim" href="#/">${icone("voltar")} ${t("Voltar ao início")}</a><a class="btn btn-sec" href="#/mapas">${icone("mapas")} ${t("Ver os mapas")}</a></div>
  </div></div>`;
}

// O link "Pular para o conteúdo" põe o foco no conteúdo sem mexer no endereço (o roteador leria "#app" como página).
document.querySelector('a.sr[href="#app"]').addEventListener("click", (e) => {
  e.preventDefault();
  app.focus({ preventScroll: true });
  app.scrollIntoView({ block: "start" });
});

// ---------------------------------------------------------------- navegação

function marcarNav(secao) {
  const ativa = secao === "jogador" ? "jogadores" : secao === "changelog" ? "noticias" : secao;
  const nav = NAV.map((n) => html`<a href="${n.href}" class="${n.rota === ativa ? "ativo" : ""}" ${raw(n.rota === ativa ? 'aria-current="page"' : "")}>${t(n.nome)}</a>`);
  document.getElementById("nav").innerHTML = String(html`${nav.slice(1)}`);
  document.getElementById("gavetaNav").innerHTML = String(html`${NAV.map((n) => html`<a href="${n.href}" class="${n.rota === ativa ? "ativo" : ""}" ${raw(n.rota === ativa ? 'aria-current="page"' : "")}>${icone(n.ic)}${t(n.nome)}</a>`)}`);
}

const gaveta = document.getElementById("gaveta");
const btnMenu = document.getElementById("abrirMenu");
function fecharGaveta() {
  gaveta.classList.remove("aberta");
  btnMenu.setAttribute("aria-expanded", "false");
}
btnMenu.addEventListener("click", () => {
  const abre = !gaveta.classList.contains("aberta");
  gaveta.classList.toggle("aberta", abre);
  btnMenu.setAttribute("aria-expanded", String(abre));
});

// ---------------------------------------------------------------- conta na barra de cima

async function desenharConta() {
  const box = document.getElementById("contaTopo");
  const s = api.sessao();
  if (!s) {
    box.innerHTML = String(html`<a class="btn-entrar" href="#/entrar">${t("Entrar")}</a>`);
    return;
  }
  const eu = await api.eu();
  box.innerHTML = String(html`<a class="cartao-eu" href="#/jogador/${encodeURIComponent(eu.nome)}" aria-label="${t("Seu perfil: {0}", eu.nome)}">
    <span class="av">${avatar(eu.nome, 36)}<i class="luz"></i></span>
    <span class="txt"><span class="l1"><span class="rk num">${eu.rank ? "#" + n0(eu.rank) : "—"}</span><span class="nm">${eu.nome}</span></span>
    <span class="l2 num">${n0(eu.fp)} FP · ${pct(eu.precisao)}</span></span>
  </a>`);
}
window.addEventListener("fube:sessao", desenharConta);

function desenharRodape() {
  document.getElementById("modoRodape").textContent = t("Ranking, perfis de jogadores e placares dos mapas do Fube.");
}

// ---------------------------------------------------------------- busca rápida

const veu = document.getElementById("busca");
const inp = document.getElementById("buscaInput");
const res = document.getElementById("buscaRes");
let itens = [], marcado = 0, anterior = null;

const PAGINAS = [
  [k("Baixar o Fube"), "#/baixar", "baixar"], [k("Como jogar"), "#/como-jogar", "comojogar"], [k("Rankings"), "#/rankings", "ranking"],
  [k("Mapas"), "#/mapas", "mapas"], [k("Notícias"), "#/noticias", "noticias"], [k("Changelog"), "#/changelog", "noticias"],
  [k("Entrar"), "#/entrar", "jogadores"], [k("Criar conta"), "#/criar-conta", "jogadores"],
];

function abrirBusca() {
  anterior = document.activeElement;
  veu.classList.add("aberta");
  inp.value = "";
  buscar();
  inp.focus();
}
function fecharBusca() {
  veu.classList.remove("aberta");
  anterior?.focus?.();
}

const semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

async function buscar() {
  const q = inp.value.trim();
  const k = semAcento(q);
  const grupos = [];
  const sets = api.mapas();
  const achados = q
    ? sets.filter((s) => semAcento(`${s.t} ${s.a} ${s.c} ${s.tu} ${s.au}`).includes(k)).slice(0, 6)
    : sets.slice(0, 0);
  let jog = [];
  try { jog = q ? (await api.buscarJogadores(q)).slice(0, 5) : []; } catch { jog = []; }
  const pags = PAGINAS.map(([n, href, ic]) => [t(n), href, ic]).filter(([n]) => !q || semAcento(n).includes(k)).slice(0, q ? 4 : 8);
  itens = [];
  if (jog.length) grupos.push([t("Jogadores"), jog.map((j) => ({ href: `#/jogador/${encodeURIComponent(j.nome)}`, h: html`${avatar(j.nome, 32)}<span><b>${j.nome}</b><small>${j.rank ? "#" + n0(j.rank) + " · " : ""}${n0(j.fp)} FP</small></span>` }))]);
  // o pack tem só uma parte dos mapas: a última linha leva a mesma busca para o catálogo do mirror
  const noMirror = q ? [{ href: `#/mapas${qs({ fonte: "mirror", q })}`, h: html`<span class="ico-pag">${icone("busca", "ic")}</span><span style="min-width:0"><b>${t("Buscar no catálogo do mirror")}</b><small>“${q}”</small></span>` }] : [];
  if (achados.length || noMirror.length) grupos.push([t("Mapas"), [...achados.map((s) => ({ href: `#/mapas/${s.id}`, h: html`<span class="mini">${imgCapa(s, { w: 160, h: 90 })}</span><span style="min-width:0"><b>${s.t}</b><small>${s.a} · ${t("mapa de {0}", s.c)}</small></span><span class="dir">${faixaEstrelas(s)}</span>` })), ...noMirror]]);
  if (pags.length) grupos.push([t("Páginas"), pags.map(([n, href, ic]) => ({ href, h: html`<span class="ico-pag">${icone(ic, "ic")}</span><span><b>${n}</b></span>` }))]);
  let i = 0;
  res.innerHTML = grupos.length
    ? String(html`${grupos.map(([nome, lista]) => html`<div class="grupo">${nome}</div>${lista.map((it) => { itens.push(it); const idx = i++; return html`<a class="item" role="option" href="${it.href}" data-i="${idx}">${it.h}</a>`; })}`)}`)
    : String(html`<div class="vazio" style="padding:30px">${t("Nada com “{0}”.", q)}</div>`);
  marcado = 0;
  marcar();
}

function marcar() {
  res.querySelectorAll(".item").forEach((a) => {
    const on = Number(a.dataset.i) === marcado;
    a.classList.toggle("sel-k", on);
    a.setAttribute("aria-selected", String(on));
    if (on) a.scrollIntoView({ block: "nearest" });
  });
}

inp.addEventListener("input", debounce(buscar, 90));
inp.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { marcado = Math.min(itens.length - 1, marcado + 1); marcar(); e.preventDefault(); }
  else if (e.key === "ArrowUp") { marcado = Math.max(0, marcado - 1); marcar(); e.preventDefault(); }
  else if (e.key === "Enter" && itens[marcado]) { location.hash = itens[marcado].href; fecharBusca(); }
});
res.addEventListener("click", (e) => { if (e.target.closest(".item")) fecharBusca(); });
res.addEventListener("mousemove", (e) => {
  const a = e.target.closest(".item");
  if (a && Number(a.dataset.i) !== marcado) { marcado = Number(a.dataset.i); marcar(); }
});
veu.addEventListener("click", (e) => { if (e.target === veu) fecharBusca(); });
document.getElementById("abrirBusca").addEventListener("click", abrirBusca);
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); veu.classList.contains("aberta") ? fecharBusca() : abrirBusca(); }
  else if (e.key === "Escape" && veu.classList.contains("aberta")) fecharBusca();
  else if (e.key === "Escape" && gaveta.classList.contains("aberta")) fecharGaveta();
});

// ---------------------------------------------------------------- toast

let tt;
export function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove("on"), 2600);
}
window.__toast = toast;

// ---------------------------------------------------------------- idioma (barra de cima, gaveta e rodapé)

/** Um botão por língua, cada uma escrita na própria língua. */
const botoesLingua = (papel) => LINGUAS.map((l) => html`<button type="button" class="${papel === "menu" ? "lingua-item" : "pilula"} ${l.cod === lingua() ? "on" : ""}" data-l="${l.cod}" lang="${l.cod}"
  ${raw(papel === "menu" ? `role="menuitemradio" aria-checked="${l.cod === lingua()}"` : `aria-pressed="${l.cod === lingua()}"`)}>${l.nome}${papel === "menu" ? icone("check") : ""}</button>`);

function desenharLingua() {
  const atual = LINGUAS.find((l) => l.cod === lingua());
  document.getElementById("linguaTopo").innerHTML = String(html`<button class="btn-lingua" id="btnLingua" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="linguaMenu"
      aria-label="${t("Idioma")}: ${atual.nome}" title="${t("Idioma")}">${icone("idioma")}<span class="sigla" lang="${atual.cod}">${atual.sigla}</span></button>
    <div class="lingua-menu" id="linguaMenu" role="menu" aria-label="${t("Idioma")}" hidden>${botoesLingua("menu")}</div>`);
  const grupo = (id) => html`<div class="lingua-grupo" role="group" aria-labelledby="${id}"><span class="rot" id="${id}">${icone("idioma")}${t("Idioma")}</span><div class="pilulas">${botoesLingua("pilula")}</div></div>`;
  document.getElementById("gavetaLingua").innerHTML = String(grupo("rotLinguaGaveta"));
  document.getElementById("linguaRodape").innerHTML = String(grupo("rotLinguaRodape"));
}

const menuLingua = () => document.getElementById("linguaMenu");
function abrirMenuLingua(focar = 0) {
  const m = menuLingua();
  m.hidden = false;
  document.getElementById("btnLingua").setAttribute("aria-expanded", "true");
  const itens = [...m.querySelectorAll("[data-l]")];
  const i = focar === "atual" ? Math.max(0, itens.findIndex((b) => b.dataset.l === lingua())) : focar < 0 ? itens.length - 1 : 0;
  itens[i]?.focus();
}
function fecharMenuLingua(voltarFoco = false) {
  const m = menuLingua();
  if (!m || m.hidden) return;
  m.hidden = true;
  const b = document.getElementById("btnLingua");
  b.setAttribute("aria-expanded", "false");
  if (voltarFoco) b.focus();
}

async function escolherLingua(cod, origem) {
  fecharMenuLingua();
  if (cod === lingua()) return;
  await mudarLingua(cod);
  // devolve o foco ao mesmo lugar do seletor, já redesenhado
  const alvo = origem === "topo" ? document.getElementById("btnLingua") : document.querySelector(`#${origem} [data-l="${cod}"]`);
  alvo?.focus({ preventScroll: true });
}

document.getElementById("linguaTopo").addEventListener("click", (e) => {
  if (e.target.closest("#btnLingua")) {
    menuLingua().hidden ? abrirMenuLingua("atual") : fecharMenuLingua();
    return;
  }
  const b = e.target.closest("[data-l]");
  if (b) escolherLingua(b.dataset.l, "topo");
});
document.getElementById("linguaTopo").addEventListener("keydown", (e) => {
  const m = menuLingua();
  if (e.target.closest("#btnLingua") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
    e.preventDefault();
    abrirMenuLingua(e.key === "ArrowUp" ? -1 : "atual");
    return;
  }
  if (m.hidden) return;
  const itens = [...m.querySelectorAll("[data-l]")];
  const i = itens.indexOf(document.activeElement);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    itens[(i + (e.key === "ArrowDown" ? 1 : -1) + itens.length) % itens.length].focus();
  } else if (e.key === "Home" || e.key === "End") {
    e.preventDefault();
    itens[e.key === "Home" ? 0 : itens.length - 1].focus();
  } else if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    fecharMenuLingua(true);
  } else if (e.key === "Tab") fecharMenuLingua();
});
document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#linguaTopo")) fecharMenuLingua(); });
for (const id of ["gavetaLingua", "linguaRodape"]) {
  document.getElementById(id).addEventListener("click", (e) => {
    const b = e.target.closest("[data-l]");
    if (b) escolherLingua(b.dataset.l, id);
  });
}

/** Tudo o que está na tela passa para a língua nova: o HTML fixo, a barra, o rodapé e a página atual. */
window.addEventListener("fube:lingua", () => {
  traduzirDom();
  desenharLingua();
  desenharRodape();
  desenharConta();
  if (veu.classList.contains("aberta")) buscar();
  rotear({ forcar: true, y: window.scrollY });
});

// ---------------------------------------------------------------- começo

await carregar(linguaInicial());
traduzirDom();
desenharLingua();
desenharRodape();
window.addEventListener("hashchange", () => rotear());
desenharConta();
rotear();
