import { html, raw, th, esc, icone, n0, pct, avatar, data, ha, horas, corNota, glifoCubo, estiloArte } from "../base.js";
import { t } from "../i18n.js";
import * as api from "../api.js";
import { linhaJogada } from "../pecas.js";

export default async function perfil(el, { args }) {
  const nome = decodeURIComponent(args[0]);
  let j;
  try { j = await api.perfil(nome); } catch { j = undefined; }
  if (!j) {
    document.title = t("Jogador não encontrado no Fube");
    el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${j === undefined ? t("Não deu para abrir o perfil") : t("Ninguém com esse nome")}</h1><p>${t("Confira o nome de usuário ou busque na lista de jogadores.")}</p><a class="btn btn-prim" href="#/jogadores?q=${encodeURIComponent(nome)}">${icone("busca")} ${t("Buscar “{0}”", nome)}</a></div></div>`);
    return;
  }
  document.title = t("{0} no Fube", j.nome);
  const agora = api.agora();
  const meu = api.sessao()?.nome?.toLowerCase() === j.nome.toLowerCase();
  const capaSet = j.melhores[0] ? api.mapa(j.melhores[0].setId) : null;
  const prog = Math.round((j.nivelProgresso || 0) * 100);

  el.innerHTML = String(html`
  <section class="perfil-capa" style="${capaSet ? estiloArte(capaSet.id, "g") : ""}">
    <div class="wrap">${capaSet ? html`<p class="cab-credito">${t("Arte do melhor recorde:")} <a href="#/mapas/${capaSet.id}">${capaSet.t}</a></p>` : ""}</div>
  </section>
  <div class="wrap">
    <section class="perfil-cartao">
      ${avatar(j.nome, 128)}
      <div style="min-width:0">
        <h1>${j.nome}${j.online || meu ? html`<span class="etiqueta"><i></i>${meu ? t("você") : t("online")}</span>` : ""}</h1>
        <p class="desde">${t("No Fube desde {0}", data(j.entrou))}${j.visto && !j.online ? html` · ${t("visto {0}", ha(j.visto, agora))}` : ""}</p>
      </div>
      <div class="perfil-rank"><b class="num">${j.rank ? "#" + n0(j.rank) : "—"}</b><span>${t("ranking global")}</span></div>
    </section>
  </div>
  <div class="wrap pag" style="padding-top:4px">

    <section class="painel perfil-stats" aria-label="${t("Números")}">
      <div>
        <div class="nivel"><span class="cubo-n num" title="${t("nível")}">${n0(j.nivel)}</span><span class="barra" role="img" aria-label="${t("{0}% até o nível {1}", prog, j.nivel + 1)}"><i style="width:${prog}%"></i></span><small class="num">${t("{0}% até o {1}", prog, j.nivel + 1)}</small></div>
        <div class="valores num">
          <div><span class="rot-v">FP</span><b class="mint">${n0(j.fp)}</b></div>
          <div><span class="rot-v">${t("Precisão")}</span><b>${pct(j.precisao)}</b></div>
          <div><span class="rot-v">${t("Partidas")}</span><b>${n0(j.partidas)}</b></div>
          <div><span class="rot-v">${t("Tempo de jogo")}</span><b>${horas(j.tempo)}</b></div>
          <div><span class="rot-v">${t("Combo máximo")}</span><b>${n0(j.comboMax)}x</b></div>
          <div><span class="rot-v">${t("Pontos")}</span><b>${n0(j.pontos)}</b></div>
        </div>
        <div class="notas-cont">${["S+", "S", "A", "B", "C", "D"].map((g) => html`<div class="jcel ${j.notas[g] ? "" : "apagada"}" style="--c:${corNota(g)}"><span>${g}</span><b class="num">${j.notas[g]}</b></div>`)}</div>
      </div>
      <div>
        ${j.historico ? html`<span class="rot-v">${t("Posição nas últimas 12 semanas")}</span>${raw(grafico(j.historico))}` : html`<span class="rot-v">${t("Posição")}</span><p class="fraco" style="margin-top:8px;font-size:14.5px">${t("O gráfico aparece depois das primeiras semanas com recordes.")}</p>`}
        ${meu ? html`<div style="display:grid;gap:10px;margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"><p class="fraco" style="font-size:14px">${th("A foto do perfil é o <code>avatar.png</code> na pasta de dados do jogo.")}</p><button class="btn btn-sec" type="button" id="sair">${icone("sair")} ${t("Sair da conta")}</button></div>` : ""}
      </div>
    </section>

    <section aria-labelledby="tMelhores" style="display:grid;gap:10px">
      <div class="res-cab"><h2 id="tMelhores">${t("Melhores recordes")}</h2><span>${t("somam o FP, cada um vale 5% menos")}</span></div>
      <div class="lista-jogadas">
        ${j.melhores.length ? j.melhores.map((x, i) => linhaJogada(x, { peso: Math.pow(0.95, i), agora })) : html`<div class="vazio painel">${raw(glifoCubo())}<b>${t("Nenhum recorde ainda")}</b><span>${t("Os recordes aparecem aqui quando o jogo envia as partidas.")}</span></div>`}
      </div>
    </section>
    ${j.recentes.length ? html`<section aria-labelledby="tRecentes" style="display:grid;gap:10px;margin-top:10px">
      <div class="res-cab"><h2 id="tRecentes">${t("Partidas recentes")}</h2></div>
      <div class="lista-jogadas">${j.recentes.map((x) => linhaJogada(x, { agora }))}</div>
    </section>` : ""}
  </div>`);

  el.querySelector("#sair")?.addEventListener("click", () => {
    api.sair();
    window.__toast?.(t("Você saiu da conta."));
    location.hash = "#/";
  });
}

function grafico(hist) {
  const w = 300, h = 150, pad = 18;
  const max = Math.max(...hist), min = Math.min(...hist);
  const span = Math.max(1, max - min);
  const pts = hist.map((r, i) => [pad + (i / (hist.length - 1)) * (w - pad * 2), pad + ((r - min) / span) * (h - pad * 2)]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
  const area = d + `L${pts[pts.length - 1][0]} ${h - 4}L${pts[0][0]} ${h - 4}Z`;
  const ult = pts[pts.length - 1];
  return `<svg class="grafico" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t("Posição: de #{0} para #{1}", hist[0], hist[hist.length - 1]))}">
    <defs><linearGradient id="gGraf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3BE59A" stop-opacity=".22"/><stop offset="1" stop-color="#3BE59A" stop-opacity="0"/></linearGradient></defs>
    <path class="area" d="${area}"/><path class="lin" d="${d}"/>
    <rect x="${ult[0] - 4}" y="${ult[1] - 4}" width="8" height="8" rx="2" fill="#3BE59A"/>
    <text x="${pad}" y="12">#${hist[0]}</text><text x="${w - pad}" y="${Math.max(12, ult[1] - 10)}" text-anchor="end" style="fill:#EEF1F6">#${hist[hist.length - 1]}</text>
  </svg>`;
}
