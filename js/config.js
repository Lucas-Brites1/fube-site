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

  // O pacote do jogo sai das Releases do GitHub. O botão lê versão, arquivo, tamanho, data e SHA-256 de data/versao.json
  // (cópia do manifesto.json da release, mais o campo "data"); sem ele, pergunta à API do GitHub; sem a API, usa o link
  // fixo github.com/<repo>/releases/download/<tag>/<arquivo>. A cada versão nova: troque tag e arquivo aqui e o
  // data/versao.json. url preenchida passa por cima de tudo isso.
  versao: "data/versao.json",
  download: {
    repo: "Lucas-Brites1/fube-site",
    tag: "FB1.3",
    arquivo: "Fube-FB1.3-Windows.zip",
    // texto em pt-BR, traduzido na página (k marca a chave): ao trocar, ponha a tradução nova em js/lang/
    versao: k("FB1.3 · Fube Beta 1.3"),
    url: "",
  },

  // Bandeiras ao lado do nome (ranking, perfil, jogadores, placares e o campo País): a pasta das imagens, uma por país
  // em minúsculas (br.svg, pt.svg…). Vêm do flag-icons 7.8.0 (MIT, licença em img/bandeiras/LICENSE), copiadas por
  // ferramentas/bandeiras.py. Vazio = sem bandeira, e o lugar dela fica sem nada.
  bandeiras: "img/bandeiras/",

  // O pack inicial: os sets que o jogo oferece baixar (pelo mirror) na primeira vez que abre. Lista em data/pack-inicial.json.
  pack: "data/pack-inicial.json",

  // A aba "Catálogo do mirror" da página de mapas busca ao vivo neste serviço, o mesmo que o mirror do jogo consulta
  // (mania-mirror, MIRROR_CATBOY_SEARCH). Ele aceita pedidos vindos de qualquer site.
  catalogo: "https://catboy.best",
};
