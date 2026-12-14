import { html, raw, icone, n0, pct, avatar, ha, params, qs, debounce, glifoCubo } from "../base.js";
import { t, tp } from "../i18n.js";
import * as api from "../api.js";
import { cabecalho, setDeCapa } from "../pecas.js";
import { bandeira } from "../paises.js";

export default async function jogadores(el, { busca }) {
  document.title = t("Jogadores do Fube");
  let q = params(busca).q || "";
  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Jogadores"), sub: t("Busque um jogador pelo nome de usuário para ver a posição, o FP, a precisão, as notas e os melhores recordes."), set: setDeCapa(2) })}
  <div class="wrap pag">
    <div class="painel filtro-painel">
      <label class="busca-grande">
        ${icone("busca")}
        <span class="sr">${t("Nome de usuário")}</span>
        <input id="q" type="search" placeholder="${t("Nome de usuário (um pedaço serve)")}" autocomplete="off" spellcheck="false" value="${q}">
        <span class="conta num" id="conta"></span>
      </label>
    </div>
    <div class="res-cab"><h2 id="titulo"></h2></div>
    <div id="res"></div>
  </div>`);
  const $ = (s) => el.querySelector(s);
  const inp = $("#q");

  async function desenhar() {
    let lista;
    try { lista = await api.buscarJogadores(q); } catch { $("#res").innerHTML = String(html`<div class="vazio painel"><b>${t("Não deu para buscar agora")}</b><span>${t("Confira a sua internet e tente de novo. Se a internet estiver normal, o servidor pode estar fora do ar.")}</span><span class="vazio-acoes"><button class="btn btn-sec" type="button" data-denovo>${t("Tentar de novo")}</button></span></div>`); return; }
    if (!q) lista = [...lista].sort((a, b) => (a.rank || 1e9) - (b.rank || 1e9));
    $("#titulo").textContent = q ? t("Resultados para “{0}”", q) : t("Todos, pela posição");
    $("#conta").textContent = tp(lista.length, "{0} jogador|{0} jogadores");
    const agora = api.agora();
    $("#res").innerHTML = lista.length
      ? String(html`<div class="rolagem"><table class="tabela">
        <thead><tr><th>#</th><th>${t("Jogador")}</th><th class="d">${t("Precisão")}</th><th class="d some-cel">${t("Recordes")}</th><th class="d some-cel">${t("Entrou")}</th><th class="d">FP</th></tr></thead>
        <tbody>${lista.slice(0, 60).map((j) => html`<tr class="linha" data-href="#/jogador/${encodeURIComponent(j.nome)}">
          <td class="pos num ${j.rank && j.rank <= 3 ? "top" : ""}">${j.rank ? "#" + n0(j.rank) : "—"}</td>
          <td><a class="jog" href="#/jogador/${encodeURIComponent(j.nome)}">${avatar(j.nome, 30)}${bandeira(j.pais)}${j.nome}${j.online ? html`<i class="luzinha" title="${t("online agora")}"></i>` : ""}</a></td>
          <td class="d num">${j.precisao ? pct(j.precisao) : "—"}</td>
          <td class="d num fraco some-cel">${j.recordes ? n0(j.recordes) : "—"}</td>
          <td class="d fraco some-cel">${j.entrou ? ha(j.entrou, agora) : "—"}</td>
          <td class="d forte num">${n0(j.fp)}</td>
        </tr>`)}</tbody></table></div>
        ${lista.length > 60 ? html`<p class="fraco" style="margin-top:12px;font-size:14px">${t("Mostrando {0} de {1}. Digite mais do nome para afunilar.", n0(60), n0(lista.length))}</p>` : ""}`)
      : q
        ? String(html`<div class="vazio painel">${raw(glifoCubo())}<b>${t("Ninguém com “{0}”", q)}</b><span>${t("Confira o nome. Um pedaço dele também serve.")}</span></div>`)
        : String(html`<div class="vazio painel">${raw(glifoCubo())}<b>${t("Ainda não há jogadores")}</b><span>${t("As contas aparecem aqui assim que alguém cria uma, no jogo ou no site.")}</span><a class="btn btn-sec" href="#/criar-conta">${t("Criar conta")}</a></div>`);
  }

  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-denovo]")) { desenhar(); return; }
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  inp.addEventListener("input", debounce(() => {
    q = inp.value.trim();
    history.replaceState(null, "", "#/jogadores" + qs({ q }));
    desenhar();
  }, 120));
  window.__mesmaRota = (b) => { q = params(b).q || ""; inp.value = q; desenhar(); };
  desenhar(); // a página aparece na hora, e a lista entra quando o servidor responder
  setTimeout(() => { if (matchMedia("(min-width: 700px)").matches) inp.focus({ preventScroll: true }); }, 60);
}
