import { html, raw, th, icone, n0, n1, corNivel, STATUS, STATUS_MIRROR, params, qs, glifoCubo, comparar, registrarArte } from "../base.js";
import { t, tp, k } from "../i18n.js";
import * as api from "../api.js";
import { cartaoMapa, cabecalho, setDeCapa } from "../pecas.js";

// [chave na URL, nome, ícone, sentido] (nome e sentido são chaves de tradução)
const ORDENS = [
  ["novos", k("Mais novos")],
  ["estrelas", k("Estrelas"), "sobe", k("da mais fácil para a mais difícil")],
  ["estrelas-desc", k("Estrelas"), "desce", k("da mais difícil para a mais fácil")],
  ["titulo", k("Título")],
  ["artista", k("Artista")],
  ["bpm", k("BPM")],
  ["duracao", k("Duração")],
];
const nomeOrdem = ([, n, , dir]) => (dir ? `${t(n)}, ${t(dir)}` : t(n));
const POR_VEZ = 24;
const semAcento = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// nomes dos filtros de status do catálogo, na ordem da tela Baixar mapas do jogo
// No catálogo, sem status escolhido, a lista abre nos ranqueados e uma busca procura em todos os status: um mapa
// loved ou graveyard (como "Captain Jack") não aparece entre os ranqueados. Quem clica num status fica com ele.
const statusPadrao = (q) => (q ? "todos" : "ranked");
const NOME_STATUS_CATALOGO = { ranked: () => STATUS.ranked.plural, loved: () => STATUS_MIRROR.loved.plural, qualified: () => STATUS_MIRROR.qualified.plural, todos: () => t("Todos") };

// a última busca no catálogo fica guardada: voltar de um mapa mostra a mesma lista, sem buscar de novo
let ultimaBusca = null; // { chave, sets, proximo, fim }

export default async function mapas(el, { busca }) {
  document.title = t("Mapas 4K do Fube");
  const todos = api.mapas();
  const textoDe = new Map(todos.map((s) => [s.id, semAcento(`${s.t} ${s.a} ${s.c} ${s.tu} ${s.au} ${s.d.map((d) => d.v).join(" ")}`)]));
  const capa = setDeCapa(0);
  let est = ler(params(busca));
  let mostrando = POR_VEZ;

  function ler(p) {
    const mirror = p.fonte === "mirror";
    const escolhido = mirror && api.STATUS_DO_CATALOGO.includes(p.s);
    return {
      fonte: mirror ? "mirror" : "pack",
      q: p.q || "",
      s: mirror ? (escolhido ? p.s : statusPadrao(p.q)) : (["ranked", "pending", "wip"].includes(p.s) ? p.s : "todos"),
      sEscolhido: escolhido,
      min: clamp(parseFloat(p.min ?? "0"), 0, 10),
      max: clamp(parseFloat(p.max ?? "10"), 0, 10),
      ordem: ORDENS.some(([ch]) => ch === p.ordem) ? p.ordem : "novos",
    };
  }

  const SUB = {
    pack: () => th("Estes são os mapas do <b>pack inicial</b>, mapas 4K da comunidade escolhidos para começar. Cada dificuldade tem estrelas, cor de nível e FP. No jogo, busque o nome em <b>Mapas</b> e aperte Enter."),
    mirror: () => th("O <b>catálogo do mirror</b> tem os mapas 4K da comunidade que o Fube consegue baixar pelo mirror, o servidor de onde o jogo baixa os mapas. Esta aba busca na hora no catboy.best, o mesmo catálogo que o mirror consulta. No jogo, busque o nome em <b>Mapas</b> e aperte Enter."),
  };
  const abas = html`<a href="#/mapas" data-fonte="pack">${t("Pack inicial")}<span class="n num">${n0(todos.length)}</span></a><a href="#/mapas?fonte=mirror" data-fonte="mirror">${t("Catálogo do mirror")}</a>`;

  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Mapas"), sub: SUB[est.fonte](), set: capa, abas })}
  <div class="wrap pag">
    <div class="painel filtro-painel">
      <label class="busca-grande">
        ${icone("busca")}
        <span class="sr">${t("Buscar mapas")}</span>
        <input id="q" type="search" autocomplete="off" spellcheck="false" value="${est.q}">
        <span class="conta num" id="conta"></span>
      </label>
      <div class="filtro-linha"><span class="rot" id="rStatus">${t("Status")}</span><div class="pilulas" id="abas" role="group" aria-labelledby="rStatus"></div></div>
      <div class="filtro-linha" id="linhaEstrelas"><span class="rot">${t("Estrelas")}</span>
        <div class="regua">
          <div class="regua-trilho">
            <div class="regua-hist" id="hist" aria-hidden="true"></div>
            <div class="regua-base"></div>
            <input id="min" type="range" min="0" max="10" step="0.5" value="${est.min}" aria-label="${t("Estrelas, mínimo")}">
            <input id="max" type="range" min="0" max="10" step="0.5" value="${est.max}" aria-label="${t("Estrelas, máximo")}">
          </div>
          <span class="val num" id="faixa"></span>
        </div>
      </div>
      <div class="filtro-linha" id="linhaOrdem"><span class="rot" id="rOrdem">${t("Ordenar")}</span><div class="ordens" id="ordens" role="group" aria-labelledby="rOrdem">${ORDENS.map((o) => { const [ch, n, ic, dir] = o; return html`<button type="button" data-o="${ch}" aria-pressed="${ch === est.ordem}" class="${ch === est.ordem ? "on" : ""}" ${dir ? html`aria-label="${nomeOrdem(o)}" title="${nomeOrdem(o)}"` : ""}>${t(n)}${ic ? icone(ic) : ""}</button>`; })}</div></div>
      <p class="fonte-nota" id="notaMirror">${icone("info")}<span>${t("As estrelas e o status desta lista são os do osu!, copiados pelo catálogo do mirror. O Fube usa essas mesmas estrelas quando baixa o mapa pelo mirror. O FP e os outros números de cada dificuldade aparecem quando você abre o mapa.")}</span></p>
    </div>
    <div class="res-cab"><h2 id="resTit">${t("Mapas")}</h2><span id="resSub"></span></div>
    <div id="grade" class="grade-mapas" aria-live="polite"></div>
    <div class="mais"><button id="mais" class="btn btn-sec" type="button">${t("Mostrar mais")}</button></div>
  </div>`);

  const $ = (s) => el.querySelector(s);
  const inpQ = $("#q"), inpMin = $("#min"), inpMax = $("#max");

  // ------------------------------------------------------------ as duas fontes

  function arrumarFonte() {
    const mirror = est.fonte === "mirror";
    el.querySelectorAll(".cab .abas a").forEach((a) => {
      const on = a.dataset.fonte === est.fonte;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const sub = $(".cab .sub");
    if (sub) sub.innerHTML = String(SUB[est.fonte]());
    inpQ.placeholder = mirror ? t("Título, artista ou mapeador") : t("Título, artista, mapeador ou dificuldade");
    $("#linhaEstrelas").hidden = mirror;
    $("#linhaOrdem").hidden = mirror;
    $("#notaMirror").hidden = !mirror;
  }

  function desenhar(reiniciar = true) {
    arrumarFonte();
    if (est.fonte === "mirror") desenharMirror(reiniciar);
    else desenharPack(reiniciar);
  }

  // ------------------------------------------------------------ pack inicial (filtra no navegador)

  function passaTexto(s) {
    if (!est.q) return true;
    const k = semAcento(est.q).split(/\s+/).filter(Boolean);
    const t = textoDe.get(s.id);
    return k.every((w) => t.includes(w));
  }
  const passaStatus = (s) => est.s === "todos" || s.s === est.s;
  const passaEstrelas = (s) => s.d.some((d) => d.st >= est.min - 1e-9 && d.st <= est.max + (est.max >= 10 ? 99 : 1e-9));

  function ordenar(l) {
    const topo = (s) => s.d[s.d.length - 1];
    const f = {
      novos: (a, b) => b.id - a.id,
      estrelas: (a, b) => topo(a).st - topo(b).st,
      "estrelas-desc": (a, b) => topo(b).st - topo(a).st,
      titulo: (a, b) => comparar(a.t, b.t),
      artista: (a, b) => comparar(a.a, b.a),
      bpm: (a, b) => topo(b).bpm - topo(a).bpm,
      duracao: (a, b) => topo(b).len - topo(a).len,
    }[est.ordem];
    return l.sort(f);
  }

  function desenharPack(reiniciar) {
    if (reiniciar) mostrando = POR_VEZ;
    const porTexto = todos.filter(passaTexto);
    // status com contagem (respeitam busca e estrelas)
    const comEstrelas = porTexto.filter(passaEstrelas);
    const cont = { todos: comEstrelas.length };
    for (const ch of Object.keys(STATUS)) cont[ch] = comEstrelas.filter((s) => s.s === ch).length;
    $("#abas").innerHTML = String(html`${[["todos", t("Todos")], ...Object.entries(STATUS).map(([ch, v]) => [ch, v.plural])].map(([ch, n]) =>
      html`<button type="button" data-s="${ch}" class="pilula ${est.s === ch ? "on" : ""}" aria-pressed="${est.s === ch}">${n}<span class="n num">${n0(cont[ch])}</span></button>`)}`);
    // histograma das dificuldades por meia estrela (da busca e do status)
    const bins = new Array(20).fill(0);
    for (const s of porTexto.filter(passaStatus)) for (const d of s.d) bins[Math.min(19, Math.floor(d.st * 2))]++;
    const maxB = Math.max(1, ...bins);
    $("#hist").innerHTML = bins.map((b, i) => {
      const st = i / 2 + 0.25;
      const fora = st < est.min || st > est.max + (est.max >= 10 ? 99 : 0);
      return `<i class="${fora ? "fora" : ""}" style="height:${b ? Math.max(8, (b / maxB) * 100) : 0}%;--c:${corNivel(st)}"></i>`;
    }).join("");
    $("#faixa").textContent = est.min <= 0 && est.max >= 10 ? t("estrelas::Todas") : `${n1(est.min)} – ${est.max >= 10 ? "10+" : n1(est.max)}★`;
    el.querySelectorAll("#ordens button").forEach((b) => { const on = b.dataset.o === est.ordem; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });

    const lista = ordenar(comEstrelas.filter(passaStatus));
    $("#conta").textContent = t("{0} de {1}", n0(lista.length), n0(todos.length));
    $("#resTit").textContent = tp(lista.length, "{0} mapa|{0} mapas");
    $("#resSub").textContent = nomeOrdem(ORDENS.find(([ch]) => ch === est.ordem));
    const grade = $("#grade");
    if (!lista.length) {
      grade.innerHTML = String(html`<div class="vazio painel" style="grid-column:1/-1">${raw(glifoCubo())}<b>${t("Nenhum mapa encontrado")}</b><span>${t("Tente outra busca ou abra a faixa de estrelas.")}</span>
        <span class="vazio-acoes"><button class="btn btn-sec" type="button" id="limpar">${t("Limpar filtros")}</button>${est.q ? html`<a class="btn btn-sec" href="#/mapas${qs({ fonte: "mirror", q: est.q })}">${icone("busca")} ${t("Buscar no catálogo do mirror")}</a>` : ""}</span></div>`);
      grade.querySelector("#limpar").onclick = () => { est = ler({}); sincronizarCampos(); salvar(); desenhar(); };
    } else {
      grade.innerHTML = String(html`${lista.slice(0, mostrando).map(cartaoMapa)}`);
    }
    $("#mais").hidden = lista.length <= mostrando;
  }

  // ------------------------------------------------------------ catálogo do mirror (busca ao vivo no catboy)

  let pedido = null; // AbortController da busca em andamento
  let carregando = false;
  const chaveBusca = () => `${est.q}\u0000${est.s}`;

  function pilulasMirror() {
    $("#abas").innerHTML = String(html`${api.STATUS_DO_CATALOGO.map((ch) =>
      html`<button type="button" data-s="${ch}" class="pilula ${est.s === ch ? "on" : ""}" aria-pressed="${est.s === ch}">${NOME_STATUS_CATALOGO[ch]()}</button>`)}`);
  }

  function mostrarLista(b) {
    const grade = $("#grade");
    $("#conta").textContent = "";
    $("#resTit").textContent = tp(b.sets.length, "{0} mapa carregado|{0} mapas carregados");
    $("#resSub").textContent = "";
    if (!b.sets.length) {
      grade.innerHTML = String(html`<div class="vazio painel" style="grid-column:1/-1">${raw(glifoCubo())}<b>${t("Nenhum mapa encontrado")}</b><span>${t("Tente outra busca ou outro status.")}</span><button class="btn btn-sec" type="button" id="limpar">${t("Limpar filtros")}</button></div>`);
      grade.querySelector("#limpar").onclick = () => { est = { ...ler({ fonte: "mirror" }) }; sincronizarCampos(); salvar(); desenhar(); };
    } else {
      b.sets.forEach(registrarArte);
      grade.innerHTML = String(html`${b.sets.map(cartaoMapa)}`);
    }
    $("#mais").hidden = b.fim;
  }

  function foraDoAr() {
    $("#conta").textContent = "";
    $("#resTit").textContent = t("Catálogo do mirror");
    $("#resSub").textContent = "";
    $("#mais").hidden = true;
    $("#grade").innerHTML = String(html`<div class="vazio painel fora-do-ar" style="grid-column:1/-1">${icone("info")}<b>${t("A busca no catálogo do mirror está fora do ar")}</b>
      <span>${t("O catboy.best, o serviço que o site consulta, não respondeu. Tente de novo daqui a pouco. Os mapas do pack inicial continuam na outra aba.")}</span>
      <span class="vazio-acoes"><button class="btn btn-sec" type="button" id="denovo">${t("Tentar de novo")}</button><a class="btn btn-sec" href="#/mapas">${t("Ver o pack inicial")}</a></span></div>`);
    $("#denovo").onclick = () => buscarMirror();
  }

  async function buscarMirror(mais = false) {
    const chave = chaveBusca();
    const base = mais && ultimaBusca?.chave === chave ? ultimaBusca : null;
    pedido?.abort();
    const ctl = (pedido = new AbortController());
    carregando = true;
    if (mais) {
      $("#mais").disabled = true;
    } else {
      $("#mais").hidden = true;
      $("#resTit").textContent = t("Catálogo do mirror");
      $("#grade").innerHTML = String(html`<div class="vazio painel" style="grid-column:1/-1"><span>${t("Buscando no catálogo do mirror…")}</span></div>`);
    }
    try {
      const r = await api.buscarCatalogo({ q: est.q, status: est.s, offset: base ? base.proximo : 0, sinal: ctl.signal });
      if (ctl.signal.aborted) return;
      // um set pode voltar duas vezes entre páginas: fica o primeiro
      const vistos = new Set(base ? base.sets.map((s) => s.id) : []);
      const novos = r.sets.filter((s) => !vistos.has(s.id));
      ultimaBusca = { chave, sets: base ? [...base.sets, ...novos] : novos, proximo: r.proximo, fim: r.fim };
      mostrarLista(ultimaBusca);
    } catch (e) {
      if (ctl.signal.aborted) return;
      if (mais) window.__toast?.(t("A busca no catálogo do mirror está fora do ar. Tente de novo daqui a pouco."));
      else foraDoAr();
    } finally {
      if (pedido === ctl) { pedido = null; carregando = false; $("#mais").disabled = false; }
    }
  }

  function desenharMirror(reiniciar) {
    pilulasMirror();
    if (!reiniciar) return;
    if (ultimaBusca && ultimaBusca.chave === chaveBusca()) mostrarLista(ultimaBusca);
    else buscarMirror();
  }

  // ------------------------------------------------------------ campos e endereço

  function sincronizarCampos() {
    inpQ.value = est.q;
    inpMin.value = est.min;
    inpMax.value = est.max;
  }

  function salvar() {
    const mirror = est.fonte === "mirror";
    const q = mirror
      ? qs({ fonte: "mirror", q: est.q, s: est.sEscolhido ? est.s : "" })
      : qs({ q: est.q, s: est.s === "todos" ? "" : est.s, min: est.min > 0 ? est.min : "", max: est.max < 10 ? est.max : "", ordem: est.ordem === "novos" ? "" : est.ordem });
    history.replaceState(null, "", "#/mapas" + q);
    // as abas levam a busca junto: quem não achou no pack tenta o mesmo nome no catálogo
    el.querySelectorAll(".cab .abas a").forEach((a) => {
      a.href = "#/mapas" + (a.dataset.fonte === "mirror" ? qs({ fonte: "mirror", q: est.q }) : qs({ q: est.q }));
    });
  }

  // o pack filtra a cada letra; o catálogo espera a pessoa parar de digitar para não pedir uma busca por letra
  let relogioQ = 0;
  inpQ.addEventListener("input", () => {
    clearTimeout(relogioQ);
    relogioQ = setTimeout(() => {
      est.q = inpQ.value.trim();
      if (est.fonte === "mirror" && !est.sEscolhido && est.s !== statusPadrao(est.q)) { est.s = statusPadrao(est.q); pilulasMirror(); }
      salvar();
      if (est.fonte === "mirror") { if (chaveBusca() !== ultimaBusca?.chave || carregando) buscarMirror(); }
      else desenhar();
    }, est.fonte === "mirror" ? 350 : 120);
  });
  const regua = () => {
    let a = parseFloat(inpMin.value), b = parseFloat(inpMax.value);
    if (a > b) { if (document.activeElement === inpMin) b = a; else a = b; }
    est.min = a; est.max = b;
    inpMin.value = a; inpMax.value = b;
    salvar();
    desenhar();
  };
  inpMin.addEventListener("input", regua);
  inpMax.addEventListener("input", regua);
  $("#ordens").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-o]");
    if (!b) return;
    est.ordem = b.dataset.o;
    salvar();
    desenhar();
  });
  $("#abas").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-s]");
    if (!b) return;
    est.s = b.dataset.s;
    est.sEscolhido = true;
    salvar();
    desenhar();
  });
  $("#mais").addEventListener("click", () => {
    if (est.fonte === "mirror") buscarMirror(true);
    else { mostrando += POR_VEZ; desenhar(false); }
  });

  window.__mesmaRota = (b) => { est = ler(params(b)); sincronizarCampos(); salvar(); desenhar(); };
  salvar();
  desenhar();
}

function clamp(x, a, b) {
  return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a;
}
