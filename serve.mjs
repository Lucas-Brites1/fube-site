// Servidor local do site (só para testar): node serve.mjs  →  http://localhost:5178
// Sem dependências. Serve só os arquivos desta pasta, só em 127.0.0.1.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(fileURLToPath(new URL(".", import.meta.url)));
const porta = Number(process.env.PORT) || 5178;
const tipos = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".ttf": "font/ttf", ".woff2": "font/woff2", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8",
};

createServer(async (req, res) => {
  try {
    let caminho = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (caminho.endsWith("/")) caminho += "index.html";
    const arq = normalize(join(raiz, caminho));
    if (arq !== raiz && !arq.startsWith(raiz + sep)) { res.writeHead(403).end(); return; }
    const st = await stat(arq);
    if (!st.isFile()) throw new Error("não é arquivo");
    const corpo = await readFile(arq);
    res.writeHead(200, { "Content-Type": tipos[extname(arq).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(corpo);
  } catch {
    // como o GitHub Pages: o que não existe recebe o 404.html, com status 404
    try {
      const corpo = await readFile(join(raiz, "404.html"));
      res.writeHead(404, { "Content-Type": tipos[".html"], "Cache-Control": "no-cache" }).end(corpo);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Não encontrado");
    }
  }
}).listen(porta, "127.0.0.1", () => console.log(`Fube site em http://localhost:${porta}`));
