import { html, th, icone, tecla, debounce, avatar, estiloArte } from "../base.js";
import { t } from "../i18n.js";
import * as api from "../api.js";
import { setDeCapa } from "../pecas.js";
import { arrastaCubo } from "../cubo3d.js";

// O cubo da conta, como no jogo: Entrar na frente, Criar conta na face do lado. F2 gira.
export default async function conta(el, { args }) {
  const s = api.sessao();
  if (s) {
    document.title = t("Sua conta no Fube");
    el.innerHTML = String(html`<div class="conta-fundo" style="${fundo()}"><div class="wrap conta-pag" style="grid-template-columns:1fr;justify-items:center">
      <div class="painel conta-feita">
        <div style="display:flex;gap:16px;align-items:center">${avatar(s.nome, 64)}<div><h1 style="font-size:30px">${s.nome}</h1><p class="fraco">${t("Você já entrou na conta Fube.")}</p></div></div>
        <a class="btn btn-prim" href="#/jogador/${encodeURIComponent(s.nome)}" style="justify-content:space-between">${t("Ver meu perfil")} ${icone("seta")}</a>
        <button class="btn btn-sec" id="sair" type="button">${icone("sair")} ${t("conta::Sair")}</button>
      </div></div></div>`);
    el.querySelector("#sair").onclick = () => { api.sair(); window.__toast?.(t("Você saiu da conta.")); location.hash = "#/entrar"; };
    return;
  }

  el.innerHTML = String(html`
  <div class="conta-fundo" style="${fundo()}">
  <div class="wrap conta-pag">
    <div class="conta-txt">
      <h1>${t("Uma conta, a mesma do jogo")}</h1>
      <p>${t("A conta guarda seus recordes e coloca você no ranking online. Entre aqui ou no cubo de login do Fube, com a mesma conta.")}</p>
      <ul>
        <li>${icone("check")} ${t("Entre com o nome de usuário ou com o e-mail")}</li>
        <li>${icone("check")} ${t("Sua posição e seus FP no ranking global")}</li>
        <li>${icone("check")} ${t("O nome aparece no X1 e nos placares dos mapas")}</li>
      </ul>
      <p class="conta-dica">${th("{0} ou arrastar gira o cubo entre Entrar e Criar conta, como no jogo.", tecla("F2"))}</p>
    </div>
    <div class="cena">
      <div class="cubo-conta" id="cubo">
        <section class="face f-entrar" id="fEntrar" aria-labelledby="tEntrar">
          <h2 id="tEntrar">${t("Entrar")}</h2>
          <form id="formEntrar" novalidate>
            <div class="campo" data-campo="username"><label for="eLogin">${t("Usuário ou e-mail")}</label><div class="entrada"><input id="eLogin" name="login" autocomplete="username" spellcheck="false" required></div><div class="msg" id="eLoginMsg" aria-live="polite"></div></div>
            <div class="campo" data-campo="password"><label for="eSenha">${t("Senha")}</label><div class="entrada"><input id="eSenha" name="senha" type="password" autocomplete="current-password" required></div><div class="msg" aria-live="polite"></div></div>
            <div class="geral" aria-live="polite"></div>
            <div class="enviar"><button class="btn btn-prim btn-grande" type="submit">${t("Entrar")} <span class="dica">Enter ↵</span></button></div>
          </form>
          <p class="troca">${t("Não tem conta?")} <a class="btn-txt" href="#/criar-conta">${t("Criar conta")} ${icone("seta")}</a></p>
        </section>
        <section class="face f-criar" id="fCriar" aria-labelledby="tCriar">
          <h2 id="tCriar">${t("Criar conta")}</h2>
          <form id="formCriar" novalidate>
            <div class="campo" data-campo="username"><label for="cNome">${t("Nome de usuário")}</label><div class="entrada"><input id="cNome" name="nome" autocomplete="username" spellcheck="false" maxlength="20" required></div><div class="msg" aria-live="polite"></div></div>
            <div class="campo" data-campo="email"><label for="cEmail">${t("E-mail")}</label><div class="entrada"><input id="cEmail" name="email" type="email" autocomplete="email" spellcheck="false" required></div><div class="msg" aria-live="polite"></div></div>
            <div class="campo" data-campo="password"><label for="cSenha">${t("Senha")} <span class="mais-fraco" style="font-weight:500">· ${t("8 ou mais caracteres")}</span></label><div class="entrada"><input id="cSenha" name="senha" type="password" autocomplete="new-password" minlength="8" required></div><div class="msg" aria-live="polite"></div></div>
            <div class="geral" aria-live="polite"></div>
            <div class="enviar"><button class="btn btn-cob btn-grande" type="submit">${t("Criar conta")} <span class="dica">Enter ↵</span></button></div>
          </form>
          <p class="troca">${t("Já tem conta?")} <a class="btn-txt" href="#/entrar">${t("Entrar")} ${icone("seta")}</a></p>
        </section>
        <div class="face f-marca f-tras" aria-hidden="true"><svg><use href="#i-marca"/></svg></div>
        <div class="face f-marca f-esq" aria-hidden="true"><svg><use href="#i-marca"/></svg></div>
        <div class="tampa" aria-hidden="true"></div>
      </div>
      <div class="sombra-cubo" aria-hidden="true"></div>
    </div>
  </div>
  </div>`);

  const $ = (q) => el.querySelector(q);
  const cubo = $("#cubo");
  const fEntrar = $("#fEntrar"), fCriar = $("#fCriar");

  // pos: a face da frente contando voltas; mod 4 → 0 Entrar, 1 Criar conta, 2 e 3 as faces com a marca
  let pos = 0;
  const mod4 = (n) => ((n % 4) + 4) % 4;
  const pousa = () => {
    cubo.style.setProperty("--ang", `${-pos * 90}deg`);
    // em repouso o cubo fica meio de lado mostrando a outra face: Entrar espia à direita, Criar conta à esquerda
    cubo.style.setProperty("--sinal", mod4(pos) === 1 ? "1" : "-1");
  };

  // depois de um arrasto no celular, focar o campo abriria o teclado por cima do cubo
  let semFoco = false;
  function girar(rota, focar = true) {
    const criar = rota === "criar-conta";
    const d = mod4((criar ? 1 : 0) - pos);
    pos += d === 3 ? -1 : d;
    pousa();
    document.title = criar ? t("Criar conta no Fube") : t("Entrar no Fube");
    fEntrar.inert = criar;
    fCriar.inert = !criar;
    if (semFoco) { semFoco = false; focar = false; }
    if (focar) setTimeout(() => (criar ? $("#cNome") : $("#eLogin")).focus({ preventScroll: true }), 380);
  }
  window.__girarConta = girar;
  girar(args[0], false);
  setTimeout(() => { if (matchMedia("(min-width: 700px)").matches) (args[0] === "criar-conta" ? $("#cNome") : $("#eLogin")).focus({ preventScroll: true }); }, 450);

  const onKey = (e) => {
    if (e.key === "F2") {
      e.preventDefault();
      location.hash = mod4(pos) === 1 ? "#/entrar" : "#/criar-conta";
    }
  };
  window.addEventListener("keydown", onKey);

  // segurar e arrastar gira o cubo; ao soltar numa face com a marca ele vai para o formulário mais perto
  const soltar = arrastaCubo({
    cena: el.querySelector(".cena"), cubo,
    angulo: () => -pos * 90,
    aoSoltar: (alvo) => {
      let p = Math.round(-alvo / 90);
      if (mod4(p) === 2) p -= 1;
      else if (mod4(p) === 3) p += 1;
      pos = p;
      pousa();
      const rota = mod4(pos) === 1 ? "criar-conta" : "entrar";
      if (!location.hash.endsWith("/" + rota)) {
        semFoco = !matchMedia("(min-width: 700px) and (pointer: fine)").matches;
        location.hash = "#/" + rota;
      }
    },
  });

  function limparErros(form) {
    form.querySelectorAll(".campo").forEach((c) => { c.classList.remove("erro"); const m = c.querySelector(".msg"); m.className = "msg"; m.textContent = ""; c.querySelector("input").removeAttribute("aria-invalid"); });
    form.querySelector(".geral").textContent = "";
  }
  function erro(form, r) {
    const c = r.campo && form.querySelector(`.campo[data-campo="${r.campo}"]`);
    if (c) {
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
        window.__toast?.(t("Pronto, {0}!", nome));
        location.hash = "#/jogador/" + encodeURIComponent(nome);
      } else erro(form, r);
    } finally {
      btn.disabled = false;
      btn.firstChild.textContent = txt;
    }
  }

  $("#formEntrar").addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(e.target, () => api.entrar($("#eLogin").value, $("#eSenha").value));
  });
  $("#formCriar").addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(e.target, () => api.criarConta($("#cNome").value, $("#cEmail").value, $("#cSenha").value));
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

  return () => { window.removeEventListener("keydown", onKey); window.__girarConta = null; soltar(); };
}

const fundo = () => { const set = setDeCapa(6); return set ? estiloArte(set.id, "g") : ""; };
