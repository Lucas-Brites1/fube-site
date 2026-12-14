// A pista de 4 cubos desenhada num <canvas>: cubos de vidro por tecla, notas que vêm deslizando,
// seguradas em tubo de vidro com moldura branca no fim e o cubo que rola um quarto de volta a cada
// acerto. Modo "auto" (vitrine da página inicial) ou "jogar" (teclas D F J K ou toque na pista).
import { janelas, JULG, rgba, mix } from "./base.js";

const PESOS = [100, (300 * 100) / 305, (200 * 100) / 305, (100 * 100) / 305, (50 * 100) / 305, 0];

// Geometria: a pista é um plano deitado para trás; a face de cada cubo que olha para a câmera é a
// "de cima" na pista. x atravessa, s corre pela pista (0 = receptores), h sai da pista para a câmera.
const TILT = (57 * Math.PI) / 180;
const S = [0, Math.cos(TILT), Math.sin(TILT)];
const N = [0, Math.sin(TILT), -Math.cos(TILT)];
const ORIGEM = [0, -5, 24];
const COMPR = 10.5;
const ESPACO = 1.34;

function ponto(x, s, h) {
  return [ORIGEM[0] + x + s * S[0] + h * N[0], ORIGEM[1] + s * S[1] + h * N[1], ORIGEM[2] + s * S[2] + h * N[2]];
}

// faces do cubo (índices dos cantos) e a normal local em (x, s, h)
const FACES = [
  { v: [4, 5, 7, 6], n: [0, 0, 1], tipo: "frente" },
  { v: [0, 1, 3, 2], n: [0, 0, -1], tipo: "fundo" },
  { v: [0, 1, 5, 4], n: [0, -1, 0], tipo: "baixo" },
  { v: [2, 3, 7, 6], n: [0, 1, 0], tipo: "cima" },
  { v: [0, 2, 6, 4], n: [-1, 0, 0], tipo: "lado" },
  { v: [1, 3, 7, 5], n: [1, 0, 0], tipo: "lado" },
];

export class Pista {
  constructor(canvas, op = {}) {
    this.cv = canvas;
    this.cx = canvas.getContext("2d");
    this.modo = op.modo || "auto";
    this.teclas = op.teclas || ["D", "F", "J", "K"];
    this.codigos = this.teclas.map((t) => "Key" + t.toUpperCase());
    this.cores = op.cores || ["#4A8DFF", "#3BE59A", "#3BE59A", "#4A8DFF"];
    this.bpm = op.bpm || 170;
    this.aproximacao = op.aproximacao || 11485 / (op.velocidade || 17);
    this.jan = janelas(op.od ?? 8, op.estrelas ?? 2.2).ms;
    this.onJulg = op.onJulg || (() => {});
    this.densidade = op.densidade ?? 1;
    this.semente = op.semente || 7;
    this.reset();
    this.ro = new ResizeObserver(() => this.medir());
    this.ro.observe(canvas);
    this.medir();
    this.loop = this.loop.bind(this);
    this.visivel = true;
    this.io = new IntersectionObserver((e) => {
      const v = e[0].isIntersecting;
      if (v && !this.visivel) this.retomar();
      this.visivel = v;
    });
    this.io.observe(canvas);
    this.onVis = () => { if (!document.hidden) this.retomar(); };
    document.addEventListener("visibilitychange", this.onVis);
    if (this.modo === "jogar") this.ligarControles();
  }

  reset() {
    this.notas = [];
    this.gerado = 0; // até qual batida o mapa já foi gerado
    this.rand = mulberry(this.semente);
    this.receptor = [0, 1, 2, 3].map(() => ({ apertado: false, ate: 0, giro: 0, giroAlvo: 0, luz: 0 }));
    this.efeitos = [];
    this.combo = 0;
    this.ultimo = null;
    this.cont = [0, 0, 0, 0, 0, 0];
    this.peso = 0;
    this.t0 = performance.now() + 900;
  }

  retomar() {
    // volta sem cobrar as notas que passaram com a aba fechada
    const t = this.tempo();
    for (const n of this.notas) if (!n.julgada && n.t < t + 400) n.julgada = n.sumiu = true;
  }

  tempo() {
    return performance.now() - this.t0;
  }

  medir() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = this.cv.clientWidth, h = this.cv.clientHeight;
    if (!w || !h) return;
    this.cv.width = Math.round(w * dpr);
    this.cv.height = Math.round(h * dpr);
    this.W = w;
    this.H = h;
    this.dpr = dpr;
    // enquadra: receptores embaixo, fim da pista em cima
    let umin = 1e9, umax = -1e9, vmin = 1e9, vmax = -1e9;
    const xs = [-2 * ESPACO, 2 * ESPACO];
    for (const x of xs) for (const s of [-0.55, COMPR]) for (const hh of [0, 1]) {
      const p = ponto(x, s, hh);
      const u = p[0] / p[2], v = p[1] / p[2];
      umin = Math.min(umin, u); umax = Math.max(umax, u); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v);
    }
    const F = Math.min((0.94 * h) / (vmax - vmin), (0.98 * w) / (umax - umin));
    this.F = F;
    this.ox = w / 2 - (F * (umin + umax)) / 2;
    this.oy = h * 0.02 + F * vmax + (0.94 * h - F * (vmax - vmin)) / 2;
  }

  proj(p) {
    return [this.ox + (this.F * p[0]) / p[2], this.oy - (this.F * p[1]) / p[2]];
  }

  start() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  destroy() {
    this.stop();
    this.ro.disconnect();
    this.io.disconnect();
    document.removeEventListener("visibilitychange", this.onVis);
    this.desligarControles?.();
  }

  /** Um quadro parado (para quem prefere sem movimento). */
  quadro(t = 2600) {
    this.t0 = performance.now() - t;
    this.gerar(t + this.aproximacao);
    this.desenhar(t);
  }

  // ---------------------------------------------------------------- o mapa (gerado no ritmo)

  gerar(ate) {
    const beat = 60000 / this.bpm;
    const r = this.rand;
    while (this.gerado * beat < ate + 2000) {
      const b0 = Math.max(this.gerado, 2);
      const tipo = r();
      // erro de tempo do autoplay: sorteado uma vez por nota, quase sempre dentro do FLAWLESS
      const erro = () => (r() - 0.5) * 2 * (r() < 0.82 ? 11 : 30);
      const add = (lane, b, fim = null) => this.notas.push({ lane, t: b * beat, fim: fim != null ? fim * beat : null, erro: erro() });
      if (tipo < 0.28) {
        // stream de 1/4 em escada
        let l = Math.floor(r() * 4), dir = r() < 0.5 ? 1 : -1;
        for (let k = 0; k < 8; k++) {
          add(l, b0 + k / 2);
          if ((l === 3 && dir > 0) || (l === 0 && dir < 0)) dir = -dir;
          l += dir;
        }
        this.gerado = b0 + 4;
      } else if (tipo < 0.5) {
        // saltos em 1/2
        for (let k = 0; k < 4; k++) {
          const a = Math.floor(r() * 4);
          let c = (a + 1 + Math.floor(r() * 3)) % 4;
          add(a, b0 + k);
          if (this.densidade > 0.6 && r() < 0.7) add(c, b0 + k);
          add((a + 2) % 4, b0 + k + 0.5);
        }
        this.gerado = b0 + 4;
      } else if (tipo < 0.72) {
        // seguradas com toques em volta
        const a = Math.floor(r() * 4);
        const b = (a + 2) % 4;
        add(a, b0, b0 + 2);
        add(b, b0 + 0.5);
        add((b + 1) % 4 === a ? b : (b + 1) % 4, b0 + 1);
        add(b, b0 + 1.5);
        add(b, b0 + 2.5, b0 + 3.5);
        add(a, b0 + 3);
        this.gerado = b0 + 4;
      } else {
        // trilo entre duas colunas
        const a = Math.floor(r() * 3);
        for (let k = 0; k < 8; k++) add(k % 2 ? a + 1 : a, b0 + k / 2);
        this.gerado = b0 + 4;
      }
      if (this.densidade < 0.6) {
        // modo calmo (para aprender): tira metade das notas fora da batida
        this.notas = this.notas.filter((n) => n.t < (b0 - 0.01) * beat || Math.abs(n.t / beat - Math.round(n.t / beat)) < 0.01);
      }
    }
    const t = this.tempo();
    this.notas = this.notas.filter((n) => (n.fim ?? n.t) > t - 800);
  }

  // ---------------------------------------------------------------- julgamento

  julgar(n, dt, cauda = false) {
    const a = Math.abs(dt);
    let j = 5;
    for (let k = 0; k < 5; k++) if (a <= this.jan[k]) { j = k; break; }
    this.cont[j]++;
    this.peso += PESOS[j];
    if (j === 5) this.combo = 0;
    else this.combo++;
    this.ultimo = { j, dt, quando: performance.now() };
    const rc = this.receptor[n.lane];
    if (j < 5) {
      rc.giroAlvo += Math.PI / 2;
      rc.luz = 1;
      this.efeitos.push({ lane: n.lane, cor: JULG[j].cor, t: performance.now() });
    }
    this.onJulg({ j, dt, combo: this.combo, cont: this.cont, precisao: this.precisao(), cauda });
  }

  precisao() {
    const tot = this.cont.reduce((a, b) => a + b, 0);
    return tot ? this.peso / (tot * 100) : 1;
  }

  apertar(lane) {
    const rc = this.receptor[lane];
    if (rc.apertado) return;
    rc.apertado = true;
    const t = this.tempo();
    let alvo = null;
    for (const n of this.notas) {
      if (n.lane !== lane || n.julgada) continue;
      const dt = t - n.t;
      if (dt < -this.jan[5]) break;
      alvo = n;
      break;
    }
    if (alvo) {
      alvo.julgada = true;
      this.julgar(alvo, t - alvo.t);
      if (alvo.fim != null) alvo.segurando = true;
      else alvo.sumiu = true;
    }
  }

  soltar(lane) {
    const rc = this.receptor[lane];
    rc.apertado = false;
    const t = this.tempo();
    for (const n of this.notas) {
      if (n.lane === lane && n.segurando) {
        n.segurando = false;
        n.sumiu = true;
        const dt = t - n.fim;
        if (dt < -this.jan[4]) this.julgar(n, this.jan[5] + 1, true);
        else this.julgar(n, Math.max(0, -dt) > this.jan[4] ? this.jan[4] : dt, true);
      }
    }
  }

  ligarControles() {
    const down = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = this.codigos.indexOf(e.code);
      if (i < 0) return;
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      e.preventDefault();
      this.apertar(i);
    };
    const up = (e) => {
      const i = this.codigos.indexOf(e.code);
      if (i >= 0) this.soltar(i);
    };
    const toques = new Map();
    const pd = (e) => {
      const lane = this.laneEm(e.offsetX);
      if (lane < 0) return;
      e.preventDefault();
      this.cv.setPointerCapture?.(e.pointerId);
      toques.set(e.pointerId, lane);
      this.apertar(lane);
    };
    const pu = (e) => {
      const lane = toques.get(e.pointerId);
      if (lane == null) return;
      toques.delete(e.pointerId);
      this.soltar(lane);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    this.cv.addEventListener("pointerdown", pd);
    this.cv.addEventListener("pointerup", pu);
    this.cv.addEventListener("pointercancel", pu);
    this.desligarControles = () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      this.cv.removeEventListener("pointerdown", pd);
      this.cv.removeEventListener("pointerup", pu);
      this.cv.removeEventListener("pointercancel", pu);
    };
  }

  laneEm(x) {
    // pelas bordas projetadas na linha dos receptores
    const a = this.proj(ponto(-2 * ESPACO, 0, 1))[0];
    const b = this.proj(ponto(2 * ESPACO, 0, 1))[0];
    const k = Math.floor(((x - a) / (b - a)) * 4);
    return k >= 0 && k < 4 ? k : -1;
  }

  // ---------------------------------------------------------------- quadro

  loop() {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visivel || document.hidden) return;
    const t = this.tempo();
    this.gerar(t + this.aproximacao);
    if (this.modo === "auto") this.autoplay(t);
    else this.perdidas(t);
    this.desenhar(t);
  }

  autoplay(t) {
    for (const n of this.notas) {
      if (!n.julgada && t >= n.t + n.erro) {
        n.julgada = true;
        const dt = n.erro;
        this.receptor[n.lane].apertado = true;
        this.receptor[n.lane].ate = n.fim != null ? n.fim : n.t + 70;
        this.julgar(n, dt);
        if (n.fim != null) n.segurando = true;
        else n.sumiu = true;
      }
      if (n.segurando && t >= n.fim) {
        n.segurando = false;
        n.sumiu = true;
        this.julgar(n, (this.rand() - 0.5) * 18, true);
      }
    }
    for (const rc of this.receptor) if (rc.apertado && t > rc.ate) rc.apertado = false;
  }

  perdidas(t) {
    for (const n of this.notas) {
      if (!n.julgada && t - n.t > this.jan[4]) {
        n.julgada = true;
        n.sumiu = true;
        this.julgar(n, this.jan[5] + 1);
        if (n.fim != null) this.julgar(n, this.jan[5] + 1, true);
      }
      if (n.segurando && t - n.fim > this.jan[3]) {
        n.segurando = false;
        n.sumiu = true;
        this.julgar(n, this.jan[3], true);
      }
    }
  }

  desenhar(t) {
    const c = this.cx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    if (!this.F) return;
    const agoraMs = performance.now();

    // trilhos bem apagados
    c.lineWidth = 1;
    for (let k = 0; k <= 4; k++) {
      const x = (k - 2) * ESPACO;
      const a = this.proj(ponto(x, -0.5, 0)), b = this.proj(ponto(x, COMPR, 0));
      const g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
      g.addColorStop(0, "rgba(160,168,184,.16)");
      g.addColorStop(1, "rgba(160,168,184,0)");
      c.strokeStyle = g;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    }
    // batidas
    const beat = 60000 / this.bpm;
    const primeira = Math.ceil(t / beat);
    for (let b = primeira; b * beat < t + this.aproximacao; b++) {
      const s = ((b * beat - t) / this.aproximacao) * COMPR;
      const a = this.proj(ponto(-2 * ESPACO, s, 0)), d = this.proj(ponto(2 * ESPACO, s, 0));
      c.strokeStyle = `rgba(160,168,184,${0.07 * (1 - s / COMPR)})`;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]); c.stroke();
    }

    // lista de coisas a desenhar, das mais longe para as mais perto
    const itens = [];
    for (const n of this.notas) {
      if (n.sumiu && !n.segurando) continue;
      const sCab = n.segurando ? 0 : ((n.t - t) / this.aproximacao) * COMPR;
      if (n.fim != null) {
        const sFim = ((n.fim - t) / this.aproximacao) * COMPR;
        if (sFim < -0.6) continue;
        if (sCab > COMPR + 1) continue;
        itens.push({ z: Math.min(sFim, COMPR), f: () => this.segurada(n, Math.max(0, sCab), Math.min(sFim, COMPR + 0.5), t) });
      } else {
        if (sCab > COMPR + 1 || sCab < -1.2) continue;
        itens.push({ z: sCab, f: () => this.nota(n, sCab) });
      }
    }
    for (let i = 0; i < 4; i++) itens.push({ z: 0.001, f: () => this.receptorDesenho(i) });
    itens.sort((a, b) => b.z - a.z);
    for (const it of itens) it.f();

    // estouros dos acertos
    this.efeitos = this.efeitos.filter((e) => agoraMs - e.t < 260);
    for (const e of this.efeitos) {
      const k = (agoraMs - e.t) / 260;
      const x = (e.lane - 1.5) * ESPACO;
      const tam = 0.5 + k * 0.45;
      const q = [ponto(x - tam, -tam, 1.02), ponto(x + tam, -tam, 1.02), ponto(x + tam, tam, 1.02), ponto(x - tam, tam, 1.02)].map((p) => this.proj(p));
      c.strokeStyle = rgba(e.cor, 0.85 * (1 - k));
      c.lineWidth = 2.2;
      c.beginPath();
      q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.stroke();
    }

    // receptores giram devagar até o alvo (um quarto por acerto)
    for (const rc of this.receptor) {
      rc.giro += (rc.giroAlvo - rc.giro) * 0.28;
      rc.luz *= 0.9;
    }

    // combo e julgamento no meio da pista
    const meio = this.proj(ponto(0, COMPR * 0.42, 0));
    if (this.combo > 0) {
      c.textAlign = "center";
      c.fillStyle = "rgba(238,241,246,.82)";
      c.font = `700 ${Math.round(this.H * 0.085)}px "Chakra Petch", "Noto Sans", "Noto Sans SC", sans-serif`;
      c.fillText(String(this.combo), meio[0], meio[1]);
    }
    if (this.ultimo && agoraMs - this.ultimo.quando < 520) {
      const k = (agoraMs - this.ultimo.quando) / 520;
      const jj = JULG[this.ultimo.j];
      c.textAlign = "center";
      c.globalAlpha = Math.min(1, (1 - k) * 2);
      c.fillStyle = jj.cor;
      const tam = Math.round(this.H * 0.038 * (1 + 0.15 * Math.max(0, 1 - k * 4)));
      c.font = `700 ${tam}px "Chakra Petch", "Noto Sans", "Noto Sans SC", sans-serif`;
      c.fillText(jj.nome.toUpperCase(), meio[0], meio[1] + this.H * 0.06);
      if (this.ultimo.j < 5 && Math.abs(this.ultimo.dt) >= 1) {
        const ms = Math.round(this.ultimo.dt);
        c.font = `600 ${Math.round(this.H * 0.024)}px "Chakra Petch", "Noto Sans", "Noto Sans SC", sans-serif`;
        c.fillStyle = ms < 0 ? "#4FB3FF" : "#FF9A5A";
        c.fillText(ms < 0 ? `‹ ${ms} ms` : `+${ms} ms ›`, meio[0], meio[1] + this.H * 0.098);
      }
      c.globalAlpha = 1;
    }
  }

  cubo(x, s, h0, tam, giro, estilo) {
    // cantos em coordenadas da pista, com giro em volta do eixo x (o cubo rola para a frente)
    const cs = Math.cos(giro), sn = Math.sin(giro);
    const meio = tam / 2;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const lx = (i & 1 ? 1 : -1) * meio, ls = (i & 2 ? 1 : -1) * meio, lh = (i & 4 ? 1 : -1) * meio;
      const rs = ls * cs - lh * sn, rh = ls * sn + lh * cs;
      pts.push(ponto(x + lx, s + rs, h0 + meio + rh));
    }
    const centro = ponto(x, s, h0 + meio);
    const tela = pts.map((p) => this.proj(p));
    const c = this.cx;
    for (const f of FACES) {
      // normal girada, em mundo
      const ns = f.n[1] * cs - f.n[2] * sn, nh = f.n[1] * sn + f.n[2] * cs;
      const nw = [f.n[0] + ns * S[0] + nh * N[0], ns * S[1] + nh * N[1], ns * S[2] + nh * N[2]];
      const fc = [0, 1, 2].map((k) => f.v.reduce((a, vi) => a + pts[vi][k], 0) / 4);
      if (nw[0] * -fc[0] + nw[1] * -fc[1] + nw[2] * -fc[2] <= 0) continue; // de costas para a câmera
      // qual face aponta mais para a câmera depois do giro: a "frente"
      const frente = nh > 0.7;
      c.beginPath();
      f.v.forEach((vi, k) => (k ? c.lineTo(tela[vi][0], tela[vi][1]) : c.moveTo(tela[vi][0], tela[vi][1])));
      c.closePath();
      estilo(c, frente ? "frente" : nw[1] < -0.3 ? "baixo" : "lado", tela, f);
    }
    return { centro: this.proj(centro), tela };
  }

  receptorDesenho(i) {
    const rc = this.receptor[i];
    const cor = this.cores[i];
    const x = (i - 1.5) * ESPACO;
    const afunda = rc.apertado ? -0.14 : 0;
    const luz = Math.max(rc.luz, rc.apertado ? 0.6 : 0);
    const { centro } = this.cubo(x, 0, afunda, 1, rc.giro, (c, tipo) => {
      const a = tipo === "frente" ? 0.1 + luz * 0.3 : tipo === "baixo" ? 0.05 + luz * 0.15 : 0.04 + luz * 0.12;
      c.fillStyle = rgba(cor, a);
      c.fill();
      c.lineJoin = "round";
      c.lineWidth = tipo === "frente" ? 2.2 : 1.4;
      c.strokeStyle = rgba(cor, tipo === "frente" ? 0.95 : 0.6);
      c.stroke();
    });
    const tamF = this.proj(ponto(x + 0.5, 0, 1))[0] - this.proj(ponto(x - 0.5, 0, 1))[0];
    this.cx.textAlign = "center";
    this.cx.textBaseline = "middle";
    this.cx.fillStyle = `rgba(238,241,246,${0.28 + luz * 0.4})`;
    this.cx.font = `700 ${Math.round(tamF * 0.42)}px "Chakra Petch", "Noto Sans", "Noto Sans SC", sans-serif`;
    this.cx.fillText(this.teclas[i], centro[0], centro[1] - tamF * 0.08);
    this.cx.textBaseline = "alphabetic";
  }

  nota(n, s) {
    const cor = this.cores[n.lane];
    const x = (n.lane - 1.5) * ESPACO;
    this.cubo(x, s, 0, 0.86, 0, (c, tipo) => {
      c.fillStyle = tipo === "frente" ? rgba(mix(cor, "#FFFFFF", 0.1), 0.9) : tipo === "baixo" ? mix(cor, "#05070B", 0.38) : mix(cor, "#05070B", 0.2);
      c.fill();
      c.lineJoin = "round";
      c.lineWidth = 1.4;
      c.strokeStyle = rgba(mix(cor, "#FFFFFF", 0.45), 0.9);
      c.stroke();
    });
  }

  segurada(n, s0, s1, t) {
    const cor = this.cores[n.lane];
    const x = (n.lane - 1.5) * ESPACO;
    const c = this.cx;
    const larg = 0.6, alt = 0.6;
    const aceso = n.segurando;
    // tubo de vidro: frente + laterais
    const q = (xx, h) => [this.proj(ponto(xx, s0, h)), this.proj(ponto(xx, s1, h))];
    const [a0, a1] = q(x - larg / 2, alt), [b0, b1] = q(x + larg / 2, alt);
    const [c0, c1] = q(x - larg / 2, 0.05), [d0, d1] = q(x + larg / 2, 0.05);
    c.fillStyle = rgba(cor, aceso ? 0.32 : 0.16);
    c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b0[0], b0[1]); c.closePath(); c.fill();
    c.strokeStyle = rgba(cor, aceso ? 0.85 : 0.55);
    c.lineWidth = 1.3;
    c.stroke();
    c.fillStyle = rgba(cor, 0.08);
    for (const [p0, p1, r0, r1] of [[a0, a1, c0, c1], [b0, b1, d0, d1]]) {
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(r1[0], r1[1]); c.lineTo(r0[0], r0[1]); c.closePath(); c.fill();
    }
    // moldura branca no fim
    if (s1 <= COMPR) {
      const piscar = s1 < 2.2 ? 0.6 + 0.4 * Math.abs(Math.sin(t / (30000 / this.bpm) * Math.PI / 2)) : 1;
      const m = 0.43;
      const fr = [ponto(x - m, s1 - m, 0.86), ponto(x + m, s1 - m, 0.86), ponto(x + m, s1 + m, 0.86), ponto(x - m, s1 + m, 0.86)].map((p) => this.proj(p));
      c.strokeStyle = `rgba(255,255,255,${0.9 * piscar})`;
      c.lineWidth = 3;
      c.lineJoin = "round";
      c.beginPath();
      fr.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.stroke();
      const mid = this.proj(ponto(x, s1, 0.86));
      c.fillStyle = rgba(mix(cor, "#FFFFFF", 0.5), 0.9 * piscar);
      c.beginPath(); c.arc(mid[0], mid[1], Math.max(2, (fr[1][0] - fr[0][0]) * 0.12), 0, Math.PI * 2); c.fill();
    }
    // cabeça (enquanto não foi apertada)
    if (!n.julgada) this.nota(n, s0);
  }
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
