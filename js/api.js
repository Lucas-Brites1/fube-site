// Camada de dados: o resto do site só fala com estas funções. Tudo vem do Supabase do Fube (só leitura),
// mais a função "account" para entrar e criar conta. Não há dados inventados: sem jogadores, o site diz isso.
import { CONFIG } from "./config.js";
import { nota } from "./base.js";
import { t, tSe, k } from "./i18n.js";

export const online = () => true;
export const agora = () => Date.now();

// ---------------------------------------------------------------- mapas (os do pack inicial, em data/mapas.js)

export function mapas() {
  return window.FUBE_MAPAS || [];
}
export function mapa(id) {
  return mapas().find((s) => s.id === Number(id)) || null;
}

// ---------------------------------------------------------------- catálogo do mirror (catboy.best, ao vivo)
// A aba "Catálogo do mirror" busca direto no catboy.best, o serviço que o mirror do jogo consulta. Só entram as
// dificuldades 4K de mania. As estrelas são as que o catboy informa: quando o jogo baixa um set pelo mirror, ele
// grava essas mesmas estrelas (MirrorClient.cs) e usa elas no lugar das que calcula (SongDiff.Stars), então são
// também as estrelas do Fube para esse mapa.

/** O catboy não respondeu (fora do ar, lento demais ou pedindo para esperar). */
export class ForaDoAr extends Error {}

/** Os filtros de status da busca, os mesmos da tela Baixar mapas do jogo (DownloadView.Statuses). */
export const STATUS_DO_CATALOGO = ["ranked", "loved", "qualified", "todos"];
const STATUS_CATBOY = { ranked: 1, loved: 4, qualified: 3 };
const POR_PAGINA_CATALOGO = 30;
const ESPERA_CATALOGO = 12000;

/** GET no catboy. null se o que foi pedido não existe; ForaDoAr se ele não respondeu. sinal: para cancelar a busca. */
async function catboy(caminho, { sinal = null, texto = false } = {}) {
  const ctl = new AbortController();
  const relogio = setTimeout(() => ctl.abort(), ESPERA_CATALOGO);
  const cancelar = () => ctl.abort();
  sinal?.addEventListener("abort", cancelar, { once: true });
  try {
    const r = await fetch(CONFIG.catalogo + caminho, { signal: ctl.signal });
    if (r.status === 404) return null;
    if (!r.ok) throw new ForaDoAr(`catboy: ${r.status}`);
    if (texto) return await r.text();
    try { return await r.json(); } catch { return null; }
  } catch (e) {
    if (sinal?.aborted) throw e; // outra busca começou: quem chamou ignora
    throw e instanceof ForaDoAr ? e : new ForaDoAr(String(e));
  } finally {
    clearTimeout(relogio);
    sinal?.removeEventListener("abort", cancelar);
  }
}

const r2 = (x) => Math.round(x * 100) / 100;
const DENSA = (globalThis.devicePixelRatio || 1) > 1.25;

/** Um set do catboy no formato dos mapas do site, só com as dificuldades 4K (null se não tiver nenhuma). */
function setDoCatalogo(x) {
  if (!x || !Array.isArray(x.beatmaps)) return null;
  const d = x.beatmaps
    .filter((b) => b.mode_int === 3 && Math.round(b.cs) === 4 && !b.convert)
    .map((b) => ({
      id: b.id, v: b.version, st: r2(b.difficulty_rating || 0), od: b.accuracy, hp: b.drain,
      // como o jogo conta: n = todas as notas, h = só as seguradas (Chart.Notes.Count e HoldCount)
      n: (b.count_circles || 0) + (b.count_sliders || 0), h: b.count_sliders || 0,
      len: b.total_length || 0, bpm: Math.round(b.bpm || 0), nps: 0, pk: 0,
    }))
    .sort((a, b) => a.st - b.st);
  if (!d.length) return null;
  const c = x.covers || {};
  return {
    id: x.id, t: x.title, a: x.artist, c: x.creator, tu: x.title_unicode || x.title, au: x.artist_unicode || x.artist,
    // a capa pequena só em dobro nas telas de densidade 2: a card tem um quarto dos pixels da card@2x
    s: x.status || "", d, catalogo: true, arte: { p: (DENSA ? c["card@2x"] || c.card : c.card || c["card@2x"]) || "", g: c["cover@2x"] || c.cover || "" },
  };
}

/** Uma página da busca: { sets, fim }. offset conta os sets do catboy (os sem 4K saem da lista, mas contam). */
export async function buscarCatalogo({ q = "", status = "ranked", offset = 0, sinal = null } = {}) {
  const p = new URLSearchParams({ q, m: "3", limit: String(POR_PAGINA_CATALOGO), offset: String(offset) });
  if (status in STATUS_CATBOY) p.set("status", String(STATUS_CATBOY[status]));
  const lista = await catboy(`/api/v2/search?${p}`, { sinal });
  if (!Array.isArray(lista)) throw new ForaDoAr("catboy: resposta sem lista");
  const sets = lista.map(setDoCatalogo).filter(Boolean);
  for (const x of sets) catalogoVisto.set(x.id, x);
  return { sets, fim: lista.length < POR_PAGINA_CATALOGO, proximo: offset + lista.length };
}

// os sets que já vieram numa busca: abrir um deles não pede o set de novo
const catalogoVisto = new Map();

/** Um set do catálogo pelo id, ou null se não existe ou não tem 4K. ForaDoAr se o catboy não respondeu. */
export async function setCatalogo(id) {
  const visto = catalogoVisto.get(Number(id));
  if (visto) return visto;
  const x = setDoCatalogo(await catboy(`/api/v2/s/${Number(id)}`));
  if (x) catalogoVisto.set(x.id, x);
  return x;
}

/** O texto do .osu de uma dificuldade (para as contas da página do mapa), ou null. */
export async function osuDaDif(id) {
  return catboy(`/osu/${Number(id)}`, { texto: true });
}

// ---------------------------------------------------------------- Supabase

// O servidor responde o ranking em uns 0,3 s. Passados 8 s sem resposta, ele está fora: a chamada desiste e a página
// mostra o aviso com "Tentar de novo" em vez de ficar em branco.
const ESPERA_SERVIDOR = 8000;
async function pedir(url, op = {}) {
  const ctl = new AbortController();
  const relogio = setTimeout(() => ctl.abort(), ESPERA_SERVIDOR);
  try {
    return await fetch(url, { ...op, signal: ctl.signal });
  } finally {
    clearTimeout(relogio);
  }
}

async function rpc(nome, corpo = {}, token = null) {
  const h = { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" };
  if (token) h.Authorization = "Bearer " + token;
  const r = await pedir(`${CONFIG.supabaseUrl}/rest/v1/rpc/${nome}`, { method: "POST", headers: h, body: JSON.stringify(corpo) });
  if (!r.ok) throw Object.assign(new Error(`rpc ${nome}: ${r.status}`), { status: r.status });
  return r.json();
}

// O ranking por FP (migração 008_ranking_fp): o jogo manda o melhor recorde de cada conta em cada dificuldade para
// public.fube_bests, que todo mundo lê, e fube_ranking devolve a lista dos 100 primeiros, do maior FP para o menor.
// O total do jogador soma os recordes do maior para o menor, cada um valendo 5% menos que o anterior.

async function rest(caminho) {
  const r = await pedir(`${CONFIG.supabaseUrl}/rest/v1/${caminho}`, { headers: { apikey: CONFIG.supabaseKey } });
  if (!r.ok) throw new Error(`rest ${caminho.split("?")[0]}: ${r.status}`);
  return r.json();
}

const CAMPOS = "map_key,beatmap_id,title,artist,version,stars,accuracy,frenzy,mods,score,max_combo,grade,fp,played_at";
const LIMITE_RANKING = 100; // o servidor não manda mais que isso

let setDaDif_ = null;
/** O set do pack que tem essa dificuldade (pelo id do osu!), ou null se o mapa não estiver no site. */
function setDaDif(id) {
  if (!setDaDif_) {
    setDaDif_ = new Map();
    for (const s of mapas()) for (const d of s.d || []) setDaDif_.set(d.id, s);
  }
  return (id && setDaDif_.get(Number(id))) || null;
}

function jogadaDb(b, nome) {
  const set = setDaDif(b.beatmap_id);
  return {
    jogador: nome, setId: set ? set.id : 0, difId: Number(b.beatmap_id) || 0, titulo: b.title, artista: b.artist, versao: b.version,
    estrelas: Number(b.stars) || 0, pontos: Number(b.score) || 0, precisao: Number(b.accuracy) || 0, combo: b.max_combo || 0,
    nota: b.grade || nota(b.accuracy), fp: Number(b.fp) || 0, mods: b.mods || "", frenesi: Number(b.frenzy) || 0,
    quando: Date.parse(b.played_at) || 0,
  };
}

/** Soma do jogo: do maior FP para o menor, cada recorde valendo 95% do anterior (a precisão pesa do mesmo jeito). */
function somar(jogadas) {
  let fp = 0, acc = 0, peso = 0;
  jogadas.forEach((j, i) => { const p = Math.pow(0.95, i); fp += j.fp * p; acc += j.precisao * p; peso += p; });
  return { fp, precisao: peso ? acc / peso : 0 };
}

function contarNotas(jogadas) {
  const n = { "S+": 0, S: 0, A: 0, B: 0, C: 0, D: 0 };
  for (const j of jogadas) if (j.nota in n) n[j.nota]++; else n.D++;
  return n;
}

// pais: o código de duas letras do país da conta (migração 009_pais), ou "" para quem não disse
const jogadorDaLista = (p) => ({ nome: p.name, pais: p.country || "", rank: p.pos || 0, fp: Number(p.fp) || 0, precisao: Number(p.acc) || 0, recordes: p.plays || 0 });

async function listaRanking(limite = LIMITE_RANKING) {
  const r = await rpc("fube_ranking", { p_limit: limite });
  return { total: r.total || 0, lista: (r.players || []).map(jogadorDaLista) };
}

// ---------------------------------------------------------------- consultas

/** Ranking geral por FP: os 100 primeiros e quantos jogadores têm recorde. */
export async function ranking() {
  return listaRanking();
}

export async function buscarJogadores(q) {
  q = (q || "").trim();
  const limpo = q.replace(/[^A-Za-z0-9 _-]/g, "");
  const [perfis, rk] = await Promise.all([
    rest(`profiles?select=username,joined_at,country&order=joined_at.desc&limit=60` + (limpo ? `&username=ilike.*${encodeURIComponent(limpo)}*` : "")),
    listaRanking().catch(() => ({ lista: [] })),
  ]);
  // posição, FP e precisão vêm do ranking (quem já tem recorde); quem não tem fica com o nome e a data da conta
  const noRanking = new Map(rk.lista.map((j) => [j.nome.toLowerCase(), j]));
  return perfis
    .map((p) => ({ nome: p.username, fp: 0, precisao: 0, rank: 0, ...noRanking.get(p.username.toLowerCase()), pais: p.country || "", entrou: Date.parse(p.joined_at) || 0 }))
    .sort((a, b) => (a.rank || 1e9) - (b.rank || 1e9));
}

/** Perfil (melhores e recentes) ou null. */
export async function perfil(nome) {
  const achados = await rest(`profiles?select=id,username,joined_at,country&username=ilike.${encodeURIComponent(nome)}&limit=5`);
  const p = achados.find((x) => x.username.toLowerCase() === String(nome).toLowerCase());
  if (!p) return null;
  const [linhas, rk] = await Promise.all([
    rest(`fube_bests?select=${CAMPOS}&user_id=eq.${p.id}&order=fp.desc&limit=1000`),
    listaRanking().catch(() => ({ total: 0, lista: [] })),
  ]);
  const melhores = linhas.map((b) => jogadaDb(b, p.username));
  const soma = somar(melhores);
  const daLista = rk.lista.find((j) => j.nome.toLowerCase() === p.username.toLowerCase());
  return {
    nome: p.username,
    pais: p.country || "",
    entrou: Date.parse(p.joined_at) || 0,
    rank: daLista ? daLista.rank : 0,
    jogadores: rk.total,
    fp: daLista ? daLista.fp : soma.fp,
    precisao: daLista ? daLista.precisao : soma.precisao,
    recordes: melhores.length,
    pontos: melhores.reduce((s, j) => s + j.pontos, 0),
    comboMax: melhores.reduce((m, j) => Math.max(m, j.combo), 0),
    notas: contarNotas(melhores),
    melhores,
    recentes: [...melhores].sort((a, b) => b.quando - a.quando).slice(0, 10),
  };
}

/** Placar de uma dificuldade: o melhor recorde de cada jogador, do maior FP para o menor. */
export async function placar(set, dif) {
  const linhas = await rest(`fube_bests?select=${CAMPOS},profiles(username,country)&beatmap_id=eq.${dif.id}&order=fp.desc&limit=100`);
  // a mesma pessoa pode ter dois arquivos da mesma dificuldade (um editado, por exemplo): fica o de maior FP
  const vistos = new Set();
  const lista = [];
  for (const b of linhas) {
    const nome = b.profiles?.username;
    if (!nome || vistos.has(nome)) continue;
    vistos.add(nome);
    lista.push({ ...jogadaDb(b, nome), pais: b.profiles?.country || "", rank: lista.length + 1 });
  }
  return lista.slice(0, 50);
}

/** Quantas pessoas jogaram cada set. O online ainda não manda isso, então fica vazio e as listas vão pelos mais novos. */
export function popularidade() {
  return new Map();
}

export async function estatisticas() {
  try {
    const r = await rpc("fube_ranking", { p_limit: 1 });
    return { jogadores: r.total || 0 };
  } catch {
    return { jogadores: 0 };
  }
}

// ---------------------------------------------------------------- download (Releases do GitHub)

let release_ = null;
/**
 * O .zip da versão atual: { url, arquivo, nome, bytes, sha256, quando }. Vem, nesta ordem:
 * 1. de data/versao.json, publicado junto com o site (os campos do manifesto.json da release, mais "data", a hora da
 *    publicação, e "extraido", os bytes da pasta do jogo depois de extrair o .zip);
 * 2. da API do GitHub, que só aceita 60 consultas por hora de cada endereço de IP;
 * 3. do link fixo da release (github.com/<repo>/releases/download/<tag>/<arquivo>), que funciona sem a API.
 * null só se CONFIG.download não tiver tag nem arquivo.
 */
export function release() {
  if (release_) return release_;
  const d = CONFIG.download;
  release_ = (async () => {
    if (d.url) return { url: d.url, arquivo: d.arquivo, nome: "", bytes: 0, sha256: "", quando: 0 };
    if (!d.tag || !d.arquivo) return null;
    try {
      const r = await fetch(CONFIG.versao, { cache: "no-cache" });
      if (r.ok) {
        const v = await r.json();
        if (v.url && v.arquivo) return { url: v.url, arquivo: v.arquivo, nome: v.nome || "", bytes: Number(v.tamanho) || 0, sha256: v.sha256 || "", quando: Date.parse(v.data) || 0, extraido: Number(v.extraido) || 0 };
      }
    } catch { /* segue para a API */ }
    try {
      const r = await fetch(`https://api.github.com/repos/${d.repo}/releases/tags/${encodeURIComponent(d.tag)}`, { headers: { Accept: "application/vnd.github+json" } });
      if (r.ok) {
        const j = await r.json();
        const lista = j.assets || [];
        const a = lista.find((x) => x.name === d.arquivo) || lista.find((x) => /\.zip$/i.test(x.name));
        if (a) return { url: a.browser_download_url, arquivo: a.name, nome: j.name || "", bytes: a.size || 0, sha256: String(a.digest || "").replace(/^sha256:/, ""), quando: Date.parse(j.published_at) || 0 };
      }
    } catch { /* segue para o link fixo */ }
    return { url: `https://github.com/${d.repo}/releases/download/${encodeURIComponent(d.tag)}/${encodeURIComponent(d.arquivo)}`, arquivo: d.arquivo, nome: "", bytes: 0, sha256: "", quando: 0 };
  })();
  return release_;
}

// ---------------------------------------------------------------- conta

const CHAVE_SESSAO = "fube.sessao";

export function sessao() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || "null");
    if (!s) return null;
    if (s.modo !== "online") return null; // sessão antiga, do modo de exemplo que o site tinha, não vale
    return s;
  } catch {
    return null;
  }
}

function guardarSessao(s) {
  if (s) localStorage.setItem(CHAVE_SESSAO, JSON.stringify(s));
  else localStorage.removeItem(CHAVE_SESSAO);
  window.dispatchEvent(new CustomEvent("fube:sessao"));
}

export function sair() {
  guardarSessao(null);
}

// Mesmas regras e mensagens da função "account" (supabase/functions/account), na língua escolhida.
export function problemaNome(nome) {
  const len = [...nome].length;
  if (len < 3 || len > 20) return t("O nome de usuário precisa ter entre 3 e 20 caracteres.");
  if (!/^[A-Za-z0-9 _-]+$/.test(nome)) return t("O nome de usuário só pode ter letras sem acento, números, espaço, _ e -.");
  if (nome.startsWith(" ") || nome.endsWith(" ")) return t("O nome de usuário não pode começar nem terminar com espaço.");
  return null;
}
export function problemaEmail(email) {
  if ([...email].length > 254) return t("O e-mail pode ter no máximo 254 caracteres.");
  const at = email.split("@");
  if (at.length !== 2 || at[0] === "" || !at[1].includes(".")) return t("Informe um e-mail válido.");
  return null;
}
export function problemaSenha(senha) {
  const len = [...senha].length;
  if (len < 8 || len > 128) return t("A senha precisa ter entre 8 e 128 caracteres.");
  return null;
}

export async function nomeLivre(nome) {
  return rpc("username_available", { p_name: nome.trim() });
}

// O que só a função "account" responde (o resto é igual às mensagens acima): marcado aqui para entrar nas traduções.
export const MENSAGENS_DA_CONTA = [
  k("Usuário ou senha incorretos."), k("Erro interno do servidor. Tente de novo mais tarde."), k("Muitas tentativas de login. Espere alguns minutos e tente de novo."),
  k("Esta conta ainda não foi confirmada."), k("Muitas contas criadas daqui. Espere um pouco e tente de novo."),
  k("Esse e-mail já está em uso."), k("Essa senha é fraca demais."), k("Pedido inválido."), k("Ação desconhecida."),
];

async function conta(corpo) {
  let r;
  try {
    r = await fetch(`${CONFIG.supabaseUrl}/functions/v1/account`, {
      method: "POST",
      headers: { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  } catch {
    return { ok: false, erro: t("Não deu para falar com o servidor. Confira a internet e tente de novo.") };
  }
  const d = await r.json().catch(() => ({}));
  if (r.ok && d.refresh_token) return { ok: true, d };
  // a função responde em pt-BR: traduz quando a mensagem é uma das conhecidas
  return { ok: false, erro: d.error || d.message ? tSe(d.error || d.message) : t("Erro do servidor ({0}).", String(r.status)), campo: d.field || "" };
}

export async function entrar(login, senha) {
  login = login.trim();
  if (!login) return { ok: false, erro: t("Informe o usuário ou e-mail."), campo: "username" };
  if (!senha) return { ok: false, erro: t("Informe a senha."), campo: "password" };
  const r = await conta({ action: "login", login, password: senha });
  if (!r.ok) return r;
  let nome = login.includes("@") ? login.slice(0, login.indexOf("@")) : login;
  try {
    const me = await rpc("me", {}, r.d.access_token);
    if (me?.username) nome = me.username;
  } catch { /* fica o nome digitado */ }
  guardarSessao({ modo: "online", nome, access: r.d.access_token, refresh: r.d.refresh_token, desde: Date.now() });
  return { ok: true };
}

/**
 * Cria a conta. pais é o código de duas letras ou "" (Prefiro não dizer). A função "account" ainda só guarda o nome
 * (user_metadata.username), então o país vai também por set_country logo depois, com a sessão nova. Se essa segunda
 * chamada falhar, a conta fica criada sem país e a resposta traz paisSalvo: false.
 */
export async function criarConta(nome, email, senha, pais = "") {
  nome = nome.trim();
  email = email.trim();
  const u = problemaNome(nome);
  if (u) return { ok: false, erro: u, campo: "username" };
  const e = problemaEmail(email);
  if (e) return { ok: false, erro: e, campo: "email" };
  const p = problemaSenha(senha);
  if (p) return { ok: false, erro: p, campo: "password" };
  const corpo = { action: "register", username: nome, email, password: senha };
  if (pais) corpo.country = pais; // para quando a função passar o país adiante (options.data.country)
  const r = await conta(corpo);
  if (!r.ok) return r;
  guardarSessao({ modo: "online", nome, access: r.d.access_token, refresh: r.d.refresh_token, desde: Date.now() });
  let paisSalvo = true;
  if (pais) {
    try { await rpc("set_country", { p_country: pais }, r.d.access_token); } catch { paisSalvo = false; }
  }
  return { ok: true, paisSalvo };
}

// O token da sessão vale uma hora. Quando ele vence, o servidor responde 401: pega um novo com o refresh_token e tenta de novo.
async function renovarSessao(s) {
  const r = await pedir(`${CONFIG.supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: s.refresh }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) return null;
  const nova = { ...s, access: d.access_token, refresh: d.refresh_token || s.refresh };
  guardarSessao(nova);
  return nova;
}

async function comSessao(fazer) {
  let s = sessao();
  if (!s) throw Object.assign(new Error("sem sessão"), { status: 401 });
  try {
    return await fazer(s.access);
  } catch (e) {
    if (e.status !== 401) throw e;
    s = await renovarSessao(s);
    if (!s) throw e;
    return fazer(s.access);
  }
}

/** O país da conta de quem entrou ("" sem país). */
export async function meuPais() {
  const s = sessao();
  if (!s) return "";
  const achados = await rest(`profiles?select=username,country&username=ilike.${encodeURIComponent(s.nome)}&limit=5`);
  return achados.find((x) => x.username.toLowerCase() === s.nome.toLowerCase())?.country || "";
}

/** Troca o país da conta de quem entrou ("" tira). Devolve o país gravado; erro com status 401 se a sessão não vale mais. */
export async function salvarPais(pais) {
  const r = await comSessao((token) => rpc("set_country", { p_country: pais || null }, token));
  return r?.country || "";
}

/** Cartão do jogador logado (para a barra de cima). */
export async function eu() {
  const s = sessao();
  if (!s) return null;
  try {
    const p = await perfil(s.nome);
    return p || { nome: s.nome, rank: 0, fp: 0, precisao: 0 };
  } catch {
    return { nome: s.nome, rank: 0, fp: 0, precisao: 0 };
  }
}
