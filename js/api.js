// Camada de dados: o resto do site só fala com estas funções. Tudo vem do Supabase do Fube (só leitura),
// mais a função "account" para entrar e criar conta. Não há dados inventados: sem jogadores, o site diz isso.
import { CONFIG } from "./config.js";
import { fpDe, nota } from "./base.js";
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

// ---------------------------------------------------------------- Supabase

async function rpc(nome, corpo = {}, token = null) {
  const h = { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" };
  if (token) h.Authorization = "Bearer " + token;
  const r = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/${nome}`, { method: "POST", headers: h, body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error(`rpc ${nome}: ${r.status}`);
  return r.json();
}

const NOTA_DB = { XX: "S+", X: "S", A: "A", B: "B", C: "C", D: "D", E: "D" };

function jogadorDb(u) {
  const g = u.grade_counts || [];
  return {
    nome: u.username,
    rank: u.rank || u.xp_rank || 0,
    fp: Number(u.xp || 0),
    precisao: Number(u.accuracy || 0),
    pontos: Number(u.total_score || 0),
    nivel: u.level || 1,
    nivelProgresso: u.level_progress || 0,
    partidas: u.play_count || 0,
    tempo: u.play_time_s || 0,
    comboMax: u.max_combo || 0,
    notas: { "S+": g[0] || 0, S: g[1] || 0, A: g[2] || 0, B: g[3] || 0, C: g[4] || 0, D: (g[5] || 0) + (g[6] || 0) },
    entrou: (u.joined_at || 0) * 1000,
    visto: 0,
    online: false,
    historico: null,
  };
}

function jogadaDb(s, nome) {
  const nt = NOTA_DB[s.grade] || nota(s.accuracy);
  return {
    jogador: nome, setId: s.set_id, difId: s.beatmap_id, titulo: s.title, artista: s.artist, versao: s.version,
    estrelas: s.stars || 0, pontos: s.score, precisao: s.accuracy, combo: s.max_combo, fc: !!s.full_combo,
    nota: nt, fp: s.xp != null ? Number(s.xp) : fpDe(s.stars || 0, s.accuracy), contagem: s.counts || null,
    quando: (s.played_at || 0) * 1000,
  };
}

// ---------------------------------------------------------------- consultas

/** Ranking geral. tipo: "fp" (padrão) ou "pontos". */
export async function ranking(tipo = "fp") {
  const r = await rpc("rankings", { p_limit: 200 });
  let lista = (r.users || []).map(jogadorDb);
  if (tipo === "pontos") lista = lista.sort((a, b) => b.pontos - a.pontos).map((j, i) => ({ ...j, rank: i + 1 }));
  return { total: r.players || lista.length, lista };
}

export async function buscarJogadores(q) {
  q = (q || "").trim();
  {
    const limpo = q.replace(/[^A-Za-z0-9 _-]/g, "");
    const url = `${CONFIG.supabaseUrl}/rest/v1/profiles?select=username,xp,joined_at&order=xp.desc&limit=30` +
      (limpo ? `&username=ilike.*${encodeURIComponent(limpo)}*` : "");
    const [r, rk] = await Promise.all([
      fetch(url, { headers: { apikey: CONFIG.supabaseKey } }),
      rpc("rankings", { p_limit: 200 }).catch(() => ({ users: [] })),
    ]);
    if (!r.ok) throw new Error("busca: " + r.status);
    // posição e precisão vêm do ranking (quem já tem recorde); o resto só tem nome e FP
    const noRanking = new Map((rk.users || []).map((u) => [u.username.toLowerCase(), jogadorDb(u)]));
    return (await r.json()).map((p) => noRanking.get(p.username.toLowerCase()) ||
      { nome: p.username, fp: Number(p.xp || 0), entrou: Date.parse(p.joined_at), rank: 0, precisao: 0 });
  }
}

/** Perfil completo (melhores e recentes) ou null. */
export async function perfil(nome) {
  const p = await rpc("profile", { p_name: nome });
  if (!p) return null;
  const j = jogadorDb(p);
  j.rank = p.xp_rank || 0;
  // o banco manda os melhores por pontos; o site mostra por FP, como na soma
  j.melhores = (p.best || []).map((s) => jogadaDb(s, j.nome)).sort((a, b) => b.fp - a.fp);
  j.recentes = (p.recent || []).map((s) => jogadaDb(s, j.nome));
  return j;
}

/** Placar de uma dificuldade. */
export async function placar(set, dif) {
  const r = await rpc("map_scores", { p_beatmap_id: dif.id, p_limit: 50 });
  return (r.scores || []).map((s) => ({
    rank: s.rank, jogador: s.username, pontos: s.score, precisao: s.accuracy, combo: s.max_combo,
    nota: NOTA_DB[s.grade] || nota(s.accuracy), fc: !!s.full_combo, fp: fpDe(dif.st, s.accuracy), quando: s.played_at * 1000,
    contagem: s.counts || null,
  }));
}

/** Quantas pessoas jogaram cada set. O online ainda não manda isso, então fica vazio e as listas vão pelos mais novos. */
export function popularidade() {
  return new Map();
}

export async function estatisticas() {
  try {
    const r = await rpc("rankings", { p_limit: 1 });
    return { jogadores: r.players || 0 };
  } catch {
    return { jogadores: 0 };
  }
}

// ---------------------------------------------------------------- download (Releases do GitHub)

let release_ = null;
/** O .zip da versão de CONFIG.download: { url, arquivo, bytes, sha256, quando }, ou null enquanto a release não tiver o arquivo. */
export function release() {
  if (release_) return release_;
  const d = CONFIG.download;
  release_ = (async () => {
    if (d.url) return { url: d.url, arquivo: d.arquivo, bytes: 0, sha256: "", quando: 0 };
    try {
      const r = await fetch(`https://api.github.com/repos/${d.repo}/releases/tags/${encodeURIComponent(d.tag)}`, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) return null;
      const j = await r.json();
      const lista = j.assets || [];
      const a = lista.find((x) => x.name === d.arquivo) || lista.find((x) => /\.zip$/i.test(x.name));
      if (!a) return null;
      return { url: a.browser_download_url, arquivo: a.name, bytes: a.size || 0, sha256: String(a.digest || "").replace(/^sha256:/, ""), quando: Date.parse(j.published_at) || 0 };
    } catch {
      return null;
    }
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

export async function criarConta(nome, email, senha) {
  nome = nome.trim();
  email = email.trim();
  const u = problemaNome(nome);
  if (u) return { ok: false, erro: u, campo: "username" };
  const e = problemaEmail(email);
  if (e) return { ok: false, erro: e, campo: "email" };
  const p = problemaSenha(senha);
  if (p) return { ok: false, erro: p, campo: "password" };
  const r = await conta({ action: "register", username: nome, email, password: senha });
  if (!r.ok) return r;
  guardarSessao({ modo: "online", nome, access: r.d.access_token, refresh: r.d.refresh_token, desde: Date.now() });
  return { ok: true };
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
