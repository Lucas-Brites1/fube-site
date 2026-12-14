// Lê um arquivo .osu de mania 4K e devolve os números que o site mostra de cada dificuldade, com as mesmas contas
// do jogo (Chart.cs: notas, seguradas, LastNoteTime, NotesPerSecond, MainBpm; Difficulty.PeakNotesPerSecond).
// Usado pelo site (página de um mapa do catálogo do mirror) e por ferramentas/mapas.mjs (os mapas do pack inicial).
// Não usa nada do navegador nem do Node.

const r1 = (x) => Math.round(x * 10) / 10;

/** { tu, au, od, hp, n (todas as notas), h (seguradas), len (s), bpm, nps, pk }. Erro se não for mania 4K. */
export function lerOsu(txt) {
  let sec = "";
  const meta = {}, notas = [], vermelhos = [];
  for (const cru of txt.split(/\r?\n/)) {
    const l = cru.trim();
    if (!l || l.startsWith("//")) continue;
    if (/^\[.+\]$/.test(l)) { sec = l.slice(1, -1); continue; }
    if (sec === "General" || sec === "Metadata" || sec === "Difficulty") {
      const i = l.indexOf(":");
      if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim();
    } else if (sec === "TimingPoints") {
      const p = l.split(",");
      const bl = parseFloat(p[1]);
      if ((p.length < 7 || p[6] === "1") && bl > 0) vermelhos.push({ t: parseFloat(p[0]), bl });
    } else if (sec === "HitObjects") {
      const p = l.split(",");
      const tempo = parseInt(p[2], 10), tipo = parseInt(p[3], 10);
      const segura = (tipo & 128) !== 0;
      notas.push({ t: tempo, fim: segura ? parseInt(String(p[5]).split(":")[0], 10) : tempo, segura });
    }
  }
  if (meta.Mode !== "3" || meta.CircleSize !== "4") throw new Error("não é mania 4K");
  notas.sort((a, b) => a.t - b.t);
  const ultima = notas.reduce((m, x) => Math.max(m, x.fim), 0);
  const dreno = Math.max(0, ultima - (notas[0]?.t || 0));
  let pk = 0;
  for (let i = 0, j = 0; i < notas.length; i++) {
    while (notas[i].t - notas[j].t >= 1000) j++;
    pk = Math.max(pk, i - j + 1);
  }
  let bpm = 0;
  if (vermelhos.length) {
    const fim = Math.max(ultima, vermelhos[vermelhos.length - 1].t);
    const dur = new Map();
    vermelhos.forEach((v, i) => {
      const b = Math.round((60000 / v.bl) * 10) / 10;
      const ate = i + 1 < vermelhos.length ? vermelhos[i + 1].t : fim;
      dur.set(b, (dur.get(b) || 0) + Math.max(0, ate - v.t));
    });
    let melhor = -1;
    for (const [b, d] of dur) if (d > melhor) { bpm = b; melhor = d; }
  }
  return {
    tu: meta.TitleUnicode || "", au: meta.ArtistUnicode || "",
    od: parseFloat(meta.OverallDifficulty), hp: parseFloat(meta.HPDrainRate),
    n: notas.length, h: notas.filter((x) => x.segura).length,
    len: Math.round(ultima / 1000), bpm: Math.round(bpm), nps: r1(dreno > 0 ? notas.length / (dreno / 1000) : 0), pk,
  };
}
