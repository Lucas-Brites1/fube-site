import { html, raw, th, icone, n0, pct, avatar, data, corNota, glifoCubo, estiloArte } from "../base.js";
import { t } from "../i18n.js";
import * as api from "../api.js";
import { linhaJogada } from "../pecas.js";
import { bandeira } from "../paises.js";

export default async function perfil(el, { args }) {
  const nome = decodeURIComponent(args[0]);
  let j;
  try { j = await api.perfil(nome); } catch { j = undefined; }
  if (j === undefined) {
    // o servidor não respondeu: o nome pode existir, então a página oferece tentar de novo em vez de dizer que não há ninguém
    document.title = t("Não deu para abrir o perfil");
    el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${t("Não deu para abrir o perfil")}</h1><p>${t("Confira a sua internet e tente de novo. Se a internet estiver normal, o servidor pode estar fora do ar.")}</p><div class="vazio-acoes"><button class="btn btn-prim" type="button" data-denovo>${t("Tentar de novo")}</button><a class="btn btn-sec" href="#/jogadores">${t("Ver os jogadores")}</a></div></div></div>`);
    el.querySelector("[data-denovo]").onclick = () => perfil(el, { args });
    return;
  }
  if (!j) {
    document.title = t("Jogador não encontrado no Fube");
    el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${t("Ninguém com esse nome")}</h1><p>${t("Confira o nome de usuário ou busque na lista de jogadores.")}</p><a class="btn btn-prim" href="#/jogadores?q=${encodeURIComponent(nome)}">${icone("busca")} ${t("Buscar “{0}”", nome)}</a></div></div>`);
    return;
  }
  document.title = t("{0} no Fube", j.nome);
  const agora = api.agora();
  const meu = api.sessao()?.nome?.toLowerCase() === j.nome.toLowerCase();
  const capaSet = j.melhores.map((x) => api.mapa(x.setId)).find(Boolean) || null;
  const posicao = j.rank ? t("#{0} no ranking global. Jogadores com recorde: {1}.", n0(j.rank), n0(j.jogadores))
    : j.recordes ? t("Fora dos {0} primeiros do ranking.", n0(100)) : t("Entra no ranking com o primeiro recorde feito com a conta.");

  el.innerHTML = String(html`
  <section class="perfil-capa" style="${capaSet ? estiloArte(capaSet.id, "g") : ""}">
    <div class="wrap">${capaSet ? html`<p class="cab-credito">${t("Arte do melhor recorde:")} <a href="#/mapas/${capaSet.id}">${capaSet.t}</a></p>` : ""}</div>
  </section>
  <div class="wrap">
    <section class="perfil-cartao">
      ${avatar(j.nome, 128)}
      <div style="min-width:0">
        <h1>${bandeira(j.pais)}${j.nome}${meu ? html`<span class="etiqueta"><i></i>${t("você")}</span>` : ""}</h1>
        <p class="desde">${t("No Fube desde {0}", data(j.entrou))}</p>
      </div>
      <div class="perfil-rank"><b class="num">${j.rank ? "#" + n0(j.rank) : "—"}</b><span>${t("ranking global")}</span></div>
    </section>
  </div>
  <div class="wrap pag" style="padding-top:4px">

    <section class="painel perfil-stats" aria-label="${t("Números")}">
      <div>
        <div class="valores num">
          <div><span class="rot-v">FP</span><b class="mint">${n0(j.fp)}</b></div>
          <div><span class="rot-v">${t("Precisão")}</span><b>${pct(j.precisao)}</b></div>
          <div><span class="rot-v">${t("Recordes")}</span><b>${n0(j.recordes)}</b></div>
          <div><span class="rot-v">${t("Combo máximo")}</span><b>${n0(j.comboMax)}x</b></div>
          <div><span class="rot-v">${t("Pontos")}</span><b>${n0(j.pontos)}</b></div>
        </div>
        <div class="notas-cont">${["S+", "S", "A", "B", "C", "D"].map((g) => html`<div class="jcel ${j.notas[g] ? "" : "apagada"}" style="--c:${corNota(g)}"><span>${g}</span><b class="num">${j.notas[g]}</b></div>`)}</div>
      </div>
      <div>
        <span class="rot-v">${t("Posição")}</span><p class="fraco" style="margin-top:8px;font-size:14.5px">${posicao}</p>
        ${meu ? html`<div style="display:grid;gap:10px;margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"><p class="fraco" style="font-size:14px">${th("A foto do perfil é o <code>avatar.png</code> na pasta de dados do jogo.")}</p><a class="btn btn-sec" href="#/conta">${t("Trocar o país")}</a><button class="btn btn-sec" type="button" id="sair">${icone("sair")} ${t("Sair da conta")}</button></div>` : ""}
      </div>
    </section>

    <section aria-labelledby="tMelhores" style="display:grid;gap:10px">
      <div class="res-cab"><h2 id="tMelhores">${t("Melhores recordes")}</h2><span>${t("somados no FP total, cada um valendo 5% menos que o anterior")}</span></div>
      <div class="lista-jogadas">
        ${j.melhores.length ? j.melhores.slice(0, 50).map((x, i) => linhaJogada(x, { peso: Math.pow(0.95, i), agora })) : html`<div class="vazio painel">${raw(glifoCubo())}<b>${t("Nenhum recorde ainda")}</b><span>${t("Os recordes aparecem aqui quando o jogo envia as partidas.")}</span></div>`}
      </div>
    </section>
    ${j.recentes.length > 1 ? html`<section aria-labelledby="tRecentes" style="display:grid;gap:10px;margin-top:10px">
      <div class="res-cab"><h2 id="tRecentes">${t("Recordes recentes")}</h2></div>
      <div class="lista-jogadas">${j.recentes.map((x) => linhaJogada(x, { agora }))}</div>
    </section>` : ""}
  </div>`);

  el.querySelector("#sair")?.addEventListener("click", () => {
    api.sair();
    window.__toast?.(t("Você saiu da conta."));
    location.hash = "#/";
  });
}
