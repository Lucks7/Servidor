'use strict';
/* =====================================================================
   ÁUDIO — sintetizador, reverb, trilha sonora composta e efeitos sonoros
   Tudo é gerado em tempo real (sem arquivos de áudio).
   ===================================================================== */

const ESCALAS = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], lidio: [0, 2, 4, 6, 7, 9, 11], frigio: [0, 1, 3, 5, 7, 8, 10], menorH: [0, 2, 3, 5, 7, 8, 11], dorico: [0, 2, 3, 5, 7, 9, 10] };
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- Trilhas compostas ----------
   prog: grau do acorde por compasso (8 compassos) · A/B: melodia em graus da escala,
   "grau:duração(em colcheias)", "-" = pausa, "|" separa compassos (8 colcheias cada) */
const FAIXAS = window.FAIXAS_ = {
  titulo: { nome: 'Tema do Eclipse', bpm: 64, raiz: 50, escala: 'menor', prog: [0, 5, 2, 6, 0, 5, 3, 4],
    pad: 'coro', arp: 'harpa', arpRitmo: 2, arpPadrao: [0, 1, 2, 3, 2, 1, 0, 1], mel: 'sino', melOit: 1, baixo: 'longo', perc: null, rev: 0.75,
    A: '4:3 3:1 2:2 0:2 | 2:4 4:4 | 5:3 4:1 2:2 3:2 | 1:8', B: '4:3 5:1 7:2 6:2 | 5:4 4:4 | 3:3 2:1 1:2 2:2 | 0:8' },
  vila: { nome: 'Lúmen ao Entardecer', bpm: 86, raiz: 55, escala: 'maior', prog: [0, 4, 5, 3, 0, 4, 3, 4],
    pad: 'pad', arp: 'alaude', arpRitmo: 2, arpPadrao: [0, 2, 1, 2, 3, 2, 1, 2], mel: 'flauta', melOit: 1, baixo: 'pulso', perc: 'leve', rev: 0.45,
    A: '2:2 4:2 7:3 6:1 | 4:4 5:2 4:2 | 3:2 5:2 7:2 5:2 | 4:6 -:2', B: '4:2 5:2 4:2 2:2 | 1:4 4:4 | 3:2 2:2 1:2 3:2 | 1:6 -:2' },
  floresta: { nome: 'Bosque Sussurrante', bpm: 72, raiz: 52, escala: 'menor', prog: [0, 5, 3, 4, 0, 5, 6, 4],
    pad: 'pad', arp: 'harpa', arpRitmo: 2, arpPadrao: [0, 1, 2, 1, 3, 2, 1, 2], mel: 'flauta', melOit: 1, baixo: 'longo', perc: null, rev: 0.6, combate: true,
    A: '4:4 3:2 2:2 | 2:3 3:1 4:4 | 7:4 6:2 4:2 | 4:8', B: '-:2 4:2 5:2 6:2 | 7:4 6:2 5:2 | 4:3 3:1 2:2 3:2 | 1:8' },
  gelo: { nome: 'Geada Eterna', bpm: 64, raiz: 57, escala: 'menor', prog: [0, 3, 5, 4, 0, 3, 5, 6],
    pad: 'pad', arp: 'sino', arpRitmo: 2, arpPadrao: [0, 2, 1, 3, 2, 1, 3, 2], mel: 'sino', melOit: 1, baixo: 'longo', perc: null, rev: 0.85, combate: true,
    A: '7:2 6:2 4:4 | 5:2 4:2 2:4 | 3:2 4:2 5:2 7:2 | 6:8', B: '9:4 7:2 6:2 | 5:4 4:4 | 3:2 2:2 1:2 2:2 | 4:8' },
  pantano: { nome: 'Águas que Choram', bpm: 70, raiz: 50, escala: 'frigio', prog: [0, 1, 0, 6, 0, 1, 5, 6],
    pad: 'pad', arp: 'alaude', arpRitmo: 2, arpPadrao: [0, 1, 0, 2, 0, 1, 3, 1], mel: 'alaude', melOit: 0, baixo: 'pulso', perc: null, rev: 0.55, combate: true,
    A: '0:2 1:2 0:2 -:2 | 3:3 1:1 0:4 | 5:2 4:2 3:2 1:2 | 0:8', B: '4:2 5:2 4:2 1:2 | 3:4 1:4 | 0:2 1:2 3:2 4:2 | 1:8' },
  cripta: { nome: 'Necrópole de Aldor', bpm: 56, raiz: 48, escala: 'menorH', prog: [0, 5, 3, 4, 0, 5, 3, 4],
    pad: 'orgao', arp: 'sino', arpRitmo: 4, arpPadrao: [0, 2, 1, 3], mel: 'coro', melOit: 1, baixo: 'longo', perc: null, rev: 0.9, combate: true,
    A: '4:4 5:2 4:2 | 6:4 7:4 | 5:3 4:1 3:2 2:2 | 6:8', B: '7:4 6:2 5:2 | 4:4 3:4 | 2:2 3:2 4:2 5:2 | 4:8' },
  alemveu: { nome: 'A Ferida no Céu', bpm: 94, raiz: 54, escala: 'menor', prog: [0, 0, 5, 1, 0, 0, 5, 6],
    pad: 'pad', arp: 'cordas', arpRitmo: 2, arpPadrao: [0, 0, 1, 0, 2, 0, 1, 3], mel: 'metal', melOit: 0, baixo: 'pulso', perc: 'tensa', rev: 0.5, combate: true,
    A: '4:2 5:2 4:2 1:2 | 0:4 -:4 | 4:2 5:2 7:2 8:2 | 6:8', B: '7:2 6:2 5:2 4:2 | 3:4 1:4 | 0:2 1:2 3:2 4:2 | 5:8' },
  elisio: { nome: 'Coroa do Sol', bpm: 70, raiz: 53, escala: 'lidio', prog: [0, 1, 5, 4, 0, 1, 2, 4],
    pad: 'coro', arp: 'harpa', arpRitmo: 1, arpPadrao: [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1], mel: 'sino', melOit: 1, baixo: 'longo', perc: null, rev: 0.85, combate: true,
    A: '4:2 6:2 7:4 | 8:2 7:2 6:4 | 5:2 4:2 2:2 4:2 | 3:8', B: '7:4 9:4 | 8:2 7:2 6:2 4:2 | 5:3 4:1 2:4 | 4:8' },
  deserto: { nome: 'Dunas de Âmbar', bpm: 84, raiz: 50, escala: 'menorH', prog: [0, 1, 0, 6, 0, 1, 5, 0],
    pad: 'pad', arp: 'alaude', arpRitmo: 2, arpPadrao: [0, 1, 2, 1, 0, 2, 1, 3], mel: 'flauta', melOit: 1, baixo: 'pulso', perc: 'tensa', rev: 0.55, combate: true,
    A: '4:2 5:1 4:1 2:2 1:2 | 2:3 1:1 0:4 | 4:2 5:2 6:2 7:2 | 6:3 5:1 4:4', B: '7:2 8:1 7:1 6:2 5:2 | 4:4 5:4 | 2:2 1:2 0:2 1:2 | 0:8' },
  vulcao: { nome: 'Forja Primordial', bpm: 104, raiz: 45, escala: 'frigio', prog: [0, 0, 1, 0, 0, 0, 6, 5],
    pad: 'orgao', arp: 'cordas', arpRitmo: 1, arpPadrao: [0, 0, 4, 0, 0, 4, 0, 1, 0, 0, 4, 0, 1, 0, 6, 0], mel: 'metal', melOit: 0, baixo: 'galope', perc: 'tensa', rev: 0.45, combate: true,
    A: '0:2 1:2 0:2 4:2 | 3:4 1:4 | 0:2 1:2 3:2 4:2 | 5:4 4:4', B: '7:2 6:2 5:2 4:2 | 5:4 1:4 | 4:2 3:2 1:2 0:2 | 0:8' },
  abismo: { nome: 'Ruínas Afogadas', bpm: 58, raiz: 52, escala: 'dorico', prog: [0, 3, 0, 4, 0, 3, 6, 4],
    pad: 'pad', arp: 'sino', arpRitmo: 2, arpPadrao: [0, 2, 4, 2, 1, 3, 5, 3], mel: 'coro', melOit: 1, baixo: 'longo', perc: null, rev: 0.95, combate: true,
    A: '4:4 5:2 4:2 | 2:6 -:2 | 3:4 4:2 5:2 | 4:8', B: '6:4 5:2 4:2 | 3:4 2:4 | 1:2 2:2 3:2 5:2 | 4:8' },
  cristal: { nome: 'A Canção do Cristal', bpm: 76, raiz: 57, escala: 'lidio', prog: [0, 1, 4, 5, 0, 1, 2, 4],
    pad: 'coro', arp: 'harpa', arpRitmo: 1, arpPadrao: [0, 2, 4, 7, 4, 2, 0, 2, 1, 3, 5, 8, 5, 3, 1, 3], mel: 'sino', melOit: 1, baixo: 'longo', perc: null, rev: 0.9, combate: true,
    A: '7:2 6:1 7:1 9:4 | 8:2 7:2 6:4 | 4:2 6:2 7:2 8:2 | 7:8', B: '9:2 8:2 7:2 6:2 | 7:4 4:4 | 5:2 6:2 7:2 9:2 | 11:8' },
  vazio: { nome: 'O Trono do Vazio', bpm: 62, raiz: 48, escala: 'menorH', prog: [0, 5, 1, 4, 0, 5, 6, 4],
    pad: 'coro', arp: 'orgao', arpRitmo: 4, arpPadrao: [0, 4, 7, 4], mel: 'metal', melOit: 0, baixo: 'longo', perc: 'tensa', rev: 0.95, combate: true,
    A: '0:4 1:2 0:2 | 6:4 4:4 | 5:3 4:1 3:2 1:2 | 0:8', B: '7:4 6:2 5:2 | 4:4 5:4 | 6:2 5:2 4:2 3:2 | 4:8' },
  umbral: { nome: 'Floresta Umbral', bpm: 66, raiz: 47, escala: 'menorH', prog: [0, 5, 1, 4, 0, 5, 3, 4],
    pad: 'orgao', arp: 'cordas', arpRitmo: 2, arpPadrao: [0, 1, 0, 2, 0, 1, 3, 1], mel: 'coro', melOit: 1, baixo: 'pulso', perc: 'tensa', rev: 0.85, combate: true,
    A: '4:4 3:2 1:2 | 0:4 -:4 | 4:2 5:2 6:2 4:2 | 3:8', B: '7:4 6:2 4:2 | 5:4 1:4 | 0:2 1:2 3:2 4:2 | 0:8' },
  carmesim: { nome: 'O Castelo de Sangue', bpm: 92, raiz: 50, escala: 'menorH', prog: [0, 0, 5, 4, 0, 0, 6, 4],
    pad: 'orgao', arp: 'cordas', arpRitmo: 1, arpPadrao: [0, 4, 7, 4, 0, 4, 7, 4, 1, 4, 6, 4, 1, 4, 6, 4], mel: 'metal', melOit: 0, baixo: 'galope', perc: 'tensa', rev: 0.6, combate: true,
    A: '0:2 2:2 4:2 7:2 | 6:4 4:4 | 5:2 4:2 3:2 1:2 | 0:8', B: '7:3 8:1 7:2 6:2 | 4:4 6:4 | 5:2 4:2 2:2 1:2 | 0:8' },
  coracao: { nome: 'O Sol Negro', bpm: 76, raiz: 45, escala: 'frigio', prog: [0, 1, 0, 6, 0, 1, 5, 6],
    pad: 'coro', arp: 'sino', arpRitmo: 2, arpPadrao: [0, 4, 7, 4, 1, 4, 8, 4], mel: 'coro', melOit: 1, baixo: 'longo', perc: 'chefe', rev: 0.9, combate: true,
    A: '0:4 1:4 | 0:2 6:2 5:4 | 4:2 5:2 6:2 7:2 | 8:8', B: '7:2 8:2 7:2 5:2 | 4:4 1:4 | 0:2 1:2 4:2 5:2 | 0:8' },
  solmara: { nome: 'Os Gêmeos de Solmara', bpm: 88, raiz: 52, escala: 'dorico', prog: [0, 3, 4, 0, 0, 3, 6, 4],
    pad: 'coro', arp: 'harpa', arpRitmo: 1, arpPadrao: [0, 2, 4, 2, 7, 4, 2, 4, 0, 3, 5, 3, 8, 5, 3, 5], mel: 'flauta', melOit: 1, baixo: 'pulso', perc: 'tensa', rev: 0.7, combate: true,
    A: '4:2 5:2 7:4 | 6:2 4:2 2:4 | 3:2 4:2 6:2 7:2 | 4:8', B: '9:2 8:2 7:2 6:2 | 7:4 4:4 | 5:2 6:2 4:2 2:2 | 0:8' },
  ceu: { nome: 'O Céu Partido', bpm: 72, raiz: 50, escala: 'lidio', prog: [0, 1, 4, 5, 0, 1, 6, 4],
    pad: 'coro', arp: 'sino', arpRitmo: 1, arpPadrao: [0, 4, 7, 11, 7, 4, 0, 4, 1, 5, 8, 12, 8, 5, 1, 5], mel: 'coro', melOit: 1, baixo: 'longo', perc: 'chefe', rev: 0.95, combate: true,
    A: '7:4 9:2 7:2 | 11:4 9:4 | 8:2 7:2 6:2 4:2 | 7:8', B: '11:2 12:2 11:2 9:2 | 8:4 7:4 | 6:2 7:2 9:2 11:2 | 14:8' },
  chefe: { nome: 'O Guardião Desperta', bpm: 132, raiz: 50, escala: 'menorH', prog: [0, 0, 5, 4, 0, 0, 3, 4],
    pad: 'coro', arp: 'cordas', arpRitmo: 1, arpPadrao: [0, 0, 7, 0, 0, 7, 0, 7, 0, 0, 7, 0, 3, 0, 4, 0], mel: 'metal', melOit: 0, baixo: 'galope', perc: 'chefe', rev: 0.4,
    A: '0:2 2:2 4:2 7:2 | 6:4 4:4 | 5:2 4:2 2:2 1:2 | 0:4 6:4', B: '7:3 6:1 5:2 4:2 | 2:4 4:4 | 3:2 2:2 1:2 2:2 | 6:8' },
};
FAIXAS.torre = FAIXAS.carmesim; // música da Torre dos Desafios
function lerMelodia(txt) {
  const ev = []; let pos = 0;
  for (const tok of txt.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
    const [g, d] = tok.split(':'); const dur = +d || 1;
    if (g !== '-') ev.push({ pos, grau: +g, dur });
    pos += dur;
  }
  return ev;
}
for (const f of Object.values(FAIXAS)) { f.melA = lerMelodia(f.A); f.melB = lerMelodia(f.B).map(e => Object.assign({}, e, { pos: e.pos + 32 })); f.mel8 = f.melA.concat(f.melB); }
function grauMidi(f, grau, oit = 0) { const e = ESCALAS[f.escala]; const o = Math.floor(grau / 7), g = ((grau % 7) + 7) % 7; return f.raiz + e[g] + 12 * (o + oit); }

const SFX = {
  ctx: null, comp: null, mestreSfx: null, mestreMus: null, filtroMus: null, conv: null, envRevMus: null, envRevSfx: null, ruido: null,
  volSfx: 0.5, volMus: 0.35, ultimo: {},
  faixa: null, faixaId: null, faixaBus: null, combBus: null, passo: 0, proxT: 0, iv: null, combate: 0, alvoCombate: 0, chefeAtivo: false, faseChefe: 0, zonaAntesChefe: null,

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; const ctx = this.ctx = new AC();
      this.comp = ctx.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 4; this.comp.attack.value = 0.005; this.comp.release.value = 0.2;
      this.comp.connect(ctx.destination);
      this.mestreSfx = ctx.createGain(); this.mestreSfx.gain.value = this.volSfx; this.mestreSfx.connect(this.comp);
      this.filtroMus = ctx.createBiquadFilter(); this.filtroMus.type = 'lowpass'; this.filtroMus.frequency.value = 18000; this.filtroMus.connect(this.comp);
      this.mestreMus = ctx.createGain(); this.mestreMus.gain.value = this.volMus; this.mestreMus.connect(this.filtroMus);
      // ruído
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; this.ruido = buf;
      // reverb (resposta ao impulso gerada)
      this.conv = ctx.createConvolver(); this.conv.buffer = this.criarIR(3.2, 2.4);
      const revOut = ctx.createGain(); revOut.gain.value = 0.9; this.conv.connect(revOut); revOut.connect(this.comp);
      this.envRevMus = ctx.createGain(); this.envRevMus.gain.value = 0.5 * this.volMus; this.envRevMus.connect(this.conv);
      this.envRevSfx = ctx.createGain(); this.envRevSfx.gain.value = 0.22 * this.volSfx; this.envRevSfx.connect(this.conv);
      // eco para melodias
      this.eco = ctx.createDelay(1); this.ecoFb = ctx.createGain(); this.ecoFb.gain.value = 0.28; this.ecoOut = ctx.createGain(); this.ecoOut.gain.value = 0.25;
      this.eco.connect(this.ecoFb); this.ecoFb.connect(this.eco); this.eco.connect(this.ecoOut); this.ecoOut.connect(this.mestreMus);
      this.iv = setInterval(() => this.agendador(), 25);
    } catch (e) { console.warn('Áudio indisponível', e); this.ctx = null; }
  },
  criarIR(dur, decai) {
    const sr = this.ctx.sampleRate, len = Math.floor(sr * dur), b = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decai); }
    return b;
  },
  setVol(sfx, mus) {
    this.volSfx = sfx; this.volMus = mus;
    if (this.mestreSfx) this.mestreSfx.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.05);
    if (this.mestreMus) this.mestreMus.gain.setTargetAtTime(mus, this.ctx.currentTime, 0.05);
    // o reverb (eco de sala) também segue o volume — antes ele ia direto para a saída e a música nunca ficava muda
    if (this.envRevMus) this.envRevMus.gain.setTargetAtTime(0.5 * mus, this.ctx.currentTime, 0.05);
    if (this.envRevSfx) this.envRevSfx.gain.setTargetAtTime(0.22 * sfx, this.ctx.currentTime, 0.05);
  },
  abafar(nivel) { // 0 = normal, 1 = muito abafado (morte / menus)
    if (!this.ctx) return; const f = nivel <= 0 ? 18000 : U.lerp(4000, 500, nivel);
    this.filtroMus.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.25);
  },

  /* ---------- Instrumentos ---------- */
  env(g, t, a, pico, dur, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + a); g.gain.setValueAtTime(pico, t + Math.max(a, dur)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, dur) + rel); },
  osc(tipo, f, t, fim, dest, det = 0) { const o = this.ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(dest); o.start(t); o.stop(fim); return o; },
  nota(inst, midi, t, dur, vel, dest, rev = 0.4) {
    const ctx = this.ctx, f = mtof(midi), g = ctx.createGain();
    g.connect(dest);
    if (rev > 0) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(this.envRevMus); }
    let fim;
    switch (inst) {
      case 'pad': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(1300, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(700, t + dur); lp.connect(g);
        fim = t + dur + 1.6; this.env(g, t, Math.min(0.9, dur * 0.4), vel * 0.08, dur, 1.4);
        this.osc('sawtooth', f, t, fim, lp, -7); this.osc('sawtooth', f, t, fim, lp, 7); this.osc('triangle', f / 2, t, fim, lp);
        break;
      }
      case 'coro': {
        const b1 = ctx.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = 650; b1.Q.value = 4; b1.connect(g);
        const b2 = ctx.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = 1080; b2.Q.value = 5; b2.connect(g);
        fim = t + dur + 1.8; this.env(g, t, Math.min(1.1, dur * 0.45), vel * 0.3, dur, 1.6);
        for (const det of [-12, 0, 11]) { const o = this.osc('sawtooth', f, t, fim, b1, det); o.connect(b2); }
        const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5; lg.gain.value = 6; lfo.connect(lg); lfo.start(t); lfo.stop(fim);
        break;
      }
      case 'orgao': {
        fim = t + dur + 0.6; this.env(g, t, 0.12, vel * 0.05, dur, 0.5);
        [1, 2, 3, 4, 6].forEach((h, i) => { const hg = ctx.createGain(); hg.gain.value = [1, 0.6, 0.35, 0.25, 0.12][i]; hg.connect(g); this.osc('sine', f * h / 2, t, fim, hg); });
        break;
      }
      case 'harpa': case 'alaude': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(inst === 'harpa' ? 4500 : 2800, t); lp.frequency.exponentialRampToValueAtTime(600, t + 0.6); lp.connect(g);
        fim = t + 1.8; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * 0.16, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + (inst === 'harpa' ? 1.7 : 0.9));
        this.osc('triangle', f, t, fim, lp); this.osc(inst === 'harpa' ? 'sine' : 'sawtooth', f * 2, t, fim, lp, 3);
        break;
      }
      case 'sino': {
        fim = t + 3; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * 0.12, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
        this.osc('sine', f * 2, t, fim, g);
        const g2 = ctx.createGain(); g2.gain.setValueAtTime(vel * 0.05, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); g2.connect(dest); this.osc('sine', f * 2 * 2.76, t, t + 1, g2);
        break;
      }
      case 'flauta': {
        fim = t + dur + 0.4; this.env(g, t, 0.07, vel * 0.11, dur * 0.95, 0.22);
        const o = this.osc('sine', f * 2, t, fim, g); const o2 = this.osc('triangle', f * 2, t, fim, g); o2.detune.value = 4;
        const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + 0.35); lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(fim);
        const sopro = ctx.createBufferSource(); sopro.buffer = this.ruido; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 4; bp.Q.value = 3;
        const sg = ctx.createGain(); sg.gain.setValueAtTime(vel * 0.015, t); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); sopro.connect(bp); bp.connect(sg); sg.connect(dest); sopro.start(t, Math.random()); sopro.stop(t + 0.2);
        if (this.eco) { const e = ctx.createGain(); e.gain.value = 0.6; g.connect(e); e.connect(this.eco); }
        break;
      }
      case 'metal': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2200, t + 0.12); lp.frequency.exponentialRampToValueAtTime(900, t + dur + 0.2); lp.connect(g);
        fim = t + dur + 0.4; this.env(g, t, 0.05, vel * 0.09, dur * 0.9, 0.25);
        this.osc('sawtooth', f, t, fim, lp, -5); this.osc('sawtooth', f, t, fim, lp, 6); this.osc('square', f / 2, t, fim, lp);
        if (this.eco) { const e = ctx.createGain(); e.gain.value = 0.4; g.connect(e); e.connect(this.eco); }
        break;
      }
      case 'cordas': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.25); lp.connect(g);
        fim = t + 0.5; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * 0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        this.osc('sawtooth', f, t, fim, lp, -8); this.osc('sawtooth', f, t, fim, lp, 8);
        break;
      }
      case 'baixo': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(180, t + 0.3); lp.connect(g);
        fim = t + dur + 0.3; this.env(g, t, 0.01, vel * 0.32, dur * 0.85, 0.15);
        this.osc('triangle', f, t, fim, lp); this.osc('sine', f / 2, t, fim, g); this.osc('sawtooth', f, t, fim, lp, 5);
        break;
      }
    }
  },
  perc(tipo, t, vel, dest) {
    const ctx = this.ctx;
    const ruidoP = (dur, filtro, freq, q, v, freq2) => {
      const s = ctx.createBufferSource(); s.buffer = this.ruido; const f = ctx.createBiquadFilter(); f.type = filtro; f.frequency.setValueAtTime(freq, t); if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur); f.Q.value = q;
      const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
    };
    const tom = (f1, f2, dur, v, tipoO = 'sine') => { const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(dest); const o = ctx.createOscillator(); o.type = tipoO; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); o.connect(g); o.start(t); o.stop(t + dur + 0.02); };
    switch (tipo) {
      case 'bumbo': tom(140, 42, 0.32, vel * 0.9); ruidoP(0.02, 'lowpass', 2000, 1, vel * 0.2); break;
      case 'caixa': ruidoP(0.18, 'bandpass', 1900, 0.8, vel * 0.45); tom(220, 160, 0.08, vel * 0.25, 'triangle'); break;
      case 'chimbal': ruidoP(0.05, 'highpass', 7500, 1, vel * 0.16); break;
      case 'chocalho': ruidoP(0.07, 'bandpass', 5500, 2, vel * 0.08); break;
      case 'taiko': tom(95, 50, 0.6, vel * 0.95); ruidoP(0.12, 'lowpass', 600, 1, vel * 0.35); break;
      case 'prato': ruidoP(1.4, 'highpass', 5000, 0.5, vel * 0.18, 3000); break;
    }
  },

  /* ---------- Trilha: sequenciador ---------- */
  musicaZona(id) {
    if (!this.ctx) return;
    this.chefeAtivo = false; this.faseChefe = 0;
    this.trocarFaixa(FAIXAS[id] ? id : 'floresta');
  },
  musicaChefe(ativo) {
    if (!this.ctx) return;
    if (ativo && !this.chefeAtivo) { this.zonaAntesChefe = this.faixaId; this.chefeAtivo = true; this.faseChefe = 0; this.trocarFaixa('chefe', 0.4); }
    else if (!ativo && this.chefeAtivo) { this.chefeAtivo = false; this.trocarFaixa(this.zonaAntesChefe || 'floresta', 3); }
  },
  trocarFaixa(id, fade = 2.2) {
    if (this.faixaId === id && this.faixaBus) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (this.faixaBus) { const velho = this.faixaBus; velho.gain.cancelScheduledValues(t); velho.gain.setValueAtTime(velho.gain.value, t); velho.gain.linearRampToValueAtTime(0.0001, t + Math.max(0.3, fade * 0.7)); setTimeout(() => { try { velho.disconnect(); } catch (e) { } }, (fade + 3) * 1000); }
    const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, t); bus.gain.linearRampToValueAtTime(1, t + fade); bus.connect(this.mestreMus);
    const rev = ctx.createGain(); rev.gain.value = (FAIXAS[id].rev || 0.5) * 0.6; bus.connect(rev); rev.connect(this.envRevMus);
    const comb = ctx.createGain(); comb.gain.value = 0.0001; comb.connect(bus);
    this.faixaBus = bus; this.combBus = comb; this.faixa = FAIXAS[id]; this.faixaId = id; this.passo = 0; this.proxT = t + 0.08;
    if (this.eco) this.eco.delayTime.setValueAtTime(60 / this.faixa.bpm * 0.75, t);
  },
  pararMusica() {
    if (!this.faixaBus || !this.ctx) return; const b = this.faixaBus, t = this.ctx.currentTime;
    b.gain.setTargetAtTime(0.0001, t, 0.4); setTimeout(() => { try { b.disconnect(); } catch (e) { } }, 3000);
    this.faixaBus = null; this.faixa = null; this.faixaId = null;
  },
  setCombate(x) { this.alvoCombate = U.clamp(x, 0, 1); },
  agendador() {
    if (!this.ctx || !this.faixa || this.ctx.state !== 'running') return;
    const agora = this.ctx.currentTime;
    if (this.proxT < agora - 0.3) this.proxT = agora + 0.05;
    // intensidade de combate suave
    this.combate += (this.alvoCombate - this.combate) * 0.04;
    if (this.combBus) this.combBus.gain.setTargetAtTime(Math.max(0.0001, this.combate), agora, 0.3);
    const dur16 = 60 / this.faixa.bpm / 4;
    while (this.proxT < agora + 0.16) { this.tocarPasso(this.passo, this.proxT, dur16); this.proxT += dur16; this.passo++; }
  },
  tocarPasso(passo, t, d16) {
    const F = this.faixa, bus = this.faixaBus; if (!bus) return;
    const compasso = Math.floor(passo / 16), s = passo % 16, ciclo = Math.floor(compasso / 8), cb = compasso % 8;
    const grau = F.prog[cb % F.prog.length];
    const acorde = [grau, grau + 2, grau + 4];
    const fase2 = this.chefeAtivo && this.faseChefe > 0;
    // pad / acordes
    if (s === 0) for (const g of acorde) this.nota(F.pad, grauMidi(F, g, 0), t, d16 * 16, F.pad === 'coro' ? 0.7 : 0.9, bus, 0.5);
    // baixo
    if (F.baixo === 'longo' && s === 0) this.nota('baixo', grauMidi(F, grau, -1), t, d16 * 14, 0.8, bus, 0.1);
    if (F.baixo === 'pulso' && s % 4 === 0) this.nota('baixo', grauMidi(F, grau + (s === 8 ? 4 : 0), -1), t, d16 * 3, s === 0 ? 0.9 : 0.6, bus, 0.05);
    if (F.baixo === 'galope' && (s % 4 !== 1)) this.nota('baixo', grauMidi(F, grau, -1), t, d16 * 0.9, s % 4 === 0 ? 1 : 0.6, bus, 0.05);
    // arpejo
    if (s % F.arpRitmo === 0) {
      const idx = F.arpPadrao[(s / F.arpRitmo) % F.arpPadrao.length];
      const tons = [acorde[0], acorde[1], acorde[2], acorde[0] + 7, acorde[1] + 7, acorde[2] + 7, acorde[0] + 14, acorde[0] + 7];
      const g = idx === 7 ? acorde[0] + 7 : tons[idx % tons.length];
      const vel = (s % 4 === 0 ? 0.8 : 0.55) * (F.arp === 'cordas' ? (fase2 ? 1.1 : 0.9) : 1);
      this.nota(F.arp, grauMidi(F, g, F.arp === 'cordas' ? 0 : 1), t, d16 * F.arpRitmo, vel, bus, 0.35);
    }
    // melodia (descansa a cada 3º ciclo para respirar)
    if (ciclo % 3 !== 2 || this.chefeAtivo) {
      if (s % 2 === 0) {
        const pos8 = (cb * 16 + s) / 2;
        for (const e of F.mel8) if (e.pos === pos8) {
          const oit = F.melOit + (ciclo % 3 === 1 && !this.chefeAtivo ? 1 : 0);
          this.nota(F.mel, grauMidi(F, e.grau, oit), t, e.dur * d16 * 2, 0.85, bus, 0.55);
        }
      }
    }
    // percussão base
    if (F.perc === 'leve') { if (s % 2 === 0) this.perc('chocalho', t, s % 4 === 0 ? 0.7 : 0.45, bus); if (s === 0 || s === 10) this.perc('bumbo', t, 0.35, bus); }
    if (F.perc === 'tensa') { if (s % 4 === 0) this.perc('bumbo', t, 0.45, bus); if (s % 2 === 1) this.perc('chimbal', t, 0.35, bus); }
    if (F.perc === 'chefe') {
      if (s === 0 || s === 6 || s === 10) this.perc('bumbo', t, 0.85, bus);
      if (s === 4 || s === 12) this.perc('caixa', t, 0.8, bus);
      if (s % 2 === 0 || fase2) this.perc('chimbal', t, s % 4 === 2 ? 0.6 : 0.35, bus);
      if (s === 0 && cb % 4 === 0) this.perc('prato', t, 0.7, bus);
      if (fase2 && (s === 14 || s === 15)) this.perc('taiko', t, 0.7, bus);
      if (s === 0 && cb % 2 === 0) this.perc('taiko', t, 0.9, bus);
    }
    // camada de combate (tambores + ostinato), volume controlado pela intensidade
    if (F.combate && this.combBus && this.combate > 0.02) {
      const cbus = this.combBus;
      if (s === 0 || s === 8 || s === 11) this.perc('taiko', t, s === 0 ? 0.9 : 0.6, cbus);
      if (s % 2 === 0) this.perc('chimbal', t, 0.3, cbus);
      if (s === 4 || s === 12) this.perc('caixa', t, 0.4, cbus);
      if (s % 2 === 0) this.nota('cordas', grauMidi(F, s % 8 === 6 ? grau + 4 : grau, 0), t, d16 * 2, 0.55, cbus, 0.15);
    }
  },

  /* ---------- Efeitos sonoros ---------- */
  tom(f, dur, tipo = 'sine', vol = 0.2, f2 = null, atraso = 0, rev = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + atraso;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.mestreSfx); if (rev) { const s = this.ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(this.envRevSfx); }
    o.start(t); o.stop(t + dur + 0.05);
  },
  ruidoS(dur, vol = 0.2, freq = 1000, tipo = 'lowpass', freq2 = null, atraso = 0, rev = 0, q = 1) {
    if (!this.ctx) return; const t = this.ctx.currentTime + atraso;
    const s = this.ctx.createBufferSource(); s.buffer = this.ruido;
    const f = this.ctx.createBiquadFilter(); f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
    if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.mestreSfx); if (rev) { const r = this.ctx.createGain(); r.gain.value = rev; g.connect(r); r.connect(this.envRevSfx); }
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  },
  acorde(notas, dur, tipo, vol, espaco = 0.07, rev = 0.5, atraso = 0) { notas.forEach((m, i) => this.tom(mtof(m), dur, tipo, vol, null, atraso + i * espaco, rev)); },
  tocar(n, x) {
    if (!this.ctx || this.volSfx <= 0) return;
    const agora = performance.now(); if (this.ultimo[n] && agora - this.ultimo[n] < 45) return; this.ultimo[n] = agora;
    const p = U.rand(0.94, 1.06); // variação de tom para não cansar
    switch (n) {
      case 'golpe': this.ruidoS(0.14, 0.26, 2600 * p, 'bandpass', 500, 0, 0, 1.2); this.tom(180 * p, 0.08, 'triangle', 0.05, 90); break;
      case 'combo3': this.ruidoS(0.25, 0.22, 3200, 'bandpass', 300, 0, 0.2, 1); this.tom(120, 0.25, 'sawtooth', 0.06, 50); break;
      case 'acerto': this.ruidoS(0.07, 0.32, 1200 * p, 'lowpass'); this.tom(150 * p, 0.09, 'square', 0.07, 55); break;
      case 'critico': this.ruidoS(0.14, 0.28, 1800, 'lowpass'); this.tom(380 * p, 0.18, 'sawtooth', 0.06, 90); this.tom(1600, 0.25, 'sine', 0.05, 2400, 0.02, 0.3); break;
      case 'flecha': this.ruidoS(0.12, 0.14, 4000 * p, 'highpass', 1500); this.tom(900 * p, 0.05, 'triangle', 0.03, 400); break;
      case 'orbe': this.tom(640 * p, 0.2, 'sine', 0.08, 280, 0, 0.3); this.tom(1280 * p, 0.12, 'triangle', 0.03, 600); break;
      case 'fogo': this.ruidoS(0.4, 0.22, 900, 'lowpass', 180, 0, 0.2); this.tom(90, 0.35, 'sawtooth', 0.05, 45); break;
      case 'explosao': this.ruidoS(0.7, 0.36, 800, 'lowpass', 60, 0, 0.35); this.tom(80 * p, 0.5, 'sine', 0.24, 28); this.ruidoS(0.15, 0.15, 3000, 'highpass', 800); break;
      case 'gelo': this.tom(1400 * p, 0.35, 'triangle', 0.06, 2600, 0, 0.4); this.ruidoS(0.35, 0.12, 6000, 'highpass', 0, 0, 0.3); [2093, 2637, 3136].forEach((f, i) => this.tom(f, 0.4, 'sine', 0.025, null, i * 0.04, 0.4)); break;
      case 'raio': this.ruidoS(0.3, 0.26, 5000, 'bandpass', 900, 0, 0.2, 0.7); this.tom(880, 0.18, 'square', 0.04, 110); this.ruidoS(0.08, 0.2, 200, 'lowpass', 0, 0.05); break;
      case 'trovao': this.ruidoS(2.4, 0.4, 400, 'lowpass', 60, 0, 0.6); this.ruidoS(0.3, 0.25, 2500, 'bandpass', 500, 0, 0.3); break;
      case 'esquiva': this.ruidoS(0.2, 0.13, 1500 * p, 'bandpass', 300, 0, 0, 0.8); break;
      case 'perfeita': this.tom(1760, 0.5, 'sine', 0.07, 880, 0, 0.6); this.tom(2637, 0.6, 'sine', 0.04, 1318, 0.03, 0.6); this.ruidoS(0.5, 0.12, 6000, 'highpass', 2000, 0, 0.5); break;
      case 'postura': this.tom(220, 0.5, 'sawtooth', 0.1, 70); this.ruidoS(0.5, 0.3, 1500, 'lowpass', 100, 0, 0.4); this.tom(1046, 0.6, 'triangle', 0.05, null, 0.02, 0.5); break;
      case 'aurora': this.acorde([62, 66, 69, 74, 78, 81], 1.4, 'triangle', 0.06, 0.05, 0.7); this.ruidoS(1.2, 0.18, 300, 'lowpass', 4000, 0, 0.6); this.tom(60, 0.8, 'sine', 0.2, 30); break;
      case 'dano': this.tom(190 * p, 0.15, 'square', 0.07, 80); this.ruidoS(0.1, 0.12, 700, 'lowpass'); break;
      case 'moeda': this.tom(1568 * p, 0.08, 'square', 0.03); this.tom(2093 * p, 0.14, 'square', 0.03, null, 0.06, 0.2); break;
      case 'item': this.tom(784, 0.14, 'triangle', 0.08, null, 0, 0.3); this.tom(1175, 0.2, 'triangle', 0.06, null, 0.08, 0.3); break;
      case 'drop1': this.tom(1046, 0.25, 'sine', 0.05, null, 0, 0.4); break;
      case 'drop2': this.acorde([84, 88], 0.5, 'sine', 0.05, 0.06, 0.5); break;
      case 'drop3': this.acorde([79, 83, 86, 91], 0.7, 'sine', 0.05, 0.06, 0.6); break;
      case 'lendario': this.acorde([72, 76, 79, 84, 88, 91], 1.2, 'triangle', 0.07, 0.07, 0.7); this.ruidoS(1, 0.1, 8000, 'highpass', 3000, 0.3, 0.6); this.tom(65, 0.8, 'sine', 0.15, 32); break;
      case 'sombrio': this.acorde([60, 63, 67, 70, 75, 79], 1.6, 'sawtooth', 0.04, 0.08, 0.8); this.tom(55, 1.2, 'sine', 0.2, 27); break;
      case 'nivel': this.acorde([67, 71, 74, 79], 0.5, 'triangle', 0.08, 0.09, 0.5); this.acorde([79, 83, 86, 91], 1.5, 'triangle', 0.07, 0.03, 0.7, 0.42); this.ruidoS(1.4, 0.12, 2000, 'highpass', 8000, 0.4, 0.6); this.tom(98, 1, 'sine', 0.12, null, 0.42); break;
      case 'missao': this.acorde([72, 76, 79], 0.5, 'sine', 0.1, 0.12, 0.5); this.tom(1046, 1, 'sine', 0.06, null, 0.36, 0.6); break;
      case 'pocao': this.tom(400, 0.3, 'sine', 0.09, 1000); for (let i = 0; i < 4; i++) this.tom(U.rand(900, 1600), 0.06, 'sine', 0.03, null, 0.08 + i * 0.05); break;
      case 'morteInimigo': this.ruidoS(0.3, 0.13, 600 * p, 'lowpass', 90); this.tom(300 * p, 0.25, 'sine', 0.03, 1200, 0.05, 0.4); break;
      case 'ossos': for (let i = 0; i < 4; i++) this.ruidoS(0.04, 0.12, U.rand(1500, 3500), 'bandpass', 0, i * 0.035, 0, 4); break;
      case 'chefe': this.tom(55, 2, 'sawtooth', 0.14, 36, 0, 0.5); this.ruidoS(1.6, 0.25, 350, 'lowpass', 60, 0, 0.6); this.perc && this.ctx && this.perc('taiko', this.ctx.currentTime, 1, this.mestreSfx); this.perc('prato', this.ctx.currentTime + 0.05, 0.8, this.mestreSfx); break;
      case 'vitoria': this.acorde([62, 66, 69], 0.4, 'sawtooth', 0.05, 0.12, 0.5); this.acorde([67, 71, 74, 79], 2.2, 'triangle', 0.07, 0.02, 0.8, 0.45); this.perc('prato', this.ctx.currentTime + 0.45, 0.9, this.mestreSfx); this.perc('taiko', this.ctx.currentTime + 0.45, 1, this.mestreSfx); break;
      case 'grito': this.tom(150, 0.6, 'sawtooth', 0.09, 240); this.ruidoS(0.5, 0.12, 700, 'bandpass', 0, 0, 0.3); break;
      case 'portal': this.tom(300, 1, 'sine', 0.09, 900, 0, 0.6); this.tom(450, 1, 'sine', 0.05, 1350, 0.05, 0.6); this.ruidoS(1, 0.12, 400, 'bandpass', 3000, 0, 0.5); break;
      case 'clique': this.tom(1100, 0.035, 'square', 0.02); break;
      case 'hover': this.tom(1800, 0.02, 'sine', 0.012); break;
      case 'abrir': this.ruidoS(0.18, 0.06, 900, 'bandpass', 2400, 0, 0, 1.5); this.tom(660, 0.08, 'sine', 0.025, null, 0.03); break;
      case 'fechar': this.ruidoS(0.15, 0.05, 2200, 'bandpass', 800, 0, 0, 1.5); break;
      case 'equipar': this.ruidoS(0.08, 0.2, 2500, 'bandpass', 0, 0, 0, 2); this.tom(520, 0.12, 'triangle', 0.05, null, 0.04); break;
      case 'erro': this.tom(220, 0.12, 'square', 0.04, 160); this.tom(180, 0.15, 'square', 0.04, 120, 0.09); break;
      case 'forja': this.ruidoS(0.06, 0.35, 3500, 'bandpass', 0, 0, 0.3, 3); this.tom(1800, 0.6, 'triangle', 0.05, 1750, 0, 0.5); this.tom(2700, 0.5, 'sine', 0.03, null, 0.02, 0.5); break;
      case 'falha': this.tom(300, 0.5, 'sawtooth', 0.06, 80); this.ruidoS(0.3, 0.1, 400, 'lowpass'); break;
      case 'morte': this.acorde([62, 58, 55, 50], 1.6, 'sawtooth', 0.04, 0.25, 0.8); this.tom(110, 2, 'sine', 0.12, 40); break;
      case 'aviso': this.tom(440, 0.1, 'square', 0.025); break;
      case 'passo': {
        const sup = x || 'grama';
        const cfg = { grama: [0.07, 0.05, 900, 'lowpass'], terra: [0.06, 0.06, 700, 'lowpass'], neve: [0.09, 0.07, 3500, 'bandpass'], pedra: [0.04, 0.07, 2200, 'bandpass'], lama: [0.11, 0.07, 400, 'lowpass'], marmore: [0.035, 0.06, 3000, 'bandpass'], cinza: [0.07, 0.05, 1200, 'lowpass'] }[sup] || [0.06, 0.05, 900, 'lowpass'];
        this.ruidoS(cfg[0], cfg[1] * p, cfg[2] * p, cfg[3], 0, 0, 0, sup === 'neve' ? 2 : 1);
        if (sup === 'pedra' || sup === 'marmore') this.tom(120 * p, 0.04, 'sine', 0.04, 70);
        break;
      }
    }
  },
};
