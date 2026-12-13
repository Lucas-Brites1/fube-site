// Gera js/capturas.js: a lista das capturas do jogo que já existem em cada língua.
//
//   node ferramentas/capturas.mjs
//
// As capturas em pt-BR ficam em img/jogo/<nome>[-p|-d|-q|-qp].jpg. As das outras línguas vão em
// img/jogo/<en|es|zh-Hans|ru>/ com os mesmos nomes. O site (imgJogo() em js/i18n.js) só usa uma captura
// traduzida se ela estiver na lista; senão mostra a de pt-BR. Assim nenhuma imagem dá 404.
// Rode de novo sempre que puser ou tirar capturas numa dessas pastas.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const jogo = join(raiz, "img", "jogo");
const LINGUAS = ["en", "es", "zh-Hans", "ru"];

const ptBR = new Set(readdirSync(jogo).filter((f) => f.endsWith(".jpg")));
const lista = {};
for (const cod of LINGUAS) {
  const pasta = join(jogo, cod);
  lista[cod] = existsSync(pasta) ? readdirSync(pasta).filter((f) => f.endsWith(".jpg")).sort() : [];
  const sem = lista[cod].filter((f) => !ptBR.has(f));
  if (sem.length) console.warn(`${cod}: sem versão pt-BR com o mesmo nome (não vão aparecer): ${sem.join(", ")}`);
  console.log(`${cod}: ${lista[cod].length} de ${ptBR.size} capturas`);
}

const corpo = `// Gerado por ferramentas/capturas.mjs: as capturas do jogo que já existem em cada língua (img/jogo/<cod>/).
// O que não está aqui sai em pt-BR (img/jogo/), então nenhuma imagem dá 404. Não edite à mão: rode o script.
export const CAPTURAS = ${JSON.stringify(lista, null, 1).replace(/\n\s*/g, " ")};
`;
writeFileSync(join(raiz, "js", "capturas.js"), corpo);
console.log("js/capturas.js gravado.");
