import { html, raw, th, icone, n0, pct, avatar, params, qs, glifoCubo } from "../base.js";
import { t, tp } from "../i18n.js";
import * as api from "../api.js";
import { cabecalho, setDeCapa } from "../pecas.js";
import { bandeira } from "../paises.js";

const POR_PAG = 50;

export default async function rankings(el, { busca }) {
  document.title = t("Ranking global do Fube");
  let p = params(busca);
  el.innerHTML = String(html`
  ${cabecalho({
    titulo: t("Ranking global"),
    sub: t("O ranking global ordena os jogadores pelo FP total. FP (Fube Points) é quanto cada recorde feito com a conta vale: mais estrelas e mais precisão dão mais FP, o frenesi aceso aumenta o FP em até 30%, e cada mod multiplica o FP. O FP total soma os recordes do melhor para o pior, e cada um vale 5% menos que o anterior."),
    set: setDeCapa(1),
  })}
  <div class="wrap pag">
    <div id="corpo"></div>
  </div>`);
  const corpo = el.querySelector("#corpo");

  async function desenhar() {
    const pag = Math.max(1, parseInt(p.p || "1", 10) || 1);
    corpo.innerHTML = String(html`<p class="fraco">${t("Carregando…")}</p>`);
    let r;
    try { r = await api.ranking(); } catch { corpo.innerHTML = String(html`<div class="vazio painel"><b>${t("Não deu para ler o ranking agora")}</b><span>${t("Confira a sua internet e tente de novo. Se a internet estiver normal, o servidor pode estar fora do ar.")}</span><span class="vazio-acoes"><button class="btn btn-sec" type="button" data-denovo>${t("Tentar de novo")}</button></span></div>`); return; }
    const lista = r.lista;
    if (!lista.length) {
      corpo.innerHTML = String(html`<div class="vazio painel">${raw(glifoCubo())}<b>${t("O ranking ainda está vazio")}</b><span>${t("Ninguém tem recorde ainda. Jogue um mapa com a sua conta e você entra aqui.")}</span><a class="btn btn-prim" href="#/baixar">${icone("baixar")} ${t("Baixar o Fube")}</a></div>`);
      return;
    }
    const eu = api.sessao()?.nome?.toLowerCase();
    const paginas = Math.max(1, Math.ceil(lista.length / POR_PAG));
    const atual = Math.min(pag, paginas);
    const fatia = lista.slice((atual - 1) * POR_PAG, atual * POR_PAG);
    const meu = eu ? lista.find((j) => j.nome.toLowerCase() === eu) : null;

    corpo.innerHTML = String(html`
      <div class="res-cab" style="margin-bottom:6px"><h2>${t("Por FP")}</h2>
        <span class="num">${tp(r.total, "{0} jogador|{0} jogadores")}${meu ? html` · ${th("você está em {0}", html`<a class="mint" href="#/jogador/${encodeURIComponent(meu.nome)}">#${n0(meu.rank)}</a>`)}` : ""}${paginas > 1 ? ` · ${t("página {0} de {1}", atual, paginas)}` : ""}</span></div>
      <div class="rolagem"><table class="tabela">
        <thead><tr><th>#</th><th>${t("Jogador")}</th><th class="d">${t("Precisão")}</th><th class="d some-cel">${t("Recordes")}</th><th class="d">FP</th></tr></thead>
        <tbody>${fatia.map((j) => html`<tr class="linha ${j.nome.toLowerCase() === eu ? "eu" : ""}" data-href="#/jogador/${encodeURIComponent(j.nome)}">
          <td class="pos num ${j.rank <= 3 ? "top" : ""}">#${j.rank}</td>
          <td><a class="jog" href="#/jogador/${encodeURIComponent(j.nome)}">${avatar(j.nome, 30)}${bandeira(j.pais)}${j.nome}</a></td>
          <td class="d num">${pct(j.precisao)}</td>
          <td class="d num fraco some-cel">${n0(j.recordes)}</td>
          <td class="d forte num">${n0(j.fp)}</td>
        </tr>`)}</tbody>
      </table></div>
      ${r.total > lista.length ? html`<p class="fraco" style="margin-top:12px;font-size:14px">${t("A lista mostra os {0} primeiros.", n0(lista.length))}</p>` : ""}
      ${paginas > 1 ? html`<nav class="paginacao" aria-label="${t("Páginas")}">${Array.from({ length: paginas }, (_, i) => i + 1).map((n) =>
        n === atual ? html`<span class="on" aria-current="page">${n}</span>` : html`<a href="#/rankings${qs({ p: n })}">${n}</a>`)}</nav>` : ""}`);
  }

  corpo.addEventListener("click", (e) => {
    if (e.target.closest("[data-denovo]")) { desenhar(); return; }
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  window.__mesmaRota = (b) => { p = params(b); desenhar(); };
  desenhar(); // a página aparece na hora, com "Carregando…" no lugar da tabela
}
