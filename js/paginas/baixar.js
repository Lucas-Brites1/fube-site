import { html, th, icone, tecla, n0, n1, data, corNivel } from "../base.js";
import { t, imgJogo } from "../i18n.js";
import { CONFIG } from "../config.js";
import { CHANGELOG } from "../conteudo.js";
import { cabecalho, setDeCapa } from "../pecas.js";
import * as api from "../api.js";

/** "≈ 97 MB" a partir dos bytes que o GitHub informa. */
export const megas = (b) => (b ? `≈ ${n0(Math.max(1, Math.round(b / 1048576)))} MB` : "");

const passos = () => [
  [t("Extraia o .zip"), t("Numa pasta sua (Documentos, Jogos…). Não precisa instalar nada."), null],
  [t("Abra o Fube.exe"), t("O jogo abre com uma animação curta. Qualquer tecla pula."), ["00b-abertura-logo", t("A abertura do Fube")]],
  [t("Entre ou siga sem conta"), th("O cubo de login aparece na primeira vez. {0} gira para Criar conta e {1} joga sem conta.", tecla("F2"), tecla("Esc")), ["00d-conta-entrar", t("O cubo de login do jogo")]],
  [t("Busque um mapa"), th("No menu, gire até <b>Mapas</b>, busque e aperte {0} para baixar. Depois é só jogar.", tecla("Enter")), ["04-baixar", t("A busca de mapas 4K dentro do jogo")]],
];

// Para quem mantém o site: o botão liga sozinho quando a release de CONFIG.download (js/config.js) tiver o .zip.
export default async function baixar(el) {
  document.title = t("Baixar o Fube grátis para Windows");
  const dl = CONFIG.download;
  const rel = await api.release();
  const tam = rel ? megas(rel.bytes) : "";
  const arquivo = rel?.arquivo || dl.arquivo;
  const sets = api.mapas();
  const difs = sets.flatMap((s) => s.d);
  const stMin = Math.min(...difs.map((d) => d.st)), stMax = Math.max(...difs.map((d) => d.st));
  let packMB = 0;
  try { packMB = (await (await fetch(CONFIG.pack)).json()).tamanhoMB || 0; } catch { /* sem o tamanho */ }
  const ultimo = CHANGELOG[0];
  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Baixar o Fube"), sub: t("Um .zip, sem instalador. Extraia em qualquer pasta e abra o Fube.exe. A busca de mapas já vem junto e liga sozinha."), set: setDeCapa(5) })}
  <div class="wrap pag">
    <div class="baixar-grade">
      <section class="painel baixar-cartao" aria-labelledby="tWin">
        <div class="plat">${icone("cubo")} ${t("Windows 10 e 11 · 64 bits")}</div>
        <h2 id="tWin">${t("Fube para Windows")}</h2>
        <div class="det num"><span>${t("Versão")} <b>${t(dl.versao)}</b></span>${tam ? html`<span>${t("Tamanho")} <b>${tam}</b></span>` : ""}<span>${t("Arquivo")} <b>${arquivo}</b></span>${rel?.quando ? html`<span>${t("Saiu em")} <b>${data(rel.quando)}</b></span>` : ""}</div>
        ${rel
          ? html`<a class="btn btn-prim btn-grande" href="${rel.url}">${icone("baixar")} ${t("Baixar {0}", arquivo)} ${tam ? html`<span class="dica">${tam}</span>` : ""}</a>
                 ${rel.sha256 ? html`<p class="hash"><span>SHA-256</span><code>${rel.sha256}</code></p>` : ""}`
          : html`<button class="btn btn-prim btn-grande" type="button" disabled>${icone("baixar")} ${t("Ainda não disponível")}</button>
                 <div class="aviso" role="note">${icone("info")}<span><b>${t("A versão {0} ainda está sendo empacotada.", dl.tag)}</b> ${t("O botão acima passa a funcionar assim que o .zip for publicado.")}</span></div>`}
        <p class="fraco" style="font-size:14.5px">${t("Última mudança:")} <a class="btn-txt" href="#/changelog">${t(ultimo.build)} · ${t(ultimo.itens[0][1])}</a></p>
      </section>
      <section class="painel" aria-labelledby="tReq">
        <div class="painel-cab"><h2 id="tReq">${t("Para jogar")}</h2></div>
        <div class="painel-corpo" style="padding-block:6px">
          <div class="linhas-info">
            <div><span>${t("Sistema")}</span><b>${t("Windows 10 ou 11, 64 bits")}</b></div>
            <div><span>${t("Vídeo")}</span><b>DirectX 11</b></div>
            <div><span>${t("Controle")}</span><b>${t("Teclado (D F J K)")}</b></div>
            <div><span>${t("Som")}</span><b>${t("Fone recomendado")}</b></div>
            <div><span>${t("Internet")}</span><b>${t("Só para mapas, conta e X1")}</b></div>
            <div><span>${t("Mac e Linux")}</span><b class="mais-fraco">${t("Ainda não")}</b></div>
          </div>
        </div>
      </section>
    </div>

    <section class="painel" aria-labelledby="tAviso">
      <div class="painel-cab"><h2 id="tAviso">${t("Se o Windows avisar")}</h2></div>
      <div class="painel-corpo aviso-windows">
        <p>${th("O Fube ainda não tem assinatura digital, então na primeira vez o Windows pode mostrar <b>“O Windows protegeu o computador”</b>. Esse aviso vem do filtro SmartScreen, que aparece para qualquer programa novo, e não quer dizer que o Windows achou um vírus. Clique em <b>Mais informações</b> e depois em <b>Executar assim mesmo</b>.")}</p>
        <p>${t("O .zip traz o jogo como o Unity gera, sem instalador e sem nada empacotado. Cada versão passa pelo antivírus do Windows antes de ser publicada.")}</p>
        <p class="fraco">${th("Para conferir se o arquivo chegou inteiro, rode no PowerShell, na pasta do download: {0}. O resultado tem que ser igual ao SHA-256 acima.", html`<code>Get-FileHash .\\${arquivo}</code>`)}</p>
      </div>
    </section>

    <section class="painel" aria-labelledby="tPassos">
      <div class="painel-cab"><h2 id="tPassos">${t("Como instalar")}</h2></div>
      <ol class="passos-inst" style="list-style:none;margin:0;padding:0">
        ${passos().map(([tit, txt, img]) => html`<li class="passo"><div><h3>${tit}</h3><p>${txt}</p></div>${img ? html`<img src="${imgJogo(img[0] + "-d.jpg")}" alt="${img[1]}" loading="lazy">` : html`<span></span>`}</li>`)}
      </ol>
    </section>

    <section class="painel" aria-labelledby="tPacote">
      <div class="painel-cab"><h2 id="tPacote">${t("O que vem no .zip")}</h2></div>
      <div class="pacote">
        <div><code>Fube.exe</code><p>${t("O jogo. Os seus dados (recordes, ajustes, mapas) ficam na pasta de dados do Windows, não aqui.")}</p></div>
        <div><code>mirror/</code><p>${t("A busca e o download de mapas 4K. Liga sozinho quando o Fube abre.")}</p></div>
        <div><code>Fube_Data/</code><p>${t("Arquivos do jogo. Não precisa mexer.")}</p></div>
      </div>
    </section>
    <section class="painel pack" aria-labelledby="tPack">
      <div class="painel-cab"><h2 id="tPack">${t("Pack inicial")}</h2><a class="btn-txt" href="#/mapas">${t("Ver os mapas")} ${icone("seta")}</a></div>
      <div class="painel-corpo pack-corpo">
        <div class="pack-num num">
          <div><b>${n0(sets.length)}</b><span>${t("mapas")}</span></div>
          <div><b>${n0(difs.length)}</b><span>${t("dificuldades")}</span></div>
          <div><b><span style="color:${corNivel(stMin)}">${n1(stMin)}</span>–<span style="color:${corNivel(stMax)}">${n1(stMax)}★</span></b><span>${t("estrelas")}</span></div>
          ${packMB ? html`<div><b>≈ ${n1(packMB / 1024)} GB</b><span>${t("para baixar")}</span></div>` : ""}
        </div>
        <p>${t("Mapas 4K da comunidade escolhidos para quem está começando, de várias dificuldades. Na primeira vez que você abre o Fube, ele pergunta se você quer baixar o pack. Os mapas vêm do mirror, um servidor com cópias dos mapas da comunidade. O Fube baixa um set por vez e pula os que já estão na sua biblioteca.")}</p>
        <p class="fraco">${t("Música e arte de cada mapa são dos seus artistas e mapeadores. O Fube não hospeda os arquivos. O jogo baixa cada set pelo número dele.")}</p>
      </div>
    </section>
    <div class="aviso aviso-mint">${icone("info")}<span><b>${t("Já tem mapas 4K?")}</b> ${t("Arraste um pacote .osz ou .fubox para a janela do Fube e ele entra na biblioteca. Um .osu ou .fubo abre no editor.")}</span></div>
  </div>`);
}
