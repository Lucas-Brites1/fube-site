// As fotos do jogo que passam no topo do Início, na ordem em que aparecem (uma a cada 6,5 s).
//
// Para trocar ou acrescentar uma foto:
//   1. Ponha a captura 1920x1080 em fube/Capturas/site/pt-BR/<nome>.png. As outras línguas (en, es, ru, zh-Hans) são
//      opcionais: a língua que não tiver a captura mostra a de pt-BR.
//   2. Ponha <nome> na TABELA de ferramentas/capturas-jogo.mjs (sem recorte nenhum basta: {}) e rode
//      node ferramentas/capturas-jogo.mjs "" <nome>. Saem img/jogo/<nome>.jpg (1600x900) e <nome>-p.jpg (800x450).
//   3. Troque img aqui. nome e txt são chaves de tradução: um texto novo precisa da tradução nas 4 línguas de js/lang/.
//      O txt também é o texto alternativo da foto, para quem usa leitor de tela.
import { k } from "./i18n.js";

export const TELAS = [
  { nome: k("Partida"), img: "06d-partida", txt: k("A pista durante uma partida. Cada tecla tem um cubo, e a precisão e os julgamentos ficam ao lado.") },
  { nome: k("Biblioteca"), img: "01-selecao", txt: k("Na biblioteca, a capa da música aparece na frente de um dado. ← → troca a música e ↑ ↓ troca a dificuldade.") },
  { nome: k("Resultado"), img: "08-resultados", txt: k("No fim da música aparecem a nota, os pontos, cada julgamento e o erro de tempo, cedo ou tarde.") },
  { nome: k("X1"), img: "x1-2-06-partida", txt: k("No X1 online, os dois campos ficam lado a lado, e no meio aparece quem está na frente e por quanto.") },
  { nome: k("Editor"), img: "06-notas-selecao", txt: k("Editor de mapas: arraste a música para a janela, o Fube acha o BPM e monta a grade.") },
  { nome: k("Menu"), img: "00f2-menu-um-jogador", txt: k("No menu inicial, ← → troca entre Um jogador, Multijogador, Ranking, Online, Mapas, Ajustes e Perfil.") },
];
