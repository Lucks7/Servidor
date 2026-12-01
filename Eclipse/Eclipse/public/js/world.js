'use strict';
/* ===================== MUNDO: geração de mapas, cenário e prédios ===================== */
/* tiles: 0 chão · 1 obstáculo (decoração sólida) · 2 borda/parede · 3 líquido/abismo */

const DECOR = {
  pinheiro: {}, pinheiroNeve: {}, arvoreMorta: {}, pedra: {}, pedraNeve: {}, lapide: {}, arbusto: {},
  cristalGelo: { luz: { r: 90, cor: '#9cd8ff' } }, arvorePantano: {}, cogumeloBrilho: { luz: { r: 110, cor: '#7dffb0' } }, junco: {},
  pilar: {}, sarcofago: {}, ossada: {}, vela: { luz: { r: 130, cor: '#ffb050' } }, cristalVeu: { luz: { r: 140, cor: '#c060ff' } }, ruina: {},
  colunaDourada: {}, cristalLuz: { luz: { r: 130, cor: '#fff0a0' } }, arbustoLuz: { luz: { r: 70, cor: '#ffe9a0' } },
  tocha: { luz: { r: 210, cor: '#ff9a40' } }, braseiro: { luz: { r: 240, cor: '#ff7a30' } }, arvore: {}, barril: {}, caixote: {},
  entradaMina: { luz: { r: 160, cor: '#b46bff' } }, gargula: {}, quadro: {}, fonte: {}, palicada: {}, parede: {}, rochaVeu: {}, nuvem: {}, poste: { luz: { r: 220, cor: '#ffb060' } },
  // Dunas de Âmbar
  cacto: {}, obelisco: { luz: { r: 100, cor: '#40e0a0' } }, ossoGigante: {}, pedraDuna: {}, rochaDuna: {},
  // Forja Primordial
  rochaVulcanica: { luz: { r: 70, cor: '#ff6a20' } }, fumarola: { luz: { r: 140, cor: '#ff7a30' } }, cristalBrasa: { luz: { r: 130, cor: '#ff8a30' } }, basalto: {},
  // Thalassa
  coral: {}, alga: {}, conchaGigante: { luz: { r: 90, cor: '#80f0ff' } }, coralParede: {},
  // Prisma
  cristalPrisma: { luz: { r: 150, cor: '#d090ff' } }, estalagmite: {}, cogumeloGigante: { luz: { r: 130, cor: '#80ffd0' } }, paredeCristal: {},
  // Vazio
  monolito: { luz: { r: 130, cor: '#7f9fff' } }, fragmentoEstrela: { luz: { r: 120, cor: '#cfe0ff' } }, obsidiana: {},
  // Terras do Eclipse
  arvoreUmbral: { luz: { r: 70, cor: '#ff3040' } }, cristalSangue: { luz: { r: 130, cor: '#ff3040' } }, estandarte: {}, pilarEclipse: { luz: { r: 150, cor: '#ffd34a' } },
};

/* ---------- Cache de sprites ---------- */
const SPR = {};
const RES_SPR = 2;
function sprite(tipo, v) {
  const k = tipo + v; if (SPR[k]) return SPR[k];
  const W = 160, H = 220, cv = novoCanvas(W * RES_SPR, H * RES_SPR), c = cv.getContext('2d');
  const ox = 80, oy = 208; c.scale(RES_SPR, RES_SPR); c.translate(ox, oy);
  const rng = mulberry32(v * 977 + tipo.length * 131);
  desenharDecor(c, tipo, v, rng);
  const final = tipo === 'nuvem' ? cv : contornarCanvas(cv, 'rgba(8,6,14,0.78)', 2.4);
  return SPR[k] = { cv: final, ox, oy, w: W, h: H };
}

function sombraBase(c, rx, ry) { c.fillStyle = 'rgba(0,0,0,0.35)'; elipse(c, 0, -2, rx, ry); }

function desenharDecor(c, tipo, v, rng) {
  switch (tipo) {
    case 'entradaMina': { // boca da Mina de Cristal: morro de pedra, escoras de madeira, trilhos e lampião
      c.fillStyle = 'rgba(0,0,0,0.35)'; elipse(c, 0, -4, 78, 14);
      const rocha = [[-78, 0], [-80, -60], [-70, -118], [-44, -160], [-10, -176], [26, -166], [56, -140], [74, -98], [79, -48], [78, 0]];
      c.fillStyle = gradV(c, -176, 0, '#7a7068', '#3a3430'); poli(c, rocha.flat());
      for (const [x, y, r, cor] of [[-52, -118, 22, '#8a8078'], [30, -138, 20, '#86786c'], [-20, -150, 18, '#948a80'], [58, -78, 18, '#6e6258'], [-64, -60, 16, '#6a6058']]) { c.fillStyle = cor; circ(c, x, y, r); c.fillStyle = 'rgba(255,255,255,.12)'; circ(c, x - r * 0.3, y - r * 0.35, r * 0.45); }
      c.strokeStyle = 'rgba(30,24,20,.6)'; c.lineWidth = 1.4; for (const [a, b, d, e] of [[-60, -30, -40, -70], [40, -40, 60, -20], [-30, -130, -5, -110], [20, -100, 45, -120]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
      // grama e musgo por cima
      c.fillStyle = '#4e6e36'; c.beginPath(); c.moveTo(-46, -158); c.quadraticCurveTo(-10, -184, 30, -168); c.quadraticCurveTo(0, -172, -46, -158); c.fill();
      // boca escura
      const g = c.createLinearGradient(0, -112, 0, 0); g.addColorStop(0, '#0a0610'); g.addColorStop(1, '#1e1426');
      c.fillStyle = g; c.beginPath(); c.moveTo(-38, 0); c.lineTo(-40, -86); c.quadraticCurveTo(-2, -122, 38, -86); c.lineTo(36, 0); c.closePath(); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(0, -40, 4, 0, -40, 46); gl.addColorStop(0, 'rgba(180,107,255,.35)'); gl.addColorStop(1, 'rgba(180,107,255,0)'); c.fillStyle = gl; c.fillRect(-40, -100, 80, 100); c.restore();
      for (const [x, y] of [[-18, -60], [14, -48], [-4, -82], [22, -76]]) { c.fillStyle = '#c890ff'; poli(c, [x, y - 7, x + 3, y, x, y + 4, x - 3, y]); }
      // escoras de madeira
      const madeira = (x0, y0, x1, y1, w) => { c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); const L = Math.hypot(x1 - x0, y1 - y0); c.fillStyle = gradV(c, -w / 2, w / 2, '#8a5e36', '#4a2e18'); c.fillRect(0, -w / 2, L, w); c.strokeStyle = 'rgba(30,16,8,.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, 0); c.lineTo(L - 4, 0); c.stroke(); c.restore(); };
      madeira(-40, 0, -40, -94, 10); madeira(40, 0, 40, -94, 10); madeira(-52, -98, 52, -98, 12); madeira(-40, -60, -22, -94, 5); madeira(40, -60, 22, -94, 5);
      c.fillStyle = '#c9a14a'; for (const x of [-40, 40]) circ(c, x, -98, 2.4);
      // placa
      c.fillStyle = gradV(c, -122, -104, '#6a4424', '#3e2410'); c.fillRect(-26, -122, 52, 17); c.strokeStyle = '#2a1608'; c.lineWidth = 1; c.strokeRect(-26, -122, 52, 17);
      c.fillStyle = '#e8d0a0'; c.font = 'bold 9px Georgia, serif'; c.textAlign = 'center'; c.fillText('⛏ MINA', 0, -110); c.textAlign = 'left';
      // trilhos saindo da mina
      c.strokeStyle = '#5a4a3a'; c.lineWidth = 2.4; for (const x of [-14, 14]) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x * 1.5, 4); c.stroke(); }
      c.strokeStyle = '#6e5236'; c.lineWidth = 3; for (let y = -8; y < 6; y += 6) { c.beginPath(); c.moveTo(-20 - (y + 8) * 0.3, y); c.lineTo(20 + (y + 8) * 0.3, y); c.stroke(); }
      // lampião pendurado
      c.strokeStyle = '#2a2018'; c.lineWidth = 1; c.beginPath(); c.moveTo(30, -98); c.lineTo(30, -84); c.stroke();
      c.fillStyle = '#ffd070'; c.shadowColor = '#ffb040'; c.shadowBlur = 10; c.fillRect(26, -84, 8, 10); c.shadowBlur = 0; c.strokeStyle = '#3a2a18'; c.strokeRect(26, -84, 8, 10);
      // carrinho de minério ao lado
      c.fillStyle = gradV(c, -30, -12, '#6a6a72', '#38363e'); poli(c, [50, -30, 74, -30, 70, -12, 54, -12]); c.fillStyle = '#b080ff'; for (const [x, y] of [[56, -32], [62, -34], [68, -32]]) circ(c, x, y, 3.2); c.fillStyle = '#222'; circ(c, 56, -10, 3); circ(c, 68, -10, 3);
      return;
    }
    case 'pinheiro': case 'pinheiroNeve': case 'arvorePantano': {
      const neve = tipo === 'pinheiroNeve', pant = tipo === 'arvorePantano';
      c.fillStyle = gradH(c, -5, 5, pant ? '#1a160e' : '#2a1c12', pant ? '#4a3e28' : '#5a3e28'); c.fillRect(-4.5, -28, 9, 28);
      const cores = neve ? ['#163028', '#1e3d34', '#28503f', '#326048'] : pant ? ['#1e2616', '#26301c', '#2e3a22', '#3a4a2a'] : ['#0e1e14', '#14281a', '#1a3422', '#24462c'];
      const alt = 120 + v * 12, camadas = 5;
      for (let i = 0; i < camadas; i++) {
        const yb = -24 - i * (alt - 34) / camadas, w = 38 - i * 6.5 + rng() * 4, h = 44;
        c.fillStyle = gradH(c, -w, w, cores[Math.min(3, i)], U.shade(cores[Math.min(3, i)], 0.35));
        c.beginPath(); c.moveTo(0, yb - h);
        c.quadraticCurveTo(-w * 0.35, yb - h * 0.45, -w, yb); c.quadraticCurveTo(-w * 0.5, yb - 5, -w * 0.15, yb + 2);
        c.quadraticCurveTo(w * 0.3, yb - 4, w, yb); c.quadraticCurveTo(w * 0.35, yb - h * 0.45, 0, yb - h); c.fill();
        c.fillStyle = 'rgba(0,0,0,0.18)'; poli(c, [0, yb - h, -w, yb, -w * 0.15, yb + 2, -w * 0.25, yb - h * 0.3]);
        if (neve) { c.fillStyle = '#eef5fb'; c.beginPath(); c.moveTo(0, yb - h); c.quadraticCurveTo(-w * 0.3, yb - h * 0.45, -w * 0.62, yb - h * 0.32); c.quadraticCurveTo(-w * 0.2, yb - h * 0.42, 0, yb - h * 0.5); c.quadraticCurveTo(w * 0.3, yb - h * 0.38, w * 0.62, yb - h * 0.3); c.quadraticCurveTo(w * 0.3, yb - h * 0.45, 0, yb - h); c.fill(); }
        if (pant) { c.strokeStyle = '#5a6a3a'; c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const xx = (rng() - 0.5) * w * 1.6; c.beginPath(); c.moveTo(xx, yb - 2); c.quadraticCurveTo(xx - 2, yb + 8, xx + 1, yb + 14 + rng() * 10); c.stroke(); } }
      }
      break;
    }
    case 'arvore': {
      c.fillStyle = gradH(c, -7, 7, '#2e2016', '#5e4630'); c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-4, -24, -5, -48); c.lineTo(5, -48); c.quadraticCurveTo(4, -24, 7, 0); c.fill();
      const cs = ['#1a3220', '#22422a', '#2c5434', '#3a6a3e'];
      [[0, -86, 36, 0], [-24, -66, 26, 0], [24, -68, 27, 1], [-12, -104, 24, 1], [14, -102, 24, 2], [0, -118, 18, 3]].forEach(([x, y, r, i]) => {
        const g = c.createRadialGradient(x + r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, U.shade(cs[i], 0.35)); g.addColorStop(1, cs[i]); c.fillStyle = g; circ(c, x, y, r);
      });
      c.fillStyle = '#c04060'; for (let i = 0; i < 6; i++) circ(c, (rng() - 0.5) * 60, -70 - rng() * 50, 2.2);
      break;
    }
    case 'arvoreMorta': {
      sombraBase(c, 18, 6);
      c.strokeStyle = '#2b2420'; c.lineCap = 'round';
      const galho = (x, y, a, l, w) => { if (l < 8) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); galho(x2, y2, a - 0.5 - rng() * 0.3, l * 0.68, w * 0.65); galho(x2, y2, a + 0.4 + rng() * 0.3, l * 0.62, w * 0.65); };
      galho(0, 0, -Math.PI / 2, 46 + v * 4, 9);
      break;
    }
    case 'pedra': case 'pedraNeve': {
      sombraBase(c, 24, 7);
      c.fillStyle = '#4a4a50'; poli(c, [-22, -2, -18, -22, -4, -30, 14, -26, 22, -10, 18, -1]);
      c.fillStyle = '#5c5c64'; poli(c, [-18, -22, -4, -30, 14, -26, 4, -16]);
      if (tipo === 'pedraNeve') { c.fillStyle = '#eef4fa'; poli(c, [-16, -22, -4, -31, 14, -27, 6, -20, -6, -19]); }
      break;
    }
    case 'lapide': {
      sombraBase(c, 16, 5);
      c.fillStyle = '#55555e'; rrect(c, -12, -38, 24, 38, 10); c.fill();
      c.fillStyle = '#6a6a74'; rrect(c, -12, -38, 20, 34, 9); c.fill();
      c.strokeStyle = '#2a2a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -30); c.lineTo(-2, -14); c.moveTo(-8, -24); c.lineTo(4, -24); c.stroke();
      c.fillStyle = '#2f4a24'; elipse(c, 0, -2, 14, 3);
      break;
    }
    case 'arbusto': case 'arbustoLuz': {
      sombraBase(c, 20, 6);
      const luz = tipo === 'arbustoLuz';
      const cs = luz ? ['#d8c890', '#e8d8a0', '#f0e6b8'] : ['#1d331f', '#24402a', '#2b4a30'];
      [[-10, -12, 13], [10, -12, 13], [0, -20, 14]].forEach(([x, y, r], i) => { c.fillStyle = cs[i]; circ(c, x, y, r); });
      if (luz) { c.fillStyle = '#fff6c0'; for (let i = 0; i < 6; i++) circ(c, (rng() - 0.5) * 26, -8 - rng() * 22, 2); }
      else { c.fillStyle = '#8a2030'; for (let i = 0; i < 4; i++) circ(c, (rng() - 0.5) * 24, -8 - rng() * 20, 2); }
      break;
    }
    case 'cristalGelo': case 'cristalVeu': case 'cristalLuz': case 'cristalBrasa': case 'cristalPrisma': case 'fragmentoEstrela': case 'cristalSangue': {
      const PR = [['#6a3ac0', '#c080ff', '#f4e0ff'], ['#2a90c0', '#80e8ff', '#e8ffff'], ['#c03a90', '#ff80d0', '#ffe0f4'], ['#3ac090', '#80ffd0', '#e8fff4']];
      const cor = tipo === 'cristalGelo' ? ['#7fc8ff', '#bfe6ff', '#e8f6ff'] : tipo === 'cristalVeu' ? ['#6a20a0', '#a040ff', '#e0a0ff'] : tipo === 'cristalBrasa' ? ['#8a1e08', '#ff6a1a', '#ffd060']
        : tipo === 'cristalPrisma' ? PR[v % 4] : tipo === 'fragmentoEstrela' ? ['#3a50a0', '#9fc8ff', '#ffffff'] : tipo === 'cristalSangue' ? ['#5a0a14', '#d01830', '#ff8a90'] : ['#d8b040', '#ffe080', '#fff8d0'];
      sombraBase(c, 18, 6);
      if (tipo === 'fragmentoEstrela') c.translate(0, -18);
      [[-10, 0, 9, 34, -0.2], [8, 0, 8, 28, 0.25], [0, 0, 11, 50, 0]].forEach(([x, y, w, h, a]) => {
        c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = cor[0]; poli(c, [-w, 0, -w * 0.8, -h * 0.8, 0, -h, w * 0.8, -h * 0.8, w, 0]);
        c.fillStyle = cor[1]; poli(c, [0, 0, 0, -h, w * 0.8, -h * 0.8, w, 0]);
        c.fillStyle = cor[2]; poli(c, [-w * 0.3, -h * 0.3, 0, -h * 0.95, w * 0.2, -h * 0.5]);
        c.restore();
      });
      break;
    }
    case 'cogumeloBrilho': {
      sombraBase(c, 16, 5);
      [[-8, 0, 7, 16], [8, 0, 9, 22], [0, 0, 5, 10]].forEach(([x, y, r, h]) => {
        c.fillStyle = '#c8d0b0'; c.fillRect(x - 2, y - h, 4, h);
        c.fillStyle = '#3fd890'; elipse(c, x, y - h, r + 4, r * 0.7);
        c.fillStyle = '#b0ffd8'; circ(c, x - 2, y - h - 2, 1.5); circ(c, x + 3, y - h, 1.5);
      });
      break;
    }
    case 'junco': {
      c.strokeStyle = '#4a5a2a'; c.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const x = (rng() - 0.5) * 30; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 4, -20, x + (rng() - 0.5) * 12, -32 - rng() * 14); c.stroke(); }
      c.fillStyle = '#5a3a22'; for (let i = 0; i < 3; i++) elipse(c, (rng() - 0.5) * 20, -30 - rng() * 10, 2.5, 6);
      break;
    }
    case 'pilar': case 'colunaDourada': {
      const ouro = tipo === 'colunaDourada';
      sombraBase(c, 20, 6);
      const h = 120 + v * 8;
      c.fillStyle = ouro ? '#e8e0cc' : '#3f3a46'; c.fillRect(-14, -h, 28, h);
      c.fillStyle = ouro ? '#fffaf0' : '#4c4654'; c.fillRect(-14, -h, 10, h);
      c.fillStyle = ouro ? '#d8b048' : '#2c2832'; c.fillRect(-18, -10, 36, 10); c.fillRect(-18, -h - 10, 36, 12);
      if (!ouro && v % 2) { c.fillStyle = '#26222a'; c.fillRect(-14, -h * 0.5, 28, 4); }
      if (ouro) { c.strokeStyle = '#d8b048'; c.lineWidth = 2; for (let y = -h + 20; y < -15; y += 26) { c.beginPath(); c.moveTo(-14, y); c.lineTo(14, y); c.stroke(); } }
      break;
    }
    case 'sarcofago': {
      sombraBase(c, 30, 8);
      c.fillStyle = '#3a3540'; c.fillRect(-28, -28, 56, 28);
      c.fillStyle = '#4c4654'; c.fillRect(-30, -36, 60, 10);
      c.fillStyle = '#5a5262'; c.fillRect(-12, -42, 24, 8);
      c.strokeStyle = '#8a7a50'; c.lineWidth = 2; c.strokeRect(-22, -24, 44, 18);
      break;
    }
    case 'ossada': {
      c.fillStyle = '#d8d0b8';
      for (let i = 0; i < 6; i++) { c.save(); c.translate((rng() - 0.5) * 34, -4 - rng() * 10); c.rotate(rng() * 3); c.fillRect(-9, -1.5, 18, 3); circ(c, -9, 0, 2.5); circ(c, 9, 0, 2.5); c.restore(); }
      c.fillStyle = '#e8e0c8'; circ(c, 4, -18, 9); c.fillStyle = '#1a1414'; circ(c, 1, -19, 2.4); circ(c, 7, -19, 2.4);
      break;
    }
    case 'vela': {
      sombraBase(c, 14, 4);
      c.fillStyle = '#3a3036'; c.fillRect(-12, -10, 24, 10);
      [[-6, 26], [4, 34], [10, 18]].forEach(([x, h]) => { c.fillStyle = '#e8e0c8'; c.fillRect(x - 3, -10 - h, 6, h); c.fillStyle = '#ffcf60'; elipse(c, x, -14 - h, 3, 6); c.fillStyle = '#fff4c0'; elipse(c, x, -12 - h, 1.5, 3); });
      break;
    }
    case 'ruina': {
      sombraBase(c, 30, 8);
      c.fillStyle = '#3a2a48'; c.fillRect(-28, -60, 18, 60); c.fillRect(10, -38, 18, 38);
      c.fillStyle = '#4a3658'; c.fillRect(-28, -60, 6, 60); c.fillRect(-30, -66, 24, 8);
      c.fillStyle = '#c060ff'; c.globalAlpha = 0.6; c.fillRect(-22, -40, 4, 10); c.fillRect(16, -26, 4, 8); c.globalAlpha = 1;
      break;
    }
    case 'tocha': case 'poste': {
      sombraBase(c, 8, 3);
      if (tipo === 'poste') { c.fillStyle = '#2a2220'; c.fillRect(-3, -70, 6, 70); c.fillStyle = '#3a3028'; c.fillRect(-10, -82, 20, 14); c.fillStyle = '#ffcf70'; c.fillRect(-7, -79, 14, 9); break; }
      c.fillStyle = '#4a3020'; c.fillRect(-3, -46, 6, 46);
      c.fillStyle = '#2a2220'; c.fillRect(-6, -50, 12, 6);
      break;
    }
    case 'braseiro': {
      sombraBase(c, 18, 5);
      c.fillStyle = '#2a2428'; poli(c, [-16, -26, 16, -26, 8, -6, -8, -6]); c.fillRect(-3, -6, 6, 6);
      c.fillStyle = '#ff6a20'; elipse(c, 0, -26, 14, 4);
      break;
    }
    case 'barril': {
      sombraBase(c, 14, 4);
      c.fillStyle = '#5a3a22'; rrect(c, -12, -30, 24, 30, 5); c.fill();
      c.fillStyle = '#2a2220'; c.fillRect(-12, -24, 24, 3); c.fillRect(-12, -9, 24, 3);
      c.fillStyle = '#6a4a2a'; elipse(c, 0, -30, 12, 4);
      break;
    }
    case 'caixote': {
      sombraBase(c, 16, 4);
      c.fillStyle = '#6a4a28'; c.fillRect(-15, -28, 30, 28);
      c.strokeStyle = '#3a2a18'; c.lineWidth = 3; c.strokeRect(-14, -27, 28, 26); c.beginPath(); c.moveTo(-14, -27); c.lineTo(14, -1); c.stroke();
      break;
    }
    case 'gargula': {
      sombraBase(c, 30, 9);
      c.fillStyle = '#3a3840'; c.fillRect(-26, -24, 52, 24); c.fillStyle = '#4a4852'; c.fillRect(-30, -30, 60, 8);
      // corpo
      c.fillStyle = '#5a5862';
      poli(c, [-14, -30, -18, -60, -10, -80, 10, -80, 18, -60, 14, -30]);
      // asas
      c.fillStyle = '#4a4852';
      poli(c, [-12, -70, -46, -100, -40, -80, -50, -76, -36, -62, -16, -56]);
      poli(c, [12, -70, 46, -100, 40, -80, 50, -76, 36, -62, 16, -56]);
      // cabeça
      c.fillStyle = '#5a5862'; circ(c, 0, -88, 12);
      poli(c, [-8, -96, -14, -112, -3, -98]); poli(c, [8, -96, 14, -112, 3, -98]);
      c.fillStyle = '#ff5030'; circ(c, -4, -89, 2.2); circ(c, 4, -89, 2.2);
      c.fillStyle = '#3a3840'; c.fillRect(-6, -80, 12, 4);
      break;
    }
    case 'quadro': {
      sombraBase(c, 26, 6);
      c.fillStyle = '#3a2818'; c.fillRect(-26, -70, 6, 70); c.fillRect(20, -70, 6, 70);
      c.fillStyle = '#6a4a2a'; c.fillRect(-30, -78, 60, 44);
      c.fillStyle = '#e8dcc0'; [[-24, -72, 16, 18], [-4, -74, 14, 16], [12, -70, 14, 20], [-20, -52, 18, 14]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
      c.fillStyle = '#8a2020'; circ(c, -16, -71, 2); circ(c, 3, -73, 2); circ(c, 19, -69, 2);
      break;
    }
    case 'fonte': {
      sombraBase(c, 50, 14);
      c.fillStyle = '#4a4852'; elipse(c, 0, -10, 48, 18); c.fillStyle = '#3a6890'; elipse(c, 0, -12, 40, 13);
      c.fillStyle = '#5a5862'; c.fillRect(-7, -60, 14, 48); c.fillStyle = '#4a4852'; elipse(c, 0, -60, 18, 6);
      c.fillStyle = '#8ac0e8'; elipse(c, 0, -64, 4, 10);
      break;
    }
    case 'palicada': {
      for (let i = -2; i <= 2; i++) {
        const x = i * 10, h = 54 + ((i + v) % 3) * 6;
        c.fillStyle = '#4a3420'; c.fillRect(x - 5, -h, 10, h); poli(c, [x - 5, -h, x, -h - 10, x + 5, -h]);
        c.fillStyle = '#5a4028'; c.fillRect(x - 5, -h, 3, h);
      }
      c.fillStyle = '#2a1e14'; c.fillRect(-25, -40, 50, 4); c.fillRect(-25, -20, 50, 4);
      break;
    }
    case 'parede': case 'rochaVeu': {
      const veu = tipo === 'rochaVeu';
      c.fillStyle = veu ? '#1c1226' : '#24212a'; c.fillRect(-24, -70, 48, 70);
      c.fillStyle = veu ? '#2a1a38' : '#302c36'; c.fillRect(-24, -70, 48, 14);
      c.strokeStyle = veu ? '#140c1c' : '#1a181e'; c.lineWidth = 2;
      for (let y = -56; y < 0; y += 14) { c.beginPath(); c.moveTo(-24, y); c.lineTo(24, y); c.stroke(); const o = (y / 14) % 2 ? 0 : 12; c.beginPath(); c.moveTo(-12 + o, y); c.lineTo(-12 + o, y + 14); c.moveTo(12 + o, y); c.lineTo(12 + o, y + 14); c.stroke(); }
      if (veu) { c.fillStyle = 'rgba(192,96,255,0.5)'; c.fillRect(-4, -40, 3, 10); }
      break;
    }
    case 'cacto': {
      sombraBase(c, 14, 5);
      const alt = 62 + v * 8, g = gradH(c, -8, 8, '#2e5a2a', '#6aa04a');
      c.fillStyle = g; rrect(c, -7, -alt, 14, alt, 7); c.fill();
      const braco = (lado, y, h) => { c.fillStyle = g; rrect(c, lado > 0 ? 5 : -17, y, 12, 8, 4); c.fill(); rrect(c, lado > 0 ? 11 : -17, y - h, 7, h + 6, 3.5); c.fill(); };
      braco(1, -alt * 0.55, 18 + v * 2); if (v % 2) braco(-1, -alt * 0.4, 14);
      c.strokeStyle = 'rgba(20,50,20,0.5)'; c.lineWidth = 1; for (const x of [-3, 2]) { c.beginPath(); c.moveTo(x, -alt + 5); c.lineTo(x, -2); c.stroke(); }
      if (v === 2) { c.fillStyle = '#ff7ab0'; circ(c, 0, -alt - 1, 3); circ(c, 14, -alt * 0.55 - 22, 2.4); }
      break;
    }
    case 'obelisco': {
      sombraBase(c, 18, 6);
      c.fillStyle = gradH(c, -12, 12, '#8a6a3a', '#d8b878'); poli(c, [-11, 0, -8, -96, 0, -106, 8, -96, 11, 0]);
      c.fillStyle = '#ffd34a'; poli(c, [-8, -96, 0, -106, 8, -96]);
      c.save(); c.fillStyle = '#1a8a6a'; c.shadowColor = '#40e0a0'; c.shadowBlur = 6;
      // hieróglifos: ankh, olho, ondas
      c.strokeStyle = '#1a8a6a'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, -84, 2.6, 3.4, 0, 0, 6.28); c.moveTo(0, -80.6); c.lineTo(0, -70); c.moveTo(-4, -77); c.lineTo(4, -77); c.stroke();
      c.beginPath(); c.ellipse(0, -58, 5, 2.4, 0, 0, 6.28); c.stroke(); circ(c, 0, -58, 1.3);
      c.beginPath(); for (let k = 0; k < 2; k++) { c.moveTo(-5, -42 + k * 5); c.quadraticCurveTo(-2.5, -45 + k * 5, 0, -42 + k * 5); c.quadraticCurveTo(2.5, -39 + k * 5, 5, -42 + k * 5); } c.stroke();
      c.fillRect(-4, -26, 8, 2); c.restore(); c.fillStyle = '#6a4a2a'; c.fillRect(-15, -6, 30, 6);
      break;
    }
    case 'ossoGigante': {
      sombraBase(c, 36, 8);
      c.strokeStyle = '#e8dcc0'; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { c.lineWidth = 6 - i * 0.6; c.beginPath(); c.moveTo(-28 + i * 16, 0); c.quadraticCurveTo(-34 + i * 16, -50 + i * 6, -10 + i * 14, -60 + i * 8); c.stroke(); }
      c.lineWidth = 7; c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(0, 2, 34, -6); c.stroke();
      c.fillStyle = '#e8dcc0'; elipse(c, 34, -10, 10, 8); c.fillStyle = '#2a1e14'; circ(c, 37, -11, 2.5);
      break;
    }
    case 'pedraDuna': {
      sombraBase(c, 26, 7);
      c.fillStyle = '#a8784a'; poli(c, [-24, 0, -20, -20, -6, -30, 14, -28, 24, -12, 20, 0]);
      c.fillStyle = '#c8946a'; poli(c, [-20, -20, -6, -30, 14, -28, 4, -18]);
      c.strokeStyle = 'rgba(90,50,20,0.4)'; c.lineWidth = 1.2; for (const y of [-8, -14]) { c.beginPath(); c.moveTo(-22, y); c.lineTo(22, y + 2); c.stroke(); }
      break;
    }
    case 'rochaDuna': case 'basalto': case 'coralParede': case 'paredeCristal': case 'obsidiana': {
      const P = { rochaDuna: ['#8a5a32', '#b07a4a', '#c89a68'], basalto: ['#1a1414', '#2a2220', '#3a302c'], coralParede: ['#1e3a40', '#2a5058', '#3a6a70'], paredeCristal: ['#1a1428', '#2a2040', '#3a3058'], obsidiana: ['#06050c', '#121024', '#1e1c3a'] }[tipo];
      const h = 64 + (v % 3) * 8;
      c.fillStyle = gradH(c, -26, 26, P[0], P[2]); poli(c, [-26, 0, -24, -h + 8, -14, -h, 8, -h + 4, 24, -h + 10, 26, 0]);
      if (tipo === 'rochaDuna') { c.strokeStyle = 'rgba(80,40,10,0.45)'; c.lineWidth = 2; for (let y = -12; y > -h + 8; y -= 12) { c.beginPath(); c.moveTo(-25, y); c.lineTo(25, y + 1); c.stroke(); } }
      if (tipo === 'basalto') { c.strokeStyle = '#0a0606'; c.lineWidth = 1.6; for (const x of [-13, 0, 13]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h + 4); c.stroke(); }
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,100,30,0.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-8, -20); c.lineTo(-4, -30); c.stroke(); c.restore(); }
      if (tipo === 'coralParede') { const cs = ['#ff7a90', '#ffb060', '#c080ff']; for (let i = 0; i < 4; i++) { c.fillStyle = cs[(i + v) % 3]; circ(c, -18 + i * 12, -h + 8 + (i % 2) * 6, 4); circ(c, -14 + i * 12, -h + 4 + (i % 2) * 6, 3); } }
      if (tipo === 'paredeCristal') { c.fillStyle = ['#c080ff', '#80e8ff', '#ff80d0'][v % 3]; poli(c, [-8, -h + 6, -4, -h - 16, 0, -h + 6]); poli(c, [8, -h + 10, 13, -h - 6, 16, -h + 12]); }
      if (tipo === 'obsidiana') { c.strokeStyle = 'rgba(140,170,255,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -h + 6); c.lineTo(-4, -20); c.stroke(); }
      c.fillStyle = U.rgba(P[2], 0.6); poli(c, [-14, -h, 8, -h + 4, 2, -h + 10, -12, -h + 8]);
      break;
    }
    case 'rochaVulcanica': case 'estalagmite': {
      const vul = tipo === 'rochaVulcanica';
      sombraBase(c, 22, 6);
      c.fillStyle = gradH(c, -20, 20, vul ? '#1a1412' : '#2a2440', vul ? '#3a2e2a' : '#4a4068');
      poli(c, vul ? [-20, 0, -16, -26, -6, -40, 4, -30, 12, -44, 20, -18, 18, 0] : [-16, 0, -6, -36, -2, -62 - v * 6, 4, -34, 16, 0]);
      if (vul) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ff6a1a'; c.shadowColor = '#ff6a1a'; c.shadowBlur = 6; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-8, -2); c.lineTo(-4, -16); c.lineTo(-8, -26); c.moveTo(6, -4); c.lineTo(10, -20); c.stroke(); c.restore(); }
      else { c.fillStyle = 'rgba(160,200,255,0.25)'; poli(c, [-2, -60 - v * 6, 1, -34, -3, -36]); }
      break;
    }
    case 'fumarola': {
      sombraBase(c, 26, 8);
      c.fillStyle = gradV(c, -30, 0, '#3a2e2a', '#1a1412'); poli(c, [-26, 0, -12, -26, 12, -26, 26, 0]);
      c.fillStyle = '#1a0a04'; elipse(c, 0, -26, 12, 4);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -26, 0, 0, -26, 14); g.addColorStop(0, '#ffe080'); g.addColorStop(0.5, '#ff6a1a'); g.addColorStop(1, 'rgba(255,60,10,0)');
      c.fillStyle = g; elipse(c, 0, -26, 13, 5); c.restore(); c.fillStyle = 'rgba(120,110,110,0.14)'; circ(c, -4, -42, 8); circ(c, 3, -54, 10); c.fillStyle = 'rgba(120,110,110,0.08)'; circ(c, -2, -70, 13);
      break;
    }
    case 'coral': {
      sombraBase(c, 20, 6);
      const cor = ['#ff6a80', '#ff9a50', '#c070ff', '#40d0c0'][v % 4];
      c.strokeStyle = cor; c.lineCap = 'round';
      const ramo = (x, y, a, L, w) => { if (L < 6) { c.fillStyle = U.shade(cor, 0.3); circ(c, x, y, w); return; } const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); ramo(ex, ey, a - 0.45, L * 0.7, w * 0.75); ramo(ex, ey, a + 0.4, L * 0.65, w * 0.75); };
      ramo(0, 0, -Math.PI / 2, 22, 5);
      break;
    }
    case 'alga': {
      for (let i = 0; i < 3; i++) { const x = -8 + i * 8, h = 70 + ((i + v) % 3) * 18; c.strokeStyle = i % 2 ? '#2a7a5a' : '#3a9a6a'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x - 10, -h * 0.3, x + 10, -h * 0.6, x - 2, -h); c.stroke();
        c.fillStyle = '#5ac08a'; for (let k = 1; k < 4; k++) elipse(c, x + (k % 2 ? 5 : -5), -h * k / 4, 5, 2.2); }
      break;
    }
    case 'conchaGigante': {
      sombraBase(c, 24, 7);
      c.fillStyle = gradH(c, -22, 22, '#d89a8a', '#ffe0d0'); c.beginPath(); c.moveTo(-22, -2); c.quadraticCurveTo(-24, -34, 0, -36); c.quadraticCurveTo(24, -34, 22, -2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(140,70,60,0.5)'; c.lineWidth = 1.3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, -2); c.lineTo(i * 6.5, -32 + Math.abs(i) * 2); c.stroke(); }
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#e8ffff'; c.shadowColor = '#80f0ff'; c.shadowBlur = 10; circ(c, 0, -6, 5); c.restore();
      break;
    }
    case 'cogumeloGigante': {
      sombraBase(c, 26, 7);
      c.fillStyle = gradH(c, -5, 5, '#b8b0c8', '#e8e0f0'); rrect(c, -5, -60, 10, 60, 4); c.fill();
      const cor = ['#40c0b0', '#8060ff', '#ff60c0'][v % 3];
      c.fillStyle = gradV(c, -84, -56, U.shade(cor, 0.3), U.shade(cor, -0.3)); c.beginPath(); c.ellipse(0, -60, 30, 18, 0, Math.PI, 0); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,255,240,0.8)'; for (const [x, y] of [[-14, -66], [0, -72], [12, -64], [-4, -62]]) circ(c, x, y, 2.4); c.restore();
      break;
    }
    case 'arvoreUmbral': {
      c.fillStyle = gradH(c, -6, 6, '#0a0608', '#2a1a20'); poli(c, [-7, 0, -4, -60, 4, -60, 7, 0]);
      c.strokeStyle = '#140c10'; c.lineCap = 'round';
      const galho = (x, y, a, L, w) => { if (L < 7) return; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); galho(ex, ey, a - 0.5, L * 0.7, w * 0.7); galho(ex, ey, a + 0.45, L * 0.66, w * 0.7); };
      galho(0, -58, -Math.PI / 2 - 0.1, 30, 6);
      c.fillStyle = 'rgba(40,6,14,0.92)'; for (const [x, y, r] of [[-16, -96, 20], [12, -104, 22], [0, -120, 18], [-26, -78, 14], [24, -84, 15]]) circ(c, x, y, r);
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#ff3040'; c.shadowColor = '#ff3040'; c.shadowBlur = 8;
      for (let k = 0; k < 6; k++) { const x = -22 + ((k * 37 + v * 13) % 44), y = -118 + ((k * 23 + v * 7) % 40); circ(c, x, y, 1.6); }
      if (v % 2) { elipse(c, -3, -40, 2, 1); elipse(c, 4, -40, 2, 1); } c.restore();
      break;
    }
    case 'estandarte': {
      sombraBase(c, 8, 3);
      c.fillStyle = '#2a1a14'; c.fillRect(-2, -110, 4, 110); c.fillStyle = '#c9a14a'; circ(c, 0, -112, 3);
      c.fillStyle = gradV(c, -104, -40, '#8a0a1e', '#4a0410'); poli(c, [2, -104, 30, -104, 30, -44, 16, -54, 2, -44]);
      c.fillStyle = '#ffd34a'; poli(c, [16, -90, 20, -80, 16, -70, 12, -80]); c.strokeStyle = '#c9a14a'; c.lineWidth = 1.2; c.strokeRect(4, -102, 24, 4);
      break;
    }
    case 'pilarEclipse': {
      sombraBase(c, 20, 6);
      c.fillStyle = gradH(c, -13, 13, '#050403', '#2a2214'); c.fillRect(-12, -110, 24, 110);
      c.fillStyle = '#3a2e14'; c.fillRect(-16, -118, 32, 10); c.fillRect(-16, -8, 32, 8);
      c.strokeStyle = '#c9a14a'; c.lineWidth = 1.2; c.strokeRect(-16, -118, 32, 10);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -136, 4, 0, -136, 22); g.addColorStop(0, 'rgba(255,240,176,0.9)'); g.addColorStop(1, 'rgba(255,180,40,0)'); c.fillStyle = g; circ(c, 0, -136, 22); c.restore();
      c.fillStyle = '#050402'; circ(c, 0, -136, 9); c.strokeStyle = '#ffd34a'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -136, 9, 0, 6.28); c.stroke();
      c.strokeStyle = 'rgba(255,211,74,0.55)'; c.lineWidth = 1; for (let y = -96; y < -16; y += 20) { c.beginPath(); c.moveTo(-6, y); c.lineTo(0, y - 6); c.lineTo(6, y); c.stroke(); }
      break;
    }
    case 'monolito': {
      sombraBase(c, 20, 6);
      c.fillStyle = gradH(c, -14, 14, '#05040c', '#22204a'); poli(c, [-14, 0, -12, -110, 12, -114, 14, 0]);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#7f9fff'; c.shadowColor = '#7f9fff'; c.shadowBlur = 8; c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, -70, 6, 0, 6.28); c.moveTo(0, -90); c.lineTo(0, -50); c.moveTo(-6, -36); c.lineTo(6, -28); c.moveTo(6, -36); c.lineTo(-6, -28); c.stroke();
      c.fillStyle = '#cfe0ff'; circ(c, 0, -126 - (v % 2) * 4, 3); c.restore();
      break;
    }
    case 'nuvem': {
      c.fillStyle = 'rgba(255,255,255,0.9)';
      [[-20, -14, 20], [6, -20, 24], [24, -10, 16], [0, -6, 18]].forEach(([x, y, r]) => circ(c, x, y, r));
      c.fillStyle = 'rgba(200,220,245,0.6)'; elipse(c, 0, 0, 40, 8);
      break;
    }
  }
}

/* ---------- Tiles de chão ---------- */
function criarTiles(def, seed) {
  const T = { chao: [], cam: [], liq: [] };
  const rng = mulberry32(seed + 99);
  const fazer = (base, estilo) => {
    const cv = novoCanvas(TILE, TILE), c = cv.getContext('2d');
    c.fillStyle = base; c.fillRect(0, 0, TILE, TILE);
    if (estilo === 'pedra' || estilo === 'marmore' || estilo === 'lajota') {
      c.strokeStyle = estilo === 'marmore' ? 'rgba(160,140,90,0.35)' : 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
      c.strokeRect(1, 1, TILE / 2 - 1, TILE / 2 - 1); c.strokeRect(TILE / 2, 1, TILE / 2 - 1, TILE / 2 - 1);
      c.strokeRect(1, TILE / 2, TILE - 2, TILE / 2 - 1);
      if (estilo === 'marmore') { c.strokeStyle = 'rgba(180,170,150,0.25)'; c.beginPath(); c.moveTo(rng() * TILE, 0); c.quadraticCurveTo(rng() * TILE, rng() * TILE, rng() * TILE, TILE); c.stroke(); }
    }
    for (let i = 0; i < 26; i++) {
      c.fillStyle = rng() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
      const s = 1 + rng() * 3; c.fillRect(rng() * TILE, rng() * TILE, s, s);
    }
    if (estilo === 'neve') for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(rng() * TILE, rng() * TILE, 2, 2); }
    return cv;
  };
  for (let i = 0; i < 4; i++) T.chao.push(fazer(def.chao[i % def.chao.length], def.estilo));
  for (let i = 0; i < 3; i++) T.cam.push(fazer(U.shade(def.caminho, (i - 1) * 0.05), def.estilo === 'grama' ? 'lajota' : def.estilo === 'marmore' ? 'marmore' : 'terra'));
  if (def.liquido) for (let i = 0; i < 2; i++) {
    const cv = novoCanvas(TILE, TILE), c = cv.getContext('2d');
    c.fillStyle = def.liquido.cor; c.fillRect(0, 0, TILE, TILE);
    for (let k = 0; k < 8; k++) { c.fillStyle = U.rgba(def.liquido.cor2, 0.12 + rng() * 0.1); c.fillRect(rng() * TILE, rng() * TILE, 6 + rng() * 10, 2); }
    T.liq.push(cv);
  }
  return T;
}

/* ---------- Decalques (detalhes de chão não sólidos) ---------- */
function desenharDecal(c, tipo, x, y, h) {
  switch (tipo) {
    case 'ondaAreia': c.strokeStyle = 'rgba(255,240,200,0.35)'; c.lineWidth = 1.4; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(x + 4, y + 16 + i * 12); c.quadraticCurveTo(x + 24, y + 8 + i * 12 + h * 6, x + 44, y + 16 + i * 12); c.stroke(); } break;
    case 'rachaduraLava': c.save(); c.strokeStyle = 'rgba(255,110,30,0.85)'; c.shadowColor = '#ff6a1a'; c.shadowBlur = 6; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 6, y + 12); c.lineTo(x + 18, y + 24); c.lineTo(x + 16, y + 34); c.lineTo(x + 34, y + 42); c.stroke(); c.restore(); break;
    case 'bolhas': c.strokeStyle = 'rgba(160,240,255,0.35)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 12 + i * 10, y + 18 + h * 14 + (i % 2) * 6, 2 + i, 0, 6.28); c.stroke(); } break;
    case 'conchas': if (h < 0.4) break; c.fillStyle = 'rgba(255,210,200,0.7)'; c.beginPath(); c.arc(x + 24, y + 28, 4, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,240,220,0.6)'; circ(c, x + 34, y + 20, 1.6); break;
    case 'brilhoPrisma': { const cs = ['#ff80d0', '#80e8ff', '#c080ff', '#80ffd0']; for (let i = 0; i < 4; i++) { c.fillStyle = U.rgba(cs[i], 0.6); circ(c, x + 8 + ((h * 97 + i * 11) % 32), y + 8 + ((h * 53 + i * 17) % 32), 1.4); } break; }
    case 'runaVazio': if (h < 0.55) break; c.strokeStyle = 'rgba(127,159,255,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x + 24, y + 26, 10, 0, 6.28); c.moveTo(x + 24, y + 16); c.lineTo(x + 24, y + 36); c.moveTo(x + 15, y + 26); c.lineTo(x + 33, y + 26); c.stroke(); break;
    case 'estrelaChao': c.fillStyle = 'rgba(200,220,255,0.55)'; for (let i = 0; i < 3; i++) circ(c, x + 8 + ((h * 71 + i * 13) % 32), y + 8 + ((h * 37 + i * 19) % 32), 0.9 + (i % 2) * 0.5); break;
    case 'grama': c.strokeStyle = '#3a5a2a'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const px = x + 10 + i * 7 + h * 6; c.beginPath(); c.moveTo(px, y + 34); c.lineTo(px + (i - 2) * 2, y + 24 - h * 6); c.stroke(); } break;
    case 'folhas': c.fillStyle = h > 0.5 ? '#6a3a1a' : '#5a4a1a'; for (let i = 0; i < 3; i++) elipse(c, x + 10 + i * 12, y + 16 + h * 16 + i * 4, 3, 1.8); break;
    case 'flores': c.fillStyle = h > 0.5 ? '#a04060' : '#8080c0'; for (let i = 0; i < 3; i++) circ(c, x + 12 + i * 10, y + 20 + (i % 2) * 8, 2); break;
    case 'neve': c.fillStyle = 'rgba(255,255,255,0.5)'; elipse(c, x + 24, y + 24, 14, 6); break;
    case 'gelo': c.fillStyle = 'rgba(140,190,230,0.35)'; elipse(c, x + 24, y + 26, 12, 5); break;
    case 'pegadas': c.fillStyle = 'rgba(80,100,130,0.25)'; for (let i = 0; i < 3; i++) elipse(c, x + 10 + i * 12, y + 20 + (i % 2) * 8, 2.5, 4); break;
    case 'lama': c.fillStyle = 'rgba(20,16,10,0.4)'; elipse(c, x + 24, y + 26, 15, 6); break;
    case 'junco': c.strokeStyle = '#4a5a2a'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 16 + i * 6, y + 36); c.lineTo(x + 14 + i * 7, y + 18); c.stroke(); } break;
    case 'rachadura': c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 6, y + 10); c.lineTo(x + 20, y + 22); c.lineTo(x + 18, y + 34); c.lineTo(x + 36, y + 42); c.stroke(); break;
    case 'ossos': if (h < 0.5) break; c.fillStyle = 'rgba(184,176,152,0.7)'; c.save(); c.translate(x + 24, y + 26); c.rotate(h * 6); c.fillRect(-7, -1, 14, 2.5); circ(c, -7, 0, 2); circ(c, 7, 0, 2); c.restore(); break;
    case 'sangue': c.fillStyle = 'rgba(100,10,20,0.4)'; elipse(c, x + 24, y + 26, 12, 6); circ(c, x + 36, y + 20, 3); break;
    case 'runa': c.strokeStyle = 'rgba(192,96,255,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 24, y + 24, 10, 0, 5); c.moveTo(x + 24, y + 14); c.lineTo(x + 24, y + 34); c.stroke(); break;
    case 'cinza': c.fillStyle = 'rgba(120,100,130,0.25)'; elipse(c, x + 24, y + 24, 16, 7); break;
    case 'ouro': c.strokeStyle = 'rgba(216,176,72,0.5)'; c.lineWidth = 2; c.strokeRect(x + 12, y + 12, 24, 24); break;
    case 'runaLuz': c.strokeStyle = 'rgba(255,220,120,0.6)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 24, y + 24, 9, 0, 6.28); c.moveTo(x + 15, y + 24); c.lineTo(x + 33, y + 24); c.stroke(); break;
  }
}

/* ---------- Geração de uma zona de combate ---------- */
function gerarZona(def, seed) {
  if (def.id === 'vila') return gerarVila(def);
  if (def.torre) return gerarTorre(def, G.torreAndar || 1);
  if (def.prova) return gerarProva(def);
  if (def.mina) return gerarMina(def);
  const W = 84, H = 84, rng = mulberry32(seed);
  const z = novaZonaBase(def, W, H, seed);
  const id = (x, y) => y * W + x;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < 3 || y < 3 || x >= W - 3 || y >= H - 3) z.t[id(x, y)] = 2;
    else if (def.liquido && fbm(x / 9, y / 9, seed) > def.liquido.lim) z.t[id(x, y)] = 3;
  }
  // obstáculos
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (z.t[id(x, y)] !== 0) continue;
    const dens = def.densidade * (0.3 + fbm(x / 13 + 50, y / 13, seed + 3) * 1.5);
    if (rng() < dens) z.t[id(x, y)] = 1;
  }
  const spawn = { tx: 7, ty: Math.floor(H / 2) };
  const arena = { tx: W - 15, ty: 15 + Math.floor(rng() * (H - 30)) };
  const cavar = (cx, cy, r, cam) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
      const x = Math.round(cx) + dx, y = Math.round(cy) + dy;
      if (x < 3 || y < 3 || x >= W - 3 || y >= H - 3) continue;
      const dd = Math.hypot(dx, dy); if (dd > r) continue;
      z.t[id(x, y)] = 0; if (cam && dd <= r - 1) z.chao[id(x, y)] = 1;
    }
  };
  const trilha = (x0, y0, x1, y1, r, cam) => {
    let x = x0, y = y0, passos = 0; const pts = [];
    while (Math.hypot(x1 - x, y1 - y) > 1.5 && passos++ < 600) {
      const a = Math.atan2(y1 - y, x1 - x) + (rng() - 0.5) * 1.4;
      x = U.clamp(x + Math.cos(a), 5, W - 6); y = U.clamp(y + Math.sin(a), 5, H - 6);
      cavar(x, y, r, cam); pts.push([x, y]);
    }
    return pts;
  };
  const principal = trilha(spawn.tx, spawn.ty, arena.tx, arena.ty, 2.2, true);
  for (let i = 0; i < 6; i++) {
    const o = U.pick(principal) || [spawn.tx, spawn.ty];
    const tx = 8 + Math.floor(rng() * (W - 16)), ty = 8 + Math.floor(rng() * (H - 16));
    trilha(o[0], o[1], tx, ty, 1.6, false); cavar(tx, ty, 3 + rng() * 2.5, false);
  }
  cavar(spawn.tx, spawn.ty, 5, false); cavar(arena.tx, arena.ty, 9.5, false);
  // acessibilidade (flood fill)
  const alc = new Uint8Array(W * H); const fila = [id(spawn.tx, spawn.ty)]; alc[fila[0]] = 1;
  while (fila.length) {
    const k = fila.pop(), x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = id(x + dx, y + dy); if (!alc[n] && z.t[n] === 0) { alc[n] = 1; fila.push(n); }
    }
  }
  for (let k = 0; k < W * H; k++) if (z.t[k] === 0 && !alc[k]) z.t[k] = 1;
  z.alcance = alc;
  // decoração sólida
  const decor = def.decor;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = id(x, y);
    if (z.t[k] === 1) z.deco.push({ x: x * TILE + TILE / 2 + (rng() - 0.5) * 10, y: y * TILE + TILE - 4, tipo: decor[Math.floor(rng() * decor.length)], v: Math.floor(rng() * 4) });
    else if (z.t[k] === 2) {
      let perto = false;
      for (let dy = -2; dy <= 2 && !perto; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && z.t[id(xx, yy)] !== 2) { perto = true; break; } }
      if (perto) z.deco.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE - 2, tipo: def.borda, v: Math.floor(rng() * 4), borda: true });
    } else if (z.t[k] === 0 && rng() < 0.16) z.decal[k] = 1 + Math.floor(rng() * def.decals.length);
  }
  // tochas ao longo da trilha
  if (def.tocha) for (let i = 10; i < principal.length - 10; i += 16) {
    const [px, py] = principal[i];
    for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
      const tx = Math.round(px + dx), ty = Math.round(py + dy), k = id(tx, ty);
      if (z.t[k] === 0) { z.t[k] = 1; z.deco.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE - 4, tipo: 'tocha', v: 0 }); break; }
    }
  }
  // braseiros da arena
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, tx = Math.round(arena.tx + Math.cos(a) * 8), ty = Math.round(arena.ty + Math.sin(a) * 8), k = id(tx, ty);
    if (z.t[k] === 0) { z.t[k] = 1; z.deco.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE - 4, tipo: 'braseiro', v: 0 }); }
  }
  z.spawn = { x: spawn.tx * TILE + TILE / 2, y: spawn.ty * TILE + TILE / 2 };
  z.arena = { x: arena.tx * TILE + TILE / 2, y: arena.ty * TILE + TILE / 2, r: 9 * TILE };
  z.portais.push({ x: z.spawn.x - 70, y: z.spawn.y, destino: 'vila', nome: 'Portal para a Vila' });
  // pontos de grupos de inimigos
  const cands = [];
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
    const k = id(x, y); if (z.t[k] !== 0 || !alc[k]) continue;
    if (Math.hypot(x - spawn.tx, y - spawn.ty) < 15) continue;
    if (Math.hypot(x - arena.tx, y - arena.ty) < 12) continue;
    cands.push([x, y]);
  }
  for (let i = cands.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [cands[i], cands[j]] = [cands[j], cands[i]]; }
  for (const [x, y] of cands) {
    if (z.pacotes.length >= 30) break;
    if (z.pacotes.some(p => Math.hypot(p.tx - x, p.ty - y) < 7)) continue;
    const frac = U.clamp((x - spawn.tx) / (arena.tx - spawn.tx), 0, 1);
    z.pacotes.push({ tx: x, ty: y, frac });
  }
  finalizarZona(z);
  return z;
}

/* ---------- Andar da Torre dos Desafios: um salão fechado com o(s) chefe(s) ---------- */
function gerarTorre(def, andar) {
  const W = 28, H = 24, info = infoAndar(andar);
  def = Object.assign({}, def, { nome: `Torre dos Desafios — Andar ${andar}`, nivel: [info.nivel, info.nivel + 1], andar });
  const z = novaZonaBase(def, W, H, 900 + andar);
  const id = (x, y) => y * W + x, rng = mulberry32(900 + andar);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const borda = x < 3 || y < 3 || x >= W - 3 || y >= H - 3;
    if (borda) z.t[id(x, y)] = 2; else if (Math.hypot(x - W / 2, y - 11) < 6.5) z.chao[id(x, y)] = 1;
    else if (rng() < 0.12) z.decal[id(x, y)] = 1 + Math.floor(rng() * def.decals.length);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (z.t[id(x, y)] !== 2) continue;
    const perto = x >= 2 && y >= 2 && x <= W - 3 && y <= H - 3;
    if (perto) z.deco.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE - 2, tipo: 'parede', v: (x + y) % 4, borda: true });
  }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, tx = Math.round(W / 2 + Math.cos(a) * 9), ty = Math.round(11 + Math.sin(a) * 7);
    if (ty > 15) continue; // nada no caminho da entrada
    if (z.t[id(tx, ty)] === 0) { z.t[id(tx, ty)] = 1; z.deco.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE - 4, tipo: i % 2 ? 'braseiro' : 'pilar', v: i % 4 }); } }
  z.spawn = { x: (W / 2) * TILE, y: (H - 4.5) * TILE };
  z.centro = { x: (W / 2) * TILE, y: 10 * TILE };
  z.alcance = new Uint8Array(W * H).fill(1); z.explorado.fill(1);
  z.luzes.push({ x: z.centro.x, y: z.centro.y, r: 420, cor: '#b070ff' });
  finalizarZona(z);
  return z;
}

/* ---------- Vale do Alce Ancestral (Prova do Herói) ---------- */
function gerarProva(def) {
  const W = 40, H = 32, seed = 5150;
  const z = novaZonaBase(def, W, H, seed);
  const id = (x, y) => y * W + x, rng = mulberry32(seed);
  const cx = W / 2, cy = 13;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    // clareira oval + trilha de entrada vinda do sul
    const dentro = ((x - cx) / 16) ** 2 + ((y - cy) / 11) ** 2 < 1 || (Math.abs(x - cx) < 3 && y >= cy && y < H - 3);
    if (!dentro) { z.t[id(x, y)] = 2; continue; }
    if (Math.abs(x - cx) < 2 && y > cy + 4) z.chao[id(x, y)] = 1;
    else if (Math.hypot(x - cx, (y - cy) * 1.3) < 4.5) z.chao[id(x, y)] = 1;
    else if (rng() < 0.16) z.decal[id(x, y)] = 1 + Math.floor(rng() * def.decals.length);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // borda de pinheiros só onde encosta na clareira
    if (z.t[id(x, y)] !== 2) continue;
    let viz = false; for (let dy = -2; dy <= 2 && !viz; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && z.t[id(xx, yy)] === 0) { viz = true; break; } }
    if (viz && rng() < 0.85) z.deco.push({ x: x * TILE + TILE / 2 + (rng() - 0.5) * 10, y: y * TILE + TILE - 4, tipo: rng() < 0.75 ? 'pinheiro' : 'arvore', v: Math.floor(rng() * 4), borda: true });
  }
  // algumas árvores, pedras e cogumelos dentro da clareira (longe do centro e da trilha)
  for (let i = 0; i < 26; i++) {
    const x = 4 + Math.floor(rng() * (W - 8)), y = 3 + Math.floor(rng() * (H - 8));
    if (z.t[id(x, y)] !== 0 || Math.hypot(x - cx, (y - cy) * 1.2) < 8 || Math.abs(x - cx) < 4) continue;
    z.t[id(x, y)] = 1; z.deco.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE - 4, tipo: U.pick(['arvore', 'pinheiro', 'pedra', 'arbusto', 'cogumeloBrilho']), v: Math.floor(rng() * 4) });
  }
  // círculo de pedras rúnicas no centro (onde o Domador aparece)
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5, tx = Math.round(cx + Math.cos(a) * 6), ty = Math.round(cy + Math.sin(a) * 4.5);
    if (ty > cy + 3) continue;
    if (z.t[id(tx, ty)] === 0) { z.t[id(tx, ty)] = 1; z.deco.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE - 4, tipo: i % 2 ? 'obelisco' : 'braseiro', v: i % 4 }); } }
  z.spawn = { x: cx * TILE, y: (H - 4.5) * TILE };
  z.centro = { x: cx * TILE, y: cy * TILE };
  z.alcance = new Uint8Array(W * H).fill(1); z.explorado.fill(1);
  z.luzes.push({ x: z.centro.x, y: z.centro.y, r: 460, cor: '#ffd27a' });
  for (const [dx, dy] of [[-9, -2], [9, -2], [-7, 6], [7, 6]]) z.luzes.push({ x: (cx + dx) * TILE, y: (cy + dy) * TILE, r: 220, cor: '#9be07a' });
  finalizarZona(z);
  return z;
}

/* ---------- Mina de Cristal ---------- */
function gerarMina(def) {
  const W = 46, H = 34, seed = 7331;
  const z = novaZonaBase(def, W, H, seed); const id = (x, y) => y * W + x, rng = mulberry32(seed);
  // caverna: várias câmaras ligadas
  const salas = [[23, 27, 7, 4], [23, 18, 13, 6], [10, 13, 7, 5], [36, 12, 7, 5], [23, 7, 9, 4], [11, 24, 5, 4], [36, 24, 5, 4]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let dentro = salas.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + (rng() - 0.5) * 0.25);
    if (Math.abs(x - 23) < 3 && y > 6 && y < H - 2) dentro = true; // corredor central
    if (Math.abs(y - 15) < 2 && x > 8 && x < 38) dentro = true;
    if (Math.abs(y - 24) < 2 && x > 10 && x < 37) dentro = true;
    if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) dentro = false;
    if (!dentro) { z.t[id(x, y)] = 2; continue; }
    if (rng() < 0.14) z.decal[id(x, y)] = 1 + Math.floor(rng() * def.decals.length);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // parede só na borda da caverna
    if (z.t[id(x, y)] !== 2) continue; let viz = false;
    for (let dy = -1; dy <= 1 && !viz; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && z.t[id(xx, yy)] === 0) { viz = true; break; } }
    if (viz) z.deco.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE - 2, tipo: 'parede', v: (x + y) % 4, borda: true });
  }
  // cristais: posições fixas (o progresso fica salvo por cristal)
  z.cristais = [];
  const plano = [['ancestral', 23, 6], ['colossal', 8, 12], ['colossal', 38, 11], ['grande', 15, 15], ['grande', 31, 15], ['grande', 11, 24], ['grande', 36, 24],
    ['medio', 17, 18], ['medio', 29, 18], ['medio', 13, 11], ['medio', 33, 11], ['medio', 19, 8], ['medio', 27, 8], ['medio', 16, 25],
    ['pequeno', 19, 21], ['pequeno', 27, 21], ['pequeno', 20, 27], ['pequeno', 26, 27], ['pequeno', 9, 15], ['pequeno', 37, 15], ['pequeno', 31, 25], ['pequeno', 14, 22], ['pequeno', 33, 22], ['pequeno', 22, 13], ['pequeno', 24, 13]];
  plano.forEach(([tam, tx, ty], i) => { if (z.t[id(tx, ty)] !== 0) return; z.t[id(tx, ty)] = 1;
    const cr = { idx: i, tam, x: tx * TILE + TILE / 2, y: ty * TILE + TILE - 6 }; z.cristais.push(cr);
    z.interativos.push({ id: 'cristal', cr, x: cr.x, y: cr.y, r: 70 + CRISTAIS[tam].esc * 18, nome: CRISTAIS[tam].nome });
    z.luzes.push({ x: cr.x, y: cr.y - 20, r: 90 + CRISTAIS[tam].esc * 60, cor: '#b46bff' }); });
  for (let i = 0; i < 14; i++) { const x = 3 + Math.floor(rng() * (W - 6)), y = 3 + Math.floor(rng() * (H - 6));
    if (z.t[id(x, y)] === 0 && Math.abs(x - 23) > 2 && !z.cristais.some(c => Math.hypot(c.x / TILE - x, c.y / TILE - y) < 2.2)) { z.t[id(x, y)] = 1; z.deco.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE - 4, tipo: rng() < 0.6 ? 'estalagmite' : 'pedra', v: Math.floor(rng() * 4) }); } }
  z.spawn = { x: 23.5 * TILE, y: (H - 4) * TILE };
  z.portais.push({ x: 23.5 * TILE, y: (H - 2.6) * TILE, destino: 'vila', nome: 'Sair da Mina (Vila)' });
  z.alcance = new Uint8Array(W * H).fill(1); z.explorado.fill(1);
  for (const [x, y] of [[23, 28], [23, 18], [10, 13], [36, 12], [23, 7]]) z.luzes.push({ x: x * TILE, y: y * TILE, r: 260, cor: '#ffb070', fogo: true });
  finalizarZona(z);
  for (const cr of z.cristais) { const k = Math.floor((cr.y - 1) / TILE) * W + Math.floor(cr.x / TILE); z.t[k] = 4; z.obst.set(k, { x: cr.x, y: cr.y - 8, r: 14 + CRISTAIS[cr.tam].esc * 8 }); }
  return z;
}

function novaZonaBase(def, W, H, seed) {
  return { def, w: W, h: H, seed, t: new Uint8Array(W * H), chao: new Uint8Array(W * H), decal: new Uint8Array(W * H),
    deco: [], predios: [], luzes: [], npcs: [], portais: [], interativos: [], pacotes: [], saidas: [], tiles: criarTiles(def, seed), explorado: new Uint8Array(W * H) };
}

const COR_GRAMA = { vila: '#4e6e36', floresta: '#3c5c2c', pantano: '#4a5a2a', alemveu: '#5a3a70' };
// raio de colisão da BASE de cada objeto (px). Paredes/cercas continuam ocupando o bloco inteiro.
const RAIO_DECO = { tocha: 8, vela: 8, poste: 8, junco: 9, alga: 9, cogumeloBrilho: 10, arbusto: 12, arbustoLuz: 12, ossada: 12, cacto: 12,
  pinheiro: 13, pinheiroNeve: 13, arvoreMorta: 12, arvorePantano: 14, arvore: 14, arvoreUmbral: 14, coral: 13, lapide: 13, cristalGelo: 14, cristalLuz: 14,
  braseiro: 14, barril: 14, fumarola: 14, cristalBrasa: 14, estalagmite: 14, fragmentoEstrela: 14, pilar: 16, colunaDourada: 16, caixote: 16, cristalPrisma: 16,
  cristalVeu: 16, pedra: 17, pedraNeve: 17, gargula: 18, obelisco: 18, monolito: 18, basalto: 18, obsidiana: 18, rochaVeu: 18, pedraDuna: 18, cogumeloGigante: 18,
  rochaDuna: 20, rochaVulcanica: 20, sarcofago: 20, ruina: 20, conchaGigante: 20, ossoGigante: 22, quadro: 16, fonte: 30 };
const DECO_PAREDE = new Set(['palicada', 'parede', 'coralParede', 'paredeCristal', 'nuvem']);
// troca o bloco 48x48 de cada objeto por um círculo do tamanho da base (tile 4 = obstáculo redondo)
function obstaculosRedondos(z) {
  z.obst = new Map();
  for (const d of z.deco) {
    if (d.borda || DECO_PAREDE.has(d.tipo)) continue;
    const tx = Math.floor(d.x / TILE), ty = Math.floor((d.y - 1) / TILE); if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) continue;
    const k = ty * z.w + tx; if (z.t[k] !== 1 && z.t[k] !== 4) continue;
    if (z.predios && z.predios.some(p => tx >= p.tx && tx < p.tx + p.w && ty >= p.ty && ty < p.ty + p.h)) continue;
    z.t[k] = 4; z.obst.set(k, { x: d.x, y: d.y - 6, r: RAIO_DECO[d.tipo] || 16 });
  }
}
function finalizarZona(z) {
  obstaculosRedondos(z);
  z.grama = new Uint8Array(z.w * z.h); z.corGrama = COR_GRAMA[z.def.id];
  if (z.corGrama) for (let ty = 0; ty < z.h; ty++) for (let tx = 0; tx < z.w; tx++) { const k = ty * z.w + tx; if (z.t[k] === 0 && !z.chao[k] && hash2(tx, ty, 77) < 0.3) z.grama[k] = 2 + Math.floor(hash2(tx, ty, 78) * 3); }
  if (z.def.liquido && (z.def.liquido.lava || z.def.liquido.estrelas)) { // lava (e o vazio estrelado) iluminam o entorno
    const Lq = z.def.liquido, passo = Lq.lava ? 4 : 7;
    for (let y = 2; y < z.h; y += passo) for (let x = 2; x < z.w; x += passo) if (z.t[y * z.w + x] === 3) z.luzes.push({ x: x * TILE + 24, y: y * TILE + 24, r: Lq.lava ? 190 : 120, cor: Lq.lava ? '#ff6a1a' : '#6a80ff', fogo: !!Lq.lava });
  }
  for (const d of z.deco) { const L = DECOR[d.tipo] && DECOR[d.tipo].luz; if (L) z.luzes.push({ x: d.x, y: d.y - (d.tipo === 'tocha' ? 52 : d.tipo === 'poste' ? 76 : 20), r: L.r, cor: L.cor, fogo: d.tipo === 'tocha' || d.tipo === 'braseiro' || d.tipo === 'vela' }); }
  z.deco.sort((a, b) => a.y - b.y);
  // grade espacial para desenhar só o visível
  z.decoGrade = new Map();
  z.deco.forEach(d => { const k = Math.floor(d.y / (TILE * 4)); if (!z.decoGrade.has(k)) z.decoGrade.set(k, []); z.decoGrade.get(k).push(d); });
  criarMinimapa(z);
}

/* ---------- Vila de Corvalis (mapa fixo) ---------- */
function gerarVila(def) {
  const W = 58, H = 46;
  const z = novaZonaBase(def, W, H, 7);
  const id = (x, y) => y * W + x;
  const rng = mulberry32(42);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < 4 || y < 4 || x >= W - 4 || y >= H - 4) z.t[id(x, y)] = 2;
  }
  // portão oeste: Mina de Cristal
  for (let y = 23; y <= 25; y++) for (let x = 0; x < 4; x++) z.t[id(x, y)] = 0;
  z.saidas.push({ x1: 0, y1: 23 * TILE, x2: 1.2 * TILE, y2: 26 * TILE, destino: 'mina' });
  z.deco.push({ x: 1.75 * TILE, y: 26 * TILE - 2, tipo: 'entradaMina', v: 0, borda: true }); // boca da mina no lugar da mata
  z.interativos.push({ id: 'irMina', x: 4.5 * TILE, y: 24.5 * TILE, r: 110, nome: '⛏ Entrar na Mina de Cristal (cristais roxos para refinar armaduras)' });
  z.luzes.push({ x: 3 * TILE, y: 24.5 * TILE, r: 200, cor: '#b46bff' });
  // portão leste
  for (let y = 23; y <= 25; y++) for (let x = W - 4; x < W; x++) z.t[id(x, y)] = 0;
  z.saidas.push({ x1: (W - 1.2) * TILE, y1: 23 * TILE, x2: W * TILE, y2: 26 * TILE, destino: 'floresta' });
  // estradas
  for (let x = 4; x < W; x++) for (let y = 23; y <= 25; y++) z.chao[id(x, y)] = 1;
  for (let y = 13; y < H - 4; y++) for (let x = 28; x <= 30; x++) z.chao[id(x, y)] = 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - 29, y - 24) < 6) z.chao[id(x, y)] = 1;
  for (let y = 33; y < 40; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - 29, y - 36) < 3.6) z.chao[id(x, y)] = 1;
  const predio = (tipo, tx, ty, w, h, extra = {}) => {
    z.predios.push(Object.assign({ tipo, tx, ty, w, h, x: tx * TILE, y: ty * TILE, pw: w * TILE, ph: h * TILE }, extra));
    for (let y = ty; y < ty + h; y++) for (let x = tx; x < tx + w; x++) z.t[id(x, y)] = 1;
  };
  predio('farol', 25, 3, 9, 8);
  z.farol = { x: 29.5 * TILE, y: 11 * TILE - 10 - 560 + 36 };
  predio('tenda', 9, 18, 6, 3);
  predio('casa', 6, 7, 6, 4, { cor: '#5a4632', tel: '#3a2626' });
  predio('casa', 42, 7, 7, 4, { cor: '#4e3e2e', tel: '#2a2a36' });
  predio('casa', 45, 15, 6, 4, { cor: '#5a4632', tel: '#3a2a22' });
  predio('casa', 6, 31, 6, 4, { cor: '#4e3e2e', tel: '#2a3026' });
  predio('casa', 42, 31, 7, 4, { cor: '#5a4632', tel: '#3a2626', estabulo: true }); // Estábulo de Lúmen
  predio('casa', 15, 38, 6, 3, { cor: '#4e3e2e', tel: '#2a2a36' });
  predio('forja', 15, 13, 5, 3);
  predio('tenda', 35, 27, 5, 2, { trajes: true });
  predio('torre', 48, 26, 5, 4);
  const deco = (tipo, tx, ty, solido = true) => { if (solido) z.t[id(tx, ty)] = 1; z.deco.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE - 4, tipo, v: Math.floor(rng() * 4) }); };
  deco('fonte', 29, 24);
  for (const [x, y] of [[28, 23], [30, 23], [28, 24], [30, 24], [28, 25], [30, 25], [29, 23], [29, 25]]) z.t[id(x, y)] = 1;
  for (const [x, y] of [[23, 5], [23, 8], [35, 5], [35, 8], [22, 11], [37, 11]]) deco('arvore', x, y);
  for (const [x, y] of [[24, 12], [34, 12]]) deco('braseiro', x, y);
  deco('quadro', 36, 19);
  // postes de luz e tochas
  for (const [x, y] of [[26, 22], [32, 22], [26, 27], [32, 27], [20, 22], [38, 22], [12, 22], [46, 22], [27, 33], [31, 33], [21, 13], [37, 13]]) deco(y === 13 ? 'tocha' : 'poste', x, y);
  for (const [x, y] of [[13, 21], [15, 20], [8, 21], [41, 11], [50, 19], [12, 35], [48, 35], [22, 41]]) deco(U.pick(['barril', 'caixote']), x, y);
  for (const [x, y] of [[18, 6], [40, 4 + 1], [52, 10], [5, 16], [52, 28], [36, 41], [10, 41], [47, 41], [20, 30], [44, 27], [52, 40]]) if (z.t[id(x, y)] === 0) deco('arvore', x, y);
  // paliçada e floresta ao redor
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (z.t[id(x, y)] !== 2) continue;
    const interno = x === 3 || y === 3 || x === W - 4 || y === H - 4;
    if (interno && !(x === W - 4 && y >= 22 && y <= 26) && !(x === 3 && y >= 22 && y <= 26)) z.deco.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE - 2, tipo: 'palicada', v: (x + y) % 4 });
    else if (!interno && (x >= 1 && y >= 1 && x <= W - 2 && y <= H - 2) && !(x < 4 && y >= 19 && y <= 28) && rng() < 0.7) z.deco.push({ x: x * TILE + TILE / 2 + (rng() - 0.5) * 10, y: y * TILE + TILE - 4, tipo: 'pinheiro', v: Math.floor(rng() * 4), borda: true });
  }
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) if (z.t[id(x, y)] === 0 && !z.chao[id(x, y)] && rng() < 0.2) z.decal[id(x, y)] = 1 + Math.floor(rng() * 3);
  z.def = Object.assign({}, def, { decals: ['grama', 'flores', 'folhas'] });
  // NPCs e interações
  z.npcs.push({ id: 'elora', x: 31.5 * TILE, y: 13.2 * TILE, ...NPCS.elora });
  z.npcs.push({ id: 'gargula', x: 17.5 * TILE, y: 16.8 * TILE, ...NPCS.gargula });
  z.npcs.push({ id: 'bram', x: 12 * TILE, y: 21.9 * TILE, ...NPCS.bram });
  z.npcs.push({ id: 'costureira', x: 37.5 * TILE, y: 29.55 * TILE, ...NPCS.costureira });
  z.manequins = [{ x: 34.3 * TILE, y: 29.5 * TILE, i: 0 }, { x: 40.7 * TILE, y: 29.5 * TILE, i: 1 }];
  for (const [x, y] of [[34, 29], [40, 29]]) z.t[id(x, y)] = 1;
  z.npcs.push({ id: 'mira', x: 35 * TILE, y: 20.6 * TILE, ...NPCS.mira });
  z.interativos.push({ id: 'elora', x: 31.5 * TILE, y: 13.2 * TILE, r: 80, nome: 'Falar com o Oráculo Seren' });
  z.interativos.push({ id: 'bram', x: 12 * TILE, y: 21.9 * TILE, r: 80, nome: 'Comerciar com Tilde' });
  z.interativos.push({ id: 'mira', x: 35 * TILE, y: 20.6 * TILE, r: 80, nome: 'Contratos com Vargo, o Caçador' });
  z.interativos.push({ id: 'costureira', x: 37.5 * TILE, y: 29.55 * TILE, r: 90, nome: 'Trajes grátis (BETA) com Lyssandra' });
  z.luzes.push({ x: 37.5 * TILE, y: 28.6 * TILE, r: 170, cor: '#c890ff' });
  z.npcs.push({ id: 'estabulo', x: 43.4 * TILE, y: 35.6 * TILE, ...NPCS.estabulo });
  z.interativos.push({ id: 'estabulo', x: 43.4 * TILE, y: 35.6 * TILE, r: 100, nome: 'Estábulo de Lúmen (Hilda)' });
  z.npcs.push({ id: 'intendente', x: 45.6 * TILE, y: 29.7 * TILE, ...NPCS.intendente });
  z.interativos.push({ id: 'intendente', x: 45.6 * TILE, y: 29.7 * TILE, r: 80, nome: 'Empório do Desafio (Dorian)' });
  z.luzes.push({ x: 45.6 * TILE, y: 29.1 * TILE, r: 150, cor: '#ffd34a' });
  z.interativos.push({ id: 'torre', x: 50.5 * TILE, y: 30.4 * TILE, r: 90, nome: 'Torre dos Desafios (nível 70+)' });
  z.luzes.push({ x: 50.5 * TILE, y: 29.5 * TILE, r: 200, cor: '#b070ff' }, { x: 50.5 * TILE, y: 26 * TILE - 330, r: 260, cor: '#c890ff' });
  z.interativos.push({ id: 'quadro', x: 36.5 * TILE, y: 20 * TILE, r: 70, nome: 'Quadro de Recompensas' });
  z.interativos.push({ id: 'gargula', x: 17.5 * TILE, y: 16.8 * TILE, r: 95, nome: 'Forja de Brunna' });
  z.portais.push({ x: 29.5 * TILE, y: 36.5 * TILE, destino: null, nome: 'Portal Arcano' });
  z.spawn = { x: 29.5 * TILE, y: 31 * TILE };
  z.luzes.push({ x: z.farol.x, y: z.farol.y, r: 420, cor: '#ffe0a0' });
  z.luzes.push({ x: 29.5 * TILE, y: 10 * TILE, r: 220, cor: '#ffc070', fogo: true });
  z.luzes.push({ x: 18 * TILE, y: 15 * TILE, r: 180, cor: '#ff7a30', fogo: true }); // forja
  z.predios.forEach(p => { if (p.tipo === 'casa') z.luzes.push({ x: p.x + p.pw * 0.7, y: p.y + p.ph - 40, r: 110, cor: '#ffb050', fogo: true }); });
  z.alcance = new Uint8Array(W * H).fill(1);
  z.explorado.fill(1);
  finalizarZona(z);
  return z;
}

/* ---------- Prédios ---------- */
const PREDIO_CACHE = {};
function spritePredio(p) {
  const k = p.tipo + p.tx + '_' + p.ty; if (PREDIO_CACHE[k]) return PREDIO_CACHE[k];
  const extra = p.tipo === 'farol' ? 520 : p.tipo === 'catedral' ? 200 : p.tipo === 'torre' ? 360 : 100, RS = 1.5;
  const cv = novoCanvas((p.pw + 40) * RS, (p.ph + extra) * RS), c = cv.getContext('2d');
  c.scale(RS, RS); c.translate(20, extra); const w = p.pw, h = p.ph;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-8, h - 10, w + 16, 18);
  if (p.tipo === 'farol') desenharFarol(c, w, h);
  else if (p.tipo === 'catedral') {
    const pedra = '#4a4652', pedraC = '#5a5664', esc = '#2c2a32';
    const torreW = 120;
    // corpo
    c.fillStyle = pedra; c.fillRect(torreW - 10, h - 280, w - 2 * torreW + 20, 280);
    // telhado
    c.fillStyle = '#25232c'; poli(c, [torreW - 20, h - 280, w / 2, h - 430, w - torreW + 20, h - 280]);
    c.fillStyle = '#302d38'; poli(c, [w / 2, h - 430, w - torreW + 20, h - 280, w / 2, h - 280]);
    // torres
    for (const tx of [0, w - torreW]) {
      c.fillStyle = pedraC; c.fillRect(tx, h - 360, torreW, 360);
      c.fillStyle = pedra; c.fillRect(tx + torreW * 0.6, h - 360, torreW * 0.4, 360);
      c.fillStyle = '#1e1c24'; poli(c, [tx - 6, h - 360, tx + torreW / 2, h - 560, tx + torreW + 6, h - 360]);
      c.fillStyle = '#c9a14a'; c.fillRect(tx + torreW / 2 - 2, h - 590, 4, 34); c.fillRect(tx + torreW / 2 - 10, h - 580, 20, 4);
      for (let i = 0; i < 2; i++) { const wy = h - 320 + i * 120; c.fillStyle = esc; c.beginPath(); c.moveTo(tx + 40, wy + 70); c.lineTo(tx + 40, wy + 20); c.quadraticCurveTo(tx + 60, wy - 10, tx + 80, wy + 20); c.lineTo(tx + 80, wy + 70); c.fill(); c.fillStyle = 'rgba(160,80,255,0.55)'; c.fillRect(tx + 46, wy + 26, 28, 40); }
    }
    // blocos
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1;
    for (let y = h - 270; y < h; y += 22) { c.beginPath(); c.moveTo(torreW - 10, y); c.lineTo(w - torreW + 10, y); c.stroke(); }
    // rosácea
    const rx = w / 2, ry = h - 220;
    c.fillStyle = esc; circ(c, rx, ry, 54);
    const g = c.createRadialGradient(rx, ry, 4, rx, ry, 48); g.addColorStop(0, '#ffd0ff'); g.addColorStop(0.4, '#b050ff'); g.addColorStop(1, '#4a1a7a');
    c.fillStyle = g; circ(c, rx, ry, 46);
    c.strokeStyle = esc; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(a) * 46, ry + Math.sin(a) * 46); c.stroke(); }
    // janelas laterais
    for (const wx of [torreW + 30, w - torreW - 70]) { c.fillStyle = esc; c.beginPath(); c.moveTo(wx, h - 60); c.lineTo(wx, h - 160); c.quadraticCurveTo(wx + 20, h - 200, wx + 40, h - 160); c.lineTo(wx + 40, h - 60); c.fill(); c.fillStyle = 'rgba(160,80,255,0.45)'; c.fillRect(wx + 6, h - 150, 28, 84); }
    // porta
    c.fillStyle = esc; c.beginPath(); c.moveTo(rx - 50, h); c.lineTo(rx - 50, h - 90); c.quadraticCurveTo(rx, h - 160, rx + 50, h - 90); c.lineTo(rx + 50, h); c.fill();
    c.fillStyle = '#3a2618'; c.beginPath(); c.moveTo(rx - 40, h); c.lineTo(rx - 40, h - 86); c.quadraticCurveTo(rx, h - 145, rx + 40, h - 86); c.lineTo(rx + 40, h); c.fill();
    c.strokeStyle = '#1e140c'; c.lineWidth = 3; c.beginPath(); c.moveTo(rx, h); c.lineTo(rx, h - 118); c.stroke();
    c.fillStyle = '#c9a14a'; circ(c, rx - 8, h - 50, 3); circ(c, rx + 8, h - 50, 3);
    c.fillStyle = '#5a5664'; c.fillRect(rx - 70, h - 10, 140, 10);
  } else if (p.tipo === 'casa') {
    const parede = p.cor, tel = p.tel;
    c.fillStyle = parede; c.fillRect(0, h - 110, w, 110);
    c.strokeStyle = '#2a1e14'; c.lineWidth = 6; c.strokeRect(3, h - 107, w - 6, 104);
    c.beginPath(); for (let x = 60; x < w; x += 70) { c.moveTo(x, h - 110); c.lineTo(x, h); } c.moveTo(0, h - 55); c.lineTo(w, h - 55); c.stroke();
    c.fillStyle = tel; poli(c, [-14, h - 104, 20, h - 200, w - 20, h - 200, w + 14, h - 104]);
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = h - 190; y < h - 104; y += 14) c.fillRect(-10 + (h - 104 - y) * 0.3, y, w + 20 - (h - 104 - y) * 0.6, 3);
    c.fillStyle = '#2a1e14'; c.fillRect(w * 0.15, h - 70, 34, 70); c.fillStyle = '#4a3220'; c.fillRect(w * 0.15 + 4, h - 66, 26, 66);
    c.fillStyle = '#ffb050'; c.fillRect(w * 0.6, h - 85, 34, 28); c.strokeStyle = '#2a1e14'; c.lineWidth = 3; c.strokeRect(w * 0.6, h - 85, 34, 28); c.beginPath(); c.moveTo(w * 0.6 + 17, h - 85); c.lineTo(w * 0.6 + 17, h - 57); c.stroke();
    c.fillStyle = '#3a3038'; c.fillRect(w - 50, h - 230, 20, 40);
    if (p.estabulo) { // Estábulo: placa com ferradura, fardos de feno e cocho
      c.fillStyle = '#1e140c'; rrect(c, w / 2 - 86, h - 136, 172, 28, 6); c.fill(); c.strokeStyle = '#c9a05a'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#ffe9b0'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('🐎 ESTÁBULO DE LÚMEN', w / 2, h - 117); c.textAlign = 'left';
      c.strokeStyle = '#c9a05a'; c.lineWidth = 5; c.beginPath(); c.arc(w * 0.15 + 17, h - 84, 10, Math.PI * 0.15, Math.PI * 0.85, true); c.stroke();
      for (const [x, y] of [[w - 70, h - 26], [w - 44, h - 26], [w - 57, h - 46]]) { c.fillStyle = '#d8b04a'; rrect(c, x, y, 30, 22, 4); c.fill(); c.strokeStyle = '#8a6a20'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 4, y + 7); c.lineTo(x + 26, y + 7); c.moveTo(x + 4, y + 15); c.lineTo(x + 26, y + 15); c.stroke(); }
      c.fillStyle = '#4a3220'; c.fillRect(w * 0.32, h - 20, 46, 18); c.fillStyle = '#7ab0d8'; c.fillRect(w * 0.32 + 4, h - 17, 38, 5);
    }
  } else if (p.tipo === 'tenda' && p.trajes) {
    // Ateliê de Lyssandra: toldo violeta/dourado, cortinas e rolos de tecido
    c.fillStyle = '#2a1a30'; c.fillRect(4, h - 130, 8, 130); c.fillRect(w - 12, h - 130, 8, 130);
    c.fillStyle = '#ffd34a'; circ(c, 8, h - 132, 5); circ(c, w - 8, h - 132, 5);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#5a2a8a' : '#e8d8ff'; poli(c, [i * w / 6 - 4, h - 130, (i + 1) * w / 6 + 4, h - 130, (i + 1) * w / 6 + 8, h - 98, i * w / 6 + 2, h - 98]); }
    c.fillStyle = '#ffd34a'; for (let i = 0; i < 12; i++) { const x = 4 + i * (w - 8) / 11; poli(c, [x - 5, h - 98, x + 5, h - 98, x, h - 90]); }
    c.fillStyle = 'rgba(120,60,180,0.55)'; poli(c, [12, h - 98, 40, h - 98, 22, h - 20, 12, h - 20]); poli(c, [w - 12, h - 98, w - 40, h - 98, w - 22, h - 20, w - 12, h - 20]);
    c.fillStyle = '#3a2440'; c.fillRect(22, h - 44, w - 44, 44); c.fillStyle = '#4e3058'; c.fillRect(22, h - 48, w - 44, 7); c.fillStyle = '#ffd34a'; c.fillRect(22, h - 42, w - 44, 2);
    const tec = ['#b060ff', '#ffd34a', '#8fd8ff', '#ff7a3a', '#7fd04a', '#f2ead6'];
    for (let i = 0; i < 6; i++) { const x = 40 + i * (w - 80) / 6; c.fillStyle = tec[i]; rrect(c, x, h - 64, 22, 14, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 15, h - 64, 3, 14); }
    // placa
    c.fillStyle = '#1e1226'; rrect(c, w / 2 - 70, h - 152, 140, 26, 6); c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffe9b0'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('✦ TRAJES · BETA ✦', w / 2, h - 134); c.textAlign = 'left';
  } else if (p.tipo === 'tenda') {
    c.fillStyle = '#3a2818'; c.fillRect(4, h - 120, 8, 120); c.fillRect(w - 12, h - 120, 8, 120);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#7a1e2a' : '#c9a14a'; poli(c, [i * w / 6, h - 120, (i + 1) * w / 6, h - 120, (i + 1) * w / 6 + 6, h - 90, i * w / 6 + 6, h - 90]); }
    c.fillStyle = '#5a3a22'; c.fillRect(16, h - 50, w - 32, 50); c.fillStyle = '#6a4a2a'; c.fillRect(16, h - 54, w - 32, 8);
    const cores = ['#e04040', '#4080e0', '#40c060', '#c060ff', '#e0c040'];
    for (let i = 0; i < 9; i++) { c.fillStyle = cores[i % 5]; const x = 30 + i * (w - 60) / 9; c.fillRect(x, h - 70, 10, 14); c.fillStyle = '#ddd'; c.fillRect(x + 3, h - 74, 4, 5); }
  } else if (p.tipo === 'torre') { // Torre dos Desafios
    const cx = w / 2, topo = h - 420, pedra = '#3a3448', pedraC = '#4e4660', esc = '#221e2c';
    c.fillStyle = gradH(c, cx - 78, cx + 78, esc, pedraC); poli(c, [cx - 80, h, cx - 66, topo + 70, cx + 66, topo + 70, cx + 80, h]);
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
    for (let y = h - 30; y > topo + 80; y -= 28) { const k = (h - y) / (h - topo); const half = 80 - 14 * k; c.beginPath(); c.moveTo(cx - half, y); c.lineTo(cx + half, y); c.stroke(); }
    c.fillStyle = pedra; c.fillRect(cx - 84, topo + 44, 168, 30); // varanda
    for (let i = 0; i < 7; i++) c.fillRect(cx - 84 + i * 26, topo + 30, 16, 16); // ameias
    c.fillStyle = gradH(c, cx - 46, cx + 46, esc, pedraC); poli(c, [cx - 46, topo + 30, cx, topo - 40, cx + 46, topo + 30]);
    // janelas rúnicas
    for (const [x, y] of [[cx - 30, h - 230], [cx + 30, h - 230], [cx, h - 320], [cx - 30, h - 140], [cx + 30, h - 140]]) {
      c.fillStyle = '#120c1a'; rrect(c, x - 8, y - 18, 16, 28, 8); c.fill();
      const g = c.createLinearGradient(0, y - 18, 0, y + 10); g.addColorStop(0, '#e0b0ff'); g.addColorStop(1, '#7030c0'); c.fillStyle = g; rrect(c, x - 6, y - 16, 12, 24, 6); c.fill();
    }
    // cristal no topo
    c.fillStyle = '#c890ff'; poli(c, [cx, topo - 92, cx + 14, topo - 58, cx, topo - 30, cx - 14, topo - 58]); c.fillStyle = '#f0dcff'; poli(c, [cx, topo - 92, cx + 5, topo - 58, cx, topo - 30, cx - 3, topo - 58]);
    // porta
    c.fillStyle = '#1a1024'; c.beginPath(); c.moveTo(cx - 26, h); c.lineTo(cx - 26, h - 50); c.arc(cx, h - 50, 26, Math.PI, 0); c.lineTo(cx + 26, h); c.fill();
    const gp = c.createRadialGradient(cx, h - 30, 4, cx, h - 30, 40); gp.addColorStop(0, 'rgba(210,150,255,0.95)'); gp.addColorStop(1, 'rgba(120,40,200,0)'); c.fillStyle = gp; c.beginPath(); c.moveTo(cx - 22, h); c.lineTo(cx - 22, h - 50); c.arc(cx, h - 50, 22, Math.PI, 0); c.lineTo(cx + 22, h); c.fill();
    c.strokeStyle = '#c9a14a'; c.lineWidth = 3; c.beginPath(); c.arc(cx, h - 50, 28, Math.PI, 0); c.stroke();
    // placa
    c.fillStyle = '#1e1226'; rrect(c, cx - 62, h - 118, 124, 24, 6); c.fill(); c.strokeStyle = '#c890ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#f0dcff'; c.font = 'bold 14px Georgia, serif'; c.textAlign = 'center'; c.fillText('TORRE DOS DESAFIOS', cx, h - 101); c.textAlign = 'left';
  } else if (p.tipo === 'forja') {
    c.fillStyle = '#3a3640'; c.fillRect(0, h - 100, w, 100);
    c.fillStyle = '#2a2830'; poli(c, [-10, h - 96, 30, h - 150, w - 30, h - 150, w + 10, h - 96]);
    c.fillStyle = '#4a4652'; c.fillRect(w - 60, h - 220, 34, 130);
    c.fillStyle = '#1a1418'; c.beginPath(); c.arc(w / 2, h - 30, 40, Math.PI, 0); c.fill();
    const g = c.createRadialGradient(w / 2, h - 20, 2, w / 2, h - 20, 40); g.addColorStop(0, '#ffe080'); g.addColorStop(0.5, '#ff6a20'); g.addColorStop(1, 'rgba(120,20,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(w / 2, h - 30, 38, Math.PI, 0); c.fill();
    c.fillStyle = '#2a2a30'; c.fillRect(20, h - 34, 44, 14); c.fillRect(34, h - 20, 16, 20);
  }
  return PREDIO_CACHE[k] = { cv: contornarCanvas(cv, 'rgba(8,6,14,0.8)', 2.4), ox: 20, oy: extra, w: p.pw + 40, h: p.ph + extra };
}

function desenharFarol(c, w, h) {
  const cx = w / 2, baseY = h - 10;
  // casa do faroleiro e muralha
  c.fillStyle = gradV(c, baseY - 120, baseY, '#6a6270', '#3a3440'); c.fillRect(10, baseY - 110, w - 20, 110);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; for (let y = baseY - 100; y < baseY; y += 16) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); }
  c.fillStyle = gradV(c, baseY - 170, baseY - 100, '#4a3a5a', '#2a2036'); poli(c, [0, baseY - 104, 30, baseY - 160, w - 30, baseY - 160, w, baseY - 104]);
  for (const x of [40, w - 80]) { c.fillStyle = '#20182a'; c.beginPath(); c.moveTo(x, baseY - 30); c.lineTo(x, baseY - 70); c.quadraticCurveTo(x + 20, baseY - 96, x + 40, baseY - 70); c.lineTo(x + 40, baseY - 30); c.fill(); c.fillStyle = 'rgba(255,200,110,0.75)'; c.fillRect(x + 6, baseY - 66, 28, 32); }
  // torre
  const tb = 92, tt = 54, topo = baseY - 560;
  c.fillStyle = gradH(c, cx - tb / 2, cx + tb / 2, '#cfc8d8', '#8a8296');
  poli(c, [cx - tb / 2, baseY - 40, cx - tt / 2, topo + 90, cx + tt / 2, topo + 90, cx + tb / 2, baseY - 40]);
  for (let i = 0; i < 5; i++) { const y0 = baseY - 90 - i * 90, k0 = (baseY - 40 - y0) / (baseY - 40 - topo - 90), k1 = (baseY - 40 - (y0 - 40)) / (baseY - 40 - topo - 90);
    const w0 = U.lerp(tb, tt, k0) / 2, w1 = U.lerp(tb, tt, k1) / 2;
    c.fillStyle = gradH(c, cx - w0, cx + w0, '#8a2a36', '#5a1622'); poli(c, [cx - w0, y0, cx - w1, y0 - 40, cx + w1, y0 - 40, cx + w0, y0]); }
  c.fillStyle = 'rgba(255,255,255,0.15)'; poli(c, [cx - tb / 2 + 8, baseY - 40, cx - tt / 2 + 5, topo + 90, cx - tt / 2 + 14, topo + 90, cx - tb / 2 + 22, baseY - 40]);
  for (let i = 0; i < 3; i++) { const y = baseY - 150 - i * 120; c.fillStyle = '#1a1420'; rrect(c, cx - 7, y, 14, 22, 6); c.fill(); c.fillStyle = 'rgba(255,210,120,0.8)'; rrect(c, cx - 5, y + 3, 10, 16, 5); c.fill(); }
  // porta
  c.fillStyle = '#2a1a12'; c.beginPath(); c.moveTo(cx - 18, baseY); c.lineTo(cx - 18, baseY - 50); c.quadraticCurveTo(cx, baseY - 72, cx + 18, baseY - 50); c.lineTo(cx + 18, baseY); c.fill();
  c.fillStyle = '#d9b45a'; circ(c, cx + 9, baseY - 26, 2.4);
  // galeria e lanterna
  c.fillStyle = '#2a2430'; c.fillRect(cx - tt / 2 - 14, topo + 82, tt + 28, 12);
  c.strokeStyle = '#2a2430'; c.lineWidth = 2; for (let x = cx - tt / 2 - 12; x <= cx + tt / 2 + 12; x += 7) { c.beginPath(); c.moveTo(x, topo + 82); c.lineTo(x, topo + 64); c.stroke(); }
  c.fillRect(cx - tt / 2 - 14, topo + 62, tt + 28, 3);
  c.fillStyle = '#3a3240'; c.fillRect(cx - 22, topo + 10, 44, 54);
  const g = c.createRadialGradient(cx, topo + 36, 2, cx, topo + 36, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffe7a0'); g.addColorStop(1, '#ff9a30');
  c.fillStyle = g; c.fillRect(cx - 18, topo + 14, 36, 46);
  c.strokeStyle = '#3a3240'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, topo + 14); c.lineTo(cx, topo + 60); c.stroke();
  c.fillStyle = gradH(c, cx - 30, cx + 30, '#3a2a4a', '#6a4a7a'); poli(c, [cx - 30, topo + 12, cx, topo - 26, cx + 30, topo + 12]);
  c.fillStyle = '#d9b45a'; c.fillRect(cx - 2, topo - 46, 4, 22); circ(c, cx, topo - 48, 5);
}

/* ---------- Terreno orgânico em blocos (chunks) ---------- */
const CHUNK = 8, RES_T = 1.5;
function obterChunk(z, cx, cy) {
  z.chunks = z.chunks || new Map(); const k = cx + ',' + cy;
  let ch = z.chunks.get(k);
  if (ch) { z.chunks.delete(k); z.chunks.set(k, ch); return ch; }
  ch = pintarChunk(z, cx, cy); z.chunks.set(k, ch);
  if (z.chunks.size > 42) z.chunks.delete(z.chunks.keys().next().value);
  return ch;
}
function pintarChunk(z, cx, cy) {
  const S = CHUNK * TILE, cv = novoCanvas(S * RES_T, S * RES_T), c = cv.getContext('2d');
  c.scale(RES_T, RES_T); c.translate(-cx * S, -cy * S);
  const def = z.def, tx0 = cx * CHUNK - 2, ty0 = cy * CHUNK - 2, tx1 = tx0 + CHUNK + 3, ty1 = ty0 + CHUNK + 3;
  const T = (x, y) => (x < 0 || y < 0 || x >= z.w || y >= z.h) ? 2 : z.t[y * z.w + x];
  const CAM = (x, y) => (x < 0 || y < 0 || x >= z.w || y >= z.h) ? 0 : z.chao[y * z.w + x];
  const pedra = def.estilo === 'pedra' || def.estilo === 'marmore';
  c.fillStyle = def.chao[0]; c.fillRect(cx * S, cy * S, S, S);
  // manchas orgânicas de cor
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    for (let i = 0; i < 2; i++) {
      const h = hash2(tx * 3 + i, ty * 5 - i, 11), h2 = hash2(tx, ty, 17 + i);
      const x = tx * TILE + h * TILE, y = ty * TILE + h2 * TILE, r = 34 + h * 40;
      const cor = U.shade(def.chao[(i + Math.floor(h2 * 3)) % def.chao.length], (h - 0.5) * 0.35);
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.rgba(cor, 0.6)); g.addColorStop(1, U.rgba(cor, 0));
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  // lajes de pedra
  if (pedra) {
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      if (T(tx, ty) === 2) continue;
      const h = hash2(tx, ty, 23), px = tx * TILE, py = ty * TILE;
      c.strokeStyle = def.estilo === 'marmore' ? 'rgba(170,150,100,0.35)' : 'rgba(0,0,0,0.32)'; c.lineWidth = 1.6;
      const o = (ty % 2) * TILE / 2;
      rrect(c, px + o % TILE + 1, py + 1, TILE - 2, TILE / 2 - 2, 4); c.stroke(); rrect(c, px + 1, py + TILE / 2 + 1, TILE - 2, TILE / 2 - 2, 4); c.stroke();
      if (h > 0.7) { c.fillStyle = def.estilo === 'marmore' ? 'rgba(220,190,110,0.12)' : def.id === 'abismo' ? 'rgba(60,160,150,0.16)' : 'rgba(60,90,50,0.18)'; elipse(c, px + 24, py + 24, 16, 9); }
    }
  }
  // ondulações da areia (dunas)
  if (def.estilo === 'areia') {
    c.lineWidth = 1.6;
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      if (T(tx, ty) !== 0) continue;
      const h = hash2(tx, ty, 61), px = tx * TILE, py = ty * TILE;
      c.strokeStyle = 'rgba(255,240,200,0.18)'; c.beginPath(); c.moveTo(px - 4, py + 14 + h * 10); c.quadraticCurveTo(px + 24, py + 4 + h * 10, px + 52, py + 14 + h * 10); c.stroke();
      c.strokeStyle = 'rgba(120,80,30,0.14)'; c.beginPath(); c.moveTo(px - 4, py + 17 + h * 10); c.quadraticCurveTo(px + 24, py + 7 + h * 10, px + 52, py + 17 + h * 10); c.stroke();
    }
  }
  // detalhes "assados" (não animados)
  const decs = def.decals || [];
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) continue;
    const k = ty * z.w + tx; if (!z.decal[k] || z.t[k] !== 0 || !decs.length) continue;
    const tipo = decs[(z.decal[k] - 1) % decs.length]; if (tipo === 'grama') continue;
    desenharDecal(c, tipo, tx * TILE, ty * TILE, hash2(tx, ty, 9));
  }
  // caminhos
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (!CAM(tx, ty) || T(tx, ty) === 2) continue;
    for (let i = 0; i < 3; i++) {
      const h = hash2(tx + i * 7, ty, 31), h2 = hash2(tx, ty + i * 7, 37);
      const x = tx * TILE + 10 + h * 28, y = ty * TILE + 10 + h2 * 28, r = 30 + h2 * 12;
      const cor = U.shade(def.caminho, (h - 0.5) * 0.2);
      const g = c.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, U.rgba(cor, 0.95)); g.addColorStop(1, U.rgba(cor, 0));
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (!CAM(tx, ty) || T(tx, ty) === 2) continue;
    const px = tx * TILE, py = ty * TILE;
    if (def.estilo === 'grama') { // paralelepípedos
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const h = hash2(tx * 3 + i, ty * 3 + j, 41), x = px + i * 16 + (j % 2) * 6 - 2 + h * 2, y = py + j * 16 + 1;
        c.fillStyle = U.shade('#4e4a56', (h - 0.5) * 0.45); rrect(c, x, y, 12 + h * 2, 12 + (1 - h) * 2, 5); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.05)'; rrect(c, x + 1, y + 1, 11, 5, 3); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; rrect(c, x, y, 13, 13, 4); c.stroke();
      }
    } else {
      for (let i = 0; i < 4; i++) { const h = hash2(tx * 4 + i, ty, 43); c.fillStyle = U.rgba(U.shade(def.caminho, h > 0.5 ? 0.25 : -0.3), 0.6); elipse(c, px + h * 46, py + hash2(tx, ty * 4 + i, 44) * 46, 1.6 + h * 1.6, 1.2 + h); }
    }
  }
  // oclusão ambiente sob obstáculos
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (T(tx, ty) !== 1) continue;
    const x = tx * TILE + TILE / 2, y = ty * TILE + TILE * 0.8;
    const g = c.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - 40, y - 40, 80, 80);
  }
  // líquido / abismo / céu
  if (def.liquido) {
    const L = def.liquido, liq = (x, y) => T(x, y) === 3;
    const mancha = (fill, r) => {
      c.fillStyle = fill; c.beginPath();
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (!liq(tx, ty)) continue;
        const x = tx * TILE + 24, y = ty * TILE + 24;
        c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2);
        if (liq(tx + 1, ty)) c.rect(x, y - r, TILE, r * 2);
        if (liq(tx, ty + 1)) c.rect(x - r, y, r * 2, TILE);
        if (liq(tx + 1, ty) && liq(tx, ty + 1) && liq(tx + 1, ty + 1)) c.rect(x, y, TILE, TILE);
      }
      c.fill();
    };
    mancha(L.ceu ? 'rgba(255,255,255,0.65)' : L.abismo ? 'rgba(120,40,200,0.35)' : U.rgba(U.shade(def.chao[0], -0.4), 0.8), 36);
    const g = c.createLinearGradient(0, cy * S, 0, cy * S + S); g.addColorStop(0, U.shade(L.cor, 0.12)); g.addColorStop(1, U.shade(L.cor, -0.12));
    mancha(g, 29);
    c.save(); c.globalAlpha = 0.5; mancha(U.rgba(L.cor2, 0.25), 20); c.restore();
    if (!L.ceu && !L.abismo) {
      c.strokeStyle = U.rgba(L.cor2, 0.45); c.lineWidth = 1.5;
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (liq(tx, ty) && !liq(tx, ty - 1)) { c.beginPath(); c.arc(tx * TILE + 24, ty * TILE + 24, 29, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    }
  }
  // vazio das bordas
  c.fillStyle = def.vazio;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (T(tx, ty) !== 2) continue;
    const x = tx * TILE + 24, y = ty * TILE + 24;
    const g = c.createRadialGradient(x, y, 18, x, y, 46); g.addColorStop(0, def.vazio); g.addColorStop(1, U.rgba(def.vazio, 0));
    c.fillStyle = g; c.fillRect(x - 46, y - 46, 92, 92);
    c.fillStyle = def.vazio; c.fillRect(x - 18, y - 18, 36, 36);
  }
  // granulado fino
  const rng = mulberry32(cx * 7919 + cy * 104729 + z.seed);
  for (let i = 0; i < 260; i++) { c.fillStyle = rng() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)'; c.fillRect(cx * S + rng() * S, cy * S + rng() * S, 1 + rng() * 2, 1 + rng() * 2); }
  return cv;
}

/* ---------- Colisão ---------- */
function tileEm(z, px, py) {
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
  if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) return 2;
  return z.t[ty * z.w + tx];
}
function obstEm(z, px, py, folga) { // ponto dentro de algum obstáculo redondo próximo?
  if (!z.obst) return false;
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
  for (let yy = ty - 1; yy <= ty + 1; yy++) for (let xx = tx - 1; xx <= tx + 1; xx++) {
    const o = z.obst.get(yy * z.w + xx); if (o && Math.hypot(px - o.x, py - o.y) < o.r + folga) return true;
  }
  return false;
}
function solido(z, px, py, voa) { const t = tileEm(z, px, py); if (t === 4) return obstEm(z, px, py, 0); return t !== 0 && !(voa && t === 3); }
function solidoProj(z, px, py) { const t = tileEm(z, px, py); if (t === 4) return obstEm(z, px, py, -3); return t === 1 || t === 2; }
function blocoSolido(z, px, py, voa) { const t = tileEm(z, px, py); return t !== 0 && t !== 4 && !(voa && t === 3); }
function colide(z, x, y, r, voa) {
  const k = r * 0.7;
  if (blocoSolido(z, x - r, y, voa) || blocoSolido(z, x + r, y, voa) || blocoSolido(z, x, y - r, voa) || blocoSolido(z, x, y + r, voa) ||
    blocoSolido(z, x - k, y - k, voa) || blocoSolido(z, x + k, y - k, voa) || blocoSolido(z, x - k, y + k, voa) || blocoSolido(z, x + k, y + k, voa)) return true;
  return obstEm(z, x, y, r * 0.85); // círculo contra círculo (a base do boneco é um pouco menor que o raio)
}
function mover(ent, dx, dy) {
  const z = G.zona; let bx = false, by = false;
  if (dx && !colide(z, ent.x + dx, ent.y, ent.raio, ent.voa)) ent.x += dx; else if (dx) bx = true;
  if (dy && !colide(z, ent.x, ent.y + dy, ent.raio, ent.voa)) ent.y += dy; else if (dy) by = true;
  return bx || by;
}
function pontoLivre(z, x, y, r = 14) { return !colide(z, x, y, r, false); }
function linhaLivre(z, x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 20);
  for (let i = 1; i < n; i++) { const t = i / n; if (solidoProj(z, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false; }
  return true;
}

/* ---------- Minimapa ---------- */
function criarMinimapa(z) {
  const cv = novoCanvas(z.w * 3, z.h * 3), c = cv.getContext('2d');
  const def = z.def;
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
    const k = y * z.w + x, t = z.t[k];
    c.fillStyle = t === 0 ? (z.chao[k] ? U.shade(def.caminho, 0.25) : U.shade(def.chao[0], 0.2)) : t === 3 ? (def.liquido ? def.liquido.cor : '#000') : t === 1 || t === 4 ? U.shade(def.chao[0], -0.35) : def.vazio;
    c.fillRect(x * 3, y * 3, 3, 3);
  }
  z.predios.forEach(p => { c.fillStyle = '#6a6070'; c.fillRect(p.tx * 3, p.ty * 3, p.w * 3, p.h * 3); });
  z.mmCheio = cv;
  z.mmVisivel = novoCanvas(z.w * 3, z.h * 3);
  const v = z.mmVisivel.getContext('2d');
  if (def.id === 'vila') v.drawImage(cv, 0, 0); else { v.fillStyle = '#050507'; v.fillRect(0, 0, z.w * 3, z.h * 3); }
}
function revelarMinimapa(z, px, py) {
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE), r = 11;
  const v = z.mmVisivel.getContext('2d');
  v.save(); v.beginPath(); v.arc(tx * 3 + 1.5, ty * 3 + 1.5, r * 3, 0, Math.PI * 2); v.clip();
  v.drawImage(z.mmCheio, 0, 0); v.restore();
  for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) if (x >= 0 && y >= 0 && x < z.w && y < z.h && Math.hypot(x - tx, y - ty) <= r) z.explorado[y * z.w + x] = 1;
}
