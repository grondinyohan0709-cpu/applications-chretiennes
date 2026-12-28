// Le bruit de la pierre qui se pose, fabriqué par le téléphone : aucun fichier à charger.
let contexte = null;
// Dessine le son dans un contexte audio, à l'instant t (secondes). cycle : sept notes douces suivent, une par pierre qui se dore.
export function composer(c, t, cycle, sortie = c.destination) {
  const note = (genre, f1, f2, debut, duree, force) => { const o = c.createOscillator(), g = c.createGain(); o.type = genre; o.frequency.setValueAtTime(f1, debut); o.frequency.exponentialRampToValueAtTime(f2, debut + duree); g.gain.setValueAtTime(0, debut); g.gain.linearRampToValueAtTime(force, debut + .004); g.gain.exponentialRampToValueAtTime(.0004, debut + duree); o.connect(g).connect(sortie); o.start(debut); o.stop(debut + duree + .02); };
  const choc = (debut, force) => {
    const n = Math.floor(c.sampleRate * .05), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = .9; g.gain.value = .5 * force; s.connect(f).connect(g).connect(sortie); s.start(debut);
    note("sine", 210, 82, debut, .17, .5 * force); note("triangle", 560, 500, debut, .07, .16 * force); note("sine", 1180, 1120, debut, .045, .08 * force); // le poids, la matière, le grain
  };
  choc(t, 1); choc(t + .21, .22); // l'impact, puis le petit rebond
  if (cycle) [392, 440, 523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => { note("sine", f, f, t + .3 + i * .08, i === 6 ? 1.3 : .5, .13); note("sine", f * 2, f * 2, t + .3 + i * .08, i === 6 ? .8 : .25, .035); });
}
// Une récompense : quatre notes claires qui montent, plus douces que la pierre.
export function carillon() { try { if (contexte?.state !== "running") return; const c = contexte, t = c.currentTime; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), d = t + .25 + i * .11; o.frequency.value = f; g.gain.setValueAtTime(0, d); g.gain.linearRampToValueAtTime(.1, d + .015); g.gain.exponentialRampToValueAtTime(.0004, d + (i === 3 ? 1.6 : .7)); o.connect(g).connect(c.destination); o.start(d); o.stop(d + 1.7); }); } catch { /* pas de son sur cet appareil */ } }
// À appeler pendant le geste : un navigateur n'autorise le son qu'à ce moment-là.
export function sonner(cycle, delai) {
  try { contexte ??= new (window.AudioContext || window.webkitAudioContext)(); const c = contexte, jouer = () => composer(c, c.currentTime + delai, cycle); c.state === "running" ? jouer() : c.resume().then(jouer, () => {}); } catch { /* pas de son sur cet appareil */ }
}
