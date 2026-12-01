/* =====================================================================
   ÍCONES DE PERFIL (avatares) — retratos feitos com os próprios desenhos do jogo
   Liberados com o tempo: abates de cada monstro, chefes, montarias.
   ===================================================================== */
const AV_ABATES = 50; // abates de um tipo de monstro para liberar o retrato dele
const AV_FORA = ['boneco', 'selo'];
function tiposAbate(id) { return [id]; }
function listaAvatares() {
  if (listaAvatares.cache) return listaAvatares.cache;
  const L = [];
  L.push({ id: 'classe', cat: 'Herói', nome: 'Emblema da classe', req: 'Sempre disponível', ok: () => true });
  L.push({ id: 'heroi', cat: 'Herói', nome: 'Retrato do herói', req: 'Sempre disponível · usa o seu visual atual', ok: () => true });
  const nomes = new Set();
  for (const [id, m] of Object.entries(INIMIGOS)) {
    if (AV_FORA.includes(id) || m.ai === 'dummy' || nomes.has(m.nome)) continue; nomes.add(m.nome);
    L.push({ id: 'm_' + id, cat: 'Monstros', nome: m.nome, req: `Derrotar ${AV_ABATES} ${m.nome}`, cor: m.cor2 || m.cor, ok: d => ((d.abTipo || {})[id] || 0) >= AV_ABATES, prog: d => [Math.min(AV_ABATES, (d.abTipo || {})[id] || 0), AV_ABATES] });
  }
  for (const [id, c] of Object.entries(CHEFES)) {
    L.push({ id: 'c_' + id, cat: 'Chefes', nome: c.nome.split(',')[0], req: `Derrotar ${c.nome}`, cor: c.cor2 || c.cor, ok: d => !!((d.chefes || {})[id]) || (id === 'domador' && (d.montarias || []).includes('alce')) });
  }
  for (const [id, m] of Object.entries(MONTARIAS)) L.push({ id: 'mt_' + id, cat: 'Montarias', nome: m.nome, req: `Ter a montaria ${m.nome}`, cor: m.cor, ok: d => (d.montarias || []).includes(id) });
  L.forEach(a => { const o = a.ok; a.ok = d => !!d.avTodos || o(d); });
  return (listaAvatares.cache = L);
}
const AVATAR = id => listaAvatares().find(a => a.id === id);
function avatarValido(d) { const a = d.avatar && AVATAR(d.avatar); return a && a.ok(d) ? a : null; }

/* ---------- desenho dos retratos ---------- */
const RETRATOS = {};
function cortarBusto(fonte, fundo, tam = 128) { // recorta a parte de cima da figura e centraliza num quadrado
  const W = fonte.width, H = fonte.height, dat = fonte.getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (dat[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const out = novoCanvas(tam, tam), c = out.getContext('2d');
  const g = c.createRadialGradient(tam / 2, tam * 0.45, 4, tam / 2, tam / 2, tam * 0.72); g.addColorStop(0, U.rgba(fundo || '#6a4aa0', 0.75)); g.addColorStop(1, '#0c0812'); c.fillStyle = g; c.fillRect(0, 0, tam, tam);
  if (x1 <= x0) return out;
  const bh = y1 - y0, lim = y0 + bh * 0.5; let tx0 = W, tx1 = 0; // largura só da parte de cima (cabeça/ombros)
  for (let y = y0; y < lim; y += 2) for (let x = 0; x < W; x += 2) if (dat[(y * W + x) * 4 + 3] > 20) { if (x < tx0) tx0 = x; if (x > tx1) tx1 = x; }
  const lado = Math.max(bh * 0.6, Math.min(tx1 - tx0, bh) * 1.08, 40), cx = (tx0 + tx1) / 2, topo = y0 - lado * 0.07;
  c.drawImage(fonte, cx - lado / 2, topo, lado, lado, 0, 0, tam, tam);
  return out;
}
function retratoMonstro(def, chefe) {
  const B = 480, cv = novoCanvas(B, B), c = cv.getContext('2d');
  const e = { def, tipo: '', ang: 0.35, passo: 0, movendo: false, atkAnim: 0, fase: 0, x: 0, y: 0, hp: 1, hpMax: 1, raio: def.raio || 16, nivel: 1, chefe, cong: 0, atord: 0, raiz: 0, quebrado: 0, acao: null, escudo: false, vidas: 2 };
  const s = Math.min(def.escala || 1, 1.35) * 1.55;
  const qBak = G.qual; G.qual = Math.max(1, G.qual || 1);
  try { desenharContornado(c, B / 2, B * 0.86, 380, a => { a.scale(s, s); desenharFormaInimigo(a, e, 0, null); }, { corContorno: '#0a0710', contorno: 1.6, res: 1 }); } catch (err) { }
  G.qual = qBak;
  return cortarBusto(cv, def.cor2 || def.cor);
}
function retratoHeroi(d) {
  const B = 300, cv = novoCanvas(B, B), c = cv.getContext('2d');
  try { desenharContornado(c, B / 2, B * 0.86, 190, a => { a.scale(1.9, 1.9); desenharRig(a, opcoesPersonagem(d, { ang: 0.35, t: 0.4, movendo: false, passo: 0, atk: 0 })); }, { corContorno: '#0a0710', contorno: 1.6, res: 1 }); } catch (err) { }
  return cortarBusto(cv, (d.molduraCor || '#e3bd62'));
}
function srcAvatar(id, d) {
  const a = AVATAR(id); if (!a) return '';
  if (id === 'heroi') { const chave = 'heroi:' + JSON.stringify([d.traje, d.visual, d.gen, d.classe, d.molduraCor, Object.values(d.equip || {}).map(i => i && i.uid)]);
    if (!RETRATOS[chave]) { for (const k in RETRATOS) if (k.startsWith('heroi:')) delete RETRATOS[k]; RETRATOS[chave] = retratoHeroi(d).toDataURL(); } return RETRATOS[chave]; }
  if (RETRATOS[id]) return RETRATOS[id];
  let cv = null;
  if (id.startsWith('m_')) cv = retratoMonstro(INIMIGOS[id.slice(2)], false);
  else if (id.startsWith('c_')) cv = retratoMonstro(CHEFES[id.slice(2)], true);
  if (cv) RETRATOS[id] = cv.toDataURL();
  return RETRATOS[id] || '';
}
// HTML do ícone (para HUD, perfil e lista)
function avatarHTML(d, id, cls = '') {
  id = id || (avatarValido(d) ? d.avatar : 'classe');
  if (id === 'classe') return `<span class="av-emoji ${cls}">${CLASSES[d.classe].icone}</span>`;
  if (id.startsWith('mt_')) return `<span class="av-img av-mont ${cls}" style="background-image:url(img/montarias/${id.slice(3)}_mini.png)"></span>`;
  return `<span class="av-img ${cls}" style="background-image:url(${srcAvatar(id, d)})"></span>`;
}
function atualizarAvatarHUD() {
  const d = G.p && G.p.d, el = $('hud-icone'); if (!d || !el) return;
  el.innerHTML = avatarHTML(d) + `<b id="hud-lv">${d.nivel}</b>`;
  if (d.molduraCor) el.style.borderColor = d.molduraCor;
}
// chamado a cada abate
function avatarAbate(e) {
  const d = G.p && G.p.d; if (!d || !e.tipo || e.chefe) return;
  d.abTipo = d.abTipo || {}; const n = d.abTipo[e.tipo] = (d.abTipo[e.tipo] || 0) + 1;
  if (n === AV_ABATES && INIMIGOS[e.tipo] && !AV_FORA.includes(e.tipo)) {
    SFX.tocar('missao'); notificar('🖼️ Novo ícone de perfil!', `${INIMIGOS[e.tipo].nome} · troque no seu Perfil (clique no retrato)`, 'missao');
  }
}

/* ---------- janela de escolha ---------- */
JANELAS.avatares = (cat) => {
  const d = G.p.d; cat = cat || G.avCat || 'Todos'; G.avCat = cat;
  const L = listaAvatares(), cats = ['Todos', 'Herói', 'Monstros', 'Chefes', 'Montarias'];
  const lista = L.filter(a => cat === 'Todos' || a.cat === cat), atual = avatarValido(d) ? d.avatar : 'classe';
  const tot = L.filter(a => a.ok(d)).length;
  janela('Ícone de perfil', `<div class="av">
    <div class="av-topo"><div class="av-prev" style="border-color:${d.molduraCor || '#e3bd62'}">${avatarHTML(d, atual)}</div>
      <div><b>${U.esc((AVATAR(atual) || {}).nome || '')}</b><small class="txt2">Liberados: ${tot}/${L.length}. Derrote ${AV_ABATES} de cada monstro e vença chefes para ganhar novos retratos.</small></div>
      <button class="btn btn-p" id="av-voltar">← Voltar ao perfil</button></div>
    <div class="pf-abas">${cats.map(c => `<button class="btn ${c === cat ? 'btn-ouro' : 'btn-p'}" data-avcat="${c}">${c} <small>${L.filter(a => (c === 'Todos' || a.cat === c) && a.ok(d)).length}/${L.filter(a => c === 'Todos' || a.cat === c).length}</small></button>`).join('')}</div>
    <div class="av-grade" id="av-grade">${lista.map(a => { const ok = a.ok(d), pr = !ok && a.prog ? a.prog(d) : null;
      return `<button class="av-card ${ok ? '' : 'bloq'} ${a.id === atual ? 'sel' : ''}" ${ok ? `data-av="${a.id}"` : ''} title="${U.esc(a.req)}">
        <div class="av-foto">${avatarHTML(d, a.id)}${ok ? '' : '<i class="av-cad">🔒</i>'}</div><b>${U.esc(a.nome)}</b>
        ${ok ? (a.id === atual ? '<small class="av-uso">✔ EM USO</small>' : `<small>${a.cat}</small>`) : pr ? `<div class="av-bar"><div style="width:${pr[0] / pr[1] * 100}%"></div><span>${pr[0]}/${pr[1]}</span></div>` : `<small class="av-req">${U.esc(a.req)}</small>`}</button>`; }).join('')}</div>
  </div>`, 1000, 'ornada');
  const gr = $('av-grade'); if (gr) { gr.scrollTop = G.avScroll || 0; gr.onscroll = () => { G.avScroll = gr.scrollTop; }; }
  document.querySelectorAll('[data-avcat]').forEach(b => b.onclick = () => { SFX.tocar('clique'); G.avScroll = 0; JANELAS.avatares(b.dataset.avcat); });
  document.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { d.avatar = b.dataset.av; SFX.tocar('equipar'); atualizarAvatarHUD(); salvar(true); JANELAS.avatares(cat); });
  $('av-voltar').onclick = () => { G.janela = 'perfil'; JANELAS.perfil(); };
};
