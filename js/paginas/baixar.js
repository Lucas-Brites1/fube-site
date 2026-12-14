import { html, th, icone, n0, n1, data } from "../base.js";
import { t, tp, imgJogo } from "../i18n.js";
import { CONFIG } from "../config.js";
import * as api from "../api.js";

/** "≈ 39 MB" a partir dos bytes. */
export const megas = (b) => (b ? `≈ ${n0(Math.max(1, Math.round(b / 1048576)))} MB` : "");

// Para quem mantém o site: o botão sai de data/versao.json (veja js/config.js e api.release()).
export default async function baixar(el) {
  document.title = t("Baixar o Fube grátis para Windows");
  const dl = CONFIG.download;
  const rel = await api.release();
  const arquivo = rel?.arquivo || dl.arquivo;
  const tam = rel ? megas(rel.bytes) : "";
  const sets = api.mapas();
  let packMB = 0;
  try { packMB = (await (await fetch(CONFIG.pack)).json()).tamanhoMB || 0; } catch { /* sem o tamanho */ }
  const gb = packMB ? n1(packMB / 1024) : "";
  // "Fube Beta 1.3 · 14 dez 2026 · Fube-FB1.3-Windows.zip"
  const linha = [html`<a href="#/changelog">${rel?.nome || t(dl.versao)}</a>`, rel?.quando ? data(rel.quando) : "", arquivo].filter(Boolean);
  const espaco = [rel?.extraido ? t("{0} para o jogo", `${n0(Math.round(rel.extraido / 1048576))} MB`) : "", gb ? t("cerca de {0} GB com o pack inicial", gb) : ""].filter(Boolean).join(", ");

  el.innerHTML = String(html`
  <section class="baixar-topo">
    <div class="wrap">
      <h1>${t("Baixar o Fube")}</h1>
      <p class="sub">${t("Jogo de ritmo 4K grátis para Windows 10 e 11, 64 bits. Um .zip, sem instalador.")}</p>
      ${rel
        ? html`<a class="btn btn-prim btn-grande baixar-botao" href="${rel.url}">${icone("baixar")} ${t("Baixar o Fube")} ${tam ? html`<span class="dica">${tam}</span>` : ""}</a>`
        : html`<button class="btn btn-prim btn-grande baixar-botao" type="button" disabled>${icone("baixar")} ${t("Ainda não disponível")}</button>`}
      <p class="baixar-linha num">${linha.map((x, i) => html`${i ? " · " : ""}${x}`)}</p>
    </div>
  </section>

  <div class="wrap baixar-pag">
    <h2 class="so-leitor">${t("Como instalar")}</h2>
    <ol class="baixar-passos">
      <li>
        <div class="passo-quadro passo-pasta" aria-hidden="true">
          <div class="pasta-cab"><i class="arq pasta"></i>Fube</div>
          <div class="pasta-lin on"><i class="arq exe"></i>Fube.exe</div>
          <div class="pasta-lin"><i class="arq"></i>Fube_Data</div>
          <div class="pasta-lin"><i class="arq"></i>mirror</div>
          <div class="pasta-lin"><i class="arq"></i>MonoBleedingEdge</div>
          <div class="pasta-lin fraca"><i class="arq"></i>UnityPlayer.dll</div>
        </div>
        <div class="passo-txt"><span class="passo-n num" aria-hidden="true">1</span><div><h3>${t("Extraia e abra Fube\\Fube.exe")}</h3><p>${t("Numa pasta sua, como Documentos ou Jogos. Não tem instalador. O jogo abre com uma animação curta.")}</p></div></div>
      </li>
      <li>
        <div class="passo-quadro passo-windows" aria-hidden="true">
          <b>${t("O Windows protegeu o computador")}</b>
          <i class="lin" style="width:86%"></i><i class="lin" style="width:72%"></i><i class="lin" style="width:52%"></i>
          <span class="mais-info">${t("Mais informações")}</span>
          <span class="nao-exec">${t("Não executar")}</span>
        </div>
        <div class="passo-txt"><span class="passo-n num" aria-hidden="true">2</span><div><h3>${t("Se o Windows avisar")}</h3><p>${th("Clique em <b>Mais informações</b> e depois em <b>Executar assim mesmo</b>. O aviso aparece porque o Fube ainda não tem assinatura digital.")}</p></div></div>
      </li>
      <li>
        <div class="passo-quadro"><img src="${imgJogo("09-pack-inicial-b.jpg")}" alt="${t("A pergunta do pack inicial no menu do Fube")}" width="640" height="480" loading="lazy"></div>
        <div class="passo-txt"><span class="passo-n num" aria-hidden="true">3</span><div><h3>${t("Aceite o pack inicial")}</h3><p>${gb
          ? tp(sets.length, "No menu, o jogo pergunta se você quer o pack inicial: {0} mapas, ≈ {1} GB. Eles baixam dois por vez, e dá para jogar enquanto isso.", gb)
          : tp(sets.length, "No menu, o jogo pergunta se você quer o pack inicial, com {0} mapas. Eles baixam dois por vez, e dá para jogar enquanto isso.")}</p></div></div>
      </li>
    </ol>

    <div class="baixar-mais painel">
      <details>
        <summary><b>${t("Requisitos")}</b><span>${t("DirectX 11, teclado, fone recomendado. Internet só para mapas, conta e X1.")}</span></summary>
        <div class="linhas-info det-corpo">
          <div><span>${t("Sistema")}</span><b>${t("Windows 10 ou 11, 64 bits")}</b></div>
          <div><span>${t("Vídeo")}</span><b>DirectX 11</b></div>
          <div><span>${t("Controle")}</span><b>${t("Teclado (D F J K)")}</b></div>
          <div><span>${t("Som")}</span><b>${t("Fone recomendado")}</b></div>
          <div><span>${t("Internet")}</span><b>${t("Só para mapas, conta e X1")}</b></div>
          ${espaco ? html`<div><span>${t("Espaço")}</span><b>${espaco}</b></div>` : ""}
          <div><span>${t("Mac e Linux")}</span><b class="mais-fraco">${t("Ainda não")}</b></div>
        </div>
      </details>
      <details>
        <summary><b>${t("Conferir o arquivo")}</b><span>${t("SHA-256 e o comando do PowerShell")}</span></summary>
        <div class="det-corpo det-texto">
          ${rel?.sha256 ? html`<p class="hash"><span>SHA-256</span><code>${rel.sha256}</code></p>` : ""}
          <p>${th("Para conferir se o arquivo chegou inteiro, rode no PowerShell, na pasta do download: {0}. O resultado tem que ser igual ao SHA-256 acima.", html`<code>Get-FileHash .\\${arquivo}</code>`)}</p>
          <p class="fraco">${t("O .zip traz o jogo como o Unity gera, sem instalador e sem nada empacotado. Cada versão passa pelo antivírus do Windows antes de ser publicada.")}</p>
        </div>
      </details>
      <details>
        <summary><b>${t("O que vem no .zip")}</b><span>${t("A pasta Fube, com o Fube.exe, os arquivos do jogo e o mirror")}</span></summary>
        <div class="pacote det-corpo">
          <div><code>Fube.exe</code><p>${t("O jogo. Os seus dados (recordes, ajustes, mapas) ficam na pasta de dados do Windows, não aqui.")}</p></div>
          <div><code>mirror/</code><p>${t("A busca e o download de mapas 4K. Liga sozinho quando o Fube abre.")}</p></div>
          <div><code>Fube_Data/</code><p>${t("Arquivos do jogo. Não precisa mexer.")}</p></div>
        </div>
      </details>
      <details>
        <summary><b>${t("Já tem mapas 4K?")}</b><span>${t("Arraste um .osz ou .fubox para a janela do Fube")}</span></summary>
        <div class="det-corpo det-texto"><p>${t("Arraste um pacote .osz ou .fubox para a janela do Fube e ele entra na biblioteca. Um .osu ou .fubo abre no editor.")}</p></div>
      </details>
    </div>
  </div>`);
}
