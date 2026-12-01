'use strict';
/* ===================== INTERFACE: HUD, janelas, tooltips, criação ===================== */
const $ = id => document.getElementById(id);
const NOMES_ATTR = { for: ['Força', 'Dano corpo a corpo e armadura'], des: ['Destreza', 'Crítico e velocidade de ataque'], int: ['Inteligência', 'Mana e regeneração de mana'], vit: ['Vitalidade', 'Vida máxima'] };

/* ---------- Notificações ---------- */
function notificar(titulo, txt, tipo = 'info') {
  const n = document.createElement('div'); n.className = 'notif ' + tipo;
  n.innerHTML = `<h4>${U.esc(titulo)}</h4>${txt ? `<p>${U.esc(txt)}</p>` : ''}`;
  const box = $('notificacoes'); box.appendChild(n);
  while (box.children.length > 3) box.removeChild(box.firstChild);
  setTimeout(() => { n.classList.add('sai'); setTimeout(() => n.remove(), 500); }, tipo === 'nivel' ? 4500 : 3800);
}
let avisoTimer = null;
function notificarCurto(txt, cor = '#ffffff') {
  const a = $('aviso-curto'); a.textContent = txt; a.style.color = cor; a.classList.add('ver');
  clearTimeout(avisoTimer); avisoTimer = setTimeout(() => a.classList.remove('ver'), 1800);
}
function dica(id, txt) {
  const d = G.p && G.p.d; if (!d || d.dicas[id]) return;
  d.dicas[id] = true; setTimeout(() => notificar('Dica', txt, 'info'), 600);
}
function banner(titulo, sub, cls = '') {
  const b = $('banner'); b.className = cls; b.innerHTML = `<h2>${U.esc(titulo)}</h2><p>${U.esc(sub)}</p>`;
  b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
}
function mostrarBannerChefe(def) { banner(def.nome, def.titulo); $('barra-chefe').classList.remove('oculto'); $('chefe-nome').textContent = def.nome; }
function esconderBarraChefe() { $('barra-chefe').classList.add('oculto'); }
function mostrarMorte() { $('tela-morte').classList.remove('oculto'); }

/* ---------- HUD ---------- */
const HUD = { ultimo: {} };
function montarHUD() {
  const p = G.p, d = p.d, cl = CLASSES[d.classe];
  $('hud-icone').innerHTML = avatarHTML(d) + `<b id="hud-lv">${d.nivel}</b>`;
  $('hud-nome').textContent = d.nome;
  const sk = $('skills'); sk.innerHTML = '';
  const add = (id, tecla, icone, cls = '') => {
    const el = document.createElement('div'); el.className = 'slot-sk ' + cls; el.id = 'sk-' + id;
    el.innerHTML = `<span class="tecla">${tecla}</span>${icone}<div class="cd"></div><div class="cdtxt"></div><span class="qtd"></span>`;
    sk.appendChild(el);
    el.addEventListener('mouseenter', ev => tooltipSkill(ev, id)); el.addEventListener('mouseleave', esconderTooltip);
    return el;
  };
  add('atk', 'LMB', ARMAS[p.s.armaTipo].icone);
  cl.skills.forEach((id, i) => { const el = add(id, i === 0 ? '1/RMB' : String(i + 1), SKILLS[id].icone); el.onclick = () => usarSkill(i); });
  add('esquiva', 'Espaço', '💨', 'sep').insertAdjacentHTML('beforeend', '<div class="pips"><i></i><i></i></div>');
  const au = add('aurora', 'R', '☀️'); au.insertAdjacentHTML('afterbegin', '<div class="carga"></div>'); au.onclick = () => ativarAurora();
  add('pvida', 'Q', '🧪', 'sep').onclick = () => usarPocao('vida');
  add('pmana', 'F', '🔷').onclick = () => usarPocao('mana');
  const auto = add('auto', 'T', '🤖', 'sep auto'); auto.insertAdjacentHTML('beforeend', '<span class="auto-lbl"></span>'); auto.onclick = () => alternarAuto();
  if (G.mobileMontar) G.mobileMontar();
  atualizarHUD(true); atualizarRastreador();
}
function tooltipSkill(ev, id) {
  const p = G.p, d = p.d;
  let h = '';
  if (SKILLS[id]) { const sk = SKILLS[id], r = d.skills[id]; h = `<div class="tt-nome" style="color:var(--ouro2)">${sk.icone} ${sk.nome}</div><div class="tt-sub">${r ? 'Nível ' + r + '/' + rankMax(d) : 'Libera no nível ' + sk.nivel} · Mana ${custoMana(sk, d.nivel)} · Recarga ${(sk.cd(Math.max(1, r)) * (1 - p.s.cdr)).toFixed(1)}s</div><div>${sk.desc(sk.val(Math.max(1, r)))}</div>`; }
  else if (id === 'atk') h = `<div class="tt-nome">Ataque básico</div><div>${ARMAS[p.s.armaTipo].nome} · Dano ${U.fmt(p.s.dano)} · Segure o botão esquerdo do mouse.</div>`;
  else if (id === 'esquiva') h = `<div class="tt-nome">Investida (2 cargas)</div><div>Avança na direção do movimento, invulnerável. Desvie no último instante para uma <b style="color:#8fd8ff">Esquiva Perfeita</b>: câmera lenta + 3 críticos garantidos.</div>`;
  else if (id === 'aurora') h = `<div class="tt-nome" style="color:#ffcf6a">☀️ Aurora Desperta</div><div>Carrega ao acertar e abater inimigos. Com 100%, aperte <kbd>R</kbd>: explosão de luz e, por 10s, +35% de dano, +25% de velocidade de ataque e regeneração.</div>`;
  else if (id === 'auto') h = `<div class="tt-nome">🤖 Ataque automático (T)</div><div>Clique ou aperte <kbd>T</kbd> para alternar:<br><b>DESLIGADO</b> → <b style="color:#8fe09a">ATAQUE</b>: bate sozinho no inimigo mais próximo<br>→ <b style="color:#ffcf6a">ATAQUE + HABILIDADES</b>: também usa suas habilidades (guarda 20% de mana).<br><span class="txt2">Você continua controlando o movimento e a investida. Segurar o mouse assume o controle da mira.</span></div>`;
  else if (id === 'pvida') h = `<div class="tt-nome">Poção de Vida</div><div>Restaura 40% da vida e cura veneno.</div>`;
  else if (id === 'pmana') h = `<div class="tt-nome">Poção de Mana</div><div>Restaura 50% da mana.</div>`;
  mostrarTooltip(ev, h);
}
function atualizarHUD(forcar) {
  const p = G.p; if (!p || !G.zona || !$('sk-esquiva')) return; const d = p.d, s = p.s;
  const vida = Math.max(0, p.hp / s.vidaMax), mana = p.mana / s.manaMax;
  $('orbe-vida').querySelector('.orbe-fluido').style.height = (vida * 100) + '%';
  $('orbe-vida').querySelector('span').textContent = `${U.fmt(Math.max(0, p.hp))}/${U.fmt(s.vidaMax)}`;
  $('orbe-vida').querySelector('.orbe-escudo').style.borderWidth = p.escudo > 0 ? Math.min(8, 2 + p.escudo / s.vidaMax * 20) + 'px' : '0';
  $('orbe-mana').querySelector('.orbe-fluido').style.height = (mana * 100) + '%';
  $('orbe-mana').querySelector('span').textContent = `${U.fmt(p.mana)}/${U.fmt(s.manaMax)}`;
  const cl = CLASSES[d.classe];
  const cdVisual = (el, rest, total) => {
    const cd = el.querySelector('.cd'), tx = el.querySelector('.cdtxt');
    if (rest > 0.05) { const f = rest / total; cd.style.background = `conic-gradient(rgba(0,0,0,.72) ${f * 360}deg, transparent 0)`; tx.textContent = rest >= 1 ? Math.ceil(rest) : rest.toFixed(1); }
    else if (cd.style.background) { cd.style.background = ''; tx.textContent = ''; }
  };
  cl.skills.forEach(id => {
    const el = $('sk-' + id); if (!el) return; const r = d.skills[id], sk = SKILLS[id];
    el.classList.toggle('vazio', !r);
    el.classList.toggle('semmana', r > 0 && p.mana < custoMana(sk, d.nivel));
    cdVisual(el, p.cds[id] || 0, sk.cd(Math.max(1, r)) * (1 - s.cdr));
  });
  const am = G.opcoes.auto || 0, ab = $('sk-auto');
  if (ab) { ab.classList.toggle('ligado', am > 0); ab.classList.toggle('ligado2', am === 2); const l = ab.querySelector('.auto-lbl'); const txt = ['OFF', 'ATQ', 'ATQ+HAB'][am]; if (l.textContent !== txt) l.textContent = txt; }
  const pips = $('sk-esquiva').querySelectorAll('.pips i'); pips.forEach((el, i) => el.classList.toggle('on', i < p.dashCargas));
  cdVisual($('sk-esquiva'), p.dashCargas === 0 ? (1 - p.dashRec) * 1.25 * s.esquivaMult : 0, 1.25 * s.esquivaMult);
  const au = $('sk-aurora'); au.querySelector('.carga').style.height = (p.buffs.aurora ? p.buffs.aurora.t / 10 * 100 : p.aurora) + '%'; au.classList.toggle('pronto', p.aurora >= 100 && !p.buffs.aurora);
  au.querySelector('.qtd').textContent = p.buffs.aurora ? Math.ceil(p.buffs.aurora.t) + 's' : Math.floor(p.aurora) + '%';
  // sequência de abates
  const sq = $('sequencia');
  if ((G.sequencia || 0) >= 3) { sq.classList.remove('oculto'); sq.querySelector('b').textContent = G.sequencia; sq.querySelector('i').style.width = (G.sequenciaT / 4 * 100) + '%'; } else sq.classList.add('oculto');
  cdVisual($('sk-pvida'), p.potCd, 2.5); cdVisual($('sk-pmana'), p.potCd, 2.5);
  { const pr = POCOES_RARAS.find(q => d.pocoesR && d.pocoesR[q.id] > 0), el = $('sk-pvida');
    el.querySelector('.qtd').textContent = pr ? d.pocoesR[pr.id] : d.pocoes.vida; el.style.boxShadow = pr ? `inset 0 0 0 2px ${pr.cor}, 0 0 10px ${pr.cor}` : ''; el.title = pr ? `${pr.nome} (usada primeiro) · comuns: ${d.pocoes.vida}` : 'Poção de Vida'; } $('sk-pmana').querySelector('.qtd').textContent = d.pocoes.mana;
  // buffs
  let bh = '';
  for (const k in p.buffs) { const b = p.buffs[k]; if (b.icone) bh += `<div class="buff" title="${b.nome}">${b.icone}<span>${Math.ceil(b.t)}</span></div>`; }
  if (p.buffs.lento) bh += `<div class="buff" title="Lento">🐌<span>${Math.ceil(p.buffs.lento.t)}</span></div>`;
  if (p.venenoP) bh += `<div class="buff" title="Envenenado">☠️<span>${Math.ceil(p.venenoP.t)}</span></div>`;
  if (HUD.ultimo.buffs !== bh) { $('buffs').innerHTML = bh; HUD.ultimo.buffs = bh; }
  // chefe
  if (G.chefe && !G.chefe.morto) { const pc = (G.chefe.hp / G.chefe.hpMax * 100) + '%'; $('chefe-vida').style.width = pc; $('chefe-vida-atraso').style.width = pc;
    $('chefe-postura').style.width = (G.chefe.quebrado > 0 ? 100 : G.chefe.poise / G.chefe.poiseMax * 100) + '%'; $('chefe-postura').style.background = G.chefe.quebrado > 0 ? '#fff' : ''; $('chefe-txt').textContent = `${U.fmt(G.chefe.hp)} / ${U.fmt(G.chefe.hpMax)}${G.chefe.fase2 && !(G.chefe.vidasMax > 1) ? ' · FÚRIA' : ''}`;
    const ch = G.chefe, vh = ch.vidasMax > 1 ? Array.from({ length: ch.vidasMax }, (_, k) => `<i class="${k < ch.vidasRest ? 'on' : ''}"></i>`).join('') : '';
    if (HUD.ultimo.vidasChefe !== vh) { $('chefe-vidas').innerHTML = vh; HUD.ultimo.vidasChefe = vh; }
    const mec = !(ch.vidasMax > 1) ? '' : G.eclipseTotal ? `☀️ ECLIPSE TOTAL — entre num círculo de luz! (${G.eclipseTotal.t.toFixed(1)}s)` : ch.escudo ? `🛡️ Escudo ativo — destrua os Selos (${G.inimigos.filter(o => o.selo && !o.morto).length} restantes)` : ch.transicao > 0 ? 'O chefe está se reerguendo...' : (DICAS_MECANICA[ch.mecanica] || `Vida ${ch.vidasMax - ch.vidasRest + 1} de ${ch.vidasMax}: derrube todas as barras!`);
    const c2 = G.chefe2 && !G.chefe2.morto ? G.chefe2 : null; $('chefe2').classList.toggle('oculto', !c2);
    if (c2) { $('chefe2-nome').textContent = c2.def.nome + (c2.furiaDupla ? ' · FÚRIA' : ''); $('chefe2-vida').style.width = (c2.hp / c2.hpMax * 100) + '%';
      const v2 = '❤'.repeat(c2.vidasRest) + '♡'.repeat(Math.max(0, c2.vidasMax - c2.vidasRest)); if ($('chefe2-vidas').textContent !== v2) $('chefe2-vidas').textContent = v2; }
    if (ch.furiaDupla && !$('chefe-nome').textContent.includes('FÚRIA')) $('chefe-nome').textContent = ch.def.nome + ' · FÚRIA';
    if (HUD.ultimo.mec !== mec) { $('chefe-mecanica').textContent = mec; $('chefe-mecanica').className = G.eclipseTotal ? 'alerta' : ch.escudo ? 'escudo' : ''; HUD.ultimo.mec = mec; } }
  // menos frequentes
  HUD.t = (HUD.t || 0) + 1;
  if (!forcar && HUD.t % 10) return;
  $('hud-lv') && ($('hud-lv').textContent = d.nivel);
  const tt = d.titulo && TITULOS_MAP()[d.titulo];
  $('hud-nivel').textContent = `${tt ? tt.nome : cl.nome[d.gen]} · Nível ${d.nivel}`;
  if (d.molduraCor) $('hud-icone').style.borderColor = d.molduraCor;
  if (G.tempo - (G.titT || -9) > 2) { G.titT = G.tempo; verificarTitulos(); }
  const xpN = xpProx(d.nivel);
  $('xp-fill').style.width = (d.nivel >= NIVEL_MAX ? 100 : d.xp / xpN * 100) + '%';
  $('xp-txt').textContent = d.nivel >= NIVEL_MAX ? 'NÍVEL MÁXIMO' : `XP ${U.fmt(d.xp)} / ${U.fmt(xpN)} (${Math.floor(d.xp / xpN * 100)}%)`;
  $('ouro-hud').innerHTML = `🪙 ${U.fmt(d.ouro)} &nbsp; 💠 ${U.fmt(d.frag)}`;
  const z = G.zona.def;
  $('zona-nome').textContent = z.nome + (G.pesadeloAtivo ? ' · Pesadelo' : '');
  const hora = Math.floor(G.hora * 24), min = Math.floor((G.hora * 24 % 1) * 60);
  $('zona-info').textContent = (z.segura ? 'Zona segura' : `Níveis ${z.nivel[0] + (G.pesadeloAtivo ? 15 : 0)}–${z.nivel[1] + (G.pesadeloAtivo ? 15 : 0)}`) + (z.ciclo ? ` · ${String(hora).padStart(2, '0')}:${String(min).padStart(2, '0')} ${hora >= 6 && hora < 18 ? '☀️' : '🌙'}` : '');
  $('sk-atk').childNodes[1].textContent = ARMAS[p.s.armaTipo].icone;
  const btn = n => document.querySelector(`#menu-botoes [data-janela="${n}"]`);
  $('btn-retorno').classList.toggle('na-vila', !!G.zona.def.segura);
  { const bm = $('btn-montar'), tem = (G.p.d.montarias || []).length; bm.classList.toggle('oculto', !tem); bm.classList.toggle('on', !!G.p.montado); const l = G.p.montado ? 'Desmontar' : 'Montar'; if (bm.dataset.l !== l) { bm.dataset.l = l; bm.innerHTML = `🦌 ${l} <kbd>Z</kbd>`; } }
  btn('personagem').classList.toggle('alerta', d.pontosAttr > 0);
  btn('habilidades').classList.toggle('alerta', d.pontosSkill > 0 && temSkillDisponivel());
  btn('inventario').classList.toggle('alerta', !!G.invNovo);
  btn('jornada').classList.toggle('alerta', d.recompensas.some(r => r.prog >= r.qtd));
}
function temSkillDisponivel() {
  const d = G.p.d, cl = CLASSES[d.classe];
  return cl.skills.some(id => d.skills[id] < rankMax(d) && d.nivel >= SKILLS[id].nivel) || cl.passivas.some((id, i) => d.passivas[id] < rankMax(d, true) && d.nivel >= PASSIVA_NIVEIS[i]);
}
function atualizarRastreador() {
  const d = G.p.d, m = missaoAtual(); let h = '';
  if (m) {
    h += `<div class="rt-titulo">📜 ${U.esc(m.nome)}</div><div class="rt-desc">${U.esc(m.desc)}`;
    if (m.obj.tipo === 'matar') h += ` <span class="rt-prog">${d.missao.prog}/${m.obj.qtd}</span>`;
    h += '</div>';
  } else h += `<div class="rt-titulo">📜 A Aurora Renasceu</div><div class="rt-desc">Campanha concluída! ${d.pesadelo ? 'Enfrente o Modo Pesadelo pelo Portal.' : ''}</div>`;
  if (d.nivel >= NIVEL_PROVA && (d.prova || {}).etapa < 2) {
    const st = G.provaEst, naProva = G.zona && G.zona.def.prova;
    const txt = !d.prova.etapa ? 'Fale com Vargo, o Caçador, na vila' : !naProva ? 'Fale com Vargo para entrar no Vale do Alce Ancestral'
      : st && st.fase === 'lobos' ? `Derrote os caçadores do Domador <span class="rt-prog">${st.mortos}/${PROVA_LOBOS}</span>` : st && st.fase === 'chefe' ? 'Derrote Kargrim, o Domador Sombrio' : 'Acalme o Alce Ancestral (aperte E perto dele)';
    h += `<div class="rt-titulo" style="margin-top:8px">🦌 A Prova do Herói</div><div class="rt-desc">${txt}</div>`;
  }
  for (const r of d.recompensas) h += `<div class="rt-rec ${r.prog >= r.qtd ? 'ok' : ''}">🎯 ${U.esc(r.txt)} — ${r.prog >= r.qtd ? 'Concluída! Fale com Vargo' : r.prog + '/' + r.qtd}</div>`;
  $('rastreador').innerHTML = h;
}

/* ---------- Som ao passar o mouse em botões ---------- */
let ultimoHover = null;
document.addEventListener('mouseover', ev => {
  const b = ev.target.closest('.btn, .card, .slot-sk, #menu-botoes button, .cri-abas button, .opcoes-linha button, .cel, .slot, .abas button, .cri-anim button');
  if (b && b !== ultimoHover) { ultimoHover = b; SFX.tocar('hover'); } else if (!b) ultimoHover = null;
});

/* ---------- Feed de itens coletados ---------- */
function feed(txt, cor = '#fff') {
  const f = $('feed'), el = document.createElement('div'); el.className = 'feed-item'; el.style.borderColor = cor; el.style.color = cor; el.textContent = txt;
  f.appendChild(el); while (f.children.length > 6) f.removeChild(f.firstChild);
  setTimeout(() => { el.style.transition = 'opacity .5s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 500); }, 3500);
}

/* ---------- Tutorial interativo ---------- */
const TUTORIAL = [
  { txt: 'Mova-se com <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>', ok: p => (p.tutMov || 0) > 1.2 },
  { txt: 'Mire com o mouse e <b>segure o botão esquerdo</b> para atacar o <b>boneco de treino</b> à esquerda. O 3º golpe seguido é um <b>golpe final</b> mais forte!', ok: p => p.contAtq >= 4 },
  { txt: 'Aperte <kbd>Espaço</kbd> para uma <b>investida</b>. Você fica invulnerável durante ela (2 cargas).', ok: p => p.tutDash },
  { txt: 'Use sua habilidade com o <b>botão direito</b> ou a tecla <kbd>1</kbd>. As teclas <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> liberam novas habilidades com o nível.', ok: p => Object.values(p.cds).some(v => v > 0) },
  { txt: 'Perfeito! A <b>seta dourada</b> sempre aponta seu objetivo. Siga-a até o Oráculo Seren e aperte <kbd>E</kbd> para conversar.', ok: p => p.d.missao.idx > 0 },
];
function pularTutorial() {
  if (G.p) G.p.d.tutorial = {}; $('tutorial').classList.add('oculto'); SFX.tocar('hover');
  notificarCurto('Tutorial pulado. Você pode revê-lo em Menu → Rever tutorial.', '#e3bd62'); salvar(true);
}
function iniciarTutorial() { G.p.d.tutorial = { passo: 0 }; atualizarTutorial(true); }
function atualizarTutorial(forcar) {
  const p = G.p, tut = p && p.d.tutorial, el = $('tutorial');
  if (!el.dataset.ligado) { el.dataset.ligado = 1; $('tut-pular').onclick = pularTutorial; }
  if (p && p._tutX != null && Math.hypot(p.x - p._tutX, p.y - p._tutY) > 3) p.tutMov = (p.tutMov || 0) + 0.25; // conta movimento também montado/rolando
  if (p) { p._tutX = p.x; p._tutY = p.y; }
  if (!tut || tut.passo == null || tut.passo >= TUTORIAL.length) { el.classList.add('oculto'); return; }
  const passo = TUTORIAL[tut.passo];
  if (passo.ok(p)) { tut.passo++; SFX.tocar('missao'); if (tut.passo >= TUTORIAL.length) { el.classList.add('oculto'); notificar('Tutorial concluído!', 'Você já sabe o essencial. Boa caçada, Portador.', 'missao'); return; } forcar = true; }
  if (forcar) { el.classList.remove('oculto'); el.querySelector('.tut-passo').textContent = `Tutorial · ${tut.passo + 1} de ${TUTORIAL.length}`; el.querySelector('.tut-texto').innerHTML = TUTORIAL[tut.passo].txt; }
}

/* ---------- Minimapa ---------- */
function desenharMinimapa() {
  const cv = $('minimapa'), c = cv.getContext('2d'), z = G.zona, p = G.p;
  const W = cv.width, H = cv.height, esc = 3, zoom = 1.3;
  c.fillStyle = '#050507'; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); c.clip();
  const px = p.x / TILE * esc, py = p.y / TILE * esc;
  c.translate(W / 2, H / 2); c.scale(zoom, zoom); c.translate(-px, -py);
  c.imageSmoothingEnabled = false; c.drawImage(z.mmVisivel, 0, 0);
  const ponto = (x, y, cor, r) => { const tx = x / TILE * esc, ty = y / TILE * esc; if (!z.explorado[Math.floor(y / TILE) * z.w + Math.floor(x / TILE)]) return; c.fillStyle = cor; c.beginPath(); c.arc(tx, ty, r, 0, 6.28); c.fill(); };
  for (const e of G.inimigos) if (!e.morto && e.def.ai !== 'dummy') ponto(e.x, e.y, e.chefe ? '#ff3d7f' : e.elite ? '#ffc94a' : '#e03030', e.chefe ? 4 : 1.6);
  for (const pt of z.portais) { c.fillStyle = '#c080ff'; c.beginPath(); c.arc(pt.x / TILE * esc, pt.y / TILE * esc, 3.5, 0, 6.28); c.fill(); }
  for (const n of z.npcs) ponto(n.x, n.y, '#ffd34a', 3);
  if (z.arena && !G.chefeMorto && z.explorado[Math.floor(z.arena.y / TILE) * z.w + Math.floor(z.arena.x / TILE)]) { c.font = '12px serif'; c.textAlign = 'center'; c.fillText('💀', z.arena.x / TILE * esc, z.arena.y / TILE * esc + 4); }
  const ob = objetivoAtual(); if (ob) { c.strokeStyle = '#ffd34a'; c.lineWidth = 1.5; c.beginPath(); c.arc(ob.x / TILE * esc, ob.y / TILE * esc, 5 + Math.sin(G.tempo * 5), 0, 6.28); c.stroke(); }
  c.restore();
  c.save(); c.translate(W / 2, H / 2); c.rotate(p.ang + Math.PI / 2); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -6); c.lineTo(4, 4); c.lineTo(-4, 4); c.fill(); c.restore();
}

/* ---------- Tooltip de item ---------- */
function mostrarTooltip(ev, html) {
  const t = $('tooltip'); t.innerHTML = html; t.classList.remove('oculto');
  const r = t.getBoundingClientRect(); let x = ev.clientX + 18, y = ev.clientY + 12;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14; if (y + r.height > innerHeight - 8) y = innerHeight - r.height - 8;
  t.style.left = Math.max(4, x) + 'px'; t.style.top = Math.max(4, y) + 'px';
}
function esconderTooltip() { $('tooltip').classList.add('oculto'); }

function htmlItem(it, o = {}) {
  const d = G.p.d, R = RARIDADES[it.rar];
  const um = upMult(it);
  let h = `<div class="tt-nome" style="color:${R.cor}">${iconeHTML(it, 'tt-ic')} ${U.esc(nomeItem(it))}</div>`;
  h += `<div class="tt-sub">${R.nome} · ${it.slot === 'arma' ? ARMAS[it.tipo].nome : SLOT_NOMES[it.slot]} · Nível do item ${it.ilvl}</div>`;
  if (it.base.dano) h += `<div class="tt-base">${(it.base.dano * um).toFixed(1)} Dano</div><div class="txt2">${ARMAS[it.tipo].tipo === 'melee' ? 'Corpo a corpo' : 'Distância'} · Velocidade ${ARMAS[it.tipo].vel.toFixed(2)}</div>`;
  if (it.base.armadura) h += `<div class="tt-base">${Math.round(it.base.armadura * um)} Armadura</div>`;
  for (const a of it.afx) { const v = a.v * (1 + it.up * 0.03); h += `<div class="tt-afx">${AFIXOS[a.s].fmt(a.v >= 1 ? Math.round(v) : +v.toFixed(3))}</div>`; }
  if (it.ref) h += `<div class="tt-ref">💎 Refino +${it.ref}: +${Math.round(REF_BONUS[it.ref] * 100)}% nos atributos base</div>`;
  if (it.enc && ENCANTAMENTOS[it.enc.tipo]) h += `<div class="tt-enc">✨ ${descEncantamento(it.enc)}</div>`;
  if (it.unico) { const u = UNICOS.find(x => x.id === it.unico); if (u) h += `<div class="tt-unico">★ ${U.esc(u.desc)}</div>`; }
  if (it.slot === 'arma') { const sua = armaDaClasse(it, d); h += `<div class="tt-classe ${sua ? 'ok' : 'nao'}">${sua ? '✔' : '🔒'} Usada por: ${classesDaArma(it.tipo, d.gen).join(' · ')}</div>`; }
  const motivo = podeUsar(it, d); if (motivo) h += `<div class="tt-req">${motivo}</div>`;
  if (o.comparar !== false && !motivo && !o.equipado) h += htmlComparacao(it);
  if (o.preco != null) h += `<div class="tt-comp">Preço: <span class="preco">🪙 ${U.fmt(o.preco)}</span></div>`;
  else h += `<div class="tt-dica">Valor de venda: 🪙 ${U.fmt(valorItem(it))} · Desmontar: 💠 ${fragmentosItem(it)}</div>`;
  if (o.dica) h += `<div class="tt-dica">${o.dica}</div>`;
  return h;
}
function htmlComparacao(it) {
  const d = G.p.d, atual = calcStats(d), nova = calcStats(d, { [it.slot]: it });
  const linhas = [];
  const cmp = (nome, a, b, fmt = v => U.fmt(v)) => { const df = b - a; if (Math.abs(df) < 0.0005) return; linhas.push(`<div class="${df > 0 ? 'mais' : 'menos'}">${df > 0 ? '▲' : '▼'} ${nome}: ${df > 0 ? '+' : ''}${fmt(df)}</div>`); };
  cmp('DPS estimado', atual.dps, nova.dps, v => U.fmt(v));
  cmp('Vida', atual.vidaMax, nova.vidaMax); cmp('Mana', atual.manaMax, nova.manaMax);
  cmp('Armadura', atual.armadura, nova.armadura);
  cmp('Crítico', atual.critPct, nova.critPct, v => (v * 100).toFixed(1) + '%');
  cmp('Vel. Movimento', atual.velocidade, nova.velocidade, v => Math.round(v));
  const eq = d.equip[it.slot];
  return `<div class="tt-comp"><div class="txt2">Comparado com ${eq ? U.esc(nomeItem(eq)) : 'nada equipado'}:</div>${linhas.join('') || '<div class="txt2">Sem diferença</div>'}</div>`;
}
function melhorQueAtual(it) {
  const d = G.p.d; if (podeUsar(it, d)) return 0;
  const a = calcStats(d), b = calcStats(d, { [it.slot]: it });
  const sa = a.dps * 1 + a.vidaMax * 0.6 + a.armadura * 0.8, sb = b.dps * 1 + b.vidaMax * 0.6 + b.armadura * 0.8;
  return sb > sa * 1.005 ? 1 : sb < sa * 0.995 ? -1 : 0;
}

/* ---------- Janelas ---------- */
const JANELAS = {};
function abrirJanela(nome, arg) {
  if (!G.p || G.p.morto) return;
  if (nome === 'menu' && G.janela) { fecharJanela(); return; }
  if (G.janela === nome && !arg) { fecharJanela(); return; }
  G.janela = nome; G.janelaArg = arg;
  $('janela').classList.remove('oculto'); $('janela-fundo').classList.remove('oculto');
  esconderTooltip(); fecharContexto();
  JANELAS[nome](arg);
  G.mouse.esq = false; G.mouse.dir = false;
  SFX.tocar('abrir'); SFX.abafar(0.3);
}
function redesenharJanela() { if (G.janela) JANELAS[G.janela](G.janelaArg); }
function fecharJanela() {
  G.selModo = null; G.selItens = null;
  if (G.janela) SFX.tocar('fechar');
  G.janela = null; $('janela').classList.add('oculto'); $('janela-fundo').classList.add('oculto'); esconderTooltip(); fecharContexto();
  if (G.p && !G.p.morto) SFX.abafar(0);
  if (G.p) { recalc(G.p); montarHUD(); }
}
function janela(titulo, html, largura, classe) {
  const J = $('janela'); J.classList.toggle('ornada', classe === 'ornada');
  if (!J.querySelector('.orn')) J.insertAdjacentHTML('afterbegin', `<div class="orn">${['tl', 'tr', 'bl', 'br'].map(k => `<svg class="orn-c ${k}" viewBox="0 0 70 70"><path d="M6 64 L6 20 Q6 6 20 6 L64 6" fill="none" stroke="#e8b84e" stroke-width="3"/><path d="M14 64 L14 24 Q14 14 24 14 L64 14" fill="none" stroke="#8a5a14" stroke-width="1.5"/><path d="M6 6 L22 6 L6 22Z" fill="#e8b84e"/><circle cx="10" cy="10" r="3" fill="#fff0b8"/></svg>`).join('')}${['t', 'b'].map(k => `<svg class="orn-g ${k}" viewBox="0 0 34 34"><path d="M17 2 L32 17 L17 32 L2 17Z" fill="#2a1006"/><path d="M17 5 L29 17 L17 29 L5 17Z" fill="#e8b84e"/><path d="M17 9 L25 17 L17 25 L9 17Z" fill="#c060ff"/><path d="M17 9 L21 13 L17 17Z" fill="#fff" opacity=".7"/></svg>`).join('')}</div>`);
  $('janela-titulo').textContent = titulo; const corpo = $('janela-corpo'); const sc = corpo.scrollTop; corpo.innerHTML = html; corpo.scrollTop = sc;
  $('janela').style.width = largura ? `min(${largura}px, 96vw)` : '';
}

function celItem(it, attrs = '', o = {}) {
  if (!it) return `<div class="cel vazia" ${attrs}></div>`;
  const comp = o.semComp ? 0 : melhorQueAtual(it);
  const nao = podeUsar(it, G.p.d);
  return `<div class="cel r${it.rar} ${o.sel ? 'sel' : ''} ${o.marcado ? 'marcado' : ''}" ${attrs}>${it.ref ? `<span class="ref-b ${it.ref >= 12 ? 'r12' : it.ref >= 10 ? 'r10' : it.ref >= 6 ? 'r6' : ''}">+${it.ref}</span>` : ''}${o.marcado ? '<span class="check">✓</span>' : ''}${iconeHTML(it)}${nao ? `<div class="nao"></div>${!armaDaClasse(it, G.p.d) ? '<span class="outra-classe" title="Arma de outra classe: não pode equipar">🔒</span>' : ''}` : comp > 0 ? '<span class="seta">▲</span>' : comp < 0 && it.slot !== 'arma' ? '' : ''}${it.up ? `<span class="up">+${it.up}</span>` : ''}${it.trava ? '<span class="trava">🔒</span>' : ''}</div>`;
}
function htmlEquip(modo) {
  const d = G.p.d;
  return `<div class="equip">${SLOTS.map(s => { const it = d.equip[s]; return it ? celItem(it, `data-eq="${s}"`, { semComp: true, sel: G.forjaSel && G.forjaSel.uid === it.uid && modo === 'forja' }) : `<div class="cel vazia" data-eq="${s}">${icoHTML(s === 'arma' ? 'espada' : IC_SLOT[s], 'fantasma')}<span class="lbl">${SLOT_NOMES[s]}</span></div>`; }).join('')}</div>`;
}
function htmlGrade(modo) {
  const d = G.p.d;
  return `<div class="grade-inv">${d.inv.map((it, i) => celItem(it, `data-inv="${i}"`, { sel: modo === 'forja' && G.forjaSel && it && G.forjaSel.uid === it.uid, marcado: modo === 'inv' && G.selModo && it && G.selItens && G.selItens.has(it.uid) })).join('')}</div>`;
}
function ligarItens(corpo, modo) {
  const d = G.p.d;
  corpo.querySelectorAll('[data-inv]').forEach(el => {
    const i = +el.dataset.inv;
    el.addEventListener('mouseenter', ev => { const it = d.inv[i]; if (it) mostrarTooltip(ev, htmlItem(it, { dica: modo === 'loja' ? 'Clique: vender · Botão direito: opções' : modo === 'forja' ? 'Clique: selecionar para a forja' : (G.selModo ? 'Clique: marcar/desmarcar' : 'Clique: equipar · Botão direito: opções') })); });
    el.addEventListener('mousemove', ev => { if (d.inv[i] && !$('tooltip').classList.contains('oculto')) mostrarTooltip(ev, $('tooltip').innerHTML); });
    el.addEventListener('mouseleave', esconderTooltip);
    el.addEventListener('click', () => { const it = d.inv[i]; if (!it) return; if (modo === 'loja') venderItem(i); else if (modo === 'forja') { G.forjaSel = it; redesenharJanela(); } else if (G.selModo) alternarSelecao(it); else equiparItem(i); });
    el.addEventListener('contextmenu', ev => { ev.preventDefault(); const it = d.inv[i]; if (it) menuContexto(ev, i); });
  });
  corpo.querySelectorAll('[data-eq]').forEach(el => {
    const s = el.dataset.eq;
    el.addEventListener('mouseenter', ev => { const it = d.equip[s]; if (it) mostrarTooltip(ev, htmlItem(it, { equipado: true, dica: modo === 'forja' ? 'Clique: selecionar para a forja' : 'Clique: desequipar' })); });
    el.addEventListener('mouseleave', esconderTooltip);
    el.addEventListener('click', () => { const it = d.equip[s]; if (!it) return; if (modo === 'forja') { G.forjaSel = it; redesenharJanela(); } else if (modo !== 'loja') desequipar(s); });
  });
}
function menuContexto(ev, i) {
  const d = G.p.d, it = d.inv[i], m = $('menu-contexto');
  const ops = [];
  if (!podeUsar(it, d)) ops.push(['⚔️ Equipar', () => equiparItem(i)]);
  ops.push([`🪙 Vender (${U.fmt(valorItem(it))})`, () => venderItem(i)]);
  ops.push(['🪙 Vender vários… (selecionar)', () => iniciarSelecao('vender', it)]);
  ops.push([`💠 Desmontar… (selecionar itens)`, () => iniciarSelecao('desmontar', it)]);
  ops.push([it.trava ? '🔓 Destravar' : '🔒 Travar (protege de venda em massa)', () => { it.trava = !it.trava; redesenharJanela(); }]);
  m.innerHTML = ''; ops.forEach(([t, fn]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { fecharContexto(); fn(); }; m.appendChild(b); });
  m.classList.remove('oculto'); m.style.left = Math.min(ev.clientX, innerWidth - 220) + 'px'; m.style.top = Math.min(ev.clientY, innerHeight - 180) + 'px';
  esconderTooltip();
}
function fecharContexto() { $('menu-contexto').classList.add('oculto'); }

function equiparItem(i) {
  const p = G.p, d = p.d, it = d.inv[i]; if (!it) return;
  const motivo = podeUsar(it, d); if (motivo) { notificarCurto(motivo, '#ff8080'); SFX.tocar('erro'); return; }
  const velho = d.equip[it.slot]; d.equip[it.slot] = it; d.inv[i] = velho || null;
  recalc(p); SFX.tocar('equipar'); esconderTooltip(); redesenharJanela(); montarHUD();
  progressoMissao('equipar');
}
function desequipar(s) {
  const p = G.p, d = p.d, it = d.equip[s]; if (!it) return;
  if (!darItem(d, it)) { notificarCurto('Inventário cheio', '#ff8080'); return; }
  d.equip[s] = null; recalc(p); SFX.tocar('clique'); esconderTooltip(); redesenharJanela();
}
function venderItem(i) {
  const d = G.p.d, it = d.inv[i]; if (!it) return;
  if (it.rar >= 4 && !confirm(`Vender ${it.nome} (${RARIDADES[it.rar].nome})?`)) return;
  d.ouro += valorItem(it); d.inv[i] = null; SFX.tocar('moeda'); esconderTooltip(); redesenharJanela();
}
function desmontarItem(i) {
  const d = G.p.d, it = d.inv[i]; if (!it) return;
  if (it.rar >= 4 && !confirm(`Desmontar ${it.nome} (${RARIDADES[it.rar].nome})?`)) return;
  d.frag += fragmentosItem(it); d.inv[i] = null; SFX.tocar('forja'); esconderTooltip(); redesenharJanela();
}
/* ---------- Seleção múltipla: vender / desmontar vários ---------- */
function iniciarSelecao(modo, item) {
  G.selModo = modo; G.selItens = new Set(); if (item && !item.trava) G.selItens.add(item.uid);
  if (G.janela !== 'inventario') abrirJanela('inventario'); else redesenharJanela();
  SFX.tocar('clique');
}
function alternarSelecao(it) {
  if (it.trava) { notificarCurto('Item travado 🔒 (destrave com o botão direito)', '#ff8080'); SFX.tocar('erro'); return; }
  if (G.selItens.has(it.uid)) G.selItens.delete(it.uid); else G.selItens.add(it.uid);
  SFX.tocar('hover'); redesenharJanela();
}
function itensSelecionados() { const d = G.p.d; return d.inv.filter(it => it && G.selItens && G.selItens.has(it.uid)); }
function barraSelecao() {
  if (!G.selModo) return '';
  const its = itensSelecionados(), vender = G.selModo === 'vender';
  const total = its.reduce((a, it) => a + (vender ? valorItem(it) : fragmentosItem(it)), 0);
  return `<div class="barra-sel ${vender ? 'v' : 'd'}">
    <div class="bs-titulo">${vender ? '🪙 VENDER VÁRIOS' : '💠 DESMONTAR VÁRIOS'} — clique nos itens que deseja ${vender ? 'vender' : 'desmontar'}</div>
    <div class="bs-info"><b>${its.length}</b> selecionado(s) · ${vender ? `+🪙 ${U.fmt(total)} ouro` : `+💠 ${U.fmt(total)} fragmentos`}</div>
    <div class="linha-botoes" style="justify-content:flex-start">
      <button class="btn btn-ouro" id="bs-ok" ${its.length ? '' : 'disabled'}>✔ ${vender ? 'Vender' : 'Desmontar'} ${its.length || ''}</button>
      <button class="btn btn-p" id="bs-r2">Selecionar até Raros</button>
      <button class="btn btn-p" id="bs-tudo">Selecionar tudo</button>
      <button class="btn btn-p" id="bs-limpar">Limpar</button>
      <button class="btn btn-p" id="bs-cancelar">Cancelar</button>
    </div><div class="txt2">Itens travados 🔒 nunca são selecionados. Equipados não entram.</div></div>`;
}
function ligarSelecao() {
  if (!G.selModo) return;
  const d = G.p.d, marcar = f => { d.inv.forEach(it => { if (it && !it.trava && f(it)) G.selItens.add(it.uid); }); redesenharJanela(); };
  $('bs-r2').onclick = () => marcar(it => it.rar <= 2);
  $('bs-tudo').onclick = () => marcar(() => true);
  $('bs-limpar').onclick = () => { G.selItens.clear(); redesenharJanela(); };
  $('bs-cancelar').onclick = () => { G.selModo = null; G.selItens = null; redesenharJanela(); };
  $('bs-ok').onclick = () => {
    const its = itensSelecionados(); if (!its.length) return;
    const vender = G.selModo === 'vender', raros = its.filter(it => it.rar >= 4);
    if (raros.length && !confirm(`Atenção: ${raros.length} item(ns) Lendário ou superior selecionado(s) (${raros.map(it => it.nome).slice(0, 3).join(', ')}${raros.length > 3 ? '…' : ''}).\n${vender ? 'Vender' : 'Desmontar'} ${its.length} itens mesmo assim?`)) return;
    let ganho = 0; const uids = new Set(its.map(it => it.uid));
    d.inv.forEach((it, i) => { if (it && uids.has(it.uid)) { ganho += vender ? valorItem(it) : fragmentosItem(it); d.inv[i] = null; } });
    if (vender) { d.ouro += ganho; SFX.tocar('moeda'); notificarCurto(`${its.length} itens vendidos: +${U.fmt(ganho)} ouro`, '#ffd34a'); }
    else { d.frag += ganho; SFX.tocar('forja'); notificarCurto(`${its.length} itens desmontados: +${U.fmt(ganho)} fragmentos`, '#a0d0ff'); }
    G.selModo = null; G.selItens = null; salvar(true); redesenharJanela();
  };
}
function emMassa(acao, ateRar) {
  const d = G.p.d; let n = 0, ganho = 0;
  d.inv.forEach((it, i) => { if (it && !it.trava && it.rar <= ateRar) { ganho += acao === 'vender' ? valorItem(it) : fragmentosItem(it); d.inv[i] = null; n++; } });
  if (!n) { notificarCurto('Nada para ' + acao); return; }
  if (acao === 'vender') { d.ouro += ganho; SFX.tocar('moeda'); notificarCurto(`${n} itens vendidos: +${U.fmt(ganho)} ouro`, '#ffd34a'); }
  else { d.frag += ganho; SFX.tocar('forja'); notificarCurto(`${n} itens desmontados: +${ganho} fragmentos`, '#a0d0ff'); }
  redesenharJanela();
}
function organizarInv() {
  const d = G.p.d; const its = d.inv.filter(Boolean).sort((a, b) => b.rar - a.rar || SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || b.ilvl - a.ilvl);
  d.inv = its.concat(new Array(Math.max(0, tamMochila(d) - its.length)).fill(null)); redesenharJanela();
}
function recursosHTML() { const d = G.p.d; return `<div class="recursos"><span>🪙 ${U.fmt(d.ouro)} ouro</span><span>💠 ${U.fmt(d.frag)} fragmentos</span><span title="Pedras de Refino">💎 ${U.fmt(d.pedras || 0)}</span><span title="Cristais Roxos">🔮 ${U.fmt(d.cristais || 0)}</span><span title="Pergaminhos de Blindagem">📜 ${d.pergaminhos || 0}</span><span title="Bilhetes da Torre">🎟️ ${d.bilhetes || 0}</span><span>🧪 ${d.pocoes.vida}</span>${POCOES_RARAS.filter(q => d.pocoesR && d.pocoesR[q.id]).map(q => `<span title="${q.nome}" style="color:${q.cor}">🧪 ${d.pocoesR[q.id]}</span>`).join('')}<span>🔷 ${d.pocoes.mana}</span><span class="txt2">${d.inv.filter(Boolean).length}/${tamMochila(d)}</span></div>`; }

function recursosIcones(d) {
  const r = (ic, v, t, cor) => `<span title="${t}"${cor ? ` style="color:${cor}"` : ''}>${icoHTML(ic)}${v}</span>`;
  return `<div class="recursos rec2">${r('moeda', U.fmt(d.ouro) + ' ouro', 'Ouro')}${r('fragmento', U.fmt(d.frag) + ' fragmentos', 'Fragmentos')}${r('diamante', U.fmt(d.pedras || 0), 'Pedras de Refino de Arma')}<span title="Cristais Roxos (refino de armaduras)" style="color:#d0a0ff">🔮 ${U.fmt(d.cristais || 0)}</span>${r('pergaminho', d.pergaminhos || 0, 'Pergaminhos de Blindagem')}${r('gema', d.bilhetes || 0, 'Bilhetes da Torre')}
    ${LISTA_AUTO.map(q => qtdPocao(d, q.id) ? r(q.ic, qtdPocao(d, q.id), q.nome) : '').join('')}${r('mochila', `${d.inv.filter(Boolean).length}/${tamMochila(d)}`, 'Espaços da mochila')}</div>`;
}
JANELAS.inventario = (aba) => {
  G.invNovo = false;
  const p = G.p, s = p.s, d = p.d; aba = aba || G.invAba || 'itens'; G.invAba = aba;
  const tt = d.titulo && TITULOS_MAP()[d.titulo];
  const st = [['st_dano', 'Dano por golpe', U.fmt(s.dano)], ['st_dps', 'DPS estimado', U.fmt(s.dps)], ['st_vida', 'Vida', U.fmt(s.vidaMax)], ['st_arm', 'Armadura', `${U.fmt(s.armadura)} (${Math.round(s.reducao * 100)}%)`], ['st_crit', 'Crítico', `${(s.critPct * 100).toFixed(1)}% · +${Math.round(s.critDano * 100)}%`]];
  const abas = [['itens', 'h_mochila', 'Itens'], ['consumiveis', 'pocao_azul', 'Consumíveis'], ['materiais', 'diamante', 'Materiais']];
  let dir = '';
  if (aba === 'itens') {
    dir = `${barraSelecao()}${htmlGrade('inv')}${recursosIcones(d)}
    ${G.selModo ? '' : `<div class="bts2"><button class="bt2" id="b-selv">${icoHTML('b_moedas')}Vender vários</button><button class="bt2" id="b-seld">${icoHTML('b_diam')}Desmontar vários</button></div>
    <div class="bts2"><button class="bt2 ouro" id="b-trajes">👗 Trajes</button>${precoExpansao(d) ? `<button class="bt2" id="b-mochila" title="+8 espaços na mochila">${icoHTML('b_mochila')}Expandir +8 · ${icoHTML('moeda')}${U.fmt(precoExpansao(d))}</button>` : `<button class="bt2" disabled>${icoHTML('b_mochila')}Mochila no máximo</button>`}<button class="bt2" id="b-org">${icoHTML('b_org')}Organizar</button></div>
    <div class="bts2"><button class="bt2" id="b-vc">${icoHTML('b_tag')}Vender Comuns/Incomuns</button><button class="bt2" id="b-dr">${icoHTML('b_recic')}Desmontar até Raros</button></div>`}`;
  } else if (aba === 'consumiveis') {
    const a = d.autoPot;
    dir = `<div class="ap-topo"><div><b>Uso automático de poções</b><small>Ligue cada poção e escolha com quantos % ela é usada sozinha. A ordem é a prioridade: a primeira ligada que tiver estoque é a usada.</small></div>
      <label class="sw2" title="Liga/desliga todo o automático"><input type="checkbox" id="ap-geral" ${a.on ? 'checked' : ''}><span></span></label></div>
      <div class="ap-lista ${a.on ? '' : 'desl'}">${LISTA_AUTO.map((q, k) => { const c = a[q.id], n = qtdPocao(d, q.id); return `<div class="ap-item ${c.on ? '' : 'off'} ${n ? '' : 'vazio'}" style="--c:${q.cor}">
        <div class="ap-ic">${icoHTML(q.ic)}<b>${n}</b></div>
        <div class="ap-n"><b>${q.nome} ${q.mana ? '' : `<span class="ap-pr">${k + 1}º</span>`}</b><small>${q.desc}</small></div>
        <label class="sw2"><input type="checkbox" data-apon="${q.id}" ${c.on ? 'checked' : ''}><span></span></label>
        <div class="ap-sl"><small>${q.mana ? 'Mana abaixo de' : 'Vida abaixo de'}</small><input type="range" min="5" max="95" step="5" value="${c.pct}" data-appct="${q.id}" class="${q.mana ? 'mana' : ''}" style="--v:${c.pct}%"><b id="ap-v-${q.id}">${c.pct}%</b></div></div>`; }).join('')}</div>
      <p class="txt2" style="margin:10px 2px 0;font-size:12.5px">Não funciona na vila. As poções raras caem na Torre dos Desafios. A tecla Q continua usando a melhor poção que você tiver.</p>`;
  } else {
    const m = (ic, nome, v, desc) => `<div class="mat"><div class="ap-ic">${icoHTML(ic)}</div><div class="ap-n"><b>${nome}</b><small>${desc}</small></div><div class="mat-v">${v}</div></div>`;
    dir = `<div class="mats">${m('moeda', 'Ouro', U.fmt(d.ouro), 'Compras, forja e expansão da mochila')}${m('fragmento', 'Fragmentos de Eclipse', U.fmt(d.frag), 'Desmonte itens para conseguir · usados na forja')}
      ${m('diamante', 'Pedras de Refino de Arma', U.fmt(d.pedras || 0), 'Refino na Oficina da Brunna · caem na Torre e no Empório')}${m('gema', 'Cristais Roxos 🔮', U.fmt(d.cristais || 0), 'Refino de armaduras na Oficina · minere na Mina de Cristal (oeste da vila)')}${m('pergaminho', 'Pergaminhos de Blindagem', d.pergaminhos || 0, 'Protegem a arma no refino +11/+12 · 3% na Torre')}
      ${m('st_crit', 'Craw', U.fmt(d.craw || 0), 'Moeda especial · passe de batalha e skins de montaria (compre na Loja de Craw)')}${m('gema', 'Bilhetes da Torre', d.bilhetes || 0, 'Entrada de 1 andar · Empório do Desafio e chefes de mapa')}${m('st_crit', 'Encantamentos', (d.encant || []).length, 'Aplique na aba Encantar da Oficina da Brunna')}</div>`;
  }
  janela('Inventário', `<div class="inv2">
    <div class="inv2-esq">
      <div class="pnl"><div class="pnl-h">${icoHTML('h_equip')}<b>Equipamento</b></div><div class="pnl-c">${htmlEquip()}</div></div>
      <div class="pnl"><div class="pnl-h">${icoHTML('h_resumo')}<b>Resumo</b></div><div class="pnl-c inv2-st">${st.map(([ic, n, v]) => `<div>${icoHTML(ic)}<span>${n}</span><b>${v}</b></div>`).join('')}
        <div class="inv2-info"><i>i</i>Verde = melhor que o equipado. Vermelho = não pode usar.</div></div></div>
      <div class="pnl inv2-bon"><canvas id="inv-boneco" width="520" height="250"></canvas>
        <div class="bon-nome"><b>${U.esc(d.nome)}</b><span>${tt ? '« ' + U.esc(tt.nome) + ' » · ' : ''}${CLASSES[d.classe].nome[d.gen]} · Nível ${d.nivel}</span></div>
        <div class="bon-ctl"><button data-bon="-1" title="Girar">⟲</button><button data-bon="anda" title="Andar / parar">${G.invBon && G.invBon.anda ? '■' : '▶'}</button><button data-bon="1" title="Girar">⟳</button></div></div>
    </div>
    <div class="pnl inv2-dir"><div class="pnl-h">${icoHTML('h_mochila')}<b>Mochila</b><div class="inv2-abas">${abas.map(([id, ic, n]) => `<button class="${aba === id ? 'on' : ''}" data-iaba="${id}">${icoHTML(ic)}${n}</button>`).join('')}</div></div>
      <div class="pnl-c">${dir}</div></div>
  </div>`, 1220, 'ornada');
  const c = $('janela-corpo');
  c.querySelectorAll('[data-iaba]').forEach(b => b.onclick = () => { SFX.tocar('clique'); G.selModo = null; G.selItens = null; JANELAS.inventario(b.dataset.iaba); });
  c.querySelectorAll('[data-bon]').forEach(b => b.onclick = () => { const v = b.dataset.bon, bn = G.invBon; if (v === 'anda') { bn.anda = !bn.anda; b.textContent = bn.anda ? '■' : '▶'; } else bn.ang += +v * 0.8; });
  G.invBon = G.invBon || { ang: 0.6, anda: false };
  if (!G.invLoop) { G.invLoop = true; requestAnimationFrame(animarBonecoInv); }
  if (aba === 'itens') {
    ligarItens(c, 'inv'); ligarSelecao();
    if ($('b-selv')) $('b-selv').onclick = () => iniciarSelecao('vender');
    if ($('b-seld')) $('b-seld').onclick = () => iniciarSelecao('desmontar');
    if ($('b-trajes')) $('b-trajes').onclick = () => abrirJanela('costureira');
    if ($('b-mochila')) $('b-mochila').onclick = () => {
      const preco = precoExpansao(d); if (!preco) return;
      if (d.ouro < preco) { notificarCurto(`Ouro insuficiente: faltam 🪙 ${U.fmt(preco - d.ouro)}`, '#ff8080'); SFX.tocar('erro'); return; }
      if (!confirm(`Expandir a mochila em +8 espaços por ${U.fmt(preco)} de ouro?`)) return;
      d.ouro -= preco; d.invExtra = (d.invExtra || 0) + 1; for (let k = 0; k < 8; k++) d.inv.push(null);
      SFX.tocar('moeda'); SFX.tocar('equipar'); notificar('Mochila expandida!', `Agora você tem ${tamMochila(d)} espaços.`, 'item'); salvar(true); redesenharJanela();
    };
    if ($('b-org')) $('b-org').onclick = organizarInv;
    if ($('b-vc')) $('b-vc').onclick = () => emMassa('vender', 1);
    if ($('b-dr')) $('b-dr').onclick = () => { if (confirm('Desmontar todos os itens até Raro (exceto travados)?')) emMassa('desmontar', 2); };
  } else {
    c.querySelectorAll('[data-inv],[data-eq]').length && ligarItens(c, 'inv');
  }
  if (aba === 'consumiveis') {
    const a = d.autoPot, sv = () => salvar(true);
    $('ap-geral').onchange = e => { a.on = e.target.checked; SFX.tocar('clique'); sv(); JANELAS.inventario('consumiveis'); };
    c.querySelectorAll('[data-apon]').forEach(el => el.onchange = () => { a[el.dataset.apon].on = el.checked; SFX.tocar('clique'); sv(); el.closest('.ap-item').classList.toggle('off', !el.checked); });
    c.querySelectorAll('[data-appct]').forEach(el => { el.oninput = () => { a[el.dataset.appct].pct = +el.value; el.style.setProperty('--v', el.value + '%'); $('ap-v-' + el.dataset.appct).textContent = el.value + '%'; }; el.onchange = sv; });
  }
};
function animarBonecoInv() {
  const cv = $('inv-boneco');
  if (G.janela !== 'inventario' || !cv) { G.invLoop = false; return; }
  const c = cv.getContext('2d'), bn = G.invBon, t = performance.now() / 1000, W = cv.width, H = cv.height;
  c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(W * 0.5, H - 50, 10, W * 0.5, H - 80, 200); g.addColorStop(0, 'rgba(192,96,255,.45)'); g.addColorStop(1, 'rgba(192,96,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const X = W * 0.5; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(X, H - 34, 80, 17, 0, 0, 6.283); c.fill();
  c.strokeStyle = 'rgba(232,184,78,.75)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, H - 34, 92, 21, 0, 0, 6.283); c.stroke();
  c.strokeStyle = 'rgba(192,96,255,.5)'; c.beginPath(); c.ellipse(X, H - 34, 104, 25, 0, 0, 6.283); c.stroke();
  c.save(); c.translate(W * 0.5, H - 48); c.scale(2.1, 2.1);
  const T = G.p.d.traje ? TRAJE(G.p.d.traje) : null;
  if (T) desenharAuraTraje(c, 0, 0, T.aura, t);
  const o = opcoesPersonagem(G.p.d, { ang: bn.ang, t, movendo: bn.anda, passo: t * 9, atk: 0 });
  const q = G.qual; G.qual = Math.max(1, q);
  try { desenharContornado(c, 0, 0, 170, a => desenharRig(a, o), { res: 2.1, corContorno: T && T.contorno, brilhoContorno: !!(T && T.brilho) }); } catch (e) { }
  G.qual = q; c.restore();
  requestAnimationFrame(animarBonecoInv);
}

JANELAS.personagem = () => {
  const p = G.p, d = p.d, s = p.s, cl = CLASSES[d.classe];
  const sel = d.pontosAttr ? G.attrSel : null; if (!d.pontosAttr) G.attrSel = null;
  const qtd = Math.max(1, Math.min(d.pontosAttr || 1, G.attrQtd || 1));
  const attr = k => `<div class="attr ${sel === k ? 'aberto' : ''}"><div class="an">${NOMES_ATTR[k][0]}${cl.primario === k ? ' ★' : ''}<small>${NOMES_ATTR[k][1]}${cl.primario === k ? ' · atributo principal (+2% dano por ponto)' : ''}</small></div><div class="av">${U.fmt(Math.round(s[k]))}${sel === k ? ` <span class="mais">+${qtd}</span>` : ''}</div><button data-at="${k}" ${d.pontosAttr ? '' : 'disabled'} title="Escolher quantos pontos colocar">${sel === k ? '×' : '+'}</button>
    ${sel === k ? `<div class="at-qtd"><span>Quantos pontos?</span>
      <button class="at-b" data-aq="-1">−</button><input type="number" id="at-n" min="1" max="${d.pontosAttr}" value="${qtd}"><button class="at-b" data-aq="1">+</button>
      ${[1, 5, 10].filter(v => v <= d.pontosAttr).map(v => `<button class="at-r ${qtd === v ? 'on' : ''}" data-av="${v}">${v}</button>`).join('')}<button class="at-r ${qtd === d.pontosAttr ? 'on' : ''}" data-av="${d.pontosAttr}">Todos (${d.pontosAttr})</button>
      <button class="btn btn-ouro at-ok" id="at-ok">Aplicar</button></div>` : ''}</div>`;
  janela('Personagem', `<div class="colunas"><div>
    <div class="secao">${U.esc(d.nome)} · ${cl.nome[d.gen]} · Nível ${d.nivel}</div>
    <div class="pontos">${d.pontosAttr ? `✦ ${d.pontosAttr} pontos para distribuir` : 'Sem pontos disponíveis — suba de nível para ganhar 5.'}</div>
    ${['for', 'des', 'int', 'vit'].map(attr).join('')}
    <div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-p" id="b-auto" ${d.pontosAttr ? '' : 'disabled'}>Distribuir automaticamente (recomendado)</button></div>
  </div><div>
    <div class="secao">Atributos detalhados</div><div class="stats">
      <span>Vida máxima</span><b>${U.fmt(s.vidaMax)}</b><span>Mana máxima</span><b>${U.fmt(s.manaMax)}</b>
      <span>Dano por golpe</span><b>${U.fmt(s.dano)}</b><span>DPS estimado</span><b>${U.fmt(s.dps)}</b>
      <span>Arma</span><b>${ARMAS[s.armaTipo].nome}</b>
      <span>Chance de crítico</span><b>${(s.critPct * 100).toFixed(1)}%</b><span>Dano crítico</span><b>+${Math.round(s.critDano * 100)}%</b>
      <span>Velocidade de ataque</span><b>${Math.round(s.velAtqMult * 100)}%</b><span>Velocidade de movimento</span><b>${Math.round(s.velocidade)}</b>
      <span>Armadura</span><b>${U.fmt(s.armadura)}</b><span>Redução de dano</span><b>${Math.round(s.reducao * 100)}%</b>
      <span>Roubo de vida</span><b>${(s.rouboVida * 100).toFixed(1)}%</b><span>Regeneração</span><b>${s.regenVida.toFixed(1)}/s</b>
      <span>Regen. de mana</span><b>${s.regenMana.toFixed(1)}/s</b><span>Redução de recarga</span><b>${Math.round(s.cdr * 100)}%</b>
      <span>Dano de habilidades</span><b>+${Math.round(s.skillPct * 100)}%</b>
      <span>Ouro encontrado</span><b>+${Math.round(s.ouroPct * 100)}%</b><span>Experiência</span><b>+${Math.round(s.xpPct * 100)}%</b>
    </div>
    <div class="secao">Estatísticas</div><div class="stats">
      <span>Inimigos abatidos</span><b>${U.fmt(d.abates)}</b><span>Mortes</span><b>${d.mortes}</b><span>Chefes derrotados</span><b>${Object.keys(d.chefes).length}/${ZONAS.reduce((n, z) => n + (z.chefe ? 1 : 0) + (z.chefe2 ? 1 : 0), 0)}</b><span>Tempo de jogo</span><b>${U.tempo(d.tempoJogo)}</b>
    </div>
  </div></div>`);
  document.querySelectorAll('[data-at]').forEach(b => b.onclick = () => { const k = b.dataset.at; G.attrSel = G.attrSel === k ? null : k; G.attrQtd = 1; SFX.tocar('clique'); redesenharJanela(); });
  const setQ = v => { G.attrQtd = Math.max(1, Math.min(d.pontosAttr, Math.round(v) || 1)); redesenharJanela(); const n = $('at-n'); if (n) { n.focus(); n.select(); } };
  document.querySelectorAll('[data-aq]').forEach(b => b.onclick = () => setQ(qtd + +b.dataset.aq));
  document.querySelectorAll('[data-av]').forEach(b => b.onclick = () => setQ(+b.dataset.av));
  if ($('at-n')) { $('at-n').oninput = e => { G.attrQtd = Math.max(1, Math.min(d.pontosAttr, Math.round(+e.target.value) || 1)); }; $('at-n').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); G.attrQtd = Math.max(1, Math.min(d.pontosAttr, +e.target.value || 1)); $('at-ok').click(); } e.stopPropagation(); }; }
  if ($('at-ok')) $('at-ok').onclick = () => {
    const k = G.attrSel, n = Math.max(1, Math.min(d.pontosAttr, +($('at-n').value) || 1)); if (!k) return;
    d.attrs[k] += n; d.pontosAttr -= n; G.attrQtd = 1; if (!d.pontosAttr) G.attrSel = null;
    recalc(p); SFX.tocar('nivel'); notificarCurto(`+${n} em ${NOMES_ATTR[k][0]}`, '#7fe07f'); salvar(true); redesenharJanela();
  };
  $('b-auto').onclick = () => { const a = cl.auto, tot = a.for + a.des + a.int + a.vit; let i = 0; const ordem = []; for (const k of ['for', 'des', 'int', 'vit']) for (let j = 0; j < a[k]; j++) ordem.push(k); while (d.pontosAttr > 0) { d.attrs[ordem[i++ % tot]]++; d.pontosAttr--; } recalc(p); SFX.tocar('nivel'); redesenharJanela(); };
};

JANELAS.habilidades = () => {
  const p = G.p, d = p.d, cl = CLASSES[d.classe];
  const linha = (id, i, passiva) => {
    const sk = passiva ? PASSIVAS[id] : SKILLS[id], r = passiva ? d.passivas[id] : d.skills[id];
    const req = passiva ? PASSIVA_NIVEIS[i] : sk.nivel, bloq = d.nivel < req;
    const pode = !bloq && d.pontosSkill > 0 && r < rankMax(d, passiva);
    const descA = passiva ? (r ? sk.desc(r) : sk.desc(1)) : sk.desc(sk.val(Math.max(1, r)));
    const descP = r && r < rankMax(d, passiva) ? (passiva ? sk.desc(r + 1) : sk.desc(sk.val(r + 1))) : null;
    return `<div class="hab ${bloq ? 'bloq' : ''}"><div class="hi">${sk.icone}</div><div class="hc">
      <div class="hn">${sk.nome}<small>${passiva ? 'Passiva' : (i === 0 ? 'Tecla 1 ou botão direito' : 'Tecla ' + (i + 1)) + (sk.ult ? ' · SUPREMA' : '')} ${bloq ? '· libera no nível ' + req : ''}</small></div>
      <div class="hd">${descA}</div>${descP ? `<div class="hd2">Próximo nível: ${descP}</div>` : ''}
      ${!passiva ? `<div class="txt2">Mana ${custoMana(sk, d.nivel)} · Recarga ${sk.cd(Math.max(1, r)).toFixed(1)}s</div>` : ''}
      <div class="pips-r">${Array.from({ length: rankMax(d, passiva) }, (_, k) => `<i class="${k < r ? 'on' : ''}${k >= 10 ? ' desp2' : k >= 5 ? ' desp' : ''}"></i>`).join('')}</div>
    </div><button class="btn btn-p btn-ouro" data-sk="${id}" data-pas="${passiva ? 1 : 0}" ${pode ? '' : 'disabled'}>${r ? 'Melhorar' : 'Aprender'}</button></div>`;
  };
  janela('Habilidades', `<div class="pontos">${d.pontosSkill ? `✦ ${d.pontosSkill} pontos de habilidade` : 'Sem pontos de habilidade — ganhe 1 a cada nível.'}</div>
  <p class="txt2" style="text-align:center;margin:-4px 0 10px">${d.nivel >= NIVEL_DESPERTAR2 ? '🌟 <b style="color:#ffd34a">Segundo Despertar ativo</b>: habilidades ativas até o nível 15 · passivas até 10.' : d.nivel >= NIVEL_DESPERTAR ? `✨ <b style="color:#c9a0ff">Despertar ativo</b>: tudo até o nível 10. No nível ${NIVEL_DESPERTAR2}, o Segundo Despertar libera as ativas até 15.` : `✨ No nível ${NIVEL_DESPERTAR} vem o <b style="color:#c9a0ff">Despertar</b>: habilidades e passivas passam a subir até o nível 10.`}</p>
    <div class="colunas"><div><div class="secao">Ativas</div>${cl.skills.map((id, i) => linha(id, i, false)).join('')}</div>
    <div><div class="secao">Passivas</div>${cl.passivas.map((id, i) => linha(id, i, true)).join('')}
    <div class="secao">Dicas</div><p class="txt2">A Esquiva (Espaço) deixa você invulnerável por um instante — use-a para atravessar as áreas vermelhas dos chefes. Habilidades com contorno azul na barra estão sem mana.</p></div></div>`);
  document.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => {
    const id = b.dataset.sk, pas = b.dataset.pas === '1';
    if (d.pontosSkill <= 0) return; d.pontosSkill--;
    if (pas) d.passivas[id]++; else d.skills[id]++;
    recalc(p); SFX.tocar('nivel'); redesenharJanela(); montarHUD();
  });
};

JANELAS.jornada = () => {
  const d = G.p.d, m = missaoAtual();
  let h = '<div class="colunas"><div><div class="secao">Missão principal</div>';
  if (m) {
    h += `<div class="missao-box"><h4>${U.esc(m.nome)}</h4><div>${U.esc(m.desc)}</div>`;
    if (m.obj.tipo === 'matar') h += `<div class="progresso"><div style="width:${d.missao.prog / m.obj.qtd * 100}%"></div></div><div class="txt2">${d.missao.prog}/${m.obj.qtd}</div>`;
    const r = m.rec; h += `<div class="txt2" style="margin-top:6px">Recompensa: ${[r.xp && U.fmt(r.xp) + ' XP', r.ouro && U.fmt(r.ouro) + ' ouro', r.item && 'item ' + RARIDADES[r.item.rar].nome, r.pocoes && r.pocoes + ' poções'].filter(Boolean).join(' · ')}</div></div>`;
  } else h += `<div class="missao-box"><h4>Campanha concluída!</h4><div>Você derrotou o Serafim. O Modo Pesadelo aguarda no Portal.</div></div>`;
  h += `<div class="txt2">Missões concluídas: ${Math.min(d.missao.idx, MISSOES.length)}/${MISSOES.length}</div>`;
  h += '<div class="secao">Contratos (Vargo, o Caçador)</div>';
  if (!d.recompensas.length) h += '<p class="txt2">Nenhum ativo. Fale com Vargo em Lúmen.</p>';
  for (const r of d.recompensas) h += `<div class="missao-box"><div>${U.esc(r.txt)}</div><div class="progresso"><div style="width:${Math.min(1, r.prog / r.qtd) * 100}%"></div></div><div class="txt2">${Math.min(r.prog, r.qtd)}/${r.qtd} · 🪙 ${U.fmt(r.rec.ouro)} · ${U.fmt(r.rec.xp)} XP · 💠 ${r.rec.frag}</div></div>`;
  h += '</div><div><div class="secao">Regiões</div>';
  for (const z of ZONAS) {
    const ok = d.zonas[z.id], ch = z.chefe && d.chefes[z.chefe];
    h += `<div class="zona-card ${ok ? '' : 'bloq'}" style="border-left-color:${z.cor}"><div class="zn"><b>${ok ? '' : '🔒 '}${z.nome}</b><small>${z.segura ? 'Zona segura' : 'Níveis ' + z.nivel[0] + '–' + z.nivel[1]} · ${z.desc}</small>${z.chefe ? `<small>${ch ? '✅ ' : '💀 '}${CHEFES[z.chefe].nome}${ch ? ' (derrotado ' + ch + 'x)' : ''}</small>` : ''}</div></div>`;
  }
  h += '</div></div>';
  janela('Jornada', h);
};

JANELAS.mapa = () => {
  janela('Mapa — ' + G.zona.def.nome, `<canvas id="mapa-g" class="mapa-grande"></canvas><p class="txt2" style="text-align:center">Branco: você · Roxo: portais · Amarelo: personagens · 💀: arena do chefe</p>`, 760);
  const z = G.zona, cv = $('mapa-g'); cv.width = z.w * 3; cv.height = z.h * 3; cv.style.width = Math.min(700, z.w * 8) + 'px';
  const c = cv.getContext('2d'); c.drawImage(z.mmVisivel, 0, 0);
  for (const pt of z.portais) { c.fillStyle = '#c080ff'; c.beginPath(); c.arc(pt.x / TILE * 3, pt.y / TILE * 3, 4, 0, 6.28); c.fill(); }
  for (const n of z.npcs) { c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(n.x / TILE * 3, n.y / TILE * 3, 3, 0, 6.28); c.fill(); }
  if (z.arena) { c.font = '14px serif'; c.textAlign = 'center'; c.fillText('💀', z.arena.x / TILE * 3, z.arena.y / TILE * 3 + 5); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(G.p.x / TILE * 3, G.p.y / TILE * 3, 4, 0, 6.28); c.fill();
};

JANELAS.menu = () => {
  janela('Menu', `<div class="colunas"><div>
    <div class="linha-botoes" style="flex-direction:column;align-items:stretch">
      <button class="btn" id="m-cont">▶ Continuar</button>
      <button class="btn" id="m-salvar">💾 Salvar agora</button>
      <button class="btn" id="m-op">⚙️ Opções</button>
      <button class="btn" id="m-tour">📖 Rever tutorial</button>
      <button class="btn btn-perigo" id="m-sair">🚪 Salvar e sair para o título</button>
    </div>
  </div><div><div class="secao">Controles</div><div class="teclas">
    <kbd>W A S D</kbd><span>Mover</span><kbd>Mouse esq.</kbd><span>Ataque básico (segure)</span>
    <kbd>Mouse dir. / 1</kbd><span>Habilidade 1</span><kbd>2 · 3 · 4</kbd><span>Habilidades 2 a 4</span>
    <kbd>Espaço</kbd><span>Esquiva (invulnerável)</span><kbd>Q / F</kbd><span>Poção de vida / mana</span>
    <kbd>E</kbd><span>Interagir (NPCs, portais, forja)</span><kbd>H</kbd><span>Voltar para a cidade de Lúmen (fique parado 2,5s)</span><kbd>T</kbd><span>Ataque automático (desligado → ataque → ataque + habilidades)</span><kbd>R</kbd><span>Aurora Desperta</span><kbd>I · C · K · J · M</kbd><span>Inventário · Personagem · Habilidades · Jornada · Mapa</span>
    <kbd>Esc</kbd><span>Fechar janela / menu</span>
  </div></div></div>`);
  $('m-cont').onclick = fecharJanela; $('m-salvar').onclick = () => salvar(false); $('m-op').onclick = () => abrirJanela('opcoes'); $('m-tour').onclick = () => { fecharJanela(); setTimeout(() => iniciarTour(null), 150); };
  $('m-sair').onclick = async () => { await salvar(true); sairParaTitulo(); };
};
JANELAS.opcoes = () => {
  janela('Opções', htmlOpcoes(), 560); ligarOpcoes();
};
function htmlOpcoes() {
  const o = G.opcoes;
  return `${SFX.faixa ? `<div class="dica-cri">♪ Tocando agora: <b>${SFX.faixa.nome}</b></div>` : ''}<div class="opcao-linha"><span>Volume dos efeitos</span><input type="range" id="op-sfx" min="0" max="1" step="0.05" value="${o.sfx}"></div>
  <div class="opcao-linha"><span>Volume da música</span><input type="range" id="op-mus" min="0" max="1" step="0.05" value="${o.mus}"></div>
  <div class="opcao-linha"><span>Números de dano</span><input type="checkbox" id="op-num" ${o.numeros ? 'checked' : ''}></div>
  <div class="opcao-linha"><span>Tremor de tela</span><input type="checkbox" id="op-shake" ${o.shake ? 'checked' : ''}></div>
  <div class="opcao-linha"><span>Qualidade gráfica</span><select id="op-qual">${[['auto', 'Automática (recomendado)'], ['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa (PC fraco)']].map(([v, n]) => `<option value="${v}" ${o.qualidade === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="opcao-linha"><span>Automático: alcance de visão (caça)</span><select id="op-araio">${[[0, 'Curto'], [1, 'Médio (recomendado)'], [2, 'Longo']].map(([v, n]) => `<option value="${v}" ${(o.autoRaio != null ? o.autoRaio : 1) === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="opcao-linha"><span>Zoom da câmera</span><input type="range" id="op-zoom" min="0.7" max="1.4" step="0.05" value="${o.zoom}"></div>
  ${htmlCursores()}`;
}
function ligarOpcoes() {
  const o = G.opcoes, sv = () => { try { localStorage.setItem('sd_opcoes', JSON.stringify(o)); } catch (e) { } };
  $('op-sfx').oninput = e => { o.sfx = +e.target.value; SFX.setVol(o.sfx, o.mus); sv(); };
  $('op-mus').oninput = e => { o.mus = +e.target.value; SFX.setVol(o.sfx, o.mus); sv(); };
  $('op-num').onchange = e => { o.numeros = e.target.checked; sv(); };
  $('op-shake').onchange = e => { o.shake = e.target.checked; sv(); };
  $('op-zoom').oninput = e => { o.zoom = +e.target.value; redimensionar(); sv(); };
  $('op-qual').onchange = e => { o.qualidade = e.target.value; G.qualT = 0; sv(); };
  $('op-araio').onchange = e => { o.autoRaio = +e.target.value; sv(); };
  document.querySelectorAll('[data-cursor]').forEach(b => b.onclick = () => { o.cursor = b.dataset.cursor; aplicarCursor(); sv(); SFX.tocar('clique'); redesenharJanela(); });
}

function htmlCursores() {
  const at = G.opcoes.cursor || 'padrao';
  return `<div class="opcao-linha"><span>Cursor do mouse</span><div class="cursores">${Object.entries(CURSORES).map(([id, c]) => `<button class="cursor-op ${at === id ? 'sel' : ''}" data-cursor="${id}" title="${c.nome}" style="cursor:${cssCursor(id).replace(/"/g, "'")}">${c.svg ? `<img src="data:image/svg+xml,${encodeURIComponent(c.svg)}">` : '<span>✛</span>'}<small>${c.nome}</small></button>`).join('')}</div></div>`;
}

/* ---------- Perfil e títulos ---------- */
let _titulos = null;
function TITULOS_MAP() { if (!_titulos) { _titulos = {}; for (const t of listaTitulos()) _titulos[t.id] = t; } return _titulos; }
function verificarTitulos() {
  const d = G.p && G.p.d; if (!d) return;
  d.titulos = d.titulos || [];
  for (const it of [...Object.values(d.equip), ...d.inv]) if (it && it.ref > (d.refMax || 0)) d.refMax = it.ref;
  const novos = Object.values(TITULOS_MAP()).filter(t => !d.titulos.includes(t.id) && t.ok(d));
  if (!novos.length) return;
  const primeiraVez = !d.titulosIni; d.titulosIni = true;
  for (const t of novos) d.titulos.push(t.id);
  if (primeiraVez) return; // ao carregar um save antigo, libera sem anunciar
  const t = novos[novos.length - 1];
  notificar('🏅 Novo título desbloqueado!', `"${t.nome}" — ${t.req}. Clique no seu retrato para equipar.`, 'nivel'); SFX.tocar('lendario');
}
const CORES_MOLDURA = ['#e3bd62', '#cfd6e0', '#5aaaff', '#b46bff', '#ff4a6a', '#5fd35f', '#ffc23c', '#7ff0ff'];
JANELAS.perfil = (cat) => {
  const p = G.p, d = p.d, cl = CLASSES[d.classe]; verificarTitulos();
  cat = cat || G.perfilCat || 'Todos'; G.perfilCat = cat;
  const T = Object.values(TITULOS_MAP()), tem = id => (d.titulos || []).includes(id);
  const atual = d.titulo && TITULOS_MAP()[d.titulo];
  const ganhos = T.filter(t => tem(t.id)).length;
  const hrs = Math.floor((d.tempoJogo || 0) / 3600), min = Math.floor((d.tempoJogo || 0) / 60) % 60;
  const zonas = Object.keys(d.zonas || {}).filter(k => d.zonas[k] && k !== 'vila').length;
  const chefes = Object.keys(d.chefes || {}).length;
  const arma = d.equip.arma;
  const est = [['⏱️ Tempo de jogo', `${hrs}h ${min}min`], ['⚔️ Abates', U.fmt(d.abates || 0)], ['💀 Mortes', U.fmt(d.mortes || 0)], ['👑 Chefes de mapa', chefes], ['🗺️ Regiões liberadas', `${zonas}/${ZONAS.filter(z => !z.segura).length}`], ['🗼 Recorde na Torre', `Andar ${d.torre.max || 0}`], ['💎 Maior refino', `+${d.refMax || 0}`], ['🪙 Ouro', U.fmt(d.ouro)], ['🏅 Títulos', `${ganhos}/${T.length}`]];
  const cats = ['Todos', 'Nível', 'Mapa', 'Masmorra', 'Passe', 'Conquistas'];
  const lista = T.filter(t => cat === 'Todos' || t.cat === cat);
  janela('Perfil', `<div class="perfil">
    <div class="pf-esq">
      <div class="pf-emblema" style="border-color:${d.molduraCor || '#e3bd62'};box-shadow:0 0 24px ${d.molduraCor || '#e3bd62'}55" id="pf-emb" title="Trocar ícone">${avatarHTML(d)}<b>${d.nivel}</b></div>
      <button class="btn btn-ouro pf-trocar" id="pf-trocar">🖼️ Trocar ícone <small>${listaAvatares().filter(a => a.ok(d)).length}/${listaAvatares().length}</small></button>
      <div class="pf-nome">${U.esc(d.nome)}</div>
      <div class="pf-titulo" style="color:${atual ? atual.cor : 'var(--texto2)'}">${atual ? '« ' + U.esc(atual.nome) + ' »' : 'Sem título'}</div>
      <div class="pf-classe">${cl.nome[d.gen]} · Nível ${d.nivel}${arma ? ` · ${U.esc(nomeItem(arma))}` : ''}</div>
      <label class="pf-label">Lema</label>
      <input id="pf-lema" class="pf-input" maxlength="60" placeholder="Escreva uma frase para o seu perfil…" value="${U.esc(d.lema || '')}">
      <label class="pf-label">Cor da moldura</label>
      <div class="pf-cores">${CORES_MOLDURA.concat(d.moldurasExtra || []).map(c => `<button class="pf-cor ${(d.molduraCor || '#e3bd62') === c ? 'sel' : ''}" data-mcor="${c}" style="background:${c}"></button>`).join('')}</div>
      <div class="pf-est">${est.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    </div>
    <div class="pf-dir">
      <div class="secao">Títulos <small class="txt2">— conquistados por nível, mapas e masmorra</small></div>
      <div class="pf-abas">${cats.map(c => `<button class="btn ${c === cat ? 'btn-ouro' : 'btn-p'}" data-pcat="${c}">${c}</button>`).join('')}<button class="btn btn-p" data-titulo="">Remover título</button></div>
      <div class="pf-titulos">${lista.map(t => { const ok = tem(t.id); return `<div class="pf-t ${ok ? '' : 'bloq'} ${d.titulo === t.id ? 'sel' : ''}" ${ok ? `data-titulo="${t.id}"` : ''}><b style="color:${ok ? t.cor : ''}">${ok ? '🏅' : '🔒'} ${U.esc(t.nome)}</b><small>${t.cat} · ${t.req}</small>${d.titulo === t.id ? '<i>EQUIPADO</i>' : ''}</div>`; }).join('')}</div>
    </div></div>`, 980);
  document.querySelectorAll('[data-pcat]').forEach(b => b.onclick = () => { SFX.tocar('clique'); JANELAS.perfil(b.dataset.pcat); });
  document.querySelectorAll('[data-titulo]').forEach(b => b.onclick = () => { d.titulo = b.dataset.titulo || null; SFX.tocar('item'); salvar(true); JANELAS.perfil(cat); });
  document.querySelectorAll('[data-mcor]').forEach(b => b.onclick = () => { d.molduraCor = b.dataset.mcor; $('hud-icone').style.borderColor = d.molduraCor; SFX.tocar('clique'); JANELAS.perfil(cat); });
  $('pf-trocar').onclick = $('pf-emb').onclick = () => { SFX.tocar('clique'); G.janela = 'avatares'; JANELAS.avatares(); };
  $('pf-lema').onchange = e => { d.lema = e.target.value.slice(0, 60); salvar(true); };
};

/* ---------- NPCs ---------- */
JANELAS.elora = () => {
  const p = G.p, d = p.d, m = missaoAtual();
  const fala = !m ? 'O sol voltou a brilhar por sua causa, Portador. Mas as sombras do eclipse ainda sussurram… e ficam mais fortes.'
    : m.obj.tipo === 'falar' && m.obj.alvo === 'elora' ? 'Você despertou, Portador. Sinto o fragmento de aurora no seu peito — ele escolheu você. O eclipse partiu o sol em seis pedaços, e seus Guardiões os escondem nas trevas. Primeiro, arme-se: Brunna, a ferreira, espera por você na forja a oeste.'
    : `Sua missão: <b>${U.esc(m.nome)}</b>. ${U.esc(m.desc)}`;
  const totalSk = Object.values(d.skills).reduce((a, b) => a + b, 0) + Object.values(d.passivas).reduce((a, b) => a + b, 0) - 1;
  const custoRes = Math.round(50 + d.nivel * 40);
  janela('Oráculo Seren', `<div class="dialogo">“${fala}”</div>
    <div class="linha-botoes" style="justify-content:flex-start">
      <button class="btn" id="e-curar">✨ Bênção (curar tudo)</button>
      <button class="btn" id="e-resk" ${totalSk > 0 ? '' : 'disabled'}>🔄 Redistribuir habilidades (🪙 ${U.fmt(custoRes)})</button>
      <button class="btn" id="e-resat">🔄 Redistribuir atributos (🪙 ${U.fmt(custoRes)})</button>
    </div>`, 640);
  $('e-curar').onclick = () => { p.hp = p.s.vidaMax; p.mana = p.s.manaMax; p.venenoP = null; SFX.tocar('pocao'); notificarCurto('Você foi abençoado(a)', '#ffe070'); };
  $('e-resk').onclick = () => {
    if (d.ouro < custoRes) return notificarCurto('Ouro insuficiente', '#ff8080');
    d.ouro -= custoRes; const cl = CLASSES[d.classe]; d.pontosSkill += totalSk;
    cl.skills.forEach(id => d.skills[id] = 0); cl.passivas.forEach(id => d.passivas[id] = 0); d.skills[cl.skills[0]] = 1;
    recalc(p); SFX.tocar('portal'); redesenharJanela(); montarHUD(); notificarCurto('Habilidades redistribuídas', '#ffe070');
  };
  $('e-resat').onclick = () => {
    if (d.ouro < custoRes) return notificarCurto('Ouro insuficiente', '#ff8080');
    d.ouro -= custoRes; const b = CLASSES[d.classe].base; let t = 0;
    for (const k in d.attrs) { t += d.attrs[k] - b[k]; d.attrs[k] = b[k]; }
    d.pontosAttr += t; recalc(p); SFX.tocar('portal'); redesenharJanela(); notificarCurto('Atributos redistribuídos — abra o Personagem (C)', '#ffe070');
  };
};

/* ===== Lyssandra — Trajes (aparência) grátis no BETA ===== */
const MINI_TRAJE = {};
function miniTraje(id) { // retrato pequeno do personagem vestindo o traje (gerado uma vez e guardado)
  const k = id + '|' + (G.p.d.gen) + (G.p.d.visual && G.p.d.visual.cabelo); if (MINI_TRAJE[k]) return MINI_TRAJE[k];
  const cv = document.createElement('canvas'); cv.width = 132; cv.height = 120; const c = cv.getContext('2d'), T = TRAJE(id);
  try { c.translate(62, 168); c.scale(2.4, 2.4); const q = G.qual; G.qual = 2;
    desenharContornado(c, 0, 0, 170, a => desenharRig(a, opcoesPersonagem(G.p.d, { ang: 0.4, t: 1, movendo: false, passo: 0, atk: 0, traje: id, arma: null })), { res: 2.4, corContorno: T.contorno, brilhoContorno: !!T.brilho }); G.qual = q; } catch (e) { }
  return (MINI_TRAJE[k] = cv.toDataURL());
}
JANELAS.costureira = (sel) => {
  const d = G.p.d; d.trajes = d.trajes || [];
  const atual = sel || G.trajeSel || d.traje || TRAJES[0].id; G.trajeSel = atual;
  const T = TRAJE(atual), tem = d.trajes.includes(T.id), vestindo = d.traje === T.id;
  let cards = '';
  for (const X of TRAJES) {
    const st = d.traje === X.id ? ['Vestindo', 'v'] : d.trajes.includes(X.id) ? ['Na coleção', ''] : X.passe ? [`🦅 Passe nv ${X.passe}`, 'pb'] : ['Grátis · Beta', 'n'];
    cards += `<button class="tj2-card${X.id === atual ? ' sel' : ''}" data-traje="${X.id}" style="--c1:${X.cor[0]};--c2:${X.cor[1]}">${X.passe ? '<i class="tj2-tag pb">PASSE</i>' : X.novo ? '<i class="tj2-tag">NOVO</i>' : ''}
      <img src="${miniTraje(X.id)}" alt=""><span><b>${X.nome}</b><em class="tj2-pill ${st[1]}">${st[0]}</em></span></button>`;
  }
  const faltam = TRAJES.filter(X => !X.passe && !d.trajes.includes(X.id)).length;
  janela('Lyssandra · Trajes Lendários', `<div class="tj2-quote">“Trajes lendários são <b>puramente cosméticos</b>. Eles alteram a aparência do seu personagem, trazendo um visual único e marcante, mas <b>não</b> modificam os atributos ou o poder do seu equipamento.”</div>
  <div class="tj2">
    <div class="tj2-vit" style="--c2:${T.cor[1]}"><div class="tj2-arco"></div><div class="tj2-ban">✦</div>
      <canvas id="traje-previa" width="480" height="400"></canvas>
      <h2>${T.nome}</h2><p>${T.desc}</p>
      <div class="tj2-ctl"><button id="tp-esq">⟲</button><button id="tp-anda">▶ Andar</button><button id="tp-dir">⟳</button></div>
    </div>
    <div>
      <div class="tj2-sec">COLEÇÃO · ${d.trajes.length}/${TRAJES.length}</div>
      <div class="tj2-grade">${cards}</div>
      <div class="tj2-bts">
        ${!tem && T.passe ? `<button class="bt2 ouro" id="tj-passe">🦅 Exclusivo do Passe · nível ${T.passe} (Premium)</button>` : !tem ? `<button class="bt2 ouro" id="tj-pegar">🎁 Pegar grátis</button>` : vestindo ? `<button class="bt2" disabled>✔ Vestindo</button>` : `<button class="bt2 ouro" id="tj-vestir">👗 Vestir</button>`}
        ${d.traje ? `<button class="bt2" id="tj-tirar">Tirar traje (mostrar meu equipamento)</button>` : ''}
        ${faltam ? `<button class="bt2" id="tj-todos">Pegar todos grátis (${faltam})</button>` : ''}
      </div>
      <p class="tj2-inf">ⓘ Só aparência: dano, vida e armadura não mudam. Troque quando quiser, aqui ou no Inventário.</p>
    </div>
  </div>`, 1240, 'ornada');
  const c = $('janela-corpo');
  c.querySelectorAll('[data-traje]').forEach(b => b.onclick = () => { SFX.tocar('clique'); JANELAS.costureira(b.dataset.traje); });
  const vestir = () => { d.traje = T.id; SFX.tocar('lendario'); notificar('Traje vestido!', T.nome, 'item'); recalc(G.p); JANELAS.costureira(T.id); };
  if ($('tj-pegar')) $('tj-pegar').onclick = () => { if (!d.trajes.includes(T.id)) d.trajes.push(T.id); vestir(); };
  if ($('tj-vestir')) $('tj-vestir').onclick = vestir;
  if ($('tj-passe')) $('tj-passe').onclick = () => abrirJanela('passe');
  if ($('tj-tirar')) $('tj-tirar').onclick = () => { d.traje = null; SFX.tocar('clique'); notificarCurto('Mostrando seu equipamento'); JANELAS.costureira(T.id); };
  if ($('tj-todos')) $('tj-todos').onclick = () => { for (const X of TRAJES) if (!X.passe && !d.trajes.includes(X.id)) d.trajes.push(X.id); SFX.tocar('missao'); notificar('Coleção completa!', `${TRAJES.filter(X => !X.passe).length} trajes lendários na sua coleção`, 'missao'); JANELAS.costureira(T.id); };
  const pv = G.trajePrev = G.trajePrev || { ang: 0.25, anda: false };
  $('tp-esq').onclick = () => pv.ang -= 0.6; $('tp-dir').onclick = () => pv.ang += 0.6;
  $('tp-anda').onclick = () => { pv.anda = !pv.anda; $('tp-anda').textContent = pv.anda ? '■ Parar' : '▶ Andar'; };
  $('tp-anda').textContent = pv.anda ? '■ Parar' : '▶ Andar';
  if (!G.trajeLoop) { G.trajeLoop = true; requestAnimationFrame(animarPreviaTraje); }
};
function animarPreviaTraje() {
  const cv = $('traje-previa');
  if (G.janela !== 'costureira' || !cv) { G.trajeLoop = false; return; }
  const c = cv.getContext('2d'), T = TRAJE(G.trajeSel), pv = G.trajePrev, t = performance.now() / 1000;
  c.clearRect(0, 0, cv.width, cv.height);
  const g = c.createRadialGradient(200, 330, 10, 200, 300, 230); g.addColorStop(0, U.rgba(T.cor[1], 0.28)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(200, 360, 70, 16, 0, 0, 6.283); c.fill();
  c.strokeStyle = U.rgba(T.cor[1], 0.6); c.lineWidth = 2; c.beginPath(); c.ellipse(200, 360, 82, 19, 0, 0, 6.283); c.stroke();
  c.save(); c.translate(200, 360); c.scale(2.7, 2.7);
  desenharAuraTraje(c, 0, 0, T.aura, t);
  const o = opcoesPersonagem(G.p.d, { traje: T.id, ang: pv.ang, t, movendo: pv.anda, passo: t * 9, atk: 0 });
  const q = G.qual; G.qual = Math.max(1, q); desenharContornado(c, 0, 0, 170, a => desenharRig(a, o), { res: 2.7, corContorno: T.contorno, brilhoContorno: !!T.brilho }); G.qual = q;
  c.restore();
  requestAnimationFrame(animarPreviaTraje);
}
JANELAS.bram = () => {
  const d = G.p.d;
  if (!d.loja || d.loja.nivel !== d.nivel) gerarLoja(d);
  const pv = precoPocao('vida', d.nivel), pm = precoPocao('mana', d.nivel);
  let h = `<div class="dialogo">“Poções frescas, lâminas afiadas e nenhuma pergunta. O que vai ser?”</div><div class="colunas"><div><div class="secao">À venda</div>`;
  h += `<div class="linha-loja"><span class="ll-i">🧪</span><span class="ll-n">Poção de Vida<small>Restaura 40% da vida</small></span><span class="preco">🪙 ${pv}</span><button class="btn btn-p" data-pot="vida" data-q="1">+1</button><button class="btn btn-p" data-pot="vida" data-q="5">+5</button></div>`;
  h += `<div class="linha-loja"><span class="ll-i">🔷</span><span class="ll-n">Poção de Mana<small>Restaura 50% da mana</small></span><span class="preco">🪙 ${pm}</span><button class="btn btn-p" data-pot="mana" data-q="1">+1</button><button class="btn btn-p" data-pot="mana" data-q="5">+5</button></div>`;
  d.loja.itens.forEach((it, i) => { h += `<div class="linha-loja" data-loja="${i}"><span class="ll-i">${iconeHTML(it)}</span><span class="ll-n" style="color:${RARIDADES[it.rar].cor}">${U.esc(it.nome)}<small>${RARIDADES[it.rar].nome} · ${it.slot === 'arma' ? ARMAS[it.tipo].nome : SLOT_NOMES[it.slot]} · nv ${it.ilvl}${melhorQueAtual(it) > 0 ? ' · <span class="mais">▲ melhor</span>' : ''}</small></span><span class="preco">🪙 ${U.fmt(precoCompra(it))}</span><button class="btn btn-p" data-comprar="${i}">Comprar</button></div>`; });
  h += `<p class="txt2">O estoque muda quando você sobe de nível.</p></div><div><div class="secao">Sua mochila — clique para vender</div>${htmlGrade('loja')}${recursosHTML()}
    <div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-p" id="b-vc">Vender Comuns/Incomuns</button><button class="btn btn-p" id="b-vr">Vender até Raros</button></div></div></div>`;
  janela('Tilde, a Mercadora', h);
  const c = $('janela-corpo'); ligarItens(c, 'loja');
  c.querySelectorAll('[data-pot]').forEach(b => b.onclick = () => { const t = b.dataset.pot, q = +b.dataset.q, preco = precoPocao(t, d.nivel) * q; if (d.ouro < preco) return notificarCurto('Ouro insuficiente', '#ff8080'); d.ouro -= preco; d.pocoes[t] += q; SFX.tocar('moeda'); redesenharJanela(); });
  c.querySelectorAll('[data-comprar]').forEach(b => b.onclick = () => { const i = +b.dataset.comprar, it = d.loja.itens[i], preco = precoCompra(it); if (d.ouro < preco) return notificarCurto('Ouro insuficiente', '#ff8080'); if (!darItem(d, it)) return notificarCurto('Inventário cheio', '#ff8080'); d.ouro -= preco; d.loja.itens.splice(i, 1); SFX.tocar('moeda'); redesenharJanela(); });
  c.querySelectorAll('[data-loja]').forEach(el => { const it = d.loja.itens[+el.dataset.loja]; el.addEventListener('mouseenter', ev => mostrarTooltip(ev, htmlItem(it, { preco: precoCompra(it) }))); el.addEventListener('mouseleave', esconderTooltip); });
  $('b-vc').onclick = () => emMassa('vender', 1); $('b-vr').onclick = () => { if (confirm('Vender todos os itens até Raro (exceto travados)?')) emMassa('vender', 2); };
};

/* ---------- Estábulo de Lúmen: skins de montaria ---------- */
function estadoSkin(d, id) {
  const m = MONTARIAS[id];
  if ((d.montarias || []).includes(id)) return { tem: true, txt: d.montaria === id ? 'EM USO' : 'Sua' };
  if (m.modo === 'prova') return { txt: d.nivel >= NIVEL_PROVA ? 'Prova do Herói (Vargo)' : `Prova do Herói · nível ${NIVEL_PROVA}` };
  if (m.modo === 'conquista') { const [a, b] = m.prog(d); return { pronta: a >= b, a: Math.min(a, b), b, txt: a >= b ? 'Pronta para resgatar!' : m.req }; }
  if (m.modo === 'passe') return { txt: 'Passe de Batalha · nível 50' };
  return { preco: m.preco, txt: `✦ ${U.fmt(m.preco)} Craw` };
}
JANELAS.estabulo = (sel) => {
  const d = G.p.d; sel = sel || G.estSel || d.montaria || 'alce'; if (!MONTARIAS[sel]) sel = 'alce'; G.estSel = sel;
  const ids = Object.keys(MONTARIAS), m = MONTARIAS[sel], st = estadoSkin(d, sel), temBase = (d.montarias || []).length > 0;
  const nTem = ids.filter(i => (d.montarias || []).includes(i)).length;
  let acao = '';
  if (st.tem) acao = d.montaria === sel ? `<button class="btn" disabled>✔ Em uso</button>` : `<button class="btn btn-ouro" id="est-usar">Usar esta skin</button>`;
  else if (m.modo === 'prova') acao = `<button class="btn btn-ouro" id="est-prova">Ir falar com Vargo</button>`;
  else if (m.modo === 'passe') acao = `<button class="btn btn-ouro" id="est-passe">🦅 Ver o Passe de Batalha</button><small class="txt2">Exclusiva da trilha Premium · nível 50 da temporada ${PASSE.temporada}.</small>`;
  else if (m.modo === 'conquista') acao = `<div class="est-prog"><div style="width:${st.a / st.b * 100}%"></div><span>${m.un === 'min' ? `${Math.floor(st.a / 60)}h${String(st.a % 60).padStart(2, '0')} / ${st.b / 60}h` : `${U.fmt(st.a)} / ${U.fmt(st.b)}`}</span></div><button class="btn ${st.pronta ? 'btn-ouro' : ''}" id="est-resg" ${st.pronta ? '' : 'disabled'}>${st.pronta ? '🏅 Resgatar' : '🔒 Conquista em andamento'}</button>`;
  else acao = `<button class="btn ${d.craw >= m.preco ? 'btn-ouro' : ''}" id="est-comp" ${d.craw >= m.preco ? '' : 'disabled'}>✦ Comprar por ${U.fmt(m.preco)}</button><small class="txt2">Você tem ✦ ${U.fmt(d.craw || 0)} Craw. <button class="btn-link" id="est-loja">Comprar Craw</button></small>`;
  const como = m.modo === 'prova' ? 'Obtida na Prova do Herói (nível 50)' : m.modo === 'conquista' ? `Conquista: ${m.req}` : m.modo === 'passe' ? m.req : `Loja: ✦ ${U.fmt(m.preco)} Craw`;
  janela('Estábulo de Lúmen', `<div class="dialogo">“Toda montaria merece um bom arreio. Escolha a sua, Portador${d.gen === 'f' ? 'a' : ''}: as skins mudam só o visual, a velocidade é sempre +70%.”</div>
    ${temBase ? '' : `<div class="torre-aviso">🔒 Você ainda não tem montaria. Complete a <b>Prova do Herói</b> (nível ${NIVEL_PROVA}, fale com Vargo) para poder usar as skins. As conquistas e compras já ficam guardadas.</div>`}
    <div class="est">
      <div class="est-vit"><canvas id="est-cv" width="560" height="380"></canvas>
        <div class="est-info"><b style="color:${m.cor}">${U.esc(m.nome)}</b><span class="est-rar" style="border-color:${m.cor};color:${m.cor}">${m.raridade}</span><small>${como}</small>${m.desc ? `<small>${m.desc}</small>` : ''}<div class="est-acao">${acao}</div></div></div>
      <div class="est-lista"><div class="secao" style="margin-top:0">Skins de montaria <small class="txt2">${nTem}/${ids.length}</small></div><div class="est-grade">${ids.map(id => { const x = MONTARIAS[id], e = estadoSkin(d, id);
        return `<div class="est-card ${id === sel ? 'sel' : ''} ${e.tem ? 'tem' : ''}" data-skin="${id}" style="--c:${x.cor}"><img src="img/montarias/${id}_mini.png" alt=""><b>${x.nome}</b><small>${e.tem ? (d.montaria === id ? '✔ EM USO' : '✔ Sua') : e.pronta ? '🏅 Resgatar!' : x.modo === 'craw' ? `✦ ${U.fmt(x.preco)}` : x.modo === 'passe' ? '🦅 Passe' : x.modo === 'conquista' ? `🏅 ${Math.floor(e.a / e.b * 100)}%` : '⚔️ Prova'}</small></div>`; }).join('')}</div>
        <div class="est-moeda">✦ Craw: <b>${U.fmt(d.craw || 0)}</b> <button class="btn-link" id="est-loja2">comprar</button></div></div>
    </div>`, 1100);
  if ($('est-loja2')) $('est-loja2').onclick = () => abrirJanela('lojaCraw');
  const gr = document.querySelector('.est-grade'); if (gr) { gr.scrollTop = G.estScroll || 0; gr.onscroll = () => { G.estScroll = gr.scrollTop; }; }
  document.querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { SFX.tocar('clique'); JANELAS.estabulo(b.dataset.skin); });
  const ganhar = () => { if (!d.montarias.includes(sel)) d.montarias.push(sel); if (temBase || sel === 'alce') d.montaria = sel; SFX.tocar('lendario'); G.flashBranco = 0.25;
    notificar('Nova skin de montaria!', `${m.nome} agora é sua.`, 'item'); salvar(true); atualizarHUD(true); JANELAS.estabulo(sel); };
  if ($('est-usar')) $('est-usar').onclick = () => { d.montaria = sel; SFX.tocar('equipar'); salvar(true); JANELAS.estabulo(sel); };
  if ($('est-resg')) $('est-resg').onclick = ganhar;
  if ($('est-comp')) $('est-comp').onclick = () => { if (d.craw < m.preco) return; if (!confirm(`Comprar ${m.nome} por ${U.fmt(m.preco)} Craw?`)) return; d.craw -= m.preco; ganhar(); };
  if ($('est-passe')) $('est-passe').onclick = () => abrirJanela('passe');
  if ($('est-loja')) $('est-loja').onclick = () => abrirJanela('lojaCraw');
  if ($('est-prova')) $('est-prova').onclick = () => { fecharJanela(); notificarCurto('Vargo, o Caçador, fica no quadro de recompensas da praça', '#c9a05a'); };
  if (!G.estLoop) { G.estLoop = true; requestAnimationFrame(animarEstabulo); }
};
function animarEstabulo() {
  const cv = $('est-cv'); if (G.janela !== 'estabulo' || !cv) { G.estLoop = false; return; }
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, t = performance.now() / 1000, id = G.estSel || 'alce';
  c.clearRect(0, 0, W, H);
  const cor = MONTARIAS[id].cor, g = c.createRadialGradient(W / 2, H - 70, 10, W / 2, H - 110, 260); g.addColorStop(0, U.rgba(cor, 0.35)); g.addColorStop(1, U.rgba(cor, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(W / 2, H - 52, 170, 30, 0, 0, 6.283); c.fill();
  c.strokeStyle = 'rgba(232,184,78,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(W / 2, H - 52, 185, 34, 0, 0, 6.283); c.stroke();
  c.save(); c.translate(W / 2, H - 52); c.scale(1.85, 1.85);
  const ang = Math.sin(t * 0.35) > 0 ? 0 : Math.PI;
  const sela = desenharMontaria(c, id, { ang, movendo: true, passo: t * 9, t });
  c.translate(sela.x, sela.y + 24); try { desenharRig(c, opcoesPersonagem(G.p.d, { ang, t, movendo: false, passo: 0, atk: 0 })); } catch (e) { }
  c.restore();
  requestAnimationFrame(animarEstabulo);
}

JANELAS.intendente = () => {
  const d = G.p.d; renovarEmporio(d);
  const agora = new Date(), meia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1), falta = meia - agora;
  const hh = Math.floor(falta / 3600000), mm = Math.floor(falta / 60000) % 60;
  let h = `<div class="dialogo">“Só vendo o que a Torre exige. Estoque limitado — volte amanhã se acabar.”</div>
    <div class="emp-topo"><span>🪙 <b>${U.fmt(d.ouro)}</b></span><span>🎟️ ${d.bilhetes || 0}</span><span>💎 ${U.fmt(d.pedras || 0)}</span><span class="txt2">⏳ Estoque renova em ${hh}h ${String(mm).padStart(2, '0')}min (meia-noite)</span></div><div class="emp-lista">`;
  for (const o of EMPORIO) {
    const ja = d.emporio.comprado[o.id] || 0, resta = o.limite - ja, pode = resta > 0 && d.ouro >= o.preco;
    h += `<div class="emp-item ${resta <= 0 ? 'esgotado' : ''}"><div class="emp-ic">${o.icone}</div>
      <div class="emp-n"><b>${o.nome}</b><small>${o.desc}</small><div class="emp-lim">${Array.from({ length: o.limite }, (_, k) => `<i class="${k < ja ? 'usado' : ''}"></i>`).join('')}<span>${resta > 0 ? `${resta}/${o.limite} hoje` : 'ESGOTADO hoje'}</span></div></div>
      <div class="emp-p">🪙 ${U.fmt(o.preco)}</div>
      <button class="btn ${pode ? 'btn-ouro' : ''}" data-emp="${o.id}" ${pode ? '' : 'disabled'}>${resta <= 0 ? 'Esgotado' : d.ouro < o.preco ? 'Sem ouro' : 'Comprar'}</button></div>`;
  }
  h += `</div><p class="txt2">Bilhetes também caem de chefes de mapa (25%) e de inimigos elite (1%) para quem é nível ${TORRE_NIVEL_MIN}+.</p>`;
  janela('Dorian — Empório do Desafio', h, 700);
  document.querySelectorAll('[data-emp]').forEach(b => b.onclick = () => comprarEmporio(b.dataset.emp));
};
function renovarEmporio(d) { const hj = hojeStr(); if (d.emporio.dia !== hj) d.emporio = { dia: hj, comprado: {} }; }
function comprarEmporio(id) {
  const d = G.p.d, o = EMPORIO.find(x => x.id === id); renovarEmporio(d);
  const ja = d.emporio.comprado[id] || 0;
  if (ja >= o.limite) return notificarCurto('Limite diário atingido', '#ff8080');
  if (d.ouro < o.preco) return notificarCurto('Ouro insuficiente', '#ff8080');
  if (id === 'bau') {
    let it = gerarItem({ ilvl: d.nivel, rar: 3, classe: d.classe });
    for (let k = 0; k < 20 && !armaDaClasse(it, d); k++) it = gerarItem({ ilvl: d.nivel, rar: 3, classe: d.classe });
    if (!darItem(d, it)) return notificarCurto('Mochila cheia — libere um espaço', '#ff8080');
    notificar('🎁 Baú aberto!', `Você recebeu: ${nomeItem(it)}`, 'item'); SFX.tocar('lendario');
  } else if (id === 'bilhete') { d.bilhetes = (d.bilhetes || 0) + 1; SFX.tocar('moeda'); }
  else if (id === 'pedra') { d.pedras = (d.pedras || 0) + 1; SFX.tocar('moeda'); }
  d.ouro -= o.preco; d.emporio.comprado[id] = ja + 1; salvar(true); redesenharJanela();
}

JANELAS.mira = () => {
  const p = G.p, d = p.d;
  // entregar concluídas
  const prontas = d.recompensas.filter(r => r.prog >= r.qtd);
  for (const r of prontas) { d.ouro += r.rec.ouro; d.frag += r.rec.frag; ganharXP(r.rec.xp); notificar('Recompensa recebida!', `+${U.fmt(r.rec.ouro)} ouro · +${U.fmt(r.rec.xp)} XP · +${r.rec.frag} fragmentos`, 'missao'); SFX.tocar('missao'); }
  d.recompensas = d.recompensas.filter(r => r.prog < r.qtd);
  if (!d.ofertas || !d.ofertas.length) d.ofertas = [gerarRecompensa(d), gerarRecompensa(d), gerarRecompensa(d)];
  let h = '';
  if (d.nivel >= NIVEL_PROVA) {
    const pv = d.prova || (d.prova = { etapa: 0 });
    if (pv.etapa >= 2) h += `<div class="prova-box ok"><img src="img/alce.png" alt=""><div><b>🦌 Prova do Herói — concluída</b><p>O Alce Ancestral é seu companheiro. Aperte <b>Z</b> (ou o botão 🦌) para montar fora de combate.</p></div></div>`;
    else h += `<div class="prova-box"><img src="img/alce.png" alt=""><div><b>🦌 A Prova do Herói</b>
      <p>“Você já é forte o bastante, Portador. Kargrim, o Domador Sombrio, acorrentou o <b>Alce Ancestral</b>, o guardião das nossas florestas, e cavalga nele pelo Vale. Derrote os caçadores dele, derrube Kargrim e acalme o alce. Se o alce aceitar você, ele será sua <b>primeira montaria</b>.”</p>
      <small>Recomendado: nível ${NIVEL_PROVA}+ · Instância individual · Chefe com 2 vidas: na 1ª ele luta montado (investidas!), na 2ª a pé.</small>
      <div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-ouro" id="prova-ir">${pv.etapa ? 'Entrar no Vale do Alce Ancestral' : 'Aceitar a Prova do Herói'}</button></div></div></div>`;
  }
  h += `<div class="dialogo">“Tem coisa demais lá fora querendo nos matar. Traga provas e eu pago bem.”</div><div class="secao">Contratos disponíveis (máx. 3 ativos)</div>`;
  d.ofertas.forEach((r, i) => h += `<div class="linha-loja"><span class="ll-i">${r.tipo === 'elite' ? '⭐' : '🎯'}</span><span class="ll-n">${U.esc(r.txt)}<small>🪙 ${U.fmt(r.rec.ouro)} · ${U.fmt(r.rec.xp)} XP · 💠 ${r.rec.frag}</small></span><button class="btn btn-p btn-ouro" data-aceitar="${i}" ${d.recompensas.length >= 3 ? 'disabled' : ''}>Aceitar</button></div>`);
  h += `<div class="secao">Ativos</div>` + (d.recompensas.length ? d.recompensas.map(r => `<div class="linha-loja"><span class="ll-i">📌</span><span class="ll-n">${U.esc(r.txt)}<small>${r.prog}/${r.qtd}</small></span><button class="btn btn-p" data-abandonar="${r.id}">Abandonar</button></div>`).join('') : '<p class="txt2">Nenhum contrato ativo.</p>');
  janela('Vargo, o Caçador', h, 700);
  document.querySelectorAll('[data-aceitar]').forEach(b => b.onclick = () => { const i = +b.dataset.aceitar; d.recompensas.push(d.ofertas[i]); d.ofertas.splice(i, 1); d.ofertas.push(gerarRecompensa(d)); SFX.tocar('clique'); atualizarRastreador(); redesenharJanela(); });
  document.querySelectorAll('[data-abandonar]').forEach(b => b.onclick = () => { d.recompensas = d.recompensas.filter(r => r.id !== b.dataset.abandonar); atualizarRastreador(); redesenharJanela(); });
  if ($('prova-ir')) $('prova-ir').onclick = () => { if (!d.prova.etapa) { d.prova.etapa = 1; SFX.tocar('missao'); notificar('Missão aceita: A Prova do Herói', 'Entre no Vale do Alce Ancestral e liberte o guardião.', 'missao'); }
    fecharJanela(); viajar('prova', true); };
  atualizarRastreador();
};
JANELAS.quadro = JANELAS.mira;

JANELAS.forja = (aba) => {
  const p = G.p, d = p.d; aba = aba || G.abaForja || 'refino'; G.abaForja = aba;
  if (G.forjaSel && !d.inv.includes(G.forjaSel) && !Object.values(d.equip).includes(G.forjaSel)) G.forjaSel = null;
  const it = G.forjaSel, fx = G.forjaFx || ''; G.forjaFx = '';
  const ABAS = [['refino', '💎', 'Refinar'], ['encantamentos', '✨', 'Encantar'], ['melhorar', '⚒️', 'Melhorar'], ['encantar', '🎲', 'Rerrolar'], ['arsenal', '🗡️', 'Arsenal'], ['transferir', '🔄', 'Transferir']];
  let esq = '';
  const slotItem = (x, extra = '') => x ? `<div class="f2-slot r${x.rar}">${iconeHTML(x)}${extra}</div>` : '<div class="f2-slot vazio">?</div>';
  if (aba === 'transferir') {
    const T = G.transf = G.transf || { o: null, d: null, ref: true, up: true, enc: true };
    const existe = x => x && (d.inv.includes(x) || Object.values(d.equip).includes(x));
    if (!existe(T.o)) T.o = null; if (!existe(T.d)) T.d = null;
    if (G.forjaSel) { const s = G.forjaSel; G.forjaSel = null;
      if (s.slot !== 'arma') notificarCurto('A transferência é só entre armas', '#ff8080');
      else if (!T.o) T.o = s; else if (s !== T.o) T.d = s; }
    const info = x => x ? `<div class="tf-info"><span>Refino <b>+${x.ref || 0}</b></span><span>Melhoria <b>+${x.up || 0}</b></span><span>${x.enc ? '✨ ' + descEncantamento(x.enc) : '<i>sem encantamento</i>'}</span></div>` : '';
    const lado = (x, rot) => `<div class="tf-lado"><small>${rot}</small>${x ? `<div class="f2-slot r${x.rar}">${iconeHTML(x)}${x.ref ? `<b class="f2-n">+${x.ref}</b>` : ''}</div><div class="tf-nome" style="color:${RARIDADES[x.rar].cor}">${U.esc(x.nome)}</div>${info(x)}` : '<div class="f2-slot vazio">?</div><div class="tf-nome txt2">clique numa arma</div>'}</div>`;
    esq = `<div class="f2-titulo">Transferência de Arma</div>
      <div class="tf-slots">${lado(T.o, 'ORIGEM')}<div class="tf-seta">⇄</div>${lado(T.d, 'DESTINO')}</div>`;
    if (!T.o || !T.d) esq += `<div class="f2-vazio" style="margin-top:8px">Clique numa <b>arma</b> à direita para a <b>origem</b> (a que tem o refino, a melhoria e o encantamento) e depois na arma de <b>destino</b> (a nova).<br><small>As duas armas trocam os valores escolhidos: nada é perdido.</small></div>`;
    else {
      const c = custoTransf(T.o, T);
      const ck = (k, n, v) => `<label class="f2-check"><input type="checkbox" data-tf="${k}" ${T[k] ? 'checked' : ''}> ${n} <small>${v}</small></label>`;
      esq += `<div class="tf-ops">${ck('ref', '💎 Refino', `+${T.o.ref || 0} ⇄ +${T.d.ref || 0}`)}${ck('up', '⚒️ Melhoria', `+${T.o.up || 0} ⇄ +${T.d.up || 0}`)}${ck('enc', '✨ Encantamento', T.o.enc || T.d.enc ? 'troca os encantamentos' : 'nenhum')}</div>
        <div class="f2-quadros"><div><small>Custo em ouro</small><b class="${d.ouro >= c.ouro ? '' : 'menos'}">🪙 ${U.fmt(c.ouro)}</b><small>você tem ${U.fmt(d.ouro)}</small></div><div><small>Fragmentos</small><b class="${d.frag >= c.frag ? '' : 'menos'}">💠 ${U.fmt(c.frag)}</b><small>você tem ${U.fmt(d.frag)}</small></div><div><small>Chance</small><b class="mais">100%</b><small>nunca falha</small></div></div>
        <div class="f2-risco ok">✔ A arma de <b>destino</b> recebe os valores da origem e a <b>origem</b> fica com os valores antigos do destino (troca). O visual do refino passa junto.</div>
        <div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-p" id="tf-inv">⇄ Inverter</button><button class="btn btn-p" id="tf-lim">Limpar</button></div>
        <button class="btn btn-ouro f2-botao" id="tf-ok" ${c.ouro && d.ouro >= c.ouro && d.frag >= c.frag ? '' : 'disabled'}>🔄 Transferir</button>`;
    }
    if (T.o && !T.d) esq += `<div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-p" id="tf-lim">Limpar</button></div>`;
  } else if (aba === 'arsenal') {
    if (!d.arsenal || d.arsenal.nivel !== d.nivel) gerarArsenal(d);
    esq = `<div class="f2-titulo">Arsenal da Brunna</div><div class="dialogo">“Aço temperado na luz do farol. Escolha com cuidado, Portador.”</div>`;
    d.arsenal.itens.forEach((a, i) => esq += `<div class="linha-loja" data-ars="${i}"><span class="ll-i">${iconeHTML(a)}</span><span class="ll-n" style="color:${RARIDADES[a.rar].cor}">${U.esc(a.nome)}<small>${RARIDADES[a.rar].nome} · ${ARMAS[a.tipo].nome} · nv ${a.ilvl}${melhorQueAtual(a) > 0 ? ' · <span class="mais">▲ melhor</span>' : ''}</small></span><span class="preco">🪙 ${U.fmt(precoCompra(a))}</span><button class="btn btn-p" data-comprar-ars="${i}">Comprar</button></div>`);
    esq += '<p class="txt2">O arsenal se renova a cada nível.</p>';
  } else if (aba === 'refino') {
    const M = matRef(it); esq = `<div class="f2-titulo">Refino ${it && it.slot !== 'arma' ? 'de Armadura' : 'de Arma e Armadura'}</div>`;
    if (!it) esq += `<div class="f2-vazio">Clique numa <b>arma</b> ou <b>armadura</b> à direita (equipada ou na mochila) para refinar.<br><small>💎 Armas usam <b>Pedras de Refino</b> (Torre e Empório). 🔮 Armaduras, elmos, luvas, botas e joias usam <b>Cristais Roxos</b> (Mina de Cristal, a oeste da vila). Mesmas chances e limite +12.</small></div>`;
    else if ((it.ref || 0) >= REF_MAX) esq += `<div class="f2-slots">${slotItem(it, `<b class="f2-n">+${REF_MAX}</b>`)}</div><p class="chance mais" style="text-align:center">Refino máximo (+${REF_MAX})! 👑</p>`;
    else {
      const r = it.ref || 0, alvo = r + 1, custo = REF_CUSTO[r], ch = REF_CHANCE[r], quebra = refQuebra(alvo);
      esq += `<div class="f2-slots">${slotItem(it, `<b class="f2-n">+${r}</b>`)}<span class="f2-mais">+</span><div class="f2-slot pedra">${M.ic}<b class="f2-n">${custo}</b></div><span class="f2-seta">➜</span>${slotItem(it, `<b class="f2-n mais">+${alvo}</b>`)}</div>
      <div class="f2-nome" style="color:${RARIDADES[it.rar].cor}">${U.esc(nomeItem(it))}</div>
      <div class="f2-barra ${ch < 1 ? (quebra ? 'perigo' : 'risco') : ''}"><i style="width:${ch * 100}%"></i><span>Chance de sucesso: ${Math.round(ch * 100)}%</span></div>
      <div class="f2-quadros"><div><small>Nível atual</small><b>+${r}</b></div><div><small>Próximo</small><b class="mais">+${alvo}</b></div><div><small>${M.curto}</small><b class="${(d[M.k] || 0) >= custo ? '' : 'menos'}">${custo}</b><small>você tem ${U.fmt(d[M.k] || 0)}</small></div><div><small>Atributos base</small><b>+${Math.round(REF_BONUS[r] * 100)}% → <span class="mais">+${Math.round(REF_BONUS[alvo] * 100)}%</span></b></div></div>
      <div class="f2-risco ${quebra ? 'perigo' : ch < 1 ? 'risco' : 'ok'}">${quebra ? '☠️ Se falhar, você perde os materiais <b>e o item é DESTRUÍDO</b> (a menos que use um Pergaminho de Blindagem).' : ch < 1 ? '⚠️ Se falhar, você perde os materiais usados. O item não se perde.' : '✔ Sucesso garantido até o +5.'}${alvo === 6 && it.slot === 'arma' ? '<br>✨ No +6 a arma ganha um novo visual!' : ''}</div>
      ${quebra ? `<label class="f2-check ${d.pergaminhos ? '' : 'off'}"><input type="checkbox" id="f-blind" ${d.pergaminhos ? 'checked' : 'disabled'}> 📜 Usar Pergaminho de Blindagem <small>(você tem ${d.pergaminhos})</small></label>` : ''}
      <button class="btn btn-ouro f2-botao" id="f-ref" ${(d[M.k] || 0) >= custo ? '' : 'disabled'}>${M.ic} Refinar para +${alvo}</button>`;
    }
    esq += `<p class="txt2" style="margin-top:10px">💎 Pedras de Refino de Arma, 🧪 Poções raras, ✨ Encantamentos e 📜 Pergaminhos de Blindagem caem na <b>Torre dos Desafios</b>. 🔮 Cristais Roxos (armaduras) vêm da <b>Mina de Cristal</b>, no portão oeste da vila.</p>`;
  } else if (aba === 'encantamentos') {
    esq = `<div class="f2-titulo">Encantar equipamento</div>`;
    if (!it) esq += `<div class="f2-vazio">Escolha um item à direita e depois um encantamento da sua coleção.<br><small>Cada item tem 1 espaço de encantamento. Aplicar um novo substitui o antigo.</small></div>`;
    else esq += `<div class="f2-slots">${slotItem(it)}<span class="f2-seta">✨</span><div class="f2-enc-atual">${it.enc ? descEncantamento(it.enc) : '<span class="txt2">Sem encantamento</span>'}</div></div><div class="f2-nome" style="color:${RARIDADES[it.rar].cor}">${U.esc(nomeItem(it))}</div>`;
    const grupos = {}; for (const e of d.encant) { const k = e.tipo + e.tier; (grupos[k] = grupos[k] || { e, n: 0 }).n++; }
    const lista = Object.values(grupos).sort((a, b) => b.e.tier - a.e.tier);
    esq += `<div class="secao">Seus encantamentos (${d.encant.length})</div>` + (lista.length ? lista.map(g => `<div class="linha-loja"><span class="ll-n">${descEncantamento(g.e)}<small>x${g.n}</small></span><button class="btn btn-p" data-aplicar="${g.e.tipo}|${g.e.tier}" ${it ? '' : 'disabled'}>Aplicar</button></div>`).join('') : '<p class="txt2">Nenhum ainda. Derrote chefes na Torre dos Desafios (25% por chefe; garantido nos andares 10, 20, 30…).</p>');
  } else if (!it) esq = `<div class="f2-titulo">${aba === 'melhorar' ? 'Melhorar' : 'Rerrolar atributo'}</div><div class="f2-vazio">Selecione um item à direita.</div>`;
  else {
    esq = `<div class="f2-titulo">${aba === 'melhorar' ? 'Melhorar' : 'Rerrolar atributo'}</div><div class="f2-slots">${slotItem(it)}</div><div class="f2-nome" style="color:${RARIDADES[it.rar].cor}">${U.esc(nomeItem(it))}</div>`;
    if (aba === 'melhorar') {
      if (it.up >= 10) esq += '<p class="chance mais">Melhoria máxima (+10)!</p>';
      else {
        const c = custoMelhoria(it), ch = CHANCE_MELHORIA[it.up];
        esq += `<p class="chance">+${it.up} → <b class="mais">+${it.up + 1}</b> · Chance: <b class="${ch < 1 ? 'menos' : 'mais'}">${Math.round(ch * 100)}%</b></p>
        <p class="txt2">Cada melhoria aumenta o dano/armadura base em 8% e os atributos em 3%. Falhar consome os materiais, mas o item nunca é destruído.</p>
        <p>Custo: <span class="preco">🪙 ${U.fmt(c.ouro)}</span> · <span class="preco">💠 ${c.frag}</span></p>
        <button class="btn btn-ouro f2-botao" id="f-up" ${d.ouro >= c.ouro && d.frag >= c.frag ? '' : 'disabled'}>⚒️ Melhorar</button>`;
      }
    } else {
      const c = custoEncantar(it);
      if (!it.afx.length) esq += '<p class="txt2">Este item não tem atributos para rerrolar.</p>';
            else esq += `<p class="txt2">Escolha um atributo para rolar de novo (pode virar outro atributo):</p>${it.afx.map((a, i) => `<div class="linha-loja"><span class="ll-n tt-afx">${AFIXOS[a.s].fmt(a.v)}</span><button class="btn btn-p" data-enc="${i}" ${d.ouro >= c.ouro && d.frag >= c.frag ? '' : 'disabled'}>Encantar</button></div>`).join('')}<p>Custo: <span class="preco">🪙 ${U.fmt(c.ouro)}</span> · <span class="preco">💠 ${c.frag}</span></p>`;
    }
  }
  janela('Oficina da Brunna', `<div class="forja2">
    <div class="f2-abas">${ABAS.map(([k, ic, n]) => `<button data-aba="${k}" class="${aba === k ? 'sel' : ''}"><span>${ic}</span>${n}</button>`).join('')}</div>
    <div class="f2-centro ${fx}">${esq}</div>
    <div class="f2-dir"><div class="secao">Equipado</div>${htmlEquip('forja')}<div class="secao">Mochila</div>${htmlGrade('forja')}
      <div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-p" id="b-dc">Desmontar Comuns/Incomuns</button></div></div>
  </div>
  <div class="f2-rodape"><span>🪙 ${U.fmt(d.ouro)}</span><span>💠 ${U.fmt(d.frag)}</span><span title="Pedras de Refino">💎 ${U.fmt(d.pedras)}</span><span title="Cristais Roxos (armaduras)">🔮 ${U.fmt(d.cristais || 0)}</span><span title="Pergaminhos de Blindagem">📜 ${d.pergaminhos}</span><span title="Encantamentos">✨ ${d.encant.length}</span></div>`, 1080);
  const c = $('janela-corpo'); ligarItens(c, 'forja');
  c.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { SFX.tocar('clique'); JANELAS.forja(b.dataset.aba); });
  $('b-dc').onclick = () => emMassa('desmontar', 1);
  if ($('f-ref')) $('f-ref').onclick = () => refinarItem(it);
  c.querySelectorAll('[data-tf]').forEach(b => b.onchange = () => { G.transf[b.dataset.tf] = b.checked; redesenharJanela(); });
  if ($('tf-inv')) $('tf-inv').onclick = () => { const T = G.transf; [T.o, T.d] = [T.d, T.o]; SFX.tocar('clique'); redesenharJanela(); };
  if ($('tf-lim')) $('tf-lim').onclick = () => { G.transf.o = G.transf.d = null; SFX.tocar('clique'); redesenharJanela(); };
  if ($('tf-ok')) $('tf-ok').onclick = () => transferirArma();
  c.querySelectorAll('[data-aplicar]').forEach(b => b.onclick = () => {
    const [tipo, tier] = b.dataset.aplicar.split('|'), k = d.encant.findIndex(e => e.tipo === tipo && e.tier === +tier); if (k < 0 || !it) return;
    if (it.enc && !confirm(`Substituir "${descEncantamento(it.enc)}" por "${descEncantamento(d.encant[k])}"? O antigo será perdido.`)) return;
    const e = d.encant.splice(k, 1)[0]; it.enc = { tipo: e.tipo, tier: e.tier };
    SFX.tocar('lendario'); G.forjaFx = 'ok'; notificarCurto('Encantado: ' + descEncantamento(e), '#c8a0ff'); recalc(p); salvar(true); redesenharJanela();
  });
  if ($('f-up')) $('f-up').onclick = () => {
    const cst = custoMelhoria(it); if (d.ouro < cst.ouro || d.frag < cst.frag) return;
    d.ouro -= cst.ouro; d.frag -= cst.frag;
    if (Math.random() < CHANCE_MELHORIA[it.up]) { it.up++; SFX.tocar('forja'); G.forjaFx = 'ok'; notificarCurto(`Sucesso! ${nomeItem(it)}`, '#7fe07f'); }
    else { SFX.tocar('falha'); G.forjaFx = 'falha'; notificarCurto('A melhoria falhou…', '#ff7070'); }
    recalc(p); redesenharJanela();
  };
  c.querySelectorAll('[data-enc]').forEach(b => b.onclick = () => {
    const cst = custoEncantar(it); if (d.ouro < cst.ouro || d.frag < cst.frag) return;
    d.ouro -= cst.ouro; d.frag -= cst.frag; const i = +b.dataset.enc;
    const outros = it.afx.filter((_, k) => k !== i).map(a => a.s);
    const novo = gerarAfixo(it.slot, it.ilvl, outros); if (novo.v >= 1) novo.v = Math.round(novo.v);
    it.afx[i] = novo; SFX.tocar('forja'); notificarCurto('Novo atributo: ' + AFIXOS[novo.s].fmt(novo.v), '#8ab4ff'); recalc(p); redesenharJanela();
  });
  c.querySelectorAll('[data-comprar-ars]').forEach(b => b.onclick = () => { const i = +b.dataset.comprarArs, a = d.arsenal.itens[i], preco = precoCompra(a); if (d.ouro < preco) return notificarCurto('Ouro insuficiente', '#ff8080'); if (!darItem(d, a)) return notificarCurto('Inventário cheio', '#ff8080'); d.ouro -= preco; d.arsenal.itens.splice(i, 1); SFX.tocar('moeda'); redesenharJanela(); });
  c.querySelectorAll('[data-ars]').forEach(el => { const a = d.arsenal.itens[+el.dataset.ars]; el.addEventListener('mouseenter', ev => mostrarTooltip(ev, htmlItem(a, { preco: precoCompra(a) }))); el.addEventListener('mouseleave', esconderTooltip); });
};
/* ---------- Refino: pedras, chance, falha e quebra ---------- */
function custoTransf(o, T) {
  let ouro = 0, frag = 0;
  if (T.ref && (o.ref || T.d && T.d.ref)) { const r = Math.max(o.ref || 0, T.d ? T.d.ref || 0 : 0); ouro += 2000 + r * 2500; frag += 15 + r * 12; }
  if (T.up && (o.up || T.d && T.d.up)) { const u = Math.max(o.up || 0, T.d ? T.d.up || 0 : 0); ouro += 1000 + u * 500; frag += 5 + u * 4; }
  if (T.enc && (o.enc || T.d && T.d.enc)) { const t = Math.max(o.enc ? o.enc.tier : 0, T.d && T.d.enc ? T.d.enc.tier : 0); ouro += 1500 * t; frag += 8 * t; }
  return { ouro, frag };
}
function transferirArma() {
  const p = G.p, d = p.d, T = G.transf; if (!T || !T.o || !T.d) return;
  const c = custoTransf(T.o, T); if (!c.ouro || d.ouro < c.ouro || d.frag < c.frag) return;
  if (!confirm(`Transferir de "${nomeItem(T.o)}" para "${nomeItem(T.d)}"?\nAs duas armas vão trocar os valores escolhidos.\nCusto: ${U.fmt(c.ouro)} ouro e ${c.frag} fragmentos.`)) return;
  d.ouro -= c.ouro; d.frag -= c.frag;
  if (T.ref) [T.o.ref, T.d.ref] = [T.d.ref || 0, T.o.ref || 0];
  if (T.up) [T.o.up, T.d.up] = [T.d.up || 0, T.o.up || 0];
  if (T.enc) [T.o.enc, T.d.enc] = [T.d.enc || null, T.o.enc || null];
  for (const x of [T.o, T.d]) { if (!x.ref) delete x.ref; if (!x.enc) delete x.enc; }
  SFX.tocar('forja'); SFX.tocar('lendario'); G.forjaFx = 'ok';
  notificar('🔄 Transferência concluída!', `${U.esc(nomeItem(T.d))} recebeu os valores da origem.`, 'item');
  [T.o, T.d] = [T.d, null]; recalc(p); salvar(true); redesenharJanela();
}
function matRef(it) { return it && it.slot !== 'arma' ? { k: 'cristais', ic: '🔮', curto: 'Cristais', nome: 'Cristais Roxos' } : { k: 'pedras', ic: '💎', curto: 'Pedras', nome: 'Pedras de Refino' }; }
function refinarItem(it) {
  const p = G.p, d = p.d; if (!it) return; const M = matRef(it);
  const r = it.ref || 0; if (r >= REF_MAX) return;
  const alvo = r + 1, custo = REF_CUSTO[r], quebra = refQuebra(alvo);
  if ((d[M.k] || 0) < custo) return notificarCurto(`${M.nome} insuficientes`, '#ff8080');
  const usarPerg = quebra && $('f-blind') && $('f-blind').checked && d.pergaminhos > 0;
  if (quebra && !usarPerg && !confirm(`ATENÇÃO: refinar para +${alvo} pode DESTRUIR "${it.nome}" se falhar.\nContinuar SEM Pergaminho de Blindagem?`)) return;
  d[M.k] -= custo; if (usarPerg) d.pergaminhos--;
  if (Math.random() < REF_CHANCE[r]) {
    it.ref = alvo; d.refMax = Math.max(d.refMax || 0, alvo); est(d).refinos = (est(d).refinos || 0) + 1; est(d).falhaSeq = 0; SFX.tocar('forja'); SFX.tocar(alvo >= 10 ? 'lendario' : 'missao'); G.forjaFx = 'ok';
    notificarCurto(`Refino bem-sucedido! ${nomeItem(it)}`, '#7fe07f');
    if (it.slot === 'arma' && (alvo === 6 || alvo === 10 || alvo === 12)) banner(`ARMA +${alvo}!`, alvo === 6 ? 'Sua arma desperta um novo brilho' : alvo === 10 ? 'O brilho se torna arcano' : 'Refino máximo: chamas de ouro!', 'zona');
  } else if (quebra && !usarPerg) {
    for (const s in d.equip) if (d.equip[s] === it) d.equip[s] = null;
    const k = d.inv.indexOf(it); if (k >= 0) d.inv[k] = null;
    est(d).falhaSeq = (est(d).falhaSeq || 0) + 1; est(d).falhaSeqMax = Math.max(est(d).falhaSeqMax || 0, est(d).falhaSeq);
    G.forjaSel = null; G.forjaFx = 'quebra'; SFX.tocar('falha'); SFX.tocar('quebra'); G.cam.shake = 10;
    notificar('O item foi destruído!', `${it.nome} se partiu na tentativa de +${alvo}.`, 'aviso');
  } else {
    SFX.tocar('falha'); G.forjaFx = 'falha'; est(d).falhaSeq = (est(d).falhaSeq || 0) + 1; est(d).falhaSeqMax = Math.max(est(d).falhaSeqMax || 0, est(d).falhaSeq);
    notificarCurto(usarPerg ? `Falhou… o Pergaminho protegeu seu item (materiais perdidos)` : `O refino falhou: ${custo} ${M.curto.toLowerCase()} perdidos`, '#ff7070');
  }
  recalc(p); salvar(true); redesenharJanela();
}

/* ---------- Torre dos Desafios: escolher andar ---------- */
JANELAS.torre = (sel) => {
  const d = G.p.d, max = d.torre.max || 0;
  const lider = MP.ativo && MP.grupo && MP.membros.find(m => m.lider);
  const souLider = !!(lider && lider.id === MP.id), emGrupo = !!(MP.ativo && MP.grupo);
  if (!emGrupo && G.torreModo === 'equipe') G.torreModo = 'solo';
  const modo = G.torreModo || 'solo';
  const prox = Math.min(TORRE_ANDARES, max + 1);
  const n = sel || G.torreSel || prox; G.torreSel = n;
  const baixo = d.nivel < TORRE_NIVEL_MIN;
  let h = `<div class="dialogo">Cada andar guarda chefes com <b>2 vidas</b> e mecânicas cada vez mais complexas. Chegue ao andar ${TORRE_ANDARES}!<br>
    Entrada: <b>1 🎟️ Bilhete da Torre</b> (você tem ${d.bilhetes || 0}).<br>Cada chefe derrotado: <b>4 💎 Pedras de Refino de Arma</b> · <b>🧪 Poções raras</b> (Incomum, Rara, Épica, Lendária) · 25% ✨ Encantamento · <b>3%</b> 📜 Pergaminho de Blindagem.<br><span class="txt2">A Torre não dá equipamentos.</span></div>`;
  if (baixo) h += `<div class="torre-aviso">🔒 A Torre só aceita aventureiros de <b>nível ${TORRE_NIVEL_MIN}+</b> (você é nível ${d.nivel}).</div>`;
  h += `<div class="torre-modo"><button class="btn ${modo === 'solo' ? 'btn-ouro' : 'btn-p'}" data-modo="solo">🧍 Solo</button>
    <button class="btn ${modo === 'equipe' ? 'btn-ouro' : 'btn-p'}" data-modo="equipe" ${emGrupo ? '' : 'disabled title="Entre em um grupo (tecla G) para jogar em equipe"'}>👥 Equipe${emGrupo ? ` (${MP.membros.length})` : ''}</button>
    <span class="txt2">${modo === 'equipe' ? (souLider ? 'Você é o líder: ao entrar, sua equipe recebe o chamado. Chefes ganham +75% de vida por membro.' : 'Só o líder do grupo inicia o andar — aguarde o chamado dele.') : 'Instância só sua.'}</span></div>`;
  h += '<div class="torre-lista">';
  for (let k = TORRE_ANDARES; k >= 1; k--) {
    const info = infoAndar(k), feito = k <= max, aberto = k <= prox;
    const nomes = info.chefes.map(id => CHEFES[id].nome).join(' + ');
    const cor = k >= 80 ? '#ff4a6a' : k >= 60 ? '#ff9a2e' : k >= 40 ? '#b46bff' : k >= 20 ? '#4aa8ff' : '#5fd35f';
    const mec = [info.mec.vida1 && `1ª vida: ${NOME_MEC[info.mec.vida1]}`, `2ª vida: ${NOME_MEC[info.mec.vida2]}`].filter(Boolean).join(' · ');
    const podeEntrar = aberto && !baixo && (modo === 'solo' || souLider);
    h += `<div class="zona-card torre-card ${aberto ? '' : 'bloq'} ${k === n ? 'sel' : ''} ${info.grande ? 'grande' : ''}" style="border-left-color:${cor}" id="ta-${k}">
      <div class="ta-num" style="color:${cor}">${k}</div>
      <div class="zn"><b>${feito ? '✅ ' : aberto ? '' : '🔒 '}${U.esc(nomes)}${info.grande ? ' <span class="mais">· GRANDE CHEFE</span>' : ''}</b>
        <small>Nível ${info.nivel} · 2 vidas${info.chefes.length > 1 ? ' cada' : ''} · Dano ×${info.dano.toFixed(1)} · Vida ×${info.hp.toFixed(1)}</small><small>${mec}</small></div>
      <button class="btn ${podeEntrar ? 'btn-ouro' : ''}" data-andar="${k}" ${podeEntrar ? '' : 'disabled'}>${!aberto ? 'Bloqueado' : baixo ? `Nível ${TORRE_NIVEL_MIN}` : feito ? 'Repetir' : 'Entrar'}</button></div>`;
  }
  h += `</div><div class="txt2" style="margin-top:6px">🎟️ <b style="color:var(--ouro2)">${d.bilhetes || 0} bilhete(s)</b> — cada andar custa 1 (em equipe só o líder paga). Vencer um andar pela 1ª vez devolve o bilhete. · Recorde: andar ${max} · 💎 ${U.fmt(d.pedras || 0)} · 📜 ${d.pergaminhos || 0}</div>`;
  h += `<div id="torre-sem"></div>`;
  janela('🗼 Torre dos Desafios', h, 760);
  if ($('torre-sem')) painelTorreSemanal($('torre-sem'));
  const el = $('ta-' + n); if (el) el.scrollIntoView({ block: 'center' });
  document.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { G.torreModo = b.dataset.modo; SFX.tocar('clique'); redesenharJanela(); });
  document.querySelectorAll('[data-andar]').forEach(b => b.onclick = () => entrarTorre(+b.dataset.andar));
};
// 1 bilhete por andar (em equipe só o líder paga; quem foi chamado entra de graça)
function pagarBilheteTorre() {
  const d = G.p.d;
  if ((d.bilhetes || 0) < 1) { notificar('Sem Bilhete da Torre', 'Compre até 3 por dia no Empório do Desafio (Dorian, ao lado da Torre) ou derrote chefes de mapa.', 'erro'); SFX.tocar('erro'); return false; }
  d.bilhetes--; feed('-1 🎟️ Bilhete da Torre', '#ffd34a'); return true;
}
function entrarTorre(andar, chave) {
  const d = G.p.d;
  if (d.nivel < TORRE_NIVEL_MIN && !chave) return notificarCurto(`A Torre exige nível ${TORRE_NIVEL_MIN}+`, '#ff8080');
  if (!chave && !pagarBilheteTorre()) return;
  G.torreAndar = andar; G.torreSel = andar;
  if (G.torreModo === 'equipe' && MP.ativo && MP.grupo && !chave) MP.enviar({ t: 'torreEquipe', andar });
  fecharJanela(); viajar('torre', true);
}
JANELAS.gargula = JANELAS.forja;

JANELAS.portal = () => {
  const d = G.p.d;
  let h = `<div class="dialogo">O portal sussurra os nomes das terras que você já conhece…</div>`;
  if (d.pesadelo) h += `<div class="opcao-linha"><span>Dificuldade: <b style="color:${G.pesadeloAtivo ? '#ff3d7f' : 'var(--ouro2)'}">${G.pesadeloAtivo ? 'PESADELO (+15 níveis, itens Sombrios)' : 'Normal'}</b></span><button class="btn btn-p" id="p-dif">Alternar</button></div>`;
  for (const z of ZONAS) {
    if (z.id === 'vila') continue;
    const ok = d.zonas[z.id], ch = z.chefe && d.chefes[z.chefe];
    const nv = z.nivel.map(n => n + (G.pesadeloAtivo ? 15 : 0));
    const req = Math.min(NIVEL_MAX, z.nivel[0]), baixo = d.nivel < req;
    const aviso = ok && baixo ? ` <span class="menos">🔒 requer nível ${req}</span>` : '';
    h += `<div class="zona-card ${ok ? '' : 'bloq'}" style="border-left-color:${z.cor}"><div class="zn"><b>${ok ? '' : '🔒 '}${z.nome}</b><small>Níveis ${nv[0]}–${nv[1]}${aviso} · ${z.desc}</small><small>${z.chefe ? (ch ? '✅ ' : '💀 ') + CHEFES[z.chefe].nome : ''}${!ok ? ' · Derrote o chefe da região anterior' : ''}</small></div><button class="btn ${ok ? 'btn-ouro' : ''}" data-ir="${z.id}" ${ok && !baixo ? '' : 'disabled'}>${ok && baixo ? `Nível ${req}` : 'Viajar'}</button></div>`;
  }
  janela('Portal Arcano', h, 720);
  document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { fecharJanela(); viajar(b.dataset.ir); });
  if ($('p-dif')) $('p-dif').onclick = () => { G.pesadeloAtivo = !G.pesadeloAtivo; redesenharJanela(); };
};

/* ---------- Título e criação ---------- */
let fundoTituloAnim = null;
function animarFundoTitulo() {
  const cv = $('titulo-fundo'), c = cv.getContext('2d');
  const parts = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: U.rand(0.01, 0.04), r: U.rand(1, 3) }));
  const loop = t => {
    if ($('tela-titulo').classList.contains('oculto')) { fundoTituloAnim = null; return; }
    cv.width = innerWidth; cv.height = innerHeight; const W = cv.width, H = cv.height, s = t / 1000;
    const g = c.createRadialGradient(W / 2, H * 0.9, 50, W / 2, H * 0.6, H); g.addColorStop(0, '#2a0a18'); g.addColorStop(0.5, '#100818'); g.addColorStop(1, '#030205');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // sol eclipsado e partido
    const sx = W * 0.5, sy = H * 0.3, R = Math.min(W, H) * 0.16;
    const coroa = c.createRadialGradient(sx, sy, R * 0.9, sx, sy, R * 2.6); coroa.addColorStop(0, 'rgba(255,200,110,0.55)'); coroa.addColorStop(0.3, 'rgba(255,120,60,0.18)'); coroa.addColorStop(1, 'rgba(120,40,160,0)');
    c.fillStyle = coroa; circ(c, sx, sy, R * 2.6);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,220,150,0.5)'; c.lineWidth = 2;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28 + s * 0.05, l = R * (1.3 + Math.sin(s * 2 + i) * 0.15); c.beginPath(); c.moveTo(sx + Math.cos(a) * R * 1.02, sy + Math.sin(a) * R * 1.02); c.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); c.stroke(); }
    c.restore();
    c.fillStyle = '#07050a'; circ(c, sx, sy, R);
    c.strokeStyle = 'rgba(255,230,170,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, R, 0, 6.28); c.stroke();
    c.strokeStyle = 'rgba(255,210,120,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - R * 0.2, sy - R); c.lineTo(sx + R * 0.1, sy - R * 0.3); c.lineTo(sx - R * 0.15, sy + R * 0.2); c.lineTo(sx + R * 0.25, sy + R); c.stroke();
    // ilhas e farol
    c.fillStyle = '#050307';
    for (let i = 0; i < 16; i++) { const x = (i / 16) * W + 30; poli(c, [x - 50, H, x, H - 160 - (i % 3) * 60, x + 50, H]); }
    const fx = W * 0.2, fy = H;
    poli(c, [fx - 40, fy, fx - 22, fy - 300, fx + 22, fy - 300, fx + 40, fy]); c.fillRect(fx - 30, fy - 340, 60, 44); poli(c, [fx - 32, fy - 340, fx, fy - 380, fx + 32, fy - 340]);
    c.save(); c.globalCompositeOperation = 'lighter'; const ang = Math.sin(s * 0.5) * 0.7 - 0.2;
    const fe = c.createRadialGradient(fx, fy - 318, 0, fx, fy - 318, W * 0.8); fe.addColorStop(0, 'rgba(255,230,160,0.35)'); fe.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = fe; c.beginPath(); c.moveTo(fx, fy - 318); c.arc(fx, fy - 318, W * 0.8, ang - 0.12, ang + 0.12); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,240,200,0.9)'; circ(c, fx, fy - 318, 10); c.restore();
    for (const p of parts) { p.y -= p.v / 60; if (p.y < 0) { p.y = 1; p.x = Math.random(); } c.fillStyle = `rgba(255,${120 + Math.sin(s * 3 + p.x * 9) * 60},60,0.7)`; circ(c, p.x * W + Math.sin(s + p.y * 7) * 20, p.y * H, p.r); }
    for (let i = 0; i < 4; i++) { const x = ((s * 20 + i * 400) % (W + 600)) - 300, y = H * 0.75 + i * 30; const gg = c.createRadialGradient(x, y, 0, x, y, 300); gg.addColorStop(0, 'rgba(120,100,150,0.08)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - 300, y - 300, 600, 600); }
    fundoTituloAnim = requestAnimationFrame(loop);
  };
  if (!fundoTituloAnim) fundoTituloAnim = requestAnimationFrame(loop);
}

/* ===================== CRIAÇÃO DE PERSONAGEM v2 ===================== */
const CRI = { gen: 'f', classe: 'cavaleiro', slot: 1, aba: 'origem', anim: 'parado', armadura: false, v: null };
function criVisual() { return CRI.v; }
function resetarCRI() {
  CRI.v = visualPadrao(CRI.gen); CRI.v.pele = PELES[2]; CRI.v.olhos = OLHOS[1];
  CRI.v.cabelo = CRI.gen === 'f' ? 'longoOndulado' : 'curto'; CRI.v.corCabelo = CORES_CABELO[2];
}
function abrirCriacao(slot) {
  CRI.slot = slot; if (!CRI.v) resetarCRI();
  $('tela-titulo').classList.add('oculto'); $('tela-criacao').classList.remove('oculto');
  CRI.aba = 'origem'; montarCriacao(); animarPrevia();
  if (!$('cri-nome').value) $('cri-nome').value = nomeAleatorio();
}
const NOMES = { f: ['Lyra', 'Selene', 'Aurelia', 'Isolde', 'Nyx', 'Elara', 'Vespera', 'Seraphine', 'Maelis', 'Rhiannon', 'Kaela', 'Ysolde'], m: ['Aldric', 'Kael', 'Draven', 'Corvin', 'Thorne', 'Lucan', 'Varek', 'Silas', 'Orrin', 'Cassian', 'Evander', 'Rowan'] };
function nomeAleatorio() { return U.pick(NOMES[CRI.gen]); }

function montarCriacao() {
  const v = CRI.v, cl = CLASSES[CRI.classe];
  document.querySelectorAll('#cri-abas button').forEach(b => b.classList.toggle('sel', b.dataset.aba === CRI.aba));
  const opcoes = (chave, lista, alvo = v) => `<div class="opcoes-linha" data-op="${chave}">${lista.map(o => `<button data-v="${o.id}" class="${alvo[chave] === o.id ? 'sel' : ''}">${o.nome}</button>`).join('')}</div>`;
  const cores = (chave, lista) => `<div class="cores" data-cor="${chave}">${lista.map(c => `<button data-v="${c}" class="${v[chave] === c ? 'sel' : ''}" style="background:${c}" title="${c}"></button>`).join('')}<input type="color" data-livre="${chave}" value="${v[chave] || '#888888'}" title="Cor livre"><span class="custom">livre</span></div>`;
  const barras = p => `<div class="barras">${[['Força', p.forca], ['Agilidade', p.agilidade], ['Magia', p.magia], ['Defesa', p.defesa], ['Dificuldade', p.dificuldade]].map(([n, x]) => `<span>${n}</span><div class="b"><i style="width:${x * 20}%"></i></div>`).join('')}</div>`;
  let h = '';
  switch (CRI.aba) {
    case 'origem':
      h += `<div class="cri-grupo"><label>Gênero</label><div class="opcoes-linha" data-gen>${[['f', '♀ Feminino'], ['m', '♂ Masculino']].map(([id, n]) => `<button data-v="${id}" class="${CRI.gen === id ? 'sel' : ''}">${n}</button>`).join('')}</div></div>`;
      h += `<div class="cri-grupo"><label>Classe — define armas e habilidades</label><div class="grade-cards">${Object.entries(CLASSES).map(([id, c]) => `<div class="card ${CRI.classe === id ? 'sel' : ''}" data-classe="${id}"><div class="ci cri-ret"><canvas class="mini-boneco" width="120" height="120" data-mb="${v.raca}|${id}"></canvas></div><div class="cn">${c.nome[CRI.gen]}</div><div class="cp">${c.papel}</div><div class="cd">${c.desc}</div>${barras(c.perfil)}</div>`).join('')}</div></div>`;
      h += `<div class="cri-grupo"><label>Raça — bônus pequeno e visual próprio</label><div class="grade-cards">${Object.entries(RACAS).map(([id, r]) => `<div class="card ${v.raca === id ? 'sel' : ''}" data-raca="${id}"><div class="ci cri-ret"><canvas class="mini-boneco" width="120" height="120" data-mb="${id}|${CRI.classe}"></canvas></div><div class="cn">${r.nome}</div><div class="cd">${r.desc}</div></div>`).join('')}</div></div>`;
      h += `<div class="dica-cri">💡 Todas as classes e raças funcionam com qualquer gênero e aparência. Habilidades iniciais: ${cl.skills.slice(0, 2).map(id => SKILLS[id].icone + ' ' + SKILLS[id].nome).join(' e ')}.</div>`;
      break;
    case 'corpo':
      h += `<div class="cri-grupo"><label>Físico</label>${opcoes('fisico', FISICOS)}</div>`;
      h += `<div class="cri-grupo"><label>Altura — ${Math.round(v.altura * 100)}%</label><input type="range" class="slider" id="cri-altura" min="0.9" max="1.1" step="0.01" value="${v.altura}"></div>`;
      h += `<div class="cri-grupo"><label>Tom de pele</label>${cores('pele', PELES)}</div>`;
      break;
    case 'rosto':
      h += `<div class="cri-grupo"><label>Cor dos olhos</label>${cores('olhos', OLHOS)}</div>`;
      h += `<div class="cri-grupo"><label>Expressão</label>${opcoes('expressao', EXPRESSOES)}</div>`;
      h += `<div class="cri-grupo"><label>Marcas</label>${opcoes('marca', MARCAS)}</div>`;
      h += `<div class="cri-grupo"><label>Barba</label>${opcoes('barba', BARBAS)}</div>`;
      break;
    case 'cabelo':
      h += `<div class="cri-grupo"><label>Estilo</label>${opcoes('cabelo', CABELOS)}</div>`;
      h += `<div class="cri-grupo"><label>Cor</label>${cores('corCabelo', CORES_CABELO)}</div>`;
      break;
    case 'estilo':
      h += `<div class="cri-grupo"><label>Capa</label>${opcoes('capaEstilo', CAPA_ESTILOS)}</div>`;
      h += `<div class="cri-grupo"><label>Cor da capa</label>${cores('capa', CORES_CAPA)}</div>`;
      h += `<div class="cri-grupo"><label>Roupa — cor principal</label>${cores('roupa', CORES_ROUPA)}</div>`;
      h += `<div class="cri-grupo"><label>Roupa — detalhes</label>${cores('roupa2', ['#2a1e14', '#c9a14a', '#8a1e2a', '#2a4a8a', '#e8e2d0', '#4a2a6a', '#24402a', '#111111'])}</div>`;
      h += `<div class="dica-cri">💡 A armadura que você equipar no jogo muda o visual do peito, ombros, elmo, luvas e botas — e a cor do brilho segue a raridade.</div>`;
      break;
  }
  $('cri-conteudo').innerHTML = h;
  $('cri-titulo-classe').textContent = cl.nome[CRI.gen];
  $('cri-proximo').classList.toggle('oculto', CRI.aba === 'estilo');
  const c = $('cri-conteudo');
  c.querySelectorAll('[data-gen] button').forEach(b => b.onclick = () => { const antes = CRI.gen; CRI.gen = b.dataset.v; if (antes !== CRI.gen && NOMES[antes].includes($('cri-nome').value)) $('cri-nome').value = nomeAleatorio(); cliqueCri(); });
  c.querySelectorAll('[data-classe]').forEach(b => b.onclick = () => { CRI.classe = b.dataset.classe; CRI.anim = 'atacar'; cliqueCri(); setTimeout(() => { if (CRI.anim === 'atacar') { CRI.anim = 'parado'; marcarAnim(); } }, 2200); });
  c.querySelectorAll('[data-raca]').forEach(b => b.onclick = () => { v.raca = b.dataset.raca; if (v.raca === 'eclipsado' && v.olhos === OLHOS[1]) v.olhos = OLHOS[7]; if (v.raca === 'aurorino' && v.marca === 'nenhuma') v.marca = 'runas'; cliqueCri(); });
  c.querySelectorAll('[data-op]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { v[g.dataset.op] = b.dataset.v; cliqueCri(); }));
  c.querySelectorAll('[data-cor]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { v[g.dataset.cor] = b.dataset.v; cliqueCri(); }));
  c.querySelectorAll('[data-livre]').forEach(inp => inp.oninput = () => { v[inp.dataset.livre] = inp.value; });
  c.querySelectorAll('[data-livre]').forEach(inp => inp.onchange = () => cliqueCri());
  c.querySelectorAll('canvas.mini-boneco').forEach(cv => { const [raca, classe] = cv.dataset.mb.split('|'), x = cv.getContext('2d');   // boneco básico em cada cartão
    try { x.clearRect(0, 0, 120, 120); const o = opcoesPersonagem({ gen: CRI.gen, classe, visual: Object.assign({}, v, { raca }), equip: {} }, { ang: -0.25, t: 0.4, passo: 0, movendo: false, atk: 0 });
      x.save(); x.translate(60, 117); x.scale(1.55, 1.55); desenharRig(x, o); x.restore(); } catch (e) { } });
  if ($('cri-altura')) $('cri-altura').oninput = e => { v.altura = +e.target.value; e.target.previousElementSibling.textContent = `Altura — ${Math.round(v.altura * 100)}%`; };
  marcarAnim();
}
function cliqueCri() { SFX.init(); SFX.tocar('clique'); montarCriacao(); }
function marcarAnim() { document.querySelectorAll('.cri-anim [data-anim]').forEach(b => b.classList.toggle('sel', b.dataset.anim === CRI.anim)); }

let previaAnim = null;
// ===== salão gótico atrás do personagem (prévia nova) =====
const IMG_GRIFO = new Image(); IMG_GRIFO.src = 'img/montarias/grifo_mini.png';
function emblemaGrifo(c, x, y, w, cor) { if (!IMG_GRIFO.complete) return; const h = w * IMG_GRIFO.height / IMG_GRIFO.width, B = auxCanvas('emb', 256, 256), b = B.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, 256, 256); b.drawImage(IMG_GRIFO, 0, 0, 256, 256 * IMG_GRIFO.height / IMG_GRIFO.width); b.globalCompositeOperation = 'source-in'; b.fillStyle = cor; b.fillRect(0, 0, 256, 256); b.globalCompositeOperation = 'source-over';
  c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(B, 0, 0, 256, 256 * IMG_GRIFO.height / IMG_GRIFO.width, -w / 2, -h / 2, w, h); c.restore(); }
function salaoCriacao(c, W, H, cx, cy, t) {
  // parede ao fundo
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1030'); g.addColorStop(0.6, '#2a1840'); g.addColorStop(1, '#120a1c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // arcos góticos e colunas
  const colX = [W * 0.08, W * 0.3, W * 0.7, W * 0.92];
  for (let k = 0; k < 3; k++) { const x0 = colX[k], x1 = colX[k + 1], mx = (x0 + x1) / 2, topo = H * 0.12;
    c.fillStyle = k === 1 ? 'rgba(60,36,80,.55)' : 'rgba(40,24,58,.6)';
    c.beginPath(); c.moveTo(x0 + 18, H * 0.78); c.lineTo(x0 + 18, H * 0.32); c.quadraticCurveTo(x0 + 18, topo, mx, topo - 10); c.quadraticCurveTo(x1 - 18, topo, x1 - 18, H * 0.32); c.lineTo(x1 - 18, H * 0.78); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(200,150,80,.35)'; c.lineWidth = 3; c.stroke(); }
  colX.forEach((x, i) => { const cw = 34;
    const gc = c.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0); gc.addColorStop(0, '#2a1a34'); gc.addColorStop(0.45, '#5a4060'); gc.addColorStop(1, '#1a1020');
    c.fillStyle = gc; c.fillRect(x - cw / 2, H * 0.1, cw, H * 0.72);
    c.fillStyle = '#c9963c'; c.fillRect(x - cw / 2 - 5, H * 0.1, cw + 10, 7); c.fillRect(x - cw / 2 - 5, H * 0.8, cw + 10, 9);
    c.fillStyle = 'rgba(255,220,140,.25)'; c.fillRect(x - cw / 2 + 4, H * 0.12, 3, H * 0.68);
    // tocha
    if (i === 0 || i === 3) { const fx = x, fy = H * 0.36, fl = Math.sin(t * 9 + i) * 2;
      c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(fx, fy, 2, fx, fy, 90); gl.addColorStop(0, 'rgba(255,160,60,.45)'); gl.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = gl; c.fillRect(fx - 90, fy - 90, 180, 180);
      c.fillStyle = '#ffd070'; c.beginPath(); c.moveTo(fx - 6, fy); c.quadraticCurveTo(fx + fl, fy - 26, fx + 6, fy); c.fill(); c.restore(); c.fillStyle = '#6a4a20'; c.fillRect(fx - 4, fy, 8, 14); } });
  // estandartes com o grifo
  [W * 0.19, W * 0.81].forEach((x, i) => { const bw = W * 0.11, by = H * 0.14, bh = H * 0.34, ond = Math.sin(t * 1.5 + i) * 3;
    c.fillStyle = '#c9963c'; c.fillRect(x - bw / 2 - 6, by - 6, bw + 12, 6);
    const gb = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0); gb.addColorStop(0, '#5a0a14'); gb.addColorStop(0.5, '#a81a28'); gb.addColorStop(1, '#4a0810');
    c.fillStyle = gb; c.beginPath(); c.moveTo(x - bw / 2, by); c.lineTo(x + bw / 2, by); c.lineTo(x + bw / 2 + ond * 0.3, by + bh); c.lineTo(x + ond * 0.3, by + bh - bw * 0.35); c.lineTo(x - bw / 2 + ond * 0.3, by + bh); c.closePath(); c.fill();
    c.strokeStyle = '#e0aa48'; c.lineWidth = 3; c.stroke();
    emblemaGrifo(c, x + ond * 0.15, by + bh * 0.42, bw * 0.85, '#f0c050'); });
  // grifo dourado no fundo (atrás da luz)
  c.save(); c.globalAlpha = 0.5; emblemaGrifo(c, cx, H * 0.26, W * 0.2, '#e8b040'); c.restore();
  // feixe de luz do alto
  c.save(); c.globalCompositeOperation = 'lighter'; const fx = c.createLinearGradient(cx, 0, cx, cy); fx.addColorStop(0, 'rgba(255,215,120,.30)'); fx.addColorStop(1, 'rgba(255,215,120,.04)');
  c.fillStyle = fx; c.beginPath(); c.moveTo(cx - 50, 0); c.lineTo(cx + 50, 0); c.lineTo(cx + 190, cy); c.lineTo(cx - 190, cy); c.fill(); c.restore();
  // pedestal ornamentado
  const pr = Math.min(W * 0.33, 230), ph = pr * 0.26;
  c.fillStyle = '#1a1020'; c.beginPath(); c.ellipse(cx, cy + ph * 0.9, pr * 1.05, ph * 1.05, 0, 0, 6.283); c.fill();
  const gp = c.createLinearGradient(0, cy - ph, 0, cy + ph * 1.6); gp.addColorStop(0, '#6a5070'); gp.addColorStop(0.5, '#3a2840'); gp.addColorStop(1, '#1a1020');
  c.fillStyle = gp; c.beginPath(); c.ellipse(cx, cy + ph * 0.55, pr, ph, 0, 0, Math.PI); c.lineTo(cx - pr, cy); c.ellipse(cx, cy, pr, ph, 0, Math.PI, 0, true); c.fill();
  c.fillStyle = '#2e2036'; c.beginPath(); c.ellipse(cx, cy, pr, ph, 0, 0, 6.283); c.fill();
  c.strokeStyle = '#e0aa48'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#7a5020'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx, cy, pr - 8, ph - 4, 0, 0, 6.283); c.stroke();
  // runas girando
  c.save(); c.font = `${Math.round(ph * 0.42)}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 14; i++) { const a = t * 0.25 + i * 6.283 / 14, rx = Math.cos(a) * (pr - 22), ry = Math.sin(a) * (ph - 9);
    c.fillStyle = `rgba(255,200,100,${0.35 + 0.35 * (Math.sin(a) + 1) / 2})`; c.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈ'[i], cx + rx, cy + ry); }
  c.restore();
  c.strokeStyle = 'rgba(255,210,120,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, pr * 0.62, ph * 0.6, 0, 0, 6.283); c.stroke();
  // gema na frente do pedestal
  const gy = cy + ph * 1.25; c.save(); c.shadowColor = '#ff2040'; c.shadowBlur = 18;
  c.fillStyle = '#e0aa48'; c.beginPath(); c.moveTo(cx, gy - 22); c.lineTo(cx + 20, gy); c.lineTo(cx, gy + 22); c.lineTo(cx - 20, gy); c.closePath(); c.fill();
  const gg = c.createRadialGradient(cx - 4, gy - 5, 1, cx, gy, 14); gg.addColorStop(0, '#ffb0b8'); gg.addColorStop(0.4, '#e0182a'); gg.addColorStop(1, '#5a0010');
  c.fillStyle = gg; c.beginPath(); c.moveTo(cx, gy - 14); c.lineTo(cx + 12, gy); c.lineTo(cx, gy + 14); c.lineTo(cx - 12, gy); c.closePath(); c.fill(); c.restore();
  [[-1], [1]].forEach(([s]) => { c.strokeStyle = '#e0aa48'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + s * 24, gy); c.quadraticCurveTo(cx + s * 60, gy - 6, cx + s * 90, gy + 4); c.stroke(); });
}
function animarPrevia() {
  const cv = $('previa'), c = cv.getContext('2d');
  const loop = tms => {
    if ($('tela-criacao').classList.contains('oculto')) { previaAnim = null; return; }
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    const W = r.width, H = r.height, t = tms / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // palco
    const cx = W / 2, cy = H * 0.7;
    const luz = c.createRadialGradient(cx, cy - H * 0.25, 10, cx, cy - H * 0.1, H * 0.6); luz.addColorStop(0, 'rgba(255,220,150,0.22)'); luz.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = luz; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = 'lighter'; const feixe = c.createLinearGradient(cx, 0, cx, cy); feixe.addColorStop(0, 'rgba(255,230,170,0.16)'); feixe.addColorStop(1, 'rgba(255,230,170,0.02)');
    c.fillStyle = feixe; c.beginPath(); c.moveTo(cx - 40, 0); c.lineTo(cx + 40, 0); c.lineTo(cx + 170, cy); c.lineTo(cx - 170, cy); c.fill(); c.restore();
    salaoCriacao(c, W, H, cx, cy, t);
    for (let i = 0; i < 16; i++) { const a = t * 0.3 + i * 0.39, yy = cy - ((t * 30 + i * 47) % (H * 0.7)); c.fillStyle = `rgba(255,210,130,${0.5 * (1 - (cy - yy) / (H * 0.7))})`; circ(c, cx + Math.cos(a) * 160, yy, 1.8); }
    // personagem
    const cl = CLASSES[CRI.classe], A = ARMAS[cl.armaInicial];
    const corre = CRI.anim === 'correr', atacando = CRI.anim === 'atacar';
    const ciclo = 0.55, k = (t % ciclo) / ciclo, golpeN = Math.floor(t / ciclo) % 3 + 1;
    const d = { gen: CRI.gen, classe: CRI.classe, visual: CRI.v, equip: {} };
    if (CRI.armadura) { d.equip = { arma: { tipo: cl.armaInicial, rar: 4, ilvl: 30 }, peito: { rar: 3, ilvl: 30 }, elmo: { rar: 3, ilvl: 22 }, luvas: { rar: 2, ilvl: 30 }, botas: { rar: 2, ilvl: 30 } }; }
    const o = opcoesPersonagem(d, { ang: atacando ? -0.15 : -0.25 + Math.sin(t * 0.7) * 0.15, t, passo: t * 11, movendo: corre, atk: atacando ? 1 - k : 0, combo: golpeN, brilho: atacando ? 1 - k : 0, velCapa: corre ? 0.9 : 0 });
    const esc = Math.min(5.2, H / 115);
    c.fillStyle = 'rgba(0,0,0,0.4)'; elipse(c, cx, cy, 20 * esc, 6 * esc);
    c.save(); c.translate(cx, cy); c.scale(esc, esc);
    desenharContornadoLocal(c, a => desenharRig(a, o), esc * dpr);
    c.restore();
    if (atacando && k < 0.35) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(cx, cy - 26 * esc); c.strokeStyle = `rgba(255,240,200,${0.8 - k * 2})`; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 55 * esc * 0.85, -0.9 - 0.15, -0.9 + 1.8 * (k / 0.35)); c.stroke(); c.restore(); }
    previaAnim = requestAnimationFrame(loop);
  };
  if (!previaAnim) previaAnim = requestAnimationFrame(loop);
}
/* versão do contorno para desenhar já transformado (prévia) */
function desenharContornadoLocal(c, fn, res) {
  const tam = 130, W = Math.ceil(tam * res), H = Math.ceil(tam * 1.2 * res), ox = tam / 2, oy = tam * 1.2 * 0.84;
  const A = auxCanvas('pa', W, H), B = auxCanvas('pb', W, H), a = A.getContext('2d'), b = B.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, A.width, A.height); a.setTransform(res, 0, 0, res, ox * res, oy * res); fn(a); a.setTransform(1, 0, 0, 1, 0, 0);
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, B.width, B.height);
  const L = 1.3 * res / 4; for (const [dx, dy] of OFFS8) b.drawImage(A, 0, 0, W, H, dx * L, dy * L, W, H);
  b.globalCompositeOperation = 'source-in'; b.fillStyle = '#0a0710'; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'source-over';
  c.drawImage(B, 0, 0, W, H, -ox, -oy, tam, tam * 1.2); c.drawImage(A, 0, 0, W, H, -ox, -oy, tam, tam * 1.2);
}
function criacaoAleatoria() {
  CRI.gen = U.pick(['m', 'f']); CRI.classe = U.pick(Object.keys(CLASSES));
  const v = CRI.v;
  v.raca = U.pick(Object.keys(RACAS)); v.fisico = U.pick(FISICOS).id; v.altura = +U.rand(0.93, 1.07).toFixed(2);
  v.pele = U.pick(PELES); v.olhos = U.pick(OLHOS); v.expressao = U.pick(EXPRESSOES).id; v.marca = U.pick(MARCAS).id;
  v.barba = CRI.gen === 'm' && Math.random() < 0.5 ? U.pick(BARBAS).id : 'nenhuma';
  v.cabelo = U.pick(CABELOS).id; v.corCabelo = U.pick(CORES_CABELO); v.capa = U.pick(CORES_CAPA); v.capaEstilo = U.pick(CAPA_ESTILOS).id;
  v.roupa = Math.random() < 0.5 ? null : U.pick(CORES_ROUPA); v.roupa2 = null;
  $('cri-nome').value = nomeAleatorio(); SFX.tocar('clique'); montarCriacao();
}
function ligarCriacao() {
  document.querySelectorAll('#cri-abas button').forEach(b => b.onclick = () => { CRI.aba = b.dataset.aba; cliqueCri(); });
  document.querySelectorAll('.cri-anim [data-anim]').forEach(b => b.onclick = () => { CRI.anim = b.dataset.anim; marcarAnim(); });
  $('cri-armadura').onchange = e => { CRI.armadura = e.target.checked; };
  $('cri-nome-dado').onclick = () => { $('cri-nome').value = nomeAleatorio(); };
  $('cri-proximo').onclick = () => { const abas = ['origem', 'corpo', 'rosto', 'cabelo', 'estilo']; CRI.aba = abas[Math.min(abas.length - 1, abas.indexOf(CRI.aba) + 1)]; cliqueCri(); };
}

/* ===================== CONSOLE DE ADMIN ===================== */
function consoleLog(t) { const l = $('console-log'); l.textContent += t + '\n'; l.scrollTop = l.scrollHeight; }
function abrirConsole() {
  if (!G.admin) { notificarCurto('Console disponível só para contas admin (ou modo offline)', '#ff8080'); return; }
  $('console-admin').classList.remove('oculto'); $('console-input').focus();
  if (!$('console-log').textContent) consoleLog('Console de admin. Digite ;ajuda');
}
function fecharConsole() { $('console-admin').classList.add('oculto'); $('console-input').blur(); }
function executarComando(txt) {
  const p = G.p, d = p.d; const [cmd, ...args] = txt.trim().replace(/^;/, '').split(/\s+/); const n = +args[0];
  consoleLog('> ' + txt);
  switch ((cmd || '').toLowerCase()) {
    case 'ajuda': consoleLog(';nivel N · ;xp N · ;ouro N · ;frag N · ;pontos N · ;ir <zona> · ;zonas (libera todas) · ;item <0-6 raridade> [slot] (6 = Lua Nova) · ;unico <id> · ;unicos (lista)\n;cura · ;deus (invencível on/off) · ;aurora · ;chefe (vai até a arena) · ;matar (mata inimigos próximos) · ;pocoes N · ;missao N · ;pesadelo · ;hora 0-24 · ;salvar\n;trajes (libera todos) · ;traje <id|off> (veste um traje) · ;renascer (zera o tempo dos chefes)\n;pedras N · ;pergaminho N · ;encant N · ;refino N (arma) · ;torre N (vai ao andar) · ;bilhete N · ;emporio (zera limites do dia) · ;montaria (libera o Alce) · ;cristais N · ;mina · ;craw N · ;skins (libera todas as skins) · ;prova (vai à Prova do Herói; ;prova 0 refaz do zero)\n;passe (xp N · nivel N · premium · reset · missoes) · ;pix (pedidos aguardando) · ;pix CODIGO (confirma pagamento manual) · ;icones (libera/volta todos os ícones de perfil) · ;painel (abre o Painel do Administrador, também F2 ou o botão 👑)\n;rep N (reputação em todas as facções) · ;contratos (completa os do dia) · ;conquistas (libera todas) · ;bestiario N (abates em todos os monstros)'); break;
    case 'nivel': d.nivel = U.clamp(n || 1, 1, NIVEL_MAX); d.xp = 0; recalc(p); p.hp = p.s.vidaMax; consoleLog('Nível ' + d.nivel); break;
    case 'xp': ganharXP(n || 1000); consoleLog('+XP'); break;
    case 'ouro': d.ouro += n || 1000; consoleLog('Ouro: ' + d.ouro); break;
    case 'frag': d.frag += n || 50; consoleLog('Fragmentos: ' + d.frag); break;
    case 'pedras': d.pedras = (d.pedras || 0) + (n || 100); consoleLog('Pedras de Refino: ' + d.pedras); break;
    case 'cristais': d.cristais = (d.cristais || 0) + (n || 100); consoleLog('Cristais Roxos: ' + d.cristais); break;
    case 'mina': fecharConsole(); viajar('mina', true); break;
    case 'passe': comandoPasse(args); break;
    case 'pix': comandoPix(args); break;
    case 'craw': case 'eclisitia': d.craw = (d.craw || 0) + (n || 1000); consoleLog('Craw: ' + d.craw); break;
    case 'rep': for (const f of FACCOES) ganharRep(d, f.id, n || 2000); consoleLog('Reputação: ' + FACCOES.map(f => f.nome + ' ' + repDe(d, f.id)).join(' · ')); break;
    case 'contratos': { const C = contratos(d); C.lista.forEach(c => C.prog[c.id] = c.n); consoleLog('Contratos do dia completos (pegue no Mural, Y)'); atualizarTrilho(); break; }
    case 'conquistas': d.conq = d.conq || {}; for (const c of listaConquistas()) if (!d.conq[c.id]) d.conq[c.id] = Date.now(); checarConquistas(true); consoleLog('Todas as conquistas liberadas: ' + d.conqPts + ' pontos'); break;
    case 'bestiario': d.abTipo = d.abTipo || {}; for (const b of listaBestiario()) d.abTipo[b.id] = Math.max(d.abTipo[b.id] || 0, n || 200); consoleLog('Bestiário preenchido'); break;
    case 'painel': case 'adm': fecharConsole(); abrirJanela('admin'); break;
    case 'icones': d.avTodos = !d.avTodos; consoleLog('Todos os ícones de perfil: ' + (d.avTodos ? 'LIBERADOS' : 'normal')); atualizarAvatarHUD(); break;
    case 'skins': for (const k of Object.keys(MONTARIAS)) if (!d.montarias.includes(k)) d.montarias.push(k); consoleLog('Todas as skins de montaria liberadas'); break;
    case 'montaria': if (!d.montarias.includes('alce')) d.montarias.push('alce'); d.prova.etapa = 2; consoleLog('Montaria liberada: Alce Ancestral (Z para montar)'); atualizarRastreador(); break;
    case 'prova': if (args[0] === '0') { d.montarias = d.montarias.filter(x => x !== 'alce'); d.prova.etapa = 1; } else d.prova.etapa = Math.max(1, d.prova.etapa || 0); fecharConsole(); viajar('prova', true); break;
    case 'bilhete': d.bilhetes = (d.bilhetes || 0) + (n || 1); consoleLog('Bilhetes da Torre: ' + d.bilhetes); break;
    case 'emporio': d.emporio = { dia: '', comprado: {} }; consoleLog('Limites diários do Empório zerados'); break;
    case 'pergaminho': d.pergaminhos = (d.pergaminhos || 0) + (n || 1); consoleLog('Pergaminhos de Blindagem: ' + d.pergaminhos); break;
    case 'encant': for (let k = 0; k < (n || 5); k++) d.encant.push(gerarEncantamento(60)); consoleLog('Encantamentos: ' + d.encant.length); break;
    case 'refino': { const a = d.equip.arma; if (!a) { consoleLog('Equipe uma arma'); break; } a.ref = U.clamp(n || 6, 0, REF_MAX); recalc(G.p); consoleLog('Arma refinada para +' + a.ref); break; }
    case 'torre': { const a = U.clamp(n || 1, 1, TORRE_ANDARES); d.torre.max = Math.max(d.torre.max || 0, a - 1); G.torreAndar = a; viajar('torre', true); consoleLog('Torre: andar ' + a); break; }
    case 'pontos': d.pontosAttr += n || 5; d.pontosSkill += n || 5; consoleLog('Pontos adicionados'); break;
    case 'pocoes': d.pocoes.vida += n || 10; d.pocoes.mana += n || 10; break;
    case 'ir': if (ZONA(args[0])) { d.zonas[args[0]] = true; viajar(args[0], true); consoleLog('Viajando: ' + args[0]); } else consoleLog('Zonas: ' + ZONAS.map(z => z.id).join(', ')); break;
    case 'zonas': ZONAS.forEach(z => d.zonas[z.id] = true); consoleLog('Todas as zonas liberadas'); break;
    case 'item': { const it = gerarItem({ ilvl: d.nivel, rar: U.clamp(isNaN(n) ? 3 : n, 0, 6), slot: SLOTS.includes(args[1]) ? args[1] : null, classe: d.classe }); darItem(d, it) ? consoleLog('Item: ' + it.nome) : consoleLog('Inventário cheio'); break; }
    case 'unico': { const u = UNICOS.find(x => x.id === args[0]); if (!u) { consoleLog('Use ;unicos para ver os ids'); break; } const it = gerarItem({ ilvl: d.nivel, rar: 4, unico: u.id, classe: d.classe }); darItem(d, it); consoleLog('Único: ' + it.nome); break; }
    case 'unicos': consoleLog(UNICOS.map(u => u.id + ' — ' + u.nome).join('\n')); break;
    case 'cura': p.hp = p.s.vidaMax; p.mana = p.s.manaMax; break;
    case 'deus': G.deus = !G.deus; consoleLog('Modo deus: ' + (G.deus ? 'ON' : 'OFF')); break;
    case 'aurora': p.aurora = 100; break;
    case 'chefe': if (G.zona.arena) { p.x = G.zona.arena.x - 260; p.y = G.zona.arena.y; } else consoleLog('Sem arena aqui'); break;
    case 'matar': G.inimigos.forEach(e => { if (!e.morto && e.def.ai !== 'dummy' && U.dist(e.x, e.y, p.x, p.y) < 700) { e.hp = 1; danificarInimigo(e, 99); } }); break;
    case 'missao': d.missao.idx = U.clamp(n || 0, 0, MISSOES.length); d.missao.prog = 0; atualizarRastreador(); consoleLog('Missão: ' + (missaoAtual() ? missaoAtual().nome : 'fim')); break;
    case 'pesadelo': d.pesadelo = true; consoleLog('Pesadelo liberado (escolha no Portal)'); break;
    case 'hora': G.hora = ((n || 0) / 24) % 1; break;
    case 'salvar': salvar(false); break;
    case 'trajes': { const d = G.p.d; d.trajes = TRAJES.map(T => T.id); consoleLog('Todos os trajes liberados: ' + d.trajes.join(', ')); break; }
    case 'traje': { const d = G.p.d, id = (args[0] || '').toLowerCase(); if (!id || id === 'off') { d.traje = null; consoleLog('Traje removido'); } else if (TRAJE(id)) { d.trajes = d.trajes || []; if (!d.trajes.includes(id)) d.trajes.push(id); d.traje = id; consoleLog('Vestindo: ' + TRAJE(id).nome); } else consoleLog('Trajes: ' + TRAJES.map(T => T.id).join(', ')); break; }
    case 'renascer': d.chefeMorteT = {}; consoleLog('Todos os chefes podem ser enfrentados de novo (temporizador zerado)'); break;
    default: consoleLog('Comando desconhecido. ;ajuda');
  }
  recalc(p); atualizarHUD(true);
}

/* ===== Tutorial guiado: escurece a tela, ilumina cada parte da interface e aponta com uma seta grande ===== */
const TOUR = [
  { titulo: 'Bem-vindo ao Eclipse', txt: 'O sol foi devorado e Lúmen é a última luz do mundo. Vou te mostrar <b>onde fica cada coisa</b> na tela.<br><br>Use <b>Próximo</b> (ou <kbd>Enter</kbd>) para avançar. Se já conhece o jogo, clique em <b>Pular tutorial</b>.' },
  { alvo: '#hud-retrato', titulo: 'Seu herói', txt: 'Seu nome, classe e <b>nível</b>. Clique no retrato ou aperte <kbd>C</kbd> para abrir a ficha do personagem e distribuir atributos.' },
  { alvo: '#orbe-vida', titulo: 'Vida', txt: 'Quando o orbe vermelho esvazia, você cai. Beba uma <b>poção de vida</b> com <kbd>Q</kbd>.' },
  { alvo: '#orbe-mana', titulo: 'Mana', txt: 'As habilidades gastam o orbe azul. Ele recarrega sozinho; a <b>poção de mana</b> fica no <kbd>F</kbd>.' },
  { alvo: '#sk-atk', titulo: 'Ataque básico', txt: 'Mire com o mouse e <b>segure o botão esquerdo</b>. O <b>3º golpe seguido</b> é um golpe final mais forte, que quebra a postura dos chefes.' },
  { alvo: () => [...document.querySelectorAll('#skills .slot-sk')].filter(e => /^sk-/.test(e.id) && !['sk-atk', 'sk-esquiva', 'sk-aurora', 'sk-pvida', 'sk-pmana', 'sk-auto'].includes(e.id)), titulo: 'Habilidades', txt: 'Botão <b>direito do mouse</b> ou <kbd>1</kbd> usa a primeira. <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> são liberadas conforme você sobe de nível. Passe o mouse em cima para ver o que cada uma faz.' },
  { alvo: '#sk-esquiva', titulo: 'Investida', txt: '<kbd>Espaço</kbd> te joga para frente e deixa você <b>invulnerável</b> durante o movimento. Tem 2 cargas: use para fugir das áreas vermelhas.' },
  { alvo: '#sk-aurora', titulo: 'Aurora', txt: 'Enche enquanto você luta. Em <b>100%</b>, aperte <kbd>R</kbd> para despertar a Aurora: 10 segundos de poder total.' },
  { alvo: ['#sk-pvida', '#sk-pmana'], titulo: 'Poções', txt: 'Mostram quantas poções você tem. <kbd>Q</kbd> cura a vida e <kbd>F</kbd> recupera a mana. Compre mais com os mercadores da cidade.' },
  { alvo: '#sk-auto', titulo: 'Ataque automático', txt: '<kbd>T</kbd> alterna: <b>desligado</b> → <b>ataque automático</b> → <b>ataque + habilidades automáticos</b>.' },
  { alvo: '#barra-xp', titulo: 'Experiência', txt: 'Derrote inimigos e complete missões para encher a barra e <b>subir de nível</b>.' },
  { alvo: '#minimapa', titulo: 'Minimapa', txt: 'Mostra a região ao seu redor. Aperte <kbd>M</kbd> para abrir o <b>mapa do mundo</b> e viajar entre as regiões.' },
  { alvo: '#rastreador', titulo: 'Missão atual', txt: 'Seu objetivo agora. No mapa, uma <b>seta dourada</b> sempre aponta para onde ir. Aperte <kbd>J</kbd> para ver a jornada completa.' },
  { alvo: '#menu-botoes', titulo: 'Menus', txt: '🎒 Inventário <kbd>I</kbd> · 👤 Personagem <kbd>C</kbd> · ✨ Habilidades <kbd>K</kbd> · 📜 Jornada <kbd>J</kbd> · 🗺️ Mapa <kbd>M</kbd> · 👥 Grupo <kbd>G</kbd> · 🦅 Passe <kbd>P</kbd> · ✦ Loja · ⚙️ Menu <kbd>Esc</kbd>' },
  { alvo: '#btn-passe-lateral', titulo: 'Passe de Batalha', txt: 'Jogando você ganha níveis no passe e libera <b>recompensas da temporada</b>.' },
  { alvo: '#trilho-esq', titulo: 'Conquistas, Bestiário e Contratos', txt: '<b>Conquistas</b> dão pontos e títulos, o <b>Bestiário</b> registra cada monstro derrotado e os <b>Contratos</b> são tarefas diárias com recompensa.' },
  { alvo: '#ouro-hud', titulo: 'Ouro e Craw', txt: '<b>Ouro</b> 🪙 compra itens e paga refinos na forja. <b>Craw</b> 💠 é a moeda especial da loja.' },
  { alvo: '#btn-retorno', titulo: 'Voltar à cidade', txt: 'Fique parado e aperte <kbd>H</kbd> para voltar a Lúmen de qualquer lugar.' },
  { titulo: 'Tudo pronto!', txt: 'Agora é com você. Vou te acompanhar nos <b>primeiros passos</b>: mover, atacar, investir e usar habilidades.<br><br>Você pode rever este tutorial quando quiser em <b>Menu (Esc) → 📖 Rever tutorial</b>.', fim: true },
];
function _tourEls(a) {
  if (!a) return [];
  const l = typeof a === 'function' ? a() : (Array.isArray(a) ? a : [a]).map(s => document.querySelector(s));
  return l.filter(e => e && e.getClientRects().length && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 4 && !e.closest('.oculto'));
}
function _tourRet(els) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const e of els) { const r = e.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
const SETA_SVG = '<svg viewBox="0 0 120 120"><defs><linearGradient id="tourG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffc04a"/><stop offset="1" stop-color="#e07a10"/></linearGradient></defs><path d="M42 6 h36 v52 h28 L60 114 14 58 h28z" fill="url(#tourG)" stroke="#5a2e06" stroke-width="5" stroke-linejoin="round"/><path d="M50 14 h8 v50 h-8z" fill="rgba(255,255,255,.55)"/></svg>';
function iniciarTour(depois) {
  if (!G.p || $('tour')) return;
  const el = document.createElement('div'); el.id = 'tour';
  el.innerHTML = `<div class="tour-luz"></div><div class="tour-seta">${SETA_SVG}</div>
    <div class="tour-card"><div class="tour-passo"></div><div class="tour-titulo"></div><div class="tour-texto"></div><div class="tour-pontos"></div>
    <div class="tour-botoes"><button class="tour-pular">Pular tutorial</button><span class="esp"></span><button class="btn btn-sec tour-voltar">◀ Voltar</button><button class="btn btn-ouro tour-prox">Próximo ▶</button></div></div>`;
  document.body.appendChild(el);
  G.tour = { i: 0, depois, passos: TOUR.filter(s => !s.alvo || _tourEls(s.alvo).length) };
  G.teclas = {}; if (G.p) G.p.iframes = Math.max(G.p.iframes || 0, 999);
  el.querySelector('.tour-prox').onclick = () => passoTour(1);
  el.querySelector('.tour-voltar').onclick = () => passoTour(-1);
  el.querySelector('.tour-pular').onclick = () => fecharTour(true);
  el.addEventListener('mousedown', ev => ev.stopPropagation()); el.addEventListener('contextmenu', ev => ev.preventDefault());
  addEventListener('resize', _tourDesenhar);
  _tourDesenhar(); SFX.tocar('missao');
}
function passoTour(d) {
  const T = G.tour; if (!T) return;
  const n = T.i + d; if (n < 0) return;
  if (n >= T.passos.length) { fecharTour(false); return; }
  T.i = n; SFX.tocar('hover'); _tourDesenhar();
}
function _tourDesenhar() {
  const T = G.tour, el = $('tour'); if (!T || !el) return;
  const s = T.passos[T.i], els = _tourEls(s.alvo), W = innerWidth, H = innerHeight;
  el.classList.toggle('centro', !els.length);
  el.querySelector('.tour-passo').textContent = `Tutorial · ${T.i + 1} de ${T.passos.length}`;
  el.querySelector('.tour-titulo').textContent = s.titulo; el.querySelector('.tour-texto').innerHTML = s.txt;
  el.querySelector('.tour-pontos').innerHTML = T.passos.map((_, k) => `<i class="${k < T.i ? 'ok' : k === T.i ? 'at' : ''}"></i>`).join('');
  el.querySelector('.tour-voltar').style.visibility = T.i ? 'visible' : 'hidden';
  el.querySelector('.tour-prox').textContent = s.fim ? 'Começar ✦' : T.i === 0 ? 'Começar tour ▶' : 'Próximo ▶';
  const luz = el.querySelector('.tour-luz'), seta = el.querySelector('.tour-seta'), card = el.querySelector('.tour-card');
  const cw = card.offsetWidth, ch = card.offsetHeight;
  if (!els.length) { Object.assign(luz.style, { left: W / 2 + 'px', top: H / 2 + 'px', width: '0px', height: '0px' }); Object.assign(card.style, { left: (W - cw) / 2 + 'px', top: (H - ch) / 2 + 'px' }); return; }
  const r = _tourRet(els), P = 8;
  Object.assign(luz.style, { left: r.x - P + 'px', top: r.y - P + 'px', width: r.w + P * 2 + 'px', height: r.h + P * 2 + 'px' });
  // a seta fica do lado com mais espaço e aponta para o alvo
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, S = 120, G2 = 14;
  const lados = [['baixo', r.y - P], ['cima', H - (r.y + r.h + P)], ['direita', r.x - P], ['esquerda', W - (r.x + r.w + P)]];
  const lado = cy > H * 0.62 ? 'baixo' : cy < H * 0.3 && (cx < W * 0.18 || cx > W * 0.82) ? (cx < W / 2 ? 'esquerda' : 'direita') : lados.sort((a, b) => b[1] - a[1])[0][0];
  let sx, sy, rot, kx, ky;
  if (lado === 'baixo') { sx = cx - S / 2; sy = r.y - P - S - G2; rot = 0; kx = cx - cw / 2; ky = sy - ch - 10; }
  else if (lado === 'cima') { sx = cx - S / 2; sy = r.y + r.h + P + G2; rot = 180; kx = cx - cw / 2; ky = sy + S + 10; }
  else if (lado === 'esquerda') { sx = r.x + r.w + P + G2; sy = cy - S / 2; rot = 90; kx = sx + S + 10; ky = cy - ch / 2; }
  else { sx = r.x - P - G2 - S; sy = cy - S / 2; rot = -90; kx = sx - cw - 10; ky = cy - ch / 2; }
  seta.style.left = sx + 'px'; seta.style.top = sy + 'px'; seta.style.transform = `rotate(${rot}deg)`;
  card.style.left = Math.max(12, Math.min(W - cw - 12, kx)) + 'px'; card.style.top = Math.max(12, Math.min(H - ch - 12, ky)) + 'px';
}
function fecharTour(pulou) {
  const T = G.tour, el = $('tour'); G.tour = null; if (el) el.remove(); removeEventListener('resize', _tourDesenhar);
  if (G.p) { G.p.iframes = 1; G.p.d.tourFeito = true; }
  G.teclas = {};
  if (pulou) { if (G.p) G.p.d.tutorial = {}; $('tutorial').classList.add('oculto'); notificarCurto('Tutorial pulado. Você pode revê-lo em Menu → Rever tutorial.', '#e3bd62'); }
  else if (T && T.depois) T.depois();
}
function teclaTour(ev) { // o tour captura o teclado enquanto está aberto
  if (!G.tour) return false;
  if (ev.code === 'Enter' || ev.code === 'NumpadEnter' || ev.code === 'ArrowRight' || ev.code === 'Space') passoTour(1);
  else if (ev.code === 'ArrowLeft' || ev.code === 'Backspace') passoTour(-1);
  else if (ev.code === 'Escape') fecharTour(true);
  ev.preventDefault(); return true;
}
/* abre o tour assim que a tela de carregamento sair */
function tourQuandoPronto(depois) {
  const t0 = performance.now();
  const ver = () => { if (G.estado !== 'jogo' || !G.p) return; if ((G.carregando || G.cine) && performance.now() - t0 < 15000) return setTimeout(ver, 250); setTimeout(() => iniciarTour(depois), 700); };
  ver();
}
