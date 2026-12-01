/* =====================================================================
   GÓTICO — heróis com proporção heroica (≈6,5 cabeças), pintura sombria,
   desenhados 100% por código. Usa a mesma pose/armas/aura do chibi.js.
   desenharGotico(c, o)  o = { classe, raca, gen, anim, t, k, fase, dir, vis, arma, cores, esc }
   ===================================================================== */
const GOT_RACA = {
  humano:    { pele: '#e2b08e', cabelo: { m: '#3a2618', f: '#5a3a22' }, olho: '#8ab4ff' },
  elfo:      { pele: '#efd2b6', cabelo: { m: '#c9c4a0', f: '#e6dcb8' }, olho: '#7fe0a0', orelha: true },
  eclipsado: { pele: '#a99bb8', cabelo: { m: '#e8e4f4', f: '#2a2238' }, olho: '#c070ff', chifre: true, brilho: true },
  aurorino:  { pele: '#f0c69a', cabelo: { m: '#e8b850', f: '#f2c860' }, olho: '#ffb040', brilho: true },
};
const GOT_CLASSE = {
  cavaleiro: { roupa: '#8f97a6', couro: '#3a2c26', tecido: '#5a1620', capa: '#4a1018', metal: true, ouro: '#b8902e', arma: 'espada' },
  ronin:     { roupa: '#2a2228', couro: '#1c1618', tecido: '#3a0e16', capa: '#24161c', capuz: true, mascara: true, ouro: '#8a6a3a', arma: 'adaga' },
  arcanista: { roupa: '#2c1c40', couro: '#241830', tecido: '#3c2458', capa: '#1c1228', capuz: true, manto: true, ouro: '#a88a4a', runa: '#9a6cff', arma: 'cajado' },
  cacador:   { roupa: '#3a3a24', couro: '#4a3424', tecido: '#2c3a22', capa: '#1e2a1a', capuz: true, ouro: '#8a7040', arma: 'arco' },
};
const GOT_ALTURA = 150;
const _gm = (a, b, q) => _mistura(a, b, q);

function _gShade(c, x0, y0, x1, y1, cor, luz = 0.28, sombra = 0.5) {
  const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, _gm(cor, '#ffe8c8', luz)); g.addColorStop(0.45, cor); g.addColorStop(1, _gm(cor, '#05020a', sombra)); return g;
}
function _gPint(c, p, fill, contorno) { c.fillStyle = fill; c.fill(p); c.lineWidth = 1.3; c.strokeStyle = contorno || 'rgba(8,4,12,.85)'; c.lineJoin = 'round'; c.stroke(p); }
// membro afinado (cônico) com volume
function _gMembro(c, x, y, a, L, w1, w2, cor, borda) {
  const dx = Math.sin(a), dy = Math.cos(a), nx = dy, ny = -dx, x2 = x + dx * L, y2 = y + dy * L;
  const p = new Path2D();
  p.moveTo(x + nx * w1, y + ny * w1); p.lineTo(x2 + nx * w2, y2 + ny * w2); p.arc(x2, y2, w2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  p.lineTo(x - nx * w1, y - ny * w1); p.arc(x, y, w1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false); p.closePath();
  _gPint(c, p, _gShade(c, x - nx * w1 * 1.2, y - ny * w1 * 1.2, x + nx * w1 * 1.2, y + ny * w1 * 1.2, cor));
  if (borda) { c.strokeStyle = borda; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x2 + nx * w2, y2 + ny * w2); c.lineTo(x2 - nx * w2, y2 - ny * w2); c.stroke(); }
  return [x2, y2];
}

function _gCabeca(c, R, C, gen, P, t) {
  const cab = R.cabelo[gen], cab2 = _gm(cab, '#05020a', 0.45);
  // cabelo longo de trás
  if (gen === 'f' && !C.capuz) { const p = new Path2D(); p.moveTo(-9, -8); p.quadraticCurveTo(-16, 14 + Math.sin(t * 2) * 1.5, -10, 30); p.quadraticCurveTo(-2, 22, 2, 4); p.closePath(); _gPint(c, p, _gShade(c, -14, -8, 2, 30, cab)); }
  if (C.capuz) { const p = new Path2D(); p.moveTo(-14, 6); p.quadraticCurveTo(-18, -20, 0, -19); p.quadraticCurveTo(15, -18, 14, 0); p.quadraticCurveTo(10, 14, 2, 16); p.lineTo(-12, 16); p.closePath(); _gPint(c, p, _gShade(c, -16, -18, 14, 16, C.capa, 0.2, 0.6)); }
  // rosto (3/4 para a direita)
  const f = new Path2D(); f.moveTo(-8, -9); f.quadraticCurveTo(-1, -15, 7, -11); f.quadraticCurveTo(11, -5, 10, 2); f.lineTo(11.5, 4); f.lineTo(9.5, 5); f.quadraticCurveTo(9, 10, 4, 13); f.quadraticCurveTo(-3, 13, -7, 7); f.quadraticCurveTo(-10, 0, -8, -9); f.closePath();
  _gPint(c, f, _gShade(c, 8, -10, -8, 12, R.pele, 0.18, 0.45));
  c.fillStyle = 'rgba(40,10,20,.18)'; c.beginPath(); c.ellipse(-4, 4, 4, 6, 0, 0, 7); c.fill();       // sombra do lado de trás
  // olhos
  const olho = (x, y, w) => {
    if (P.olho === 'f') { c.strokeStyle = 'rgba(20,8,12,.9)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 1, x + w, y); c.stroke(); return; }
    c.fillStyle = '#f2eee8'; c.beginPath(); c.ellipse(x, y, w, 1.6, 0, 0, 7); c.fill();
    c.fillStyle = R.olho; if (R.brilho) { c.shadowColor = R.olho; c.shadowBlur = 6; } c.beginPath(); c.arc(x + 0.4, y, 1.3, 0, 7); c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#0a0408'; c.beginPath(); c.arc(x + 0.5, y, 0.6, 0, 7); c.fill();
    c.strokeStyle = '#1a0c10'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w - 0.4, y - 0.6); c.quadraticCurveTo(x, y - 2.4, x + w + 0.4, y - 1); c.stroke();
    c.lineWidth = 1.3; c.strokeStyle = _gm(R.cabelo[gen], '#05020a', 0.3); c.beginPath(); c.moveTo(x - w, y - 3.4 - (P.olho === 'b' ? -1 : 0)); c.lineTo(x + w + 0.5, y - (P.olho === 'b' ? 2.2 : 3.6)); c.stroke();
  };
  olho(1.5, -2, 2); olho(7.6, -2, 1.6);
  c.strokeStyle = 'rgba(80,30,20,.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(9.5, -1); c.lineTo(10.6, 3.6); c.lineTo(9, 4.2); c.stroke();  // nariz
  if (!C.mascara) { c.strokeStyle = P.boca === 'g' ? '#3a0a10' : 'rgba(90,30,30,.8)'; c.lineWidth = P.boca === 'g' ? 2.4 : 1;
    c.beginPath(); if (P.boca === 'g') c.ellipse(6, 8, 1.8, 1.4, 0, 0, 7); else { c.moveTo(3.5, 8); c.lineTo(7.5, 7.6); } c.stroke(); }
  else { const m = new Path2D(); m.moveTo(-6, 4); m.quadraticCurveTo(4, 2, 12, 3); m.quadraticCurveTo(10, 12, 3, 14); m.quadraticCurveTo(-6, 12, -6, 4); _gPint(c, m, _gShade(c, -6, 2, 12, 14, C.tecido)); }
  // orelha
  if (R.orelha) { const o = new Path2D(); o.moveTo(-7, -2); o.quadraticCurveTo(-14, -7, -20, -15); o.quadraticCurveTo(-13, -2, -6, 4); o.closePath(); _gPint(c, o, _gShade(c, -20, -15, -6, 4, R.pele)); }
  else if (!C.capuz) { const o = new Path2D(); o.ellipse(-6, 0, 2.2, 3.4, 0.2, 0, 7); _gPint(c, o, R.pele); }
  // cabelo da frente / capuz
  if (!C.capuz) {
    const h = new Path2D();
    if (gen === 'f') { h.moveTo(-10, 6); h.quadraticCurveTo(-13, -16, 1, -16); h.quadraticCurveTo(12, -16, 12, -6); h.quadraticCurveTo(7, -11, 2, -8); h.quadraticCurveTo(-2, -4, -5, -9); h.quadraticCurveTo(-7, 0, -6, 6); h.closePath(); }
    else { h.moveTo(-9, 2); h.quadraticCurveTo(-12, -14, -2, -16); h.quadraticCurveTo(9, -17, 11, -8); h.lineTo(8, -9); h.lineTo(9, -5); h.quadraticCurveTo(3, -10, -2, -8); h.quadraticCurveTo(-5, -6, -6, 2); h.closePath(); }
    _gPint(c, h, _gShade(c, -10, -16, 10, 4, cab, 0.25, 0.55));
    c.strokeStyle = 'rgba(255,230,190,.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -12); c.quadraticCurveTo(0, -15, 6, -12); c.stroke();
  } else {
    const h = new Path2D(); h.moveTo(-13, 8); h.quadraticCurveTo(-16, -18, 1, -19); h.quadraticCurveTo(14, -19, 14, -4); h.quadraticCurveTo(9, -14, 0, -12); h.quadraticCurveTo(-7, -10, -8, 6); h.closePath();
    _gPint(c, h, _gShade(c, -14, -19, 14, 8, C.capa, 0.22, 0.6));
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(-6, -10); c.quadraticCurveTo(2, -13, 11, -6); c.quadraticCurveTo(4, -8, -5, -6); c.fill();   // sombra do capuz no rosto
  }
  if (R.chifre) for (const [x, k] of [[-5, 0.8], [3, 1]]) { const p = new Path2D(); p.moveTo(x - 2, -13); p.quadraticCurveTo(x - 6 * k, -22, x - 1, -28 * k); p.quadraticCurveTo(x - 1, -20, x + 2, -13); p.closePath(); _gPint(c, p, _gShade(c, x - 4, -28, x + 2, -13, '#3a3040')); }
}

function desenharGotico(c, o) {
  let R = GOT_RACA[o.raca] || GOT_RACA.humano, C = GOT_CLASSE[o.classe] || GOT_CLASSE.cavaleiro; const gen = o.gen === 'f' ? 'f' : 'm';
  const K = o.cores || {};
  if (K.roupa || K.capa) C = Object.assign({}, C, K.roupa ? { roupa: K.roupa, tecido: _gm(K.roupa, '#05020a', 0.35) } : {}, K.capa ? { capa: K.capa } : {});
  if (K.cabelo || K.olho) R = Object.assign({}, R, K.cabelo ? { cabelo: { m: K.cabelo, f: K.cabelo } } : {}, K.olho ? { olho: K.olho } : {});
  const arma = o.anim === 'minerar' ? 'picareta' : (o.arma || C.arma), t = o.t || 0, vis = o.vis || null;
  const P = chibiPose(Object.assign({}, o, { arma }));
  c.save(); c.scale((o.dir || 1) * (o.esc || 1), o.esc || 1);
  if (o.anim !== 'montado' && !o.semSombra) { const g = c.createRadialGradient(0, 0, 2, 0, 0, 30); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 30, 7, 0, 0, 7); c.fill(); }
  const aura = vis && (vis.ref || 0) >= 12; if (aura) { c.save(); c.scale(1.05, 1.2); chibiAura(c, t, 'fundo'); c.restore(); }
  c.translate(0, P.bob * 1.2);
  const hipY = -70, sq = P.squash;
  const corpo = fn => { c.save(); c.translate(0, hipY); c.rotate(P.incl * 0.8); c.scale(1 / sq, sq); fn(); c.restore(); };
  const ombF = [6, -44], ombT = [-5, -44], pesc = [2, -50];
  // capa longa (rasgada)
  corpo(() => { const w = P.capa, p = new Path2D(); p.moveTo(-6, -48); p.quadraticCurveTo(-18 - w * 26, -14, -20 - w * 50, 52 + w * 6);
    for (let i = 0; i < 5; i++) { const x = -20 - w * 50 + i * (6 + w * 8), y = 52 + w * 6 + (i % 2 ? -7 : 2) + Math.sin(t * 4 + i) * 1.5; p.lineTo(x, y); }
    p.lineTo(-2 - w * 10, 46); p.quadraticCurveTo(-2, 0, 6, -48); p.closePath(); _gPint(c, p, _gShade(c, -40, -40, 0, 50, C.capa, 0.15, 0.6)); });
  if (C.capuz && o.classe === 'cacador') corpo(() => { c.save(); c.translate(-9, -30); c.rotate(-0.45); const q = new Path2D(); q.roundRect(-4, -18, 8, 34, 2); _gPint(c, q, _gShade(c, -4, -18, 4, 16, C.couro));
    for (const dx of [-2, 0.5, 3]) { c.strokeStyle = '#2a1a10'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(dx, -18); c.lineTo(dx, -27); c.stroke(); c.fillStyle = '#d8d0c0'; c.beginPath(); c.moveTo(dx - 1.5, -27); c.lineTo(dx, -31); c.lineTo(dx + 1.5, -27); c.fill(); } c.restore(); });
  // braço de trás
  const segunda = arma === 'adaga' && o.anim !== 'minerar';
  corpo(() => { const cor = _gm(C.metal ? C.roupa : C.couro, '#05020a', 0.3);
    const [ex, ey] = _gMembro(c, ombT[0], ombT[1], P.braT, 17, 4.6, 3.8, cor), [mx, my] = _gMembro(c, ex, ey, P.braT + P.antT, 16, 3.8, 3.2, cor);
    if (segunda) { c.save(); c.translate(mx, my); c.scale(0.8, 0.8); chibiArma(c, 'adaga', P.arma2, vis, P, t); c.restore(); }
    const m = new Path2D(); m.arc(mx, my, 3.4, 0, 7); _gPint(c, m, _gm(R.pele, '#05020a', 0.3)); });
  // pernas
  const perna = (x, a1, a2, frente) => { const k = frente ? 0 : 0.3, calca = _gm(C.metal ? C.roupa : C.couro, '#05020a', k), bota = _gm(C.metal ? C.roupa : '#2a1c14', '#05020a', k + 0.1);
    const [jx, jy] = _gMembro(c, x, hipY, a1, 33, 6.2, 4.6, calca, C.metal ? C.ouro : null);
    const [px, py] = _gMembro(c, jx, jy, a1 + a2, 31, 4.8, 4, bota);
    const p = new Path2D(); p.moveTo(px - 4, py - 3); p.lineTo(px + 9, py - 1); p.quadraticCurveTo(px + 11, py + 3, px + 7, py + 3.5); p.lineTo(px - 4, py + 3.5); p.closePath(); _gPint(c, p, _gShade(c, px - 4, py - 3, px + 10, py + 4, bota));
    if (C.metal) { const jo = new Path2D(); jo.ellipse(jx + 1, jy, 5, 4, a1, 0, 7); _gPint(c, jo, _gShade(c, jx - 4, jy - 4, jx + 5, jy + 4, C.roupa, 0.45, 0.4)); } };
  perna(-4, P.coxaT, P.canT, false); perna(4, P.coxaF, P.canF, true);
  corpo(() => {
    // tronco
    const tr = new Path2D(); tr.moveTo(-10, -48); tr.quadraticCurveTo(2, -52, 13, -47); tr.quadraticCurveTo(15, -26, 10, -4); tr.lineTo(-9, -4); tr.quadraticCurveTo(-13, -26, -10, -48); tr.closePath();
    _gPint(c, tr, _gShade(c, 12, -50, -10, -4, C.metal ? C.roupa : C.couro, C.metal ? 0.5 : 0.22, 0.55));
    if (C.metal) { c.strokeStyle = C.ouro; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -46); c.quadraticCurveTo(2, -36, 12, -45); c.stroke(); c.beginPath(); c.moveTo(1, -40); c.lineTo(1, -10); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, -44); c.quadraticCurveTo(11, -30, 8, -14); c.stroke(); }
    else { c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; for (const x of [-4, 5]) { c.beginPath(); c.moveTo(x, -46); c.quadraticCurveTo(x + 2, -30, x - 1, -8); c.stroke(); }
      c.strokeStyle = C.ouro; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, -40); c.lineTo(12, -22); c.stroke(); }
    // saia / tabardo / manto
    const s = new Path2D();
    if (C.manto) { s.moveTo(-11, -8); s.lineTo(12, -8); s.quadraticCurveTo(18, 30, 16, 62); s.lineTo(-14, 62); s.quadraticCurveTo(-16, 30, -11, -8); }
    else { s.moveTo(-10, -8); s.lineTo(11, -8); s.lineTo(14, 22); s.lineTo(4, 26); s.lineTo(0, 18); s.lineTo(-4, 26); s.lineTo(-13, 22); s.closePath(); }
    _gPint(c, s, _gShade(c, -12, -8, 14, 60, C.tecido, 0.18, 0.6));
    if (C.manto) { c.strokeStyle = C.runa; c.shadowColor = C.runa; c.shadowBlur = 6; c.lineWidth = 1.2; c.globalAlpha = 0.7 + Math.sin(t * 3) * 0.2;
      for (let y = 6; y < 56; y += 10) { c.beginPath(); c.moveTo(1, y); c.lineTo(3, y + 4); c.lineTo(1, y + 8); c.stroke(); } c.globalAlpha = 1; c.shadowBlur = 0; }
    if (o.classe === 'cavaleiro') { c.fillStyle = C.ouro; c.beginPath(); c.moveTo(0, 2); c.lineTo(3, 8); c.lineTo(0, 14); c.lineTo(-3, 8); c.fill(); }
    const cin = new Path2D(); cin.roundRect(-11, -11, 24, 4, 1.5); _gPint(c, cin, _gShade(c, 0, -11, 0, -7, C.couro)); c.fillStyle = C.ouro; c.fillRect(0, -10.5, 3, 3);
    // pescoço e cabeça
    const pe = new Path2D(); pe.roundRect(pesc[0] - 3, pesc[1] - 7, 7, 9, 2); _gPint(c, pe, _gShade(c, 4, -57, -2, -48, R.pele, 0.1, 0.5));
    c.save(); c.translate(pesc[0] + 1, pesc[1] - 18); c.rotate(P.cab - P.incl * 0.4); _gCabeca(c, R, C, gen, P, t); c.restore();
    if (C.capuz) { const g = new Path2D(); g.moveTo(-12, -50); g.quadraticCurveTo(2, -44, 14, -50); g.quadraticCurveTo(4, -40, -12, -50); _gPint(c, g, _gShade(c, -12, -52, 14, -42, C.capa)); }
    // ombreira (cavaleiro)
    const bracoCor = C.metal ? C.roupa : C.couro;
    const [ex, ey] = _gMembro(c, ombF[0], ombF[1], P.braF, 17, 5, 4, bracoCor);
    const [mx, my] = _gMembro(c, ex, ey, P.braF + P.antF, 16, 4.2, 3.6, C.metal ? C.roupa : _gm(C.couro, '#000000', 0.1), C.ouro);
    if (C.metal) { const sh = new Path2D(); sh.ellipse(ombF[0] + 1, ombF[1] + 1, 8.5, 6.5, 0.35, 0, 7); _gPint(c, sh, _gShade(c, ombF[0] - 6, ombF[1] - 6, ombF[0] + 8, ombF[1] + 7, C.roupa, 0.55, 0.45));
      c.strokeStyle = C.ouro; c.lineWidth = 1.2; c.beginPath(); c.ellipse(ombF[0] + 1, ombF[1] + 1, 6, 4.2, 0.35, 3.3, 6.1); c.stroke(); }
    if (P.rastro) { const cor = (vis && vis.cor) || '#e8e0ff', ang = a => Math.atan2(Math.cos(a), Math.sin(a)), r = arma === 'adaga' ? 42 : 64, a1 = ang(P.arma), a0 = ang(Math.min(P.arma + 1.5, Math.PI - 0.2));
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = cor; c.shadowColor = cor; c.shadowBlur = 10; c.globalAlpha = 0.5 * (1 - P.rastro); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(ombF[0], ombF[1], r, a0, a1, a1 < a0); c.stroke(); c.restore(); }
    c.save(); c.translate(mx, my); c.scale(0.82, 0.82); chibiArma(c, arma, P.arma, vis, P, t); c.restore();
    const mao = new Path2D(); mao.arc(mx, my, 3.8, 0, 7); _gPint(c, mao, _gShade(c, mx - 3, my - 3, mx + 3, my + 3, C.metal ? '#6a6e78' : '#3a2a20'));
    if (P.orbe > 0) { const cor = (vis && vis.cor) || '#b86cff', ox = mx + Math.sin(P.arma) * 98, oy = my + Math.cos(P.arma) * 98;
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(ox, oy, 0, ox, oy, 12 + P.orbe * 46); g.addColorStop(0, `rgba(255,255,255,${1 - P.orbe})`); g.addColorStop(0.4, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 1 - P.orbe * 0.6; c.fillStyle = g; c.beginPath(); c.arc(ox, oy, 12 + P.orbe * 46, 0, 7); c.fill(); c.restore(); }
  });
  if (aura) { c.save(); c.translate(0, -P.bob * 1.2); c.scale(1.05, 1.2); chibiAura(c, t, 'frente'); c.restore(); }
  if (P.flecha >= 0) { const q = P.flecha, x = 40 + q * 200, y = hipY - 44; c.save(); c.globalAlpha = 1 - q; c.strokeStyle = (vis && vis.cor) || '#bfe4ff'; c.shadowColor = (vis && vis.cor) || '#8cc8ff'; c.shadowBlur = 12; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 36, y); c.lineTo(x, y); c.stroke(); c.restore(); }
  c.restore();
}
