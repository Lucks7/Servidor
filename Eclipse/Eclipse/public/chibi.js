/* =====================================================================
   CHIBI EM CÓDIGO — esqueleto + partes desenhadas, animação total.
   Pés em (0,0), olhando para a direita (+x). Altura ~100 unidades.
   ===================================================================== */
const CH = {};
CH.rgb = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
CH.mix = (a, b, t) => { const A = CH.rgb(a), B = CH.rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
CH.esc = (h, t) => CH.mix(h, '#000000', t); CH.cla = (h, t) => CH.mix(h, '#ffffff', t);
CH.CONT = '#1a1020';

// pinta uma forma: base + sombra (lado de trás/baixo) + brilho + contorno
function chPinta(c, forma, cor, o = {}) {
  c.save(); forma(c);
  const lw = o.lw == null ? 1.6 : o.lw;
  if (lw) { c.lineWidth = lw * 2; c.strokeStyle = o.cont || CH.CONT; c.lineJoin = 'round'; c.stroke(); }
  c.fillStyle = cor; c.fill();
  if (!o.liso) { c.clip();
    const b = o.box || [-30, -30, 30, 30];
    const g = c.createLinearGradient(b[0], b[1], b[2], b[3]);
    g.addColorStop(0, 'rgba(255,255,255,' + (o.brilho ?? 0.28) + ')'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (o.sombra ?? 0.35) + ')');
    c.fillStyle = g; c.fillRect(b[0] - 50, b[1] - 50, b[2] - b[0] + 100, b[3] - b[1] + 100); }
  c.restore();
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const elp = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); };

/* ---------- visuais por classe / raça ---------- */
const CH_CLASSE = {
  cavaleiro: { arma: 'espada', armad: '#c9d1dc', trim: '#e8b84a', roupa: '#2e4f9c', capa: '#2846a8', capaIn: '#e8e0d0', bota: '#c9d1dc', ombreira: 'grande', saia: 'placas', gema: '#4aa8ff' },
  ronin: { arma: 'adagas', armad: '#3a2a3e', trim: '#c23a4a', roupa: '#2a1a2a', capa: '#8a1e2e', capaIn: '#2a1018', bota: '#2e2230', ombreira: 'pontuda', saia: 'tiras', gema: '#ff3a6a', cachecol: true },
  arcanista: { arma: 'cajado', armad: '#5a3a9a', trim: '#e8c060', roupa: '#3a2470', capa: '#6a3ab0', capaIn: '#2a1850', bota: '#4a2c80', ombreira: 'leve', saia: 'manto', gema: '#c070ff', chapeu: true },
  cacador: { arma: 'arco', armad: '#6a4a2a', trim: '#c8a050', roupa: '#2e5a3a', capa: '#2f6a40', capaIn: '#1a3a24', bota: '#5a3a22', ombreira: 'couro', saia: 'couro', gema: '#7ad0ff', capuz: true },
};
const CH_RACA = {
  humano: { pele: '#f6d2b4', orelha: 'redonda', olho: '#3a7ad8', cabeloM: '#7a4a2a', cabeloF: '#8a5230' },
  elfo: { pele: '#fbe2c8', orelha: 'longa', olho: '#3aa86a', cabeloM: '#e8e0c0', cabeloF: '#f0e6b0' },
  eclipsado: { pele: '#b8aac8', orelha: 'longa', olho: '#ff3ab0', cabeloM: '#8a2030', cabeloF: '#5a2a8a', chifre: true, brilhoOlho: true },
  aurorino: { pele: '#f8d8a8', orelha: 'redonda', olho: '#f0a020', cabeloM: '#f0c040', cabeloF: '#f6d060', marcas: true, brilhoOlho: true },
};

/* ---------- pose: calcula ângulos do esqueleto para cada animação ---------- */
function chPose(o) {
  const t = o.t || 0, P = { bob: 0, incl: 0, cab: 0, perF: [0, 0], perT: [0, 0], braF: [-0.2, -0.5], braT: [0.15, -0.3], arma: 0.5, capa: 0, cabelo: 0, golpe: null };
  const resp = Math.sin(t * 2.4);
  if (o.anim === 'correr') {
    const f = (o.fase != null ? o.fase : t * 10);
    const s = Math.sin(f);
    P.bob = -Math.abs(Math.cos(f)) * 3.2; P.incl = 0.12;
    P.perF = [s * 0.75, Math.max(0, -s) * 0.9 + 0.1]; P.perT = [-s * 0.75, Math.max(0, s) * 0.9 + 0.1];
    P.braF = [-s * 0.7, -0.6]; P.braT = [s * 0.7, -0.6]; P.capa = 0.5 + Math.sin(f * 2) * 0.12; P.cabelo = 0.35 + Math.sin(f * 2) * 0.1; P.arma = -1.2;
  } else {
    P.bob = resp * 0.7; P.cab = Math.sin(t * 1.1) * 0.03; P.braF[0] += resp * 0.04; P.braT[0] -= resp * 0.04; P.capa = 0.06 + Math.sin(t * 1.6) * 0.05; P.cabelo = Math.sin(t * 1.3) * 0.06;
  }
  const AR = CH_CLASSE[o.classe].arma;
  if (o.anim !== 'atacar') { // como segura a arma parado/correndo
    if (AR === 'espada') P.arma = 0.55; if (AR === 'adagas') { P.arma = 2.3; P.arma2 = 2.4; }
    if (AR === 'cajado') { P.braF = [-0.45, -0.7]; P.arma = 0.05; } if (AR === 'arco') { P.braF = [-0.35, -0.5]; P.arma = 0.25; }
    if (o.anim === 'correr' && AR !== 'cajado') P.arma += 0.3;
  }
  if (o.anim === 'atacar') {
    const k = o.k || 0, A = CH_CLASSE[o.classe].arma;
    // g: -1 = preparando (para trás/cima) ... +1 = golpe concluído
    const g = k < 0.3 ? -k / 0.3 : k < 0.5 ? -1 + (k - 0.3) / 0.2 * 2 : 1 - (k - 0.5) / 0.5 * 0.9;
    P.golpe = g; P.capa = 0.25 + Math.max(0, g) * 0.3;
    if (A === 'espada') { P.braF = [-2.7 + (g + 1) * 1.05, -0.2]; P.arma = -0.6 + (g + 1) * 1.5; P.incl = g * 0.12; P.perF = [-0.35, 0.3]; P.perT = [0.35, 0.1]; }
    if (A === 'adagas') { P.braF = [-2.6 + (g + 1) * 1.0, -0.4]; P.arma = -0.2 + (g + 1) * 1.35; const g2 = Math.max(-1, Math.min(1, g * 1.3 - 0.35)); P.braT = [-2.4 + (g2 + 1) * 1.0, -0.4]; P.arma2 = -0.2 + (g2 + 1) * 1.35 - P.braT[0] - P.braT[1]; P.incl = g * 0.15; P.perF = [-0.45, 0.4]; P.perT = [0.4, 0.15]; }
    if (A === 'cajado') { P.braF = g < 0 ? [-0.8 + g * 1.4, -0.3] : [-1.55, -0.1]; P.arma = g < 0 ? -0.1 + g * 0.35 : 1.0; P.incl = -0.06 + Math.max(0, g) * 0.08; }
    if (A === 'arco') { P.braF = [-1.57, 0]; P.arma = 0; P.braT = [-1.57 + 0.1, -1.6 - Math.max(0, -g) * 0.9 + (g > 0 ? 0 : 0)]; P.incl = -0.05; P.puxa = Math.max(0, Math.min(1, -g)); P.solta = g > 0 ? g : 0; }
  }
  return P;
}

/* ---------- partes ---------- */
function chPerna(c, x, y, ang, joelho, cor, bota, trim, frente) {
  c.save(); c.translate(x, y); c.rotate(ang);
  chPinta(c, c => rr(c, -4.6, -1, 9.2, 15, 4.5), cor, { box: [-5, 0, 5, 14] });
  c.translate(0, 13); c.rotate(joelho);
  chPinta(c, c => rr(c, -4.4, -1, 8.8, 14, 4), bota, { box: [-5, 0, 5, 14] });
  // joelheira + bico da bota
  chPinta(c, c => elp(c, 0.5, 0.5, 4.6, 3.4), trim, { lw: 1.2, box: [-4, -3, 4, 3] });
  chPinta(c, c => { c.beginPath(); c.moveTo(-4.6, 9); c.quadraticCurveTo(-4.8, 15.5, 1, 15.5); c.lineTo(8.5, 15.5); c.quadraticCurveTo(9.5, 11, 4, 9.5); c.closePath(); }, bota, { box: [-4, 9, 9, 16] });
  c.restore();
}
function chBraco(c, x, y, a1, a2, cor, luva, trim, mao) {
  c.save(); c.translate(x, y); c.rotate(a1);
  chPinta(c, c => rr(c, -3.6, -2, 7.2, 13, 3.6), cor, { box: [-4, 0, 4, 12] });
  c.translate(0, 10.5); c.rotate(a2);
  chPinta(c, c => rr(c, -3.8, -1, 7.6, 11, 3.6), luva, { box: [-4, 0, 4, 10] });
  chPinta(c, c => rr(c, -4.2, 3, 8.4, 3, 1.5), trim, { lw: 1, liso: true });
  c.translate(0, 11);
  chPinta(c, c => elp(c, 0, 0, 4.3, 4.1), luva, { box: [-4, -4, 4, 4] });
  if (mao) mao(c);
  c.restore();
}

function chCabeca(c, o, C, R, P) {
  const fem = o.gen === 'f', cab = o.cores?.cabelo || (fem ? R.cabeloF : R.cabeloM), pele = R.pele;
  const sway = P.cabelo;
  // cabelo de trás
  c.save(); c.rotate(sway * 0.5);
  if (fem) chPinta(c, c => { c.beginPath(); c.moveTo(-20, -6); c.bezierCurveTo(-30, 14, -26, 34, -18 - sway * 20, 44); c.bezierCurveTo(-8, 36, 2, 30, 8, 12); c.lineTo(12, -4); c.closePath(); }, CH.esc(cab, 0.15), { box: [-28, -6, 10, 44] });
  else chPinta(c, c => { c.beginPath(); c.moveTo(-18, -8); c.lineTo(-28, 0); c.lineTo(-19, 4); c.lineTo(-26, 12); c.lineTo(-14, 12); c.lineTo(-10, 18); c.lineTo(6, 8); c.closePath(); }, CH.esc(cab, 0.15), { box: [-26, -8, 6, 18] });
  if (fem) { // rabo de cavalo
    c.save(); c.translate(-14, -18); c.rotate(-0.4 + sway);
    chPinta(c, c => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-16, 2, -22, 18, -14, 34); c.bezierCurveTo(-10, 22, -4, 12, 6, 6); c.closePath(); }, cab, { box: [-20, 0, 6, 34] });
    c.restore(); }
  c.restore();
  // capa do capuz / chapéu atrás
  if (C.capuz) chPinta(c, c => { c.beginPath(); c.arc(0, -4, 25, Math.PI * 0.95, Math.PI * 2.08); c.lineTo(20, 10); c.lineTo(-20, 12); c.closePath(); }, C.capa, { box: [-24, -28, 24, 12] });
  // orelha (atrás do rosto)
  const orelha = (lado) => { c.save(); c.translate(-9, 2);
    if (R.orelha === 'longa') chPinta(c, c => { c.beginPath(); c.moveTo(2, -3); c.quadraticCurveTo(-16, -14, -22, -16); c.quadraticCurveTo(-12, -2, 2, 6); c.closePath(); }, pele, { box: [-20, -14, 2, 6], brilho: 0.15 });
    else chPinta(c, c => elp(c, 0, 0, 4, 5.5), pele, { box: [-4, -5, 4, 5] });
    c.restore(); };
  // rosto
  chPinta(c, c => { c.beginPath(); c.moveTo(-17, -4); c.bezierCurveTo(-18, 14, -6, 20, 4, 19); c.bezierCurveTo(14, 18, 20, 10, 19, -4); c.bezierCurveTo(17, -20, -15, -20, -17, -4); c.closePath(); }, pele, { box: [-10, -12, 20, 20], brilho: 0.12, sombra: 0.18 });
  orelha();
  if (R.marcas) { c.strokeStyle = '#ffd060'; c.lineWidth = 1.1; c.shadowColor = '#ffb020'; c.shadowBlur = 4; c.beginPath(); c.moveTo(14, 9); c.lineTo(17, 12); c.moveTo(-2, 10); c.lineTo(-4, 13); c.stroke(); c.shadowBlur = 0; }
  // olhos (3/4: olho de perto maior)
  const olho = (x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, 1);
    c.fillStyle = '#fff'; elp(c, 0, 1, 3.8, 5.2); c.fill();
    const g = c.createLinearGradient(0, -5, 0, 6); g.addColorStop(0, CH.esc(R.olho, 0.45)); g.addColorStop(0.55, R.olho); g.addColorStop(1, CH.cla(R.olho, 0.45));
    c.fillStyle = g; elp(c, 0.6, 1.4, 3.2, 4.6); c.fill();
    c.fillStyle = CH.esc(R.olho, 0.7); elp(c, 0.8, 1.6, 1.5, 2.3); c.fill();
    c.fillStyle = '#fff'; elp(c, -0.6, -1.2, 1.2, 1.5); c.fill(); elp(c, 1.6, 3.4, 0.6, 0.6); c.fill();
    if (R.brilhoOlho) { c.globalCompositeOperation = 'lighter'; c.fillStyle = CH.mix(R.olho, '#000', 0.4) + '88'; elp(c, 0.6, 1.4, 4.4, 5.6); c.fill(); c.globalCompositeOperation = 'source-over'; }
    c.strokeStyle = CH.CONT; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4.2, -3.2); c.quadraticCurveTo(0, -6.4, 4.4, -3.6); c.stroke();
    if (fem) { c.beginPath(); c.moveTo(4.2, -3.6); c.lineTo(6, -5); c.stroke(); }
    c.restore(); };
  const pis = (o.t * 0.7) % 4 < 0.08; // piscar
  if (pis) { c.strokeStyle = CH.CONT; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-1, 2); c.lineTo(6, 2); c.moveTo(11, 2); c.lineTo(17, 2); c.stroke(); }
  else { olho(2.5, 1, 0.82); olho(13.5, 1, 1); }
  // sobrancelhas, boca, bochecha
  c.strokeStyle = CH.esc(cab, 0.4); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-0.5, -6.5); c.lineTo(5, -7.5); c.moveTo(10, -7.8); c.lineTo(17, -7); c.stroke();
  c.strokeStyle = '#7a3a3a'; c.lineWidth = 1; c.beginPath(); c.moveTo(8, 12.5); c.quadraticCurveTo(10, 13.6, 12, 12.4); c.stroke();
  c.fillStyle = 'rgba(255,120,120,0.35)'; elp(c, 1, 8.5, 2.8, 1.4); c.fill(); elp(c, 16, 8.5, 2.4, 1.3); c.fill();
  // chifres
  if (R.chifre) { c.save(); c.translate(-2, -16); chPinta(c, c => { c.beginPath(); c.moveTo(-3, 2); c.quadraticCurveTo(-8, -10, -16, -12); c.quadraticCurveTo(-8, -4, 3, 1); c.closePath(); }, '#2a2030', { box: [-14, -12, 2, 2] }); c.restore(); }
  // franja/topo
  if (C.capuz) {
    chPinta(c, c => { c.beginPath(); c.moveTo(-18, 0); c.bezierCurveTo(-20, -30, 22, -32, 22, -2); c.lineTo(16, -6); c.bezierCurveTo(12, -12, 0, -12, -2, -8); c.lineTo(-8, 0); c.closePath(); }, C.capa, { box: [-18, -28, 22, 0] });
    chPinta(c, c => { c.beginPath(); c.moveTo(-2, -9); c.lineTo(4, -2); c.lineTo(8, -9); c.lineTo(13, -2); c.lineTo(16, -7); c.lineTo(10, -12); c.closePath(); }, cab, { box: [-2, -12, 16, -2] });
    chPinta(c, c => { c.beginPath(); c.moveTo(-17, -10); c.bezierCurveTo(-10, -26, 16, -28, 22, -8); c.lineTo(20, -6); c.bezierCurveTo(14, -22, -8, -22, -15, -8); c.closePath(); }, C.trim, { lw: 1, box: [-17, -26, 22, -6] });
  } else {
    chPinta(c, c => { c.beginPath(); c.moveTo(-19, 4); c.bezierCurveTo(-24, -22, 6, -32, 20, -14);
      if (fem) { c.bezierCurveTo(24, -6, 22, 4, 20, 10); c.lineTo(16, -2); c.lineTo(13, 4); c.lineTo(10, -4); c.lineTo(5, 3); c.lineTo(2, -5); c.lineTo(-4, 2); c.lineTo(-8, -4); c.lineTo(-14, 8); }
      else { c.lineTo(26, -10); c.lineTo(20, -6); c.lineTo(22, 0); c.lineTo(15, -3); c.lineTo(13, 4); c.lineTo(9, -4); c.lineTo(4, 2); c.lineTo(1, -5); c.lineTo(-5, 1); c.lineTo(-8, -5); c.lineTo(-14, 4); }
      c.closePath(); }, cab, { box: [-20, -28, 22, 6], brilho: 0.35 });
    // mechas brilhantes
    c.strokeStyle = CH.cla(cab, 0.45); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, -16); c.quadraticCurveTo(0, -22, 10, -19); c.stroke();
    if (fem) { chPinta(c, c => { c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-20, 12, -18, 24, -12, 30); c.bezierCurveTo(-12, 18, -10, 10, -10, 0); c.closePath(); }, cab, { box: [-18, 0, -10, 30] }); }
    if (C.chapeu) { // tiara arcana
      chPinta(c, c => { c.beginPath(); c.moveTo(-14, -14); c.quadraticCurveTo(2, -22, 18, -14); c.lineTo(16, -11); c.quadraticCurveTo(2, -18, -12, -11); c.closePath(); }, C.trim, { lw: 1, box: [-14, -20, 18, -11] });
      c.fillStyle = C.gema; c.shadowColor = C.gema; c.shadowBlur = 6; elp(c, 3, -19, 2.4, 3); c.fill(); c.shadowBlur = 0; }
    if (o.classe === 'cavaleiro') { c.fillStyle = '#fff'; chPinta(c, c => { c.beginPath(); c.moveTo(-16, -8); c.lineTo(-26, -2 + sway * 8); c.lineTo(-22, 4 + sway * 8); c.lineTo(-14, -2); c.closePath(); }, '#f4f0e8', { lw: 1, box: [-26, -8, -14, 4] }); }
  }
}

function chTronco(c, o, C, R) {
  const arm = o.cores?.armadura || C.armad, fem = o.gen === 'f';
  // saia / tassets
  c.save(); c.translate(0, -32);
  if (C.saia === 'manto') chPinta(c, c => { c.beginPath(); c.moveTo(-12, -2); c.lineTo(13, -2); c.lineTo(17, 22); c.quadraticCurveTo(2, 26, -15, 22); c.closePath(); }, C.roupa, { box: [-14, 0, 16, 24] });
  else chPinta(c, c => { c.beginPath(); c.moveTo(-12, -2); c.lineTo(12, -2); c.lineTo(15, 11); c.lineTo(-14, 11); c.closePath(); }, C.saia === 'placas' ? arm : C.roupa, { box: [-12, 0, 14, 11] });
  chPinta(c, c => { c.beginPath(); c.moveTo(-3, -1); c.lineTo(7, -1); c.lineTo(6, 16); c.lineTo(2, 19); c.lineTo(-2, 16); c.closePath(); }, C.capa, { lw: 1.2, box: [-3, 0, 7, 19] });
  c.restore();
  // peito
  chPinta(c, c => { c.beginPath(); c.moveTo(-11, -55); c.bezierCurveTo(-14, -46, -13, -38, -11, -32); c.lineTo(12, -32); c.bezierCurveTo(14, -40, 15, -48, 12, -55); c.closePath(); }, arm, { box: [-12, -56, 14, -32], brilho: 0.4 });
  if (fem) { c.strokeStyle = CH.esc(arm, 0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(-2, -48); c.quadraticCurveTo(4, -42, 10, -48); c.stroke(); }
  // detalhes dourados + cinto + gema
  c.strokeStyle = C.trim; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-10, -53); c.quadraticCurveTo(1, -48, 12, -53); c.stroke();
  chPinta(c, c => rr(c, -12, -36, 25, 5, 2), CH.esc(C.trim, 0.25), { lw: 1.2, box: [-12, -36, 13, -31] });
  chPinta(c, c => { c.beginPath(); c.moveTo(1, -37.5); c.lineTo(4.5, -33.5); c.lineTo(1, -29.5); c.lineTo(-2.5, -33.5); c.closePath(); }, C.gema, { lw: 1, box: [-2, -37, 4, -30], brilho: 0.6 });
  if (C.cachecol) chPinta(c, c => { c.beginPath(); c.moveTo(-10, -56); c.quadraticCurveTo(2, -50, 13, -56); c.lineTo(12, -51); c.quadraticCurveTo(1, -46, -10, -51); c.closePath(); }, C.capa, { box: [-10, -56, 13, -46] });
}
function chOmbreira(c, C, arm, perto) {
  const s = C.ombreira === 'grande' ? 1.25 : C.ombreira === 'leve' ? 0.85 : 1;
  c.save(); c.scale(s, s);
  if (C.ombreira === 'pontuda') chPinta(c, c => { c.beginPath(); c.moveTo(-8, 2); c.quadraticCurveTo(-6, -9, 6, -8); c.lineTo(12, -12); c.lineTo(9, -3); c.quadraticCurveTo(10, 4, 6, 6); c.closePath(); }, arm, { box: [-8, -10, 10, 6], brilho: 0.4 });
  else chPinta(c, c => { c.beginPath(); c.moveTo(-8, 3); c.bezierCurveTo(-9, -9, 9, -10, 9, 3); c.quadraticCurveTo(0, 6, -8, 3); c.closePath(); }, arm, { box: [-8, -8, 9, 5], brilho: 0.45 });
  c.strokeStyle = C.trim; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-7, 2); c.quadraticCurveTo(0, 5, 8, 2); c.stroke();
  c.restore();
}
function chCapa(c, o, C, P) {
  const cor = o.cores?.capa || C.capa, s = P.capa;
  chPinta(c, c => { c.beginPath(); c.moveTo(-8, -54); c.bezierCurveTo(-18 - s * 18, -40, -22 - s * 30, -20, -20 - s * 34, -6 + s * 6);
    c.lineTo(-14 - s * 28, -9 + s * 6); c.lineTo(-10 - s * 22, -4 + s * 5); c.lineTo(-4 - s * 14, -8 + s * 4); c.bezierCurveTo(-4, -24, 0, -40, 8, -54); c.closePath(); }, cor, { box: [-30, -54, 6, -4], sombra: 0.45 });
}

/* ---------- armas ---------- */
function chArma(c, tipo, o, P, vis) {
  const t = o.t || 0, cor = vis.cor, at = P.golpe != null;
  const halo = (r, a) => { if (!cor) return; c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = cor; c.shadowBlur = r; c.globalAlpha = a; };
  if (tipo === 'espada') { // cabo na mão, lâmina para +y local (vira para cima pela rotação)
    c.save(); c.rotate(Math.PI);
    chPinta(c, c => rr(c, -1.8, -6, 3.6, 10, 1.5), '#6a3a20', { lw: 1.1, box: [-2, -6, 2, 4] });
    chPinta(c, c => { c.beginPath(); c.moveTo(-9, 3); c.quadraticCurveTo(0, 7, 9, 3); c.lineTo(8, 6); c.lineTo(0, 8); c.lineTo(-8, 6); c.closePath(); }, '#e8b84a', { lw: 1.1, box: [-9, 3, 9, 8] });
    if (cor) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = cor + '55'; c.shadowColor = cor; c.shadowBlur = 14; c.beginPath(); c.moveTo(-4, 7); c.lineTo(0, 48); c.lineTo(4, 7); c.fill(); c.restore(); }
    chPinta(c, c => { c.beginPath(); c.moveTo(-3.4, 7); c.lineTo(-3.4, 40); c.lineTo(0, 47); c.lineTo(3.4, 40); c.lineTo(3.4, 7); c.closePath(); }, '#e6eef8', { lw: 1.2, box: [-4, 7, 4, 47], brilho: 0.6 });
    c.strokeStyle = 'rgba(120,140,170,.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 9); c.lineTo(0, 42); c.stroke();
    c.fillStyle = '#e8b84a'; elp(c, 0, -6.5, 2.4, 2.4); c.fill();
    c.restore();
  } else if (tipo === 'adaga') {
    c.save(); c.rotate(Math.PI);
    chPinta(c, c => rr(c, -1.6, -5, 3.2, 8, 1.4), '#3a1a3a', { lw: 1, box: [-2, -5, 2, 3] });
    chPinta(c, c => { c.beginPath(); c.moveTo(-6, 3); c.lineTo(6, 3); c.lineTo(5, 6); c.lineTo(-5, 6); c.closePath(); }, '#d0a040', { lw: 1, box: [-6, 3, 6, 6] });
    if (cor) { c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = cor; c.shadowBlur = 12; c.fillStyle = cor + '55'; c.beginPath(); c.moveTo(-3, 6); c.quadraticCurveTo(-6, 18, 3, 28); c.lineTo(3, 6); c.fill(); c.restore(); }
    chPinta(c, c => { c.beginPath(); c.moveTo(-3, 6); c.quadraticCurveTo(-5, 18, 4, 27); c.quadraticCurveTo(4, 14, 3, 6); c.closePath(); }, '#ddd4f0', { lw: 1.1, box: [-4, 6, 4, 27], brilho: 0.6 });
    c.strokeStyle = '#b04aff'; c.lineWidth = 1; c.beginPath(); c.moveTo(0.5, 8); c.quadraticCurveTo(-1, 16, 3, 23); c.stroke();
    c.restore();
  } else if (tipo === 'cajado') {
    c.save(); c.rotate(Math.PI);
    chPinta(c, c => rr(c, -1.8, -22, 3.6, 62, 1.6), '#5a3a22', { lw: 1.2, box: [-2, -22, 2, 40] });
    c.strokeStyle = '#e8c060'; c.lineWidth = 1.4; for (const y of [-2, 6]) { c.beginPath(); c.moveTo(-2.2, y); c.lineTo(2.2, y); c.stroke(); }
    // cabeça
    chPinta(c, c => { c.beginPath(); c.moveTo(-2, 36); c.bezierCurveTo(-10, 40, -10, 50, -3, 54); c.lineTo(-4, 50); c.bezierCurveTo(-7, 46, -5, 41, 0, 40); c.bezierCurveTo(5, 41, 7, 46, 4, 50); c.lineTo(3, 54); c.bezierCurveTo(10, 50, 10, 40, 2, 36); c.closePath(); }, '#e8c060', { lw: 1.1, box: [-9, 36, 9, 54] });
    const pul = 0.5 + 0.5 * Math.sin(t * 4), oc = cor || '#c070ff', r = 4.6 + pul * 0.6 + (at && P.golpe > 0 ? P.golpe * 3 : 0);
    const g = c.createRadialGradient(0, 46, 0, 0, 46, r * 3.2); g.addColorStop(0, '#fff'); g.addColorStop(0.25, oc); g.addColorStop(1, oc + '00');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; elp(c, 0, 46, r * 3.2, r * 3.2); c.fill();
    for (let i = 0; i < 4; i++) { const a = t * 2.4 + i * 1.57; c.fillStyle = CH.cla(oc, 0.4); elp(c, Math.cos(a) * 9, 46 + Math.sin(a) * 4, 1, 1); c.fill(); }
    c.restore();
    c.fillStyle = CH.cla(oc, 0.3); c.strokeStyle = CH.CONT; c.lineWidth = 1.2; elp(c, 0, 46, 4, 4.4); c.fill(); c.stroke();
    c.restore();
  } else if (tipo === 'arco') { // empunhadura na mão, arco vertical
    const puxa = P.puxa || 0;
    c.save();
    c.strokeStyle = CH.CONT; c.lineWidth = 5; c.lineCap = 'round';
    const curva = () => { c.beginPath(); c.moveTo(-3, -26); c.quadraticCurveTo(8, -14, 2, 0); c.quadraticCurveTo(8, 14, -3, 26); };
    curva(); c.stroke(); c.strokeStyle = '#8a5a30'; c.lineWidth = 2.8; curva(); c.stroke();
    c.strokeStyle = '#e8c060'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -26); c.lineTo(-1, -22); c.moveTo(-3, 26); c.lineTo(-1, 22); c.stroke();
    if (cor) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = cor; c.shadowColor = cor; c.shadowBlur = 10; c.lineWidth = 1.5; curva(); c.stroke(); c.restore(); }
    const sx = -3 - puxa * 14;
    c.strokeStyle = '#f0f0f0'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-3, -26); c.lineTo(sx, 0); c.lineTo(-3, 26); c.stroke();
    if (at && (P.solta || 0) < 0.1) { // flecha
      c.strokeStyle = '#d8c090'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + 32, 0); c.stroke();
      c.fillStyle = '#e8eef8'; c.beginPath(); c.moveTo(sx + 36, 0); c.lineTo(sx + 31, -2.4); c.lineTo(sx + 31, 2.4); c.fill();
      c.fillStyle = '#c03030'; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + 4, -2.5); c.lineTo(sx + 6, 0); c.lineTo(sx + 4, 2.5); c.fill(); }
    if (P.solta > 0) { const f = P.solta; c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createLinearGradient(f * 80, 0, f * 80 + 60, 0); gl.addColorStop(0, 'rgba(120,190,255,0)'); gl.addColorStop(1, `rgba(220,240,255,${1 - f})`); c.strokeStyle = gl; c.lineWidth = 3; c.beginPath(); c.moveTo(f * 80, 0); c.lineTo(f * 80 + 60, 0); c.stroke(); c.restore(); }
    c.restore();
  }
}
function chRastro(c, o, P, ombro) { // arco de corte (espada/adagas)
  const A = CH_CLASSE[o.classe].arma, g = P.golpe; if (g == null || g < -0.2 || g > 0.9 || (A !== 'espada' && A !== 'adagas')) return;
  const q = (g + 0.2) / 1.1, cor = A === 'espada' ? '255,230,160' : '200,120,255';
  c.save(); c.translate(ombro[0], ombro[1]); c.globalCompositeOperation = 'lighter';
  c.strokeStyle = `rgba(${cor},${0.85 * (1 - q)})`; c.shadowColor = `rgb(${cor})`; c.shadowBlur = 12; c.lineWidth = 7 * (1 - q) + 1.5;
  c.beginPath(); c.arc(0, 0, A === 'espada' ? 52 : 36, -2.4, -2.4 + q * 2.9); c.stroke(); c.restore();
}
function chMagia(c, o, P) { // explosão do cajado à frente
  if (CH_CLASSE[o.classe].arma !== 'cajado' || P.golpe == null || P.golpe <= 0) return;
  const g = P.golpe; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(62, -60);
  const gr = c.createRadialGradient(0, 0, 0, 0, 0, 10 + g * 30); gr.addColorStop(0, `rgba(255,230,255,${1 - g * 0.6})`); gr.addColorStop(0.4, `rgba(190,100,255,${0.8 - g * 0.5})`); gr.addColorStop(1, 'rgba(120,40,220,0)');
  c.fillStyle = gr; elp(c, 0, 0, 10 + g * 30, 10 + g * 30); c.fill();
  c.strokeStyle = `rgba(220,160,255,${1 - g})`; c.lineWidth = 2; elp(c, 0, 0, 8 + g * 40, 8 + g * 40); c.stroke();
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + g * 2; c.beginPath(); c.moveTo(Math.cos(a) * g * 12, Math.sin(a) * g * 12); c.lineTo(Math.cos(a) * (g * 40 + 6), Math.sin(a) * (g * 40 + 6)); c.stroke(); }
  c.restore();
}
function chAura(c, o) {
  const cor = { cavaleiro: '255,200,80', ronin: '190,90,255', arcanista: '200,130,255', cacador: '120,190,255' }[o.classe], t = o.t || 0;
  c.save(); c.globalCompositeOperation = 'lighter'; c.scale(1, 0.28);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, `rgba(${cor},${0.35 + Math.sin(t * 2.4) * 0.08})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; elp(c, 0, 0, 30, 30); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const f = (t * 0.45 + i * 0.618) % 1; c.fillStyle = `rgba(${cor},${Math.sin(f * Math.PI) * 0.9})`; elp(c, Math.sin(i * 2.4 + t * 1.3) * 18, -f * 70, 1.1, 1.1); c.fill(); }
  c.restore();
}

/* ---------- personagem completo ---------- */
function desenharChibi(c, o) {
  const C = CH_CLASSE[o.classe], R = CH_RACA[o.raca || 'humano'], P = chPose(o), arm = o.cores?.armadura || C.armad;
  const vis = o.vis || { cor: null };
  if (!o.semAura) chAura(c, o);
  c.save(); c.scale((o.dir || 1) * ({ esbelto: 0.94, atletico: 1, robusto: 1.08 }[o.fisico] || 1), o.altura || 1);
  // sombra no chão
  c.fillStyle = 'rgba(0,0,0,0.3)'; elp(c, 0, 0, 16, 4); c.fill();
  c.translate(0, P.bob); c.rotate(P.incl);
  const quadril = [0, -30], ombroF = [8, -51], ombroT = [-7, -51];
  // capa, braço e perna de trás
  chCapa(c, o, C, P);
  const tipo = C.arma === 'adagas' ? 'adaga' : C.arma;
  chBraco(c, ombroT[0], ombroT[1], P.braT[0], P.braT[1], CH.esc(C.roupa, 0.15), CH.esc(arm, 0.15), C.trim,
    C.arma === 'adagas' ? (c => { c.rotate(o.anim === 'atacar' ? P.arma2 : (P.arma2 || 0) - P.braT[0] - P.braT[1]); chArma(c, 'adaga', o, P, vis); }) : null);
  chPerna(c, quadril[0] - 4, quadril[1], P.perT[0], P.perT[1], CH.esc(C.roupa, 0.2), CH.esc(C.bota, 0.15), CH.esc(C.trim, 0.2));
  chPerna(c, quadril[0] + 4, quadril[1], P.perF[0], P.perF[1], C.roupa, C.bota, C.trim, true);
  chTronco(c, o, C, R);
  c.save(); c.translate(ombroT[0] + 1, ombroT[1] + 1); chOmbreira(c, C, CH.esc(arm, 0.1)); c.restore();
  // cabeça
  c.save(); c.translate(2, -74); c.rotate(P.cab + (P.golpe != null ? -P.incl * 0.5 : 0)); chCabeca(c, o, C, R, P); c.restore();
  // braço da frente + arma
  chRastro(c, o, P, ombroF);
  chBraco(c, ombroF[0], ombroF[1], P.braF[0], P.braF[1], C.roupa, arm, C.trim, c => { c.rotate(P.arma - P.braF[0] - P.braF[1]); chArma(c, tipo, o, P, vis); });
  c.save(); c.translate(ombroF[0], ombroF[1] + 1); chOmbreira(c, C, arm, true); c.restore();
  chMagia(c, o, P);
  c.restore();
}
