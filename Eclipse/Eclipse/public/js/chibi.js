/* =====================================================================
   CHIBI — bonecos desenhados 100% por código (estilo cartoon), animação fluida.
   desenharChibi(c, o)  o = { classe, raca, gen, anim, t, k, fase, dir, vis, arma }
   origem = pés no chão; personagem olhando para a direita (dir = -1 espelha)
   ===================================================================== */
const CHIBI_CONT = '#24182c';               // contorno
const CHIBI_RACA = {
  humano:    { pele: '#ffd9b8', sombra: '#f0b892', cabelo: { m: '#6b4226', f: '#e8c27a' }, olho: '#3d7be0' },
  elfo:      { pele: '#fbe5c9', sombra: '#ecc49c', cabelo: { m: '#7fb53a', f: '#94c94a' }, olho: '#3aa86a', orelha: true },
  eclipsado: { pele: '#e3d3ef', sombra: '#c6addc', cabelo: { m: '#d8d4ec', f: '#b493e0' }, olho: '#b05cff', chifre: true, brilho: true },
  aurorino:  { pele: '#ffe0bd', sombra: '#f3bf8f', cabelo: { m: '#ffcf4a', f: '#ffd86a' }, olho: '#ff9a2a', aureola: true },
};
const CHIBI_CLASSE = {
  cavaleiro: { roupa: '#d7dce6', roupa2: '#a9b2c4', detalhe: '#e8b730', capa: '#2f4fa8', capa2: '#223a80', arma: 'espada' },
  ronin:     { roupa: '#3a2a36', roupa2: '#251a24', detalhe: '#c3283a', capa: '#c3283a', capa2: '#8e1a2a', arma: 'adaga', lenco: true },
  arcanista: { roupa: '#6b3fa0', roupa2: '#4c2a78', detalhe: '#e8b730', capa: '#4c2a78', capa2: '#36205a', arma: 'cajado', manto: true },
  cacador:   { roupa: '#4f8a3c', roupa2: '#376629', detalhe: '#8a5a2b', capa: '#3f6f30', capa2: '#2c5222', arma: 'arco', capuz: true },
};
const CHIBI_ARMA_COR = { espada: '#dfe6f0', adaga: '#e9e2f0', machado: '#c9ced8', picareta: '#9aa3ad', cajado: '#7a4a2a', arco: '#8a5a2b' };

function _cv(c, path, fill, lw) {
  if (typeof fill === 'string' && fill[0] === '#') {                         // volume: luz em cima/esquerda, sombra embaixo/direita
    const g = c.createLinearGradient(-14, -26, 12, 24); g.addColorStop(0, _mistura(fill, '#ffffff', 0.22)); g.addColorStop(0.55, fill); g.addColorStop(1, _mistura(fill, '#10061a', 0.38));
    c.fillStyle = g; c.fill(path);
    c.lineWidth = (lw || 3.2) * 0.62; c.strokeStyle = _mistura(fill, '#140a1c', 0.72);
  } else { c.fillStyle = fill; c.fill(path); c.lineWidth = (lw || 3.2) * 0.62; c.strokeStyle = CHIBI_CONT; }
  c.lineJoin = 'round'; c.stroke(path);
}
function _membro(c, x, y, a, L, w, cor, cor2) {           // cápsula com contorno; devolve a ponta
  const x2 = x + Math.sin(a) * L, y2 = y + Math.cos(a) * L;
  c.lineCap = 'round'; c.strokeStyle = _mistura(cor, '#140a1c', 0.72); c.lineWidth = w + 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = _mistura(cor, '#10061a', 0.3); c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
  const ox = -Math.cos(a) * w * 0.18, oy = Math.sin(a) * w * 0.18;               // lado iluminado
  c.strokeStyle = cor; c.lineWidth = w * 0.62; c.beginPath(); c.moveTo(x + ox, y + oy); c.lineTo(x2 + ox, y2 + oy); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = w * 0.18; c.beginPath(); c.moveTo(x + ox * 2.2, y + oy * 2.2); c.lineTo(x2 + ox * 2.2, y2 + oy * 2.2); c.stroke();
  if (cor2) { c.strokeStyle = cor2; c.lineWidth = w * 0.35; c.beginPath(); c.moveTo(x - Math.cos(a) * w * 0.22, y + Math.sin(a) * w * 0.22); c.lineTo(x2 - Math.cos(a) * w * 0.22, y2 + Math.sin(a) * w * 0.22); c.stroke(); }
  return [x2, y2];
}
function _bola(c, x, y, r, cor) { const p = new Path2D(); p.arc(x, y, r, 0, 7); _cv(c, p, cor, 3); }
const _ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

/* ---------- pose: ângulos (0 = para baixo, π/2 = para a frente, π = para cima) ---------- */
function chibiPose(o) {
  const t = o.t || 0, a = o.anim || 'parado', arma = o.arma, P = {};
  const resp = Math.sin(t * 2.6);
  Object.assign(P, { bob: resp * 1.2, incl: 0, cab: resp * 0.02, coxaF: 0.05, canF: 0, coxaT: -0.05, canT: 0,
    braF: 0.35, antF: 0.55, braT: -0.15, antT: 0.35, arma: 0.75, arma2: 0.7, capa: 0.06 + resp * 0.03, boca: 'n', olho: 'n', squash: 1 + resp * 0.012 });
  if (arma === 'cajado') { P.braF = 0.55; P.antF = 0.9; P.arma = Math.PI - 0.12; }
  if (arma === 'arco') { P.braF = 0.4; P.antF = 0.3; P.arma = Math.PI - 0.05; }
  if (arma === 'adaga') { P.arma = 0.9; P.arma2 = 0.8; }
  if (((t * 0.6) % 3.4) < 0.11) P.olho = 'f';                               // piscar
  if (a === 'correr') {
    const f = o.fase != null ? o.fase : t * 11, s = Math.sin(f), cs = Math.cos(f);
    P.bob = -Math.abs(cs) * 5 + 2; P.incl = 0.12;
    P.coxaF = s * 0.85; P.canF = Math.max(0, -s) * 0.9 + 0.1; P.coxaT = -s * 0.85; P.canT = Math.max(0, s) * 0.9 + 0.1;
    P.braF += -s * 0.6; P.braT = s * 0.7 - 0.1; P.capa = 0.35 + Math.abs(cs) * 0.15; P.squash = 1 + Math.abs(cs) * 0.03;
  }
  if (a === 'montado') { P.coxaF = 1.35; P.canF = -1.25; P.coxaT = 1.25; P.canT = -1.2; P.bob = Math.sin(t * 7) * 1.5; P.capa = 0.2; }
  if (a === 'atacar' || a === 'minerar') {
    const k = 1 - (o.k == null ? 0 : o.k);                                    // 0 → 1 ao longo do golpe
    const prep = _ease(k / 0.35), bate = _ease((k - 0.35) / 0.22), volta = _ease((k - 0.7) / 0.3);
    P.boca = k > 0.3 && k < 0.85 ? 'g' : 'n'; P.olho = P.boca === 'g' ? 'b' : P.olho;
    const lerp = (x, y, q) => x + (y - x) * q;
    const tipo = a === 'minerar' ? 'picareta' : arma;
    if (tipo === 'arco') {
      const puxa = _ease(k / 0.5), solta = k > 0.55;
      P.braF = lerp(0.4, Math.PI / 2, _ease(k / 0.2)); P.antF = lerp(0.3, 0, _ease(k / 0.2)); P.arma = Math.PI;
      P.braT = lerp(-0.15, 1.75, _ease(k / 0.2)); P.antT = solta ? lerp(1.4, 0.7, _ease((k - 0.55) / 0.2)) : lerp(0.3, 1.55 + puxa * 0.25, puxa);
      P.puxa = solta ? 0 : puxa; P.flecha = solta ? (k - 0.55) / 0.45 : -1; P.incl = -0.04;
      if (volta > 0) { P.braF = lerp(P.braF, 0.4, volta); P.antF = lerp(P.antF, 0.3, volta); P.braT = lerp(P.braT, -0.15, volta); }
    } else if (tipo === 'cajado') {
      P.braF = lerp(lerp(0.55, 2.7, prep), 1.55, bate); P.antF = lerp(0.9, 0.1, prep); P.arma = lerp(Math.PI - 0.12, P.braF + P.antF + 0.1, Math.max(prep, bate));
      P.orbe = bate > 0 ? bate : 0; P.incl = lerp(-0.08 * prep, 0.1, bate);
      if (volta > 0) { P.braF = lerp(P.braF, 0.55, volta); P.antF = lerp(P.antF, 0.9, volta); P.arma = lerp(P.arma, Math.PI - 0.12, volta); }
    } else {                                                                   // espada, adaga, machado, picareta: de cima para baixo
      const cima = tipo === 'adaga' ? 2.9 : 3.3;
      P.braF = lerp(lerp(0.35, cima, prep), 0.95, bate); P.antF = lerp(0.55, 0.15, prep);
      P.arma = P.braF + P.antF + (tipo === 'adaga' ? 0.1 : 0.15);
      P.incl = lerp(-0.12 * prep, 0.18, bate); P.bob += -prep * 2 + bate * 2;
      P.rastro = bate > 0 && bate < 1 ? bate : 0;
      if (tipo === 'adaga') { P.braT = lerp(lerp(-0.15, cima - 0.3, _ease((k - 0.12) / 0.35)), 1.1, _ease((k - 0.45) / 0.22)); P.antT = 0.15; P.arma2 = P.braT + P.antT + 0.1; }
      if (volta > 0) { P.braF = lerp(P.braF, 0.35, volta); P.antF = lerp(P.antF, 0.55, volta); P.arma = lerp(P.arma, 0.75, volta); P.incl *= 1 - volta;
        if (tipo === 'adaga') { P.braT = lerp(P.braT, -0.15, volta); P.arma2 = lerp(P.arma2, 0.8, volta); } }
      P.coxaF = 0.25 * bate * (1 - volta); P.coxaT = -0.3 * bate * (1 - volta);
    }
  }
  return P;
}

/* ---------- armas (maiores, cor e brilho pelo refino/raridade) ---------- */
function chibiArma(c, tipo, ang, vis, P, t) {
  const ref = (vis && vis.ref) || 0, rar = (vis && vis.rar) || 0, cor = (vis && vis.cor) || null;
  const tinta = q => base => cor ? _mistura(base, cor, q) : base;
  const forca = Math.min(1, ref / 12);                                          // 0..1 conforme o refino
  const lamina = tinta(0.15 + forca * 0.45), metal = '#e8b730';
  c.save(); c.rotate(Math.PI - ang);
  const glow = (b) => { if (cor && (ref >= 4 || rar >= 3)) { c.shadowColor = cor; c.shadowBlur = b * (0.5 + forca) + Math.sin(t * 6) * 3; } };
  const runas = (x0, y0, y1) => { if (!cor || ref < 7) return; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = cor; c.shadowColor = cor; c.shadowBlur = 8; c.lineWidth = 1.6; c.globalAlpha = 0.6 + Math.sin(t * 5) * 0.3;
    for (let y = y0; y > y1; y -= 9) { c.beginPath(); c.moveTo(x0 - 1.5, y); c.lineTo(x0 + 1.5, y - 3); c.lineTo(x0 - 1.5, y - 6); c.stroke(); } c.restore(); };
  const faiscas = (y0, y1) => { if (!cor || ref < 10) return; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = cor;
    for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1, y = y0 + (y1 - y0) * q, x = Math.sin(t * 7 + i * 2.1) * 7; c.globalAlpha = 1 - q; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); } c.restore(); };
  if (tipo === 'espada' || tipo === 'adaga') {
    const k = tipo === 'adaga' ? 0.62 : 1.35, L = 52 * k;
    glow(14);
    const lam = new Path2D(); lam.moveTo(-5.2 * k, -7); lam.lineTo(-6 * k, -L * 0.82); lam.quadraticCurveTo(-4 * k, -L * 0.95, 0, -L - 6 * k); lam.quadraticCurveTo(4 * k, -L * 0.95, 6 * k, -L * 0.82); lam.lineTo(5.2 * k, -7); lam.closePath();
    _cv(c, lam, lamina('#dfe6f0'), 3); c.shadowBlur = 0;
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(-1, -9); c.lineTo(-1.6 * k, -L * 0.85); c.lineTo(0, -L - 4 * k); c.lineTo(0.8, -9); c.fill();
    c.strokeStyle = 'rgba(30,20,50,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1.5, -9); c.lineTo(1.5, -L * 0.85); c.stroke();
    runas(-2.5 * k, -14, -L * 0.8); faiscas(-8, -L);
    const g = new Path2D(); g.moveTo(-15 * k, -6); g.quadraticCurveTo(-11 * k, -12, -4, -9); g.lineTo(4, -9); g.quadraticCurveTo(11 * k, -12, 15 * k, -6); g.quadraticCurveTo(0, -1, -15 * k, -6); _cv(c, g, metal, 2.6);
    _bola(c, 0, -7, 3.6 * Math.min(1.2, k), cor || '#3aa0d8');
    const cabo = new Path2D(); cabo.roundRect(-2.8, -4, 5.6, 14 * Math.min(1, k), 2); _cv(c, cabo, '#4a2e1c', 2.4);
    c.strokeStyle = 'rgba(232,183,48,.8)'; c.lineWidth = 1; for (let y = -1; y < 9 * Math.min(1, k); y += 3) { c.beginPath(); c.moveTo(-2.6, y); c.lineTo(2.6, y + 1.5); c.stroke(); }
    _bola(c, 0, 12 * Math.min(1, k), 3.4, metal);
  } else if (tipo === 'machado' || tipo === 'picareta') {
    const cabo = new Path2D(); cabo.roundRect(-2.8, -48, 5.6, 60, 2); _cv(c, cabo, '#6a3e22', 2.4);
    glow(10); const ca = new Path2D();
    if (tipo === 'machado') { ca.moveTo(2, -50); ca.quadraticCurveTo(30, -52, 26, -24); ca.quadraticCurveTo(14, -30, 2, -28); ca.closePath(); }
    else { ca.moveTo(-26, -34); ca.quadraticCurveTo(0, -56, 26, -34); ca.quadraticCurveTo(0, -44, -26, -34); }
    _cv(c, ca, lamina(CHIBI_ARMA_COR[tipo]), 2.8); c.shadowBlur = 0;
  } else if (tipo === 'cajado') {
    const cabo = new Path2D(); cabo.roundRect(-3, -60, 6, 80, 2.5); _cv(c, cabo, '#5e3820', 2.4);
    c.strokeStyle = metal; c.lineWidth = 2; for (const y of [-20, 0, 14]) { c.beginPath(); c.moveTo(-3.5, y); c.lineTo(3.5, y); c.stroke(); }
    const ga = new Path2D(); ga.moveTo(-11, -56); ga.quadraticCurveTo(-22, -74, -6, -90); ga.quadraticCurveTo(-12, -76, -4, -66); ga.lineTo(4, -66); ga.quadraticCurveTo(12, -76, 6, -90); ga.quadraticCurveTo(22, -74, 11, -56); ga.quadraticCurveTo(0, -62, -11, -56); _cv(c, ga, metal, 2.6);
    const co = cor || '#b86cff', pul = 1 + Math.sin(t * 6) * 0.08 + (P.orbe || 0) * 0.5;
    c.shadowColor = co; c.shadowBlur = 16 + forca * 18 + (P.orbe || 0) * 22;
    const og = c.createRadialGradient(-2, -77, 1, 0, -74, 9 * pul); og.addColorStop(0, '#ffffff'); og.addColorStop(0.35, _mistura(co, '#ffffff', 0.3)); og.addColorStop(1, _mistura(co, '#10061a', 0.3));
    c.fillStyle = og; c.beginPath(); c.arc(0, -74, 8.5 * pul, 0, 7); c.fill(); c.shadowBlur = 0; c.lineWidth = 1.6; c.strokeStyle = _mistura(co, '#10061a', 0.6); c.stroke();
    if (cor && ref >= 7) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = co; c.globalAlpha = 0.5; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -74, 15, 5, t * 2, 0, 7); c.stroke(); c.restore(); }
    faiscas(-66, -95);
  } else if (tipo === 'arco') {
    const p = (P.puxa || 0) * 18, arc = new Path2D(); arc.moveTo(0, -42); arc.quadraticCurveTo(10, -36, 12, -18); arc.quadraticCurveTo(18, 0, 12, 18); arc.quadraticCurveTo(10, 36, 0, 42);
    glow(12); c.lineCap = 'round'; c.strokeStyle = CHIBI_CONT; c.lineWidth = 9; c.stroke(arc); c.strokeStyle = tinta(0.25 + forca * 0.4)('#8a5a2b'); c.lineWidth = 6; c.stroke(arc); c.shadowBlur = 0;
    c.strokeStyle = metal; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(8, -38, 10, -26); c.stroke(); c.beginPath(); c.moveTo(0, 42); c.quadraticCurveTo(8, 38, 10, 26); c.stroke();
    const pu = new Path2D(); pu.roundRect(10, -7, 8, 14, 3); _cv(c, pu, '#4a2e1c', 2.2); _bola(c, 14, 0, 2.6, cor || '#3aa0d8');
    _bola(c, 0, -42, 2.8, metal); _bola(c, 0, 42, 2.8, metal);
    c.strokeStyle = cor && ref >= 7 ? _mistura('#f4efe6', cor, 0.5) : '#f4efe6'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -42); c.lineTo(-p, 0); c.lineTo(0, 42); c.stroke();
    if (P.puxa > 0.05) { c.strokeStyle = CHIBI_CONT; c.lineWidth = 3; c.beginPath(); c.moveTo(-p, 0); c.lineTo(28, 0); c.stroke(); c.strokeStyle = '#c9b48a'; c.lineWidth = 1.6; c.stroke();
      c.save(); if (cor) { c.shadowColor = cor; c.shadowBlur = 10; } const pt = new Path2D(); pt.moveTo(27, -3); pt.lineTo(34, 0); pt.lineTo(27, 3); pt.closePath(); _cv(c, pt, cor || '#dfe6f0', 2); c.restore(); }
    faiscas(-40, 40);
  }
  c.restore();
}
function _mistura(a, b, q) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join(''); }

/* ---------- cabeça ---------- */
function chibiCabeca(c, R, C, gen, P, t, classe) {
  const cor = R.cabelo[gen] || R.cabelo.m, cor2 = _mistura(cor, '#000000', 0.25);
  // cabelo de trás
  const tras = new Path2D();
  if (gen === 'f') { tras.moveTo(-24, -8); tras.quadraticCurveTo(-34, 22 + Math.sin(t * 2) * 2, -14, 34); tras.quadraticCurveTo(-4, 20, 6, 8); tras.lineTo(-4, -20); tras.closePath(); }
  else { tras.moveTo(-26, 2); tras.quadraticCurveTo(-30, 14, -16, 16); tras.lineTo(-6, 0); tras.closePath(); }
  _cv(c, tras, cor2, 3);
  if (C.capuz) { const h = new Path2D(); h.moveTo(-30, -6); h.quadraticCurveTo(-34, 22, -14, 26); h.lineTo(4, 14); h.lineTo(-6, -24); h.closePath(); _cv(c, h, C.capa, 3); }
  if (C.manto) { const h = new Path2D(); h.moveTo(-28, -10); h.quadraticCurveTo(-36, 18, -18, 28); h.lineTo(6, 16); h.closePath(); _cv(c, h, C.capa2, 3); }
  // orelha de trás (elfo)
  // rosto
  const r = new Path2D(); r.ellipse(0, 0, 25, 24, 0, 0, 7); _cv(c, r, R.pele, 3.2);
  c.fillStyle = 'rgba(255,120,130,.18)'; c.beginPath(); c.ellipse(16, 10, 5, 3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-2, 11, 4, 2.6, 0, 0, 7); c.fill();
  // olhos (3/4 olhando para a direita)
  const olho = (x, y, s) => {
    if (P.olho === 'f') { c.strokeStyle = CHIBI_CONT; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + 1, 5 * s, 0.25, Math.PI - 0.25); c.stroke(); return; }
    c.fillStyle = CHIBI_CONT; c.beginPath(); c.ellipse(x, y, 5 * s, 7 * s, 0, 0, 7); c.fill();
    c.strokeStyle = CHIBI_CONT; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y + 1, 6 * s, Math.PI + 0.5, -0.4); c.stroke();
    { const gi = c.createLinearGradient(0, y - 4 * s, 0, y + 6 * s); gi.addColorStop(0, _mistura(R.olho, '#000000', 0.45)); gi.addColorStop(1, _mistura(R.olho, '#ffffff', 0.35)); c.fillStyle = gi; }
    if (R.brilho) { c.shadowColor = R.olho; c.shadowBlur = 8; } c.beginPath(); c.ellipse(x + 0.5 * s, y + 1.2 * s, 3.6 * s, 5 * s, 0, 0, 7); c.fill(); c.shadowBlur = 0;
    c.fillStyle = CHIBI_CONT; c.beginPath(); c.ellipse(x + 0.8 * s, y + 1.5 * s, 1.8 * s, 2.8 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 1.2 * s, y - 2.6 * s, 1.9 * s, 0, 7); c.fill(); c.beginPath(); c.arc(x + 1.8 * s, y + 2.6 * s, 0.9 * s, 0, 7); c.fill();
    if (gen === 'f') { c.strokeStyle = CHIBI_CONT; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + 4 * s, y - 5 * s); c.lineTo(x + 8 * s, y - 8 * s); c.stroke(); }
    if (P.olho === 'b') { c.strokeStyle = CHIBI_CONT; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 5 * s, y - 10 * s); c.lineTo(x + 5 * s, y - 7 * s); c.stroke(); }
  };
  olho(2, 2, 0.85); olho(16, 2, 1);
  // boca
  c.strokeStyle = CHIBI_CONT; c.lineWidth = 2.2; c.lineCap = 'round';
  if (P.boca === 'g') { const b = new Path2D(); b.ellipse(11, 14, 3.6, 4.4, 0, 0, 7); _cv(c, b, '#b23a4a', 2); }
  else { c.beginPath(); c.arc(11, 11, 2.6, 0.3, Math.PI - 0.3); c.stroke(); }
  // lenço / máscara do Lâmina
  if (C.lenco) { const m = new Path2D(); m.moveTo(-14, 10); m.quadraticCurveTo(8, 6, 26, 6); m.quadraticCurveTo(22, 22, 2, 23); m.quadraticCurveTo(-12, 22, -14, 10); _cv(c, m, C.capa, 3); }
  // cabelo da frente (franja)
  const fr = new Path2D();
  if (gen === 'f') { fr.moveTo(-26, 4); fr.quadraticCurveTo(-28, -26, 0, -27); fr.quadraticCurveTo(26, -27, 27, -4); fr.lineTo(22, -8); fr.lineTo(18, 2); fr.lineTo(12, -10); fr.lineTo(4, -2); fr.lineTo(-2, -12); fr.lineTo(-10, -4); fr.lineTo(-14, 10); fr.closePath(); }
  else { fr.moveTo(-26, 2); fr.lineTo(-30, -14); fr.lineTo(-20, -18); fr.lineTo(-22, -30); fr.lineTo(-8, -26); fr.lineTo(-2, -36); fr.lineTo(6, -27); fr.lineTo(18, -32); fr.lineTo(18, -22); fr.lineTo(30, -20); fr.lineTo(24, -10); fr.lineTo(27, -3); fr.lineTo(18, -6); fr.lineTo(14, 0); fr.lineTo(8, -8); fr.lineTo(2, -2); fr.lineTo(-4, -10); fr.lineTo(-12, -2); fr.lineTo(-14, 8); fr.closePath(); }
  _cv(c, fr, cor, 3.2);
  if (gen === 'f') { const ml = new Path2D(); ml.moveTo(-16, -4); ml.quadraticCurveTo(-22, 16, -14, 30 + Math.sin(t * 2.4) * 1.5); ml.quadraticCurveTo(-8, 18, -8, -2); ml.closePath(); _cv(c, ml, cor, 2.8); }
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(-2, -6, 18, -2.4, -1.6); c.stroke();
  c.strokeStyle = _mistura(cor, '#10061a', 0.45); c.lineWidth = 1.1;
  for (const [x1, y1, x2, y2] of [[-18, -22, -12, -15], [-6, -28, -3, -19], [6, -27, 9, -18], [15, -24, 18, -15]]) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + 3, (y1 + y2) / 2, x2, y2); c.stroke(); }
  if (gen === 'f') { _bola(c, -20, -16, 4.2, C.detalhe); const rb = new Path2D(); rb.moveTo(-22, -14); rb.lineTo(-30, -6); rb.lineTo(-24, -6); rb.closePath(); _cv(c, rb, C.detalhe, 2.2); }
  // capuz / chapéu por cima
  if (C.capuz) { const h = new Path2D(); h.moveTo(-28, 6); h.quadraticCurveTo(-32, -30, 2, -32); h.quadraticCurveTo(28, -30, 28, -6); h.quadraticCurveTo(16, -22, -4, -20); h.quadraticCurveTo(-20, -18, -20, 8); h.closePath(); _cv(c, h, C.capa, 3); }
  if (C.manto) { const h = new Path2D(); h.moveTo(-28, 8); h.quadraticCurveTo(-30, -30, 4, -33); h.quadraticCurveTo(26, -32, 30, -12); h.quadraticCurveTo(14, -22, -4, -21); h.quadraticCurveTo(-18, -18, -20, 8); h.closePath(); _cv(c, h, C.roupa, 3); _bola(c, 4, -26, 3.2, C.detalhe); }
  // orelha da frente (elfo)
  if (R.orelha) { const o = new Path2D(); o.moveTo(-15, -2); o.quadraticCurveTo(-30, -10, -40, -24); o.quadraticCurveTo(-30, 0, -14, 9); o.closePath(); _cv(c, o, R.pele, 2.6);
    c.strokeStyle = 'rgba(180,90,90,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-18, 2); c.quadraticCurveTo(-28, -6, -35, -18); c.stroke(); }
  // chifres (eclipsado)
  if (R.chifre) for (const [x, s] of [[-12, 0.8], [6, 1]]) { const h = new Path2D(); h.moveTo(x - 4 * s, -24); h.quadraticCurveTo(x - 8 * s, -38 * s - 4, x + 2 * s, -44 * s); h.quadraticCurveTo(x, -34, x + 4 * s, -24); h.closePath(); _cv(c, h, '#5a4470', 2.6); }
  // auréola (aurorino)
  if (R.aureola) { c.save(); c.shadowColor = '#ffd86a'; c.shadowBlur = 12; c.strokeStyle = '#ffe9a0'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, -36 + Math.sin(t * 2) * 1.5, 16, 4.5, -0.1, 0, 7); c.stroke(); c.restore(); }
}

/* ---------- aura de chamas azuis (refino +12) ---------- */
function _chama(c, x, y, h, w, curva, ang, alfa, cores) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const g = c.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, cores[0]); g.addColorStop(0.45, cores[1]); g.addColorStop(1, 'rgba(160,230,255,0)');
  c.globalAlpha = alfa; c.fillStyle = g; c.beginPath(); c.moveTo(-w, 0);
  c.bezierCurveTo(-w * 1.3, -h * 0.4, curva * 0.9 - w * 0.6, -h * 0.55, curva, -h);
  c.bezierCurveTo(curva * 0.2 + w * 0.2, -h * 0.7, w * 1.3, -h * 0.35, w, 0);
  c.quadraticCurveTo(0, w * 0.6, -w, 0); c.fill(); c.restore();
}
const CHIBI_AURA_IMG = (() => { if (typeof Image === 'undefined') return null; const i = new Image(); i.src = 'img/efeitos/aura12.jpg'; return i; })();
function chibiAura(c, t, camada) {
  const im = CHIBI_AURA_IMG; if (!im || !im.complete || !im.naturalWidth) return;
  const n = 30, fw = 240, fh = 216, q = Math.floor(t * 10) % n, sx = (q % 6) * fw, sy = Math.floor(q / 6) * fh;   // 10 quadros por segundo (igual ao GIF)
  const H = 165, W = H * fw / fh, x0 = -W / 2, y0 = 14 - H;
  c.save(); c.globalCompositeOperation = 'lighter';
  if (camada === 'fundo') c.drawImage(im, sx, sy, fw, fh, x0, y0, W, H);
  else { const corte = 0.78; c.globalAlpha = 0.55; c.drawImage(im, sx, sy + fh * corte, fw, fh * (1 - corte), x0, y0 + H * corte, W, H * (1 - corte)); } // pontas de baixo na frente das pernas
  c.restore();
}

/* ---------- boneco completo ---------- */
function desenharChibi(c, o) {
  let R = CHIBI_RACA[o.raca] || CHIBI_RACA.humano, C = CHIBI_CLASSE[o.classe] || CHIBI_CLASSE.cavaleiro; const gen = o.gen === 'f' ? 'f' : 'm';
  const K = o.cores || {};                                                       // cores escolhidas pelo jogador
  if (K.roupa || K.capa || K.detalhe) C = Object.assign({}, C, K.roupa ? { roupa: K.roupa, roupa2: _mistura(K.roupa, '#10061a', 0.3) } : {}, K.capa ? { capa: K.capa, capa2: _mistura(K.capa, '#10061a', 0.28) } : {}, K.detalhe ? { detalhe: K.detalhe } : {});
  if (K.cabelo || K.olho || K.pele) R = Object.assign({}, R, K.cabelo ? { cabelo: { m: K.cabelo, f: K.cabelo } } : {}, K.olho ? { olho: K.olho } : {}, K.pele ? { pele: K.pele, sombra: _mistura(K.pele, '#7a3a2a', 0.18) } : {});
  const arma = o.anim === 'minerar' ? 'picareta' : (o.arma || C.arma), t = o.t || 0;
  const P = chibiPose(Object.assign({}, o, { arma })), vis = o.vis || null;
  c.save(); c.scale((o.dir || 1) * (o.esc || 1), o.esc || 1);
  if (o.anim !== 'montado' && !o.semSombra) { { const g = c.createRadialGradient(0, 0, 2, 0, 0, 26); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 26, 7, 0, 0, 7); c.fill(); } }
  const aura = vis && (vis.ref || 0) >= 12;
  if (aura) chibiAura(c, t, 'fundo');
  c.translate(0, P.bob);
  const hipY = -40, hx = 0;
  const corpo = fn => { c.save(); c.translate(hx, hipY); c.rotate(P.incl); c.scale(1 / P.squash, P.squash); fn(); c.restore(); };
  const ombF = [7, -24], ombT = [-6, -24], pesc = [2, -30];
  // capa (atrás de tudo)
  corpo(() => { const p = new Path2D(), w = P.capa; p.moveTo(-8, -28); p.quadraticCurveTo(-22 - w * 30, -4, -18 - w * 46, 20 + w * 6); p.lineTo(-4 - w * 18, 26); p.quadraticCurveTo(-2, 0, 6, -28); p.closePath(); _cv(c, p, C.capa2, 3);
    if (C.capuz) { /* aljava */ c.save(); c.translate(-10, -18); c.rotate(-0.5); const q = new Path2D(); q.roundRect(-5, -14, 10, 28, 3); _cv(c, q, '#8a5a2b', 2.6); for (const dx of [-3, 0, 3]) { c.strokeStyle = CHIBI_CONT; c.lineWidth = 2; c.beginPath(); c.moveTo(dx, -14); c.lineTo(dx, -22); c.stroke(); _bola(c, dx, -23, 1.8, '#e9e2f0'); } c.restore(); } });
  // braço de trás
  const maoArma2 = arma === 'adaga' && o.anim !== 'minerar';
  corpo(() => { const [ex, ey] = _membro(c, ombT[0], ombT[1], P.braT, 13, 8, C.roupa2), [mx, my] = _membro(c, ex, ey, P.braT + P.antT, 12, 7, C.roupa2);
    if (maoArma2) { c.save(); c.translate(mx, my); chibiArma(c, 'adaga', P.arma2, vis, P, t); c.restore(); }
    _bola(c, mx, my, 5, R.sombra); P._maoT = [mx, my]; });
  // pernas
  const perna = (x, a1, a2, frente) => { const cor = frente ? C.roupa2 : _mistura(C.roupa2, '#000000', 0.25);
    const [jx, jy] = _membro(c, x, hipY, a1, 18, 10, cor), bota = frente ? '#5a3a24' : '#432a1a';
    const [px, py] = _membro(c, jx, jy, a1 + a2, 17, 9.5, bota);
    const p = new Path2D(); p.ellipse(px + 3, py + 1, 8, 4.6, 0, 0, 7); _cv(c, p, bota, 2.6); };
  perna(-4, P.coxaT, P.canT, false); perna(5, P.coxaF, P.canF, true);
  // tronco
  corpo(() => {
    const tr = new Path2D(); tr.moveTo(-11, -30); tr.quadraticCurveTo(0, -34, 13, -30); tr.lineTo(14, -4); tr.quadraticCurveTo(1, 2, -12, -4); tr.closePath(); _cv(c, tr, C.roupa, 3.2);
    c.fillStyle = C.roupa2; c.beginPath(); c.moveTo(-12, -4); c.quadraticCurveTo(1, 2, 14, -4); c.lineTo(14, -10); c.quadraticCurveTo(1, -4, -12, -10); c.fill();
    if (C.manto) { const s = new Path2D(); s.moveTo(-13, -6); s.lineTo(15, -6); s.lineTo(20, 22); s.quadraticCurveTo(2, 27, -16, 22); s.closePath(); _cv(c, s, C.roupa, 3.2);
      c.strokeStyle = C.detalhe; c.lineWidth = 2.4; c.beginPath(); c.moveTo(2, -6); c.lineTo(3, 24); c.stroke(); }
    else { const s = new Path2D(); s.moveTo(-13, -8); s.lineTo(15, -8); s.lineTo(18, 6); s.lineTo(9, 3); s.lineTo(2, 8); s.lineTo(-6, 3); s.lineTo(-16, 6); s.closePath(); _cv(c, s, C.roupa2, 3); }
    const cinto = new Path2D(); cinto.roundRect(-13, -12, 28, 5, 2); _cv(c, cinto, C.classe === 'x' ? '' : '#6b4226', 2.4); _bola(c, 3, -9.5, 2.6, C.detalhe);
    if (C.detalhe && !C.lenco) { c.strokeStyle = C.detalhe; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, -30); c.lineTo(2, -18); c.lineTo(10, -30); c.stroke(); }
    if (C.lenco) { const l = new Path2D(); l.moveTo(-8, -30); l.quadraticCurveTo(-20 - P.capa * 20, -26, -26 - P.capa * 30, -16 + Math.sin(t * 9) * 2); l.lineTo(-20 - P.capa * 20, -14); l.quadraticCurveTo(-12, -22, -4, -24); l.closePath(); _cv(c, l, C.capa, 2.8); }
    if (o.classe === 'cavaleiro') { _bola(c, 3, -20, 3.4, '#3aa0d8');
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-7, -27); c.quadraticCurveTo(-9, -18, -6, -12); c.stroke();
      c.strokeStyle = 'rgba(40,40,70,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, -20); c.quadraticCurveTo(2, -16, 13, -20); c.stroke(); }
    else { c.strokeStyle = 'rgba(10,5,20,.28)'; c.lineWidth = 1.4; for (const x of [-5, 7]) { c.beginPath(); c.moveTo(x, -26); c.quadraticCurveTo(x + 2, -20, x - 1, -14); c.stroke(); } }
    // cabeça
    const pe = new Path2D(); pe.roundRect(pesc[0] - 4, pesc[1] - 9, 9, 12, 3); _cv(c, pe, R.sombra, 2.4);
    c.save(); c.translate(pesc[0] + 1, pesc[1] - 25); c.rotate(P.cab + (P.incl ? -P.incl * 0.5 : 0)); c.scale(0.82, 0.82); chibiCabeca(c, R, C, gen, P, t, o.classe); c.restore();
    c.fillStyle = 'rgba(20,8,30,.25)'; c.beginPath(); c.ellipse(pesc[0] + 2, pesc[1] - 1, 9, 3, 0, 0, 7); c.fill();
    // braço da frente + arma
    if (P.rastro) { const cor = (vis && vis.cor) || '#ffffff', ang = a => Math.atan2(Math.cos(a), Math.sin(a)), r = arma === 'adaga' ? 34 : 52;
      const a1 = ang(P.arma), a0 = ang(Math.min(P.arma + 1.5, Math.PI - 0.2));
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = cor; c.shadowColor = cor; c.shadowBlur = 10; c.globalAlpha = 0.6 * (1 - P.rastro); c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.arc(ombF[0], ombF[1], r, a0, a1, a1 < a0); c.stroke(); c.restore(); }
    const [ex, ey] = _membro(c, ombF[0], ombF[1], P.braF, 13, 8.5, C.roupa), [mx, my] = _membro(c, ex, ey, P.braF + P.antF, 12, 7.5, C.roupa);
    if (o.classe === 'cavaleiro') { const s = new Path2D(); s.ellipse(ombF[0] + 1, ombF[1] + 1, 9, 7, 0.3, 0, 7); _cv(c, s, C.roupa2, 3); c.strokeStyle = C.detalhe; c.lineWidth = 2; c.beginPath(); c.ellipse(ombF[0] + 1, ombF[1] + 1, 6, 4, 0.3, 3.4, 6); c.stroke(); }
    c.save(); c.translate(mx, my); chibiArma(c, arma, P.arma, vis, P, t); c.restore();
    _bola(c, mx, my, 5.4, R.pele);
    if (P.orbe > 0) { const cor = (vis && vis.cor) || '#b86cff', a = Math.PI - P.arma, ox = mx + Math.sin(P.arma) * 74, oy = my + Math.cos(P.arma) * 74;
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(ox, oy, 0, ox, oy, 10 + P.orbe * 40); g.addColorStop(0, 'rgba(255,255,255,' + (1 - P.orbe) + ')'); g.addColorStop(0.4, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 1 - P.orbe * 0.6; c.fillStyle = g; c.beginPath(); c.arc(ox, oy, 10 + P.orbe * 40, 0, 7); c.fill(); c.restore(); }
  });
  if (aura) { c.save(); c.translate(0, -P.bob); chibiAura(c, t, 'frente'); c.restore(); }
  if (P.flecha >= 0) { const q = P.flecha, x = 30 + q * 160, y = hipY - 24; c.save(); c.globalAlpha = 1 - q; c.strokeStyle = (vis && vis.cor) || '#bfe4ff'; c.shadowColor = (vis && vis.cor) || '#8cc8ff'; c.shadowBlur = 12; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x, y); c.stroke(); c.restore(); }
  c.restore();
}

/* tipo de arma do item -> desenho */
const CHIBI_TIPO = { espada: 'espada', lanca: 'espada', machado: 'machado', katana: 'adaga', adagas: 'adaga', adaga: 'adaga', cajado: 'cajado', arco: 'arco', picareta: 'picareta' };
const CHIBI_ALTURA = 128;                                                       // altura do boneco em unidades do desenho
const CHIBI_PALETA = {
  roupa: ['#d7dce6', '#3a2a36', '#6b3fa0', '#4f8a3c', '#a8323e', '#2f4fa8', '#c98a2e', '#2a2a32', '#e8e0d0', '#3f8f8a'],
  capa: ['#2f4fa8', '#c3283a', '#4c2a78', '#3f6f30', '#1e1e28', '#e8b730', '#f2f2f2', '#8a4a2a', '#2a8a8a', '#d0508a'],
  cabelo: ['#6b4226', '#e8c27a', '#1e1a22', '#b8322a', '#d8d4ec', '#7fb53a', '#b493e0', '#ffcf4a', '#3a6ad0', '#ff8ab0'],
  olho: ['#3d7be0', '#3aa86a', '#b05cff', '#ff9a2a', '#7a4a2a', '#d03040', '#30b8c8', '#606870'],
};
