# Site do Fube

Site estático do Fube: início, download, mapas (busca e filtros), página do mapa, rankings, busca de jogadores, perfil, entrar/criar conta, notícias, changelog e como jogar. HTML, CSS e JavaScript puros, sem build e sem dependências. Em cinco línguas, as mesmas do jogo: pt-BR (a de origem), English, Español, 简体中文 e Русский (ver "Idiomas").

## Rodar

Precisa do Node (qualquer versão recente). Na pasta do site:

```powershell
node serve.mjs
```

Abra http://localhost:5178. Para parar, Ctrl+C.

Abrir o `index.html` direto (file://) não funciona, porque os módulos JS precisam de um servidor. Qualquer servidor estático serve, por exemplo `python -m http.server 5178`.

Um endereço sem `#`, como `fubegame.com/como-jogar`, cai no `404.html`, que leva para `/#/como-jogar`. O GitHub Pages serve esse arquivo sozinho, e o `serve.mjs` faz o mesmo.

## Dados

- **Mapas e pack inicial**: `data/mapas.js` tem os sets 4K do pack inicial (títulos, dificuldades, estrelas, OD, BPM e duração; sem áudio) e `data/pack-inicial.json` a lista que o jogo oferece baixar pelo mirror na primeira vez que abre. Os dois saem de `node ferramentas/mapas.mjs`, que lê o `library.json` do jogo, junta os sets de iniciante de `fube/Tools/pack-inicial/iniciantes.json` (os números de cada dificuldade vêm dos `.osu` do catboy.best, com as contas do jogo, e ficam em `ferramentas/extras-cache.json`) e recorta a arte que faltar. O pack do site tem que ficar igual à cópia de reserva do jogo, `fube/Assets/Fube/Resources/pack-inicial.json`. Nenhum arquivo de mapa ou música fica no site.
- **Arte dos mapas**: `img/mapas/<set>-p.jpg` (480×270, listas) e `<set>-g.jpg` (1600×600, cabeçalhos), recortadas do fundo de cada mapa da biblioteca local do jogo. Um mapa sem arte cai na capa desenhada (escada de cubos).
- **Capturas do jogo**: `img/jogo/` (fotos do topo do início, notícias, passos do download), em 1600 e 800 px de largura, mais um recorte de detalhe (`-d.jpg`, 480×270) para as miniaturas e um 4:3 (`-b.jpg`, 640×480) para os passos do Baixar. Cada imagem leva a origem gravada num comentário do JPG (`impeccable embed-prompt --scan img/` confere).
- **Ranking, perfis, placares e conta**: vêm do Supabase do Fube (`rankings`, `profile`, `map_scores`, `profiles`, só leitura) e da função `account` para entrar e criar conta. Não há dados inventados: com o banco vazio, cada tela diz que ainda não tem ninguém. (O modo de exemplo, com 64 jogadores inventados, saiu em 13 dez 2026, no lançamento do FB1.0.)

## Online

A função `account` aceita chamadas do site desde 12 dez 2026 (CORS, versão 2; detalhes em `docs/cors-da-funcao-account.md`). Ela libera `http://localhost:5178`, `http://127.0.0.1:5178` e os endereços do segredo `SITE_ORIGINS` da função, que desde 13 dez 2026 tem `https://fubegame.com`, `https://www.fubegame.com` e `https://lucas-brites1.github.io`. Um endereço novo para o site precisa entrar nesse segredo.

**País da conta** (migração `009_pais`, 14 dez 2026): o cadastro tem o campo País, com "Prefiro não dizer". O país é o código de duas letras da ISO 3166-1 (BR, PT…) ou nulo, e os nomes saem do navegador na língua do site, sem lista para baixar. A função `account` ainda só guarda o nome da conta nova, então o site manda o país também por `set_country`, logo depois do cadastro e com a sessão nova. Quem já tem conta troca o país em `#/conta`, aberta pelo botão "Trocar o país" no próprio perfil. A bandeira aparece ao lado do nome no ranking, nos jogadores, no perfil, no placar do mapa, no topo do ranking do início e no próprio campo País. Quem escolheu "Prefiro não dizer" fica sem bandeira.

**Bandeiras**: `img/bandeiras/` tem as 249 bandeiras 4×3 dos países da ISO 3166-1, do pacote [flag-icons](https://github.com/lipis/flag-icons) 7.8.0 (licença MIT, Copyright (c) 2013 Panayiotis Lipiridis; o texto vai em `img/bandeiras/LICENSE`). Cada uma entra como `<img>` com tamanho fixo e `loading="lazy"`, sem o CSS do pacote. Para refazer a pasta, rode `python -I ferramentas/bandeiras.py <pasta do flag-icons>`. Ele copia só as de `iso: true` (deixa de fora `xk`, `eu`, `un`, a genérica `xx` e as regiões), tira comentários e espaços e arredonda os caminhos para 2 casas, e o desenho continua igual pixel a pixel. As maiores são `rs.svg` (175 KB, 48 KB com gzip) e `bo.svg` (98 KB). O endereço da pasta fica em `bandeiras`, em `js/config.js`; vazio desliga as bandeiras.

## Antes de publicar

- **A arte dos mapas é dos mapeadores e artistas**, não do Fube. Ela está aqui para o site rodar localmente com cara de verdade. Antes de pôr o site na internet, revise os direitos ou troque por artes liberadas (o site cai na capa desenhada se `img/mapas` não tiver o arquivo).
- As capturas em `img/jogo` são do próprio Fube.

## Download

O `.zip` do jogo fica nas Releases deste repositório. O botão de download sai de três lugares, nesta ordem (`release()` em `js/api.js`):

1. `data/versao.json`, publicado junto com o site: os campos do `manifesto.json` da release, mais `data` (a hora da publicação) e `extraido` (os bytes da pasta do jogo depois de extrair o `.zip`, para a linha "Espaço" da página Baixar).
2. A API do GitHub, se o arquivo não carregar.
3. O link fixo da release, montado com a tag e o nome do arquivo de `download` em `js/config.js`, se a API também falhar (aí o botão aparece sem o tamanho).

Para uma versão nova: crie a release com o `.zip`, troque a tag e o nome do arquivo em `config.js` e atualize `data/versao.json` (hoje FB1.3).

Antes de subir um `.zip`, passe o antivírus do Windows nele (`MpCmdRun.exe -Scan -ScanType 3 -File <zip>`). A página de download avisa sobre o SmartScreen, porque o jogo ainda não é assinado.

## Baixar no Fube

O botão principal da página de mapa é um link `fube://set/<id>` (`linkNoJogo` em `js/pecas.js`). O jogo registra o `fube://` no Windows: com ele aberto, o link vai para a janela aberta; com ele fechado, o Windows abre o jogo e o download começa. O site não tem como saber se deu certo, então olha o foco da página. Se ela perde o foco depois do clique, o jogo (ou a pergunta do navegador) abriu, e na volta aparece "O mapa foi para o Fube". Se nada acontece em 3 s, aparece o aviso para instalar o Fube, com o link do download.

`protocolo: ""` em `js/config.js` tira o botão e volta o "Copiar nome para buscar no jogo". O lado do jogo (registro do link e uma janela só) é feito no projeto do jogo.

## Idiomas

O site troca entre pt-BR, English, Español, 简体中文 e Русский. O seletor fica na barra de cima, na gaveta do celular e no rodapé. A escolha fica guardada no navegador (`localStorage`, chave `fube.lingua`); na primeira visita vale a língua do navegador, e pt-BR se não for nenhuma das cinco. Trocar redesenha a página na hora, sem recarregar.

Funciona como o `Loc` do jogo (`fube/Assets/Fube/Scripts/Runtime/Loc.cs`): **a chave é o próprio texto em pt-BR**. Sem tradução (ou com a tradução vazia, `""`), aparece o pt-BR e o console avisa uma vez (`Idioma: falta en: «…»`). As traduções ficam em `js/lang/<en|es|zh-Hans|ru>.js`, uma linha por texto: `"texto em pt-BR": "tradução",`. Os termos que o jogo já usa (julgamentos, "Baixar mapas", Ajustes, Frenesi…) vêm de `fube/Assets/Fube/Resources/Lang/<língua>.txt`, para o site e o jogo dizerem o mesmo. **As traduções foram feitas por IA**: peça a um falante nativo para revisar antes do lançamento.

### Pôr um texto novo

1. No código, escreva o texto em pt-BR dentro da função certa (`js/i18n.js` e `th` em `js/base.js`):
   - `t("Baixar mapas")`: texto fixo.
   - `t("{0} de {1}", n0(a), n0(b))`: com valores. Escreva a frase inteira numa chave só, nunca juntando pedaços.
   - `tp(n, "{0} mapa|{0} mapas")`: contagem. Cada língua tem as suas formas (o russo tem 3, o chinês 1).
   - `th("Aperte {0} para jogar", tecla("Enter"))`: texto com HTML (`<b>`, `<strong>`…) ou peças `html```.
   - `k("Início")`: numa lista fixa (`const NAV = [...]`); traduza na hora de mostrar, com `t(item.nome)`.
   - `t("julgamento::Bom")`: mesmo texto com sentidos diferentes. Em pt-BR aparece só o que vem depois do `::`.
   - No `index.html`: `data-t` no elemento troca o texto; `data-ta="aria-label placeholder"` troca esses atributos.
2. Rode `node ferramentas/idiomas.mjs`. Ele lista, por língua, o que falta, o que sobra e os erros de `{0}`, de tags HTML e de plural.
3. Ponha a tradução nas quatro línguas. `node ferramentas/idiomas.mjs faltando ru` devolve as chaves que faltam já no formato do arquivo.
4. Mudou o chinês? Rode `python -I ferramentas/fontes-idiomas.py` para refazer o recorte da fonte chinesa (precisa de `pip install fonttools brotli`).

Números, porcentagens e datas saem na língua escolhida pelo `Intl` (`n0`, `n1`, `n2`, `nx`, `pct`, `pctx`, `data`, `dataCurta`, `ha` em `js/base.js`): use essas funções em vez de montar o número na mão.

Não traduza nomes de músicas, artistas, mapeadores, dificuldades e jogadores, ids de set, `BPM`/`OD`/`HP`/`ms`/`FP`, notas (S+, S, A…) nem nomes de teclas. Russo e espanhol saem até uns 40% mais longos que o pt-BR: evite largura fixa justa para texto.

**Fontes**: Chakra Petch e Barlow só têm latim, e o site usa um recorte delas em woff2 (uns 20 KB cada Chakra e 30 KB cada Barlow, contra 77 a 106 KB dos `.ttf`). `python -I ferramentas/fontes-latim.py` refaz o recorte a partir dos `.ttf` da pasta `fonts/`: rode de novo se um texto em pt-BR, inglês ou espanhol ganhar um caractere fora do latim comum. Como no jogo, Noto Sans (cirílico) e Noto Sans SC (chinês) entram de reserva, recortadas das fontes do jogo em woff2 (26 KB e uns 120 KB por peso). O navegador só baixa cada uma quando a página tem um caractere dela.

**Capturas do jogo**: as de pt-BR ficam em `img/jogo/`, e as de outra língua vão em `img/jogo/<en|es|zh-Hans|ru>/`, com os mesmos nomes. No código, peça sempre `imgJogo("06d-partida-p.jpg")` (de `js/i18n.js`), nunca o caminho direto. Ele usa a captura da língua escolhida se ela estiver em `js/capturas.js` e, se não estiver, a de pt-BR, então nenhuma imagem dá 404. Depois de pôr ou tirar capturas numa dessas pastas, rode `node ferramentas/capturas.mjs` para refazer a lista. O jogo tira as capturas mudo e sem gravar nada: `Fube.exe -shots <pasta> -mute -lang en`. No modo de captura o jogador é o fictício "Player 1" (#1 do ranking) e o X1 é Player 1 contra Player 2, nunca uma conta real.

Para refazer todas as imagens do jogo de uma vez: ponha as telas (PNG 1920×1080) em `fube/Capturas/site/<pt-BR|en|es|zh-Hans|ru>/` e rode `node ferramentas/capturas-jogo.mjs`. Ele gera, em cada língua, a de 1600, a `-p` de 800 e os recortes que a tela pede (`-d` de detalhe, `-b` 4:3, `-q`/`-qp` quadrados), grava a origem em cada JPG e refaz `js/capturas.js`. Os recortes ficam na `TABELA` do script; `node ferramentas/capturas-jogo.mjs "" 08-resultados` refaz só uma tela.

## Estrutura

```
index.html          casca: topo, menu, rodapé, busca (Ctrl K), ícones
css/fube.css        todo o visual (cores do jogo, cabeçalhos com arte, cartões, tabelas)
js/app.js           rotas (#/mapas, #/jogador/nome…), busca, conta no topo, seletor de idioma
js/i18n.js          idiomas: t(), tp(), k(), a língua escolhida (ver "Idiomas")
js/lang/            as traduções: en.js, es.js, zh-Hans.js, ru.js
js/capturas.js      as capturas do jogo que já existem em cada língua (gerado por ferramentas/capturas.mjs)
js/telas-do-jogo.js as fotos que passam no topo do início, em ordem (trocar uma foto: ver o comentário do arquivo)
js/paginas/*.js     uma página por arquivo
js/pista.js         a pista de 4 cubos em canvas (treino do Como jogar)
js/paises.js        país da conta: a lista ISO, os nomes do navegador (Intl.DisplayNames), o campo País e a bandeira
js/pecas.js         peças repetidas: cabeçalho com arte, cartão de mapa, recorde
js/api.js           dados: Supabase e a release do download
js/conteudo.js      notícias e changelog
js/config.js        Supabase, release do download e pack inicial
data/mapas.js       mapas do pack inicial (gerado por ferramentas/mapas.mjs)
data/versao.json    a versão do jogo que o botão de download oferece (ver "Download")
404.html            leva um endereço sem # para a rota certa (ver "Rodar")
img/mapas/          arte dos mapas (ver "Antes de publicar")
img/jogo/           capturas do jogo (1600, -p 800, -d detalhe, -q 900×900 e -qp 540×540 para as faces do cubo); img/jogo/<cod>/ nas outras línguas
img/bandeiras/      bandeiras dos países (flag-icons 7.8.0, MIT; ver "País da conta")
img/fundo-cubos.svg o fundo de cubos coloridos (gerado por ferramentas/fundo-cubos.mjs)
fonts/              Chakra Petch e Barlow (.ttf de origem e o recorte .woff2 que o site usa), mais Noto Sans e Noto Sans SC para russo e chinês (licença OFL)
ferramentas/        mapas.mjs (lista de mapas, pack inicial e arte, do library.json), icones.mjs (gera os ícones do site a partir dos do jogo, no sprite do index.html), idiomas.mjs (confere as traduções), capturas-jogo.mjs (gera as imagens do jogo por língua), capturas.mjs (lista as capturas por língua), fontes-latim.py (recorta Chakra Petch e Barlow), fontes-idiomas.py (recorta as fontes Noto), fundo-cubos.mjs (gera o fundo) e bandeiras.py (copia as bandeiras do flag-icons)
capturas/           capturas das páginas (desktop e celular; antigas/ = antes do redesenho)
PRODUCT.md          para quem é o site e o que ele promete
DESIGN.md           o sistema visual (cores, tipos, peças)
docs/               registro do CORS da função account
```

## Visual

Redesenhado em 12 dez 2026: a estrutura segue os sites de jogos de ritmo (cabeçalho com a arte do mapa e abas, lista de mapas em cartões com capa, placar em faixas com as colunas de julgamento, perfil com capa), na pele da interface do Fube (cores de Theme.cs, Chakra Petch e Barlow, chips e teclas do jogo). Nada de marca, cor ou ilustração de outros jogos. Desde 14 dez 2026 o início abre com fotos de cada tela do jogo, uma a cada 6,5 s, com uma aba para cada tela embaixo (a lista fica em `js/telas-do-jogo.js`). O Baixar tem um botão e três passos com imagem, e o Como jogar põe o texto de cada seção ao lado da tabela ou do exemplo.
