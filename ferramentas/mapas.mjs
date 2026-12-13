// Gera a lista de mapas do site e o pack inicial a partir da biblioteca do jogo (library.json).
//
//   node ferramentas/mapas.mjs [library.json] [extras.json]
//
// extras.json: sets que não estão na biblioteca mas entram no pack (os de iniciante, escolhidos no mirror), no formato
// do pack, com "_mb" = tamanho do .osz. Padrão: ../fube/Tools/pack-inicial/iniciantes.json. Os números de cada
// dificuldade saem dos .osu (baixados do catboy.best) com as mesmas contas do jogo (Chart.cs e Difficulty.cs), e
// ficam guardados em ferramentas/extras-cache.json. A arte sai do fundo do set no osu! (assets.ppy.sh, covers/raw.jpg).
// O que é baixado vai para uma pasta temporária nova a cada execução.
//
// Saídas:
//   data/mapas.js          window.FUBE_MAPAS: metadados públicos dos sets 4K (título, artista, mapeador, dificuldades)
//   data/pack-inicial.json o pack que o jogo oferece baixar pelo mirror na primeira vez: ids e um resumo de cada set
//   img/mapas/<id>-g.jpg   1600×600 (cabeçalhos) e <id>-p.jpg 480×270 (listas), recortados do fundo do mapa, só os que faltam
//
// Ficam de fora: sets sem id do osu! (feitos no editor do Fube, que o mirror não tem) e dificuldades que não são 4K.
// Nenhum arquivo de mapa ou música vai para o site: o jogo baixa cada set do mirror pelo id.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const fonte = process.argv[2] || join(process.env.USERPROFILE || "", "AppData/LocalLow/Fube/Fube/library.json");
const lib = JSON.parse(readFileSync(fonte, "utf8"));
const r2 = (x) => Math.round(x * 100) / 100;
const r1 = (x) => Math.round(x * 10) / 10;
const extrasArq = process.argv[3] || join(raiz, "../fube/Tools/pack-inicial/iniciantes.json");
const extras = existsSync(extrasArq) ? JSON.parse(readFileSync(extrasArq, "utf8")) : [];
const cacheArq = join(raiz, "ferramentas/extras-cache.json");
const cache = existsSync(cacheArq) ? JSON.parse(readFileSync(cacheArq, "utf8")) : {};

// downloads: uma pasta temporária nova por execução e uma subpasta por set
let pastaDl = null;
function pastaNova(nome) {
  pastaDl ??= mkdtempSync(join(tmpdir(), "fube-extras-"));
  const p = join(pastaDl, nome);
  mkdirSync(p, { recursive: true });
  return p;
}
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
// devagar com o mirror: 1 s entre pedidos e, se ele pedir calma (429), espera o que ele mandar (ou 30 s) e tenta de novo
async function baixar(url, arq) {
  for (let tentativa = 0; ; tentativa++) {
    await espera(1000);
    const r = await fetch(url, { headers: { "User-Agent": "fube-site" } });
    if (r.status === 429 && tentativa < 8) {
      await espera(Math.max(30, Number(r.headers.get("retry-after")) || 0) * 1000);
      continue;
    }
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    writeFileSync(arq, Buffer.from(await r.arrayBuffer()));
    return arq;
  }
}

// as contas do jogo: Chart.cs (notas, seguradas, LastNoteTime, NotesPerSecond, MainBpm) e Difficulty.PeakNotesPerSecond
function lerOsu(txt) {
  let sec = "";
  const meta = {}, notas = [], vermelhos = [];
  for (const cru of txt.split(/\r?\n/)) {
    const l = cru.trim();
    if (!l || l.startsWith("//")) continue;
    if (/^\[.+\]$/.test(l)) { sec = l.slice(1, -1); continue; }
    if (sec === "General" || sec === "Metadata" || sec === "Difficulty") {
      const i = l.indexOf(":");
      if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim();
    } else if (sec === "TimingPoints") {
      const p = l.split(",");
      const bl = parseFloat(p[1]);
      if ((p.length < 7 || p[6] === "1") && bl > 0) vermelhos.push({ t: parseFloat(p[0]), bl });
    } else if (sec === "HitObjects") {
      const p = l.split(",");
      const tempo = parseInt(p[2], 10), tipo = parseInt(p[3], 10);
      const segura = (tipo & 128) !== 0;
      notas.push({ t: tempo, fim: segura ? parseInt(String(p[5]).split(":")[0], 10) : tempo, segura });
    }
  }
  if (meta.Mode !== "3" || meta.CircleSize !== "4") throw new Error("não é mania 4K");
  notas.sort((a, b) => a.t - b.t);
  const ultima = notas.reduce((m, x) => Math.max(m, x.fim), 0);
  const dreno = Math.max(0, ultima - (notas[0]?.t || 0));
  let pk = 0;
  for (let i = 0, j = 0; i < notas.length; i++) {
    while (notas[i].t - notas[j].t >= 1000) j++;
    pk = Math.max(pk, i - j + 1);
  }
  let bpm = 0;
  if (vermelhos.length) {
    const fim = Math.max(ultima, vermelhos[vermelhos.length - 1].t);
    const dur = new Map();
    vermelhos.forEach((v, i) => {
      const b = Math.round((60000 / v.bl) * 10) / 10;
      const ate = i + 1 < vermelhos.length ? vermelhos[i + 1].t : fim;
      dur.set(b, (dur.get(b) || 0) + Math.max(0, ate - v.t));
    });
    let melhor = -1;
    for (const [b, d] of dur) if (d > melhor) { bpm = b; melhor = d; }
  }
  return {
    tu: meta.TitleUnicode || "", au: meta.ArtistUnicode || "",
    od: parseFloat(meta.OverallDifficulty), hp: parseFloat(meta.HPDrainRate),
    n: notas.length, h: notas.filter((x) => x.segura).length,
    len: Math.round(ultima / 1000), bpm: Math.round(bpm), nps: r1(dreno > 0 ? notas.length / (dreno / 1000) : 0), pk,
  };
}

function bytesDaPasta(p) {
  let n = 0;
  try {
    for (const f of readdirSync(p, { withFileTypes: true })) n += f.isDirectory() ? bytesDaPasta(join(p, f.name)) : statSync(join(p, f.name)).size;
  } catch { /* pasta sumiu */ }
  return n;
}

// grava a origem num segmento COM logo depois do início do JPG (o formato que `impeccable embed-prompt --scan img/` confere)
function gravaOrigem(arq, texto) {
  const jpg = readFileSync(arq);
  const corpo = Buffer.concat([Buffer.from("impeccable:prompt\0", "latin1"), Buffer.from(texto, "latin1")]);
  const cab = Buffer.from([0xff, 0xfe, (corpo.length + 2) >> 8, (corpo.length + 2) & 0xff]);
  writeFileSync(arq, Buffer.concat([jpg.subarray(0, 2), cab, corpo, jpg.subarray(2)]));
}
const ORIGEM_EXTRA = "origin: fundo do set no osu! (assets.ppy.sh covers/raw.jpg) de um mapa 4K do pack inicial, recortado com ffmpeg; arte de terceiros (mapeador/artista), rever direitos antes de publicar; nao gerada por IA";
function fazArte(fundo, g, p, origem) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", fundo, "-filter_complex",
    "[0]split=2[a][b];[a]scale=1600:600:force_original_aspect_ratio=increase,crop=1600:600[g];[b]scale=480:270:force_original_aspect_ratio=increase,crop=480:270[p]",
    "-map", "[g]", "-q:v", "5", g, "-map", "[p]", "-q:v", "5", p], { stdio: ["ignore", "ignore", "inherit"] });
  gravaOrigem(g, origem);
  gravaOrigem(p, origem);
}
const ORIGEM = "origin: fundo do mapa 4K na biblioteca local do Fube (library.json backgroundPath), recortado com ffmpeg; arte de terceiros (mapeador/artista), rever direitos antes de publicar; nao gerada por IA";

const sets = [];
let bytes = 0, artesNovas = 0;
const semArte = [];
for (const s of lib.sets) {
  if (!(s.setId > 0)) continue;
  const difs = (s.diffs || []).filter((d) => d.keys === 4 && d.beatmapId > 0);
  if (!difs.length) continue;
  const d = difs
    .map((x) => ({
      id: x.beatmapId, v: x.version, st: r2(x.stars || x.calcStars || 0), od: x.od, hp: x.hp, n: x.notes, h: x.holds,
      len: Math.round((x.lengthMs || 0) / 1000), bpm: Math.round(x.bpm || 0), nps: r1(x.nps || 0), pk: Math.round(x.peakNps || 0),
    }))
    .sort((a, b) => a.st - b.st);
  const set = { id: s.setId, t: s.title, a: s.artist, c: s.creator, tu: s.titleUnicode || s.title, au: s.artistUnicode || s.artist, s: s.status || "", d };

  const g = join(raiz, "img/mapas", `${s.setId}-g.jpg`), p = join(raiz, "img/mapas", `${s.setId}-p.jpg`);
  if (!existsSync(g) || !existsSync(p)) {
    if (s.backgroundPath && existsSync(s.backgroundPath)) {
      try {
        fazArte(s.backgroundPath, g, p, ORIGEM);
        artesNovas++;
      } catch { /* fica sem arte */ }
    }
  }
  if (!existsSync(g) || !existsSync(p)) { set.sa = 1; semArte.push(s.setId); }
  sets.push(set);
  bytes += bytesDaPasta(s.folder);
}

// os extras (iniciantes): só os que a biblioteca não tem
const daBiblioteca = new Set(sets.map((s) => s.id));
const extrasNoPack = [];
let baixados = 0;
for (const e of extras) {
  if (daBiblioteca.has(e.id)) continue;
  for (const x of e.d) {
    if (cache[x.id]) continue;
    const arq = await baixar(`https://catboy.best/osu/${x.id}`, join(pastaNova(String(e.id)), `${x.id}.osu`));
    cache[x.id] = lerOsu(readFileSync(arq, "utf8"));
    writeFileSync(cacheArq, JSON.stringify(cache, null, 1) + "\n");
    baixados++;
  }
  const d = e.d
    .map((x) => { const c = cache[x.id]; return { id: x.id, v: x.v, st: x.st, od: c.od, hp: c.hp, n: c.n, h: c.h, len: c.len, bpm: c.bpm, nps: c.nps, pk: c.pk }; })
    .sort((a, b) => a.st - b.st);
  const c0 = cache[e.d[0].id];
  const set = { id: e.id, t: e.titulo, a: e.artista, c: e.mapper, tu: c0.tu || e.titulo, au: c0.au || e.artista, s: e.status || "", d };
  const g = join(raiz, "img/mapas", `${e.id}-g.jpg`), p = join(raiz, "img/mapas", `${e.id}-p.jpg`);
  if (!existsSync(g) || !existsSync(p)) {
    for (const nome of ["raw.jpg", "cover@2x.jpg"]) {
      try {
        const fundo = await baixar(`https://assets.ppy.sh/beatmaps/${e.id}/covers/${nome}`, join(pastaNova(String(e.id)), nome));
        fazArte(fundo, g, p, ORIGEM_EXTRA);
        artesNovas++;
        break;
      } catch { /* tenta a próxima */ }
    }
  }
  if (!existsSync(g) || !existsSync(p)) { set.sa = 1; semArte.push(e.id); }
  sets.push(set);
  extrasNoPack.push(e);
  bytes += Math.trunc((e._mb || 0) * 1048576);
}
writeFileSync(cacheArq, JSON.stringify(cache, null, 1) + "\n");
sets.sort((a, b) => b.id - a.id);

writeFileSync(join(raiz, "data/mapas.js"),
  "// Gerado por ferramentas/mapas.mjs a partir do library.json do jogo (metadados públicos dos mapas 4K do pack inicial). Não editar à mão.\n" +
  "window.FUBE_MAPAS = " + JSON.stringify(sets) + ";\n");

const hoje = new Date().toISOString().slice(0, 10);
const pack = {
  nome: "Pack inicial",
  versao: hoje,
  total: sets.length,
  tamanhoMB: Math.round(bytes / 1048576),
  fonte: "mirror",
  // status e d são opcionais para o jogo: com eles o mapa entra com o estado e as estrelas certas antes do recálculo
  sets: sets.map((s) => {
    const e = extrasNoPack.find((x) => x.id === s.id);
    // os extras entram como vieram (sem os campos "_"), igual ao gerar_pack.py do jogo
    if (e) return Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith("_")));
    return {
      id: s.id, titulo: s.t, artista: s.a, mapper: s.c, difs: s.d.length, estrelas: [s.d[0].st, s.d[s.d.length - 1].st],
      status: s.s, d: s.d.map((x) => ({ id: x.id, v: x.v, st: x.st })),
    };
  }),
};
writeFileSync(join(raiz, "data/pack-inicial.json"), JSON.stringify(pack, null, 1) + "\n");
console.log(`${sets.length} sets (${extrasNoPack.length} extras, ${baixados} .osu baixados), ${pack.tamanhoMB} MB, ${artesNovas} artes novas, ${semArte.length} sem arte${semArte.length ? ": " + semArte.join(", ") : ""}`);
