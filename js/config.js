// Ajustes do site. Mude aqui, sem mexer no resto.
import { k } from "./i18n.js";

export const CONFIG = {
  // Ranking, perfis, placares e conta vêm do Supabase do Fube (só leitura, mais o login/cadastro pela função "account").
  // O projeto online do Fube (a chave é a publicável, a mesma que o jogo usa: feita para ficar no cliente).
  supabaseUrl: "https://gmxdxjnyryxbucmxdfaw.supabase.co",
  supabaseKey: "sb_publishable_8J-MMT65DTe3GcKpXqz14A_kXfaeAg5",

  // Botão "Baixar no Fube" da página de mapa: abre fube://set/<id>, link que o jogo registra no Windows
  // (se o jogo estiver fechado, o Windows abre). Vazio = sem o botão; fica o "Copiar nome para buscar no jogo".
  protocolo: "fube",

  // O pacote do jogo sai das Releases do GitHub: o site procura a tag abaixo e, quando ela tiver o .zip,
  // o botão liga sozinho, com o tamanho e o SHA-256 que o GitHub informa. url preenchida passa por cima disso.
  download: {
    repo: "Lucas-Brites1/fube-site",
    tag: "FB1.1",
    arquivo: "Fube-FB1.1-Windows.zip",
    // texto em pt-BR, traduzido na página (k marca a chave): ao trocar, ponha a tradução nova em js/lang/
    versao: k("FB1.1 · Fube Beta 1.1"),
    url: "",
  },

  // O pack inicial: os sets que o jogo oferece baixar (pelo mirror) na primeira vez que abre. Lista em data/pack-inicial.json.
  pack: "data/pack-inicial.json",

  // A aba "Catálogo do mirror" da página de mapas busca ao vivo neste serviço, o mesmo que o mirror do jogo consulta
  // (mania-mirror, MIRROR_CATBOY_SEARCH). Ele aceita pedidos vindos de qualquer site.
  catalogo: "https://catboy.best",
};
