// Gera a lista de mapas do site e o pack inicial a partir da biblioteca do jogo (library.json).
//
//   node ferramentas/mapas.mjs [library.json]
//
// Saídas:
//   data/mapas.js          window.FUBE_MAPAS: metadados públicos dos sets 4K (título, artista, mapeador, dificuldades)
//   data/pack-inicial.json o pack que o jogo oferece baixar pelo mirror na primeira vez: ids e um resumo de cada set
//   img/mapas/<id>-g.jpg   1600×600 (cabeçalhos) e <id>-p.jpg 480×270 (listas), recortados do fundo do mapa, só os que faltam
//
// Ficam de fora: sets sem id do osu! (feitos no editor do Fube, que o mirror não tem) e dificuldades que não são 4K.
// Nenhum arquivo de mapa ou música vai para o site: o jogo baixa cada set do mirror pelo id.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const fonte = process.argv[2] || join(process.env.USERPROFILE || "", "AppData/LocalLow/Fube/Fube/library.json");
const lib = JSON.parse(readFileSync(fonte, "utf8"));
const r2 = (x) => Math.round(x * 100) / 100;
const r1 = (x) => Math.round(x * 10) / 10;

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
        execFileSync("ffmpeg", ["-v", "error", "-y", "-i", s.backgroundPath, "-filter_complex",
          "[0]split=2[a][b];[a]scale=1600:600:force_original_aspect_ratio=increase,crop=1600:600[g];[b]scale=480:270:force_original_aspect_ratio=increase,crop=480:270[p]",
          "-map", "[g]", "-q:v", "5", g, "-map", "[p]", "-q:v", "5", p], { stdio: ["ignore", "ignore", "inherit"] });
        gravaOrigem(g, ORIGEM);
        gravaOrigem(p, ORIGEM);
        artesNovas++;
      } catch { /* fica sem arte */ }
    }
  }
  if (!existsSync(g) || !existsSync(p)) { set.sa = 1; semArte.push(s.setId); }
  sets.push(set);
  bytes += bytesDaPasta(s.folder);
}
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
  sets: sets.map((s) => ({
    id: s.id, titulo: s.t, artista: s.a, mapper: s.c, difs: s.d.length, estrelas: [s.d[0].st, s.d[s.d.length - 1].st],
    status: s.s, d: s.d.map((x) => ({ id: x.id, v: x.v, st: x.st })),
  })),
};
writeFileSync(join(raiz, "data/pack-inicial.json"), JSON.stringify(pack, null, 1) + "\n");
console.log(`${sets.length} sets (${pack.tamanhoMB} MB na biblioteca), ${artesNovas} artes novas, ${semArte.length} sem arte${semArte.length ? ": " + semArte.join(", ") : ""}`);
