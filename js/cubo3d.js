// Arrastar para girar um cubo CSS 3D (o cubo de capturas do início e o cubo da conta).
// O cubo lê duas variáveis: --ang (giro em Y, graus) e --incl (inclinação extra em X). Este módulo só mexe nelas,
// uma vez por quadro, e o CSS desliga a transição enquanto a classe "arrastando" estiver no cubo.
// Mouse gira nos dois eixos; no toque, só na horizontal (arrastar na vertical continua rolando a página).
// Ao soltar, a inclinação volta ao repouso e o dono do cubo decide a face onde ele encaixa.

const INTERATIVO = "input, textarea, select, button, a, label, [contenteditable]";

/**
 * @param {object} o
 * @param {HTMLElement} o.cena    área que recebe o arrasto (com touch-action: pan-y no CSS)
 * @param {HTMLElement} o.cubo    elemento com o transform que usa --ang e --incl
 * @param {() => number} o.angulo ângulo de repouso no começo do arrasto
 * @param {(ang: number) => void} [o.aoGirar]  a cada quadro do arrasto
 * @param {(alvo: number, ang: number, dir: number) => void} o.aoSoltar  alvo = múltiplo de 90: o mais perto, ou o próximo no sentido do gesto se ele foi rápido
 * @param {() => void} [o.aoComecar]
 */
export function arrastaCubo({ cena, cubo, angulo, aoGirar, aoSoltar, aoComecar, sensib = 0.34, inclMax = 26 }) {
  let ini = null, arrastando = false, ang0 = 0, ang = 0, incl = 0, quadro = 0, vel = 0, ultX = 0, ultT = 0, soltouEm = -1e9;

  const aplica = () => {
    quadro = 0;
    cubo.style.setProperty("--ang", `${ang}deg`);
    cubo.style.setProperty("--incl", `${incl}deg`);
    aoGirar?.(ang);
  };

  function down(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest(INTERATIVO)) return;
    ini = { x: e.clientX, y: e.clientY, id: e.pointerId, mouse: e.pointerType === "mouse" };
    ang0 = ang = angulo();
    incl = vel = 0;
    ultX = e.clientX; ultT = e.timeStamp;
  }

  function move(e) {
    if (!ini || e.pointerId !== ini.id) return;
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
    if (!arrastando) {
      if (Math.hypot(dx, dy) < 6) return;
      if (!ini.mouse && Math.abs(dy) > Math.abs(dx)) { ini = null; return; } // toque na vertical: é rolagem
      arrastando = true;
      try { cena.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
      cubo.classList.add("arrastando");
      cena.classList.add("arrastando");
      aoComecar?.();
    }
    e.preventDefault();
    ang = ang0 + dx * sensib;
    incl = ini.mouse ? Math.max(-inclMax, Math.min(inclMax * 0.5, -dy * sensib * 0.6)) : 0;
    const dt = e.timeStamp - ultT;
    if (dt > 0) vel = 0.75 * ((e.clientX - ultX) / Math.max(dt, 8)) + 0.25 * vel; // px por ms, suavizado
    ultX = e.clientX; ultT = e.timeStamp;
    if (!quadro) quadro = requestAnimationFrame(aplica);
  }

  function up(e) {
    if (!ini || e.pointerId !== ini.id) return;
    const foi = arrastando;
    ini = null; arrastando = false;
    if (!foi) return;
    if (quadro) { cancelAnimationFrame(quadro); quadro = 0; }
    cubo.classList.remove("arrastando");
    cena.classList.remove("arrastando");
    if (cena.hasPointerCapture?.(e.pointerId)) cena.releasePointerCapture(e.pointerId);
    soltouEm = performance.now();
    // soltou parado: vai para a face mais perto. Soltou com embalo: vai para a próxima face no sentido do gesto,
    // nunca mais longe que isso (um peteleco curto não pula duas faces)
    const parado = e.timeStamp - ultT > 120 || Math.abs(vel) < 0.25;
    const q = ang / 90;
    const alvo = (parado ? Math.round(q) : vel < 0 ? Math.floor(q) : Math.ceil(q)) * 90 || 0;
    cubo.style.setProperty("--incl", "0deg");
    aoSoltar(alvo, ang, Math.sign(ang - ang0));
  }

  // o clique que o navegador solta no fim de um arrasto não pode apertar nada
  const engole = (e) => { if (performance.now() - soltouEm < 250) { e.stopPropagation(); e.preventDefault(); } };

  cena.addEventListener("pointerdown", down);
  cena.addEventListener("pointermove", move);
  cena.addEventListener("pointerup", up);
  cena.addEventListener("pointercancel", up);
  cena.addEventListener("click", engole, true);
  cena.addEventListener("dragstart", (e) => e.preventDefault());
  return () => {
    cena.removeEventListener("pointerdown", down);
    cena.removeEventListener("pointermove", move);
    cena.removeEventListener("pointerup", up);
    cena.removeEventListener("pointercancel", up);
    cena.removeEventListener("click", engole, true);
    if (quadro) cancelAnimationFrame(quadro);
  };
}
