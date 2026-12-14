// Gera as imagens do jogo que o site usa, em cada língua, a partir das capturas 1920x1080 do modo -shots.
//
//   node ferramentas/capturas-jogo.mjs [pasta] [nome ...]
//
// pasta: onde estão <pt-BR|en|es|zh-Hans|ru>/<nome>.png (padrão: ../fube/Capturas/site)
// nome:  só essas telas (padrão: todas da TABELA). Ex.: node ferramentas/capturas-jogo.mjs "" c14-muitas-playlists
//
// pt-BR vai para img/jogo/<nome>*.jpg; as outras línguas para img/jogo/<cod>/ com os mesmos nomes. Cada tela sai em:
//   <nome>.jpg 1600x900 · -p 800x450 · -d 480x270 (recorte de detalhe, miniaturas) · -q 900x900 e -qp 540x540
//   (recorte quadrado) · -b 640x480 (recorte 4:3, imagens dos passos do Baixar). Só sai o que a TABELA pede. Cada JPG leva a origem gravada
//   (comentário "impeccable:prompt"), que `impeccable embed-prompt --scan img/` confere.
// No fim roda ferramentas/capturas.mjs, que refaz js/capturas.js (a lista que imgJogo() consulta).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const FONTE = process.argv[2] || join(raiz, "..", "fube", "Capturas", "site");
const SO = process.argv.slice(3);
const LINGUAS = { "pt-BR": "", en: "en", es: "es", "zh-Hans": "zh-Hans", ru: "ru" };

// d: recorte de detalhe [x, y, largura, altura] em coordenadas 1600x900 (16:9). q: x do recorte quadrado 900x900.
// b: recorte 4:3 [x, y, largura, altura] em coordenadas 1600x900, para os passos da página Baixar.
const TABELA = {
  "00b-abertura-logo": { d: [560, 297, 480, 270] },
  "00d-conta-entrar": { d: [416, 216, 736, 414] },
  "00f2-menu-um-jogador": { d: [480, 225, 640, 360], q: 335 },
  "01-selecao": { q: 330 },
  "03-ajustes": { d: [352, 180, 800, 450] },
  "04-baixar": { d: [160, 153, 800, 450] },
  "06-notas-selecao": { d: [464, 272, 672, 378], q: 350 },
  "06d-partida": { d: [480, 360, 720, 405], q: 350 },
  "06g-frenesi": {},
  "06k-frenesi-pontos": { d: [517, 33, 800, 450] },
  "08-resultados": { d: [538, 170, 800, 450], q: 532 }, // tela de resultados da FB1.2: título, rank, pontos e acertos
  "09-pack-inicial": { b: [499, 224, 603, 452] }, // o miolo da pergunta do pack inicial no menu (FB1.2, Capturas/fb12-pack/p02-primeira-vez.png)
  "c14-muitas-playlists": { d: [64, 108, 800, 450] },
  "x1-2-06-partida": { d: [32, 96, 800, 450], q: 350 },
};

const K = 1920 / 1600; // as contas da tabela são em 1600x900; a fonte é 1920x1080
const px = (n) => Math.round(n * K);

// grava a origem num segmento COM logo depois do início do JPG (o mesmo formato do embed-prompt)
function gravaOrigem(arq, texto) {
  const jpg = readFileSync(arq);
  const corpo = Buffer.concat([Buffer.from("impeccable:prompt\0", "latin1"), Buffer.from(texto, "latin1")]);
  const cab = Buffer.from([0xff, 0xfe, (corpo.length + 2) >> 8, (corpo.length + 2) & 0xff]);
  writeFileSync(arq, Buffer.concat([jpg.subarray(0, 2), cab, corpo, jpg.subarray(2)]));
}

let feitos = 0;
const faltando = [];
for (const [lingua, pasta] of Object.entries(LINGUAS)) {
  const destino = join(raiz, "img", "jogo", pasta);
  mkdirSync(destino, { recursive: true });
  for (const [nome, t] of Object.entries(TABELA)) {
    if (SO.length && !SO.includes(nome)) continue;
    const fonte = join(FONTE, lingua, `${nome}.png`);
    if (!existsSync(fonte)) { faltando.push(`${lingua}/${nome}`); continue; }
    const saidas = [
      { suf: "", f: "scale=1600:900:flags=lanczos", q: 3, o: "reduzida para 1600x900" },
      { suf: "-p", f: "scale=800:450:flags=lanczos", q: 3, o: "reduzida para 800x450" },
    ];
    if (t.d) {
      const [x, y, w, h] = t.d;
      saidas.push({ suf: "-d", f: `crop=${px(w)}:${px(h)}:${px(x)}:${px(y)},scale=480:270:flags=lanczos`, q: 3, o: `recorte de detalhe (x=${x} y=${y} ${w}x${h} em 1600x900) em 480x270, para miniaturas` });
    }
    if (t.b) {
      const [x, y, w, h] = t.b;
      saidas.push({ suf: "-b", f: `crop=${px(w)}:${px(h)}:${px(x)}:${px(y)},scale=640:480:flags=lanczos`, q: 3, o: `recorte 4:3 (x=${x} y=${y} ${w}x${h} em 1600x900) em 640x480, para os passos do Baixar` });
    }
    if (t.q != null) {
      saidas.push({ suf: "-q", f: `crop=1080:1080:${px(t.q)}:0,scale=900:900:flags=lanczos`, q: 3, o: `recorte quadrado (900x900, x=${t.q}) para a face do cubo do inicio` });
      saidas.push({ suf: "-qp", f: `crop=1080:1080:${px(t.q)}:0,scale=540:540:flags=lanczos`, q: 3, o: `recorte quadrado (540x540, x=${t.q}) para a face do cubo do inicio` });
    }
    const filtro = `[0]split=${saidas.length}${saidas.map((_, i) => `[s${i}]`).join("")};` +
      saidas.map((s, i) => `[s${i}]${s.f}[o${i}]`).join(";");
    const args = ["-v", "error", "-y", "-i", fonte, "-filter_complex", filtro];
    for (const [i, s] of saidas.entries()) args.push("-map", `[o${i}]`, "-q:v", String(s.q), join(destino, `${nome}${s.suf}.jpg`));
    execFileSync("ffmpeg", args, { stdio: ["ignore", "inherit", "inherit"] });
    for (const s of saidas) {
      gravaOrigem(join(destino, `${nome}${s.suf}.jpg`),
        `origin: captura real do jogo Fube (${nome}, lingua ${lingua}), modo de captura -shots com o jogador ficticio "Player 1" #1; ${s.o}; nao gerada por IA`);
      feitos++;
    }
  }
}
console.log(`${feitos} imagens geradas.`);
if (faltando.length) console.warn(`Sem captura (ficam como estavam): ${faltando.join(", ")}`);
execFileSync(process.execPath, [join(raiz, "ferramentas", "capturas.mjs")], { stdio: "inherit" });
