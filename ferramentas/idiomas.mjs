// Confere as traduções do site (como o Tools/idiomas.py do jogo).
//
//   node ferramentas/idiomas.mjs              confere as 4 línguas: o que falta, o que sobra, {0}, tags HTML e plurais
//   node ferramentas/idiomas.mjs chaves       lista todas as chaves do site (JSON, com o arquivo de cada uma)
//   node ferramentas/idiomas.mjs faltando ru  só as chaves que faltam numa língua (JSON pronto para traduzir)
//
// As chaves saem do código: t("…"), tp(n, "…"), th("…") e k("…") em js/, e [data-t] / [data-ta] no index.html.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const LINGUAS = { en: 2, es: 2, "zh-Hans": 1, ru: 3 }; // quantas formas de plural cada uma tem

function arquivos(dir) {
  const out = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "lang") out.push(...arquivos(p)); }
    else if (n.endsWith(".js")) out.push(p);
  }
  return out;
}

const STR = String.raw`"((?:[^"\\]|\\.)*)"`;
const PADROES = [
  ["t", new RegExp(String.raw`(?<![\w.$])t\(\s*` + STR, "g")],
  ["th", new RegExp(String.raw`(?<![\w.$])th\(\s*` + STR, "g")],
  ["k", new RegExp(String.raw`(?<![\w.$])k\(\s*` + STR, "g")],
  ["tp", new RegExp(String.raw`(?<![\w.$])tp\([^"()]*(?:\([^"()]*\)[^"()]*)*,\s*` + STR, "g")],
];

/** Todas as chaves do site: Map(chave → { arquivos, plural }). */
export function chaves() {
  const m = new Map();
  const add = (ch, arq, plural) => {
    const e = m.get(ch) || { arquivos: new Set(), plural: false };
    e.arquivos.add(arq);
    e.plural ||= plural;
    m.set(ch, e);
  };
  for (const f of arquivos(join(raiz, "js"))) {
    const src = readFileSync(f, "utf8");
    const rel = relative(raiz, f).replaceAll("\\", "/");
    for (const [tipo, re] of PADROES) for (const x of src.matchAll(re)) add(JSON.parse(`"${x[1]}"`), rel, tipo === "tp");
  }
  const html = readFileSync(join(raiz, "index.html"), "utf8");
  for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
    const abre = tag[0];
    if (/\sdata-t[\s>]/.test(abre)) {
      const resto = html.slice(tag.index + abre.length);
      add(resto.slice(0, resto.indexOf("<")).trim(), "index.html", false);
    }
    const ta = abre.match(/\sdata-ta="([^"]*)"/);
    if (ta) for (const a of ta[1].split(/\s+/).filter(Boolean)) {
      const v = abre.match(new RegExp(`\\s${a}="([^"]*)"`));
      if (v) add(v[1], "index.html", false);
    }
  }
  return m;
}

async function dicionario(cod) {
  const src = readFileSync(join(raiz, "js", "lang", cod + ".js"), "utf8");
  return (await import(pathToFileURL(join(raiz, "js", "lang", cod + ".js")).href + "?" + src.length)).default;
}

const params = (s) => [...new Set(s.match(/\{\d+\}/g) || [])].sort().join(",");
const tags = (s) => (s.match(/<\/?[a-z]+[^>]*>/gi) || []).map((x) => x.replace(/\s.*?>/, ">")).sort().join("");
const semContexto = (ch) => (ch.includes("::") ? ch.slice(ch.indexOf("::") + 2) : ch);

async function conferir() {
  const todas = chaves();
  let problemas = 0;
  console.log(`${todas.size} chaves no site.`);
  for (const [cod, formas] of Object.entries(LINGUAS)) {
    const d = await dicionario(cod);
    const falta = [...todas.keys()].filter((ch) => !d[ch]); // vazia ("") também falta
    const sobra = Object.keys(d).filter((ch) => !todas.has(ch));
    const erros = [];
    for (const [ch, info] of todas) {
      const v = d[ch];
      if (!v) continue;
      const base = semContexto(ch);
      const fk = base.split("|"), fv = v.split("|");
      if (info.plural) {
        if (fv.length !== formas && !(fk.length === 1 && fv.length === 1)) erros.push(`plural: ${fv.length} formas (pede ${formas}): «${ch}»`);
        for (const f of fv) if (params(f) !== params(fk[Math.min(1, fk.length - 1)])) erros.push(`{n} diferente numa forma: «${ch}» → «${f}»`);
      } else {
        if (params(v) !== params(base)) erros.push(`{n} diferente: «${ch}» → «${v}»`);
      }
      if (tags(v) !== tags(base)) erros.push(`tags HTML diferentes: «${ch}» → «${v}»`);
      if (!v.trim()) erros.push(`só espaços: «${ch}»`);
    }
    const n = falta.length + sobra.length + erros.length;
    problemas += n;
    console.log(`\n${cod}: ${todas.size - falta.length}/${todas.size} traduzidas${n ? "" : ", tudo certo"}`);
    for (const ch of falta) console.log(`  falta: «${ch}»`);
    for (const ch of sobra) console.log(`  sobra (não está no site): «${ch}»`);
    for (const e of erros) console.log(`  ${e}`);
  }
  process.exitCode = problemas ? 1 : 0;
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "chaves") {
  console.log(JSON.stringify([...chaves()].map(([ch, i]) => ({ chave: ch, plural: i.plural, arquivos: [...i.arquivos] })), null, 1));
} else if (cmd === "faltando") {
  if (!(arg in LINGUAS)) { console.error("Língua: en, es, zh-Hans ou ru"); process.exit(2); }
  const d = await dicionario(arg).catch(() => ({}));
  const out = {};
  for (const [ch] of chaves()) if (!d[ch]) out[ch] = "";
  console.log(JSON.stringify(out, null, 2));
} else {
  await conferir();
}
