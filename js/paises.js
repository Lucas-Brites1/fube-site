// País da conta: código ISO 3166-1 de duas letras (BR, PT…) ou "" para "Prefiro não dizer" (migração 009_pais).
// Os nomes saem do navegador (Intl.DisplayNames) na língua do site, então não há lista de nomes para baixar nem traduzir.
// A bandeira só aparece quando CONFIG.bandeiras aponta para a pasta das imagens (ver config.js); até lá, nada no lugar.

import { CONFIG } from "./config.js";
import { t, cultura } from "./i18n.js";
import { html, raw, icone } from "./base.js";

// Os 249 códigos da ISO 3166-1 (2026). O banco aceita qualquer par de letras, mas o site só oferece estes.
const CODIGOS = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" ");
const VALIDOS = new Set(CODIGOS);

/** "br", " BR " → "BR"; qualquer outra coisa → "" (como private.country_code no banco). */
export const codigoPais = (c) => {
  const x = String(c ?? "").trim().toUpperCase();
  return VALIDOS.has(x) ? x : "";
};

let nomes = null, nomesEn = null, de = "";
function dic() {
  if (de !== cultura()) {
    de = cultura();
    nomes = new Intl.DisplayNames([de], { type: "region", fallback: "none" });
    nomesEn = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
  }
  return nomes;
}

/** Nome do país na língua do site ("" sem país). */
export const nomePais = (cc) => (cc ? dic().of(cc) || cc : "");

const semAcento = (s) => String(s).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

let lista = null, listaDe = "";
/** Todos os países, em ordem alfabética na língua do site. */
function paises() {
  if (listaDe !== cultura()) {
    listaDe = cultura();
    dic();
    const col = new Intl.Collator(listaDe);
    lista = CODIGOS.map((cc) => ({ cc, nome: nomes.of(cc) || cc, n: semAcento(nomes.of(cc) || cc), en: semAcento(nomesEn.of(cc) || "") }))
      .sort((a, b) => col.compare(a.nome, b.nome));
  }
  return lista;
}

/** País sugerido pela língua do navegador: pt-BR → BR, en → US, ru → RU. "" se não der para saber. */
export function paisDoNavegador() {
  try {
    const l = (navigator.languages && navigator.languages[0]) || navigator.language;
    return codigoPais(new Intl.Locale(l).maximize().region);
  } catch {
    return "";
  }
}

/**
 * A bandeira ao lado de um nome, ou nada sem país ou com CONFIG.bandeiras vazio. O texto alternativo é o nome do país;
 * com enfeite = true ele fica vazio, para quando o nome do país já está escrito do lado (o campo País e a lista dele).
 */
export function bandeira(cc, enfeite = false) {
  cc = codigoPais(cc);
  if (!cc || !CONFIG.bandeiras) return raw("");
  const src = `${CONFIG.bandeiras}${cc.toLowerCase()}.svg`;
  if (enfeite) return html`<img class="bandeira" src="${src}" width="20" height="15" alt="" loading="lazy" decoding="async">`;
  const nome = nomePais(cc);
  return html`<img class="bandeira" src="${src}" width="20" height="15" alt="${nome}" title="${nome}" loading="lazy" decoding="async">`;
}

/** Os países que combinam com o que foi digitado: o código exato e o começo do nome primeiro. */
function filtrar(q) {
  const s = semAcento(q.trim());
  if (!s) return paises();
  const achados = [];
  for (const p of paises()) {
    let nota = -1;
    if (s.length === 2 && p.cc.toLowerCase() === s) nota = 0;
    else if (p.n.startsWith(s)) nota = 1;
    else if (p.n.split(/[\s\-()]+/).some((w) => w.startsWith(s))) nota = 2;
    else if (p.n.includes(s)) nota = 3;
    else if (p.en.startsWith(s) || p.en.includes(" " + s)) nota = 4;
    if (nota >= 0) achados.push([nota, p]);
  }
  return achados.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

/** O campo País (caixa com busca). Ligue com ligarPais depois de pôr o HTML na página. */
export function campoPais(id, dica = "") {
  return html`<div class="campo campo-pais" data-campo="country">
    <label for="${id}" id="${id}Rot">${t("País")}</label>
    <div class="pais-ancora">
      <div class="entrada pais-caixa">
        <span class="pais-band" aria-hidden="true"></span>
        <input id="${id}" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}Lista" ${dica ? raw(`aria-describedby="${id}Dica"`) : ""} autocomplete="off" spellcheck="false">
        <button class="pais-abre" type="button" tabindex="-1" aria-label="${t("Mostrar a lista de países")}">${icone("desce")}</button>
      </div>
      <ul class="pais-lista" id="${id}Lista" role="listbox" aria-labelledby="${id}Rot" hidden></ul>
    </div>
    ${dica ? html`<p class="pais-dica" id="${id}Dica">${dica}</p>` : ""}
  </div>`;
}

/**
 * Liga o campo País: digitar filtra, ↑ ↓ andam na lista, Enter escolhe, Esc fecha e volta ao que estava.
 * Devolve { valor(), definir(cc) }. aoEscolher(cc) é chamado a cada troca.
 */
export function ligarPais(raiz, id, { valor = "", aoEscolher = () => {} } = {}) {
  const inp = raiz.querySelector("#" + id);
  const caixa = inp.closest(".campo-pais");
  const ul = caixa.querySelector(".pais-lista");
  const band = caixa.querySelector(".pais-band");
  let atual = codigoPais(valor);
  let itens = []; // [{ cc, nome }] na ordem da lista aberta; cc "" = Prefiro não dizer
  let marcado = -1;

  const SEM = () => ({ cc: "", nome: t("Prefiro não dizer") });
  const texto = () => (atual ? nomePais(atual) : SEM().nome);
  const mostrarEscolhido = () => {
    inp.value = texto();
    band.innerHTML = String(bandeira(atual, true));
    band.hidden = !band.innerHTML;
  };

  function desenhar(q) {
    const sem = SEM();
    const achados = filtrar(q).map((p) => ({ cc: p.cc, nome: p.nome }));
    const s = semAcento(q.trim());
    itens = !s || semAcento(sem.nome).includes(s) ? [sem, ...achados] : achados;
    if (!itens.length) {
      ul.innerHTML = String(html`<li class="pais-nada" role="presentation">${t("Nenhum país com esse nome.")}</li>`);
      marcado = -1;
      inp.removeAttribute("aria-activedescendant");
      return;
    }
    ul.innerHTML = itens.map((p, i) => String(html`<li role="option" id="${id}-op${i}" data-i="${i}" aria-selected="${p.cc === atual}" class="${p.cc ? "" : "pais-sem"}">${bandeira(p.cc, true)}<span>${p.nome}</span>${p.cc === atual ? icone("check") : ""}</li>`)).join("");
    marcar(s ? 0 : Math.max(0, itens.findIndex((p) => p.cc === atual)));
  }

  function marcar(i) {
    const antigo = ul.querySelector(".marcado");
    if (antigo) antigo.classList.remove("marcado");
    marcado = i;
    const li = ul.querySelector(`[data-i="${i}"]`);
    if (!li) { inp.removeAttribute("aria-activedescendant"); return; }
    li.classList.add("marcado");
    inp.setAttribute("aria-activedescendant", li.id);
    // rola só a lista, nunca a página
    const topo = li.offsetTop, fim = topo + li.offsetHeight;
    if (topo < ul.scrollTop) ul.scrollTop = topo;
    else if (fim > ul.scrollTop + ul.clientHeight) ul.scrollTop = fim - ul.clientHeight;
  }

  const aberta = () => !ul.hidden;
  function abrir(q = "") {
    desenhar(q);
    ul.hidden = false;
    inp.setAttribute("aria-expanded", "true");
  }
  function fechar(voltar = true) {
    ul.hidden = true;
    inp.setAttribute("aria-expanded", "false");
    inp.removeAttribute("aria-activedescendant");
    if (voltar) mostrarEscolhido();
  }
  function escolher(i) {
    const p = itens[i];
    if (!p) return;
    const mudou = p.cc !== atual;
    atual = p.cc;
    fechar();
    if (mudou) aoEscolher(atual);
  }

  inp.addEventListener("focus", () => { inp.select(); });
  inp.addEventListener("click", () => { if (!aberta()) { abrir(); inp.select(); } });
  // enquanto a pessoa digita, a bandeira do país escolhido sai da caixa; ela volta quando a lista fecha
  inp.addEventListener("input", () => { band.hidden = true; abrir(inp.value); });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!aberta()) { abrir(); return; }
      const n = itens.length;
      if (n) marcar(((marcado < 0 ? -1 : marcado) + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    } else if (e.key === "Enter") {
      if (aberta()) { e.preventDefault(); if (marcado >= 0) escolher(marcado); }
    } else if (e.key === "Escape") {
      if (aberta()) { e.preventDefault(); e.stopPropagation(); fechar(); inp.select(); }
    } else if ((e.key === "Home" || e.key === "End") && aberta() && itens.length) {
      e.preventDefault();
      marcar(e.key === "Home" ? 0 : itens.length - 1);
    }
  });
  // o clique não tira o foco do campo, para a lista não fechar antes de escolher
  ul.addEventListener("mousedown", (e) => e.preventDefault());
  ul.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) escolher(+li.dataset.i); });
  ul.addEventListener("mousemove", (e) => { const li = e.target.closest("li[data-i]"); if (li && +li.dataset.i !== marcado) marcar(+li.dataset.i); });
  const btn = caixa.querySelector(".pais-abre");
  btn.addEventListener("mousedown", (e) => e.preventDefault());
  btn.addEventListener("click", () => { if (aberta()) fechar(); else { inp.focus(); abrir(); } });
  inp.addEventListener("blur", () => { if (aberta()) fechar(); else mostrarEscolhido(); });

  mostrarEscolhido();
  return {
    valor: () => atual,
    definir(cc) { atual = codigoPais(cc); mostrarEscolhido(); },
  };
}

