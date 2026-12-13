import { html, raw, icone, esc, data, dataCurta, glifoCubo, varArte } from "../base.js";
import { NOTICIAS, CHANGELOG } from "../conteudo.js";
import { t, k } from "../i18n.js";
import { cabecalho, imgNoticia, setDeCapa } from "../pecas.js";

const TIPO = { novo: [k("Novo"), "#3BE59A"], melhorou: [k("Melhorou"), "#4A8DFF"], corrigido: [k("Corrigido"), "#FFC94A"] };

const abas = (ativa) => html`<a href="#/noticias" class="${ativa === "n" ? "on" : ""}" ${raw(ativa === "n" ? 'aria-current="page"' : "")}>${t("Notícias")}</a><a href="#/changelog" class="${ativa === "c" ? "on" : ""}" ${raw(ativa === "c" ? 'aria-current="page"' : "")}>${t("Changelog")}</a>`;
const meta = (n, longa = false) => html`<span class="meta-n"><span class="chip" style="--c:${n.cor}">${t(n.tag)}</span><time datetime="${n.data}">${longa ? data(Date.parse(n.data)) : dataCurta(Date.parse(n.data))}</time></span>`;

export async function noticias(el) {
  document.title = t("Notícias do Fube");
  const [primeira, ...resto] = NOTICIAS;
  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Notícias"), sub: t("O que entrou no jogo, contado com calma e com capturas de tela. A lista completa de mudanças fica no changelog."), set: setDeCapa(3), abas: abas("n") })}
  <div class="wrap pag">
    <a class="painel noticia-grande" href="#/noticias/${primeira.slug}">
      <span class="img"><img src="${imgNoticia(primeira, "g")[0]}" alt=""></span>
      <span class="txt"><h2>${t(primeira.titulo)}</h2>${meta(primeira)}<p>${t(primeira.resumo)}</p><span class="btn-txt">${t("Ler a notícia")} ${icone("seta")}</span></span>
    </a>
    <div class="grade-noticias">
      ${resto.map((n) => html`<a class="painel cnoticia" href="#/noticias/${n.slug}">
        <span class="img"><img src="${imgNoticia(n)[0]}" alt="" loading="lazy"></span>
        <span class="txt"><h3>${t(n.titulo)}</h3>${meta(n)}<p>${t(n.resumo)}</p></span>
      </a>`)}
    </div>
  </div>`);
}

/** **negrito** e `código` nos textos das notícias. */
function texto(s) {
  return raw(esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`(.+?)`/g, "<code>$1</code>"));
}

export async function noticia(el, { args }) {
  const n = NOTICIAS.find((x) => x.slug === args[0]);
  if (!n) {
    document.title = t("Notícia não encontrada no Fube");
    el.innerHTML = String(html`<div class="wrap erro404"><div>${raw(glifoCubo())}<h1>${t("Essa notícia não existe")}</h1><p>${t("O endereço pode ter mudado. Todas as notícias estão na lista.")}</p><a class="btn btn-prim" href="#/noticias">${icone("voltar")} ${t("Todas as notícias")}</a></div></div>`);
    return;
  }
  document.title = t("{0}, nas notícias do Fube", t(n.titulo));
  const i = NOTICIAS.indexOf(n);
  const prox = NOTICIAS[i + 1] || NOTICIAS[0];
  const [img, legenda] = imgNoticia(n, "g");
  el.innerHTML = String(html`
  <section class="cab artigo-topo" style="${varArte(img)}">
    <div class="wrap">
      <a class="voltar" href="#/noticias">${icone("voltar")} ${t("Notícias")}</a>
      <h1 style="margin-top:18px">${t(n.titulo)}</h1>
      ${meta(n, true)}
    </div>
  </section>
  <div class="wrap">
    <article class="artigo">
      <figure><img src="${img}" alt="${legenda}"><figcaption>${legenda}</figcaption></figure>
      ${n.corpo.map((p) => html`<p>${texto(t(p))}</p>`)}
      ${prox !== n ? html`<a class="painel proxima" href="#/noticias/${prox.slug}" aria-label="${prox === NOTICIAS[0] ? t("A notícia mais nova") : t("Próxima notícia")}: ${t(prox.titulo)}">
        <img src="${imgNoticia(prox, "d")[0]}" alt="" loading="lazy">
        <span><h3>${t(prox.titulo)}</h3>${meta(prox)}</span>
        ${icone("seta")}
      </a>` : ""}
    </article>
  </div>`);
}

export async function changelog(el) {
  document.title = t("Changelog do Fube");
  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Changelog"), sub: t("Tudo o que mudou, por build, do mais novo para o mais antigo."), set: setDeCapa(4), abas: abas("c") })}
  <div class="wrap pag">
    <div class="versoes">
      ${CHANGELOG.map((v) => html`<section class="painel versao">
        <div class="quando"><b>${t(v.build)}</b><span>${data(Date.parse(v.data + "T12:00:00-03:00"))}</span></div>
        <ul>${v.itens.map(([tipo, txt]) => html`<li><span class="chip" style="--c:${TIPO[tipo][1]}">${t(TIPO[tipo][0])}</span><span>${t(txt)}</span></li>`)}</ul>
      </section>`)}
    </div>
  </div>`);
}
