'use strict';
/* =====================================================================
   RENDERIZAÇÃO v2 — personagens com esqueleto animado, contorno,
   sombreado, terreno orgânico, vento, bloom, luz e color grading.
   ===================================================================== */

/* ---------- Contorno (desenha num canvas auxiliar e aplica borda) ---------- */
const AUX = {};
function auxCanvas(id, w, h) {
  let s = AUX[id];
  if (!s || s.width < w || s.height < h) { s = novoCanvas(Math.max(w, s ? s.width : 0), Math.max(h, s ? s.height : 0)); AUX[id] = s; }
  return s;
}
const OFFS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
const OFFS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function resolucao() { return Math.min(G.qual >= 2 ? 2.2 : 1.4, Math.max(1, G.zoom * G.dpr)); }
function limparEstado(x) { while (x.__nSave > 0) { x.restore(); x.__nSave--; } x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.shadowBlur = 0; x.shadowColor = 'rgba(0,0,0,0)'; }
function limparAux(x, cv) { if (x.reset) x.reset(); else limparEstado(x); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); }
function desenharContornado(c, x, y, tam, fn, o = {}) {
  if (G.qual === 0) { c.save(); c.translate(x, y); fn(c); c.restore(); return; }
  const res = o.res || resolucao();
  const W = Math.ceil(tam * res), H = Math.ceil(tam * 1.2 * res);
  const ox = tam / 2, oy = tam * 1.2 * 0.84;
  const A = auxCanvas('a', W, H), B = auxCanvas('b', W, H);
  const a = A.getContext('2d'), b = B.getContext('2d');
  // zera TODO o estado do canvas auxiliar (pilha de save, alpha, modo de mistura, filtro, recorte).
  // Antes, um erro/estado vazado num desenho deixava todos os personagens seguintes invisíveis.
  limparAux(a, A);
  a.setTransform(res, 0, 0, res, ox * res, oy * res);
  try { fn(a); } catch (err) { limparAux(a, A); throw err; }
  limparEstado(a);
  a.setTransform(1, 0, 0, 1, 0, 0);
  if (o.tint) { a.globalCompositeOperation = 'source-atop'; a.fillStyle = o.tint; a.fillRect(0, 0, W, H); }
  if (o.flash > 0) { a.globalCompositeOperation = 'source-atop'; a.fillStyle = `rgba(255,255,255,${Math.min(0.9, o.flash * 9)})`; a.fillRect(0, 0, W, H); }
  a.globalCompositeOperation = 'source-over';
  limparAux(b, B);
  const L = (o.contorno || 1.5) * res;
  for (const [dx, dy] of (G.qual >= 2 ? OFFS8 : OFFS4)) b.drawImage(A, 0, 0, W, H, dx * L, dy * L, W, H);
  b.globalCompositeOperation = 'source-in'; b.fillStyle = o.corContorno || '#0a0710'; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'source-over';
  if (o.brilhoContorno) { c.save(); c.shadowColor = o.corContorno; c.shadowBlur = 12; }
  c.drawImage(B, 0, 0, W, H, x - ox, y - oy, W / res, H / res);
  if (o.brilhoContorno) c.restore();
  c.drawImage(A, 0, 0, W, H, x - ox, y - oy, W / res, H / res);
}
/* contorno "assado" uma vez em sprites estáticos */
function contornarCanvas(cv, cor = 'rgba(10,7,16,0.85)', L = 2) {
  const out = novoCanvas(cv.width, cv.height), o = out.getContext('2d');
  for (const [dx, dy] of OFFS8) o.drawImage(cv, dx * L, dy * L);
  o.globalCompositeOperation = 'source-in'; o.fillStyle = cor; o.fillRect(0, 0, out.width, out.height);
  o.globalCompositeOperation = 'source-over'; o.drawImage(cv, 0, 0);
  return out;
}

/* ---------- Primitivas de desenho ---------- */
function membro(c, x1, y1, x2, y2, w, cor, borda) {
  c.lineCap = 'round';
  c.strokeStyle = borda || U.shade(cor, -0.45); c.lineWidth = w + 2.2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function gradV(c, y0, y1, c0, c1) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function gradH(c, x0, x1, c0, c1) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function vento(x, t) { return Math.sin(t * 1.3 + x * 0.011) * 0.6 + Math.sin(t * 2.9 + x * 0.037) * 0.3; }

/* ---------- Dimensões do corpo ---------- */
function dimsCorpo(o) {
  const fis = { esbelto: 0.86, atletico: 1, robusto: 1.22 }[o.fisico || 'atletico'] || 1;
  const f = o.gen === 'f';
  return { fis, f, ombros: (f ? 7.6 : 9.6) * fis, cintura: (f ? 4.9 : 6.4) * fis, quadril: (f ? 7.4 : 6.8) * fis, membro: (f ? 3.2 : 3.8) * (0.8 + fis * 0.2), altura: o.altura || 1 };
}

/* ---------- Armas ---------- */
/* Brilho do refino: +6 a +9 azul, +10/+11 arcano, +12 chamas de ouro */
function auraRefino(c, tipo, ref, tier) {
  const t = (typeof G !== 'undefined' && G.tempo) || performance.now() / 1000;
  const L = { espada: 46 + tier * 2, katana: 52, machado: 40, adagas: 30, cajado: 38, arco: 28, picareta: 30 }[tipo] || 40;
  const cor = ref >= 12 ? [255, 190, 60] : ref >= 10 ? [190, 100, 255] : [90, 170, 255];
  const forca = ref >= 12 ? 1.35 : ref >= 10 ? 1.15 : 0.8 + (ref - 6) * 0.08;
  c.save(); c.globalCompositeOperation = 'lighter';
  if (tipo === 'arco') { const g = c.createRadialGradient(4, 0, 2, 4, 0, 30 * forca); g.addColorStop(0, `rgba(${cor},0.55)`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.beginPath(); c.arc(4, 0, 30 * forca, 0, 6.283); c.fill(); }
  else {
    const g = c.createLinearGradient(8, 0, L, 0); g.addColorStop(0, `rgba(${cor},0.25)`); g.addColorStop(1, `rgba(${cor},0.85)`);
    c.fillStyle = g; c.beginPath(); c.ellipse((8 + L) / 2 + 2, 0, (L - 8) / 2 + 9, (8 + Math.sin(t * 6) * 1.8) * forca, 0, 0, 6.283); c.fill();
    c.fillStyle = `rgba(${cor},0.35)`; c.beginPath(); c.ellipse((8 + L) / 2 + 2, 0, (L - 8) / 2 + 16, (14 + Math.sin(t * 4) * 2) * forca, 0, 0, 6.283); c.fill();
  }
  // faíscas / chamas ao longo da lâmina
  const n = ref >= 12 ? 16 : ref >= 10 ? 11 : 6 + (ref - 6);
  for (let i = 0; i < n; i++) {
    const k = ((t * (ref >= 12 ? 1.6 : 1.1) + i / n) % 1), x = tipo === 'arco' ? 4 + Math.cos(i * 2.4 + t) * 14 : 10 + (L - 10) * ((i * 0.37 + t * 0.15) % 1);
    const y = tipo === 'arco' ? Math.sin(i * 2.4 + t) * 14 - k * 10 : -k * (ref >= 12 ? 16 : 10) + Math.sin(t * 5 + i) * 2;
    c.fillStyle = `rgba(${cor},${(1 - k) * (ref >= 12 ? 0.9 : 0.75)})`;
    if (ref >= 12) { c.beginPath(); c.ellipse(x, y, 2.4 * (1 - k) + 1, 4.6 * (1 - k) + 1.4, 0, 0, 6.283); c.fill(); } else { c.beginPath(); c.arc(x, y, 1.9 * (1 - k) + 0.7, 0, 6.283); c.fill(); }
  }
  c.restore();
}
function desenharArma(c, tipo, cor, brilho, rar, tier = 1, glowCor = null, ref = 0) {
  if (ref >= 6) auraRefino(c, tipo, ref, tier);
  let glow = glowCor || (rar >= 3 ? RARIDADES[rar].cor : null);
  // novo visual a partir do +6: lâmina tingida e brilho da cor do refino
  if (ref >= 6) { glow = ref >= 12 ? '#ffc23c' : ref >= 10 ? '#b46bff' : '#5aaaff'; cor = ref >= 12 ? '#ffe7a0' : ref >= 10 ? '#dcc2ff' : '#c4e2ff'; rar = Math.max(rar, ref >= 12 ? 6 : ref >= 10 ? 5 : 4); }
  const met = cor || '#cfd6e0', escuro = U.shade(met, -0.45), claro = U.shade(met, 0.5);
  c.lineJoin = 'round';
  if (glow) { c.shadowColor = glow; c.shadowBlur = 6 + rar * 2; }
  switch (tipo) {
    case 'espada': {
      const L = 38 + tier * 2;
      c.fillStyle = '#3a2418'; rrect(c, -4, -2.2, 12, 4.4, 2); c.fill();
      c.fillStyle = '#c9a14a'; circ(c, -5, 0, 2.6);
      c.fillStyle = gradV(c, -8, 8, '#f3d98a', '#8a6a2a'); rrect(c, 7, -8, 3.5, 16, 1.5); c.fill();
      c.fillStyle = gradV(c, -3, 3, claro, escuro); poli(c, [10, -3, L, -2.4, L + 7, 0, L, 2.4, 10, 3]);
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(12, -0.6); c.lineTo(L + 3, -0.4); c.stroke();
      if (tier >= 3) { c.fillStyle = glow || '#7fd0ff'; circ(c, 8.7, 0, 1.6); }
      break;
    }
    case 'picareta': {
      c.fillStyle = gradV(c, -2, 2, '#8a5a32', '#4a2a18'); rrect(c, -10, -2, 40, 4, 2); c.fill();
      c.strokeStyle = '#2a1a10'; c.lineWidth = 1; c.strokeRect(-10, -2, 40, 4);
      c.fillStyle = gradV(c, -16, 16, '#e6ecf4', '#6a7484'); c.strokeStyle = '#1a1620'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(30, -3); c.quadraticCurveTo(36, -14, 24, -22); c.lineTo(33, -6); c.lineTo(33, 6); c.lineTo(24, 22); c.quadraticCurveTo(36, 14, 30, 3); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#c9a14a'; c.fillRect(28, -4, 6, 8);
      break;
    }
    case 'machado': {
      c.fillStyle = gradV(c, -2, 2, '#7a5232', '#3a2418'); rrect(c, -6, -2.2, 50, 4.4, 2); c.fill();
      c.fillStyle = '#2a2220'; c.fillRect(30, -3, 4, 6); c.fillRect(-6, -2.6, 4, 5.2);
      c.fillStyle = gradH(c, 32, 52, escuro, claro);
      c.beginPath(); c.moveTo(33, -3); c.quadraticCurveTo(38, -20 - tier, 50, -21 - tier); c.quadraticCurveTo(44, 0, 50, 21 + tier); c.quadraticCurveTo(38, 20 + tier, 33, 3); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(49, -19 - tier); c.quadraticCurveTo(43.5, 0, 49, 19 + tier); c.stroke();
      if (tier >= 3) { c.fillStyle = '#2a2220'; poli(c, [33, -3, 28, -10, 31, -2]); }
      break;
    }
    case 'katana': {
      c.fillStyle = '#1c1c26'; rrect(c, -6, -2, 15, 4, 1.5); c.fill();
      c.strokeStyle = '#c9a14a'; c.lineWidth = 0.8; for (let i = -4; i < 8; i += 3) { c.beginPath(); c.moveTo(i, -2); c.lineTo(i + 2, 2); c.stroke(); }
      c.fillStyle = '#c9a14a'; elipse(c, 10, 0, 2.2, 5.5);
      c.fillStyle = gradV(c, -5, 2, claro, met);
      c.beginPath(); c.moveTo(12, -2); c.quadraticCurveTo(32, -6, 56, -6); c.lineTo(58, -4.5); c.quadraticCurveTo(32, -1.5, 12, 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(14, -1); c.quadraticCurveTo(32, -4, 55, -5); c.stroke();
      break;
    }
    case 'adagas':
      c.fillStyle = '#2a1e28'; rrect(c, -3, -2, 9, 4, 1.5); c.fill();
      c.fillStyle = '#8a7aa0'; rrect(c, 5, -5, 2.2, 10, 1); c.fill();
      c.fillStyle = gradV(c, -2.5, 2.5, claro, escuro); poli(c, [7, -2.5, 22, -1.5, 29, 0, 22, 1.5, 7, 2.5]);
      break;
    case 'cajado': { // mais curto (cabia mal no quadro do personagem e a orbe saía cortada)
      c.fillStyle = gradV(c, -2, 2, '#7a5232', '#3a2418'); rrect(c, -10, -2, 44, 4, 2); c.fill();
      c.strokeStyle = '#c9a14a'; c.lineWidth = 1.2; for (const x of [4, 15, 26]) { c.beginPath(); c.moveTo(x, -2.2); c.lineTo(x, 2.2); c.stroke(); }
      c.strokeStyle = '#5a3a22'; c.lineWidth = 2.6; c.beginPath(); c.arc(37, 0, 7, -2.4, 2.4); c.stroke();
      const r = 6 + brilho * 2.5;
      const g = c.createRadialGradient(38, 0, 0, 38, 0, r * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, cor); g.addColorStop(1, U.rgba(cor, 0));
      c.fillStyle = g; circ(c, 38, 0, r * 1.6);
      c.fillStyle = U.shade(cor, 0.3); circ(c, 38, 0, 3.2);
      break;
    }
    case 'arco': {
      const pux = brilho * 12;
      c.strokeStyle = '#2a1a10'; c.lineWidth = 5; c.beginPath(); c.arc(-8, 0, 26, -1.15, 1.15); c.stroke();
      c.strokeStyle = gradV(c, -26, 26, '#9a6a3a', '#5a3a22'); c.lineWidth = 3.2; c.beginPath(); c.arc(-8, 0, 26, -1.15, 1.15); c.stroke();
      c.strokeStyle = cor; c.lineWidth = 2; c.beginPath(); c.arc(-8, 0, 26, -1.15, -0.85); c.stroke(); c.beginPath(); c.arc(-8, 0, 26, 0.85, 1.15); c.stroke();
      c.strokeStyle = '#efe6d6'; c.lineWidth = 0.9;
      const tx = -8 + Math.cos(1.15) * 26, ty = Math.sin(1.15) * 26;
      c.beginPath(); c.moveTo(tx, -ty); c.lineTo(-8 - pux, 0); c.lineTo(tx, ty); c.stroke();
      if (brilho > 0.1) { c.strokeStyle = '#8a6a40'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8 - pux, 0); c.lineTo(22, 0); c.stroke(); c.fillStyle = '#ddd'; poli(c, [22, -2.5, 27, 0, 22, 2.5]); }
      break;
    }
  }
  c.shadowBlur = 0;
}

/* ---------- Cabelo (camada de trás e da frente) ---------- */
function cabeloTras(c, o, hx, hy, bal) {
  const cor = o.corCabelo, g = gradV(c, hy - 12, hy + 26, U.shade(cor, 0.15), U.shade(cor, -0.3));
  c.fillStyle = g;
  switch (o.cabelo) {
    case 'longo':
      c.beginPath(); c.moveTo(hx - 9, hy - 6); c.quadraticCurveTo(hx - 14 + bal, hy + 10, hx - 12 + bal * 1.6, hy + 24);
      c.lineTo(hx - 2 + bal * 1.4, hy + 22); c.quadraticCurveTo(hx - 3, hy + 8, hx + 2, hy - 2); c.closePath(); c.fill(); break;
    case 'longoOndulado':
      c.beginPath(); c.moveTo(hx - 9, hy - 7);
      for (let i = 0; i <= 5; i++) { const yy = hy - 4 + i * 5.6; c.quadraticCurveTo(hx - 16 + bal * (i / 4) + (i % 2 ? -3 : 3), yy + 2.8, hx - 13 + bal * (i / 4), yy + 5.6); }
      c.lineTo(hx - 1 + bal * 1.4, hy + 26); c.quadraticCurveTo(hx - 4, hy + 8, hx + 3, hy - 2); c.closePath(); c.fill(); break;
    case 'rabo':
      c.beginPath(); c.moveTo(hx - 8, hy - 8); c.quadraticCurveTo(hx - 22 + bal, hy - 4, hx - 17 + bal * 1.8, hy + 16);
      c.quadraticCurveTo(hx - 14 + bal, hy + 4, hx - 6, hy - 2); c.closePath(); c.fill();
      c.fillStyle = '#c9a14a'; circ(c, hx - 9, hy - 6, 1.8); break;
    case 'rabos':
      for (const [dy, k] of [[-9, 1], [-3, 0.8]]) { c.fillStyle = g; c.beginPath(); c.moveTo(hx - 8, hy + dy); c.quadraticCurveTo(hx - 20 + bal * k, hy + dy + 4, hx - 15 + bal * 1.6 * k, hy + dy + 20); c.quadraticCurveTo(hx - 13 + bal, hy + dy + 8, hx - 5, hy + dy + 3); c.closePath(); c.fill(); }
      break;
    case 'chanel':
      c.beginPath(); c.moveTo(hx - 10, hy - 6); c.quadraticCurveTo(hx - 13 + bal * 0.5, hy + 4, hx - 9 + bal * 0.5, hy + 9); c.lineTo(hx + 3, hy + 8); c.lineTo(hx + 2, hy - 2); c.closePath(); c.fill(); break;
    case 'trancas':
      for (let i = 0; i < 6; i++) { const t = i / 5, bx = hx - 10 + bal * t * 1.5 - t * 3, by = hy - 2 + i * 5; c.fillStyle = i % 2 ? U.shade(cor, -0.15) : cor; elipse(c, bx, by, 3.4 - t * 0.8, 3.2); }
      c.fillStyle = '#c9a14a'; circ(c, hx - 13 + bal * 1.5, hy + 28, 1.8); break;
    case 'coque': c.beginPath(); c.arc(hx - 8, hy - 10, 5.5, 0, Math.PI * 2); c.fill(); break;
  }
}
function cabeloFrente(c, o, hx, hy, bal) {
  const cor = o.corCabelo, claro = U.shade(cor, 0.35);
  const g = gradV(c, hy - 14, hy + 4, U.shade(cor, 0.2), U.shade(cor, -0.2));
  c.fillStyle = g;
  const tampa = (ext = 1) => { c.beginPath(); c.arc(hx - 0.5, hy - 0.5, 11.2 * ext, Math.PI * 0.92, Math.PI * 2.08); c.quadraticCurveTo(hx + 8, hy - 6, hx + 2, hy - 5); c.lineTo(hx - 9, hy + 1); c.closePath(); c.fill(); };
  switch (o.cabelo) {
    case 'raspado': c.globalAlpha *= 0.5; tampa(0.98); c.globalAlpha /= 0.5; return;
    case 'moicano': c.globalAlpha *= 0.4; tampa(0.98); c.globalAlpha /= 0.4; c.fillStyle = g; for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.15); poli(c, [hx + Math.cos(a) * 8, hy + Math.sin(a) * 8, hx + Math.cos(a + 0.12) * 19 + bal * 0.2, hy + Math.sin(a + 0.12) * 19, hx + Math.cos(a + 0.28) * 8, hy + Math.sin(a + 0.28) * 8]); } break;
    case 'undercut': c.globalAlpha *= 0.45; tampa(0.98); c.globalAlpha /= 0.45; c.fillStyle = g;
      c.beginPath(); c.moveTo(hx - 9, hy - 6); c.quadraticCurveTo(hx - 4, hy - 17, hx + 8, hy - 13); c.quadraticCurveTo(hx + 15, hy - 9, hx + 11, hy - 3); c.quadraticCurveTo(hx + 4, hy - 8, hx - 3, hy - 4); c.closePath(); c.fill(); break;
    case 'espetado': for (let i = 0; i < 7; i++) { const a = Math.PI * (0.95 + i * 0.17); poli(c, [hx + Math.cos(a) * 7, hy + Math.sin(a) * 7, hx + Math.cos(a + 0.1) * 16 + bal * 0.15, hy + Math.sin(a + 0.1) * 16, hx + Math.cos(a + 0.26) * 7, hy + Math.sin(a + 0.26) * 7]); } tampa(); break;
    case 'chanel': tampa(1.04); c.fillRect(hx + 1, hy - 8, 8, 4); break;
    default: tampa(1.02);
      c.beginPath(); c.moveTo(hx + 1, hy - 10); c.quadraticCurveTo(hx + 12, hy - 9, hx + 10.5, hy - 1.5); c.quadraticCurveTo(hx + 7, hy - 6, hx + 2, hy - 5); c.closePath(); c.fill();
  }
  c.strokeStyle = U.rgba(claro, 0.6); c.lineWidth = 1.2; c.beginPath(); c.arc(hx - 1, hy - 1, 8.5, Math.PI * 1.25, Math.PI * 1.6); c.stroke();
}

/* ---------- Elmos por tier ---------- */
function desenharElmo(c, tier, cor, trim, hx, hy) {
  const met = gradV(c, hy - 14, hy + 6, U.shade(cor, 0.35), U.shade(cor, -0.3));
  c.fillStyle = met;
  switch (tier) {
    case 0: c.fillStyle = gradV(c, hy - 14, hy + 8, '#5a4a3a', '#2a2018'); c.beginPath(); c.arc(hx - 1, hy - 1, 13, Math.PI * 0.75, Math.PI * 2.1); c.lineTo(hx + 6, hy + 8); c.lineTo(hx - 12, hy + 8); c.closePath(); c.fill(); break;
    case 1: c.beginPath(); c.arc(hx, hy - 2, 11.5, Math.PI, 0); c.fill(); c.fillStyle = U.shade(cor, -0.1); elipse(c, hx, hy - 2, 16, 3.2); break;
    case 2: c.beginPath(); c.arc(hx, hy - 1, 11.8, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(hx + 11, hy + 6); c.lineTo(hx - 11, hy + 6); c.closePath(); c.fill();
      c.fillStyle = U.shade(cor, -0.2); c.fillRect(hx + 7, hy - 4, 3, 10); break;
    case 3: c.beginPath(); c.arc(hx, hy - 1, 12, Math.PI, 0); c.lineTo(hx + 12, hy + 9); c.lineTo(hx - 12, hy + 9); c.closePath(); c.fill();
      c.fillStyle = '#0a0810'; c.fillRect(hx + 1, hy - 2, 11, 2.5); c.fillStyle = trim; c.beginPath(); c.moveTo(hx - 2, hy - 12); c.quadraticCurveTo(hx - 14, hy - 24, hx - 20, hy - 10); c.quadraticCurveTo(hx - 10, hy - 14, hx - 4, hy - 9); c.fill(); break;
    case 4: c.beginPath(); c.arc(hx, hy - 1, 12, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(hx + 11, hy + 7); c.lineTo(hx - 11, hy + 7); c.closePath(); c.fill();
      c.fillStyle = '#1a1018'; poli(c, [hx - 6, hy - 9, hx - 16, hy - 26, hx - 2, hy - 12]); poli(c, [hx + 3, hy - 10, hx + 8, hy - 28, hx + 9, hy - 8]);
      c.fillStyle = '#0a0810'; c.fillRect(hx + 2, hy - 2, 10, 2.4); break;
    default: c.beginPath(); c.arc(hx, hy - 1, 12, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(hx + 11, hy + 7); c.lineTo(hx - 11, hy + 7); c.closePath(); c.fill();
      c.fillStyle = '#fff6e0'; for (let i = 0; i < 4; i++) { c.save(); c.translate(hx - 8, hy - 6); c.rotate(-0.9 - i * 0.22); elipse(c, -9, 0, 10 - i, 2.6); c.restore(); }
      c.fillStyle = '#0a0810'; c.fillRect(hx + 2, hy - 2, 10, 2.4);
  }
  c.fillStyle = trim; c.fillRect(hx - 11, hy - 4.5, 23, 1.8);
}

/* ---------- Rosto ---------- */
function desenharRosto(c, o, hx, hy, D) {
  const t = o.t || 0, pele = o.pele;
  // orelhas
  if (o.raca === 'elfo') { c.fillStyle = pele; poli(c, [hx - 3, hy + 1, hx - 14, hy - 10, hx - 4, hy - 4]); c.fillStyle = U.shade(pele, -0.2); poli(c, [hx - 4, hy, hx - 11, hy - 7, hx - 5, hy - 3]); }
  else { c.fillStyle = U.shade(pele, -0.08); elipse(c, hx - 4, hy + 1, 2.6, 3.4); }
  // cabeça
  c.fillStyle = gradH(c, hx - 11, hx + 11, U.shade(pele, -0.18), U.shade(pele, 0.08));
  c.beginPath();
  if (D.f) { c.ellipse(hx, hy, 10.2, 11, 0, 0, Math.PI * 2); }
  else { c.moveTo(hx - 10, hy - 2); c.arc(hx, hy - 1, 10.5, Math.PI, 0); c.lineTo(hx + 10.5, hy + 4); c.quadraticCurveTo(hx + 9, hy + 11, hx + 2, hy + 11.5); c.quadraticCurveTo(hx - 8, hy + 10, hx - 10, hy + 3); c.closePath(); }
  c.fill();
  if (o.elmoFechado) return;
  // bochecha
  c.fillStyle = U.rgba('#ff6a6a', D.f ? 0.18 : 0.08); elipse(c, hx + 6, hy + 4, 2.8, 1.8);
  // olhos
  const pisca = (t + (o.fasePisca || 0)) % 4.2 < 0.12;
  const olho = (x, y, esc) => {
    if (pisca) { c.strokeStyle = '#2a1a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 2 * esc, y); c.lineTo(x + 2 * esc, y); c.stroke(); return; }
    c.fillStyle = '#f6f2ee'; elipse(c, x, y, 2.3 * esc, 2.6 * esc);
    c.fillStyle = o.olhos || '#3a2a1a'; circ(c, x + 0.5 * esc, y + 0.2, 1.7 * esc);
    c.fillStyle = '#0a0608'; circ(c, x + 0.6 * esc, y + 0.2, 0.85 * esc);
    c.fillStyle = '#fff'; circ(c, x + 1.1 * esc, y - 0.7, 0.55 * esc);
    if (D.f) { c.strokeStyle = '#1a1010'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 1.5 * esc, y - 2.4 * esc); c.quadraticCurveTo(x + 1 * esc, y - 3.4 * esc, x + 2.8 * esc, y - 2.4 * esc); c.stroke(); }
  };
  olho(hx + 2.2, hy, 0.85); olho(hx + 7, hy, 1);
  if (o.raca === 'eclipsado' || o.olhosBrilho) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = U.rgba(o.olhosBrilho || o.olhos || '#ff4060', 0.45); circ(c, hx + 7.4, hy, 3.6); circ(c, hx + 2.6, hy, 3); c.restore(); }
  // sobrancelhas
  const ang = { sereno: 0.05, determinado: 0.22, feroz: 0.42 }[o.expressao || 'determinado'];
  c.strokeStyle = U.shade(o.corCabelo || '#2a1a10', -0.2); c.lineWidth = D.f ? 1.1 : 1.6;
  c.beginPath(); c.moveTo(hx + 4.6, hy - 4.2 - ang * 2); c.lineTo(hx + 9.5, hy - 4.2 + ang * 2.6); c.stroke();
  c.beginPath(); c.moveTo(hx - 0.2, hy - 3.8 - ang); c.lineTo(hx + 3.6, hy - 3.6 + ang * 1.6); c.stroke();
  // nariz e boca
  c.strokeStyle = U.shade(pele, -0.35); c.lineWidth = 0.9; c.beginPath(); c.moveTo(hx + 10, hy + 1); c.lineTo(hx + 11, hy + 3.6); c.lineTo(hx + 9.5, hy + 4); c.stroke();
  c.strokeStyle = D.f ? '#a0485a' : U.shade(pele, -0.45); c.lineWidth = D.f ? 1.3 : 1; c.beginPath(); c.moveTo(hx + 5.5, hy + 7); c.quadraticCurveTo(hx + 7.5, hy + 7.6 - (o.expressao === 'sereno' ? 0.8 : 0), hx + 9.2, hy + 6.8); c.stroke();
  // marcas
  switch (o.marca) {
    case 'cicatriz': c.strokeStyle = '#9a4040'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx + 5, hy - 7); c.lineTo(hx + 9, hy + 4); c.stroke(); break;
    case 'pintura': c.fillStyle = 'rgba(140,20,40,0.85)'; c.fillRect(hx + 1, hy + 2, 10, 1.6); c.fillRect(hx + 3, hy + 4.4, 7, 1.2); break;
    case 'sardas': c.fillStyle = U.shade(pele, -0.35); for (const [dx, dy] of [[5, 3], [7, 4], [9, 3], [6, 5], [8, 2.4]]) circ(c, hx + dx, hy + dy, 0.45); break;
    case 'runas': c.save(); c.strokeStyle = o.raca === 'eclipsado' ? '#d080ff' : '#ffe08a'; c.shadowColor = c.strokeStyle; c.shadowBlur = 6; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(hx + 4, hy + 3); c.lineTo(hx + 7, hy + 5); c.lineTo(hx + 10, hy + 3); c.moveTo(hx + 3, hy - 8); c.lineTo(hx + 3, hy - 5); c.stroke(); c.restore(); break;
  }
  if (o.raca === 'aurorino') { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,220,120,${0.35 + Math.sin(t * 3) * 0.15})`; circ(c, hx + 2, hy - 7, 1.3); circ(c, hx + 9, hy + 3.5, 1); c.restore(); }
  // barba
  const cb = o.corCabelo || '#2a1a10';
  switch (o.barba) {
    case 'curta': c.fillStyle = U.rgba(cb, 0.45); c.beginPath(); c.moveTo(hx - 6, hy + 2); c.quadraticCurveTo(hx - 4, hy + 11, hx + 3, hy + 11.5); c.quadraticCurveTo(hx + 9.5, hy + 11, hx + 10.4, hy + 4.5); c.lineTo(hx + 8, hy + 6); c.quadraticCurveTo(hx + 1, hy + 9, hx - 4, hy + 2); c.fill(); break;
    case 'cheia': c.fillStyle = gradV(c, hy, hy + 16, cb, U.shade(cb, -0.3)); c.beginPath(); c.moveTo(hx - 6, hy + 1); c.quadraticCurveTo(hx - 5, hy + 15, hx + 4, hy + 16); c.quadraticCurveTo(hx + 12, hy + 13, hx + 11, hy + 4); c.lineTo(hx + 9, hy + 6); c.quadraticCurveTo(hx + 4, hy + 5, hx + 4, hy + 8); c.quadraticCurveTo(hx, hy + 6, hx - 4, hy + 1); c.fill(); break;
    case 'cavanhaque': c.fillStyle = cb; c.beginPath(); c.moveTo(hx + 4, hy + 8.5); c.quadraticCurveTo(hx + 6, hy + 15, hx + 8, hy + 13); c.quadraticCurveTo(hx + 10, hy + 10, hx + 9.5, hy + 8.5); c.fill(); break;
  }
}

/* ---------- Capa ---------- */
function desenharCapa(c, o, D, sy, mov, t) {
  if (!o.capa || o.capaEstilo === 'nenhuma') return;
  const L = { curta: 20, longa: 36, rasgada: 32 }[o.capaEstilo || 'longa'] || 34;
  const vel = (o.velCapa || 0) + mov * 0.6;
  const x0 = -D.ombros * 0.55, x1 = D.ombros * 0.15;
  const onda = Math.sin(t * 3.2) * 2, fim = sy + L;
  const tx = -6 - vel * 14 + onda;
  c.fillStyle = gradV(c, sy, fim, o.capa, U.shade(o.capa, -0.45));
  c.beginPath(); c.moveTo(x0, sy); c.lineTo(x1, sy);
  c.quadraticCurveTo(x1 - 2 + tx * 0.3, sy + L * 0.5, x1 - 4 + tx, fim - vel * 6);
  if (o.capaEstilo === 'rasgada' || o.capaRasgada) { for (let i = 0; i < 5; i++) c.lineTo(x1 - 4 + tx - i * 3.2, fim - vel * 6 + (i % 2 ? -6 : 1) + Math.sin(t * 6 + i) * 1.5); }
  else c.quadraticCurveTo(x0 + tx * 0.8 - 4, fim - vel * 4 + 3, x0 - 6 + tx, fim - vel * 6);
  c.quadraticCurveTo(x0 - 3 + tx * 0.4, sy + L * 0.5, x0, sy); c.fill();
  if (o.capaPadrao) padraoCapa(c, o, sy, fim, x0 + tx - 10, x1 + 4, t);
  c.strokeStyle = U.rgba('#000000', 0.25); c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + 2, sy + 4); c.quadraticCurveTo(x0 + tx * 0.5, sy + L * 0.6, x0 - 2 + tx, fim - vel * 6 - 2); c.stroke();
}

function padraoCapa(c, o, y0, y1, xa, xb, t) {
  c.save(); c.clip();
  const P = o.capaPadrao, x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
  if (P === 'estrelas') {
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const s = (i * 0.618) % 1, px = x0 + s * (x1 - x0), py = y0 + ((i * 0.37) % 1) * (y1 - y0), a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); c.fillStyle = `rgba(200,220,255,${a})`; circ(c, px, py, i % 4 ? 0.7 : 1.3); }
    c.strokeStyle = 'rgba(160,200,255,0.35)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x0 + 3, y0 + 8); c.lineTo(x0 + 8, y0 + 14); c.lineTo(x0 + 6, y0 + 22); c.lineTo(x0 + 12, y0 + 26); c.stroke();
  } else if (P === 'chamas') {
    c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(0, y1 - 14, 0, y1); g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(1, 'rgba(255,140,30,0.85)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x0 - 10, y1 + 4); for (let x = x0 - 10; x <= x1 + 10; x += 4) c.lineTo(x, y1 - 6 - Math.abs(Math.sin(x * 0.5 + t * 8)) * 9); c.lineTo(x1 + 10, y1 + 4); c.fill();
  } else if (P === 'neve') {
    c.fillStyle = 'rgba(120,180,230,0.35)'; for (let i = 0; i < 4; i++) { const yy = y0 + 6 + i * 7; poli(c, [x0 - 10, yy, x1 + 10, yy, x1 + 10, yy + 1.4, x0 - 10, yy + 1.4]); }
    c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 8; i++) circ(c, x0 + ((i * 0.618) % 1) * (x1 - x0), y0 + ((i * 0.43) % 1) * (y1 - y0), 0.9);
  } else if (P === 'folhas') {
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#4a8a30' : '#7fbf4a'; c.save(); c.translate(x0 + ((i * 0.618) % 1) * (x1 - x0), y0 + ((i * 0.41) % 1) * (y1 - y0)); c.rotate(i); elipse(c, 0, 0, 3, 1.4); c.restore(); }
  } else if (P === 'sombra') {
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(176,96,255,0.55)'; c.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) { c.beginPath(); const bx = x0 + (i + 0.5) * (x1 - x0) / 3; c.moveTo(bx, y0 + 4); c.quadraticCurveTo(bx - 4 + Math.sin(t * 2 + i) * 2, (y0 + y1) / 2, bx + 2, y1); c.stroke(); }
  } else if (P === 'luz') {
    c.strokeStyle = 'rgba(255,211,74,0.9)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0 - 10, y1 - 4); c.lineTo(x1 + 10, y1 - 4); c.stroke();
    c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,230,150,0.25)'; c.fillRect(x0 - 10, y0, x1 - x0 + 20, 4);
  }
  c.restore();
}

/* ---------- ESQUELETO DO PERSONAGEM (rig) ----------
   o: {gen, raca, fisico, altura, pele, olhos, expressao, marca, barba, cabelo, corCabelo, capa, capaEstilo,
       roupa, roupa2, ang, passo, movendo, t, arma, armaCor, armaRar, armaTier, atk, arco, armaTipo, combo,
       peito:{cor,trim,tier}, elmo:{cor,trim,tier}, luvas:cor, botas:cor, modo:'humano'|'osso'|'armadura',
       asas, aureola, chifres, escudo, capuz, chapeu, coroa, segundaArma, brilho} */
/* ======== Armadura detalhada (trajes): placas, rebites, ombreiras em camadas, grevas, braçadeiras ======== */
function rebite(c, x, y, cor, r = 0.55) { c.fillStyle = U.shade(cor, -0.5); circ(c, x + 0.15, y + 0.15, r); c.fillStyle = U.shade(cor, 0.45); circ(c, x, y, r * 0.8); }
// placa ao longo de um segmento (canela ou antebraço): trapézio com borda, aresta e brilho
function placaSegmento(c, x1, y1, x2, y2, w1, w2, A, k0 = 0, k1 = 1) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const ax = x1 + dx * k0, ay = y1 + dy * k0, bx = x1 + dx * k1, by = y1 + dy * k1;
  c.fillStyle = gradH(c, ax - w1, ax + w1, U.shade(A.cor, -0.35), U.shade(A.cor, 0.3));
  c.beginPath(); c.moveTo(ax + nx * w1, ay + ny * w1); c.lineTo(bx + nx * w2, by + ny * w2); c.lineTo(bx - nx * w2, by - ny * w2); c.lineTo(ax - nx * w1, ay - ny * w1); c.closePath(); c.fill();
  c.strokeStyle = U.shade(A.cor, -0.6); c.lineWidth = 0.7; c.stroke();
  if (!A.couro) { c.strokeStyle = U.rgba('#ffffff', 0.45); c.lineWidth = 0.6; c.beginPath(); c.moveTo(ax + nx * w1 * 0.35, ay + ny * w1 * 0.35); c.lineTo(bx + nx * w2 * 0.35, by + ny * w2 * 0.35); c.stroke(); }
  c.strokeStyle = A.trim; c.lineWidth = 0.75; c.beginPath(); c.moveTo(ax + nx * w1, ay + ny * w1); c.lineTo(ax - nx * w1, ay - ny * w1); c.stroke();
  c.beginPath(); c.moveTo(bx + nx * w2, by + ny * w2); c.lineTo(bx - nx * w2, by - ny * w2); c.stroke();
  if (A.couro) { c.save(); c.setLineDash([0.8, 0.8]); c.strokeStyle = U.rgba(A.trim, 0.8); c.lineWidth = 0.4; c.beginPath(); c.moveTo(ax + nx * w1 * 0.7, ay + ny * w1 * 0.7); c.lineTo(bx + nx * w2 * 0.7, by + ny * w2 * 0.7); c.stroke(); c.restore(); }
}
// ombreira em camadas (3 lâminas sobrepostas, borda dourada e rebites)
function ombreira(c, x, y, P, escuro, t) {
  const tam = 4.4 + (P.tier || 3) * 0.7, cor = escuro ? U.shade(P.cor, -0.3) : P.cor;
  for (let i = 2; i >= 0; i--) {
    const w = tam * (1 - i * 0.12), h = (3.6 + (P.tier || 3) * 0.35) * (1 - i * 0.1), yy = y + i * 2.1;
    c.fillStyle = gradV(c, yy - h, yy + 1, U.shade(cor, 0.45 - i * 0.12), U.shade(cor, -0.35 - i * 0.08));
    c.beginPath(); c.ellipse(x, yy, w, h, 0.15, Math.PI, 0); c.fill();
    c.strokeStyle = P.couro ? U.shade(cor, -0.55) : P.trim; c.lineWidth = i === 0 ? 0.9 : 0.6; c.stroke();
  }
  if (!P.couro) { c.strokeStyle = U.rgba('#ffffff', 0.55); c.lineWidth = 0.7; c.beginPath(); c.ellipse(x, y, tam * 0.7, (3.6 + (P.tier || 3) * 0.35) * 0.7, 0.15, Math.PI * 1.15, Math.PI * 1.55); c.stroke();
    rebite(c, x - tam * 0.55, y - 0.6, P.trim); rebite(c, x + tam * 0.55, y - 0.2, P.trim); }
}
function detalhesPeito(c, P, D, ombroY, yC, quadrilY, t) {
  const cor = P.cor, tr = P.trim || '#c9a14a', esc = U.shade(cor, -0.55);
  if (P.couro) { // couro: costuras, correia diagonal e fivela
    c.save(); c.setLineDash([0.9, 0.9]); c.strokeStyle = U.rgba(tr, 0.75); c.lineWidth = 0.45;
    c.beginPath(); c.moveTo(-D.ombros + 2, ombroY + 3.5); c.quadraticCurveTo(0, ombroY + 1.5, D.ombros - 1.5, ombroY + 3.5); c.stroke();
    c.beginPath(); c.moveTo(-D.cintura + 1, yC - 1.5); c.lineTo(D.cintura - 1, yC - 1.5); c.stroke(); c.restore();
    c.strokeStyle = U.shade(cor, -0.45); c.lineWidth = 2.2; c.beginPath(); c.moveTo(-D.ombros + 1.5, ombroY + 2.5); c.lineTo(D.cintura, yC + 0.5); c.stroke();
    c.strokeStyle = tr; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-D.ombros + 1.5, ombroY + 1.6); c.lineTo(D.cintura, yC - 0.4); c.stroke();
    c.fillStyle = tr; rrect(c, -1.4, ombroY + 7, 2.6, 2.2, 0.4); c.fill(); c.fillStyle = U.shade(cor, -0.6); c.fillRect(-0.6, ombroY + 7.6, 1, 1);
    return;
  }
  // gorjal (proteção do pescoço)
  c.fillStyle = gradV(c, ombroY - 2, ombroY + 3, U.shade(cor, 0.5), U.shade(cor, -0.2)); c.beginPath(); c.ellipse(1.2, ombroY + 1, 5.2, 2.4, 0, 0, Math.PI); c.fill();
  c.strokeStyle = tr; c.lineWidth = 0.7; c.beginPath(); c.ellipse(1.2, ombroY + 1, 5.2, 2.4, 0, 0.1, Math.PI - 0.1); c.stroke();
  // aresta central e sombra lateral (volume do peitoral)
  c.strokeStyle = U.rgba('#ffffff', 0.5); c.lineWidth = 0.6; c.beginPath(); c.moveTo(1.8, ombroY + 3.5); c.lineTo(1.4, yC - 2.5); c.stroke();
  c.strokeStyle = U.rgba('#000000', 0.35); c.lineWidth = 0.7; c.beginPath(); c.moveTo(1, ombroY + 3.5); c.lineTo(0.7, yC - 2.5); c.stroke();
  // reflexo especular
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(D.ombros * 0.35, ombroY + 5.5, 0, D.ombros * 0.35, ombroY + 5.5, 5); g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; circ(c, D.ombros * 0.35, ombroY + 5.5, 5); c.restore();
  // filigrana nos peitos
  c.strokeStyle = U.rgba(tr, 0.85); c.lineWidth = 0.5;
  for (const s of [-1, 1]) { const x0 = 1.2 + s * 1.5; c.beginPath(); c.moveTo(x0, ombroY + 3.5); c.bezierCurveTo(x0 + s * 3.5, ombroY + 3.2, x0 + s * 4.5, ombroY + 7, x0 + s * 2, ombroY + 8.5); c.stroke(); }
  // lâminas do abdômen
  for (let i = 0; i < 3; i++) { const y = yC - 1.6 + i * 2.5, w = D.cintura * (1.02 - i * 0.03);
    c.strokeStyle = esc; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(1, y + 1.3, w, y); c.stroke();
    c.strokeStyle = U.rgba('#ffffff', 0.35); c.lineWidth = 0.5; c.beginPath(); c.moveTo(-w + 0.6, y + 0.8); c.quadraticCurveTo(1, y + 2, w - 0.6, y + 0.8); c.stroke();
    rebite(c, -w + 0.9, y + 0.6, tr, 0.42); rebite(c, w - 0.9, y + 0.6, tr, 0.42); }
}
// saiote de placas (tassets) pendurado no cinto
function tassets(c, P, D, quadrilY, mov, fase) {
  const ond = mov ? Math.sin(fase * 2) * 0.8 : 0;
  for (const [x, w, rot] of [[-D.quadril + 1.8, 4.2, 0.12], [D.quadril - 1.8, 4.2, -0.1], [0.8, 3.6, 0]]) {
    c.save(); c.translate(x, quadrilY - 1); c.rotate(rot + ond * 0.03);
    c.fillStyle = gradV(c, 0, 8, U.shade(P.cor, P.couro ? -0.1 : 0.25), U.shade(P.cor, -0.4));
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w / 2 + 0.5, 6.5); c.quadraticCurveTo(0, 8.2, -w / 2 - 0.5, 6.5); c.closePath(); c.fill();
    c.strokeStyle = P.couro ? U.shade(P.cor, -0.6) : P.trim; c.lineWidth = 0.65; c.stroke();
    if (!P.couro) { c.strokeStyle = U.shade(P.cor, -0.55); c.lineWidth = 0.55; c.beginPath(); c.moveTo(-w / 2 + 0.3, 3.3); c.lineTo(w / 2 - 0.3, 3.3); c.stroke(); rebite(c, 0, 1.2, P.trim, 0.45); }
    c.restore();
  }
}
// elmos especiais dos trajes
function elmoEspecial(c, E, hx, hy, t, olhos) {
  const cor = E.cor, tr = E.trim || '#c9a14a';
  const casco = () => { c.fillStyle = gradV(c, hy - 14, hy + 8, U.shade(cor, 0.4), U.shade(cor, -0.35)); c.beginPath(); c.arc(hx, hy - 1, 12.2, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(hx + 11.5, hy + 7.5); c.lineTo(hx - 11.5, hy + 7.5); c.closePath(); c.fill();
    c.strokeStyle = U.shade(cor, -0.6); c.lineWidth = 0.8; c.stroke();
    c.strokeStyle = U.rgba('#ffffff', 0.5); c.lineWidth = 0.9; c.beginPath(); c.arc(hx, hy - 1, 10, Math.PI * 1.2, Math.PI * 1.6); c.stroke(); };
  const visor = () => { c.fillStyle = '#07050a'; c.fillRect(hx + 2, hy - 2.2, 10.2, 2.4); c.strokeStyle = tr; c.lineWidth = 0.7; c.strokeRect(hx + 2, hy - 2.2, 10.2, 2.4);
    c.fillStyle = '#07050a'; for (let i = 0; i < 3; i++) c.fillRect(hx + 6 + i * 1.8, hy + 2.2, 0.8, 2.6);
    if (olhos) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = olhos; c.shadowColor = olhos; c.shadowBlur = 8; elipse(c, hx + 9, hy - 1, 1.8, 0.8); elipse(c, hx + 4.6, hy - 1, 1.3, 0.7); c.restore(); } };
  const faixa = () => { c.fillStyle = tr; c.fillRect(hx - 11.5, hy - 4.6, 23.5, 1.8); for (let i = 0; i < 5; i++) rebite(c, hx - 9 + i * 4.6, hy - 3.7, tr, 0.45); };
  if (E.forma === 'kabuto') { // samurai: aba larga de nuca (shikoro) e crista em meia-lua
    for (let i = 2; i >= 0; i--) { c.fillStyle = gradV(c, hy, hy + 10, U.shade(cor, 0.1 - i * 0.1), U.shade(cor, -0.45)); c.beginPath(); c.moveTo(hx + 3, hy + 1 + i * 2.4); c.quadraticCurveTo(hx - 10, hy + i * 2.6, hx - 17 - i * 1.5, hy + 8 + i * 2.6); c.lineTo(hx - 12, hy + 11 + i * 2.2); c.quadraticCurveTo(hx - 6, hy + 5 + i * 2.2, hx + 3, hy + 5 + i * 2.2); c.fill(); c.strokeStyle = tr; c.lineWidth = 0.6; c.stroke(); }
    casco(); faixa(); visor();
    c.fillStyle = gradV(c, hy - 30, hy - 10, '#fff0b0', '#b07818'); c.beginPath(); c.moveTo(hx + 2, hy - 11); c.quadraticCurveTo(hx - 10, hy - 18, hx - 8, hy - 30); c.quadraticCurveTo(hx - 4, hy - 19, hx + 2, hy - 15);
    c.quadraticCurveTo(hx + 8, hy - 19, hx + 12, hy - 30); c.quadraticCurveTo(hx + 14, hy - 18, hx + 2, hy - 11); c.fill(); c.strokeStyle = '#5a3a08'; c.lineWidth = 0.6; c.stroke();
    c.fillStyle = '#e04a3a'; circ(c, hx + 2, hy - 13, 1.6);
  } else if (E.forma === 'lobo') { // cabeça de lobo: orelhas, focinho sobre a testa e dentes
    casco();
    c.fillStyle = gradV(c, hy - 26, hy - 8, U.shade(cor, 0.35), U.shade(cor, -0.3));
    poli(c, [hx - 8, hy - 9, hx - 7, hy - 24, hx - 1, hy - 12]); poli(c, [hx - 1, hy - 11, hx + 3, hy - 25, hx + 7, hy - 10]);
    c.fillStyle = U.shade(cor, -0.5); poli(c, [hx - 6.5, hy - 11, hx - 6.2, hy - 20, hx - 3, hy - 12]); poli(c, [hx + 1, hy - 11, hx + 3, hy - 21, hx + 5, hy - 11]);
    c.fillStyle = gradH(c, hx, hx + 17, U.shade(cor, 0.1), U.shade(cor, 0.45)); c.beginPath(); c.moveTo(hx + 2, hy - 8); c.quadraticCurveTo(hx + 12, hy - 8, hx + 17, hy - 3.5); c.lineTo(hx + 12, hy - 1.5); c.lineTo(hx + 2, hy - 2.5); c.closePath(); c.fill();
    c.strokeStyle = U.shade(cor, -0.6); c.lineWidth = 0.7; c.stroke(); c.fillStyle = '#1a1420'; circ(c, hx + 16.4, hy - 3.6, 0.9);
    c.fillStyle = '#f4f0e8'; for (let i = 0; i < 4; i++) poli(c, [hx + 5 + i * 2.6, hy - 1.8, hx + 6 + i * 2.6, hy + 0.6, hx + 7 + i * 2.6, hy - 1.8]);
    visor();
    c.fillStyle = U.shade(cor, 0.2); for (let i = 0; i < 6; i++) { c.save(); c.translate(hx - 10, hy - 2 + i * 1.8); c.rotate(0.5 + i * 0.12); elipse(c, -3, 0, 4.5, 1.4); c.restore(); }
  } else if (E.forma === 'coroa') { // elmo real com coroa e cruz
    casco(); faixa(); visor();
    c.fillStyle = gradV(c, hy - 22, hy - 11, '#fff0b0', '#b07818'); c.fillRect(hx - 8.5, hy - 14, 17, 3);
    poli(c, [hx - 8.5, hy - 14, hx - 7.5, hy - 19.5, hx - 4, hy - 14, hx, hy - 22, hx + 4, hy - 14, hx + 7.5, hy - 19.5, hx + 8.5, hy - 14]);
    c.strokeStyle = '#5a3a08'; c.lineWidth = 0.5; c.strokeRect(hx - 8.5, hy - 14, 17, 3);
    c.fillStyle = E.gema || '#4a8aff'; c.save(); c.shadowColor = c.fillStyle; c.shadowBlur = 6; circ(c, hx, hy - 12.5, 1.2); c.restore();
    c.fillStyle = '#fff0b0'; circ(c, hx - 7.5, hy - 19.8, 0.9); circ(c, hx, hy - 22.4, 1); circ(c, hx + 7.5, hy - 19.8, 0.9);
  } else { // elmo de placas com pluma colorida
    casco(); faixa(); visor();
    if ((E.tier || 3) <= 2) return;
    if (E.tier === 4 && !E.pluma) { // chifres curvos com anéis
      for (const [bx, dx] of [[-5, -1], [4, 1]]) { c.fillStyle = gradV(c, hy - 30, hy - 8, U.shade(cor, -0.2), '#100a10'); c.beginPath(); c.moveTo(hx + bx - 2.5, hy - 9); c.quadraticCurveTo(hx + bx + dx * 7, hy - 14, hx + bx + dx * 9, hy - 22); c.quadraticCurveTo(hx + bx + dx * 4, hy - 15, hx + bx + 2.5, hy - 10); c.closePath(); c.fill();
        c.strokeStyle = tr; c.lineWidth = 0.7; c.beginPath(); c.moveTo(hx + bx - 2.7, hy - 13); c.lineTo(hx + bx + 1.5, hy - 14); c.stroke(); }
      return;
    }
    c.fillStyle = gradV(c, hy - 14, hy - 4, U.shade(tr, 0.3), U.shade(tr, -0.2)); c.fillRect(hx - 1.2, hy - 13.2, 2.4, 9); // crista
    const pl = E.pluma || '#fff6e0';
    for (let i = 0; i < 6; i++) { c.save(); c.translate(hx - 3, hy - 11); c.rotate(-0.75 - i * 0.17 + Math.sin(t * 2 + i) * 0.04); c.fillStyle = U.shade(pl, -i * 0.06); elipse(c, -8, 0, 10 - i * 0.8, 2.4); c.restore(); }
  }
}
function desenharRig(c, o) {
  const D = dimsCorpo(o), t = o.t || 0, mov = o.movendo ? 1 : 0, fase = o.passo || 0;
  const dir = Math.cos(o.ang || 0) >= 0 ? 1 : -1;
  let aLocal = dir === 1 ? (o.ang || 0) : Math.PI - (o.ang || 0); aLocal = U.angDiff(0, aLocal);
  const osso = o.modo === 'osso', arm = o.modo === 'armadura';
  const corPele = osso ? '#e6dfc8' : o.pele || '#e6bb95';
  const roupa = o.roupa || '#5d6270', roupa2 = o.roupa2 || '#2a1e14';
  c.save();
  c.scale(dir, 1); c.scale(1, D.altura);
  // sombra fica fora (desenhada no mundo)
  const bob = mov ? -Math.abs(Math.sin(fase)) * 2.4 : Math.sin(t * 2.2) * 0.5;
  const atkP = o.atk > 0 ? 1 - o.atk : 0;
  const investida = o.atk > 0 ? Math.sin(atkP * Math.PI) * (o.combo === 2 ? 4 : 2) : 0;
  c.translate(investida, 0);
  // asas (atrás de tudo)
  if (o.asas) desenharAsas(c, o.asas, o.corAsas, t, bob, o.asasGrandes ? 1.25 : 1);
  const ombroY = -44 + bob, quadrilY = -22 + bob;
  c.save(); c.rotate(mov ? 0.06 : 0);
  desenharCapa(c, o, D, ombroY + 1, mov, t);
  c.restore();
  // pernas
  const L1 = 11.5, L2 = 11.5;
  const perna = (lado, perto) => {
    const ph = fase + (lado ? Math.PI : 0);
    const a = mov ? Math.sin(ph) * 0.7 : (lado ? 0.06 : -0.06);
    const dobra = mov ? Math.max(0, Math.cos(ph)) * 1.1 : 0.05; // joelho dobra quando a perna vai para a frente
    const hx = (lado ? -1.6 : 1.8) * D.fis, hy = quadrilY;
    const jx = hx + Math.sin(a) * L1, jy = hy + Math.cos(a) * L1;
    const pa = a - dobra, px = jx + Math.sin(pa) * L2, py = Math.min(-1.5, jy + Math.cos(pa) * L2);
    const corP = osso ? corPele : arm ? U.shade(roupa, -0.1) : (o.calca || U.shade(roupa, -0.42));
    const esc = perto ? 0 : -0.25;
    membro(c, hx, hy, jx, jy, osso ? 2.4 : D.membro + 1, U.shade(corP, esc));
    membro(c, jx, jy, px, py, osso ? 2.2 : D.membro + 0.2, U.shade(corP, esc));
    if (osso) { c.fillStyle = U.shade(corPele, esc); circ(c, jx, jy, 2); }
    const corB = o.botas || (osso ? corPele : '#2a2018');
    c.fillStyle = U.shade(corB, esc); c.strokeStyle = U.shade(corB, -0.5); c.lineWidth = 1;
    c.beginPath(); c.ellipse(px + 2.5, py + 0.5, 4.6, 2.6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    if (!osso) { c.fillRect(px - 2.4, py - 4, 4.6, 4.5); }
    if (o.grevas && !osso) { const A = o.grevas, e2 = perto ? A : Object.assign({}, A, { cor: U.shade(A.cor, -0.25) });
      placaSegmento(c, jx, jy, px, py, D.membro * 0.62, D.membro * 0.52, e2, 0.12, 0.92);
      // joelheira
      c.fillStyle = gradV(c, jy - 2.5, jy + 2.5, U.shade(e2.cor, 0.45), U.shade(e2.cor, -0.35)); c.beginPath(); c.ellipse(jx + 0.6, jy, 2.6, 2.3, 0, 0, 6.283); c.fill();
      c.strokeStyle = A.trim; c.lineWidth = 0.6; c.stroke(); if (!A.couro) rebite(c, jx + 0.6, jy, A.trim, 0.5);
      // bota blindada (sabaton)
      c.fillStyle = gradV(c, py - 2.5, py + 3, U.shade(e2.cor, 0.3), U.shade(e2.cor, -0.4)); c.beginPath(); c.ellipse(px + 2.6, py + 0.3, 4.9, 2.7, 0, Math.PI, 0); c.lineTo(px - 2.3, py + 1.6); c.closePath(); c.fill();
      c.strokeStyle = A.trim; c.lineWidth = 0.55; for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(px + 2.6 + i * 1.6, py + 0.4, 3.8 - i * 1.3, 2 - i * 0.6, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); } }
  };
  perna(1, false);
  // braço de trás
  const sxT = -D.ombros * 0.55, sxF = D.ombros * 0.45;
  const balA = mov ? -Math.sin(fase) * 0.6 : 0.15 + Math.sin(t * 2.2) * 0.04;
  const corBraco = osso ? corPele : arm ? U.shade(roupa, 0.05) : U.shade(roupa, -0.15);
  {
    let a2 = balA + 0.15;
    if (o.armaTipo === 'proj' && o.arma === 'arco') a2 = aLocal - 0.1 + (o.atk > 0 ? 0.2 : 0);
    const ex = sxT + Math.sin(a2) * 9.5, ey = ombroY + 1 + Math.cos(a2) * 9.5;
    const hx2 = ex + Math.sin(a2 - 0.35) * 9, hy2 = ey + Math.cos(a2 - 0.35) * 9;
    membro(c, sxT, ombroY + 1.5, ex, ey, osso ? 2.2 : D.membro, U.shade(corBraco, -0.25));
    membro(c, ex, ey, hx2, hy2, osso ? 2 : D.membro - 0.4, U.shade(osso ? corPele : (o.luvas || corPele), -0.2));
    if (o.bracal && !osso) placaSegmento(c, ex, ey, hx2, hy2, D.membro * 0.55, D.membro * 0.62, Object.assign({}, o.bracal, { cor: U.shade(o.bracal.cor, -0.25) }), 0.15, 0.78);
    if (o.segundaArma) { c.save(); c.translate(hx2, hy2); c.rotate(aLocal * 0.4 + 0.9); desenharArma(c, o.segundaArma, o.armaCor, 0, o.armaRar, o.armaTier, o.armaGlow, o.armaRef || 0); c.restore(); }
  }
  // tronco
  c.save();
  const resp = 1 + (mov ? 0 : Math.sin(t * 2.2) * 0.02);
  c.translate(0, quadrilY); c.scale(1, resp); c.rotate(mov ? 0.07 : 0); c.translate(0, -quadrilY);
  if (osso) {
    c.strokeStyle = corPele; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, quadrilY); c.lineTo(0.5, ombroY + 2); c.stroke();
    for (let i = 0; i < 4; i++) { const yy = ombroY + 5 + i * 3.6, w = D.ombros * (0.9 - i * 0.12); c.strokeStyle = U.shade(corPele, -0.05 * i); c.lineWidth = 1.8; c.beginPath(); c.ellipse(0.5, yy, w, 2.2, 0, Math.PI * 0.05, Math.PI * 0.95); c.stroke(); }
    c.fillStyle = corPele; elipse(c, 0, quadrilY, 6, 2.6);
    c.strokeStyle = corPele; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-D.ombros, ombroY + 2); c.lineTo(D.ombros, ombroY + 2); c.stroke();
    if (o.roupa) { c.fillStyle = U.rgba(o.roupa, 0.85); poli(c, [-6, quadrilY - 2, 6, quadrilY - 2, 7, quadrilY + 9, 2, quadrilY + 6, -2, quadrilY + 10, -7, quadrilY + 8]); }
  } else {
    const yC = ombroY + 12;
    c.fillStyle = gradH(c, -D.ombros, D.ombros, U.shade(roupa, -0.3), U.shade(roupa, 0.12));
    c.beginPath(); c.moveTo(-D.ombros, ombroY + 1.5); c.quadraticCurveTo(0, ombroY - 2, D.ombros, ombroY + 1.5);
    if (D.f) c.quadraticCurveTo(D.ombros + 2.4, ombroY + 8, D.cintura + 0.5, yC + 2); else c.lineTo(D.cintura + 1, yC + 2);
    c.quadraticCurveTo(D.quadril + 0.8, quadrilY - 3, D.quadril, quadrilY + 1); c.lineTo(-D.quadril, quadrilY + 1);
    c.quadraticCurveTo(-D.quadril - 0.6, quadrilY - 3, -D.cintura - 1, yC + 2); c.closePath(); c.fill();
    c.strokeStyle = U.shade(roupa, -0.5); c.lineWidth = 1; c.stroke();
    // gola e detalhes
    c.fillStyle = U.shade(roupa, -0.35); poli(c, [2, ombroY, 6, ombroY + 7, 3.5, ombroY + 9, 0, ombroY + 3]);
    // tabardo
    const ond = mov ? Math.sin(fase * 2) * 1.2 : 0;
    c.fillStyle = gradV(c, quadrilY - 4, quadrilY + 12, roupa2, U.shade(roupa2, -0.35));
    poli(c, [-3, quadrilY - 2, 5.5, quadrilY - 2, 6 + ond, quadrilY + 11, 1 + ond, quadrilY + 9, -3.5 + ond, quadrilY + 10.5]);
    // peitoral
    if (o.peito || arm) {
      const P = o.peito || { cor: U.shade(roupa, 0.2), trim: o.roupa2, tier: 3 };
      c.fillStyle = gradH(c, -D.ombros, D.ombros, U.shade(P.cor, -0.25), U.shade(P.cor, 0.35));
      c.beginPath(); c.moveTo(-D.ombros + 1, ombroY + 2); c.quadraticCurveTo(0, ombroY - 0.5, D.ombros - 0.5, ombroY + 2);
      c.quadraticCurveTo(D.ombros + (D.f ? 1.5 : 0.5), ombroY + 9, D.cintura, yC + 1); c.lineTo(-D.cintura, yC + 1); c.closePath(); c.fill();
      c.strokeStyle = P.trim || '#c9a14a'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = U.rgba('#ffffff', 0.35); c.lineWidth = 1.2; c.beginPath(); c.moveTo(D.ombros * 0.3, ombroY + 3); c.quadraticCurveTo(D.ombros * 0.75, ombroY + 7, D.cintura * 0.6, yC - 1); c.stroke();
      if (P.tier >= 3 && !P.gema) { c.fillStyle = P.trim; circ(c, 1.5, ombroY + 7, 1.6); }
      if (P.folhas) { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#5a9a34' : '#86c850'; c.save(); c.translate(-D.cintura + i * D.cintura / 3, yC + 0.5); c.rotate(0.5 + i); elipse(c, 0, 0, 2.6, 1.3); c.restore(); } }
      if (P.runas) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = P.runas; c.shadowColor = P.runas; c.shadowBlur = 5; c.globalAlpha = 0.7 + Math.sin(t * 3) * 0.25; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-D.ombros * 0.5, ombroY + 5); c.lineTo(-1.5, ombroY + 10); c.lineTo(-D.cintura * 0.6, yC - 1); c.moveTo(D.ombros * 0.55, ombroY + 5); c.lineTo(4.5, ombroY + 10); c.lineTo(D.cintura * 0.6, yC - 1); c.stroke(); c.restore(); }
      if (P.gema) { c.save(); c.fillStyle = P.trim; poli(c, [1.5, ombroY + 3.6, 4.6, ombroY + 7.4, 1.5, ombroY + 11.2, -1.6, ombroY + 7.4]); c.globalCompositeOperation = 'lighter'; c.fillStyle = P.gema; c.shadowColor = P.gema; c.shadowBlur = 8; poli(c, [1.5, ombroY + 5, 3.3, ombroY + 7.4, 1.5, ombroY + 9.8, -0.3, ombroY + 7.4]); c.restore(); }
      if (P.detalhe) detalhesPeito(c, P, D, ombroY, yC, quadrilY, t);
      // ombreira de trás
      if (P.detalhe) ombreira(c, sxT, ombroY + 1.5, P, true, t);
      else { c.fillStyle = gradV(c, ombroY - 4, ombroY + 5, U.shade(P.cor, 0.1), U.shade(P.cor, -0.4)); c.beginPath(); c.ellipse(sxT, ombroY + 1.5, 4 + P.tier * 0.6, 3.4 + P.tier * 0.3, -0.2, Math.PI, 0); c.fill(); }
    }
    // cinto
    if (o.peito && o.peito.detalhe) tassets(c, o.peito, D, quadrilY, mov, fase);
    c.fillStyle = '#2a1e14'; c.fillRect(-D.cintura - 1.2, quadrilY - 4, D.cintura * 2 + 2.4, 3.2);
    c.fillStyle = '#d9b45a'; rrect(c, 0.5, quadrilY - 4.4, 3.4, 4, 0.8); c.fill();
    if (o.peito && o.peito.detalhe) { c.strokeStyle = U.rgba('#ffffff', 0.18); c.lineWidth = 0.5; c.beginPath(); c.moveTo(-D.cintura - 1, quadrilY - 3.6); c.lineTo(D.cintura + 1, quadrilY - 3.6); c.stroke();
      c.fillStyle = '#4a3220'; rrect(c, -D.cintura + 0.2, quadrilY - 3.4, 3, 3.6, 0.6); c.fill(); c.fillStyle = '#1a1006'; c.fillRect(1.4, quadrilY - 3.2, 1.6, 1.6); }
  }
  c.restore();
  perna(0, true);
  // cabeça
  const hx = 1.2, hy = ombroY - 12.5;
  if (!osso) { c.fillStyle = U.shade(corPele, -0.2); c.fillRect(-1.6, ombroY - 4, 4.4, 5); }
  const bal = -(o.velCapa || 0) * 7 - mov * 3 + Math.sin(t * 2.5) * 0.6;
  if (osso) desenharCaveira(c, hx, hy, o, aLocal);
  else {
    if (!o.capuz && !(o.elmo && !o.elmo.estilo && o.elmo.tier >= 3)) cabeloTras(c, o, hx, hy, bal);
    if (o.capuz && o.capuzTrim) capuzTraje(c, o, hx, hy, bal, 'tras');
    else if (o.capuz) { c.fillStyle = gradV(c, hy - 14, hy + 12, U.shade(o.corCapuz || o.capa || roupa, 0.1), U.shade(o.corCapuz || o.capa || roupa, -0.4)); c.beginPath(); c.arc(hx - 1, hy - 1, 13.5, Math.PI * 0.55, Math.PI * 2.2); c.lineTo(hx - 12, hy + 12); c.closePath(); c.fill(); }
    desenharRosto(c, Object.assign({}, o, { pele: corPele, elmoFechado: arm || (o.elmo && o.elmo.tier >= 3 && o.elmo.tier !== 5 ? false : false) }), hx, hy, D);
    if (o.mascara) { c.fillStyle = gradV(c, hy, hy + 12, U.shade(o.mascara, 0.25), o.mascara); c.beginPath(); c.moveTo(hx - 5, hy + 0.6); c.lineTo(hx + 11.8, hy + 0.2); c.quadraticCurveTo(hx + 12.4, hy + 6, hx + 8.5, hy + 9.5); c.quadraticCurveTo(hx + 3, hy + 12.5, hx - 4, hy + 9); c.closePath(); c.fill();
      c.strokeStyle = U.rgba('#ffffff', 0.12); c.lineWidth = 0.8; c.beginPath(); c.moveTo(hx + 2, hy + 4); c.quadraticCurveTo(hx + 7, hy + 5.5, hx + 11, hy + 3.5); c.stroke(); }
    if (o.raca === 'eclipsado' || o.chifres) {
      c.fillStyle = gradV(c, hy - 26, hy - 6, '#3a2a3a', '#140a14');
      c.beginPath(); c.moveTo(hx - 3, hy - 8); c.quadraticCurveTo(hx - 8, hy - 22, hx - 15, hy - 22); c.quadraticCurveTo(hx - 9, hy - 16, hx - 7, hy - 6); c.fill();
      c.beginPath(); c.moveTo(hx + 3, hy - 9); c.quadraticCurveTo(hx + 2, hy - 22, hx - 3, hy - 25); c.quadraticCurveTo(hx + 0, hy - 17, hx - 1, hy - 8); c.fill();
    }
    if (o.elmo && o.elmo.estilo) { cabeloFrente(c, o, hx, hy, bal); desenharDiadema(c, o.elmo, hx, hy, t); }
    else if (o.elmo && (o.elmo.forma || o.elmo.detalhe)) elmoEspecial(c, o.elmo, hx, hy, t, o.olhosBrilho);
    else if (o.elmo) { desenharElmo(c, o.elmo.tier, o.elmo.cor, o.elmo.trim, hx, hy);
      if (o.olhosBrilho && o.elmo.tier >= 2) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = o.olhosBrilho; c.shadowColor = o.olhosBrilho; c.shadowBlur = 8; elipse(c, hx + 8.5, hy - 0.8, 1.8, 0.9); elipse(c, hx + 4, hy - 0.8, 1.3, 0.8); c.restore(); } }
    else if (arm) desenharElmo(c, 3, U.shade(roupa, 0.15), roupa2, hx, hy);
    else if (o.capuz && o.capuzTrim) { if (o.franja) cabeloFrente(c, o, hx, hy, bal); capuzTraje(c, o, hx, hy, bal, 'frente'); }
    else if (o.capuz) { if (o.franja) cabeloFrente(c, o, hx, hy, bal);
      c.fillStyle = U.shade(o.corCapuz || o.capa || roupa, -0.15); c.beginPath(); c.arc(hx - 1.5, hy - 1.5, 13, Math.PI * 1.05, Math.PI * 1.75); c.lineTo(hx - 3, hy - 4); c.closePath(); c.fill();
      if (o.capuzTrim) { c.strokeStyle = o.capuzTrim; c.lineWidth = 1.4; c.beginPath(); c.arc(hx - 1, hy - 1, 13.2, Math.PI * 1.45, Math.PI * 2.2); c.stroke(); } }
    else cabeloFrente(c, o, hx, hy, bal);
    if (o.chapeu) { c.fillStyle = gradV(c, hy - 34, hy - 8, U.shade(o.chapeu, 0.15), U.shade(o.chapeu, -0.3)); c.beginPath(); c.moveTo(hx - 12, hy - 8); c.quadraticCurveTo(hx - 2, hy - 18, hx - 6 + Math.sin(t * 2) * 2, hy - 36); c.quadraticCurveTo(hx + 4, hy - 16, hx + 12, hy - 8); c.closePath(); c.fill(); elipse(c, hx, hy - 8, 17, 3.6); }
  }
  if (o.coroa) { c.fillStyle = gradV(c, hy - 20, hy - 8, '#ffe58a', '#a07a1a'); c.fillRect(hx - 8, hy - 12, 16, 3.4); poli(c, [hx - 8, hy - 12, hx - 7, hy - 19, hx - 3.5, hy - 12, hx, hy - 20, hx + 3.5, hy - 12, hx + 7, hy - 19, hx + 8, hy - 12]); c.fillStyle = '#ff3d4f'; circ(c, hx, hy - 14, 1.4); }
  if (o.aureola) { c.save(); c.strokeStyle = '#ffe070'; c.lineWidth = 2; c.shadowColor = '#ffe070'; c.shadowBlur = 10; c.beginPath(); c.ellipse(hx, hy - 17, 9, 3, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  // braço da frente + arma
  let aArma = aLocal;
  if (o.atk > 0 && o.armaTipo === 'melee') {
    const p = atkP, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, arco = o.arco || 1.6;
    if (o.combo === 1) aArma = aLocal + arco / 2 - arco * e;
    else if (o.combo === 2) aArma = aLocal - 0.25 + Math.sin(p * Math.PI) * 0.2;
    else aArma = aLocal - arco / 2 + arco * e;
  }
  const shy = ombroY + 1.5;
  const ex = sxF + Math.cos(aArma + 1.1) * 8.5, ey = shy + Math.sin(aArma + 1.1) * 8.5;
  const alc = o.combo === 2 && o.atk > 0 ? 13 : 9.5;
  const hx2 = ex + Math.cos(aArma) * alc, hy2 = ey + Math.sin(aArma) * alc;
  if (o.escudo) { c.save(); c.translate(sxF + 5, shy + 12); c.fillStyle = gradH(c, -6, 8, U.shade(o.escudo, -0.3), U.shade(o.escudo, 0.3)); c.beginPath(); c.moveTo(-5, -10); c.lineTo(8, -10); c.lineTo(8, 4); c.quadraticCurveTo(1.5, 14, -5, 4); c.closePath(); c.fill(); c.strokeStyle = '#c9a14a'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
  membro(c, sxF, shy, ex, ey, osso ? 2.2 : D.membro, osso ? corPele : corBraco);
  membro(c, ex, ey, hx2, hy2, osso ? 2 : D.membro - 0.4, osso ? corPele : (o.luvas || corPele));
  if (o.bracal && !osso) { placaSegmento(c, ex, ey, hx2, hy2, D.membro * 0.55, D.membro * 0.65, o.bracal, 0.15, 0.8);
    c.fillStyle = gradV(c, ey - 2.4, ey + 2.4, U.shade(o.bracal.cor, 0.45), U.shade(o.bracal.cor, -0.3)); circ(c, ex, ey, 2.3); c.strokeStyle = o.bracal.trim; c.lineWidth = 0.55; c.beginPath(); c.arc(ex, ey, 2.3, 0, 6.283); c.stroke(); }
  if (!osso && o.peito && o.peito.detalhe) { const P = o.peito; ombreira(c, sxF, shy, P, false, t); const oh = 3.8 + P.tier * 0.35;
    if (P.espinhos) { c.fillStyle = U.shade(P.cor, -0.2); for (let i = -1; i <= 1; i++) poli(c, [sxF + i * 3 - 1.4, shy - oh + 1.5, sxF + i * 3.6 - 1, shy - oh - 6 + Math.abs(i) * 2, sxF + i * 3 + 1.4, shy - oh + 1.5]); }
    if (P.cristais) { c.save(); c.fillStyle = P.cristais; c.shadowColor = P.cristais; c.shadowBlur = 6; poli(c, [sxF - 2, shy - oh + 1, sxF - 0.5, shy - oh - 7, sxF + 1, shy - oh + 1]); poli(c, [sxF + 1.4, shy - oh + 1, sxF + 3.6, shy - oh - 4.5, sxF + 4.4, shy - oh + 1.4]); c.restore(); }
    if (P.emblema) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = P.emblema; c.shadowColor = P.emblema; c.shadowBlur = 7; circ(c, sxF + 0.5, shy - oh * 0.45, 1.6); c.restore(); } }
  else if (!osso && (o.peito || arm)) { const P = o.peito || { cor: U.shade(roupa, 0.2), tier: 3 }; c.fillStyle = gradV(c, shy - 6, shy + 4, U.shade(P.cor, 0.4), U.shade(P.cor, -0.3)); c.beginPath(); c.ellipse(sxF, shy, 4.4 + P.tier * 0.7, 3.8 + P.tier * 0.35, 0.15, Math.PI, 0); c.fill(); c.strokeStyle = P.trim || '#c9a14a'; c.lineWidth = 0.9; c.stroke();
    const oh = 3.8 + P.tier * 0.35;
    if (P.espinhos) { c.fillStyle = U.shade(P.cor, -0.2); for (let i = -1; i <= 1; i++) poli(c, [sxF + i * 3 - 1.4, shy - oh + 1.5, sxF + i * 3.6 - 1, shy - oh - 6 + Math.abs(i) * 2, sxF + i * 3 + 1.4, shy - oh + 1.5]); c.fillStyle = P.trim; c.globalAlpha = 0.6; circ(c, sxF, shy - oh + 1.2, 0.9); c.globalAlpha = 1; }
    if (P.emblema) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = P.emblema; c.shadowColor = P.emblema; c.shadowBlur = 7; c.globalAlpha = 0.8 + Math.sin(t * 3) * 0.2; const ey2 = shy - oh * 0.45;
      c.beginPath(); c.arc(sxF + 0.5, ey2, 2.1, Math.PI, 0); c.lineTo(sxF + 2, ey2 + 1.8); c.lineTo(sxF - 1, ey2 + 1.8); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#1a0a24'; circ(c, sxF - 0.4, ey2 + 0.1, 0.55); circ(c, sxF + 1.4, ey2 + 0.1, 0.55); c.restore(); }
    if (P.cristais) { c.save(); c.fillStyle = P.cristais; c.shadowColor = P.cristais; c.shadowBlur = 6; poli(c, [sxF - 2, shy - oh + 1, sxF - 0.5, shy - oh - 7, sxF + 1, shy - oh + 1]); poli(c, [sxF + 1.4, shy - oh + 1, sxF + 3.6, shy - oh - 4.5, sxF + 4.4, shy - oh + 1.4]); poli(c, [sxF - 4.4, shy - oh + 1.6, sxF - 4.6, shy - oh - 3.6, sxF - 2.4, shy - oh + 1]); c.restore(); }
  }
  if (o.arma) { c.save(); c.translate(hx2, hy2); c.rotate(aArma); desenharArma(c, o.arma, o.armaCor, o.brilho || 0, o.armaRar || 0, o.armaTier || 1, o.armaGlow, o.armaRef || 0); c.restore(); }
  c.fillStyle = osso ? corPele : (o.luvas || corPele); circ(c, hx2, hy2, osso ? 1.8 : 2.6);
  c.restore();
}

function desenharCaveira(c, hx, hy, o, aLocal) {
  c.fillStyle = gradH(c, hx - 10, hx + 10, '#c8c0a8', '#f2ecd8'); c.beginPath(); c.arc(hx, hy - 1, 10, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(hx + 8, hy + 6); c.lineTo(hx - 6, hy + 6); c.closePath(); c.fill();
  c.fillStyle = '#e6dfc8'; rrect(c, hx - 1, hy + 4, 10, 5, 2); c.fill();
  c.strokeStyle = '#3a3428'; c.lineWidth = 0.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(hx + 1 + i * 2.2, hy + 5); c.lineTo(hx + 1 + i * 2.2, hy + 8.5); c.stroke(); }
  c.fillStyle = '#120c0c'; elipse(c, hx + 6.5, hy, 2.8, 3.2); elipse(c, hx + 1.2, hy, 2.2, 2.8); poli(c, [hx + 9.5, hy + 3, hx + 10.5, hy + 5.5, hx + 8.5, hy + 5.5]);
  const brilho = o.olhosBrilho || '#ff5030';
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = brilho; c.shadowColor = brilho; c.shadowBlur = 8; circ(c, hx + 6.8, hy + 0.2, 1.2); circ(c, hx + 1.4, hy + 0.2, 0.9); c.restore();
  c.strokeStyle = 'rgba(60,50,40,0.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(hx - 4, hy - 8); c.lineTo(hx - 1, hy - 4); c.stroke();
}

/* Capuz pontudo de assassino (traje) */
function capuzTraje(c, o, hx, hy, bal, parte) {
  const cor = o.corCapuz, tr = o.capuzTrim;
  if (parte === 'tras') {
    c.fillStyle = gradV(c, hy - 20, hy + 16, U.shade(cor, 0.22), U.shade(cor, -0.35));
    c.beginPath(); c.moveTo(hx + 10, hy - 7);
    c.quadraticCurveTo(hx + 6, hy - 18, hx - 4, hy - 17.5);
    c.quadraticCurveTo(hx - 13 + bal * 0.4, hy - 18, hx - 19 + bal * 0.8, hy - 8); // bico para trás
    c.quadraticCurveTo(hx - 14, hy - 6, hx - 14, hy + 4);
    c.quadraticCurveTo(hx - 15, hy + 13, hx - 8, hy + 16); c.lineTo(hx + 4, hy + 14);
    c.quadraticCurveTo(hx + 12, hy + 6, hx + 10, hy - 7); c.closePath(); c.fill();
    c.strokeStyle = U.shade(cor, -0.55); c.lineWidth = 1; c.stroke();
    // dobras
    c.strokeStyle = U.rgba('#000000', 0.3); c.lineWidth = 1; c.beginPath(); c.moveTo(hx - 9, hy - 12); c.quadraticCurveTo(hx - 12, hy - 2, hx - 9, hy + 10); c.stroke();
  } else {
    // aba lateral (cobre orelha e nuca)
    c.fillStyle = gradH(c, hx - 12, hx + 2, U.shade(cor, -0.25), U.shade(cor, 0.12));
    c.beginPath(); c.moveTo(hx - 3, hy - 13); c.quadraticCurveTo(hx - 12, hy - 8, hx - 11, hy + 4); c.quadraticCurveTo(hx - 9, hy + 13, hx - 1, hy + 13);
    c.quadraticCurveTo(hx - 5, hy + 4, hx - 1.5, hy - 3); c.quadraticCurveTo(hx + 1, hy - 9, hx - 3, hy - 13); c.fill();
    // aba da frente sombreando a testa
    c.fillStyle = gradV(c, hy - 18, hy - 4, U.shade(cor, 0.3), U.shade(cor, -0.1));
    c.beginPath(); c.moveTo(hx - 4, hy - 16.5); c.quadraticCurveTo(hx + 8, hy - 18, hx + 12.5, hy - 5.5);
    c.quadraticCurveTo(hx + 8, hy - 9.5, hx + 1, hy - 9); c.quadraticCurveTo(hx - 3, hy - 9, hx - 4, hy - 16.5); c.fill();
    c.strokeStyle = tr; c.lineWidth = 1.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx - 2, hy - 16.8); c.quadraticCurveTo(hx + 8.5, hy - 17.6, hx + 12.5, hy - 5.5); c.stroke();
    c.beginPath(); c.moveTo(hx - 1.5, hy - 3); c.quadraticCurveTo(hx - 5, hy + 4, hx - 1, hy + 13); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = U.rgba('#b060ff', 0.35); c.lineWidth = 0.8; c.beginPath(); c.moveTo(hx, hy - 15.6); c.quadraticCurveTo(hx + 7.5, hy - 16, hx + 10.8, hy - 7); c.stroke(); c.restore();
  }
}

/* Diademas de traje: tiara, coroa de galhos e coroa solar (mostram o cabelo) */
function desenharDiadema(c, E, hx, hy, t) {
  c.save();
  if (E.estilo === 'tiara') {
    c.strokeStyle = E.cor; c.lineWidth = 1.8; c.beginPath(); c.ellipse(hx, hy - 6, 11.5, 4, -0.08, Math.PI * 0.95, Math.PI * 2.05); c.stroke();
    c.fillStyle = E.cor; poli(c, [hx + 1, hy - 9, hx + 3.5, hy - 17, hx + 6, hy - 9]); poli(c, [hx - 4, hy - 9.5, hx - 3, hy - 14, hx - 1, hy - 9.5]); poli(c, [hx + 7, hy - 8.5, hx + 9, hy - 13, hx + 10, hy - 8]);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = E.gema; c.shadowColor = E.gema; c.shadowBlur = 8; circ(c, hx + 3.5, hy - 11.5, 1.4);
  } else if (E.estilo === 'galhos') {
    c.strokeStyle = E.cor; c.lineCap = 'round'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(hx, hy - 7, 11.5, 3.6, -0.08, Math.PI * 0.95, Math.PI * 2.05); c.stroke();
    c.lineWidth = 1.5;
    for (const [bx, a, L] of [[-7, -2.4, 15], [-2, -1.9, 17], [4, -1.3, 15], [9, -0.9, 11]]) { const ex = hx + bx + Math.cos(a) * L, ey = hy - 9 + Math.sin(a) * L; c.beginPath(); c.moveTo(hx + bx, hy - 9); c.lineTo(ex, ey); c.moveTo(hx + bx + Math.cos(a) * L * 0.55, hy - 9 + Math.sin(a) * L * 0.55); c.lineTo(ex + 4, ey + 2); c.stroke();
      c.fillStyle = '#7fbf4a'; elipse(c, ex, ey, 2.2, 1.2); }
    c.fillStyle = E.gema; for (const [dx, dy] of [[-4, -11], [6, -10], [1, -12]]) { circ(c, hx + dx, hy + dy, 1.5); }
    c.fillStyle = '#fff0f6'; for (const [dx, dy] of [[-4, -11], [6, -10], [1, -12]]) circ(c, hx + dx, hy + dy, 0.5);
  } else if (E.estilo === 'solar') {
    c.globalCompositeOperation = 'lighter'; const pul = 1 + Math.sin(t * 3) * 0.08;
    for (let i = 0; i < 9; i++) { const a = Math.PI * 1.05 + i * (Math.PI * 0.9 / 8), L = (i % 2 ? 9 : 15) * pul; c.fillStyle = U.rgba(E.cor, i % 2 ? 0.7 : 0.95);
      poli(c, [hx + Math.cos(a - 0.12) * 11, hy - 4 + Math.sin(a - 0.12) * 11, hx + Math.cos(a) * (11 + L), hy - 4 + Math.sin(a) * (11 + L), hx + Math.cos(a + 0.12) * 11, hy - 4 + Math.sin(a + 0.12) * 11]); }
    c.globalCompositeOperation = 'source-over'; c.strokeStyle = E.cor; c.lineWidth = 2.2; c.beginPath(); c.ellipse(hx, hy - 6, 11.5, 4, -0.08, Math.PI * 0.95, Math.PI * 2.05); c.stroke();
    c.fillStyle = E.gema; c.shadowColor = E.gema; c.shadowBlur = 8; circ(c, hx + 3, hy - 9.5, 1.8);
  }
  c.restore();
}

function desenharAsas(c, tipo, cor, t, bob, esc = 1) {
  const bat = Math.sin(t * (tipo === 'anjo' ? 3.6 : 7)) * 0.3;
  c.save(); c.translate(-3, -38 + bob); c.scale(esc, esc);
  for (const lado of [1, 0.75]) {
    c.save(); c.scale(lado, lado); c.rotate(-0.35 + bat);
    if (tipo === 'anjo') {
      for (let i = 0; i < 6; i++) { c.save(); c.rotate(-1.0 + i * 0.2); c.fillStyle = gradH(c, -34, 0, U.shade(cor || '#fff6e0', -0.1 * (i % 2)), cor || '#fff6e0'); elipse(c, -18, 0, 20 - i * 1.4, 4.2); c.restore(); }
    } else {
      c.fillStyle = gradH(c, -40, 0, U.shade(cor || '#3a1010', -0.3), cor || '#3a1010');
      poli(c, [0, 0, -36, -26, -30, -8, -40, 2, -24, 4, -28, 16, 0, 6]);
      c.strokeStyle = U.shade(cor || '#3a1010', -0.5); c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(-36, -26); c.moveTo(0, 2); c.lineTo(-30, -8); c.moveTo(0, 4); c.lineTo(-24, 4); c.stroke();
    }
    c.restore();
  }
  c.restore();
}

/* ---------- Opções de aparência a partir de itens ---------- */
function corTier(it) { return ['#6a5a4a', '#8a8f9c', '#5a5f6e', '#a8adb8', '#3a2a48', '#efe6cf'][tierIdx(it.ilvl)]; }
function opcoesPersonagem(d, extra = {}) {
  const v = d.visual, cl = CLASSES[d.classe];
  const arma = d.equip.arma, peito = d.equip.peito, elmo = d.equip.elmo, luvas = d.equip.luvas, botas = d.equip.botas;
  const tipoArma = arma ? arma.tipo : cl.armaInicial, A = ARMAS[tipoArma];
  return Object.assign({
    gen: d.gen, raca: v.raca, fisico: v.fisico, altura: v.altura, pele: v.pele, olhos: v.olhos, expressao: v.expressao, marca: v.marca, barba: v.barba,
    cabelo: v.cabelo, corCabelo: v.corCabelo, capa: v.capa, capaEstilo: v.capaEstilo,
    roupa: v.roupa || cl.roupa, roupa2: v.roupa2 || cl.roupa2,
    arma: G.zona && G.zona.def.mina && G.p && d === G.p.d ? 'picareta' : tipoArma, armaTipo: G.zona && G.zona.def.mina && G.p && d === G.p.d ? 'melee' : A.tipo, arco: G.zona && G.zona.def.mina && G.p && d === G.p.d ? 2.6 : (A.arco || 1.5), armaCor: arma && arma.rar >= 4 ? RARIDADES[arma.rar].cor : A.cor, armaRar: arma ? arma.rar : 0, armaTier: arma ? tierIdx(arma.ilvl) : 0, armaRef: arma ? arma.ref || 0 : 0,
    segundaArma: tipoArma === 'adagas' && !(G.zona && G.zona.def.mina && G.p && d === G.p.d) ? 'adagas' : null,
    peito: peito ? { cor: corTier(peito), trim: RARIDADES[peito.rar].cor, tier: tierIdx(peito.ilvl) } : null,
    elmo: elmo ? { cor: corTier(elmo), trim: RARIDADES[elmo.rar].cor, tier: tierIdx(elmo.ilvl) } : null,
    luvas: luvas ? corTier(luvas) : null, botas: botas ? corTier(botas) : null, fasePisca: 1.3,
  }, aplicarTraje(extra && extra.traje !== undefined ? extra.traje : d.traje), extra);
}
/* Traje (aparência) cobre todo o visual da armadura equipada; armas continuam as equipadas */
function aplicarTraje(id) {
  const T = id && TRAJE(id); if (!T) return {};
  const couro = !!T.capuz, base = T.peito ? Object.assign({}, T.peito, { detalhe: true, couro }) : null;
  const ext = base ? { grevas: { cor: T.grevas || U.shade(base.cor, -0.05), trim: base.trim, couro }, bracal: { cor: T.bracal || base.cor, trim: base.trim, couro } } : {};
  const r = aplicarTrajeBase(T); if (base) r.peito = base; if (r.elmo && !r.elmo.estilo) r.elmo = Object.assign({ detalhe: true }, r.elmo);
  return Object.assign(r, ext);
}
function aplicarTrajeBase(T) {
  return { roupa: T.roupa, roupa2: T.roupa2, peito: T.peito, elmo: T.elmo, luvas: T.luvas, botas: T.botas, capa: T.capa, capaEstilo: T.capaEstilo, capaPadrao: T.capaPadrao, capaRasgada: !!T.capaRasgada,
    asas: T.asas || null, capuz: !!T.capuz, corCapuz: T.corCapuz, capuzTrim: T.capuzTrim, mascara: T.mascara, franja: !!T.franja, ...(T.armaCor ? { armaCor: T.armaCor, armaRar: 4, armaGlow: T.armaCor } : {}), corAsas: T.corAsas, asasGrandes: !!T.asasGrandes, aureola: !!T.aureola, olhosBrilho: T.olhosBrilho, trajeAura: T.aura, trajeId: T.id };
}
/* Aura animada do traje (partículas procedurais, sem custo de estado) */
function desenharAuraTraje(c, x, y, A, t, k = 1) {
  if (!A) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y - 4, 0, x, y - 4, 34 * k); g.addColorStop(0, U.rgba(A.cor, 0.28)); g.addColorStop(1, U.rgba(A.cor, 0));
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y - 2, 34 * k, 13 * k, 0, 0, 6.283); c.fill();
  const n = A.tipo === 'estrelas' ? 12 : 10;
  for (let i = 0; i < n; i++) {
    const s = (i * 0.6180339) % 1, ciclo = (t * (A.tipo === 'neve' || A.tipo === 'folhas' || A.tipo === 'penas' ? 0.35 : 0.55) + s) % 1;
    const ang = s * 6.283 + t * 0.6, raio = (14 + s * 16) * k;
    let px = x + Math.cos(ang) * raio, py, al = Math.sin(ciclo * Math.PI);
    if (A.tipo === 'neve' || A.tipo === 'folhas' || A.tipo === 'penas') { py = y - 80 * k + ciclo * 82 * k; px += Math.sin(t * 2 + i) * 6; }
    else py = y - ciclo * 78 * k + Math.sin(ang) * 5;
    c.globalAlpha = al * 0.9;
    switch (A.tipo) {
      case 'folhas': c.globalCompositeOperation = 'source-over'; c.fillStyle = i % 3 ? A.cor : '#c8e870'; c.save(); c.translate(px, py); c.rotate(t * 2 + i); elipse(c, 0, 0, 3.2, 1.5); c.restore(); c.globalCompositeOperation = 'lighter'; break;
      case 'penas': c.fillStyle = A.cor; c.save(); c.translate(px, py); c.rotate(Math.sin(t * 2 + i) * 0.8); elipse(c, 0, 0, 1.6, 4); c.restore(); break;
      case 'neve': c.fillStyle = A.cor; circ(c, px, py, 1.3 + (i % 3) * 0.5); break;
      case 'brasas': c.fillStyle = i % 2 ? '#ffd060' : A.cor; circ(c, px, py, 1.2 + (i % 3) * 0.6); break;
      case 'sombra': c.globalCompositeOperation = 'source-over'; c.fillStyle = U.rgba('#120818', 0.5); circ(c, px, py, 4 + (i % 3) * 1.5); c.globalCompositeOperation = 'lighter'; c.fillStyle = A.cor; circ(c, px, py, 1.1); break;
      case 'estrelas': { c.fillStyle = A.cor; const r = 1.6 + (i % 3) * 0.6 * (0.6 + 0.4 * Math.sin(t * 5 + i)); poli(c, [px, py - r * 2, px + r * 0.5, py - r * 0.5, px + r * 2, py, px + r * 0.5, py + r * 0.5, px, py + r * 2, px - r * 0.5, py + r * 0.5, px - r * 2, py, px - r * 0.5, py - r * 0.5]); break; }
      default: c.fillStyle = A.cor; circ(c, px, py, 1.4 + (i % 3) * 0.5);
    }
  }
  c.restore();
}

/* ---------- Jogador e NPCs ---------- */
function sombraChao(c, x, y, rx, ry, a = 0.35) { const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); circ(c, x, y, rx); c.restore(); }
/* ---------- Montarias: corpo + patas recortadas da arte (cada pata gira no quadril) ---------- */
const IMG_MONT = {};
function imgMont(id, parte) { const k = id + '_' + parte; let i = IMG_MONT[k]; if (!i) { i = IMG_MONT[k] = new Image(); i.src = `img/montarias/${id}_${parte}.png`; } return i; }
function desenharMontaria(c, id, o) {
  const g = GEO_MONT[id] || GEO_MONT.alce; if (!GEO_MONT[id]) id = 'alce';
  const corpo = imgMont(id, 'corpo'), patas = imgMont(id, 'patas');
  const w = g.larg * (o.esc || 1), e = w / g.w, h = g.h * e;
  const dir = Math.cos(o.ang || 0) > 0.05 ? -1 : 1; // as artes olham para a esquerda
  const mov = o.movendo, fase = (o.passo || 0) * 0.5;
  const bob = mov ? -Math.abs(Math.sin(fase)) * 3.5 : Math.sin((o.t || 0) * 1.6) * 0.8, incl = mov ? Math.sin(fase) * 0.02 : 0;
  c.save(); c.translate(0, bob); c.rotate(incl * dir); c.scale(dir, 1);
  const ox = -g.anc * e, oy = -h;
  if (corpo.complete && corpo.naturalWidth && patas.complete && patas.naturalWidth) {
    if (o.corrompido) { c.shadowColor = '#c060ff'; c.shadowBlur = 18; }
    const n = g.patas.length;
    g.patas.forEach((p, i) => { // [sx, sw, sh, ox, oy, pivôX, pivôY]; pares diagonais alternados
      const f = fase + (n === 4 ? [0, Math.PI, Math.PI, 0][i] : [0, Math.PI, 0][i] || 0);
      const ang = mov ? Math.sin(f) * 0.4 : 0, lev = mov ? Math.max(0, Math.cos(f)) * 4 : 0;
      c.save(); c.translate(ox + p[5] * e, oy + p[6] * e - lev); c.rotate(ang);
      c.drawImage(patas, p[0], 0, p[1], p[2], (p[3] - p[5]) * e, (p[4] - p[6]) * e, p[1] * e, p[2] * e);
      c.restore();
    });
    c.drawImage(corpo, ox, oy, w, h);
  } else { c.fillStyle = '#6a4a2a'; c.beginPath(); c.ellipse(0, -h * 0.5, w * 0.4, h * 0.3, 0, 0, 6.283); c.fill(); }
  c.restore();
  return { x: (g.sela[0] - g.anc) * e * dir, y: oy + g.sela[1] * e + bob };
}
function desenharAlce(c, o) { return desenharMontaria(c, 'alce', o); }
// jogador (ou outro jogador) em cima do alce: alce + cavaleiro sentado na sela
function desenharMontado(c, x, y, oRig, mov, opc, id) {
  sombraChao(c, x, y, 58, 14, 0.4);
  const t = G.tempo;
  desenharContornado(c, x, y - 30, 260, a => { a.translate(0, 30); const sela = desenharMontaria(a, id || 'alce', { ang: mov.ang, movendo: mov.movendo, passo: mov.passo, t });
    a.translate(sela.x, sela.y + 24); desenharRig(a, Object.assign({}, oRig, { movendo: false, passo: 0 })); }, opc);
  if (mov.movendo && Math.random() < 0.3) particula(x + U.rand(-40, 40), y, { z: 2, vx: U.rand(-20, 20), vy: 0, vz: U.rand(10, 40), grav: 60, cor: 'rgba(160,130,90,0.6)', vida: 0.5, tam: 4 });
}
/* ---------- Cristais roxos da mina ---------- */
const CRISTAL_CACHE = {};
function spriteCristal(tam) {
  if (CRISTAL_CACHE[tam]) return CRISTAL_CACHE[tam];
  const e = CRISTAIS[tam].esc, W = Math.ceil(110 * e), H = Math.ceil(150 * e), RS = 2, cv = novoCanvas(W * RS, H * RS), c = cv.getContext('2d');
  c.scale(RS, RS); c.translate(W / 2, H - 8);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, 34 * e, 9 * e, 0, 0, 6.283); c.fill();
  c.fillStyle = '#4a4252'; c.beginPath(); c.ellipse(0, -3, 30 * e, 10 * e, 0, 0, 6.283); c.fill(); // base de pedra
  const pontas = [[-18, 0.55, -0.35], [16, 0.6, 0.35], [-6, 1, -0.08], [8, 0.8, 0.15], [-24, 0.35, -0.6], [24, 0.38, 0.6]];
  for (const [dx, k, inc] of pontas) {
    const h = 110 * e * k, w = 13 * e * (0.7 + k * 0.4);
    c.save(); c.translate(dx * e, -4); c.rotate(inc);
    const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#4a1a8a'); g.addColorStop(0.45, '#b46bff'); g.addColorStop(0.55, '#e8d0ff'); g.addColorStop(1, '#6a2ab0');
    c.fillStyle = g; c.strokeStyle = '#1a0a2a'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * 0.8, -h * 0.78); c.lineTo(0, -h); c.lineTo(w * 0.8, -h * 0.78); c.lineTo(w, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-w * 0.15, -h * 0.1); c.lineTo(-w * 0.15, -h * 0.8); c.stroke();
    c.restore();
  }
  return (CRISTAL_CACHE[tam] = { cv, w: W, h: H });
}
function desenharCristal(c, cr) {
  const d = G.p.d, C = CRISTAIS[cr.tam], pronto = cristalPronto(d, cr), sp = spriteCristal(cr.tam), t = G.tempo;
  if (!pronto) { // só a base e brotos pequenos crescendo
    const q = d.mina.q[cr.idx], k = 1 - Math.max(0, (q - Date.now()) / 1000 / C.regen);
    c.save(); c.globalAlpha = 0.55; c.translate(cr.x, cr.y); c.scale(0.25 + k * 0.35, 0.25 + k * 0.35); c.drawImage(sp.cv, -sp.w / 2, -sp.h + 8, sp.w, sp.h); c.restore(); return;
  }
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cr.x, cr.y - 40 * C.esc, 0, cr.x, cr.y - 40 * C.esc, 80 * C.esc);
  g.addColorStop(0, `rgba(180,107,255,${0.22 + Math.sin(t * 2 + cr.idx) * 0.08})`); g.addColorStop(1, 'rgba(180,107,255,0)'); c.fillStyle = g; circ(c, cr.x, cr.y - 40 * C.esc, 80 * C.esc); c.restore();
  const m = G.minerando && G.minerando.cr === cr, tremor = m ? Math.sin(t * 40) * 0.8 : 0;
  c.drawImage(sp.cv, cr.x - sp.w / 2 + tremor, cr.y - sp.h + 8, sp.w, sp.h);
  const feito = d.mina.p[cr.idx] || 0, perto = U.dist(G.p.x, G.p.y, cr.x, cr.y) < 160;
  if (feito > 0 || perto) { // barra de progresso + tempo restante
    const w = 70, yy = cr.y - sp.h + 2, k = feito / C.tempo;
    c.fillStyle = 'rgba(0,0,0,.7)'; rrect(c, cr.x - w / 2 - 2, yy - 2, w + 4, 9, 3); c.fill();
    c.fillStyle = m ? '#e0b0ff' : '#9a5ae0'; c.fillRect(cr.x - w / 2, yy, w * k, 5);
    c.font = '600 12px Marcellus, Cinzel, Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#000'; c.fillStyle = m ? '#f0dcff' : '#cdb6e8';
    const txt = `⛏ ${fmtDur(C.tempo - feito)}`; c.strokeText(txt, cr.x, yy - 6); c.fillText(txt, cr.x, yy - 6);
  }
}
/* evolução da aura de refino (quadros do GIF em img/efeitos/):
   arma +7 = azul · +10 = dourada · +12 = vermelha · TODOS os itens +12 = rubro-negra */
const IMG_AURA = {};
for (const [k, f] of [['azul', 'aura12.jpg'], ['dourada', 'aura_dourada.jpg'], ['vermelha', 'aura_vermelha.jpg'], ['negra', 'aura_negra.png']]) { IMG_AURA[k] = new Image(); IMG_AURA[k].src = 'img/efeitos/' + f; }
function _quadroAura(c, im, q, x0, y0, W, H, camada, modo, alfa) {
  if (!im.complete || !im.naturalWidth) return;
  const fw = 240, fh = 216, sx = (q % 6) * fw, sy = Math.floor(q / 6) * fh;
  c.save(); c.globalCompositeOperation = modo;
  if (camada === 'fundo') { c.globalAlpha = alfa; c.drawImage(im, sx, sy, fw, fh, x0, y0, W, H); }
  else { const k = 0.78; c.globalAlpha = alfa * 0.55; c.drawImage(im, sx, sy + fh * k, fw, fh * (1 - k), x0, y0 + H * k, W, H * (1 - k)); }
  c.restore();
}
function auraRefino12(c, x, y, t, camada, esc = 1, escX = esc, nivel = 'azul') {
  const fw = 240, fh = 216, q = Math.floor(t * 10) % 30;
  const H = 118 * esc, W = 118 * escX * fw / fh, x0 = x - W / 2, y0 = y + 10 * esc - H;
  if (nivel === 'rubronegra') {
    const H2 = H * 1.08, W2 = W * 1.08, x2 = x - W2 / 2, y2 = y + 10 * esc - H2;
    _quadroAura(c, IMG_AURA.negra, q, x2, y2, W2, H2, camada, 'source-over', 1);       // chamas negras
    _quadroAura(c, IMG_AURA.vermelha, (q + 15) % 30, x0, y0, W, H, camada, 'lighter', 0.6); // fogo rubro por dentro
  } else _quadroAura(c, IMG_AURA[nivel] || IMG_AURA.azul, q, x0, y0, W, H, camada, 'lighter', 1);
}
function nivelAura(d) {
  const e = d && d.equip, a = e && e.arma; if (!a) return null;
  const r = a.ref || 0;
  if (r >= 12 && SLOTS.every(s => e[s] && (e[s].ref || 0) >= 12)) return 'rubronegra';
  return r >= 12 ? 'vermelha' : r >= 10 ? 'dourada' : r >= 7 ? 'azul' : null;
}
function temAura12(d) { return !!nivelAura(d); }
function erroDesenhoItem(err, it) {
  const k = String(err && err.message) + (it.jog ? ' [jogador]' : it.e ? ' [inimigo ' + (it.e.def && it.e.def.nome) + ']' : '');
  G.errosDesenho = G.errosDesenho || {}; if (!G.errosDesenho[k]) { G.errosDesenho[k] = 1; console.error('Erro de desenho:', k, err); }
}
function sanearJogador(p) { // valores NaN deixam o boneco invisível (o canvas ignora o desenho)
  for (const k of ['angVis', 'ang', 'passo', 'atkAnim', 'atkDur', 'flash', 'velCapa']) if (p[k] != null && !Number.isFinite(p[k])) p[k] = 0;
}
function desenharJogador(c, p) {
  sanearJogador(p);
  const ex = { ang: p.angVis != null ? p.angVis : p.ang, passo: p.passo, movendo: p.movendo, t: G.tempo, atk: p.atkAnim, combo: p.comboVis || 0, brilho: p.atkAnim, velCapa: p.velCapa || 0 };
  const o = opcoesPersonagem(p.d, ex);
  // fantasmas da investida
  for (const f of (p.fantasmas || [])) {
    c.save(); c.globalAlpha = f.a * 0.45;
    desenharContornado(c, f.x, f.y, 170, a => desenharRig(a, Object.assign({}, o, { ang: f.ang, movendo: true, passo: f.passo })), { tint: 'rgba(120,200,255,0.75)', corContorno: '#60c0ff' });
    c.restore();
  }
  if ((G.opcoes.auto || 0) && !G.zona.def.segura && !p.retorno) {
    const R = raioCaca();
    c.save(); c.strokeStyle = 'rgba(140,230,160,0.18)'; c.lineWidth = 2; c.setLineDash([10, 12]); c.lineDashOffset = -G.tempo * 12;
    c.beginPath(); c.ellipse(p.x, p.y, R, R * 0.62, 0, 0, 6.283); c.stroke(); c.restore();
    const e = p.cacando || p.alvoAuto;
    if (e && !e.morto) { c.save(); c.strokeStyle = p.cacando ? 'rgba(140,230,160,0.9)' : 'rgba(255,120,100,0.95)'; c.lineWidth = 2.2; const r = (e.raio || 14) + 8 + Math.sin(G.tempo * 6) * 2;
      for (let i = 0; i < 4; i++) { const a0 = G.tempo * 1.5 + i * Math.PI / 2; c.beginPath(); c.ellipse(e.x, e.y, r, r * 0.45, 0, a0, a0 + 0.9); c.stroke(); } c.restore(); }
  }
  sombraChao(c, p.x, p.y, 16, 6);
  const T = p.d.traje && TRAJE(p.d.traje);
  if (T && G.qual > 0) desenharAuraTraje(c, p.x, p.y, T.aura, G.tempo);
  const aura = p.buffs.aurora;
  if (aura) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p.x, p.y - 30, 0, p.x, p.y - 30, 60); g.addColorStop(0, 'rgba(255,210,110,0.35)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; circ(c, p.x, p.y - 30, 60); c.restore(); }
  const a12 = nivelAura(p.d), dirA = Math.cos(p.angVis != null ? p.angVis : p.ang) >= 0 ? 1 : -1;
  const xa12 = p.montado ? p.x + dirA * 18 : p.x, ea12 = p.montado ? 1.45 : 1, exA12 = p.montado ? 2.1 : 1; // montado: a chama envolve o herói e a montaria
  if (a12) auraRefino12(c, xa12, p.y, G.tempo, 'fundo', ea12, exA12, a12);
  c.save();
  if (p.buffs.veu) c.globalAlpha = 0.35;
  if (p.montado) desenharMontado(c, p.x, p.y, o, { ang: p.angVis != null ? p.angVis : p.ang, movendo: p.movendo, passo: p.passo }, { flash: p.flash, corContorno: aura ? '#ffcf5a' : (T ? T.contorno : '#0a0710'), brilhoContorno: !!aura || !!(T && T.brilho) }, p.montado);
  else desenharContornado(c, p.x, p.y, 170, a => desenharRig(a, o), { flash: p.flash, corContorno: aura ? '#ffcf5a' : (T ? T.contorno : '#0a0710'), brilhoContorno: !!aura || !!(T && T.brilho) });
  c.restore();
  if (a12) auraRefino12(c, xa12, p.y, G.tempo, 'frente', ea12, exA12, a12);
  if (p.montando) { const k = p.montando.t / p.montando.dur; c.save(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 6; c.beginPath(); c.arc(p.x, p.y - 95, 16, 0, 6.283); c.stroke();
    c.strokeStyle = '#e8c27a'; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y - 95, 16, -Math.PI / 2, -Math.PI / 2 + k * 6.283); c.stroke(); c.font = '15px serif'; c.textAlign = 'center'; c.fillText('🦌', p.x, p.y - 90); c.restore(); }
  if (p.retorno) {
    const k = p.retorno.t / p.retorno.dur, t = G.tempo;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 60); g.addColorStop(0, `rgba(190,140,255,${0.25 + k * 0.35})`); g.addColorStop(1, 'rgba(120,60,220,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, 60, 24, 0, 0, 6.28); c.fill();
    c.strokeStyle = 'rgba(220,190,255,0.9)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; c.beginPath(); c.ellipse(p.x, p.y, 34 + i * 8, 13 + i * 3, 0, a, a + 1.6); c.stroke(); }
    const al = 40 + k * 140, gp = c.createLinearGradient(0, p.y - al, 0, p.y); gp.addColorStop(0, 'rgba(200,160,255,0)'); gp.addColorStop(1, `rgba(200,160,255,${0.15 + k * 0.4})`);
    c.fillStyle = gp; c.fillRect(p.x - 22, p.y - al, 44, al);
    c.restore();
    c.save(); c.translate(p.x, p.y - 92);
    c.fillStyle = 'rgba(8,6,14,0.8)'; rrect(c, -34, -7, 68, 12, 6); c.fill();
    c.fillStyle = '#c8a0ff'; rrect(c, -32, -5, 64 * k, 8, 4); c.fill();
    c.font = '700 11px Inter, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText('🏠 Voltando a Lúmen', 0, -12); c.fillText('🏠 Voltando a Lúmen', 0, -12);
    c.restore();
  }
}
function desenharNPC(c, n) {
  const pp = G.p; const ang = pp ? U.ang(n.x, n.y, pp.x, pp.y) : 0;
  sombraChao(c, n.x, n.y, 16, 6);
  const o = Object.assign({ t: G.tempo + n.x * 0.01, ang, olhos: n.olhos, fasePisca: n.x % 3 }, n, { altura: 1, arma: n.id === 'mira' ? 'arco' : n.id === 'elora' ? 'cajado' : n.id === 'gargula' ? 'machado' : null, armaCor: n.id === 'elora' ? '#ffe080' : n.id === 'gargula' ? '#a8a8b0' : '#d9b26a', armaTipo: n.id === 'gargula' ? 'melee' : 'proj', expressao: 'sereno' });
  desenharContornado(c, n.x, n.y, 170, a => desenharRig(a, o));
}

/* Manequim da vitrine: troca de traje a cada 4s */
function desenharManequim(c, m) {
  const k = Math.floor(G.tempo / 4 + m.i * 4.5) % TRAJES.length, T = TRAJES[k];
  sombraChao(c, m.x, m.y, 15, 5);
  c.fillStyle = '#3a2818'; c.fillRect(m.x - 12, m.y - 3, 24, 5); c.fillStyle = '#ffd34a'; c.fillRect(m.x - 12, m.y - 3, 24, 1.4);
  desenharAuraTraje(c, m.x, m.y, T.aura, G.tempo + m.i, 0.8);
  const o = aplicarTraje(T.id);
  const r = Object.assign({ gen: m.i ? 'f' : 'm', raca: 'humano', fisico: 'atletico', pele: '#c8b8a8', olhos: '#2a2a2a', cabelo: m.i ? 'longo' : 'curto', corCabelo: '#5a4a4a', expressao: 'sereno', ang: m.i ? Math.PI - 0.3 : 0.3, t: G.tempo, movendo: false, altura: 1, fasePisca: 99 }, o);
  desenharContornado(c, m.x, m.y - 4, 170, a => desenharRig(a, r), { corContorno: T.contorno, brilhoContorno: !!T.brilho });
  const fade = Math.min(1, (G.tempo / 4 + m.i * 4.5) % 1 * 8);
  if (fade < 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - fade) * 0.45; c.fillStyle = T.cor[1]; c.beginPath(); c.ellipse(m.x, m.y - 30, 22, 44, 0, 0, 6.283); c.fill(); c.restore(); }
  c.font = 'bold 11px Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(T.nome, m.x, m.y + 18); c.fillStyle = T.cor[1]; c.fillText(T.nome, m.x, m.y + 18);
}

/* ---------- Inimigos ---------- */
/* ===== VARKHOS, o Sol Devorador — Chefe Mundial montado por peças (img/efeitos/varkhos.png) ===== */
const VK_IMG = new Image(); VK_IMG.src = 'img/efeitos/varkhos.png';
const VK_ORDEM = ["capa", "coroa", "juba", "perna_garra", "perna_espada", "tronco", "nucleo", "cabeca", "espada", "braco_espada", "braco_garra", "garra"];
const VK_PECAS = {"capa":{"r":[347,0,336,328],"m":[1.64589,-0.17235,0.17246,1.64636,2.11264,425.18373],"p":[497,393],"pai":"tronco"},"coroa":{"r":[569,341,293,222],"m":[1.63551,0.01676,-0.01658,1.63515,438.87023,-3.70575],"p":[676,179],"pai":"tronco"},"juba":{"r":[308,630,251,160],"m":[1.63731,-0.0285,0.02856,1.63222,583.91514,137.76795],"p":[658,240],"pai":"cabeca"},"perna_garra":{"r":[225,341,175,236],"m":[1.63069,0.01042,-0.01029,1.63556,336.27955,559.96158],"p":[550,611],"pai":"tronco"},"perna_espada":{"r":[402,341,165,229],"m":[1.63833,-0.03223,0.03233,1.63609,677.44485,564.0733],"p":[733,613],"pai":"tronco"},"tronco":{"r":[685,0,277,300],"m":[1.63334,5e-05,0.00011,1.63629,421.29752,197.17943],"p":[643,539],"pai":null},"nucleo":{"r":[725,630,108,108],"m":[1.63216,-0.00455,0.00471,1.63261,626.63998,326.60155],"p":[714,415],"pai":"tronco"},"cabeca":{"r":[172,630,134,166],"m":[1.63226,0.05697,-0.05689,1.63554,577.85114,68.7161],"p":[687,287],"pai":"tronco"},"espada":{"r":[0,0,345,339],"m":[1.66085,-0.00983,0.00999,1.66131,935.71183,447.85921],"p":[1011,564],"pai":"braco_espada"},"braco_espada":{"r":[0,630,170,170],"m":[1.63868,0.04701,-0.04684,1.63912,783.58654,349.87803],"p":[840,378],"pai":"tronco"},"braco_garra":{"r":[561,630,162,158],"m":[1.6274,0.10014,-0.10035,1.63427,278.66624,218.74598],"p":[492,291],"pai":"tronco"},"garra":{"r":[0,341,223,287],"m":[1.63684,-0.03493,0.03501,1.63365,103.67646,25.0468],"p":[247,439],"pai":"braco_garra"}};
function _vkMul(A, B) { return [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]]; }
function _vkLocal(px, py, ang, esc = 1, dx = 0, dy = 0) { // gira/escala em volta do pivô
  const co = Math.cos(ang) * esc, si = Math.sin(ang) * esc;
  return [co, si, -si, co, px - co * px + si * py + dx, py - si * px - co * py + dy];
}
function poseVarkhos(e, t) {
  const mov = !!e.movendo, ph = (e.passo || 0) * 1.0 + (mov ? 0 : 0), atk = e.atkAnim || 0, av = e.acao && e.acao.aviso ? 1 : 0;
  const pe = mov ? Math.sin(ph) : 0, bob = Math.sin(t * 2) * 6 + (mov ? Math.abs(Math.cos(ph)) * -14 : 0);
  // golpe de espada: ergue para trás e corta para frente
  const u = 1 - atk; let gol = 0; if (atk > 0) gol = u < 0.35 ? -1.05 * (u / 0.35) : -1.05 + 1.75 * Math.min(1, (u - 0.35) / 0.3) - (u > 0.65 ? 0.7 * (u - 0.65) / 0.35 : 0);
  return {
    tronco: { a: Math.sin(t * 1.6) * 0.015 + (av ? -0.04 : 0) + gol * 0.05, dy: bob },
    capa: { a: Math.sin(t * 2.2) * 0.05 + (mov ? 0.07 + Math.sin(ph * 2) * 0.03 : 0) },
    coroa: { a: Math.sin(t * 1.3) * 0.035, dy: Math.sin(t * 2.4) * 5 - av * 10 },
    juba: { a: Math.sin(t * 2.6) * 0.07 + (mov ? 0.05 : 0) },
    cabeca: { a: Math.sin(t * 1.9) * 0.035 - av * 0.12 },
    nucleo: { a: 0, esc: 1 + Math.sin(t * 4) * 0.035 + av * 0.12 },
    perna_garra: { a: pe * 0.2 }, perna_espada: { a: -pe * 0.2 },
    braco_espada: { a: Math.sin(t * 1.5) * 0.04 + gol * 0.75 + av * -0.15 },
    espada: { a: Math.sin(t * 1.5 + 0.6) * 0.03 + gol * 0.35 },
    braco_garra: { a: Math.sin(t * 1.7 + 1) * 0.05 + av * 0.3 + (atk > 0 ? -gol * 0.15 : 0) },
    garra: { a: Math.sin(t * 3) * 0.06 + av * 0.25 },
  };
}
/* desenha em unidades do boneco (o chamador já aplicou a escala do chefe) */
function desenharVarkhos(c, e, t, aviso) {
  if (!VK_IMG.complete || !VK_IMG.naturalWidth) return;
  const K = 0.062, vira = Math.cos(e.ang || 0) < 0 ? -1 : 1, pose = poseVarkhos(e, t), W = {};
  c.save(); c.scale(K * vira, K); c.translate(-760, -945);
  for (const k of ['tronco', 'cabeca', 'braco_espada', 'braco_garra', 'capa', 'coroa', 'juba', 'perna_garra', 'perna_espada', 'nucleo', 'espada', 'garra']) {
    const P = VK_PECAS[k], q = pose[k] || { a: 0 };
    const L = _vkLocal(P.p[0], P.p[1], q.a || 0, q.esc || 1, q.dx || 0, q.dy || 0);
    W[k] = P.pai ? _vkMul(W[P.pai], L) : L;
  }
  for (const k of VK_ORDEM) {
    const P = VK_PECAS[k], M = _vkMul(W[k], P.m), r = P.r;
    c.save(); c.transform(M[0], M[1], M[2], M[3], M[4], M[5]); c.drawImage(VK_IMG, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); c.restore();
    if (k === 'nucleo') { // o sol negro pulsa no peito
      const w = W.nucleo, x = w[0] * 714 + w[2] * 415 + w[4], y = w[1] * 714 + w[3] * 415 + w[5], R = 120 * (1 + (aviso ? 0.5 : 0) + Math.sin(t * 4) * 0.08);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, R * 0.35, x, y, R);
      g.addColorStop(0, `rgba(255,170,40,${aviso ? 0.55 : 0.32})`); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 6.283); c.fill(); c.restore();
    }
  }
  c.restore();
}

function desenharInimigo(c, e) {
  const d = e.def, t = G.tempo + e.fase, s = (d.escala || 1) * (e.escalaExtra || 1);
  const aviso = e.acao && e.acao.aviso;
  // aura no chão
  if (e.elite || e.chefe) {
    const cor = e.chefe ? (d.cor2 || '#ff3d7f') : '#ffc94a';
    c.save(); c.globalAlpha = 0.45 + Math.sin(t * 4) * 0.12; c.strokeStyle = cor; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(e.x, e.y, e.raio * 1.6, e.raio * 0.62, 0, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  if (e.eclipsado && !e.chefe && G.qual > 0) { c.save(); const cor2 = G.zona.def.eclipse >= 3 ? '255,200,60' : '255,40,60', pul = 0.5 + Math.sin(t * 3) * 0.2;
    const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.raio * 2.4); g.addColorStop(0, `rgba(${cor2},${0.32 * pul})`); g.addColorStop(1, `rgba(${cor2},0)`); c.fillStyle = g;
    c.beginPath(); c.ellipse(e.x, e.y, e.raio * 2.4, e.raio * 0.95, 0, 0, 6.283); c.fill(); c.restore(); }
  if (e.selo && e.dono && !e.dono.morto && e.dono.escudo) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,211,74,${0.5 + Math.sin(G.tempo * 10 + e.fase) * 0.3})`; c.lineWidth = 3 + Math.sin(G.tempo * 7) * 1.5; c.shadowColor = '#ffd34a'; c.shadowBlur = 12;
    c.beginPath(); c.moveTo(e.x, e.y - 46); c.lineTo(e.dono.x, e.dono.y - 50 * (e.dono.def.escala || 1)); c.stroke(); c.restore(); }
  sombraChao(c, e.x, e.y, e.raio * 1.25 * (d.voa ? 0.8 : 1), e.raio * 0.45, d.voa ? 0.22 : 0.38);
  if (aviso) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(e.x, e.y - 24 * s, 0, e.x, e.y - 24 * s, 34 * s); g.addColorStop(0, 'rgba(255,60,40,0.35)'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; circ(c, e.x, e.y - 24 * s, 34 * s); c.restore(); }
  const tam = d.forma === 'varkhos' ? 105 * s : e.montadoAlce ? 260 : 130 * Math.max(1, s * (d.forma === 'golem' || d.forma === 'demonio' || d.forma === 'anjo' ? 1.15 : 1));
  const alpha = e.alpha != null ? e.alpha : 1;
  c.save(); if (alpha < 1) c.globalAlpha = alpha;
  desenharContornado(c, e.x, e.y - (e.montadoAlce ? 30 : 0), tam, a => { if (e.montadoAlce) a.translate(0, 30); a.scale(s, s); desenharFormaInimigo(a, e, t, aviso); }, {
    flash: e.flash, tint: e.cong > 0 ? 'rgba(140,210,255,0.45)' : e.quebrado > 0 ? 'rgba(255,220,120,0.25)' : null,
    corContorno: e.elite ? '#ffc94a' : e.chefe ? '#1a0610' : '#0a0710', brilhoContorno: e.elite, contorno: e.elite ? 1.8 : 1.5,
  });
  c.restore();
  if (e.furiaDupla) { c.save(); c.globalCompositeOperation = 'lighter'; const R = e.raio * 2 + Math.sin(G.tempo * 9) * 4, cy = e.y - 30 * s;
    const g = c.createRadialGradient(e.x, cy, R * 0.3, e.x, cy, R * 1.4); g.addColorStop(0, 'rgba(255,40,20,0.28)'); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; circ(c, e.x, cy, R * 1.4);
    for (let k = 0; k < 5; k++) { const a = G.tempo * 2 + k * 1.26, x = e.x + Math.cos(a) * R * 0.7; c.fillStyle = 'rgba(255,90,40,0.55)'; c.beginPath(); c.ellipse(x, e.y - 10 - ((G.tempo * 60 + k * 30) % 80), 4, 9, 0, 0, 6.28); c.fill(); }
    c.restore(); }
  if (e.escudo || e.transicao > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const R = e.raio * 2.3 + Math.sin(G.tempo * 4) * 3, cy = e.y - 40 * s;
    const g = c.createRadialGradient(e.x, cy, R * 0.6, e.x, cy, R); g.addColorStop(0, 'rgba(255,211,74,0)'); g.addColorStop(0.85, `rgba(255,211,74,${e.escudo ? 0.25 : 0.4})`); g.addColorStop(1, 'rgba(255,240,176,0)');
    c.fillStyle = g; circ(c, e.x, cy, R); c.strokeStyle = 'rgba(255,230,150,0.55)'; c.lineWidth = 1.5;
    for (let k = 0; k < 6; k++) { const a = G.tempo * 0.8 + k * 1.047; c.beginPath(); c.arc(e.x, cy, R * 0.92, a, a + 0.6); c.stroke(); } c.restore(); }
  // barra de vida / postura
  if (!e.chefe && (e.hp < e.hpMax || e.elite) && d.ai !== 'dummy') {
    const w = 38 * Math.min(1.6, s), yy = e.y - 66 * s - (d.voa ? 14 : 0);
    c.fillStyle = 'rgba(0,0,0,0.65)'; rrect(c, e.x - w / 2 - 1.5, yy - 1.5, w + 3, 7, 2); c.fill();
    c.fillStyle = e.elite ? '#ffb030' : '#e0303a'; c.fillRect(e.x - w / 2, yy, w * Math.max(0, e.hp / e.hpMax), 4);
    if (e.poiseMax) { c.fillStyle = e.quebrado > 0 ? '#fff' : '#ffd34a'; c.fillRect(e.x - w / 2, yy + 4.3, w * (e.quebrado > 0 ? 1 : e.poise / e.poiseMax), 1.4); }
    if (e.elite) { c.font = '600 12px Marcellus, Cinzel, Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#ffc94a'; c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText(e.nome, e.x, yy - 6); c.fillText(e.nome, e.x, yy - 6); }
  }
  if (e.atord > 0 || e.raiz > 0 || e.quebrado > 0) { c.fillStyle = '#ffe060'; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; circ(c, e.x + Math.cos(a) * 11, e.y - 68 * s + Math.sin(a) * 3.5, 2.2); } }
}

function desenharFormaInimigo(c, e, t, aviso) {
  if (e.def.forma === 'varkhos') return desenharVarkhos(c, e, t, aviso);
  const d = e.def, mov = e.movendo, ang = e.ang;
  const base = { ang, passo: e.passo, movendo: mov, t, atk: e.atkAnim, arco: 1.9, armaTipo: 'melee', combo: 1, fasePisca: e.fase };
  switch (d.forma) {
    case 'esqueleto':
      desenharRig(c, Object.assign(base, { modo: 'osso', gen: 'm', fisico: 'esbelto', roupa: d.chefe || e.chefe ? '#3a1a22' : (d.cor === '#bfe3ff' ? '#2a3a5a' : '#3a2a22'), arma: d.arma, armaCor: d.cor === '#bfe3ff' ? '#bfe8ff' : '#a8a49a', armaTipo: d.arma === 'arco' ? 'proj' : 'melee', olhosBrilho: aviso ? '#ff2020' : d.cor === '#bfe3ff' ? '#7fd8ff' : '#ff5030', coroa: d.coroa, escudo: e.tipo === 'guardaOssuario' ? '#5a4a3a' : null }));
      break;
    case 'boneco': {
      c.fillStyle = gradH(c, -4, 4, '#3a2416', '#6a4a2a'); c.fillRect(-3, -54, 6, 54);
      c.fillStyle = gradH(c, -14, 14, '#8a6a40', '#c8a870'); elipse(c, 0, -36, 13, 17); c.fillRect(-26, -46, 52, 6);
      c.fillStyle = '#d0b080'; circ(c, 0, -60, 10.5);
      c.strokeStyle = '#a02020'; c.lineWidth = 2; for (const r of [8, 4]) { c.beginPath(); c.arc(0, -36, r, 0, 6.28); c.stroke(); } c.fillStyle = '#a02020'; circ(c, 0, -36, 1.6);
      c.strokeStyle = '#5a4020'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-12 + i * 6, -52); c.lineTo(-10 + i * 6, -48); c.stroke(); }
      break;
    }
    case 'morcego': {
      const bat = Math.sin(t * 22) * 0.65, yy = -30 + Math.sin(t * 3) * 4;
      c.fillStyle = gradV(c, yy - 12, yy + 10, U.shade(d.cor, 0.2), U.shade(d.cor, -0.4));
      for (const l of [1, -1]) { c.save(); c.translate(0, yy); c.scale(l, 1); c.rotate(bat); poli(c, [0, -2, 24, -14, 20, -2, 29, 3, 16, 6, 11, 2]); c.strokeStyle = U.shade(d.cor, -0.5); c.lineWidth = 0.8; c.beginPath(); c.moveTo(2, -1); c.lineTo(24, -14); c.moveTo(2, 0); c.lineTo(20, -2); c.stroke(); c.restore(); }
      elipse(c, 0, yy, 7, 8.5); poli(c, [-5, yy - 6, -4, yy - 14, -1, yy - 7]); poli(c, [5, yy - 6, 4, yy - 14, 1, yy - 7]);
      c.fillStyle = aviso ? '#ffffff' : '#ff3030'; circ(c, -2.6, yy - 2, 1.7); circ(c, 2.6, yy - 2, 1.7);
      c.fillStyle = '#fff'; poli(c, [-1.6, yy + 3, -1, yy + 5.5, -0.4, yy + 3]); poli(c, [1.6, yy + 3, 1, yy + 5.5, 0.4, yy + 3]);
      break;
    }
    case 'lobo': {
      const dir = Math.cos(ang) >= 0 ? 1 : -1, pp = mov ? Math.sin(e.passo * 1.5) * 5 : 0;
      c.save(); c.scale(dir, 1);
      const cl = U.shade(d.cor, 0.25), es = U.shade(d.cor, -0.35);
      membro(c, -12, -14, -13 + pp * 0.6, -1, 4, es); membro(c, 9, -14, 10 - pp * 0.6, -1, 4, es);
      c.fillStyle = gradV(c, -28, -8, cl, es); c.beginPath(); c.ellipse(0, -18, 18, 9, -0.05, 0, Math.PI * 2); c.fill();
      c.fillStyle = cl; for (let i = 0; i < 5; i++) poli(c, [-12 + i * 5, -25, -9 + i * 5, -30 - (i % 2) * 2, -6 + i * 5, -25]);
      membro(c, -10, -14, -11 - pp * 0.6, -1, 4.4, d.cor); membro(c, 11, -14, 12 + pp * 0.6, -1, 4.4, d.cor);
      c.fillStyle = gradV(c, -22, -8, cl, es); c.beginPath(); c.moveTo(-16, -21); c.quadraticCurveTo(-32, -30 + Math.sin(t * 6) * 3, -30, -14); c.lineTo(-17, -15); c.fill();
      c.fillStyle = gradV(c, -34, -16, cl, d.cor); c.beginPath(); c.ellipse(17, -26, 9, 8, -0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = d.cor; poli(c, [21, -29, 33, -24, 32, -20, 21, -20]);
      c.fillStyle = es; poli(c, [12, -32, 13, -42, 18, -32]); poli(c, [17, -32, 21, -41, 23, -31]);
      c.fillStyle = '#120c0c'; circ(c, 33, -23, 1.6);
      c.fillStyle = aviso ? '#ff2020' : '#ffd040'; c.shadowColor = c.fillStyle; c.shadowBlur = 6; elipse(c, 21, -28, 1.8, 1.4); c.shadowBlur = 0;
      if (e.atkAnim > 0) { c.fillStyle = '#7a1a1a'; poli(c, [22, -21, 33, -21, 30, -16]); c.fillStyle = '#fff'; poli(c, [24, -21, 25.5, -18, 27, -21]); poli(c, [28, -21, 29.5, -18, 31, -21]); }
      c.restore();
      break;
    }
    case 'espectro': {
      const yy = -26 + Math.sin(t * 2.5) * 4;
      const g = c.createLinearGradient(0, yy - 28, 0, yy + 24); g.addColorStop(0, U.shade(d.cor, 0.3)); g.addColorStop(0.6, U.rgba(d.cor, 0.75)); g.addColorStop(1, U.rgba(d.cor, 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(-13, yy);
      c.quadraticCurveTo(-15, yy - 28, 0, yy - 28); c.quadraticCurveTo(15, yy - 28, 13, yy);
      for (let i = 0; i <= 5; i++) c.lineTo(13 - i * 5.2, yy + 20 + Math.sin(t * 6 + i) * 4);
      c.closePath(); c.fill();
      membro(c, 10, yy - 12, 20 + Math.cos(ang) * 4, yy - 4 + (e.atkAnim > 0 ? -8 : 0), 3, U.rgba(d.cor, 0.8), 'rgba(0,0,0,0.2)');
      c.fillStyle = d.cor2 || '#08060e'; elipse(c, -4, yy - 15, 3, 4.5); elipse(c, 5, yy - 15, 3, 4.5);
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = aviso ? '#ff4040' : U.shade(d.cor, 0.5); circ(c, -4, yy - 15, 1.3); circ(c, 5, yy - 15, 1.3); c.restore();
      c.fillStyle = '#08060e'; elipse(c, 0.5, yy - 7, 2.2, 3);
      break;
    }
    case 'golem': {
      const pp = mov ? Math.sin(e.passo) * 3 : 0, cl = U.shade(d.cor, 0.3), es = U.shade(d.cor, -0.35);
      const bloco = (x, y, w, h, r) => { c.fillStyle = gradH(c, x, x + w, es, cl); rrect(c, x, y, w, h, r); c.fill(); c.strokeStyle = U.shade(d.cor, -0.55); c.lineWidth = 1; c.stroke(); };
      bloco(-15, -18 + pp, 11, 18, 3); bloco(4, -18 - pp, 11, 18, 3);
      bloco(-20, -50, 40, 34, 7);
      c.strokeStyle = U.shade(d.cor, -0.5); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, -45); c.lineTo(-4, -34); c.lineTo(-12, -24); c.moveTo(8, -48); c.lineTo(12, -38); c.stroke();
      const braco = e.atkAnim > 0 ? -18 : Math.sin(t * 2) * 1.5;
      bloco(-33, -48 + braco, 13, 32, 5); bloco(20, -48 + braco, 13, 32, 5);
      bloco(-11, -64, 22, 17, 5);
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = aviso ? '#ff4040' : '#d8f4ff'; c.shadowColor = c.fillStyle; c.shadowBlur = 12;
      c.fillRect(-6, -58, 4, 3); c.fillRect(2, -58, 4, 3);
      c.beginPath(); c.moveTo(0, -42); c.lineTo(5, -34); c.lineTo(0, -26); c.lineTo(-5, -34); c.fill(); c.restore();
      if (d.cor2) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = d.cor2; c.shadowColor = d.cor2; c.shadowBlur = 8; c.lineWidth = 1.8; c.globalAlpha *= 0.75 + Math.sin(t * 3) * 0.25;
        c.beginPath(); c.moveTo(-10, -45); c.lineTo(-4, -34); c.lineTo(-12, -24); c.moveTo(8, -48); c.lineTo(12, -38); c.lineTo(6, -28); c.moveTo(-27, -44); c.lineTo(-25, -30); c.moveTo(26, -44); c.lineTo(27, -28); c.stroke(); c.restore();
        if (d.cor === '#7ac8f0') { c.fillStyle = '#e8d0ff'; poli(c, [-16, -50, -12, -64, -8, -50]); poli(c, [6, -50, 11, -66, 14, -50]); poli(c, [-30, -48, -27, -58, -24, -48]); } }
      if (d.cor === '#9ccbe8' || d.cor === '#8fb8d8') { c.fillStyle = '#e8f6ff'; poli(c, [-16, -50, -12, -60, -8, -50]); poli(c, [6, -50, 11, -62, 14, -50]); }
      break;
    }
    case 'carnical':
      desenharRig(c, Object.assign(base, { gen: 'm', fisico: 'esbelto', pele: d.cor, roupa: U.shade(d.cor, -0.5), roupa2: '#2a2a1a', cabelo: 'raspado', corCabelo: '#1a1a10', olhos: '#e0ff40', olhosBrilho: '#c0ff40', expressao: 'feroz', marca: 'cicatriz', capa: null }));
      c.strokeStyle = '#efe6d6'; c.lineWidth = 1.4; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(Math.cos(ang) >= 0 ? 15 : -15, -26 + i * 3); c.lineTo(Math.cos(ang) >= 0 ? 21 : -21, -24 + i * 3); c.stroke(); }
      break;
    case 'sapo': {
      const pulo = mov ? Math.abs(Math.sin(e.passo)) * 7 : 0, yy = -pulo, cl = U.shade(d.cor, 0.3), es = U.shade(d.cor, -0.35);
      c.fillStyle = es; elipse(c, -13, yy - 4, 7, 4); elipse(c, 13, yy - 4, 7, 4);
      c.fillStyle = gradV(c, yy - 26, yy, cl, es); elipse(c, 0, yy - 13, 17, 13);
      c.fillStyle = '#d8ec90'; elipse(c, 0, yy - 7, 11, 6.5);
      c.fillStyle = cl; circ(c, -7, yy - 24, 5.5); circ(c, 7, yy - 24, 5.5);
      c.fillStyle = aviso ? '#ff3030' : '#f4e040'; circ(c, -7, yy - 24, 3.4); circ(c, 7, yy - 24, 3.4);
      c.fillStyle = '#000'; c.fillRect(-8, yy - 25, 2, 3.2); c.fillRect(6, yy - 25, 2, 3.2);
      c.fillStyle = U.shade(d.cor, 0.5); for (let i = 0; i < 5; i++) circ(c, -9 + i * 4.5, yy - 17 + (i % 2) * 2, 1.6);
      break;
    }
    case 'bruxa':
      desenharRig(c, Object.assign(base, { gen: 'f', fisico: 'esbelto', pele: d.capuz ? '#c8c0d0' : '#a8b890', roupa: d.cor, roupa2: d.cor2, capa: U.shade(d.cor, -0.3), capaEstilo: 'rasgada', capuz: d.capuz, chapeu: d.capuz ? null : U.shade(d.cor, -0.35),
        arma: 'cajado', armaCor: d.cor2 || '#9be04a', armaTipo: 'proj', brilho: aviso ? 1 : 0.3, olhos: d.cor2, olhosBrilho: d.cor2, cabelo: 'longoOndulado', corCabelo: '#2a2a2a', coroa: d.coroa, expressao: 'feroz' }));
      break;
    case 'limo': {
      if (d.voa) { // água-viva: flutua com tentáculos
        c.translate(0, -18 + Math.sin(t * 2) * 4);
        c.strokeStyle = U.rgba(d.cor, 0.7); c.lineWidth = 1.8; c.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const x = -12 + i * 4.8; c.beginPath(); c.moveTo(x, -4); c.quadraticCurveTo(x + Math.sin(t * 4 + i) * 5, 10, x + Math.sin(t * 3 + i) * 4, 22); c.stroke(); }
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = U.rgba(d.cor, 0.25); circ(c, 0, -12, 20); c.restore();
      }
      const w = Math.sin(t * 5) * 2.2;
      c.globalAlpha *= 0.9;
      c.fillStyle = gradV(c, -26, 0, U.shade(d.cor, 0.35), U.shade(d.cor, -0.3));
      c.beginPath(); c.ellipse(0, -11, 17 + w, 13 - w, 0, Math.PI, 0); c.lineTo(17 + w, -2); c.quadraticCurveTo(0, 2, -17 - w, -2); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.4)'; elipse(c, -6, -17, 4.5, 2.6);
      c.fillStyle = U.rgba(U.shade(d.cor, -0.5), 0.5); circ(c, 4, -8, 3); circ(c, -5, -5, 2);
      c.fillStyle = '#10200a'; circ(c, -4, -12, 2.2); circ(c, 5, -12, 2.2); c.fillStyle = '#fff'; circ(c, -3.4, -12.8, 0.7); circ(c, 5.6, -12.8, 0.7);
      break;
    }
    case 'domador': {
      const cav = Object.assign({}, base, { modo: 'armadura', gen: 'm', fisico: 'robusto', roupa: '#2a2236', roupa2: '#c060ff', capa: '#3a1a4a', capaEstilo: 'rasgada', arma: 'machado', armaCor: '#b0a8c8', armaTier: 4,
        peito: { cor: '#3a3048', trim: '#c060ff', tier: 4 }, elmo: { cor: '#2a2236', trim: '#c060ff', tier: 4 }, botas: '#1a1422', luvas: '#2a2236', olhos: '#d090ff', olhosBrilho: '#d090ff' });
      if (e.montadoAlce) { c.translate(0, 30); const sela = desenharAlce(c, { ang, movendo: mov, passo: e.passo, t, corrompido: true }); c.translate(sela.x, sela.y + 24); desenharRig(c, Object.assign(cav, { movendo: false, passo: 0 })); }
      else desenharRig(c, cav);
      break;
    }
    case 'cavaleiro':
      desenharRig(c, Object.assign(base, { modo: 'armadura', gen: 'm', fisico: 'robusto', roupa: d.cor, roupa2: d.cor2, capa: d.cor2, capaEstilo: 'rasgada', arma: 'espada', armaCor: d.cor2 === '#ffffff' ? '#fff0b0' : '#a8aeb8', armaTier: 3,
        peito: { cor: U.shade(d.cor, 0.15), trim: d.cor2, tier: 4 }, elmo: { cor: U.shade(d.cor, 0.15), trim: d.cor2, tier: 3 }, escudo: U.shade(d.cor, -0.15), botas: U.shade(d.cor, -0.2), luvas: U.shade(d.cor, 0.1) }));
      break;
    case 'demonio':
      desenharRig(c, Object.assign(base, { gen: 'm', fisico: 'robusto', pele: d.cor, roupa: U.shade(d.cor, -0.5), roupa2: '#1a0a0a', chifres: true, asas: 'demonio', corAsas: U.shade(d.cor, -0.45),
        olhos: d.cor2, olhosBrilho: d.cor2, cabelo: 'raspado', corCabelo: '#000', arma: e.chefe ? 'machado' : null, armaCor: d.cor2, expressao: 'feroz', marca: 'runas', raca: 'eclipsado' }));
      break;
    case 'olho': {
      const yy = -32 + Math.sin(t * 2) * 5;
      c.strokeStyle = U.shade(d.cor, -0.3); c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-8 + i * 4, yy + 9); c.quadraticCurveTo(-10 + i * 5 + Math.sin(t * 4 + i) * 6, yy + 21, -8 + i * 4 + Math.sin(t * 3 + i) * 5, yy + 30); c.stroke(); }
      c.fillStyle = gradH(c, -16, 16, '#c8c0c8', '#fbf6fb'); circ(c, 0, yy, 16);
      c.strokeStyle = 'rgba(170,30,50,0.45)'; c.lineWidth = 0.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-15 + i * 2, yy - 6 + i * 4); c.lineTo(-8 + i, yy - 3 + i * 2); c.stroke(); }
      const ox = Math.cos(ang) * 5.5, oy = Math.sin(ang) * 4.5;
      c.fillStyle = aviso ? '#ff3030' : d.cor; c.shadowColor = d.cor; c.shadowBlur = 10; circ(c, ox, yy + oy, 7.5); c.shadowBlur = 0;
      c.fillStyle = '#000'; elipse(c, ox * 1.2, yy + oy * 1.2, 2.2, 5.5); c.fillStyle = '#fff'; circ(c, ox - 2.5, yy + oy - 3, 1.5);
      break;
    }
    case 'selo': {
      const yy = -30 + Math.sin(t * 2) * 4;
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, yy, 0, 0, yy, 34); g.addColorStop(0, 'rgba(255,220,120,0.6)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; circ(c, 0, yy, 34); c.restore();
      c.fillStyle = gradH(c, -10, 10, '#a07a1a', '#fff0b0'); poli(c, [0, yy - 30, 10, yy - 4, 0, yy + 22, -10, yy - 4]);
      c.fillStyle = 'rgba(255,255,255,0.6)'; poli(c, [0, yy - 30, 3, yy - 4, 0, yy + 22, -2, yy - 4]);
      c.strokeStyle = aviso ? '#ff4040' : '#ffd34a'; c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.09; c.beginPath(); c.ellipse(0, yy, 18, 6, 0, a, a + 1.2); c.stroke(); }
      c.fillStyle = '#3a2a08'; elipse(c, 0, 0, 12, 4);
      break;
    }
    case 'sol': { // Eclipsar, o Sol Negro
      const yy = -46 + Math.sin(t * 1.5) * 4;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + t * 0.4, L = 30 + Math.sin(t * 4 + k * 1.7) * 7; c.fillStyle = `rgba(255,${180 + (k % 3) * 25},60,0.55)`;
        poli(c, [Math.cos(a - 0.14) * 22, yy + Math.sin(a - 0.14) * 22, Math.cos(a) * L, yy + Math.sin(a) * L, Math.cos(a + 0.14) * 22, yy + Math.sin(a + 0.14) * 22]); }
      const g = c.createRadialGradient(0, yy, 18, 0, yy, 40); g.addColorStop(0, 'rgba(255,240,176,0.9)'); g.addColorStop(1, 'rgba(255,180,40,0)'); c.fillStyle = g; circ(c, 0, yy, 40); c.restore();
      c.fillStyle = '#050402'; circ(c, 0, yy, 21); c.strokeStyle = '#fff0b0'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, yy, 21, 0, 6.283); c.stroke();
      const ox = Math.cos(e.ang) * 6, oy = Math.sin(e.ang) * 4; c.fillStyle = aviso ? '#ff3030' : '#ffd34a'; c.shadowColor = c.fillStyle; c.shadowBlur = 10; elipse(c, ox, yy + oy, 7, 3.4); c.shadowBlur = 0; c.fillStyle = '#000'; elipse(c, ox, yy + oy, 1.6, 3);
      for (let k = 0; k < 4; k++) { const a = t * 1.3 + k * 1.57; c.fillStyle = gradV(c, -8, 8, '#2a2010', '#0a0804'); c.save(); c.translate(Math.cos(a) * 34, yy + Math.sin(a) * 14); c.rotate(a); poli(c, [-6, 0, 0, -9, 6, 0, 0, 9]); c.strokeStyle = '#ffd34a'; c.lineWidth = 0.8; c.stroke(); c.restore(); }
      break;
    }
    case 'mumia': {
      const o = Object.assign(base, { gen: 'm', fisico: 'esbelto', pele: d.cor, roupa: U.shade(d.cor, -0.12), roupa2: U.shade(d.cor, -0.3), calca: U.shade(d.cor, -0.08), cabelo: 'raspado', corCabelo: d.cor,
        olhos: d.cor2, olhosBrilho: d.cor2, expressao: 'feroz', mascara: U.shade(d.cor, -0.06), luvas: d.cor, botas: U.shade(d.cor, -0.15), coroa: d.coroa, capa: d.coroa ? '#1a6a5a' : null, capaEstilo: 'rasgada',
        arma: e.chefe ? 'cajado' : null, armaCor: d.cor2, armaTipo: 'proj', brilho: aviso ? 1 : 0.4 });
      desenharRig(c, o);
      // faixas de linho
      const dir = Math.cos(ang) >= 0 ? 1 : -1; c.save(); c.scale(dir, 1);
      c.strokeStyle = U.rgba(U.shade(d.cor, -0.45), 0.55); c.lineWidth = 0.9;
      for (let i = 0; i < 6; i++) { const y = -46 + i * 4.2; c.beginPath(); c.moveTo(-7, y); c.lineTo(7, y + 2); c.stroke(); }
      c.strokeStyle = U.rgba(d.cor, 0.9); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, -24); c.quadraticCurveTo(-12 - Math.sin(t * 3) * 3, -16, -9 - Math.sin(t * 3) * 5, -8); c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = aviso ? '#ff4040' : d.cor2; c.shadowColor = c.fillStyle; c.shadowBlur = 8; circ(c, 5.6, -57, 1.4); circ(c, 9.8, -57, 1.2); c.restore();
      c.restore();
      break;
    }
    case 'escorpiao': {
      const dir = Math.cos(ang) >= 0 ? 1 : -1, cl = U.shade(d.cor, 0.3), es = U.shade(d.cor, -0.4);
      c.save(); c.scale(dir, 1);
      // patas
      c.strokeStyle = es; c.lineWidth = 2.2; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const x = -12 + i * 7, f = mov ? Math.sin(e.passo * 2 + i * 1.6) * 3 : 0;
        c.beginPath(); c.moveTo(x, -10); c.lineTo(x - 5 + f, -16); c.lineTo(x - 9 + f, -1); c.stroke(); }
      // cauda curvada com ferrão
      const ataque = e.atkAnim > 0 ? 1 : 0, sw = Math.sin(t * 3) * 2;
      c.lineWidth = 6; c.strokeStyle = es;
      const segs = [[-16, -14], [-26, -22], [-30, -36], [-24, -48 - ataque * 4], [-12 + ataque * 10, -54 - ataque * 2]];
      c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = es; c.beginPath(); c.moveTo(-10, -12); segs.forEach(([x, y], i) => c.lineTo(x + (i > 2 ? sw : 0), y)); c.stroke();
      for (let i = 0; i < segs.length; i++) { const [x, y] = segs[i]; c.fillStyle = gradV(c, y - 6, y + 6, cl, d.cor); circ(c, x + (i > 2 ? sw : 0), y, 6.2 - i * 0.6); }
      c.fillStyle = d.cor2 || '#9aff40'; c.shadowColor = c.fillStyle; c.shadowBlur = 8; const [sx, sy] = segs[4];
      poli(c, [sx + 3 + sw, sy - 2, sx + 14 + sw + ataque * 4, sy + 4 + ataque * 6, sx + 3 + sw, sy + 5]); c.shadowBlur = 0;
      // corpo
      c.fillStyle = gradV(c, -22, -4, cl, es); c.beginPath(); c.ellipse(0, -12, 18, 8, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = U.rgba(es, 0.8); c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 6, -19); c.lineTo(i * 6, -5); c.stroke(); }
      // pinças
      const pin = e.atkAnim > 0 ? 0.6 : Math.sin(t * 4) * 0.12;
      for (const [yo, k] of [[-4, 1], [-12, 0.85]]) {
        c.save(); c.translate(15, -12 + yo * 0.3); c.scale(k, k);
        membro(c, 0, 0, 10, -6, 4, d.cor); c.fillStyle = gradH(c, 8, 26, d.cor, cl);
        c.save(); c.translate(10, -6); c.rotate(-pin); elipse(c, 8, -2, 9, 4); c.restore(); c.save(); c.translate(10, -6); c.rotate(pin * 0.6); elipse(c, 8, 3, 8, 2.6); c.restore();
        c.restore();
      }
      c.fillStyle = aviso ? '#ff3030' : '#ffe040'; circ(c, 13, -16, 1.6); circ(c, 9, -17, 1.4);
      c.restore();
      break;
    }
    case 'serpente': {
      const dir = Math.cos(ang) >= 0 ? 1 : -1, cl = U.shade(d.cor, 0.3), es = U.shade(d.cor, -0.4);
      c.save(); c.scale(dir, 1);
      const ond = mov ? e.passo * 2 : t * 1.5, bote = e.atkAnim > 0 ? Math.sin((1 - e.atkAnim) * Math.PI) * 10 : 0;
      // corpo ondulado no chão
      const pts = []; for (let i = 0; i <= 12; i++) { const x = 6 - i * 3.6; pts.push([x, -4 + Math.sin(ond - i * 0.7) * 4]); }
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = es; c.lineWidth = 11; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      c.strokeStyle = d.cor; c.lineWidth = 8.5; c.stroke();
      c.strokeStyle = U.rgba(d.cor2 || cl, 0.55); c.lineWidth = 2; c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]);
      // pescoço erguido
      const hx = 14 + bote, hy = -34 - Math.sin(t * 2) * 2 + bote * 0.3;
      c.strokeStyle = es; c.lineWidth = 10; c.beginPath(); c.moveTo(6, -4); c.quadraticCurveTo(4, -22, hx - 4, hy + 4); c.stroke();
      c.strokeStyle = d.cor; c.lineWidth = 7.5; c.stroke();
      c.strokeStyle = U.shade(d.cor2 || cl, 0.2); c.lineWidth = 3; c.beginPath(); c.moveTo(8.5, -6); c.quadraticCurveTo(7.5, -22, hx - 2, hy + 6); c.stroke();
      if (d.capuzCobra) { c.fillStyle = gradH(c, hx - 16, hx + 4, es, d.cor); c.beginPath(); c.ellipse(hx - 5, hy + 2, 9, 13, -0.15, 0, Math.PI * 2); c.fill();
        c.fillStyle = U.rgba(d.cor2 || '#fff', 0.7); poli(c, [hx - 7, hy - 6, hx - 4, hy + 2, hx - 7, hy + 10, hx - 10, hy + 2]); }
      // cabeça
      c.fillStyle = gradV(c, hy - 6, hy + 4, cl, d.cor); c.beginPath(); c.ellipse(hx + 3, hy, 8, 5.5, 0.15, 0, Math.PI * 2); c.fill();
      c.fillStyle = aviso ? '#ff3030' : (d.cor2 || '#ffe040'); c.shadowColor = c.fillStyle; c.shadowBlur = 6; elipse(c, hx + 5, hy - 2, 1.8, 1.4); c.shadowBlur = 0;
      if (e.atkAnim > 0) { c.fillStyle = '#5a0a1a'; poli(c, [hx + 6, hy + 2, hx + 13, hy + 1, hx + 11, hy + 6]); c.fillStyle = '#fff'; poli(c, [hx + 8, hy + 2, hx + 9, hy + 5, hx + 10, hy + 2]); }
      else { c.strokeStyle = '#ff3d5a'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx + 10, hy + 1); c.lineTo(hx + 15, hy + 1 + Math.sin(t * 12) * 1.5); c.stroke(); }
      if (d.coroa) { c.fillStyle = '#ffd34a'; poli(c, [hx - 2, hy - 5, hx - 1, hy - 11, hx + 2, hy - 6, hx + 4, hy - 12, hx + 6, hy - 6, hx + 8, hy - 10, hx + 8, hy - 4]); }
      c.restore();
      break;
    }
    case 'anjo':
      c.translate(0, -10 + Math.sin(t * 2) * 3);
      desenharRig(c, Object.assign(base, { gen: 'f', fisico: 'esbelto', pele: parseInt(d.cor.slice(1, 3), 16) < 60 ? '#c8bcc4' : '#f2e4d6', roupa: d.cor, roupa2: d.cor2, capa: U.shade(d.cor, -0.1), capaEstilo: parseInt(d.cor.slice(1, 3), 16) < 60 ? 'rasgada' : 'longa', movendo: false, asas: parseInt(d.cor.slice(1, 3), 16) < 60 ? 'demonio' : 'anjo', corAsas: parseInt(d.cor.slice(1, 3), 16) < 60 ? '#140a10' : U.shade(d.cor, 0.3), aureola: parseInt(d.cor.slice(1, 3), 16) >= 60, coroa: d.coroa || (e.chefe && parseInt(d.cor.slice(1, 3), 16) < 60),
        olhos: d.cor2, olhosBrilho: d.cor2, cabelo: 'longoOndulado', corCabelo: parseInt(d.cor.slice(1, 3), 16) < 60 ? '#140a10' : '#f0e0a0', arma: e.chefe ? 'espada' : 'cajado', armaCor: d.cor2, armaTier: 5, armaTipo: e.chefe ? 'melee' : 'proj', expressao: 'sereno', peito: e.chefe ? { cor: '#efe6cf', trim: '#ffd34a', tier: 5 } : null }));
      break;
  }
}

/* ---------- Projéteis (com bloom) ---------- */
function desenharProj(c, p) {
  c.save(); c.translate(p.x, p.y - (p.altura || 18));
  const a = Math.atan2(p.vy, p.vx);
  c.save(); c.globalCompositeOperation = 'lighter';
  const rg = (p.tipo === 'flecha' ? 14 : p.raio * 4);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rg); g.addColorStop(0, U.rgba(p.cor, p.tipo === 'flecha' ? 0.25 : 0.55)); g.addColorStop(1, U.rgba(p.cor, 0));
  c.fillStyle = g; circ(c, 0, 0, rg); c.restore();
  switch (p.tipo) {
    case 'flecha': case 'flechaGrande': {
      c.rotate(a); const L = p.tipo === 'flechaGrande' ? 32 : 22;
      c.strokeStyle = U.rgba(p.cor, 0.35); c.lineWidth = p.tipo === 'flechaGrande' ? 6 : 3; c.beginPath(); c.moveTo(-L - 26, 0); c.lineTo(-L, 0); c.stroke();
      c.strokeStyle = '#8a6a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, 0); c.stroke();
      c.fillStyle = p.cor; poli(c, [0, -3.5, 8, 0, 0, 3.5]);
      c.fillStyle = '#eee'; poli(c, [-L, 0, -L - 5, -3.5, -L + 3, 0, -L - 5, 3.5]);
      break;
    }
    case 'lamina':
      c.rotate(a); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = U.rgba(p.cor, 0.9);
      c.beginPath(); c.arc(0, 0, p.raio, -1.2, 1.2); c.arc(-p.raio * 0.45, 0, p.raio * 0.8, 1.1, -1.1, true); c.fill(); c.restore();
      break;
    default: {
      const r = p.raio;
      c.rotate(a);
      c.fillStyle = U.rgba(p.cor, 0.45); c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(-r * 4, 0, 0, r); c.fill();
      const g2 = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.4); g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.45, U.shade(p.cor, 0.3)); g2.addColorStop(1, U.rgba(p.cor, 0));
      c.fillStyle = g2; circ(c, 0, 0, r * 1.4);
    }
  }
  c.restore();
}

/* ---------- Partículas ---------- */
function particula(x, y, o = {}) {
  if (G.particulas.length > 900) return;
  const p = Object.assign({ x, y, z: 10, vx: U.rand(-60, 60), vy: U.rand(-60, 60), vz: U.rand(40, 140), vida: U.rand(0.3, 0.7), cor: '#fff', tam: U.rand(1.5, 3.5), grav: 300, brilho: false }, o);
  p.max = p.vida; G.particulas.push(p);
}
function explosaoParticulas(x, y, cor, n = 14, vel = 160, o = {}) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = U.rand(vel * 0.3, vel); particula(x, y, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, cor }, o)); }
}
function faiscas(x, y, cor, n = 8, ang = null) {
  for (let i = 0; i < n; i++) { const a = ang == null ? Math.random() * 6.28 : ang + U.rand(-0.7, 0.7), v = U.rand(150, 380); particula(x, y, { z: 22, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: U.rand(20, 120), cor, vida: U.rand(0.15, 0.35), tam: 2, grav: 500, risco: true, brilho: true }); }
}
function atualizarParticulas(dt) {
  const ps = G.particulas;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.vida -= dt; if (p.vida <= 0) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.grav * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.6; p.vy *= 0.6; }
  }
}
function desenharParticulas(c) {
  const brilhos = [];
  for (const p of G.particulas) {
    if (p.brilho) { brilhos.push(p); continue; }
    const vida = p.vida / p.max;
    if (p.fumaca) { c.globalAlpha = Math.min(1, vida * 1.2) * 0.55; c.fillStyle = p.cor; circ(c, p.x, p.y - p.z, p.tam + (1 - vida) * (p.cresce || 10)); continue; }
    c.globalAlpha = Math.min(1, vida * 1.5); c.fillStyle = p.cor;
    if (p.osso) { c.save(); c.translate(p.x, p.y - p.z); c.rotate(p.vida * 14); c.fillRect(-5, -1.2, 10, 2.4); circ(c, -5, 0, 1.6); circ(c, 5, 0, 1.6); c.restore(); continue; }
    c.fillRect(p.x - p.tam / 2, p.y - p.z - p.tam / 2, p.tam, p.tam);
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of brilhos) {
    c.globalAlpha = Math.min(1, p.vida / p.max * 1.5);
    if (p.risco) { c.strokeStyle = p.cor; c.lineWidth = p.tam; c.beginPath(); c.moveTo(p.x, p.y - p.z); c.lineTo(p.x - p.vx * 0.03, p.y - p.z - (p.vy - p.vz) * 0.03); c.stroke(); }
    else { c.fillStyle = p.cor; circ(c, p.x, p.y - p.z, p.tam); }
  }
  c.restore(); c.globalAlpha = 1;
}

/* ---------- Textos flutuantes ---------- */
function texto(x, y, txt, cor = '#fff', tam = 16, o = {}) {
  if (G.textos.length > 90) G.textos.shift();
  G.textos.push(Object.assign({ x: x + U.rand(-10, 10), y, txt, cor, tam, vida: 1.0, max: 1.0, vy: -70, vx: U.rand(-20, 20) }, o));
}
function desenharTextos(c) {
  c.textAlign = 'center';
  for (const t of G.textos) {
    const k = 1 - t.vida / t.max;
    const esc = t.crit ? (k < 0.12 ? 1.6 - k * 5 : 1) : (k < 0.08 ? 1.3 - k * 3.7 : 1);
    c.globalAlpha = Math.min(1, t.vida * 2.5);
    c.font = `${t.crit ? 800 : 700} ${Math.round(t.tam * esc)}px Marcellus, Cinzel, Georgia, serif`;
    c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.85)'; c.strokeText(t.txt, t.x, t.y); c.fillStyle = t.cor; c.fillText(t.txt, t.x, t.y);
  }
  c.globalAlpha = 1;
}

/* ---------- Iluminação, bloom, color grading ---------- */
const GRADE = { vila: ['#ffb070', 0.18], floresta: ['#3a70c0', 0.22], gelo: ['#a0d0ff', 0.2], pantano: ['#70b040', 0.22], cripta: ['#7050ff', 0.25], alemveu: ['#ff40a0', 0.22], elisio: ['#ffe0a0', 0.2] };
function luzAmbiente() {
  const def = G.zona.def; let esc = def.escuridao;
  if (def.ciclo) { const dia = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (G.hora - 0.25)); esc += (1 - U.clamp(dia * 1.6 - 0.2, 0, 1)) * 0.55; }
  return U.clamp(esc, 0, 0.88);
}
function desenharIluminacao(c) {
  const esc = luzAmbiente(); G.escAtual = esc;
  const zz = G.zoom;
  const tela = (wx, wy) => [(wx - G.cam.x) * zz + G.W / 2, (wy - G.cam.y) * zz + G.H / 2];
  if (esc >= 0.03) {
    const k = 0.5, lw = Math.ceil(G.W * k), lh = Math.ceil(G.H * k);
    if (!G.luzCv || G.luzCv.width !== lw || G.luzCv.height !== lh) { G.luzCv = novoCanvas(lw, lh); G.luzCtx = G.luzCv.getContext('2d'); }
    const l = G.luzCtx, z = zz * k;
    const tint = { cripta: '10,6,20', pantano: '6,14,10', alemveu: '14,4,20', gelo: '10,18,34' }[G.zona.def.id] || '8,10,26';
    l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, lw, lh);
    l.fillStyle = `rgba(${tint},${esc})`; l.fillRect(0, 0, lw, lh);
    l.globalCompositeOperation = 'destination-out';
    const furo = (wx, wy, r, a = 1) => {
      const sx = (wx - G.cam.x) * z + lw / 2, sy = (wy - G.cam.y) * z + lh / 2, sr = r * z;
      if (sx < -sr || sy < -sr || sx > lw + sr || sy > lh + sr) return;
      const g = l.createRadialGradient(sx, sy, 0, sx, sy, sr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.45, `rgba(0,0,0,${a * 0.65})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      l.fillStyle = g; l.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    };
    const p = G.p;
    furo(p.x, p.y - 24, (p.buffs.aurora ? 420 : 310) + Math.sin(G.tempo * 7) * 6, 1);
    for (const L of G.zona.luzes) furo(L.x, L.y, L.r * (L.fogo ? 1 + Math.sin(G.tempo * 9 + L.x) * 0.05 : 1), 0.95);
    for (const pr of G.projs) if (pr.luz) furo(pr.x, pr.y - 18, pr.dono === 'p' ? 120 : 95, 0.85);
    for (const e of G.efeitos) if (e.luz) furo(e.x, e.y, e.luz, 0.9);
    for (const dr of G.drops) if (dr.item && dr.item.rar >= 2) furo(dr.x, dr.y, 70, 0.6);
    for (const pt of G.zona.portais) furo(pt.x, pt.y, 180, 0.9);
    for (const v of G.vagalumes) furo(v.x, v.y, 40, 0.5);
    // no escuro (noite / mapas sombrios) os monstros e outros jogadores ficam levemente iluminados para não sumirem
    if (esc > 0.35) { const ae = Math.min(0.7, (esc - 0.2) * 0.9);
      for (const e of G.inimigos) if (!e.morto) furo(e.x, e.y - 22 * (e.def.escala || 1), 70 * Math.max(1, (e.def.escala || 1) * (e.escalaExtra || 1) * 0.7), ae);
      if (MP.ativo) for (const r of MP.jogadoresNaZona()) furo(r.x, r.y - 24, 110, ae); }
    c.drawImage(G.luzCv, 0, 0, G.W, G.H);
  }
  // bloom aditivo das luzes
  c.save(); c.globalCompositeOperation = 'lighter';
  const forca = 0.08 + esc * 0.3;
  for (const L of G.zona.luzes) {
    const [sx, sy] = tela(L.x, L.y), sr = L.r * zz * 0.75;
    if (sx < -sr || sy < -sr || sx > G.W + sr || sy > G.H + sr) continue;
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, sr); g.addColorStop(0, U.rgba(L.cor, forca * (L.fogo ? 1 + Math.sin(G.tempo * 11 + L.x) * 0.1 : 1))); g.addColorStop(1, U.rgba(L.cor, 0));
    c.fillStyle = g; c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  }
  // feixe do Grande Farol
  if (G.zona.farol) {
    const f = G.zona.farol, [sx, sy] = tela(f.x, f.y), a = G.tempo * 0.6, len = 1500 * zz, abert = 0.12;
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, len); g.addColorStop(0, `rgba(255,236,170,${0.12 + esc * 0.25})`); g.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(sx, sy); c.arc(sx, sy, len, a - abert, a + abert); c.closePath(); c.fill();
    const g2 = c.createRadialGradient(sx, sy, 0, sx, sy, 90 * zz); g2.addColorStop(0, 'rgba(255,250,220,0.9)'); g2.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = g2; circ(c, sx, sy, 90 * zz);
  }
  for (const v of G.vagalumes) { const [sx, sy] = tela(v.x, v.y - v.z); const al = (0.5 + Math.sin(G.tempo * 3 + v.f) * 0.5) * v.a; c.fillStyle = U.rgba(v.cor, al); circ(c, sx, sy, 2.2 * zz); c.fillStyle = U.rgba(v.cor, al * 0.18); circ(c, sx, sy, 9 * zz); }
  c.restore();
  // color grading
  const gr = GRADE[G.zona.def.id];
  if (gr) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = U.rgba(gr[0], gr[1] + esc * 0.15); c.fillRect(0, 0, G.W, G.H); c.restore(); }
  if (G.p.buffs.aurora) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,200,90,0.25)'; c.fillRect(0, 0, G.W, G.H); c.restore(); }
  if (G.slowmo > 0) {
    const tipo = G.slowmoTipo || 'perfeita';
    if (tipo === 'perfeita') { c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(80,80,80,0.35)'; c.fillRect(0, 0, G.W, G.H); c.restore(); c.fillStyle = 'rgba(40,90,170,0.12)'; c.fillRect(0, 0, G.W, G.H); }
    else if (tipo === 'vitoria') { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,200,90,0.35)'; c.fillRect(0, 0, G.W, G.H); c.restore(); }
    else if (tipo === 'morte') { c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(80,80,80,0.7)'; c.fillRect(0, 0, G.W, G.H); c.restore(); c.fillStyle = 'rgba(120,0,20,0.2)'; c.fillRect(0, 0, G.W, G.H); }
  }
}

/* ---------- Vagalumes / motas ambientes ---------- */
function atualizarVagalumes(dt) {
  const def = G.zona.def, p = G.p;
  const qtd = { vila: 14, floresta: 26, pantano: 30, cripta: 18, alemveu: 22, elisio: 26, gelo: 8 }[def.id] || 0;
  const cor = { pantano: '#b0ff70', cripta: '#a080ff', alemveu: '#ff60c0', elisio: '#fff0a0', gelo: '#c0f0ff' }[def.id] || '#d0ff80';
  while (G.vagalumes.length < qtd) G.vagalumes.push({ x: p.x + U.rand(-700, 700), y: p.y + U.rand(-450, 450), z: U.rand(10, 50), f: Math.random() * 10, cor, a: 0, vx: 0, vy: 0 });
  for (const v of G.vagalumes) {
    v.f += dt; v.a = Math.min(1, v.a + dt * 0.5);
    v.vx += (Math.sin(v.f * 1.3) * 30 - v.vx) * dt; v.vy += (Math.cos(v.f * 0.9) * 20 - v.vy) * dt;
    v.x += v.vx * dt; v.y += v.vy * dt; v.z = 25 + Math.sin(v.f) * 15;
    if (Math.abs(v.x - p.x) > 800 || Math.abs(v.y - p.y) > 520) { v.x = p.x + U.rand(-700, 700); v.y = p.y + U.rand(-450, 450); v.a = 0; v.cor = cor; }
  }
}

/* ---------- Clima e neblina ---------- */
function atualizarClima(dt) {
  const tipo = G.zona.def.clima;
  if (!tipo) { G.clima = []; return; }
  const alvo = { neve: 160, chuva: 200, folhas: 34, brasas: 70, poeira: 50, luz: 60, areia: 90, bolhas: 60, prisma: 70, estrelas: 80 }[tipo] || 40;
  while (G.clima.length < alvo) G.clima.push(novaGotaClima(tipo, true));
  for (const q of G.clima) {
    q.x += q.vx * dt + vento(q.y, G.tempo) * 10 * dt; q.y += q.vy * dt; q.f += dt;
    if (q.y > G.H + 20 || q.y < -40 || q.x > G.W + 40 || q.x < -40) Object.assign(q, novaGotaClima(tipo, false));
  }
}
function novaGotaClima(tipo, inicio) {
  const W = G.W, H = G.H;
  const q = { x: Math.random() * W, y: inicio ? Math.random() * H : -10, f: Math.random() * 10, tipo, prof: U.rand(0.5, 1.3) };
  switch (tipo) {
    case 'neve': q.vx = U.rand(-30, 10); q.vy = U.rand(40, 90) * q.prof; q.r = U.rand(1, 3) * q.prof; break;
    case 'chuva': q.vx = -140; q.vy = U.rand(650, 850); q.r = 1; break;
    case 'folhas': q.vx = U.rand(20, 70); q.vy = U.rand(30, 60); q.r = U.rand(2.5, 4.5); break;
    case 'brasas': q.vx = U.rand(-20, 20); q.vy = U.rand(-70, -25); q.r = U.rand(1, 2.5); if (!inicio) q.y = H + 10; break;
    case 'poeira': q.vx = U.rand(-8, 8); q.vy = U.rand(-8, 8); q.r = U.rand(1, 2); if (!inicio) { q.y = Math.random() * H; q.x = Math.random() < 0.5 ? -5 : W + 5; } break;
    case 'luz': q.vx = U.rand(-10, 10); q.vy = U.rand(-40, -15); q.r = U.rand(1.5, 3); if (!inicio) q.y = H + 10; break;
    case 'areia': q.vx = U.rand(220, 380); q.vy = U.rand(-10, 25); q.r = U.rand(0.8, 1.8); if (!inicio) { q.x = -20; q.y = Math.random() * H; } break;
    case 'bolhas': q.vx = U.rand(-6, 6); q.vy = U.rand(-60, -25); q.r = U.rand(1.5, 4.5); if (!inicio) q.y = H + 10; break;
    case 'prisma': q.vx = U.rand(-8, 8); q.vy = U.rand(-25, -8); q.r = U.rand(1.2, 2.6); q.cor = U.pick(['255,128,208', '128,232,255', '192,128,255', '128,255,208']); if (!inicio) q.y = H + 10; break;
    case 'estrelas': q.vx = U.rand(-12, -4); q.vy = U.rand(-4, 4); q.r = U.rand(0.8, 2.2); if (!inicio) { q.x = W + 10; q.y = Math.random() * H; } break;
  }
  return q;
}
function desenharClima(c) {
  for (const q of G.clima) {
    switch (q.tipo) {
      case 'neve': c.fillStyle = `rgba(255,255,255,${0.5 + q.prof * 0.35})`; circ(c, q.x + Math.sin(q.f * 2) * 6, q.y, q.r); break;
      case 'chuva': c.strokeStyle = 'rgba(170,200,230,0.32)'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - 3.5, q.y + 18); c.stroke(); break;
      case 'folhas': c.save(); c.translate(q.x + Math.sin(q.f * 2) * 12, q.y); c.rotate(q.f * 2.4); c.fillStyle = 'rgba(170,90,40,0.75)'; elipse(c, 0, 0, q.r * 1.7, q.r * 0.75); c.restore(); break;
      case 'brasas': c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,${120 + Math.sin(q.f * 8) * 60},60,0.8)`; circ(c, q.x + Math.sin(q.f * 3) * 8, q.y, q.r); c.restore(); break;
      case 'poeira': c.fillStyle = 'rgba(200,190,230,0.22)'; circ(c, q.x, q.y, q.r); break;
      case 'luz': c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,230,150,${0.4 + Math.sin(q.f * 4) * 0.3})`; circ(c, q.x + Math.sin(q.f) * 10, q.y, q.r); c.restore(); break;
      case 'areia': c.strokeStyle = `rgba(240,210,150,${0.25 + q.prof * 0.2})`; c.lineWidth = q.r; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - 14 * q.prof, q.y - 1); c.stroke(); break;
      case 'bolhas': c.strokeStyle = 'rgba(170,240,255,0.45)'; c.lineWidth = 1; c.beginPath(); c.arc(q.x + Math.sin(q.f * 3) * 4, q.y, q.r, 0, 6.283); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.5)'; circ(c, q.x + Math.sin(q.f * 3) * 4 - q.r * 0.4, q.y - q.r * 0.4, q.r * 0.25); break;
      case 'prisma': c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${q.cor},${0.35 + Math.sin(q.f * 5) * 0.3})`; circ(c, q.x + Math.sin(q.f) * 8, q.y, q.r); c.restore(); break;
      case 'estrelas': { c.save(); c.globalCompositeOperation = 'lighter'; const a = 0.3 + Math.abs(Math.sin(q.f * 2.5)) * 0.6, r = q.r; c.fillStyle = `rgba(200,220,255,${a})`;
        poli(c, [q.x, q.y - r * 2.2, q.x + r * 0.45, q.y - r * 0.45, q.x + r * 2.2, q.y, q.x + r * 0.45, q.y + r * 0.45, q.x, q.y + r * 2.2, q.x - r * 0.45, q.y + r * 0.45, q.x - r * 2.2, q.y, q.x - r * 0.45, q.y - r * 0.45]); c.restore(); break; }
    }
  }
}
function desenharNeblina(c) {
  const cor = G.zona.def.neblina; if (!cor) return;
  const t = G.tempo;
  for (let i = 0; i < 6; i++) {
    const x = ((i * 397 + t * (10 + i * 4) - G.cam.x * 0.35) % (G.W + 700) + G.W + 700) % (G.W + 700) - 350;
    const y = ((i * 251 - G.cam.y * 0.35) % (G.H + 500) + G.H + 500) % (G.H + 500) - 250;
    const r = 280 + i * 45;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.rgba(cor, 0.08)); g.addColorStop(1, U.rgba(cor, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

/* ---------- Chão (chunks pré-renderizados + animações) ---------- */
function desenharChao(c, x0, y0, x1, y1) {
  const z = G.zona, CH = CHUNK * TILE;
  const cx0 = Math.max(0, Math.floor(x0 / CH)), cy0 = Math.max(0, Math.floor(y0 / CH));
  const cx1 = Math.min(Math.ceil(z.w / CHUNK) - 1, Math.floor(x1 / CH)), cy1 = Math.min(Math.ceil(z.h / CHUNK) - 1, Math.floor(y1 / CH));
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) c.drawImage(obterChunk(z, cx, cy), cx * CH, cy * CH, CH, CH);
  const tx0 = Math.max(0, Math.floor(x0 / TILE)), ty0 = Math.max(0, Math.floor(y0 / TILE));
  const tx1 = Math.min(z.w - 1, Math.floor(x1 / TILE)), ty1 = Math.min(z.h - 1, Math.floor(y1 / TILE));
  const L = z.def.liquido, t = G.tempo;
  // brilho da água e grama ao vento
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const k = ty * z.w + tx, h = hash2(tx, ty, 5), px = tx * TILE, py = ty * TILE;
    if (L && z.t[k] === 3) {
      if (h > 0.55) { c.fillStyle = U.rgba(L.cor2, 0.1 + 0.1 * Math.sin(t * 2 + tx * 0.7 + ty * 0.5)); c.fillRect(px + 6 + Math.sin(t + ty) * 6, py + 18 + h * 10, 22, 1.6); }
      if (L.ceu && h > 0.8) { c.fillStyle = 'rgba(255,255,255,0.5)'; circ(c, px + 24 + Math.sin(t * 0.3 + tx) * 12, py + 24, 12 + h * 8); }
      if (L.abismo && h > 0.85) { c.fillStyle = L.estrelas ? `rgba(220,235,255,${0.4 + Math.sin(t * 3 + tx) * 0.4})` : U.rgba(L.cor2 || '#be5aff', 0.3 + Math.sin(t * 3 + tx) * 0.2); circ(c, px + 24, py + 24, L.estrelas ? 1.2 + h : 1.6); }
      if (L.estrelas && h > 0.4 && h < 0.48) { c.fillStyle = `rgba(160,190,255,${0.3 + Math.sin(t * 2 + ty) * 0.3})`; circ(c, px + 10 + h * 30, py + 10 + h * 20, 0.9); }
      if (L.lava) { c.save(); c.globalCompositeOperation = 'lighter';
        if (h > 0.3) { c.fillStyle = `rgba(255,${150 + Math.sin(t * 2 + tx) * 50},40,${0.12 + 0.1 * Math.sin(t * 1.6 + tx * 0.9 + ty * 0.7)})`; circ(c, px + 24 + Math.sin(t * 0.5 + ty) * 8, py + 24, 18 + h * 8); }
        if (h > 0.9) { const k = (t * 0.6 + h * 7) % 1; c.fillStyle = `rgba(255,230,120,${(1 - k) * 0.8})`; circ(c, px + 12 + h * 24, py + 30 - k * 8, 1.5 + k * 3); }
        c.restore(); }
    } else if (z.t[k] === 0 && z.grama[k] && G.qual > 0) {
      const vv = vento(px, t), cor = z.corGrama;
      c.strokeStyle = cor; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath();
      const n = z.grama[k];
      for (let i = 0; i < n; i++) { const gx = px + 6 + ((h * 97 + i * 13.7) % 36), gy = py + 10 + ((h * 53 + i * 9.1) % 30), alt = 7 + ((i * 3.3 + h * 10) % 6); c.moveTo(gx, gy); c.quadraticCurveTo(gx + vv * 2, gy - alt * 0.6, gx + vv * 4.5, gy - alt); }
      c.stroke();
    }
  }
}

function desenharPortal(c, pt) {
  const t = G.tempo, x = pt.x, y = pt.y;
  c.save();
  sombraChao(c, x, y + 3, 60, 22, 0.5);
  c.fillStyle = gradV(c, y - 20, y + 20, '#5a5664', '#2a2830'); c.beginPath(); c.ellipse(x, y, 54, 21, 0, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + t * 0.2; c.fillStyle = `rgba(200,150,255,${0.5 + Math.sin(t * 3 + i) * 0.3})`; c.fillRect(x + Math.cos(a) * 48 - 2, y + Math.sin(a) * 18 - 2, 4, 4); }
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#c080ff'); g.addColorStop(1, 'rgba(80,20,160,0.05)');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 44, 16, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(220,180,255,0.8)'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; c.beginPath(); c.ellipse(x, y, 30 + i * 6, 11 + i * 2, 0, a, a + 1.5); c.stroke(); }
  const g2 = c.createLinearGradient(x, y - 120, x, y); g2.addColorStop(0, 'rgba(180,120,255,0)'); g2.addColorStop(1, 'rgba(180,120,255,0.35)');
  c.fillStyle = g2; c.beginPath(); c.ellipse(x, y - 60, 30, 60, 0, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 8; i++) { const a = t * 1.5 + i; const yy = y - ((t * 45 + i * 18) % 110); c.fillStyle = `rgba(210,160,255,${1 - (y - yy) / 110})`; circ(c, x + Math.cos(a) * 30, yy, 2); }
  c.restore();
}

const DECOR_ARVORE = { arvoreUmbral: 0.6, estandarte: 1.5, alga: 2.2, coral: 0.2, pinheiro: 1, pinheiroNeve: 1, arvorePantano: 1, arvore: 1, arvoreMorta: 0.5, junco: 2, arbusto: 0.6, arbustoLuz: 0.6, cristalLuz: 0 };
function desenharMundo(c) {
  const z = G.zona;
  const vw = G.W / G.zoom, vh = G.H / G.zoom;
  const x0 = G.cam.x - vw / 2 - TILE, y0 = G.cam.y - vh / 2 - TILE, x1 = G.cam.x + vw / 2 + TILE, y1 = G.cam.y + vh / 2 + TILE;
  desenharChao(c, x0, y0, x1, y1);
  if (z.arena && z.def.chefe && typeof tempoRenascerChefe === 'function' && !G.chefeInvocado) { const falta = tempoRenascerChefe(z.def.chefe);
    if (falta > 0) { c.save(); c.font = 'bold 18px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#000'; const txt = `💀 ${CHEFES[z.def.chefe].nome} renasce em ${fmtTempo(falta)}`;
      c.strokeText(txt, z.arena.x, z.arena.y - 20); c.fillStyle = '#ffb060'; c.fillText(txt, z.arena.x, z.arena.y - 20); c.restore(); } }
  if (z.arena && !G.chefeMorto) { c.save(); c.strokeStyle = U.rgba('#ff3d4f', 0.22 + Math.sin(G.tempo * 2) * 0.08); c.lineWidth = 4; c.setLineDash([18, 14]); c.lineDashOffset = -G.tempo * 20; c.beginPath(); c.ellipse(z.arena.x, z.arena.y, z.arena.r, z.arena.r * 0.9, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  for (const pt of z.portais) desenharPortal(c, pt);
  desenharEfeitosChao(c);
  desenharDrops(c);
  const lista = [];
  const k0 = Math.floor(y0 / (TILE * 4)) - 1, k1 = Math.floor((y1 + 260) / (TILE * 4)) + 1;
  for (let k = k0; k <= k1; k++) { const arr = z.decoGrade.get(k); if (arr) for (const d of arr) if (d.x > x0 - 100 && d.x < x1 + 100) lista.push({ y: d.y, d }); }
  for (const p of z.predios) if (p.x < x1 + 60 && p.x + p.pw > x0 - 60 && p.y - 600 < y1 && p.y + p.ph > y0) lista.push({ y: p.y + p.ph, p });
  for (const n of z.npcs) lista.push({ y: n.y, n });
  if (MP.ativo) for (const r of MP.jogadoresNaZona()) lista.push({ y: r.y, rp: r });
  for (const m of (z.manequins || [])) lista.push({ y: m.y, m });
  for (const e of G.inimigos) if (e.x > x0 - 120 && e.x < x1 + 120 && e.y > y0 - 120 && e.y < y1 + 180) lista.push({ y: e.y, e });
  if (!G.p.morto) lista.push({ y: G.p.y, jog: true });
  if (z.alceLivre) lista.push({ y: z.alceLivre.y, alce: z.alceLivre });
  if (z.cristais) for (const cr of z.cristais) if (cr.x > x0 - 150 && cr.x < x1 + 150 && cr.y > y0 - 100 && cr.y < y1 + 250) lista.push({ y: cr.y, cr });
  lista.sort((a, b) => a.y - b.y);
  const ocultaveis = [];
  for (const it of lista) { if (it.e && !it.e.morto) ocultaveis.push({ x: it.e.x, y: it.e.y, k: Math.max(1, (it.e.def.escala || 1) * (it.e.escalaExtra || 1) * 0.8) }); else if (it.rp) ocultaveis.push({ x: it.rp.x, y: it.rp.y }); }
  const t = G.tempo;
  for (const it of lista) {
    c.save(); try { // um objeto com erro de desenho não pode apagar o resto do mapa
    if (it.d) {
      const d = it.d, sp = sprite(d.tipo, d.v);
      let a = 1;
      if (!d.borda && d.y > G.p.y && d.y - G.p.y < 110 && Math.abs(d.x - G.p.x) < 46 && sp.oy > 120) a = 0.5;
      // árvores altas também ficam transparentes quando um monstro ou outro jogador está atrás delas
      if (a === 1 && !d.borda && sp.oy > 120) for (const o of ocultaveis) { const dy = d.y - o.y; if (dy > 0 && dy < 120 * (o.k || 1) && Math.abs(d.x - o.x) < 50 * (o.k || 1)) { a = 0.45; break; } }
      const balanco = DECOR_ARVORE[d.tipo];
      c.save(); if (a < 1) c.globalAlpha = a;
      c.translate(d.x, d.y);
      if (balanco) { const v = vento(d.x, t) * 0.035 * balanco; c.transform(1, 0, -v, 1, 0, 0); }
      c.drawImage(sp.cv, -sp.ox, -sp.oy, sp.w, sp.h);
      c.restore();
      if (d.tipo === 'tocha' || d.tipo === 'braseiro' || d.tipo === 'poste') chama(c, d.x, d.y - (d.tipo === 'tocha' ? 54 : d.tipo === 'poste' ? 80 : 30), d.tipo === 'braseiro' ? 1.4 : d.tipo === 'poste' ? 0.6 : 1);
    } else if (it.p) {
      const sp = spritePredio(it.p);
      const atras = G.p.y < it.p.y + it.p.ph && G.p.y > it.p.y - 360 && G.p.x > it.p.x && G.p.x < it.p.x + it.p.pw;
      if (atras) c.globalAlpha = 0.55;
      c.drawImage(sp.cv, it.p.x - sp.ox, it.p.y - sp.oy, sp.w, sp.h);
      c.globalAlpha = 1;
    } else if (it.n) desenharNPC(c, it.n);
    else if (it.m) desenharManequim(c, it.m);
    else if (it.rp) MP.desenharRemoto(c, it.rp);
    else if (it.e) desenharInimigo(c, it.e);
    else if (it.jog) desenharJogador(c, G.p);
    else if (it.cr) desenharCristal(c, it.cr);
    else if (it.alce) { const a = it.alce; sombraChao(c, a.x, a.y, 58, 14, 0.4);
      if (a.calmo && !(G.p.d.montarias || []).includes('alce')) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(a.x, a.y - 50, 0, a.x, a.y - 50, 110); g.addColorStop(0, `rgba(255,220,140,${0.25 + Math.sin(G.tempo * 3) * 0.1})`); g.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = g; circ(c, a.x, a.y - 50, 110); c.restore(); }
      desenharContornado(c, a.x, a.y - 30, 260, x => { x.translate(0, 30); desenharAlce(x, { ang: a.ang, movendo: a.movendo, passo: a.passo, t: G.tempo }); }); }
    } catch (err) { erroDesenhoItem(err, it); }
    c.restore();
  }
}

function chama(c, x, y, s) {
  const t = G.tempo * 10 + x;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, -6, 0, 0, -6, 22); g.addColorStop(0, 'rgba(255,170,60,0.45)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; circ(c, 0, -6, 22);
  c.fillStyle = 'rgba(255,110,30,0.9)'; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-7, -10, Math.sin(t) * 2, -19 - Math.sin(t * 1.3) * 3); c.quadraticCurveTo(7, -10, 6, 0); c.fill();
  c.fillStyle = 'rgba(255,235,140,0.95)'; c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-3, -6, Math.sin(t * 1.2), -11); c.quadraticCurveTo(3, -6, 3, 0); c.fill();
  c.restore();
  if (Math.random() < 0.05) particula(x, y + 10, { z: 10, vx: U.rand(-10, 10), vy: U.rand(-5, 5), vz: U.rand(30, 60), grav: -20, cor: '#ffb040', vida: 0.9, tam: 1.8, brilho: true });
}

function desenharDrops(c) {
  c.textAlign = 'center';
  const rotulos = [];
  for (const dd of G.drops) {
    let d = dd, bob = Math.sin(G.tempo * 3 + d.fase) * 3;
    if (dd.voo && dd.t < dd.voo && dd.x0 != null) {
      const k = dd.t / dd.voo; d = Object.assign({}, dd, { x: U.lerp(dd.x0, dd.x, k), y: U.lerp(dd.y0, dd.y, k) }); bob = -Math.sin(k * Math.PI) * 70;
    } else if (dd.voo && dd.t < dd.voo + 0.25) bob = -Math.abs(Math.sin((dd.t - dd.voo) / 0.25 * Math.PI)) * 12;
    if (d.tipo === 'ouro') {
      sombraChao(c, d.x, d.y, 8, 3);
      c.fillStyle = gradV(c, d.y - 12, d.y, '#ffe680', '#b07a10'); circ(c, d.x, d.y - 6 + bob, 5); c.fillStyle = '#fff6c0'; circ(c, d.x - 1.5, d.y - 7.5 + bob, 1.5);
    } else if (d.tipo === 'pocao') {
      sombraChao(c, d.x, d.y, 8, 3);
      c.fillStyle = d.sub === 'vida' ? '#e8304a' : '#4070ff'; circ(c, d.x, d.y - 8 + bob, 6); c.fillStyle = 'rgba(255,255,255,0.5)'; circ(c, d.x - 2, d.y - 10 + bob, 2); c.fillStyle = '#c9a080'; c.fillRect(d.x - 2, d.y - 18 + bob, 4, 5);
    } else if (d.tipo === 'item') {
      const R = RARIDADES[d.item.rar];
      if (d.item.rar >= 1) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const alt = 60 + d.item.rar * 30;
        const g = c.createLinearGradient(d.x, d.y - alt, d.x, d.y); g.addColorStop(0, U.rgba(R.cor, 0)); g.addColorStop(1, U.rgba(R.cor, 0.5));
        c.fillStyle = g; c.fillRect(d.x - 4 - d.item.rar, d.y - alt, 8 + d.item.rar * 2, alt);
        const g2 = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, 26); g2.addColorStop(0, U.rgba(R.cor, 0.5)); g2.addColorStop(1, U.rgba(R.cor, 0)); c.fillStyle = g2; circ(c, d.x, d.y, 26);
        c.restore();
      }
      sombraChao(c, d.x, d.y, 11, 4);
      { const im = imgIcone(arqIcone(d.item)); if (im.complete && im.naturalWidth) c.drawImage(im, d.x - 17, d.y - 30 + bob, 34, 34); else { c.font = '22px serif'; c.fillText(iconeItem(d.item), d.x, d.y - 4 + bob); } }
      c.font = '600 12px Marcellus, Cinzel, Georgia, serif'; const nome = nomeItem(d.item);
      const w = c.measureText(nome).width + 12;
      let ly = d.y - 44;
      for (let k = 0; k < rotulos.length; k++) { const r = rotulos[k]; if (Math.abs(r.x - d.x) < (r.w + w) / 2 && Math.abs(r.y - ly) < 18) { ly = r.y - 19; k = -1; } }
      rotulos.push({ x: d.x, y: ly, w });
      c.fillStyle = 'rgba(8,6,12,0.82)'; rrect(c, d.x - w / 2, ly, w, 17, 4); c.fill(); c.strokeStyle = U.rgba(R.cor, 0.6); c.lineWidth = 1; c.stroke();
      c.fillStyle = R.cor; c.fillText(nome, d.x, ly + 13);
    }
  }
}
