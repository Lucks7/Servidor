/* =====================================================================
   HERÓIS EM ARTE PINTADA — imagens por raça/gênero/classe, com troca de cor
   (cabelo, armadura, capa) via máscaras, pernas animadas (cada perna se
   inclina a partir do quadril) e uso dentro do jogo no lugar do boneco antigo.
   ===================================================================== */
const HEROI_DIMS = {"aurorino_m":{"w":560,"h":600,"pe":205.0,"corpo":156.0},"aurorino_f":{"w":560,"h":679,"pe":227.0,"corpo":176.0},"eclipsado_m":{"w":560,"h":593,"pe":193.9,"corpo":159.0},"eclipsado_f":{"w":560,"h":602,"pe":212.2,"corpo":166.0},"elfo_m":{"w":560,"h":636,"pe":223.4,"corpo":171.0},"elfo_f":{"w":560,"h":597,"pe":223.1,"corpo":167.0},"humano_m":{"w":560,"h":631,"pe":206.3,"corpo":154.0},"humano_f":{"w":560,"h":648,"pe":242.1,"corpo":186.0}};
// [quadril y, quadril x, vão entre os pés x, base y] em pixels da imagem
const HEROI_PERNAS = {"cls_aurorino_f_guardiao":[482,394.0,394.0,593],"cls_aurorino_f_lamina":[487,320.5,320.5,603],"cls_aurorino_f_patrulheiro":[470,316.5,316.5,587],"cls_aurorino_f_tecelao":[508,326.5,326.5,605],"cls_aurorino_m_guardiao":[497,349.0,349.0,623],"cls_aurorino_m_lamina":[473,317.5,317.5,595],"cls_aurorino_m_patrulheiro":[472,265.0,265.0,596],"cls_aurorino_m_tecelao":[486,286.5,286.5,608],"cls_eclipsado_f_guardiao":[457,329.5,329.5,564],"cls_eclipsado_f_lamina":[485,299.5,299.5,581],"cls_eclipsado_f_patrulheiro":[480,304.5,304.5,577],"cls_eclipsado_f_tecelao":[495,323.5,323.5,585],"cls_eclipsado_m_guardiao":[477,322.5,322.5,593],"cls_eclipsado_m_lamina":[459,289.0,289.0,578],"cls_eclipsado_m_patrulheiro":[474,278.0,278.0,575],"cls_eclipsado_m_tecelao":[470,263.5,263.5,576],"cls_elfo_f_guardiao":[486,326.5,326.5,578],"cls_elfo_f_lamina":[493,313.5,313.5,599],"cls_elfo_f_patrulheiro":[441,296.5,296.5,539],"cls_elfo_f_tecelao":[455,282.0,282.0,566],"cls_elfo_m_guardiao":[523,323.5,323.5,617],"cls_elfo_m_lamina":[449,281.0,281.0,582],"cls_elfo_m_patrulheiro":[463,277.0,277.0,579],"cls_elfo_m_tecelao":[475,254.0,254.0,573],"cls_humano_f_guardiao":[509,314.0,314.0,620],"cls_humano_f_lamina":[522,294.0,294.0,635],"cls_humano_f_patrulheiro":[496,250.2,250.2,620],"cls_humano_f_tecelao":[477,255.6,255.6,596],"cls_humano_m_guardiao":[440,239.0,239.0,599],"cls_humano_m_lamina":[480,300.5,300.5,622],"cls_humano_m_patrulheiro":[486,259.5,259.5,622],"cls_humano_m_tecelao":[500,244.5,244.5,599],"aurorino_f":[420,176.0,222.0,678],"aurorino_m":[371,156.0,202.5,599],"eclipsado_f":[372,166.0,209.0,601],"eclipsado_m":[367,159.0,199.5,592],"elfo_f":[369,167.0,214.5,596],"elfo_m":[393,171.0,209.5,635],"humano_f":[401,186.0,247.5,647],"humano_m":[390,154.0,198.5,630]};
// braço da arma nas artes grandes: [x do corte, y do pivô] — tudo à direita do corte (mão + espada) gira no golpe
const HEROI_BRACO = { humano_m: [300, 322, 291, 90, 390], humano_f: [365, 390, 262, 0, 400], elfo_m: [300, 322, 220, 130, 310], elfo_f: [290, 304, 198, 110, 290], eclipsado_m: [268, 289, 216, 120, 310], eclipsado_f: [283, 300, 201, 110, 290], aurorino_m: [270, 285, 205, 115, 295], aurorino_f: [281, 307, 254, 160, 345] };
// [x do corte, pivô x (punho), pivô y, faixa y de, faixa y até]
// mão da frente nas miniaturas (onde a arma do jogo é desenhada)
const HEROI_MAO = {"cls_aurorino_f_guardiao":[519.8,395.2],"cls_aurorino_f_lamina":[423.2,410.9],"cls_aurorino_f_patrulheiro":[432.1,391.0],"cls_aurorino_f_tecelao":[441.5,401.6],"cls_aurorino_m_guardiao":[477.8,422.3],"cls_aurorino_m_lamina":[434.2,394.0],"cls_aurorino_m_patrulheiro":[399.5,399.3],"cls_aurorino_m_tecelao":[416.9,412.0],"cls_eclipsado_f_guardiao":[433.6,377.3],"cls_eclipsado_f_lamina":[403.0,390.3],"cls_eclipsado_f_patrulheiro":[404.7,385.4],"cls_eclipsado_f_tecelao":[423.2,395.9],"cls_eclipsado_m_guardiao":[455.2,413.9],"cls_eclipsado_m_lamina":[415.1,411.2],"cls_eclipsado_m_patrulheiro":[407.1,313.4],"cls_eclipsado_m_tecelao":[405.8,393.4],"cls_elfo_f_guardiao":[423.0,396.7],"cls_elfo_f_lamina":[418.6,414.4],"cls_elfo_f_patrulheiro":[408.2,356.0],"cls_elfo_f_tecelao":[402.1,380.0],"cls_elfo_m_guardiao":[439.2,442.7],"cls_elfo_m_lamina":[405.2,411.0],"cls_elfo_m_patrulheiro":[401.9,407.3],"cls_elfo_m_tecelao":[386.1,405.9],"cls_humano_f_guardiao":[430.5,426.5],"cls_humano_f_lamina":[415.8,438.2],"cls_humano_f_patrulheiro":[384.5,420.4],"cls_humano_f_tecelao":[387.6,391.6],"cls_humano_m_guardiao":[362.8,404.8],"cls_humano_m_lamina":[422.2,430.2],"cls_humano_m_patrulheiro":[416.4,429.9],"cls_humano_m_tecelao":[369.2,415.6]};
const HEROI_CLASSE_ARTE = { cavaleiro: 'guardiao', ronin: 'lamina', cacador: 'patrulheiro', arcanista: 'tecelao' };
const HEROI_ARTE_GRANDE = {}; // todas as classes usam o estilo chibi (artes grandes antigas desativadas) // classes que já têm a arte grande
const HEROI_ALTURA_JOGO = 96;                   // altura do herói no mundo (px do jogo)
const HEROI_CORES = {
  cabelo: ['#f2e6c8', '#e8c060', '#b07a3a', '#6b4226', '#2a1a12', '#c8c8d8', '#8a1e1e', '#e05a2a', '#6a3aa0', '#2a4a8a', '#3a8a3a', '#e06aa0'],
  armadura: ['#e8e4dc', '#c0c8d8', '#8890a0', '#3a3440', '#e8c070', '#c08040', '#6a90c8', '#4a3a8a', '#8a2a3a', '#3a7a5a', '#f0f0ff', '#1a1a22'],
  capa: ['#a01828', '#601018', '#e05a20', '#d0a020', '#2a4aa0', '#1a2a5a', '#5a2a8a', '#2a6a3a', '#3a3a3a', '#e8e0d0', '#2a8a8a', '#c02a80'],
};
const _heroiImg = {};
function heroiImagem(src) { if (!_heroiImg[src]) { const im = new Image(); im.src = src; _heroiImg[src] = im; } return _heroiImg[src]; }
const heroiOk = im => im && im.complete && im.naturalWidth > 0;
function heroiPronto(k) { return heroiOk(heroiImagem(`img/herois/${k}.png`)) && heroiOk(heroiImagem(`img/herois/${k}_mask.png`)) && heroiOk(heroiImagem(`img/herois/${k}_brilho.png`)); }
function heroiPrecarregar() { for (const n of ['espada', 'adaga', 'cajado', 'arco']) heroiImagem(`img/herois/arma_${n}.png`); for (const r of ['humano', 'elfo', 'eclipsado', 'aurorino']) for (const g of ['m', 'f']) { for (const s of ['', '_mask', '_brilho']) heroiImagem(`img/herois/${r}_${g}${s}.png`); heroiImagem(`img/herois/raca_${r}_${g}.png`); for (const c of Object.values(HEROI_CLASSE_ARTE)) heroiImagem(`img/herois/cls_${r}_${g}_${c}.png`); } }
function hexRGB(h) { h = (h || '#888888').replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; }
function novoCv(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }

/* ---------- separa a arte em: tronco (acima do quadril), perna de trás e perna da frente ---------- */
function heroiRecortar(src, P, W, H, B) {
  const [hip, hx, gx, bot] = P, mk = () => { const c = novoCv(W, H); return [c, c.getContext('2d')]; };
  const [top, tc] = mk(), [pa, ac] = mk(), [pb, bc] = mk();
  let braco = null;
  if (B) { const [bk, kc] = mk(), y0 = B[3], y1 = Math.min(B[4], hip + 2); kc.drawImage(src, B[0], y0, W - B[0], y1 - y0, B[0], y0, W - B[0], y1 - y0); braco = bk;
    tc.drawImage(src, 0, 0, W, hip + 2, 0, 0, W, hip + 2); tc.clearRect(B[0], y0, W - B[0], y1 - y0); }
  else tc.drawImage(src, 0, 0, W, hip + 2, 0, 0, W, hip + 2);
  // linha divisória: do vão entre os pés até o quadril
  const div = (ctx, lado) => { ctx.save(); ctx.beginPath(); if (lado < 0) { ctx.moveTo(-W, hip); ctx.lineTo(hx, hip); ctx.lineTo(gx + (gx - hx) * 0.2, H + 5); ctx.lineTo(-W, H + 5); } else { ctx.moveTo(hx, hip); ctx.lineTo(W * 2, hip); ctx.lineTo(W * 2, H + 5); ctx.lineTo(gx + (gx - hx) * 0.2, H + 5); } ctx.closePath(); ctx.clip(); ctx.drawImage(src, 0, 0); ctx.restore(); };
  div(ac, -1); div(bc, 1);
  // centro de cada perna (para dobrar o joelho em volta dela quando montado)
  const centro = (ctx) => { const y = Math.min(H - 1, Math.round(hip + (bot - hip) * 0.15)), d = ctx.getImageData(0, y, W, 1).data; let a = 0, n = 0;
    for (let x = 0; x < W; x++) if (d[x * 4 + 3] > 80) { a += x; n++; } return n ? a / n : hx; };
  const cxa = centro(ac), cxb = centro(bc);
  return { cxa, cxb, top, pa, pb, braco, B, hip, hx, gx, bot, W, H };
}

/* ---------- troca de cor preservando o sombreamento ---------- */
const _heroiCache = {};
function heroiColorido(k, cores) {
  cores = cores || {};
  const chave = k + '|' + (cores.cabelo || '') + '|' + (cores.armadura || '') + '|' + (cores.capa || '');
  if (_heroiCache[chave]) return _heroiCache[chave];
  if (!heroiPronto(k)) return null;
  const base = heroiImagem(`img/herois/${k}.png`), mask = heroiImagem(`img/herois/${k}_mask.png`), W = base.naturalWidth, H = base.naturalHeight;
  const cv = novoCv(W, H), c = cv.getContext('2d'); c.drawImage(base, 0, 0);
  const mc = novoCv(W, H), m2 = mc.getContext('2d'); m2.drawImage(mask, 0, 0);
  const D = c.getImageData(0, 0, W, H), M = m2.getImageData(0, 0, W, H).data, p = D.data;
  for (const [nome, ch] of [['cabelo', 0], ['armadura', 1], ['capa', 2]]) {
    if (!cores[nome]) continue;
    const T = hexRGB(cores[nome]);
    let soma = 0, n = 0; for (let i = 0; i < p.length; i += 4) if (M[i + ch] > 127) { soma += (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255; n++; }
    const media = n ? soma / n : 0.5;
    for (let i = 0; i < p.length; i += 4) {
      if (M[i + ch] < 128) continue;
      const L = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255, L2 = Math.max(0, Math.min(1, 0.5 + (L - media) * 1.25));
      for (let j = 0; j < 3; j++) p[i + j] = 255 * (L2 < 0.5 ? T[j] * 2 * L2 : T[j] + (1 - T[j]) * (2 * L2 - 1));
    }
  }
  c.putImageData(D, 0, 0);
  // brilho da arma
  const gl = novoCv(W, H), g = gl.getContext('2d'); g.drawImage(cv, 0, 0);
  const bc = novoCv(W, H), b2 = bc.getContext('2d'); b2.drawImage(heroiImagem(`img/herois/${k}_brilho.png`), 0, 0); const BR = b2.getImageData(0, 0, W, H).data;
  const G2 = g.getImageData(0, 0, W, H), q = G2.data; const xMin = HEROI_DIMS[k].pe + W * 0.1; for (let i = 0; i < q.length; i += 4) if (BR[i] < 128 || (i >> 2) % W < xMin) q[i + 3] = 0; /* só a lâmina brilha */ g.putImageData(G2, 0, 0);
  const glow = novoCv(W, H), gg = glow.getContext('2d'); gg.filter = 'blur(7px)'; gg.drawImage(gl, 0, 0); gg.filter = 'none'; gg.drawImage(gl, 0, 0);
  const r = heroiRecortar(cv, HEROI_PERNAS[k], W, H, HEROI_BRACO[k]); r.glow = glow; r.px = HEROI_DIMS[k].pe;
  return (_heroiCache[chave] = r);
}
function heroiSprite(k) {
  if (_heroiCache[k]) return _heroiCache[k];
  const im = heroiImagem(`img/herois/${k}.png`); if (!heroiOk(im)) return null;
  const P = HEROI_PERNAS[k] || [Math.round(im.naturalHeight * 0.84), im.naturalWidth * 0.55, im.naturalWidth * 0.55, im.naturalHeight - 1];
  const r = heroiRecortar(im, P, im.naturalWidth, im.naturalHeight); r.px = P[2]; r.mao = HEROI_MAO[k] || [im.naturalWidth * 0.8, im.naturalHeight * 0.6];
  // braço da frente: recortado do tronco para girar no ombro junto com a arma
  const Hh = P[3] + 1, x0 = Math.round(r.mao[0] - Hh * 0.075), y0 = Math.round(Hh * 0.37), y1 = Math.round(r.mao[1] + Hh * 0.06);
  const bc = novoCv(r.W, r.H), b2 = bc.getContext('2d'); b2.drawImage(r.top, x0, y0, r.W - x0, y1 - y0, x0, y0, r.W - x0, y1 - y0);
  r.top.getContext('2d').clearRect(x0, y0, r.W - x0, y1 - y0); r.bracoM = bc; r.ombro = [r.mao[0] - Hh * 0.03, Hh * 0.42];
  return (_heroiCache[k] = r);
}
function heroiPartes(o) {
  const raca = o.raca || 'humano', gen = o.gen === 'm' ? 'm' : 'f';
  if (HEROI_ARTE_GRANDE[o.classe]) return heroiColorido(`${raca}_${gen}`, o.cores);
  return heroiSprite(`cls_${raca}_${gen}_${HEROI_CLASSE_ARTE[o.classe] || 'guardiao'}`);
}


/* ---------- armas pintadas (na mão das miniaturas) ----------
   g = ponto da empunhadura, a0 = direção empunhadura→ponta na imagem, kf = tamanho (× altura do boneco), cor = aura */
const HEROI_ARMAS = {
  espada: { g: [85.7, 77], a0: Math.PI / 2, kf: 0.5 / 341.6, cor: '#ffc84a' },
  adaga: { g: [76.7, 275.6], a0: Math.atan2(-322.9, 67.5), kf: 0.45 / 280.4, cor: '#b65cff' },
  cajado: { g: [70.1, 256.4], a0: -Math.PI / 2, kf: 0.34 / 172.7, cor: '#b46bff', ponta: 172.7 },
  arco: { g: [88.7, 207.6], a0: Math.PI, kf: 0.8 / 420, cor: '#7ab8ff' },
};
const HEROI_AURA = { cavaleiro: '#ffc850', ronin: '#b65cff', arcanista: '#c080ff', cacador: '#7ab8ff' };
function U2rgba(h, a) { const [r, g, b] = hexRGB(h); return `rgba(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0},${Math.max(0, Math.min(1, a))})`; }
const HEROI_TIPO_ARMA = { espada: 'espada', machado: 'espada', lanca: 'espada', katana: 'adaga', adagas: 'adaga', cajado: 'cajado', arco: 'arco' };
const _armaGlow = {};
function armaImg(n) { return heroiImagem(`img/herois/arma_${n}.png`); }
function armaGlow(n) { // halo borrado e tingido, feito uma vez
  if (_armaGlow[n]) return _armaGlow[n]; const im = armaImg(n); if (!heroiOk(im)) return null;
  const pad = 30, cv = novoCv(im.naturalWidth + pad * 2, im.naturalHeight + pad * 2), c = cv.getContext('2d');
  c.filter = 'blur(9px)'; c.drawImage(im, pad, pad); c.filter = 'none';
  c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.65; c.fillStyle = HEROI_ARMAS[n].cor; c.fillRect(0, 0, cv.width, cv.height);
  return (_armaGlow[n] = { cv, pad });
}
/* evolução visual da arma: raridade, tier e refino mudam brilho, cor, tamanho e efeitos (como nas armas antigas) */
let _armaVis = null;
function armaVisual(o) {
  const rar = o.armaRar || 0, tier = o.armaTier || 0, ref = o.armaRef || 0;
  let cor = null, forca = 0.3 + rar * 0.07, tinta = 0;
  if (rar >= 2 && typeof RARIDADES !== 'undefined') { cor = RARIDADES[Math.min(rar, RARIDADES.length - 1)].cor; if (rar >= 5) tinta = 0.16; }
  if (o.armaGlow) cor = o.armaGlow;
  if (ref >= 6) { cor = ref >= 12 ? '#ffc23c' : ref >= 10 ? '#b46bff' : '#5aaaff'; forca += 0.25 + (ref - 6) * 0.05; tinta = ref >= 12 ? 0.32 : ref >= 10 ? 0.26 : 0.2; }
  return { cor, forca: Math.min(1.2, forca), tinta, ref, rar, esc: 1 + Math.min(5, tier) * 0.035 };
}
const _tintCache = {};
function imgTingida(chave, base, cor, alfa) { // cópia da imagem com uma camada de cor por cima (só onde há pixels)
  const k = chave + '|' + cor + '|' + alfa; if (_tintCache[k]) return _tintCache[k];
  const w = base.naturalWidth || base.width, h = base.naturalHeight || base.height, cv = novoCv(w, h), c = cv.getContext('2d');
  c.drawImage(base, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = alfa; c.fillStyle = cor; c.fillRect(0, 0, w, h);
  return (_tintCache[k] = cv);
}
function heroiAnguloArmaArte(n, g, t, atras) {
  const bal = Math.sin(t * 2.2) * 0.04;
  if (n === 'arco') return g == null ? 0.35 + bal : -0.05 + Math.max(0, -g) * -0.1;
  if (n === 'cajado') return g == null ? -1.42 + bal : -1.42 + (g > 0 ? g * 0.85 : g * 0.3);
  if (n === 'adaga') { if (g != null && atras) g = Math.max(-1, Math.min(1, g * 1.2 - 0.2)); return g == null ? (atras ? 0.4 : 0.75) + bal : 0.05 + g * 1.25; }
  return g == null ? -0.95 + bal : (g < 0 ? -0.95 + g * 1.1 : -0.95 + g * 2.1);
}
// pose do braço da frente (ângulo no ombro; negativo = braço para a frente) e da arma
function heroiPoseBraco(n, g, t, fase) {
  const resp = Math.sin(t * 2.2) * 0.04, anda = fase != null ? Math.sin(fase) * 0.4 : 0;
  if (g == null) {
    if (n === 'arco') return { braco: resp * 0.5 + anda * 0.4, arma: 0.3 + resp };
    if (n === 'cajado') return { braco: resp * 0.5 + anda * 0.4, arma: -1.45 + resp * 0.5 };
    if (n === 'adaga') return { braco: resp * 0.5 + anda * 0.6, arma: 0.8 + anda * 0.5 };
    return { braco: resp * 0.5 + anda * 0.6, arma: -0.95 };
  }
  if (n === 'arco') { const puxa = Math.max(0, -g); return { braco: -1.45 - puxa * 0.05, arma: -0.05 - puxa * 0.05 }; }
  if (n === 'cajado') return g < 0 ? { braco: -0.4 + g * 0.6, arma: -1.45 + g * 0.25 } : { braco: -1.0 - g * 0.5, arma: -1.7 + g * 0.9 };
  if (n === 'adaga') return { braco: -1.05 + g * 0.85, arma: 0.05 + g * 1.25 }; // golpe de cima para baixo
  return { braco: -1.0 + g * 0.8, arma: -0.45 + g * 1.4 }; // espada: ergue e desce o golpe
}
// desenha a arma pintada em (x,y) do espaço do boneco; H = altura do boneco em px da imagem
function desenharArmaArte(c, n, x, y, ang, H, t, g, atras, soEfeito) {
  const A = HEROI_ARMAS[n], im = armaImg(n); if (!heroiOk(im)) return false;
  const V = _armaVis || { cor: null, forca: 0.3, tinta: 0, ref: 0, rar: 0, esc: 1 }, k = A.kf * H * V.esc, at = g != null, corA = V.cor || A.cor;
  if (!soEfeito) {
  c.save(); c.translate(x, y); c.rotate(ang); 
  // efeitos do golpe (no referencial da arma: eixo +x aponta para a ponta)
  if (at && n === 'adaga' && g > 0 && g < 0.95) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(190,110,255,${0.8 * (1 - g)})`; c.lineWidth = H * 0.025; c.beginPath(); c.arc(0, 0, H * 0.36, -1.4, 0.2); c.stroke(); c.restore(); }
  c.rotate(-A.a0); c.scale(k, k);
  const gw = armaGlow(n);
  if (gw) { const gcv = V.cor ? imgTingida('glow_' + n, gw.cv, V.cor, 0.85) : gw.cv; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, (at ? 0.45 : 0) + V.forca + Math.sin(t * 3 + (atras ? 1 : 0)) * 0.12); c.drawImage(gcv, -A.g[0] - gw.pad, -A.g[1] - gw.pad);
    if (V.ref >= 10) { c.globalAlpha *= 0.6; c.drawImage(gcv, -A.g[0] - gw.pad, -A.g[1] - gw.pad); } c.restore(); }
  c.drawImage(V.tinta ? imgTingida('arma_' + n, im, corA, V.tinta) : im, -A.g[0], -A.g[1]);
  c.restore();
  }
  if (n === 'arco' && at && !soEfeito) return true;
  // efeitos que ficam na ponta / à frente
  c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
  if (V.ref >= 6 || V.rar >= 4) { const L = H * A.kf * V.esc * (n === 'arco' ? 200 : A.ponta || 300), nP = V.ref >= 12 ? 10 : V.ref >= 10 ? 7 : 4, rgb = hexRGB(corA);
    for (let i = 0; i < nP; i++) { const f = (t * (V.ref >= 12 ? 0.9 : 0.5) + i / nP) % 1, px = n === 'arco' ? Math.sin(i * 2.1 + t) * H * 0.04 : f * L, py = n === 'arco' ? (f - 0.5) * H * 0.7 : Math.sin(t * 4 + i * 1.7) * H * 0.03 - (V.ref >= 12 ? f * H * 0.04 : 0);
      c.fillStyle = `rgba(${rgb[0] * 255 | 0},${rgb[1] * 255 | 0},${rgb[2] * 255 | 0},${Math.sin(f * Math.PI) * 0.9})`; c.beginPath(); c.arc(px, py, H * (V.ref >= 12 ? 0.012 : 0.008), 0, 6.283); c.fill(); } }
  if (n === 'cajado') { const d = A.ponta * k, pul = 0.5 + 0.5 * Math.sin(t * 4), r = H * (0.07 + (at && g > 0 ? g * 0.12 : 0) + pul * 0.015);
    const gr = c.createRadialGradient(d, 0, 0, d, 0, r * 2.2); gr.addColorStop(0, `rgba(240,200,255,${at ? 0.9 : 0.55})`); gr.addColorStop(0.35, `rgba(180,90,255,${at ? 0.6 : 0.3})`); gr.addColorStop(1, 'rgba(120,40,220,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(d, 0, r * 2.2, 0, 6.283); c.fill();
    for (let i = 0; i < 5; i++) { const a = t * 2.2 + i * 1.2566, rr = H * 0.1; c.fillStyle = `rgba(210,150,255,${0.5 + 0.4 * Math.sin(t * 5 + i)})`; c.beginPath(); c.arc(d + Math.cos(a) * rr, Math.sin(a) * rr * 0.45, H * 0.008, 0, 6.283); c.fill(); }
    if (at && g > 0) { c.strokeStyle = `rgba(220,160,255,${1 - g})`; c.lineWidth = H * 0.012; c.beginPath(); c.arc(d, 0, H * (0.08 + g * 0.35), 0, 6.283); c.stroke(); } }
  if (n === 'arco' && at) { const puxa = Math.max(0, -g), L = H * 0.42;
    if (g < 0.15) { c.strokeStyle = `rgba(180,220,255,0.95)`; c.lineWidth = H * 0.008; c.beginPath(); c.moveTo(-H * 0.05 - puxa * H * 0.12, 0); c.lineTo(L * 0.75, 0); c.stroke();
      c.fillStyle = '#e8f4ff'; c.beginPath(); c.moveTo(L * 0.75 + H * 0.03, 0); c.lineTo(L * 0.75 - H * 0.01, -H * 0.015); c.lineTo(L * 0.75 - H * 0.01, H * 0.015); c.fill(); }
    else { const f = (g - 0.15) / 0.85; const gr = c.createLinearGradient(L * f * 2, 0, L * f * 2 + L, 0); gr.addColorStop(0, 'rgba(120,180,255,0)'); gr.addColorStop(1, `rgba(220,240,255,${1 - f})`);
      c.strokeStyle = gr; c.lineWidth = H * 0.02; c.beginPath(); c.moveTo(L * f * 2, 0); c.lineTo(L * f * 2 + L, 0); c.stroke(); } }
  c.restore();
  return true;
}

/* ---------- desenho animado ----------
   o: { raca, gen, classe, cores, fisico, altura, anim: 'parado'|'correr'|'atacar', t, k (0..1 do golpe), fase (passada), dir (1/-1), soTronco }
   desenha com os pés em (0,0) e altura total `alt` */
function desenharHeroiArte(c, o, alt) {
  if (typeof desenharChibi === 'function') { // boneco chibi desenhado por código (todas as raças/classes)
    const arma = CHIBI_TIPO[o.arma] || ({ cavaleiro: 'espada', ronin: 'adaga', arcanista: 'cajado', cacador: 'arco' }[o.classe]);
    const vis = typeof armaVisual === 'function' ? armaVisual(o) : null;
    desenharChibi(c, { raca: o.raca, gen: o.gen, classe: o.classe, cores: o.cores, arma, anim: o.anim === 'minerar' ? 'minerar' : o.anim, t: o.t, k: o.k, fase: o.fase, dir: o.dir || 1, esc: alt / CHIBI_ALTURA, vis: vis && vis.cor ? vis : null, semSombra: o.semSombra });
    return true;
  }
  // novo boneco por peças (quando já existe a folha desta classe/raça/gênero)
  const def = typeof bonecoDe === 'function' ? bonecoDe(o.classe, o.raca, o.gen) : null;
  if (def && bonPronto(def)) {
    const arma = o.arma === 'picareta' ? 'picareta' : (BONECO_TIPO[o.arma] || ({ cavaleiro: 'espada', ronin: 'adaga', arcanista: 'cajado', cacador: 'arco' }[o.classe]));
    const vis = typeof armaVisual === 'function' ? armaVisual(o) : null;
    const fis = { esbelto: 0.94, atletico: 1, robusto: 1.07 }[o.fisico || 'atletico'] || 1;
    c.save(); c.scale(fis, o.altura || 1);
    desenharBoneco(c, { def, arma, anim: o.anim, t: o.t, k: o.k, fase: o.fase, dir: o.dir || 1, esc: alt / BONECO_ALTURA, vis: vis && vis.cor ? vis : null, armaCor: o.armaCor });
    c.restore(); return true;
  }
  if (typeof desenharRetratoAnimado === 'function' && desenharRetratoAnimado(c, o, alt)) return true; // arte inteira (sem peças ainda)
  const P = heroiPartes(o); if (!P) return false;
  const grande = HEROI_ARTE_GRANDE[o.classe], t = o.t || 0;
  const fis = { esbelto: 0.93, atletico: 1, robusto: 1.08 }[o.fisico || 'atletico'] || 1, altK = o.altura || 1;
  const H = P.bot + 1, esc = alt * (grande ? 1 : 0.8) / H, px = P.px;
  let bob = 0, sx = 1, sy = 1, rot = 0, dx = 0, passo = 0, lev = 0;
  const fase = o.fase != null ? o.fase : t * 11;
  if (o.anim === 'correr') { bob = -Math.abs(Math.sin(fase)) * H * 0.035; rot = 0.07 + Math.sin(fase * 2) * 0.015; sy = 1 + Math.abs(Math.cos(fase)) * 0.02; sx = 1 - Math.abs(Math.cos(fase)) * 0.01; passo = Math.sin(fase); lev = Math.cos(fase); dx = 0; }
  let golpe = 0;
  if (o.anim === 'atacar') { golpe = heroiCurvaGolpe(o.k || 0); const ida = golpe;
    rot = ida * 0.05; dx = ida * H * 0.04; sy = 1 + Math.max(0, -ida) * 0.015; passo = ida * 0.3; }
  else if (o.anim !== 'correr') { const r = Math.sin(t * 2.2); sy = 1 + r * 0.018; sx = 1 - r * 0.008; bob = Math.sin(t * 1.1) * H * 0.003; rot = Math.sin(t * 0.9) * 0.012; }
  c.save();
  c.scale((o.dir || 1) * esc * fis * sx, esc * altK * sy);
  c.translate(dx, bob);
  c.rotate(rot);
  c.translate(-px, -H);
  // aura da classe: brilho no chão + faíscas subindo
  if (!o.soTronco && !o.semAura) { const cor = HEROI_AURA[o.classe] || '#ffd070', Hh = P.bot + 1, cx0 = P.px, rr = Hh * 0.3;
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(cx0, P.bot); c.scale(1, 0.28);
    const ga = c.createRadialGradient(0, 0, 0, 0, 0, rr); ga.addColorStop(0, U2rgba(cor, 0.32 + Math.sin(t * 2.4) * 0.08)); ga.addColorStop(1, U2rgba(cor, 0)); c.fillStyle = ga; c.beginPath(); c.arc(0, 0, rr, 0, 6.283); c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const s0 = (i * 0.618) % 1, f = (t * 0.45 + s0) % 1, ax = cx0 + Math.sin(i * 2.4 + t * 1.3) * Hh * 0.2, ay = P.bot - f * Hh * 0.75;
      c.fillStyle = U2rgba(cor, Math.sin(f * Math.PI) * 0.85); c.beginPath(); c.arc(ax, ay, Hh * 0.008 * (1 + (i % 3) * 0.4), 0, 6.283); c.fill(); } c.restore(); }
  _armaVis = armaVisual(o);
  const nArma = P.mao && o.arma ? HEROI_TIPO_ARMA[o.arma] : null, gAt = o.anim === 'atacar' ? golpe : null;
  if (nArma === 'adaga') desenharArmaArte(c, 'adaga', P.mao[0] - P.W * 0.45, P.mao[1] - 2, heroiAnguloArmaArte('adaga', gAt, t, true), P.bot + 1, t, gAt, true);
  if (o.soTronco) { // montado: pernas dobradas para a frente, abraçando a sela
    // montado: corpo inteiro e limpo (sem deformar), perna da frente pendurada na lateral da montaria com o joelho um pouco à frente
    const L = P.bot + 1 - P.hip;
    c.drawImage(P.top, 0, 0); c.drawImage(P.pb, L * 0.35, -L * 0.12); }
  else {
    // pernas: cada fatia horizontal desliza proporcional à distância do quadril (a perna "gira" no quadril)
    const amp = (P.bot - P.hip) * 0.42, N = Math.max(10, Math.min(90, Math.round((P.bot - P.hip) * Math.abs(c.getTransform().d) / 2))), faixa = (P.bot + 1 - P.hip) / N;
    const perna = (cv, s, l) => { const enc = 1 - Math.max(0, l) * 0.14;
      for (let i = 0; i < N; i++) { const sy0 = P.hip + i * faixa, f = (i + 0.5) / N, ox = s * amp * f, oy = (sy0 - P.hip) * (enc - 1);
        c.drawImage(cv, 0, sy0, P.W, faixa + 0.8, ox, sy0 + oy, P.W, faixa * enc + 0.8); } };
    if (passo || lev) { perna(P.pa, -passo, -lev); perna(P.pb, passo, lev); }
    else { c.drawImage(P.pa, 0, 0); c.drawImage(P.pb, 0, 0); }
    c.drawImage(P.top, 0, 0);
  }
  // braço + espada da arte grande: gira no pivô durante o golpe
  const angB = P.braco ? (o.anim === 'atacar' ? (golpe < 0 ? golpe * 1.1 : golpe * 0.75) : o.anim === 'correr' ? Math.sin(fase) * 0.1 : Math.sin(t * 2.2) * 0.03) : 0;
  if (P.braco) { const g2 = o.anim === 'atacar' ? golpe : 0, H0 = P.bot + 1; c.save(); c.translate(P.B[1], P.B[2]); c.rotate(angB); c.translate(-P.B[1], -P.B[2]); c.drawImage(P.braco, 0, 0);
    if (P.glow) { const V = _armaVis; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, (o.anim === 'atacar' ? 0.95 : 0.35 + Math.sin(t * 3) * 0.2) + (V ? V.forca - 0.3 : 0)); c.drawImage(V && V.cor ? imgTingida('gl_' + P.W + '_' + P.H, P.glow, V.cor, 0.75) : P.glow, 0, 0);
      if (V && V.ref >= 10) { c.globalAlpha *= 0.6; c.drawImage(imgTingida('gl_' + P.W + '_' + P.H, P.glow, V.cor, 0.75), 0, 0); } }
    c.restore(); }
  // miniaturas: arma do jogo desenhada na mão, girando no golpe
  if (P.bracoM) { // braço gira no ombro; a arma vai junto na mão
    const pose = heroiPoseBraco(nArma, gAt, t, o.anim === 'correr' ? fase : null), ox = P.ombro[0], oy = P.ombro[1];
    const vx = P.mao[0] - ox, vy = P.mao[1] - oy, ca = Math.cos(pose.braco), sa = Math.sin(pose.braco);
    const mx = ox + vx * ca - vy * sa, my = oy + vx * sa + vy * ca;
    if (nArma) desenharArmaArte(c, nArma, mx, my, pose.arma, P.bot + 1, t, gAt, false);
    else if (o.arma && typeof desenharArma === 'function') { // picareta e outras armas desenhadas pelo jogo
      c.save(); c.translate(mx, my); const ke = (P.bot + 1) / 100; c.scale(ke, ke); c.rotate(pose.arma);
      try { desenharArma(c, o.arma, o.armaCor, 0, 0, 2, null, 0); } catch (e) { } c.restore(); }
    c.save(); c.translate(ox, oy); c.rotate(pose.braco); c.translate(-ox, -oy); c.drawImage(P.bracoM, 0, 0); c.restore();
    if (nArma === 'arco' && gAt != null) desenharArmaArte(c, 'arco', mx, my, pose.arma, P.bot + 1, t, gAt, false, true);
  }
  else if (P.mao && o.arma && typeof desenharArma === 'function') { const tipo = o.arma, ang = heroiAnguloArma(tipo, o.anim === 'atacar' ? golpe : null, t);
    c.save(); c.translate(P.mao[0], P.mao[1]); const ke = (P.bot + 1) / 72; c.scale(ke, ke); c.rotate(ang);
    try { desenharArma(c, tipo, o.armaCor, o.anim === 'atacar' ? Math.max(0, golpe) : 0, o.armaRar || 0, o.armaTier || 1, o.armaGlow, o.armaRef || 0); } catch (e) { }
    c.restore(); c.fillStyle = '#3a2418'; }
  c.restore();
  return true;
}

// -1 = braço armado para trás, +1 = golpe concluído
function heroiCurvaGolpe(k) { return k < 0.28 ? -k / 0.28 : k < 0.5 ? -1 + (k - 0.28) / 0.22 * 2 : 1 - (k - 0.5) / 0.5; }
function heroiAnguloArma(tipo, g, t) {
  const bal = Math.sin(t * 2.2) * 0.03;
  if (tipo === 'arco') return g == null ? -0.15 + bal : -0.1 + Math.max(0, -g) * -0.15;
  if (tipo === 'cajado') return g == null ? -1.35 + bal : -1.35 + (g > 0 ? g * 0.75 : g * 0.35);
  if (tipo === 'adagas') return g == null ? 0.7 + bal : 0.3 + g * 1.1;
  return g == null ? -0.95 + bal : (g < 0 ? -0.95 + g * 1.1 : -0.95 + g * 2.1); // espada, katana, machado, picareta, lança
}
/* ---------- dentro do jogo: chamado pelo desenharRig quando o.heroi existe ---------- */
// No jogo o herói usa o boneco básico (desenharRig: equipamentos, cor da arma, montaria, mineração).
// As roupas da tela de escolha ficam guardadas como SKIN: só aparecem se h.skinRoupa estiver ligado.
function desenharHeroiNoJogo(c, o) {
  const h = o.heroi; if (!h) return false;
  const dir = Math.cos(o.ang || 0) >= 0 ? 1 : -1;
  if (typeof desenharChibi === 'function') {
    const minera = o.arma === 'picareta' && typeof G !== 'undefined' && G.minerando && !o.movendo, atk = o.atk || 0, kM = ((o.t || 0) * 1.6) % 1;
    const anim = o.montado ? (atk > 0.02 ? 'atacar' : 'montado') : minera ? 'minerar' : atk > 0.02 ? 'atacar' : o.movendo ? 'correr' : 'parado';
    const esc = HEROI_ALTURA_JOGO * 1.05 / CHIBI_ALTURA, vis = typeof armaVisual === 'function' ? armaVisual(o) : null;
    c.save(); if (o.montado) c.translate(0, -14 + 40 * esc);
    desenharChibi(c, { raca: h.raca, gen: h.gen, classe: h.classe, cores: h.cores, arma: CHIBI_TIPO[o.arma] || 'espada', anim, t: o.t || 0, k: minera ? 1 - kM : 1 - atk, fase: o.passo || 0, dir, esc, vis: vis && vis.cor ? vis : null, semSombra: o.montado });
    c.restore(); return true;
  }
  const defB = typeof bonecoDe === 'function' ? bonecoDe(h.classe, h.raca, h.gen) : null;
  if (defB && bonPronto(defB)) {
    const minera = o.arma === 'picareta' && typeof G !== 'undefined' && G.minerando && !o.movendo, atk = o.atk || 0;
    const anim = o.montado ? 'montado' : minera ? 'minerar' : atk > 0.02 ? 'atacar' : o.movendo ? 'correr' : 'parado';
    const esc = HEROI_ALTURA_JOGO * 1.12 / BONECO_ALTURA, arma = o.arma === 'picareta' ? 'picareta' : (BONECO_TIPO[o.arma] || 'espada');
    const vis = typeof armaVisual === 'function' ? armaVisual(o) : null;
    c.save(); if (o.montado) c.translate(0, -14 + 349 * esc * (o.altura || 1));
    c.scale({ esbelto: 0.94, atletico: 1, robusto: 1.07 }[o.fisico || 'atletico'] || 1, o.altura || 1);
    desenharBoneco(c, { def: defB, arma, anim, t: o.t || 0, k: 1 - atk, fase: o.passo || 0, dir, esc, vis: vis && vis.cor ? vis : null, armaCor: o.armaCor });
    c.restore(); return true;
  }
  const minera = o.arma === 'picareta' && typeof G !== 'undefined' && G.minerando && !o.movendo, kM = ((o.t || 0) * 1.6) % 1;
  const atk = minera ? 1 - kM : o.atk || 0, anim = atk > 0.02 ? 'atacar' : o.movendo ? 'correr' : 'parado';
  const op = { raca: h.raca, gen: h.gen, classe: h.classe, cores: h.cores, arma: o.arma, armaCor: o.armaCor, armaRar: o.armaRar, armaTier: o.armaTier, armaGlow: o.armaGlow, armaRef: o.armaRef, fisico: o.fisico, altura: o.altura, anim, t: o.t || 0, k: 1 - atk, fase: o.passo || 0, dir };
  if (o.montado) { // sentado na sela: só o tronco, com o quadril na altura da sela
    const P = heroiPartes(op); if (!P) return false;
    const grande = HEROI_ARTE_GRANDE[op.classe], esc = HEROI_ALTURA_JOGO * (grande ? 1 : 0.8) / (P.bot + 1);
    c.save(); c.translate(0, -14 + (P.bot + 1 - P.hip) * esc * (o.altura || 1) * 0.35); op.soTronco = true; op.anim = atk > 0.02 ? 'atacar' : 'parado';
    const ok = desenharHeroiArte(c, op, HEROI_ALTURA_JOGO); c.restore(); return ok;
  }
  return desenharHeroiArte(c, op, HEROI_ALTURA_JOGO);
}
heroiPrecarregar();
