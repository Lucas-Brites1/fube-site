// Idiomas do site, os mesmos do jogo: pt-BR (a língua de origem), English, Español, 简体中文 e Русский.
// Funciona como o Loc do jogo (Runtime/Loc.cs): a chave é o próprio texto em pt-BR e, sem tradução, aparece o pt-BR.
//
//   t("Baixar mapas")                            texto fixo
//   t("{0} de {1}", n0(a), n0(b))                com valores: {0}, {1}… (número cru sai formatado na língua)
//   tp(n, "{0} mapa|{0} mapas")                  plural: pt/en/es um|vários; ru um|poucos|muitos; zh uma forma só
//   t("conta::Sair")                             mesmo texto com sentidos diferentes (em pt-BR aparece só "Sair")
//   th("Aperte {0} para jogar", tecla("Enter"))  texto com HTML (<b>, <strong>…) e peças html`` (fica em base.js)
//   k("Início")                                  só marca a chave numa lista fixa; traduza ao mostrar, com t()
//
// Traduções: js/lang/<en|es|zh-Hans|ru>.js. Conferir o que falta: node ferramentas/idiomas.mjs
//
// Capturas do jogo: imgJogo("06d-partida-p.jpg") dá img/jogo/<cod>/06d-partida-p.jpg se essa captura já existir
// na língua escolhida, senão img/jogo/06d-partida-p.jpg (pt-BR). A lista sai de node ferramentas/capturas.mjs.

import { CAPTURAS } from "./capturas.js";

export const LINGUAS = [
  { cod: "pt-BR", nome: "Português (Brasil)", sigla: "PT", cultura: "pt-BR" },
  { cod: "en", nome: "English", sigla: "EN", cultura: "en-US" },
  { cod: "es", nome: "Español", sigla: "ES", cultura: "es-ES" },
  { cod: "zh-Hans", nome: "简体中文", sigla: "中文", cultura: "zh-CN" },
  { cod: "ru", nome: "Русский", sigla: "RU", cultura: "ru-RU" },
];

const CHAVE = "fube.lingua";
let atual = LINGUAS[0];
let dic = {};
const avisados = new Set();

/** Código da língua escolhida ("pt-BR", "en", "es", "zh-Hans", "ru"). */
export const lingua = () => atual.cod;
/** Cultura para o Intl (números, datas, ordem alfabética), a mesma do jogo. */
export const cultura = () => atual.cultura;

/** Marca uma chave sem traduzir (listas fixas). */
export const k = (chave) => chave;

/** Caminho de uma captura do jogo na língua escolhida, ou em pt-BR se ainda não houver (sem 404). */
export function imgJogo(nome) {
  return CAPTURAS[atual.cod]?.includes(nome) ? `img/jogo/${atual.cod}/${nome}` : `img/jogo/${nome}`;
}

/** "contexto::texto" → "texto". */
const semContexto = (chave) => {
  const i = chave.indexOf("::");
  return i >= 0 ? chave.slice(i + 2) : chave;
};

/** O texto da chave na língua escolhida, sem preencher os {0}. */
export function texto(chave) {
  const s = dic[chave];
  if (s) return s; // tradução vazia ("") conta como falta: aparece o pt-BR
  if (atual.cod !== "pt-BR" && !avisados.has(chave)) {
    avisados.add(chave);
    console.warn(`Idioma: falta ${atual.cod}: «${chave}»`);
  }
  return semContexto(chave);
}

/** Traduz só se houver tradução, sem aviso (texto que vem de fora, como as mensagens do servidor). */
export function tSe(chave) {
  return dic[chave] || chave;
}

let nf = null;
function numero(x) {
  if (!nf || nf.cultura !== atual.cultura) nf = { cultura: atual.cultura, f: new Intl.NumberFormat(atual.cultura, { maximumFractionDigits: 2 }) };
  return nf.f.format(x);
}

/** Preenche {0}, {1}… com os valores (números saem no formato da língua). */
export function preencher(s, args, conv = (v) => (typeof v === "number" ? numero(v) : String(v ?? ""))) {
  if (!args.length) return s;
  return s.replace(/\{(\d+)\}/g, (m, i) => (i < args.length ? conv(args[i]) : m));
}

/** Texto na língua escolhida. */
export function t(chave, ...args) {
  return preencher(texto(chave), args);
}

/** Qual forma do plural usar (0 = singular), igual ao Loc.PluralIndex do jogo. */
export function formaPlural(n) {
  n = Math.abs(Math.trunc(n));
  if (atual.cod === "zh-Hans") return 0;
  if (atual.cod === "ru") {
    const d = n % 10, h = n % 100;
    if (d === 1 && h !== 11) return 0;
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return 1;
    return 2;
  }
  return n === 1 ? 0 : 1;
}

/** Uma das formas de "um|vários" (sem preencher). */
export function formaDe(n, chave) {
  const formas = texto(chave).split("|");
  return formas[Math.min(formaPlural(n), formas.length - 1)];
}

/** Plural: {0} = n formatado na língua; {1}… = os outros valores. */
export function tp(n, chave, ...args) {
  return preencher(formaDe(n, chave), [numero(Math.round(n)), ...args]);
}

// ---------------------------------------------------------------- escolha e troca

function casar(tag) {
  const t = String(tag || "").toLowerCase();
  if (t.startsWith("pt")) return "pt-BR";
  if (t.startsWith("en")) return "en";
  if (t.startsWith("es")) return "es";
  if (t.startsWith("zh")) return "zh-Hans";
  if (t.startsWith("ru")) return "ru";
  return null;
}

/** ?lang=en no endereço: cada língua tem um endereço próprio, para as buscas acharem as cinco (hreflang no index.html). */
function linguaDoEndereco() {
  try {
    return casar(new URLSearchParams(location.search).get("lang"));
  } catch {
    return null;
  }
}

/** O canonical acompanha o endereço: com ?lang, o da língua; sem, a raiz (que escolhe a língua sozinha, o x-default). */
function marcarCanonico() {
  let l = document.querySelector('link[rel="canonical"]');
  if (!l) {
    l = document.createElement("link");
    l.rel = "canonical";
    document.head.appendChild(l);
  }
  const temLang = new URLSearchParams(location.search).has("lang");
  l.href = location.origin + location.pathname + (temLang ? `?lang=${atual.cod}` : "");
}

/** A língua do endereço (?lang=), a salva ou, na primeira visita, a do navegador (pt-BR se não for nenhuma das cinco). */
export function linguaInicial() {
  const u = linguaDoEndereco();
  if (u) return u;
  try {
    const s = localStorage.getItem(CHAVE);
    if (LINGUAS.some((l) => l.cod === s)) return s;
  } catch { /* sem localStorage */ }
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const c = casar(tag);
    if (c) return c;
  }
  return "pt-BR";
}

/** Carrega o dicionário e marca <html lang>. */
export async function carregar(cod) {
  const l = LINGUAS.find((x) => x.cod === cod) || LINGUAS[0];
  let d = {};
  if (l.cod !== "pt-BR") {
    try {
      d = (await import(`./lang/${l.cod}.js`)).default;
    } catch (e) {
      console.error(e);
    }
  }
  dic = d;
  atual = l;
  avisados.clear();
  document.documentElement.lang = l.cod;
  marcarCanonico();
}

/** Troca a língua, guarda a escolha e avisa a página (evento "fube:lingua"). */
export async function mudarLingua(cod) {
  if (cod === atual.cod) return;
  try { localStorage.setItem(CHAVE, cod); } catch { /* sem localStorage */ }
  history.replaceState(history.state, "", `${location.pathname}?lang=${cod}${location.hash}`);
  await carregar(cod);
  window.dispatchEvent(new CustomEvent("fube:lingua"));
}

// ---------------------------------------------------------------- texto fixo do index.html

const originais = new WeakMap();

/**
 * Traduz o HTML fixo: [data-t] troca o texto (a chave é o texto original em pt-BR) e
 * [data-ta="aria-label placeholder…"] troca esses atributos (a chave é o valor original).
 */
export function traduzirDom(raiz = document) {
  for (const el of raiz.querySelectorAll("[data-t], [data-ta]")) {
    let o = originais.get(el);
    if (!o) {
      o = { texto: el.hasAttribute("data-t") ? el.textContent.trim() : null, attrs: {} };
      for (const a of (el.dataset.ta || "").split(/\s+/).filter(Boolean)) o.attrs[a] = el.getAttribute(a) || "";
      originais.set(el, o);
    }
    if (o.texto != null) el.textContent = t(o.texto);
    for (const [a, v] of Object.entries(o.attrs)) el.setAttribute(a, t(v));
  }
}
