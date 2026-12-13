import { html, raw, th, icone, n0, pct, avatar, params, qs, glifoCubo, JULG } from "../base.js";
import { t, tp, k } from "../i18n.js";
import * as api from "../api.js";
import { cabecalho, setDeCapa } from "../pecas.js";

const POR_PAG = 50;
const TIPOS = [["fp", "FP"], ["pontos", k("Pontos")]];

export default async function rankings(el, { busca }) {
  document.title = t("Ranking global do Fube");
  let p = params(busca);
  const tipoDe = (q) => (q.tipo === "pontos" ? "pontos" : "fp");
  el.innerHTML = String(html`
  ${cabecalho({
    titulo: t("Ranking global"),
    sub: t("FP (Fube Points) saem dos recordes. Valem mais nos mapas com mais estrelas, caem abaixo de 98% de precisão, e o frenesi aceso soma até 30%. Do melhor para o pior, cada recorde vale 5% menos que o anterior."),
    set: setDeCapa(1),
    abas: html`<span id="abas" style="display:contents"></span>`,
  })}
  <div class="wrap pag">
    <div id="corpo"></div>
  </div>`);
  const corpo = el.querySelector("#corpo");

  async function desenhar() {
    const tipo = tipoDe(p);
    el.querySelector("#abas").innerHTML = String(html`${TIPOS.map(([ch, n]) => html`<a href="#/rankings${qs({ tipo: ch === "fp" ? "" : ch })}" class="${ch === tipo ? "on" : ""}" ${raw(ch === tipo ? 'aria-current="page"' : "")}>${ch === "fp" ? n : t(n)}</a>`)}`);
    const pag = Math.max(1, parseInt(p.p || "1", 10) || 1);
    corpo.innerHTML = String(html`<p class="fraco">${t("Carregando…")}</p>`);
    let r;
    try { r = await api.ranking(tipo); } catch { corpo.innerHTML = String(html`<div class="vazio painel"><b>${t("Não deu para ler o ranking agora")}</b><span>${t("Tente de novo daqui a pouco.")}</span></div>`); return; }
    const lista = r.lista;
    if (!lista.length) {
      corpo.innerHTML = String(html`<div class="vazio painel">${raw(glifoCubo())}<b>${t("O ranking ainda está vazio")}</b><span>${t("O Fube Beta 1.0 acabou de sair e ninguém tem recorde ainda. Jogue um mapa com a sua conta e você entra aqui.")}</span><a class="btn btn-prim" href="#/baixar">${icone("baixar")} ${t("Baixar o Fube")}</a></div>`);
      return;
    }
    const eu = api.sessao()?.nome?.toLowerCase();
    const paginas = Math.max(1, Math.ceil(lista.length / POR_PAG));
    const atual = Math.min(pag, paginas);
    const fatia = lista.slice((atual - 1) * POR_PAG, atual * POR_PAG);
    const meu = eu ? lista.find((j) => j.nome.toLowerCase() === eu) : null;
    const corNota = { "S+": JULG[0].cor, S: JULG[1].cor, A: JULG[2].cor };

    corpo.innerHTML = String(html`
      <div class="res-cab" style="margin-bottom:6px"><h2>${tipo === "fp" ? t("Por FP") : t("Por pontos somados")}</h2>
        <span class="num">${tp(r.total, "{0} jogador|{0} jogadores")}${meu ? html` · ${th("você está em {0}", html`<a class="mint" href="#/jogador/${encodeURIComponent(meu.nome)}">#${n0(meu.rank)}</a>`)}` : ""}${paginas > 1 ? ` · ${t("página {0} de {1}", atual, paginas)}` : ""}</span></div>
      <div class="rolagem"><table class="tabela">
        <thead><tr><th>#</th><th>${t("Jogador")}</th><th class="d">${t("Precisão")}</th><th class="d some-cel">${t("Partidas")}</th>
          ${["S+", "S", "A"].map((g) => html`<th class="d jz some-cel" style="--c:${corNota[g]}">${g}</th>`)}
          <th class="d some-cel">${t("Nível")}</th><th class="d">${tipo === "fp" ? "FP" : t("Pontos")}</th></tr></thead>
        <tbody>${fatia.map((j) => html`<tr class="linha ${j.nome.toLowerCase() === eu ? "eu" : ""}" data-href="#/jogador/${encodeURIComponent(j.nome)}">
          <td class="pos num ${j.rank <= 3 ? "top" : ""}">#${j.rank}</td>
          <td><a class="jog" href="#/jogador/${encodeURIComponent(j.nome)}">${avatar(j.nome, 30)}${j.nome}${j.online ? html`<i class="luzinha" title="${t("online agora")}"></i>` : ""}</a></td>
          <td class="d num">${pct(j.precisao)}</td>
          <td class="d num fraco some-cel">${n0(j.partidas)}</td>
          ${["S+", "S", "A"].map((g) => html`<td class="d num some-cel" style="color:${j.notas[g] ? corNota[g] : "var(--text-3)"}">${j.notas[g]}</td>`)}
          <td class="d num fraco some-cel">${n0(j.nivel)}</td>
          <td class="d forte num">${tipo === "fp" ? n0(j.fp) : n0(j.pontos)}</td>
        </tr>`)}</tbody>
      </table></div>
      ${paginas > 1 ? html`<nav class="paginacao" aria-label="${t("Páginas")}">${Array.from({ length: paginas }, (_, i) => i + 1).map((n) =>
        n === atual ? html`<span class="on" aria-current="page">${n}</span>` : html`<a href="#/rankings${qs({ tipo: tipo === "fp" ? "" : tipo, p: n })}">${n}</a>`)}</nav>` : ""}`);
  }

  corpo.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  window.__mesmaRota = (b) => { p = params(b); desenhar(); };
  await desenhar();
}
