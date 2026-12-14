import { html, th, icone, tecla, debounce, avatar, estiloArte } from "../base.js";
import { t, imgJogo } from "../i18n.js";
import * as api from "../api.js";
import { setDeCapa } from "../pecas.js";
import { campoPais, ligarPais, paisDoNavegador } from "../paises.js";

// A conta do site é a mesma do jogo. Entrar e Criar conta ficam no mesmo quadro, uma aba para cada; F2 troca, como no
// cubo de login do jogo, que aparece na foto ao lado. Com a sessão aberta, a mesma rota mostra a conta e o país dela.
export default async function conta(el, { args }) {
  const s = api.sessao();
  if (s) return contaAberta(el, s);

  el.innerHTML = String(html`
  <div class="conta-fundo" style="${fundo()}">
  <div class="wrap conta-pag">
    <div class="conta-txt">
      <h1>${t("A conta é a mesma do jogo")}</h1>
      <p>${t("A conta guarda seus recordes e coloca você no ranking online. Entre aqui ou no cubo de login do Fube, com a mesma conta.")}</p>
      <ul>
        <li>${icone("check")} ${t("Entre com o nome de usuário ou com o e-mail")}</li>
        <li>${icone("check")} ${t("Sua posição e o seu FP no ranking global")}</li>
        <li>${icone("check")} ${t("O nome aparece no X1 e nos placares dos mapas")}</li>
      </ul>
      <figure class="conta-foto">
        <img src="${imgJogo("00d-conta-entrar-p.jpg")}" srcset="${imgJogo("00d-conta-entrar-p.jpg")} 800w, ${imgJogo("00d-conta-entrar.jpg")} 1600w" sizes="(max-width: 1060px) calc(100vw - 32px), 560px" width="800" height="450" loading="lazy" decoding="async" alt="${t("A tela de login do Fube, com Entrar na face de um cubo")}">
        <figcaption>${th("{0} troca entre Entrar e Criar conta, aqui e no jogo.", tecla("F2"))}</figcaption>
      </figure>
    </div>

    <div class="conta-quadro">
      <nav class="conta-abas" aria-label="${t("Conta")}">
        <a href="#/entrar" id="abaEntrar">${t("Entrar")}</a>
        <a href="#/criar-conta" id="abaCriar">${t("Criar conta")}</a>
      </nav>

      <form id="formEntrar" aria-label="${t("Entrar")}" novalidate>
        <div class="campo" data-campo="username"><label for="eLogin">${t("Usuário ou e-mail")}</label><div class="entrada"><input id="eLogin" name="login" autocomplete="username" spellcheck="false" required></div><div class="msg" aria-live="polite"></div></div>
        <div class="campo" data-campo="password"><label for="eSenha">${t("Senha")}</label><div class="entrada"><input id="eSenha" name="senha" type="password" autocomplete="current-password" required></div><div class="msg" aria-live="polite"></div></div>
        <div class="geral" aria-live="polite"></div>
        <button class="btn btn-prim btn-grande" type="submit">${t("Entrar")} <span class="dica">Enter ↵</span></button>
      </form>

      <form id="formCriar" aria-label="${t("Criar conta")}" novalidate hidden>
        <div class="campo" data-campo="username"><label for="cNome">${t("Nome de usuário")}</label><div class="entrada"><input id="cNome" name="nome" autocomplete="username" spellcheck="false" maxlength="20" required></div><div class="msg" aria-live="polite"></div></div>
        <div class="campo" data-campo="email"><label for="cEmail">${t("E-mail")}</label><div class="entrada"><input id="cEmail" name="email" type="email" autocomplete="email" spellcheck="false" required></div><div class="msg" aria-live="polite"></div></div>
        <div class="campo" data-campo="password"><label for="cSenha">${t("Senha")} <span class="rot-dica">· ${t("8 ou mais caracteres")}</span></label><div class="entrada"><input id="cSenha" name="senha" type="password" autocomplete="new-password" minlength="8" required></div><div class="msg" aria-live="polite"></div></div>
        ${campoPais("cPais", t("O país fica público no seu perfil, e dá para trocar depois."))}
        <div class="geral" aria-live="polite"></div>
        <button class="btn btn-prim btn-grande" type="submit">${t("Criar conta")} <span class="dica">Enter ↵</span></button>
      </form>
    </div>
  </div>
  </div>`);

  const $ = (q) => el.querySelector(q);
  const formEntrar = $("#formEntrar"), formCriar = $("#formCriar");
  const pais = ligarPais(el, "cPais", { valor: paisDoNavegador() });
  let criando = false;

  function trocar(rota, focar = true) {
    criando = rota === "criar-conta";
    formEntrar.hidden = criando;
    formCriar.hidden = !criando;
    for (const [aba, on] of [[$("#abaEntrar"), !criando], [$("#abaCriar"), criando]]) {
      if (on) aba.setAttribute("aria-current", "page");
      else aba.removeAttribute("aria-current");
    }
    document.title = criando ? t("Criar conta no Fube") : t("Entrar no Fube");
    if (focar) (criando ? $("#cNome") : $("#eLogin")).focus({ preventScroll: true });
  }
  window.__trocarConta = trocar;
  // no celular o foco abriria o teclado por cima da página antes de a pessoa ver o quadro
  trocar(args[0], matchMedia("(min-width: 700px) and (pointer: fine)").matches);

  const onKey = (e) => {
    if (e.key === "F2") {
      e.preventDefault();
      location.hash = criando ? "#/entrar" : "#/criar-conta";
    }
  };
  window.addEventListener("keydown", onKey);

  function limparErros(form) {
    form.querySelectorAll(".campo").forEach((c) => { c.classList.remove("erro"); const m = c.querySelector(".msg"); if (m) { m.className = "msg"; m.textContent = ""; } c.querySelector("input").removeAttribute("aria-invalid"); });
    form.querySelector(".geral").textContent = "";
  }
  function erro(form, r) {
    const c = r.campo && form.querySelector(`.campo[data-campo="${r.campo}"]`);
    if (c && c.querySelector(".msg")) {
      c.classList.add("erro");
      c.querySelector(".msg").textContent = r.erro;
      const i = c.querySelector("input");
      i.setAttribute("aria-invalid", "true");
      i.focus();
    } else {
      form.querySelector(".geral").textContent = r.erro;
    }
  }
  async function enviar(form, fazer) {
    limparErros(form);
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    const txt = btn.firstChild.textContent;
    btn.firstChild.textContent = t("Enviando…") + " ";
    try {
      const r = await fazer();
      if (r.ok) {
        const nome = api.sessao()?.nome;
        window.__toast?.(r.paisSalvo === false ? t("A conta foi criada, mas o país não foi salvo. Escolha de novo em Trocar o país, no seu perfil.") : t("Pronto, {0}!", nome));
        location.hash = "#/jogador/" + encodeURIComponent(nome);
      } else erro(form, r);
    } finally {
      btn.disabled = false;
      btn.firstChild.textContent = txt;
    }
  }

  formEntrar.addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(formEntrar, () => api.entrar($("#eLogin").value, $("#eSenha").value));
  });
  formCriar.addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(formCriar, () => api.criarConta($("#cNome").value, $("#cEmail").value, $("#cSenha").value, pais.valor()));
  });

  // nome livre? (conferido enquanto digita)
  const campoNome = $("#formCriar .campo[data-campo=username]");
  $("#cNome").addEventListener("input", debounce(async () => {
    const v = $("#cNome").value.trim();
    const msg = campoNome.querySelector(".msg");
    campoNome.classList.remove("erro");
    msg.className = "msg";
    msg.textContent = "";
    if (!v) return;
    const p = api.problemaNome(v);
    if (p) { campoNome.classList.add("erro"); msg.textContent = p; return; }
    try {
      const livre = await api.nomeLivre(v);
      if ($("#cNome").value.trim() !== v) return;
      if (livre) { msg.className = "msg ok"; msg.textContent = t("Nome livre."); }
      else { campoNome.classList.add("erro"); msg.textContent = t("Esse nome de usuário já está em uso."); }
    } catch { /* sem conferência */ }
  }, 260));

  return () => { window.removeEventListener("keydown", onKey); window.__trocarConta = null; };
}

/** Com a sessão aberta: o nome, o país (salvo assim que muda) e os botões do perfil e de sair. */
async function contaAberta(el, s) {
  document.title = t("Sua conta no Fube");
  el.innerHTML = String(html`<div class="conta-fundo" style="${fundo()}"><div class="wrap conta-pag conta-pag-aberta">
    <div class="conta-quadro conta-aberta">
      <div class="conta-eu">${avatar(s.nome, 64)}<div style="min-width:0"><h1>${s.nome}</h1><p>${t("Você já entrou na conta Fube.")}</p></div></div>
      <div class="conta-pais">
        ${campoPais("pPais", t("O país fica público no seu perfil."))}
        <p class="pais-estado" id="paisEstado" aria-live="polite"></p>
      </div>
      <div class="conta-acoes">
        <a class="btn btn-prim" href="#/jogador/${encodeURIComponent(s.nome)}">${t("Ver meu perfil")} ${icone("seta")}</a>
        <button class="btn btn-sec" id="sair" type="button">${icone("sair")} ${t("conta::Sair")}</button>
      </div>
    </div></div></div>`);
  el.querySelector("#sair").onclick = () => { api.sair(); window.__toast?.(t("Você saiu da conta.")); location.hash = "#/entrar"; };

  const inp = el.querySelector("#pPais");
  const estado = el.querySelector("#paisEstado");
  const dizer = (txt, cls = "") => { estado.className = "pais-estado " + cls; estado.innerHTML = txt; };
  let salvo = "";
  let pais = null;

  async function salvar(cc) {
    dizer(t("Salvando…"));
    try {
      salvo = await api.salvarPais(cc);
      pais.definir(salvo);
      dizer(t("País salvo."), "ok");
    } catch (e) {
      pais.definir(salvo);
      dizer(e.status === 401 ? t("A sessão venceu. Saia e entre de novo para trocar o país.") : t("Não deu para salvar o país. Confira a internet e tente de novo."), "erro");
    }
  }

  async function ler() {
    inp.disabled = true;
    dizer(t("Carregando…"));
    try {
      salvo = await api.meuPais();
      if (!pais) pais = ligarPais(el, "pPais", { valor: salvo, aoEscolher: salvar });
      else pais.definir(salvo);
      inp.disabled = false;
      dizer("");
    } catch {
      dizer(String(html`${t("Não deu para ler o país da conta.")} <button class="btn-txt" type="button" id="paisDeNovo">${t("Tentar de novo")}</button>`), "erro");
      el.querySelector("#paisDeNovo").onclick = ler;
    }
  }
  await ler();
}

const fundo = () => { const set = setDeCapa(6); return set ? estiloArte(set.id, "g") : ""; };
