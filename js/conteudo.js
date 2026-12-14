// Notícias e changelog. Os textos contam o que mudou de verdade no jogo (LEIA-ME e notas das sessões).
// Todo texto é chave de tradução (k): as páginas mostram com t(); as traduções ficam em js/lang/.
import { k } from "./i18n.js";

export const NOTICIAS = [
  {
    slug: "pontuacao-nova",
    data: "2026-12-12T10:30:00-03:00",
    tag: k("Pontuação"),
    cor: "#FF8C29",
    titulo: k("Mudanças na pontuação, no frenesi e no FP"),
    resumo: k("Desde 12 de dezembro, os pontos não têm mais limite, o frenesi aceso dobra os pontos de cada nota e o FP passou a contar o tempo com o frenesi aceso."),
    corpo: [
      k("Desde 12 de dezembro, a pontuação de uma partida não para mais em 1.000.000. Cada nota soma o valor do julgamento × o multiplicador do combo × 2, se o frenesi estiver aceso. Os valores são **FLAWLESS 1000**, PERFECT 980, GREAT 660, GOOD 330, OKAY 160 e MISS 0. O combo é o número de julgamentos seguidos sem MISS, e o multiplicador é **1 + combo ÷ 100**, até ×11 no combo 1000. Por isso, mapas com mais notas e combos mais longos dão mais pontos."),
      k("O frenesi é um bônus que fica no cubinho embaixo da barra de vida. O cubinho enche com acertos e, quando está cheio, você acende o frenesi com o Espaço. Antes, ele ficava aceso por 8 segundos. Agora fica aceso enquanto você continuar acertando: cada FLAWLESS soma 0,6% ao cubinho e cada PERFECT soma 0,2%, enquanto GREAT tira 4%, GOOD tira 10%, OKAY tira 25% e MISS tira 50%. Na prática, com **98,5% de precisão ou mais e sem MISS**, a primeira ativação dura até o fim do mapa."),
      k("Se o frenesi apagar, o cubinho fica trincado e volta a encher do zero, na metade da velocidade, até você acender de novo. Enquanto ele está aceso, as notas e as seguradas soltam chamas da cor da coluna."),
      k("FP (Fube Points) é o número que define a sua posição no ranking. Cada recorde vale uma quantidade de FP que depende das estrelas do mapa, da precisão e de quanto do mapa você jogou com o frenesi aceso: **26,6 × estrelas^2,1 × ((precisão − 75%) ÷ 25%)^2,2 × (1 + 0,3 × frenesi)**. Com a mudança, os valores de FP aumentaram. Num mapa de 3,5★, 98% com o frenesi aceso o mapa todo dá cerca de **400 FP**, e 100% dá 480. Sem o frenesi, os mesmos 98% dão cerca de 307."),
      k("O frenesi não vale igual no mapa todo. Cada nota tocada com ele aceso pesa conforme quantas notas há nos 2 segundos em volta dela, então manter o frenesi aceso nas partes com mais notas aumenta mais o FP."),
      k("Os recordes feitos antes da mudança continuam guardados e aparecem como **pontuação antiga**. O FP deles é calculado pelas estrelas e pela precisão, sem o frenesi. As tabelas completas estão em **Como jogar**, nas seções Pontos, Frenesi e FP e ranking."),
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
    titulo: k("Janelas de acerto maiores nos mapas fáceis"),
    resumo: k("Nos mapas de até 1,5★, o FLAWLESS vale ±50 ms, qualquer que seja a OD. O aumento diminui até sumir nos mapas de 4★, e os recordes continuam comparáveis."),
    corpo: [
      k("Cada julgamento tem uma janela, a margem de erro em milissegundos, e o tamanho das janelas vem da OD do mapa. Agora, nos mapas fáceis, as janelas ficam maiores: até **1,5★ o FLAWLESS vale ±50 ms**. O aumento diminui em linha reta até sumir em **4★**. Num mapa de OD 8, por exemplo, o FLAWLESS vale ±43 ms em 2★ e ±30 ms em 3★."),
      k("As outras janelas aumentam menos: a do PERFECT cresce 80% do que a do FLAWLESS cresceu, a do GREAT 60%, e assim por diante. Assim, o aumento vai mais para os acertos precisos, e as janelas maiores não pegam um toque que era para a nota seguinte."),
      k("O tamanho das janelas depende só do mapa. Todos os jogadores têm as mesmas janelas num mesmo mapa, então os recordes continuam comparáveis."),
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
      k("O **frenesi** fica no cubinho embaixo da barra de vida, que enche com acertos seguidos. Cheio, ele espera o **Espaço**, e aceso faz uma luz correr pelos cubos no ritmo. Nesta versão o frenesi não mudava os pontos. Desde 12 de dezembro, ele dobra os pontos de cada nota e aumenta o FP (veja **Mudanças na pontuação, no frenesi e no FP**)."),
    ],
  },
];

export const CHANGELOG = [
  {
    data: "2026-12-14", build: k("País na conta e telas revistas"), itens: [
      ["novo", k("País na conta: o cadastro, no jogo e no site, pergunta o país, com a opção Prefiro não dizer. A bandeira aparece ao lado do nome no ranking e nas salas.")],
      ["novo", k("Segure F1 para ver as teclas da tela, cada uma perto do que ela faz. Um toque no F1 continua abrindo os Ajustes.")],
      ["melhorou", k("Partida: pontos, combo, precisão e FP ficam numa coluna à direita da pista, e o tempo e a vida viram barras finas nas bordas dela.")],
      ["melhorou", k("Pausa: o fundo é a imagem do próprio mapa.")],
    ],
  },
  {
    data: "2026-12-14", build: k("Barra, julgamentos e tela"), itens: [
      ["melhorou", k("Julgamentos com nomes novos, em inglês nas 5 línguas: FLAWLESS, PERFECT, GREAT, GOOD, OKAY e MISS. Antes eram PERFEITO, ÓTIMO, BOM, OK, RUIM e ERROU. Janelas, pontos e precisão não mudaram.")],
      ["melhorou", k("O julgamento aparece grande na pista, escrito em cubinhos na cor do julgamento, e troca a cada toque.")],
      ["novo", k("Ajustes → Jogo: altura, tamanho e opacidade do julgamento; frenesi nas notas, nas laterais da pista e nos cubos de acerto, cada um com a sua chave, e a intensidade dele; aviso de frenesi pronto, uma linha fina na base da pista.")],
      ["novo", k("Ajustes → Tela: modo da janela (tela cheia sem bordas, tela cheia exclusiva ou janela), resolução, taxa de atualização (só na exclusiva) e monitor. Eles só mudam em Aplicar a tela, e a tela volta como estava se você não confirmar em 15 segundos. Também tem VSync, limite de FPS (360 por padrão) e Mostrar FPS.")],
      ["melhorou", k("Seleção de músicas: barra de baixo nova, com um botão grande para cada atalho (voltar, mods, aleatória, ordem, favoritar, guardar em, filtro, playlists e autoplay). A tecla de cada um aparece ao passar o mouse. No canto direito fica o cubo JOGAR, que abre a partida como o Enter.")],
    ],
  },
  {
    data: "2026-12-13", build: k("Online e mods"), itens: [
      ["novo", k("Online: lista de jogadores online (F10), conversa cifrada de ponta a ponta, Fubot, assistir partidas ao vivo, amigos e bloqueios.")],
      ["novo", k("Ranking global com os 100 jogadores com mais FP, na opção Ranking do menu e aqui no site. Entram os recordes feitos com a conta.")],
      ["novo", k("Mods: Oculto, Neblina, Pulso, Miragem, Embaralhar, Dado, Dobro e Vidro. Cada um deixa o mapa mais difícil e multiplica os pontos e o FP. Ctrl+M abre os mods na seleção de músicas.")],
      ["melhorou", k("Os recordes que já estão no PC sobem para o ranking na primeira vez que você entra na conta.")],
      ["melhorou", k("Busca e filtros mais compactos, com botões para buscar por mapper, artista e outros campos.")],
      ["melhorou", k("HUD da partida sem painéis, com o FP da partida ao vivo.")],
      ["melhorou", k("Editor: tap de BPM na aba Tempo (tecla T).")],
      ["corrigido", k("O jogo usa DirectX 11, porque com o 12 ele às vezes caía ao fechar em placas AMD.")],
    ],
  },
  {
    data: "2026-12-12", build: k("Pontuação"), itens: [
      ["novo", k("Os pontos não têm mais limite: cada FLAWLESS vale 1000 × o multiplicador do combo (até ×11) × 2 com o frenesi aceso.")],
      ["novo", k("O frenesi aceso dura enquanto você continuar acertando, em vez de 8 segundos. Com 98,5% e sem MISS, a primeira ativação dura até o fim do mapa.")],
      ["melhorou", k("FP maior e com frenesi: num mapa de 3,5★, 98% com o frenesi aceso o mapa todo dá cerca de 400 FP, e 100% dá 480. O frenesi aumenta o FP em até 30%.")],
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
      ["novo", k("Cartão do mapa embaixo do dado da biblioteca, com estrelas, BPM, duração, notas, OD, HP e janela do FLAWLESS.")],
      ["melhorou", k("Janelas de acerto maiores nos mapas fáceis: até 1,5★, o FLAWLESS vale ±50 ms.")],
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
