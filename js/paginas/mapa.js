import { html, raw, th, icone, n0, n1, n2, pct, pctx, corNivel, duracao, chipStatus, chipNota, avatar, janelas, JULG, params, ha, glifoCubo, estiloArte, cuboMini, fpDe, pontosMax, registrarArte } from "../base.js";
import { lerOsu } from "../osu.js";
import * as api from "../api.js";
import { linkNoJogo, textoMods } from "../pecas.js";
import { bandeira } from "../paises.js";
import { t, tp } from "../i18n.js";

export default async function mapa(el, { args, busca, ir }) {
  // os mapas do pack estão no site; os outros vêm do catálogo do mirror (catboy.best), na hora
  let set = api.mapa(args[0]);
  if (!set) {
    try {
      set = await api.setCatalogo(args[0]);
    } catch (e) {
      if (!(e instanceof api.ForaDoAr)) throw e;
      document.title = t("Catálogo do mirror fora do ar");
      el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${t("A busca no catálogo do mirror está fora do ar")}</h1><p>${t("Este mapa não está no pack inicial, e o site busca os outros no catboy.best, que não respondeu. Tente de novo daqui a pouco.")}</p><div class="vazio-acoes"><button class="btn btn-prim" type="button" id="denovo">${t("Tentar de novo")}</button><a class="btn btn-sec" href="#/mapas">${icone("mapas")} ${t("Ver os mapas")}</a></div></div></div>`);
      el.querySelector("#denovo").onclick = () => ir(location.hash);
      return;
    }
    registrarArte(set);
  }
  if (!set) {
    document.title = t("Mapa não encontrado no Fube");
    el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${t("Esse mapa não está aqui")}</h1><p>${t("Talvez ele tenha saído da lista. Busque pelo nome ou pelo artista.")}</p><a class="btn btn-prim" href="#/mapas">${icone("mapas")} ${t("Ver os mapas")}</a></div></div>`);
    return;
  }
  document.title = t("{0} de {1}, mapa 4K no Fube", set.t, set.a);
  const p = params(busca);
  let dif = set.d.find((d) => d.id === Number(p.d)) || set.d[set.d.length - 1];
  const nDif = set.d.length;
  const noJogo = linkNoJogo(set.id);
  // a frase inteira numa chave (o russo muda a forma com o número de dificuldades)
  const comoBaixa = noJogo
    ? (nDif === 1 ? t("Ou use o botão Baixar no Fube, lá em cima. Ele abre o jogo, se estiver fechado, e baixa o set inteiro.")
      : tp(nDif, "Ou use o botão Baixar no Fube, lá em cima. Ele abre o jogo, se estiver fechado, e baixa o set inteiro, com as {0} dificuldades."))
    : (nDif === 1 ? t("A busca de Mapas do jogo baixa o set inteiro.") : tp(nDif, "A busca de Mapas do jogo baixa o set inteiro, com as {0} dificuldades."));

  el.innerHTML = String(html`
  <section class="mapa-topo" style="${estiloArte(set.id, "g")}">
    <div class="wrap">
      <div class="mapa-esq">
        <a class="voltar" href="#/mapas">${icone("voltar")} ${t("Mapas")}</a>
        <div class="difs" id="difs" role="listbox" aria-label="${t("Dificuldades")}"></div>
        <div class="dif-atual" id="difAtual"></div>
        <h1>${set.t}</h1>
        <p class="art">${set.a}${set.tu && set.tu !== set.t ? html`<span class="un">${set.tu}${set.au && set.au !== set.a ? ` · ${set.au}` : ""}</span>` : ""}</p>
        <div class="mapa-quem">${chipStatus(set.s)}<span>${th("mapa de {0}", html`<b>${set.c}</b>`)}</span><span class="num">${tp(nDif, "{0} dificuldade 4K|{0} dificuldades 4K")}</span><span class="num mais-fraco">${t("set {0}", String(set.id))}</span>${set.catalogo ? html`<span class="mais-fraco">${t("do catálogo do mirror")}</span>` : ""}</div>
        <div class="mapa-acoes">
          ${noJogo
            ? html`<a class="btn btn-prim" href="${noJogo}" id="noJogo">${icone("baixar")} ${t("Baixar no Fube")}</a>
          <button class="btn btn-sec" type="button" id="copiar">${icone("copiar")} ${t("Copiar nome")}</button>`
            : html`<button class="btn btn-prim" type="button" id="copiar">${icone("copiar")} ${t("Copiar nome para buscar no jogo")}</button>
          <a class="btn btn-sec" href="#/baixar">${icone("baixar")} ${t("Baixar o Fube")}</a>`}
        </div>
        ${noJogo ? html`<p class="no-jogo" id="noJogoMsg" role="status" aria-live="polite"></p>` : ""}
      </div>
      <aside class="ficha" id="ficha" aria-label="${t("Números da dificuldade")}"></aside>
    </div>
  </section>

  <div class="wrap mapa-corpo">
    <div class="mapa-info3">
      <section class="painel"><div class="painel-cab"><h2>${t("Janelas de acerto")}</h2></div><div class="painel-corpo" id="janelas"></div></section>
      <section class="painel"><div class="painel-cab"><h2>${t("A dificuldade")}</h2></div><div class="painel-corpo" id="info"></div></section>
      <section class="painel"><div class="painel-cab"><h2>${t("Para jogar no Fube")}</h2></div><div class="painel-corpo">
        <div class="passos">${icone("cubo")} ${t("Menu")} ${icone("seta")} ${t("Mapas")} ${icone("seta")} ${t("busque o nome")} ${icone("seta")} <kbd class="kbd">Enter</kbd></div>
        <p class="fraco" style="font-size:14.5px">${comoBaixa} ${th("Na biblioteca, {0} {1} troca a dificuldade.", raw(`<kbd class="kbd">↑</kbd>`), raw(`<kbd class="kbd">↓</kbd>`))}</p>
        <button class="btn-txt" type="button" id="copiar2">${icone("copiar")} ${t("Copiar “{0}”", set.t.length > 30 ? set.t.slice(0, 28) + "…" : set.t)}</button>
      </div></section>
    </div>

    <section class="painel" aria-labelledby="placarTit">
      <div class="painel-cab"><h2 id="placarTit">${t("Placar")}</h2></div>
      <div id="placar"></div>
    </section>
  </div>`);

  const $ = (s) => el.querySelector(s);

  const copiar = async () => {
    try { await navigator.clipboard.writeText(set.t); window.__toast?.(t("Nome copiado. Cole na busca de Mapas do Fube.")); }
    catch { window.__toast?.(t("Não deu para copiar aqui.")); }
  };
  $("#copiar").onclick = copiar;
  $("#copiar2").onclick = copiar;

  // Baixar no Fube: o link fube:// abre o jogo (ou vai para a janela aberta). O site não sabe se deu certo;
  // se a página perde o foco, o jogo (ou a pergunta do navegador) abriu; sem isso em 3 s, o jogo não deve estar instalado.
  const msg = $("#noJogoMsg");
  if (msg) {
    let relogio = 0;
    const diz = (tipo, conteudo) => { msg.dataset.tipo = tipo; msg.innerHTML = String(conteudo); };
    const voltou = () => diz("foi", html`${icone("check")}<span>${th("O mapa foi para o Fube. O download aparece na tela <b>Baixar mapas</b> do jogo.")}</span>`);
    const saiu = () => { clearTimeout(relogio); window.addEventListener("focus", voltou, { once: true }); };
    $("#noJogo").addEventListener("click", () => {
      clearTimeout(relogio);
      window.removeEventListener("blur", saiu);
      window.removeEventListener("focus", voltou);
      diz("abrindo", html`${icone("info")}<span>${th("Abrindo o Fube… Se o navegador perguntar, escolha <b>Abrir</b>.")}</span>`);
      window.addEventListener("blur", saiu, { once: true });
      relogio = setTimeout(() => diz("nao", html`${icone("info")}<span>${t("Se nada abriu, instale o Fube neste PC primeiro (ele roda no Windows).")} <a href="#/baixar">${t("Baixar o Fube")}</a></span>`), 3000);
    });
  }

  const barra = (nome, val, max, txt, cor) =>
    html`<div class="barra-l"><span>${nome}</span><span class="trilho"><i style="width:${Math.max(2, Math.min(100, (val / max) * 100))}%;--c:${cor}"></i></span><b class="num">${txt}</b></div>`;

  // mapa do catálogo: o catboy não informa densidade nem pico, então a página lê o .osu da dificuldade
  // (as mesmas contas do jogo, em js/osu.js) e redesenha os números quando ele chega
  const contas = new Map();
  function carregarContas(d) {
    if (!contas.has(d.id)) {
      contas.set(d.id, api.osuDaDif(d.id).then((txt) => {
        if (!txt) return false;
        const c = lerOsu(txt);
        Object.assign(d, { od: c.od, hp: c.hp, n: c.n, h: c.h, len: c.len, bpm: c.bpm, nps: c.nps, pk: c.pk, osu: true });
        return true;
      }).catch(() => false));
    }
    return contas.get(d.id);
  }
  const semConta = (d) => set.catalogo && !d.osu;

  async function mostrar() {
    mostrarNumeros();
    if (semConta(dif)) {
      const d = dif;
      carregarContas(d).then((ok) => { if (d === dif) mostrarNumeros(ok ? "" : "falhou"); });
    }
    await mostrarPlacar();
  }

  function mostrarNumeros(estado = "") {
    const cor = corNivel(dif.st);
    const falta = semConta(dif) ? (estado === "falhou" ? "–" : "…") : null;
    $("#difs").innerHTML = String(html`${set.d.map((d) => html`<button type="button" role="option" class="dif ${d.id === dif.id ? "on" : ""}" aria-selected="${d.id === dif.id}" data-id="${d.id}" style="--c:${corNivel(d.st)}" title="${d.v} · ${n2(d.st)}★" aria-label="${d.v}, ${t("{0} estrelas", n2(d.st))}">${cuboMini(corNivel(d.st))}</button>`)}`);
    $("#difAtual").innerHTML = String(html`<span class="st num" style="--c:${cor}">${n2(dif.st)}★</span><span>${dif.v}</span>`);

    // n = todas as notas (as seguradas incluídas) e h = só as seguradas, como o jogo conta (Chart.Notes.Count e HoldCount)
    const pctSeg = dif.h / Math.max(1, dif.n);
    $("#ficha").innerHTML = String(html`
      <div class="ficha-nums">
        <div>${icone("relogio")}<span><b class="num">${duracao(dif.len)}</b><small>${t("duração")}</small></span></div>
        <div>${icone("metronomo")}<span><b class="num">${n0(dif.bpm)}</b><small>BPM</small></span></div>
        <div>${icone("pista")}<span><b class="num">${n0(dif.n)}</b><small>${t("notas")}</small></span></div>
        <div>${icone("segurada")}<span><b class="num">${pctSeg >= 0.01 ? pctx(Math.round(pctSeg * 100) / 100) : "0"}</b><small>${t("seguradas")}</small></span></div>
      </div>
      <div class="barras">
        ${barra(t("Precisão (OD)"), dif.od, 10, n1(dif.od), "var(--text)")}
        ${barra(t("Vida (HP)"), dif.hp, 10, n1(dif.hp), "var(--text)")}
        ${barra(t("Notas/seg."), dif.nps, 24, falta || n1(dif.nps), "var(--text)")}
        ${barra(t("Pico"), dif.pk, 40, falta || n0(dif.pk), "var(--text)")}
        ${barra(t("Estrelas"), dif.st, 10, n2(dif.st), cor)}
      </div>`);

    const jan = janelas(dif.od, dif.st);
    const maxJ = jan.ms[5];
    $("#janelas").innerHTML = String(html`<div class="janelas">${JULG.map((j, i) => html`<div class="janela" style="--c:${j.cor}"><span style="color:${j.cor}">${j.nome}</span><span class="bar"><i style="width:${(jan.ms[i] / maxJ) * 100}%"></i></span><b class="num">${t("±{0} ms", n0(Math.floor(jan.ms[i])))}</b></div>`)}</div>
      <p class="fraco" style="font-size:14px">${jan.ease >= 0.5 ? html`<span class="mint">${t("Janelas maiores:")}</span> ${t("este mapa é fácil, então as janelas ficam maiores, principalmente a do FLAWLESS.")}` : t("Quanto maior a OD, menores as janelas.")}</p>`);

    // pontos máximos: cada segurada julga o começo e o fim, então são n + h julgamentos (Chart.JudgementCount)
    $("#info").innerHTML = String(html`<div class="linhas-info">
      <div><span>${t("Dificuldade")}</span><b>${dif.v}</b></div>
      <div><span>${t("Densidade")}</span><b class="num">${falta || t("{0} média · {1} pico", n1(dif.nps), n0(dif.pk))}</b></div>
      <div><span>${t("Notas e seguradas")}</span><b class="num">${n0(dif.n)} · ${n0(dif.h)}</b></div>
      <div><span>${t("FP com 98% e frenesi")}</span><b class="num mint">${n0(fpDe(dif.st, 0.98, 1))} FP</b></div>
      <div><span>${t("FP com 100% e frenesi")}</span><b class="num">${n0(fpDe(dif.st, 1, 1))} FP</b></div>
      <div><span>${t("Pontos máximos")}</span><b class="num">${n0(pontosMax(dif.n + dif.h))}</b></div>
    </div>
    ${set.catalogo ? html`<p class="fraco nota-fonte">${t("As estrelas vêm do catálogo do mirror. O Fube usa essas mesmas estrelas depois de baixar o mapa, e o FP desta página é calculado a partir delas.")}${estado === "falhou" ? " " + t("Não deu para ler o arquivo desta dificuldade, então densidade e pico ficam de fora.") : ""}</p>` : ""}`);
  }

  async function mostrarPlacar() {
    $("#placarTit").textContent = `${t("Placar")} · ${dif.v}`;
    $("#placar").innerHTML = String(html`<p class="fraco" style="padding:18px">${t("Carregando…")}</p>`);
    let lista = [];
    try { lista = await api.placar(set, dif); } catch { lista = null; }
    const eu = api.sessao()?.nome?.toLowerCase();
    if (lista === null) {
      $("#placar").innerHTML = String(html`<div class="vazio"><b>${t("Não deu para ler o placar agora")}</b><span>${t("Confira a sua internet e tente de novo. Se a internet estiver normal, o servidor pode estar fora do ar.")}</span><span class="vazio-acoes"><button class="btn btn-sec" type="button" data-denovo>${t("Tentar de novo")}</button></span></div>`);
      $("#placar [data-denovo]").onclick = () => mostrarPlacar();
    } else if (!lista.length) {
      $("#placar").innerHTML = String(html`<div class="vazio">${raw(glifoCubo())}<b>${t("Ninguém jogou esta ainda")}</b><span>${t("Quem jogar esta dificuldade com a conta aparece aqui.")}</span><span class="vazio-acoes"><a class="btn btn-sec" href="#/baixar">${icone("baixar")} ${t("Baixar o Fube")}</a></span></div>`);
    } else {
      const agora = api.agora();
      const [um] = lista;
      $("#placar").innerHTML = String(html`
      <div class="placar-topo">
        <span class="pos1 num">#1</span>
        ${avatar(um.jogador, 52)}
        <span class="quem"><b>${bandeira(um.pais)}<a href="#/jogador/${encodeURIComponent(um.jogador)}">${um.jogador}</a></b><small>${ha(um.quando, agora)}${um.mods ? html` · ${textoMods(um.mods)}` : ""}</small></span>
        <div class="vals num">
          <div><span class="rot-v">${t("Pontos")}</span><b>${n0(um.pontos)}</b></div>
          <div><span class="rot-v">${t("Precisão")}</span><b>${pct(um.precisao)}</b></div>
          <div><span class="rot-v">${t("Combo")}</span><b>${n0(um.combo)}x</b></div>
          <div><span class="rot-v">FP</span><b class="mint">${n0(um.fp)}</b></div>
          ${chipNota(um.nota, true)}
        </div>
      </div>
      <div class="rolagem placar-tab"><table class="tabela">
        <thead><tr><th>#</th><th>${t("Jogador")}</th><th>${t("Nota")}</th><th class="d">${t("Pontos")}</th><th class="d">${t("Precisão")}</th><th class="d some-cel">${t("Combo")}</th>
          <th class="some-cel">${t("Mods")}</th><th class="d">FP</th><th class="d some-cel">${t("Quando")}</th></tr></thead>
        <tbody>${lista.slice(0, 50).map((j) => html`<tr class="linha ${j.jogador.toLowerCase() === eu ? "eu" : ""}" data-href="#/jogador/${encodeURIComponent(j.jogador)}">
          <td class="pos num ${j.rank <= 3 ? "top" : ""}">${j.rank}</td>
          <td><a class="jog" href="#/jogador/${encodeURIComponent(j.jogador)}">${avatar(j.jogador, 28)}${bandeira(j.pais)}${j.jogador}</a></td>
          <td>${chipNota(j.nota)}</td>
          <td class="d num">${n0(j.pontos)}</td>
          <td class="d num">${pct(j.precisao)}</td>
          <td class="d num some-cel">${n0(j.combo)}x</td>
          <td class="some-cel">${textoMods(j.mods) || html`<span class="fraco">—</span>`}</td>
          <td class="d forte num">${n0(j.fp)}</td>
          <td class="d fraco some-cel">${ha(j.quando, agora)}</td>
        </tr>`)}</tbody></table></div>`);
    }
  }

  $("#difs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    dif = set.d.find((d) => d.id === Number(b.dataset.id));
    history.replaceState(null, "", `#/mapas/${set.id}?d=${dif.id}`);
    mostrar();
  });
  el.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  window.__mesmaRota = (b) => {
    const d = set.d.find((x) => x.id === Number(params(b).d));
    if (d && d !== dif) { dif = d; mostrar(); }
  };
  await mostrar();
}
