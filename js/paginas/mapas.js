import { html, raw, th, icone, n0, n1, corNivel, STATUS, params, qs, debounce, glifoCubo, comparar } from "../base.js";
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

export default async function mapas(el, { busca }) {
  document.title = t("Mapas") + " — Fube";
  const todos = api.mapas();
  const textoDe = new Map(todos.map((s) => [s.id, semAcento(`${s.t} ${s.a} ${s.c} ${s.tu} ${s.au} ${s.d.map((d) => d.v).join(" ")}`)]));
  const capa = setDeCapa(0);
  let est = ler(params(busca));
  let mostrando = POR_VEZ;

  function ler(p) {
    return {
      q: p.q || "",
      s: ["ranked", "pending", "wip"].includes(p.s) ? p.s : "todos",
      min: clamp(parseFloat(p.min ?? "0"), 0, 10),
      max: clamp(parseFloat(p.max ?? "10"), 0, 10),
      ordem: ORDENS.some(([ch]) => ch === p.ordem) ? p.ordem : "novos",
    };
  }

  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Mapas"), sub: th("Estes são os mapas do <b>pack inicial</b>, mapas 4K da comunidade escolhidos para começar. Cada dificuldade tem estrelas, cor de nível e FP. No jogo, busque o nome em <b>Mapas</b> e aperte Enter."), set: capa })}
  <div class="wrap pag">
    <div class="painel filtro-painel">
      <label class="busca-grande">
        ${icone("busca")}
        <span class="sr">${t("Buscar mapas")}</span>
        <input id="q" type="search" placeholder="${t("Título, artista, mapeador ou dificuldade")}" autocomplete="off" spellcheck="false" value="${est.q}">
        <span class="conta num" id="conta"></span>
      </label>
      <div class="filtro-linha"><span class="rot" id="rStatus">${t("Status")}</span><div class="pilulas" id="abas" role="group" aria-labelledby="rStatus"></div></div>
      <div class="filtro-linha"><span class="rot">${t("Estrelas")}</span>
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
      <div class="filtro-linha"><span class="rot" id="rOrdem">${t("Ordenar")}</span><div class="ordens" id="ordens" role="group" aria-labelledby="rOrdem">${ORDENS.map((o) => { const [ch, n, ic, dir] = o; return html`<button type="button" data-o="${ch}" aria-pressed="${ch === est.ordem}" class="${ch === est.ordem ? "on" : ""}" ${dir ? html`aria-label="${nomeOrdem(o)}" title="${nomeOrdem(o)}"` : ""}>${t(n)}${ic ? icone(ic) : ""}</button>`; })}</div></div>
    </div>
    <div class="res-cab"><h2 id="resTit">${t("Mapas")}</h2><span id="resSub"></span></div>
    <div id="grade" class="grade-mapas"></div>
    <div class="mais"><button id="mais" class="btn btn-sec" type="button">${t("Mostrar mais")}</button></div>
  </div>`);

  const $ = (s) => el.querySelector(s);
  const inpQ = $("#q"), inpMin = $("#min"), inpMax = $("#max");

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

  function desenhar(reiniciar = true) {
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
      grade.innerHTML = String(html`<div class="vazio painel" style="grid-column:1/-1">${raw(glifoCubo())}<b>${t("Nenhum mapa nessa face")}</b><span>${t("Tente outra busca ou abra a faixa de estrelas.")}</span><button class="btn btn-sec" type="button" id="limpar">${t("Limpar filtros")}</button></div>`);
      grade.querySelector("#limpar").onclick = () => { est = ler({}); sincronizarCampos(); salvar(); desenhar(); };
    } else {
      grade.innerHTML = String(html`${lista.slice(0, mostrando).map(cartaoMapa)}`);
    }
    $("#mais").hidden = lista.length <= mostrando;
  }

  function sincronizarCampos() {
    inpQ.value = est.q;
    inpMin.value = est.min;
    inpMax.value = est.max;
  }

  function salvar() {
    const q = qs({ q: est.q, s: est.s === "todos" ? "" : est.s, min: est.min > 0 ? est.min : "", max: est.max < 10 ? est.max : "", ordem: est.ordem === "novos" ? "" : est.ordem });
    history.replaceState(null, "", "#/mapas" + q);
  }

  inpQ.addEventListener("input", debounce(() => { est.q = inpQ.value.trim(); salvar(); desenhar(); }, 120));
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
    salvar();
    desenhar();
  });
  $("#mais").addEventListener("click", () => { mostrando += POR_VEZ; desenhar(false); });

  window.__mesmaRota = (b) => { est = ler(params(b)); sincronizarCampos(); desenhar(); };
  desenhar();
}

function clamp(x, a, b) {
  return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a;
}
