import { html, raw, th, esc, icone, tecla, n0, n1, nx, pct, pctx, janelas, JULG, fpDe, nota, chipNota, corNivel, PONTOS_JULG, FRENESI, pontosMax, MODS, multMods } from "../base.js";
import { t, k, cultura, imgJogo } from "../i18n.js";
import { Pista } from "../pista.js";
import { cabecalho } from "../pecas.js";

const SECOES = [
  ["basico", k("O básico")],
  ["treino", k("Experimente aqui")],
  ["julgamentos", k("Julgamentos")],
  ["seguradas", k("Notas seguradas")],
  ["notas", k("Notas e precisão")],
  ["pontos", k("Pontos")],
  ["frenesi", k("Frenesi")],
  ["fp", k("FP e ranking")],
  ["mods", k("Mods")],
  ["velocidade", k("Velocidade e offset")],
  ["atalhos", k("Atalhos")],
  ["mais", k("X1, coleções e editor")],
];

// [onde, tecla, o que faz] (onde e o que faz são chaves; as teclas ficam como no jogo)
const ATALHOS = [
  [k("Menu"), "← →", k("gira o cubo das opções")], [k("Menu"), k("1 a 7"), k("vai direto para uma opção")],
  [k("Biblioteca"), "← →", k("rola o dado e troca a música")], [k("Biblioteca"), "↑ ↓", k("gira o dado e troca a dificuldade")],
  [k("Biblioteca"), "Enter", k("joga")], [k("Biblioteca"), "Ctrl Enter", k("autoplay")], [k("Biblioteca"), "F2", k("música aleatória")],
  [k("Biblioteca"), "F4 · F5 · F7", k("favorito · guardar em… · playlists")], [k("Qualquer tela"), "F1", k("Ajustes (Tab troca de aba)")],
  [k("Qualquer tela"), k("Alt + roda"), k("volume (o cubo do canto)")], [k("Partida"), "Esc", k("pausa")], [k("Partida"), "+ −", k("velocidade")],
  [k("Partida"), k("Espaço"), k("solta o frenesi")], [k("Resultados"), "R", k("joga de novo")], [k("Qualquer tela"), "F8", "X1"], [k("Biblioteca"), "Ctrl E", k("editor de mapas")],
  [k("Biblioteca"), "Ctrl M", k("mods")], [k("Fora da partida"), "F10", k("jogadores online e conversa")],
];
// [código, o que faz] na ordem do seletor do jogo (os textos são os do jogo)
const MODS_TEXTO = [
  ["OC", k("As notas somem antes de chegar.")], ["NB", k("Uma fumaça no meio do caminho esconde as notas.")],
  ["PU", k("As notas só acendem na batida.")], ["MI", k("Notas falsas que se estilhaçam no caminho.")],
  ["EB", k("Cada nota nasce em outra coluna e rola até a dela.")], ["DA", k("A cada 8 compassos as colunas giram um passo.")],
  ["DB", k("A música toca a 1,5× com o mesmo tom.")], ["VD", k("Um erro e o cubo quebra.")],
];
const TECLAS_TRADUZIDAS = new Set(["1 a 7", "Alt + roda", "Espaço"]);

export default async function comoJogar(el) {
  document.title = t("Como jogar Fube, o jogo de ritmo 4K");
  const j8 = janelas(8, 5).ms;
  const jFacil = janelas(8, 1.5).ms;
  const pesos = [100, 98.36, 65.57, 32.79, 16.39, 0];
  // porcentagens na língua escolhida: "98,4%", "+3,4%", "−12%"
  const p1 = (x) => new Intl.NumberFormat(cultura(), { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x / 100);
  const pc = (x) => new Intl.NumberFormat(cultura(), { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(x).replace("-", "−");
  const ACCS = [1, 0.99, 0.98, 0.97, 0.95, 0.9];
  const ESTRELAS = [1, 2, 3, 3.5, 4, 5, 6, 7, 8];
  const ms = (x) => t("±{0} ms", n0(Math.floor(x)));
  const passou = (x) => t("passou de ±{0} ms", n0(Math.floor(x)));
  const teclaDe = (x) => (TECLAS_TRADUZIDAS.has(x) ? t(x) : x);
  const ESPACO = tecla(t("Espaço"));

  el.innerHTML = String(html`
  ${cabecalho({ titulo: t("Como jogar"), sub: t("O Fube usa quatro teclas, D F J K por padrão. Dá para testar no treino logo abaixo, no navegador."), arte: imgJogo("06d-partida.jpg") })}
  <div class="wrap">
    <div class="cj-grade">
      <nav class="indice" aria-label="${t("Nesta página")}">${SECOES.map(([id, n]) => html`<a href="#/como-jogar" data-alvo="${id}">${t(n)}</a>`)}</nav>
      <div>
        <section class="cj-sec" id="basico">
          <h2>${t("O básico")}</h2>
          <p>${th("Cada tecla tem um cubo na pista, e as notas vêm deslizando até esses cubos. <strong>Aperte a tecla quando a nota entrar no cubo</strong>. Ao apertar, o cubo afunda e acende, e a cada acerto ele rola um quarto de volta.")}</p>
          <p>${th("As teclas padrão são <strong>D F J K</strong>: indicadores no F e no J, médios no D e no K. Cada cubo tem a sua tecla e a sua cor, e dá para trocar as duas em Ajustes → Teclas.")}</p>
          <div class="teclas-pista">${[["D", "#4A8DFF", k("médio esq.")], ["F", "#3BE59A", k("indicador")], ["J", "#3BE59A", k("indicador")], ["K", "#4A8DFF", k("médio dir.")]].map(([tc, c, d]) => html`<div class="tecla-cubo" style="--c:${c}"><span style="text-align:center">${tc}<small>${t(d)}</small></span></div>`)}</div>
        </section>

        <section class="cj-sec" id="treino">
          <h2>${t("Experimente aqui")}</h2>
          <p>${th("Uma pista de treino no navegador, sem som. Aperte <strong>D F J K</strong> (ou toque na coluna, no celular) quando a nota entrar no cubo. Os acertos usam as mesmas janelas do jogo.")}</p>
          <div class="painel treino">
            <div class="palco" style="position:relative">
              <canvas id="cvTreino" aria-label="${t("Pista de treino: use D F J K")}"></canvas>
              <div class="comecar" id="comecar"><button class="btn btn-prim btn-grande" type="button">${icone("comojogar")} ${t("Começar")} <span class="dica">Enter</span></button></div>
            </div>
            <div class="lado">
              <div><div class="acc num" id="tAcc">${pct(1)}</div><div class="combo num" id="tCombo">${t("combo {0}", 0)}</div></div>
              <div class="jtab" id="tJulg"></div>
              <div class="ctrl">
                <button class="btn btn-sec" type="button" id="tCalmo" aria-pressed="true">${t("Calmo")}</button>
                <button class="btn btn-sec" type="button" id="tDe-novo">${t("Recomeçar")}</button>
              </div>
              <p class="mais-fraco" style="font-size:13.5px">${t("Calmo deixa só as notas na batida. Desligue para o mapa inteiro.")}</p>
            </div>
          </div>
        </section>

        <section class="cj-sec" id="julgamentos">
          <h2>${t("Julgamentos")}</h2>
          <p>${th("Cada nota é julgada pela distância até o tempo certo. As janelas vêm da <strong>OD</strong> do mapa e, nos mapas fáceis, crescem. Até <strong>1,5★ o Perfeito vale ±50 ms</strong>, e a ajuda some em 4★. Embaixo do combo, os ms mostram se você foi cedo (azul) ou tarde (laranja).")}</p>
          <div class="rolagem"><table class="tab-simples">
            <thead><tr><th>${t("Julgamento")}</th><th>${t("OD 8, de 4★ para cima")}</th><th>${t("OD 8, até 1,5★")}</th><th>${t("Vale na precisão")}</th></tr></thead>
            <tbody>${JULG.map((j, i) => html`<tr><td><b style="color:${j.cor}">${j.nome.toUpperCase()}</b></td><td class="num">${i < 5 ? ms(j8[i]) : passou(j8[4])}</td><td class="num">${i < 5 ? ms(jFacil[i]) : passou(jFacil[4])}</td><td class="num">${p1(pesos[i])}</td></tr>`)}</tbody>
          </table></div>
        </section>

        <section class="cj-sec" id="seguradas">
          <h2>${t("Notas seguradas")}</h2>
          <p>${th("A nota segurada é um <strong>tubo</strong> da cor da coluna que termina numa <strong>moldura branca</strong>. Aperte quando o começo chegar, segure (o cubo pisca no ritmo e rola na vertical) e <strong>solte quando a moldura chegar</strong>. O começo e o fim são julgados separadamente.")}</p>
        </section>

        <section class="cj-sec" id="notas">
          <h2>${t("Notas e precisão")}</h2>
          <p>${t("A precisão é a média do que cada julgamento vale (a última coluna da tabela de julgamentos). A nota sai da precisão no fim:")}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">${[["S+", pctx(0.99)], ["S", pctx(0.95)], ["A", pctx(0.9)], ["B", pctx(0.8)], ["C", pctx(0.7)], ["D", t("abaixo")], ["F", t("falhou")]].map(([g, x]) => html`<div style="display:grid;gap:6px;justify-items:center">${chipNota(g, true)}<span class="mais-fraco num" style="font-size:13px">${x}</span></div>`)}</div>
        </section>

        <section class="cj-sec" id="pontos">
          <h2>${t("Pontos")}</h2>
          <p>${th("Os pontos <strong>não têm teto</strong>. Cada nota soma o valor do julgamento <strong>× o multiplicador do combo × o do frenesi</strong>. Mapas maiores e combos mais longos dão mais pontos.")}</p>
          <div class="rolagem"><table class="tab-simples">
            <thead><tr><th>${t("Julgamento")}</th><th>${t("Pontos da nota")}</th><th>${t("No combo 1000 (×11)")}</th><th>${t("E com o frenesi aceso (×2)")}</th></tr></thead>
            <tbody>${JULG.map((j, i) => html`<tr><td><b style="color:${j.cor}">${j.nome.toUpperCase()}</b></td><td class="num">${n0(PONTOS_JULG[i])}</td><td class="num">${n0(PONTOS_JULG[i] * 11)}</td><td class="num">${n0(PONTOS_JULG[i] * 22)}</td></tr>`)}</tbody>
          </table></div>
          <p>${th("<strong>Combo:</strong> o multiplicador é <strong>1 + combo ÷ 100</strong>. Combo 50 dá ×1,5, combo 300 dá ×4 e de 1000 em diante fica em ×11. Um ERRO zera o combo e o multiplicador volta a ×1; os outros julgamentos mantêm o combo.")}</p>
          <p>${th("<strong>Frenesi:</strong> com ele aceso, cada nota vale o dobro (veja abaixo).")}</p>
          <p class="mais-fraco">${th("Exemplo: num mapa de {0} notas, tudo PERFEITO e o frenesi aceso assim que enche, dá {1} pontos. Os recordes feitos antes desta conta (de 0 a 1.000.000) continuam guardados e aparecem como <em>pontuação antiga</em>; os FP deles saem só da precisão.", n0(1200), n0(pontosMax(1200)))}</p>
        </section>

        <section class="cj-sec" id="frenesi">
          <h2>${t("Frenesi")}</h2>
          <p>${th("Acertos enchem o <strong>cubinho de vidro</strong> embaixo da barra de vida, e {0} PERFEITOS seguidos enchem do zero. Cheio, ele fica <strong>PRONTO</strong> e espera o {1}. Aceso, <strong>cada nota vale ×2</strong>, uma luz corre pelos cubos no ritmo e ele dura enquanto você acertar.", FRENESI.encher, ESPACO)}</p>
          <div class="rolagem"><table class="tab-simples">
            <thead><tr><th>${t("Julgamento")}</th><th>${t("Enchendo")}</th><th>${t("Aceso, a cada nota")}</th></tr></thead>
            <tbody>${JULG.map((j, i) => html`<tr><td><b style="color:${j.cor}">${j.nome.toUpperCase()}</b></td><td class="num">${pc(FRENESI.enchendo[i])}</td><td class="num">${pc(FRENESI.aceso[i])}</td></tr>`)}</tbody>
          </table></div>
          <p>${th("Aceso, PERFEITO e ÓTIMO enchem o cubo, BOM e OK tiram um pouco, RUIM tira bastante e ERRO esvazia rápido. Dois ERROS seguidos apagam na hora. Na prática, <strong>com 98,5% ou mais e sem errar, a primeira ativação vai até o fim do mapa</strong>. Com 97% ela chega ao fim em pouco mais da metade das partidas; com 95%, apaga umas três vezes por mapa (simulado em mapas de 3,5★).")}</p>
          <p>${th("Se apagar, <strong>o cubo trinca</strong>, volta a encher do zero, na metade da velocidade, e espera o {0} de novo. Nas pausas da música nada muda.", ESPACO)}</p>
          <p>${th("O tempo aceso conta nos FP. Cada nota pesa as <strong>notas por segundo em volta dela</strong> (2 segundos), então segurar o frenesi nas partes mais agitadas vale mais. As {0} primeiras notas (o tempo de encher e soltar) ficam fora dessa conta.", FRENESI.foraDaConta)}</p>
        </section>

        <section class="cj-sec" id="fp">
          <h2>${t("FP e ranking")}</h2>
          <p>${th("FP (Fube Points) saem dos recordes. Cada recorde vale <strong>26,6 × estrelas<sup>2,1</sup> × ((precisão − 75%) ÷ 25%)<sup>2,2</sup> × (1 + 0,3 × frenesi) × mods</strong>, onde <strong>frenesi</strong> é a parte do mapa jogada com ele aceso, pesada pelas partes agitadas (0 a 100%), e <strong>mods</strong> é o multiplicador dos mods ligados (1 sem mods). O total soma do melhor para o pior, <strong>cada um valendo 5% menos que o anterior</strong>. Só o melhor de cada mapa conta.")}</p>
          <p>${th("Quem joga com a conta entra no <strong>ranking global</strong>, que o jogo abre pelo cubo Ranking do menu e o site mostra em <a href=\"#/rankings\">Rankings</a>. Os recordes que já estavam no PC sobem na primeira vez que você entra na conta.")}</p>
          <p>${th("Num mapa de 3,5★, 98% com o frenesi o mapa todo dá <strong>{0} FP</strong> e 100% dá <strong>{1} FP</strong>. Sem o frenesi, os mesmos 98% dão {2}.", n0(fpDe(3.5, 0.98, 1)), n0(fpDe(3.5, 1, 1)), n0(fpDe(3.5, 0.98, 0)))}</p>
          <div class="rolagem"><table class="tab-simples">
            <thead><tr><th>${t("Frenesi o mapa todo")}</th>${ACCS.map((a) => html`<th class="num">${pctx(a)}</th>`)}</tr></thead>
            <tbody>${ESTRELAS.map((s) => html`<tr><td><b style="color:${corNivel(s)}">${nx(s)}★</b></td>${ACCS.map((a) => html`<td class="num">${n0(fpDe(s, a, 1))}</td>`)}</tr>`)}</tbody>
          </table></div>
          <div class="painel calc">
            <div>
              <label><span class="lin">${t("Estrelas do mapa")} <b class="num" id="vSt"></b></span><input type="range" id="cSt" min="1" max="9" step="0.05" value="3.5"></label>
              <label><span class="lin">${t("Precisão")} <b class="num" id="vAcc"></b></span><input type="range" id="cAcc" min="0.75" max="1" step="0.0005" value="0.98"></label>
              <label><span class="lin">${t("Frenesi aceso")} <b class="num" id="vFr"></b></span><input type="range" id="cFr" min="0" max="1" step="0.01" value="1"></label>
              <div class="calc-mods"><span class="lin">${t("Mods")} <b class="num" id="vMods"></b></span><div class="pilulas" id="cMods" role="group" aria-label="${t("Mods")}">${MODS_TEXTO.map(([c]) => html`<button type="button" class="pilula" data-mod="${c}" aria-pressed="false">${t(MODS[c][0])}</button>`)}</div></div>
            </div>
            <div class="res"><b class="num" id="vFp"></b><span>${t("FP deste recorde")}</span><span id="vSem"></span><div id="vNota"></div></div>
          </div>
        </section>

        <section class="cj-sec" id="mods">
          <h2>${t("Mods")}</h2>
          <p>${th("Na seleção de músicas, {0} abre os mods. Cada mod deixa o mapa mais difícil de um jeito e multiplica os pontos e o FP. Ligados juntos, os multiplicadores se multiplicam: Oculto com Dobro vale <strong>×{1}</strong>, e todos os que combinam chegam a <strong>×{2}</strong>. Oculto e Pulso não combinam. Com Dobro a música fica mais rápida, mas as estrelas do mapa não mudam.", tecla("Ctrl M"), nx(multMods("OC DB")), nx(multMods("NB PU MI EB DA DB VD")))}</p>
          <div class="rolagem"><table class="tab-simples">
            <thead><tr><th>${t("Mod")}</th><th class="num">FP</th><th>${t("O que faz")}</th></tr></thead>
            <tbody>${MODS_TEXTO.map(([c, txt]) => html`<tr><td><b class="mods-txt">${t(MODS[c][0])}</b></td><td class="num">×${nx(MODS[c][1])}</td><td>${t(txt)}</td></tr>`)}</tbody>
          </table></div>
          <p class="mais-fraco">${t("Os mods ficam ligados até fechar o jogo e aparecem no recorde, no placar do mapa e no perfil.")}</p>
        </section>

        <section class="cj-sec" id="velocidade">
          <h2>${t("Velocidade e offset")}</h2>
          <p>${th("A velocidade vai de <strong>1 a 40</strong>, e a nota leva <strong>11485 ÷ velocidade ms</strong> para atravessar a pista (25 = 459 ms, 30 = 383 ms). Na partida, {0} e {1} mudam de 1 em 1 (com Shift, de 5 em 5) e a velocidade nova fica para as próximas.", tecla("+"), tecla("−"))}</p>
          <p>${th("Se as notas parecem adiantadas ou atrasadas, use <strong>Ajustes → Jogo → Calibrar o offset</strong>. Toca um metrônomo, você bate no tempo do que ouve e o Fube sugere o offset pela mediana dos toques. {0} aplica o offset sugerido.", tecla("Enter"))}</p>
        </section>

        <section class="cj-sec" id="atalhos">
          <h2>${t("Atalhos")}</h2>
          <div class="rolagem"><table class="tab-simples">
            <thead><tr><th>${t("Onde")}</th><th>${t("Tecla")}</th><th>${t("O que faz")}</th></tr></thead>
            <tbody>
              ${ATALHOS.map(([o, tc, q]) => html`<tr><td class="mais-fraco">${t(o)}</td><td>${teclaDe(tc).split(" · ").map((x, i) => html`${i ? " · " : ""}${tecla(x)}`)}</td><td>${q === "X1" ? q : t(q)}</td></tr>`)}
            </tbody>
          </table></div>
        </section>

        <section class="cj-sec" id="mais">
          <h2>${t("X1, coleções e editor")}</h2>
          <div class="cards-2">
            <div class="card-mini"><h3>${icone("x1")} X1</h3><p>${th("{0} → Criar sala e mande o código de 5 letras para a outra pessoa. Na partida, os dois campos ficam lado a lado, e o placar da sala guarda as vitórias de cada um.", tecla("F8"))}</p></div>
            <div class="card-mini"><h3>${icone("colecoes")} ${t("Coleções e playlists")}</h3><p>${th("{0} favorita, {1} guarda em coleções e playlists, {2} abre as playlists e a maratona.", tecla("F4"), tecla("F5"), tecla("F7"))}</p></div>
            <div class="card-mini"><h3>${icone("editor")} ${t("Editor de mapas")}</h3><p>${t("Arraste um MP3, OGG ou WAV para a janela. O Fube acha o BPM e monta a grade; Testar joga o trecho na hora.")}</p></div>
            <div class="card-mini"><h3>${icone("baixar")} ${t("Baixar mapas")}</h3><p>${th("No menu, gire o cubo até Mapas. Lá tem busca, abas de status e régua de estrelas, e {0} baixa o mapa.", tecla("Enter"))}</p></div>
          </div>
        </section>
      </div>
    </div>
  </div>`);

  const $ = (s) => el.querySelector(s);

  // índice: rola até a seção e marca a que está na tela
  el.querySelector(".indice").addEventListener("click", (e) => {
    const a = e.target.closest("a[data-alvo]");
    if (!a) return;
    e.preventDefault();
    el.querySelector("#" + a.dataset.alvo).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
  const links = [...el.querySelectorAll(".indice a")];
  const spy = new IntersectionObserver((ents) => {
    for (const en of ents) if (en.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.dataset.alvo === en.target.id));
  }, { rootMargin: "-30% 0px -60% 0px" });
  el.querySelectorAll(".cj-sec").forEach((s) => spy.observe(s));

  // calculadora de FP
  const cSt = $("#cSt"), cAcc = $("#cAcc"), cFr = $("#cFr"), cMods = $("#cMods");
  const modsLigados = () => [...cMods.querySelectorAll("button[aria-pressed=true]")].map((b) => b.dataset.mod).join(" ");
  const calc = () => {
    const st = parseFloat(cSt.value), acc = parseFloat(cAcc.value), fr = parseFloat(cFr.value), mods = modsLigados();
    $("#vMods").textContent = "×" + nx(multMods(mods));
    $("#vSt").textContent = n1(st) + "★";
    $("#vSt").style.color = corNivel(st);
    $("#vAcc").textContent = pct(acc);
    $("#vFr").textContent = pctx(fr);
    $("#vFp").textContent = n0(fpDe(st, acc, fr, mods));
    $("#vSem").textContent = t("sem frenesi: {0}", n0(fpDe(st, acc, 0, mods)));
    $("#vNota").innerHTML = String(chipNota(nota(acc)));
  };
  cSt.addEventListener("input", calc);
  cAcc.addEventListener("input", calc);
  cFr.addEventListener("input", calc);
  // Oculto e Pulso não combinam: ligar um desliga o outro, como no jogo
  cMods.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mod]");
    if (!b) return;
    const liga = b.getAttribute("aria-pressed") !== "true";
    const outro = { OC: "PU", PU: "OC" }[b.dataset.mod];
    if (liga && outro) { const o = cMods.querySelector(`[data-mod=${outro}]`); o.setAttribute("aria-pressed", "false"); o.classList.remove("on"); }
    b.setAttribute("aria-pressed", String(liga));
    b.classList.toggle("on", liga);
    calc();
  });
  calc();

  // pista de treino
  const tab = $("#tJulg");
  tab.innerHTML = JULG.map((j) => `<div class="jcel apagada" style="--c:${j.cor}"><span>${esc(j.nome)}</span><b class="num">0</b></div>`).join("");
  const cels = [...tab.children];
  let calmo = true;
  let pista = null;
  const nova = () => {
    pista?.destroy();
    pista = new Pista($("#cvTreino"), {
      modo: "jogar", bpm: 132, velocidade: 14, od: 8, estrelas: 1.5, densidade: calmo ? 0.4 : 1, semente: 11,
      onJulg: (e) => {
        $("#tAcc").textContent = pct(e.precisao);
        $("#tCombo").textContent = t("combo {0}", e.combo);
        cels.forEach((c, i) => { c.classList.toggle("apagada", !e.cont[i]); c.querySelector("b").textContent = e.cont[i]; });
      },
    });
    $("#tAcc").textContent = pct(1);
    $("#tCombo").textContent = t("combo {0}", 0);
    cels.forEach((c) => { c.classList.add("apagada"); c.querySelector("b").textContent = "0"; });
  };
  // quadro parado de fundo antes de começar
  const fundo = new Pista($("#cvTreino"), { modo: "auto", bpm: 132, velocidade: 14, densidade: 0.4, semente: 11 });
  requestAnimationFrame(() => requestAnimationFrame(() => fundo.quadro(3200)));

  const comecar = () => {
    fundo.destroy();
    $("#comecar").hidden = true;
    nova();
    pista.start();
  };
  $("#comecar button").addEventListener("click", comecar);
  const enter = (e) => { if (e.key === "Enter" && !$("#comecar").hidden && document.activeElement?.tagName !== "INPUT") { const r = $("#comecar").getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { e.preventDefault(); comecar(); } } };
  window.addEventListener("keydown", enter);
  $("#tDe-novo").addEventListener("click", () => { if ($("#comecar").hidden) { nova(); pista.start(); } else comecar(); });
  $("#tCalmo").addEventListener("click", (e) => {
    calmo = !calmo;
    e.currentTarget.setAttribute("aria-pressed", String(calmo));
    e.currentTarget.textContent = calmo ? t("Calmo") : t("Mapa inteiro");
    if ($("#comecar").hidden) { nova(); pista.start(); }
  });
  return () => {
    pista?.destroy();
    fundo.destroy();
    spy.disconnect();
    window.removeEventListener("keydown", enter);
  };
}
