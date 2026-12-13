// Notícias e changelog. Os textos contam o que mudou de verdade no jogo (LEIA-ME e notas das sessões).
// Todo texto é chave de tradução (k): as páginas mostram com t(); as traduções ficam em js/lang/.
import { k } from "./i18n.js";

export const NOTICIAS = [
  {
    slug: "pontuacao-nova",
    data: "2026-12-12T10:30:00-03:00",
    tag: k("Pontuação"),
    cor: "#FF8C29",
    titulo: k("Pontos sem teto, frenesi que vale pontos e FP novo"),
    resumo: k("PERFEITO vale 1000, o combo multiplica até ×11 e o frenesi aceso dobra os pontos. Quem segura o frenesi nas partes agitadas ganha mais FP."),
    corpo: [
      k("Os pontos **não têm mais teto de 1.000.000**. Cada nota vale o do julgamento (**PERFEITO 1000**, ÓTIMO 980, BOM 660, OK 330, RUIM 160, ERRO 0) × o multiplicador do combo (**1 + combo ÷ 100**, até ×11 no combo 1000) × **2 com o frenesi aceso**. Mapas maiores e combos longos dão mais pontos."),
      k("Aceso, o **frenesi** agora dura enquanto você acertar (antes eram 8 segundos). PERFEITO e ÓTIMO enchem o cubo, BOM e OK tiram um pouco, RUIM tira bastante e ERRO esvazia rápido. Com **98,5% ou mais e sem errar, a primeira ativação vai até o fim do mapa**. Se apagar, o cubo trinca e enche de novo na metade da velocidade. Enquanto ele está aceso, as notas e as seguradas soltam chamas da cor de cada cubo."),
      k("Os **FP** subiram e passaram a contar o frenesi: **26,6 × estrelas^2,1 × ((precisão − 75%) ÷ 25%)^2,2 × (1 + 0,3 × frenesi)**. Num mapa de 3,5★, 98% com o frenesi o mapa todo dá cerca de **400 FP** e 100% dá **480**. O frenesi conta mais nas partes agitadas, porque cada nota pesa as notas por segundo em volta dela."),
      k("Os recordes de antes continuam guardados, marcados como **pontuação antiga**; os FP deles saem da precisão. Detalhes em **Como jogar → Pontos, Frenesi e FP**."),
    ],
  },
  {
    slug: "x1-um-contra-um",
    data: "2026-12-12T06:00:00-03:00",
    tag: k("Multijogador"),
    cor: "#FF7A59",
    titulo: k("X1: partidas online de um contra um"),
    resumo: k("Crie uma sala, mande o código de 5 letras e jogue contra outra pessoa, com os dois campos lado a lado. A sala continua aberta entre uma partida e outra."),
    corpo: [
      k("O X1 chegou. No menu inicial, gire o cubo até **Multijogador** (ou aperte **F8**) e escolha **Criar sala**. O Fube mostra um código de 5 letras. A outra pessoa digita o código em **Entrar com código** e pronto, vocês estão na mesma sala."),
      k("A sala continua aberta entre uma partida e outra. Quem lidera escolhe a música na lista (busca, setas, F2 para aleatória) e o outro vê a escolha na hora. Quando os dois estão prontos, o mapa carrega e a partida começa ao mesmo tempo para os dois, depois de uma contagem de 3."),
      k("Na partida, os dois campos ficam **lado a lado**: o seu à esquerda e o do adversário à direita, montado com as teclas e os acertos dele, que chegam ao vivo. No meio aparece quem está na frente e por quanto, comparando os dois no mesmo ponto da música. No X1 ninguém falha, e ganha quem fizer mais pontos."),
      k("A liderança passa com **F4**, e se quem lidera sair, o outro assume e a sala continua aberta. O placar da sala guarda as vitórias de cada um e as últimas partidas."),
    ],
  },
  {
    slug: "editor-de-mapas",
    data: "2026-12-12T04:30:00-03:00",
    tag: k("Editor"),
    cor: "#9B7BFF",
    titulo: k("Editor de mapas"),
    resumo: k("Arraste um MP3, OGG ou WAV para a janela do Fube. O editor acha o BPM, monta a grade e deixa testar o mapa na hora."),
    corpo: [
      k("Arraste uma música (MP3, OGG ou WAV) para a janela do Fube, de qualquer tela, ou abra o **Editor** pela barra de cima (**Ctrl+E**). O Fube analisa a música, acha o BPM (inclusive quando ele muda) e monta a grade."),
      k("A tela tem três modos: **Dados** (nome, artista, dificuldade), **Compor** (as 4 colunas, a linha do tempo e o divisor de batida) e **Tempo** (os pontos de tempo, com a onda da música). A velocidade de 25 a 100% não muda o tom."),
      k("O botão **Testar** joga o trecho na hora e volta para o editor. Os mapas ficam no formato `.fubo` e saem em pacote `.fubox`, que entra na biblioteca de qualquer jogador só de arrastar para a janela."),
    ],
  },
  {
    slug: "colecoes-e-playlists",
    data: "2026-12-12T03:40:00-03:00",
    tag: k("Biblioteca"),
    cor: "#38D6F0",
    titulo: k("Favoritos, coleções, playlists e maratona"),
    resumo: k("F4 marca o mapa como favorito e F5 guarda em coleções e playlists. A maratona toca uma playlist inteira em sequência."),
    corpo: [
      k("Na biblioteca, **F4** marca o mapa como favorito e **F5** abre o **Guardar em…**, com busca, para pôr o mapa em quantas coleções e playlists você quiser (Shift+Enter guarda a música inteira)."),
      k("O filtro da biblioteca fica numa barra fixa, **Todas · Favoritas · Coleções**, que não lota mesmo com dezenas de coleções."),
      k("**F7** abre as playlists. A **maratona** joga a playlist em ordem ou em ordem aleatória sem repetir, com um intervalo entre as músicas e um resumo no fim."),
    ],
  },
  {
    slug: "ajustes-em-cubo",
    data: "2026-12-12T02:20:00-03:00",
    tag: k("Interface"),
    cor: "#3BE59A",
    titulo: k("Ajustes novos, com prévia da pista e calibração de offset"),
    resumo: k("Os Ajustes abrem com F1, e Tab troca de aba. Na aba Jogo, uma prévia da pista ajuda a acertar a velocidade sem começar uma música."),
    corpo: [
      k("**F1** abre os Ajustes em qualquer tela. São cinco abas, uma em cada face do cubo (Jogo, Teclas, Som, Perfil e Mapas), e **Tab** passa para a próxima."),
      k("Na aba **Jogo**, uma prévia da pista mostra notas passando em loop, com a velocidade, a perspectiva e a distância entre os cubos que você escolheu."),
      k("A aba Jogo também calibra o **offset**. Um metrônomo toca, você bate no tempo do que ouve e o Fube sugere o offset pela mediana dos toques."),
    ],
  },
  {
    slug: "mapas-faceis-mais-generosos",
    data: "2026-12-12T01:30:00-03:00",
    tag: k("Jogabilidade"),
    cor: "#FFC94A",
    titulo: k("Mapas fáceis são mais generosos"),
    resumo: k("Até 1,5★ o Perfeito vale ±50 ms. A ajuda diminui até sumir em 4★, e os recordes continuam comparáveis."),
    corpo: [
      k("As janelas de acerto vêm da OD do mapa. Agora, nos mapas fáceis, elas crescem, e até **1,5★ o Perfeito vale ±50 ms**. A ajuda diminui em linha reta até sumir em **4★** (no 2★ o Perfeito vai a ±43 ms, no 3★ a ±30 ms)."),
      k("As outras janelas crescem menos (o Ótimo 80% do que o Perfeito cresceu, o Bom 60%…), para a ajuda ir para os acertos bons sem deixar uma nota roubar o toque da seguinte."),
      k("A ajuda depende só do mapa, então todo mundo joga com as mesmas janelas e os recordes de um mapa continuam comparáveis."),
    ],
  },
  {
    slug: "pista-de-4-cubos",
    data: "2026-12-11T20:00:00-03:00",
    tag: k("Jogabilidade"),
    cor: "#4A8DFF",
    titulo: k("A pista de 4 cubos e o frenesi"),
    resumo: k("A pista de 4 cubos virou o campo padrão, e chegou o frenesi, que enche com acertos seguidos e acende no Espaço."),
    corpo: [
      k("O campo padrão agora é a **pista de 4 cubos**. Cada tecla tem um cubo, e as notas vêm deslizando até ele. Aperte quando a nota entrar no cubo. A cada acerto, o cubo rola um quarto de volta."),
      k("Cada cubo tem **a sua tecla e a sua cor** (Ajustes → Teclas). O padrão é **D F J K**."),
      k("Acertos seguidos enchem o **frenesi**, o cubinho de vidro embaixo da barra de vida. Cheio, ele espera o **Espaço**. Aí acende, e uma luz corre pelos cubos no ritmo. Nesta versão ele era só visual; desde 12/12 dobra os pontos e conta nos FP (veja **Pontos sem teto, frenesi que vale pontos e FP novo**)."),
    ],
  },
];

export const CHANGELOG = [
  {
    data: "2026-12-13", build: k("Online e mods"), itens: [
      ["novo", k("Online: lista de jogadores online (F10), conversa cifrada de ponta a ponta, Fubot, assistir partidas ao vivo, amigos e bloqueios.")],
      ["novo", k("Ranking global de verdade: quem joga com a conta entra na lista dos 100 primeiros por FP, no cubo Ranking do menu e aqui no site.")],
      ["novo", k("Mods: Oculto, Neblina, Pulso, Miragem, Embaralhar, Dado, Dobro e Vidro, cada um com um multiplicador de FP. Ctrl+M na seleção de músicas.")],
      ["melhorou", k("Os recordes que já estão no PC sobem para o ranking na primeira vez que você entra na conta.")],
      ["melhorou", k("Busca e filtros mais compactos, com botões para buscar por mapper, artista e outros campos.")],
      ["melhorou", k("HUD da partida sem painéis, com o FP da partida ao vivo.")],
      ["melhorou", k("Editor: tap de BPM na aba Tempo (tecla T).")],
      ["corrigido", k("O jogo usa DirectX 11, porque com o 12 ele às vezes caía ao fechar em placas AMD.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Pontuação"), itens: [
      ["novo", k("Pontos sem teto: PERFEITO vale 1000 × o combo (até ×11) × 2 com o frenesi aceso.")],
      ["novo", k("Frenesi dura enquanto você acertar; com 98,5% sem errar, a primeira ativação vai até o fim.")],
      ["melhorou", k("FP novo: 3,5★ com 98% ≈ 400 e 100% ≈ 480; o frenesi aceso nas partes agitadas soma até 30%.")],
      ["melhorou", k("Resultados mostram quanto do mapa teve o frenesi aceso e onde, na linha do tempo.")],
      ["melhorou", k("Recordes antigos ficam guardados como pontuação antiga.")],
    ],
  },
  {
    data: "2026-12-12", build: k("X1"), itens: [
      ["novo", k("X1: salas com código de 5 letras, que continuam abertas entre uma partida e outra, e os dois campos lado a lado.")],
      ["novo", k("Liderança da sala passa com F4; se quem lidera sai, o outro assume.")],
      ["melhorou", k("Bordas novas nos painéis do jogo.")],
      ["corrigido", k("Esc na entrada do X1 volta ao menu inicial.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Editor"), itens: [
      ["novo", k("Editor de mapas: arrastar a música, BPM automático, modos Dados, Compor e Tempo, botão Testar.")],
      ["novo", k("Pacotes .fubox: arraste para a janela e o mapa entra na biblioteca.")],
      ["corrigido", k("Músicas MP3 com cabeçalho Xing/Info não ficam mais ~50 ms atrasadas na partida.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Coleções"), itens: [
      ["novo", k("Favoritos (F4), Guardar em… (F5), filtro de coleções (F6) e playlists (F7).")],
      ["novo", k("Maratona: toca a playlist em ordem ou aleatória, com intervalo entre as músicas e um resumo no fim.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Menu"), itens: [
      ["novo", k("Menu inicial novo, com sete opções: ← → troca de opção e as teclas 1 a 7 vão direto.")],
      ["novo", k("Nova animação de abertura. Qualquer tecla pula.")],
      ["melhorou", k("Barra de cima só com ícones, cada um com uma dica.")],
      ["melhorou", k("Baixar mapas: cubo com a capa, régua de estrelas e menu de filtros.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Ajustes"), itens: [
      ["novo", k("Ajustes novos, com prévia da pista e calibração de offset.")],
      ["melhorou", k("Velocidade de 1 a 40: a nota leva 11485 ÷ velocidade ms para atravessar a pista.")],
      ["melhorou", k("Menu de pausa novo, com Continuar, Recomeçar e Sair.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Métricas"), itens: [
      ["novo", k("Estrelas calculadas pelo Fube para mapas importados (erro médio de 0,002★ nos testes).")],
      ["novo", k("Cartão do mapa embaixo do dado da biblioteca, com estrelas, BPM, duração, notas, OD, HP e janela do Perfeito.")],
      ["melhorou", k("Mapas fáceis mais generosos: até 1,5★ o Perfeito vale ±50 ms.")],
      ["melhorou", k("Notas seguradas com visual novo: um tubo da cor da coluna, com uma moldura branca no fim que marca a hora de soltar.")],
      ["corrigido", k("Mapas com + no nome tocam o áudio de novo.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Som"), itens: [
      ["corrigido", k("O Fube voltou a ter som em qualquer saída.")],
      ["novo", k("Saída de som própria do Fube, que volta sozinha quando o fone reconecta.")],
      ["novo", k("Kits de som do toque: Toque redondo, Clique curto, Redondo com clique e Palma leve.")],
    ],
  },
  {
    data: "2026-12-11", build: k("Pista"), itens: [
      ["novo", k("Pista de 4 cubos como campo padrão; o cubo rola um quarto de volta a cada acerto.")],
      ["novo", k("Frenesi: o cubinho enche com acertos seguidos e acende no Espaço.")],
      ["novo", k("Biblioteca nova em forma de dado: ← → troca a música e ↑ ↓ troca a dificuldade.")],
      ["novo", k("Cartão do jogador com foto, FP e precisão geral.")],
    ],
  },
];
