/* =====================================================================
   ARTE VIVA — a arte inteira da tela de escolha animada por malha com ossos
   (braço da arma, braço de trás, pernas). A imagem é a mesma; só deforma.
   ===================================================================== */
const ARTE_RIG = {"c_cavf":{"F":{"S":[0.66,0.36],"H":[0.75,0.63],"P":[[0.99,0.93]]},"T":null,"pT":[0.343,0.96],"pF":[0.601,0.96],"quadril":0.64},"c_cavm":{"F":{"S":[0.63,0.36],"H":[0.7,0.6],"P":[[0.99,0.92]]},"T":null,"pT":[0.336,0.96],"pF":[0.578,0.96],"quadril":0.64},"c_lamf":{"F":{"S":[0.64,0.4],"H":[0.7,0.62],"P":[[0.93,0.72]]},"T":{"S":[0.38,0.4],"H":[0.24,0.63],"P":[[0.13,0.72]]},"pT":[0.358,0.96],"pF":[0.679,0.96],"quadril":0.64},"c_lamm":{"F":{"S":[0.65,0.38],"H":[0.74,0.6],"P":[[0.96,0.73]]},"T":{"S":[0.34,0.39],"H":[0.25,0.6],"P":[[0.29,0.73]]},"pT":[0.28,0.96],"pF":[0.611,0.96],"quadril":0.64},"c_patf":{"F":{"S":[0.65,0.39],"H":[0.77,0.53],"P":[[0.94,0.13],[0.7,0.83]]},"T":null,"pT":[0.346,0.96],"pF":[0.692,0.96],"quadril":0.64},"c_patm":{"F":{"S":[0.66,0.39],"H":[0.78,0.54],"P":[[0.9,0.1],[0.67,0.86]]},"T":null,"pT":[0.305,0.96],"pF":[0.661,0.96],"quadril":0.64},"c_tecf":{"F":{"S":[0.64,0.4],"H":[0.66,0.53],"P":[[0.79,0.1],[0.6,0.98]]},"T":null,"pT":[0.322,0.96],"pF":[0.599,0.96],"quadril":0.64},"c_tecm":{"F":{"S":[0.66,0.38],"H":[0.7,0.52],"P":[[0.78,0.09],[0.62,0.98]]},"T":null,"pT":[0.298,0.96],"pF":[0.607,0.96],"quadril":0.64},"e_cavf":{"F":{"S":[0.6,0.4],"H":[0.67,0.6],"P":[[0.98,0.93]]},"T":null,"pT":[0.311,0.96],"pF":[0.536,0.96],"quadril":0.64},"e_cavm":{"F":{"S":[0.6,0.39],"H":[0.64,0.6],"P":[[0.97,0.93]]},"T":null,"pT":[0.275,0.96],"pF":[0.563,0.96],"quadril":0.64},"e_lamf":{"F":{"S":[0.58,0.41],"H":[0.66,0.6],"P":[[0.9,0.72]]},"T":{"S":[0.39,0.4],"H":[0.29,0.63],"P":[[0.23,0.76]]},"pT":[0.393,0.96],"pF":[0.613,0.96],"quadril":0.64},"e_lamm":{"F":{"S":[0.66,0.4],"H":[0.72,0.61],"P":[[0.97,0.75]]},"T":{"S":[0.36,0.4],"H":[0.27,0.63],"P":[[0.17,0.8]]},"pT":[0.341,0.96],"pF":[0.654,0.96],"quadril":0.64},"e_patf":{"F":{"S":[0.63,0.42],"H":[0.76,0.58],"P":[[0.76,0.24],[0.7,0.88],[0.99,0.73]]},"T":null,"pT":[0.315,0.96],"pF":[0.615,0.96],"quadril":0.64},"e_patm":{"F":{"S":[0.63,0.43],"H":[0.75,0.6],"P":[[0.95,0.24],[0.68,0.9],[0.98,0.73]]},"T":null,"pT":[0.301,0.96],"pF":[0.637,0.96],"quadril":0.64},"e_tecf":{"F":{"S":[0.66,0.43],"H":[0.72,0.53],"P":[[0.83,0.06],[0.6,0.85]]},"T":null,"pT":[0.306,0.96],"pF":[0.573,0.96],"quadril":0.64},"e_tecm":{"F":{"S":[0.66,0.43],"H":[0.72,0.5],"P":[[0.86,0.08],[0.65,0.88]]},"T":null,"pT":[0.289,0.96],"pF":[0.607,0.96],"quadril":0.64},"h_cavf":{"F":{"S":[0.64,0.4],"H":[0.7,0.6],"P":[[0.99,0.92]]},"T":null,"pT":[0.344,0.96],"pF":[0.638,0.96],"quadril":0.64},"h_cavm":{"F":{"S":[0.66,0.38],"H":[0.7,0.59],"P":[[0.99,0.93]]},"T":null,"pT":[0.357,0.96],"pF":[0.627,0.96],"quadril":0.64},"h_lamf":{"F":{"S":[0.62,0.4],"H":[0.71,0.6],"P":[[0.99,0.75]]},"T":{"S":[0.36,0.42],"H":[0.26,0.6],"P":[[0.1,0.76]]},"pT":[0.373,0.96],"pF":[0.67,0.96],"quadril":0.64},"h_lamm":{"F":{"S":[0.66,0.4],"H":[0.74,0.61],"P":[[0.99,0.75]]},"T":{"S":[0.34,0.4],"H":[0.26,0.61],"P":[[0.14,0.76]]},"pT":[0.348,0.96],"pF":[0.665,0.96],"quadril":0.64},"h_patf":{"F":{"S":[0.65,0.4],"H":[0.74,0.55],"P":[[0.86,0.14],[0.66,0.83],[0.99,0.5]]},"T":null,"pT":[0.34,0.96],"pF":[0.605,0.96],"quadril":0.64},"h_patm":{"F":{"S":[0.66,0.4],"H":[0.78,0.54],"P":[[0.86,0.14],[0.68,0.8],[0.99,0.5]]},"T":null,"pT":[0.362,0.96],"pF":[0.64,0.96],"quadril":0.64},"h_tecf":{"F":{"S":[0.66,0.44],"H":[0.74,0.5],"P":[[0.84,0.07],[0.73,0.9]]},"T":null,"pT":[0.397,0.96],"pF":[0.588,0.96],"quadril":0.64},"h_tecm":{"F":{"S":[0.38,0.38],"H":[0.27,0.45],"P":[[0.17,0.06],[0.35,0.96]]},"T":null,"pT":[0.406,0.96],"pF":[0.671,0.96],"quadril":0.64}};
const _malhas = {};
const _ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function _distSeg(px, py, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L)); return [Math.hypot(px - (ax + t * vx), py - (ay + t * vy)), ((px - ax) * vx + (py - ay) * vy) / L]; }
function _pesoBraco(B, x, y, W, H, arco, corta) {
  if (!B) return 0; const S = [B.S[0] * W, B.S[1] * H], M = [B.H[0] * W, B.H[1] * H], rA = H * 0.08, rW = H * (arco ? 0.075 : 0.075);
  const [d1, t1] = _distSeg(x, y, S[0], S[1], M[0], M[1]); let w = (1 - _ss(rA * 0.7, rA, d1)) * _ss(-0.05, 0.4, t1);
  for (const p0 of B.P) { let p = p0; if (corta && p[1] > corta) { const k = (corta - B.H[1]) / ((p[1] - B.H[1]) || 1); p = [B.H[0] + (p[0] - B.H[0]) * k, corta]; } // ponta de baixo (cajado/arco) não arrasta as pernas
    const [d2] = _distSeg(x, y, M[0], M[1], p[0] * W, p[1] * H); w = Math.max(w, 1 - _ss(rW * 0.7, rW, d2)); }
  return w;
}
function malhaDe(chave, im) {
  if (_malhas[chave]) return _malhas[chave];
  const R = ARTE_RIG[chave], W = im.naturalWidth, H = im.naturalHeight, NX = 22, NY = 28, arco = chave.includes('pat');
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const al = x.getImageData(0, 0, W, H).data;
  const V = [];
  const hy = R.quadril * H, pT = R.pT[0] * W, pF = R.pF[0] * W;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const vx = i * W / NX, vy = j * H / NY;
    const wF = _pesoBraco(R.F, vx, vy, W, H, arco, (arco || chave.includes('tec')) ? R.quadril + 0.04 : 0), wT = Math.min(1 - wF, _pesoBraco(R.T, vx, vy, W, H, false));
    const resto = 1 - wF - wT, base = _ss(hy - H * 0.04, hy + H * 0.09, vy), s = _ss(0.25, 0.75, (vx - pT) / ((pF - pT) || 1));
    V.push({ x: vx, y: vy, w: [wF, wT, resto * base * s, resto * base * (1 - s)] });
  }
  const cobre = (x0, y0, x1, y1) => { for (let yy = Math.max(0, y0 | 0); yy < Math.min(H, y1); yy += 3) for (let xx = Math.max(0, x0 | 0); xx < Math.min(W, x1); xx += 3) if (al[(yy * W + xx) * 4 + 3] > 8) return true; return false; };
  const T = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (!cobre(i * W / NX - 2, j * H / NY - 2, (i + 1) * W / NX + 2, (j + 1) * H / NY + 2)) continue;
    const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
    for (const tri of [[a, b, d], [a, d, c]]) { const w = tri.map(k => V[k].w), m = q => (w[0][q] + w[1][q] + w[2][q]) / 3;
      T.push({ t: tri, ord: m(0) * 3 - m(1) * 2 + m(2) - m(3) }); }
  }
  T.sort((p, q) => p.ord - q.ord);
  return (_malhas[chave] = { V, T, W, H, R, piv: [[R.F.S[0] * W, R.F.S[1] * H], R.T ? [R.T.S[0] * W, R.T.S[1] * H] : [0, 0], [pF, hy], [pT, hy]] });
}
// ângulos dos ossos (rad, + = horário na tela, personagem olhando para a direita): [braço da arma, braço de trás, perna da frente, perna de trás]
function poseViva(o) {
  const t = o.t || 0, cls = o.classe, r = Math.sin(t * 2.2); let A = [r * 0.035, -r * 0.03, 0, 0];
  if (o.anim === 'correr') { const f = o.fase != null ? o.fase : t * 11, s = Math.sin(f); A = [-s * 0.22, s * 0.25, s * 0.38, -s * 0.38]; }
  else if (o.anim === 'atacar') { const g = heroiCurvaGolpe(o.k || 0);
    if (cls === 'cacador') { const e = Math.min(1, (o.k || 0) / 0.25); A = [-0.42 * e, -0.9 * e, -0.08, 0.1]; }
    else if (cls === 'arcanista') A = [g < 0 ? g * 0.3 : -0.55 * g, 0, -0.08 * Math.abs(g), 0.08 * Math.abs(g)];
    else if (cls === 'ronin') { const g2 = Math.max(-1, Math.min(1, g * 1.3 - 0.35)); A = [g < 0 ? g * 1.3 : g * 0.4, g2 < 0 ? -g2 * 1.1 : -g2 * 0.35, -0.2 * Math.max(0, g), 0.15]; }
    else A = [g < 0 ? g * 1.25 : g * 0.45, 0.1, -0.25 * Math.max(0, g), 0.2 * Math.max(0, g)];
  }
  if (o._esq) A[0] = -A[0]; // arma na mão do lado esquerdo da arte
  return A;
}
function desenharMalha(c, M, im, A, ox, oy) {
  const rot = A.map((a, i) => [Math.cos(a), Math.sin(a), M.piv[i][0], M.piv[i][1]]);
  const P = M.V.map(v => { let x = 0, y = 0, sw = 0;
    for (let i = 0; i < 4; i++) { const w = v.w[i]; if (w <= 0.001) continue; const [cs, sn, px, py] = rot[i], dx = v.x - px, dy = v.y - py; x += w * (px + dx * cs - dy * sn); y += w * (py + dx * sn + dy * cs); sw += w; }
    const b = 1 - sw; return [x + b * v.x, y + b * v.y]; });
  const base = c.getTransform();
  for (const T of M.T) { const [i0, i1, i2] = T.t, s0 = M.V[i0], s1 = M.V[i1], s2 = M.V[i2]; let d0 = P[i0], d1 = P[i1], d2 = P[i2];
    const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3, ex = p => { const vx = p[0] - cx, vy = p[1] - cy, L = Math.hypot(vx, vy) || 1; return [p[0] + vx / L * 1.2, p[1] + vy / L * 1.2]; };
    const e0 = ex(d0), e1 = ex(d1), e2 = ex(d2);
    // afim fonte -> destino
    const ux1 = s1.x - s0.x, uy1 = s1.y - s0.y, ux2 = s2.x - s0.x, uy2 = s2.y - s0.y, det = ux1 * uy2 - ux2 * uy1; if (!det) continue;
    const vx1 = d1[0] - d0[0], vy1 = d1[1] - d0[1], vx2 = d2[0] - d0[0], vy2 = d2[1] - d0[1];
    const a = (vx1 * uy2 - vx2 * uy1) / det, b = (vy1 * uy2 - vy2 * uy1) / det, cc = (vx2 * ux1 - vx1 * ux2) / det, d = (vy2 * ux1 - vy1 * ux2) / det;
    c.save(); c.beginPath(); c.moveTo(ox + e0[0], oy + e0[1]); c.lineTo(ox + e1[0], oy + e1[1]); c.lineTo(ox + e2[0], oy + e2[1]); c.closePath(); c.clip();
    c.transform(a, b, cc, d, ox + d0[0] - a * s0.x - cc * s0.y, oy + d0[1] - b * s0.x - d * s0.y); c.drawImage(im, 0, 0); c.restore(); }
  c.setTransform(base);
}
function pontoOsso(M, A, i, p) { const [px, py] = M.piv[i], cs = Math.cos(A[i]), sn = Math.sin(A[i]), dx = p[0] - px, dy = p[1] - py; return [px + dx * cs - dy * sn, py + dx * sn + dy * cs]; }
