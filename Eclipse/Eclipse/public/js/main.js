/* painel do administrador: só a conta Thelucks7 */
const ehContaAdmin = c => String(c || '').toLowerCase() === 'thelucks7';
'use strict';
/* ===================== NÚCLEO: loop, entrada, câmera, viagem, salvamento ===================== */
const G = {
  cv: null, ctx: null, W: 0, H: 0, zoom: 1, dpr: 1,
  estado: 'titulo', zona: null, p: null,
  inimigos: [], projs: [], efeitos: [], particulas: [], textos: [], drops: [], agenda: [], clima: [],
  cam: { x: 0, y: 0, shake: 0 }, tempo: 0, hora: 0.32, flashTela: 0,
  mouse: { x: 0, y: 0, wx: 0, wy: 0, esq: false, dir: false }, teclas: {},
  janela: null, chefe: null, chefeInvocado: false, chefeMorto: false, pesadeloAtivo: false,
  hitstop: 0, slowmo: 0, escala: 1, cine: null, vagalumes: [], sequencia: 0, sequenciaT: 0, flashBranco: 0, admin: false, deus: false, pad: null, usandoPad: false,
  conta: null, token: null, offline: false, slot: 1, servidor: false,
  opcoes: { sfx: 0.5, mus: 0.35, numeros: true, shake: true, zoom: 1, qualidade: 'auto', auto: 0, autoRaio: 1 },
  qual: 2, emaDt: 1 / 60, qualT: 0,
};

/* ---------- Inicialização ---------- */
function iniciar() {
  G.cv = $('jogo'); G.ctx = G.cv.getContext('2d');
  try { Object.assign(G.opcoes, JSON.parse(localStorage.getItem('sd_opcoes') || '{}')); } catch (e) { }
  aplicarCursor();
  SFX.setVol(G.opcoes.sfx, G.opcoes.mus);
  redimensionar(); addEventListener('resize', redimensionar); molduraAbertura();
  ligarEntrada(); ligarTitulo(); iniciarMobile();
  animarFundoTitulo();
  verificarServidor();
  let ultimo = performance.now();
  const loop = agora => {
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    try { quadro(dt); } catch (e) { console.error(e); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function redimensionar() {
  G.dpr = Math.min(2, devicePixelRatio || 1);
  G.W = innerWidth; G.H = innerHeight;
  G.cv.width = Math.floor(G.W * G.dpr); G.cv.height = Math.floor(G.H * G.dpr);
  G.zoom = U.clamp(Math.min(G.W / 1280, G.H / 760) * 1.25, 0.75, 1.7) * (G.opcoes.zoom || 1);
}

/* ---------- Entrada ---------- */
function ligarEntrada() {
  addEventListener('keydown', ev => {
    if (ev.target.id === 'chat-input') {
      if (ev.key === 'Enter') { const v = ev.target.value; ev.target.value = ''; MP.enviarChat(v); ev.target.blur(); $('chat').classList.remove('digitando'); }
      else if (ev.key === 'Escape') { ev.target.value = ''; ev.target.blur(); $('chat').classList.remove('digitando'); }
      ev.stopPropagation(); return;
    }
    if (ev.target.id === 'console-input') { if (ev.key === 'Enter') { const v = ev.target.value; ev.target.value = ''; if (v.trim()) executarComando(v); } else if (ev.key === 'Escape') fecharConsole(); return; }
    if (ev.target.tagName === 'INPUT') return;
    SFX.init();
    if (G.tour) { teclaTour(ev); return; }
    G.teclas[ev.code] = true;
    if (G.estado !== 'jogo') return;
    if ((ev.code === 'Enter' || ev.code === 'NumpadEnter') && MP.ativo) { ev.preventDefault(); G.teclas = {}; MP.abrirChat(); return; }
    if ((ev.code === 'Quote' || ev.code === 'Backquote' || ev.code === 'Enter') && G.admin) { ev.preventDefault(); abrirConsole(); return; }
    if (ev.code === 'Escape') { if (!$('menu-contexto').classList.contains('oculto')) fecharContexto(); else if (G.janela) fecharJanela(); else abrirJanela('menu'); ev.preventDefault(); return; }
    if (ev.code === 'Space' || ev.code.startsWith('Arrow') || ev.code === 'Tab') ev.preventDefault();
    if (ev.repeat) return;
    const atalhos = { KeyI: 'inventario', KeyB: 'inventario', KeyC: 'personagem', KeyK: 'habilidades', KeyJ: 'jornada', KeyL: 'jornada', KeyM: 'mapa', KeyP: 'passe', KeyO: 'conquistas', KeyU: 'bestiario', KeyY: 'contratos' };
    if (atalhos[ev.code]) { abrirJanela(atalhos[ev.code]); return; }
    if (ev.code === 'F2' && G.admin) { ev.preventDefault(); abrirJanela('admin'); return; }
    if (G.janela || G.p.morto) return;
    if (ev.code === 'Space' || ev.code === 'ShiftLeft') esquivar();
    else if (ev.code === 'Digit1') usarSkill(0); else if (ev.code === 'Digit2') usarSkill(1);
    else if (ev.code === 'Digit3') usarSkill(2); else if (ev.code === 'Digit4') usarSkill(3);
    else if (ev.code === 'KeyQ') usarPocao('vida'); else if (ev.code === 'KeyF') usarPocao('mana');
    else if (ev.code === 'KeyE') interagir();
    else if (ev.code === 'KeyR') ativarAurora();
    else if (ev.code === 'KeyT') alternarAuto();
    else if (ev.code === 'KeyH') iniciarRetorno();
    else if (ev.code === 'KeyG') abrirJanela('jogadores');
    else if (ev.code === 'KeyZ') alternarMontaria();
  });
  addEventListener('keyup', ev => { G.teclas[ev.code] = false; });
  addEventListener('blur', () => { G.teclas = {}; G.mouse.esq = G.mouse.dir = false; });
  G.cv.addEventListener('mousedown', ev => {
    SFX.init(); fecharContexto();
    if (G.estado !== 'jogo' || G.janela) return;
    if (ev.button === 0) G.mouse.esq = true; if (ev.button === 2) G.mouse.dir = true;
  });
  addEventListener('mouseup', ev => { if (ev.button === 0) G.mouse.esq = false; if (ev.button === 2) G.mouse.dir = false; });
  addEventListener('mousemove', ev => { G.mouse.x = ev.clientX; G.mouse.y = ev.clientY; });
  G.cv.addEventListener('contextmenu', ev => ev.preventDefault());
  addEventListener('click', ev => { if (!ev.target.closest('#menu-contexto')) fecharContexto(); });
  $('janela-fechar').onclick = fecharJanela; $('janela-fundo').onclick = fecharJanela;
  document.querySelectorAll('#menu-botoes button[data-janela]').forEach(b => b.onclick = () => abrirJanela(b.dataset.janela));
  $('btn-retorno').onclick = () => iniciarRetorno();
  $('btn-montar').onclick = () => alternarMontaria();
  $('btn-passe-lateral').onclick = () => { SFX.tocar('clique'); abrirJanela('passe'); };
  $('minimapa').onclick = () => abrirJanela('mapa');
  $('hud-retrato').onclick = () => { SFX.tocar('clique'); abrirJanela('perfil'); };
  $('btn-renascer').onclick = () => { $('tela-morte').classList.add('oculto'); renascer(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.estado === 'jogo') salvar(true); });
  addEventListener('beforeunload', () => { if (G.estado === 'jogo') salvarLocal(); });
}

/* ---------- Interação (E) ---------- */
function alvoInteracao() {
  const p = G.p, z = G.zona; let melhor = null, md = 1e9;
  for (const it of z.interativos) { const d = U.dist(p.x, p.y, it.x, it.y); if (d < it.r && d < md) { md = d; melhor = { tipo: 'npc', it }; } }
  for (const pt of z.portais) { const d = U.dist(p.x, p.y, pt.x, pt.y); if (d < 80 && d < md) { md = d; melhor = { tipo: 'portal', pt }; } }
  return melhor;
}
function interagir() {
  const a = alvoInteracao(); if (!a) return;
  if (a.tipo === 'portal') { if (a.pt.andar) { if (G.p.d.nivel < TORRE_NIVEL_MIN) return; const lider = MP.ativo && MP.grupo ? MP.membros.find(m => m.lider) : null, souMembro = G.torreModo === 'equipe' && !!lider && lider.id !== MP.id; if (!souMembro && !pagarBilheteTorre()) return; G.torreAndar = a.pt.andar; if (G.torreModo === 'equipe' && MP.ativo && MP.grupo) MP.enviar({ t: 'torreEquipe', andar: a.pt.andar }); } if (a.pt.destino) viajar(a.pt.destino); else abrirJanela('portal'); return; }
  const id = a.it.id;
  if (id === 'alceLivre') { domarAlce(); return; }
  if (id === 'cristal') { iniciarMineracao(a.it.cr); return; }
  if (id === 'irMina') { viajar('mina', true); return; }
  progressoMissao('falar', id === 'forja' ? 'gargula' : id);
  abrirJanela(id === 'forja' ? 'gargula' : id);
}

/* ---------- Viagem entre zonas ---------- */
function viajar(destino, forcar) {
  G.mundialVivo = false;
  const d = G.p.d;
  if (destino !== 'vila' && destino !== 'torre' && destino !== 'prova' && destino !== 'mina' && !d.zonas[destino]) { if (G.tempo - (G.bloqT || -9) < 2.5) return; G.bloqT = G.tempo; notificarCurto('Região bloqueada', '#ff8080'); return; }
  const zdef = ZONA(destino), req = zdef.segura ? 1 : zdef.torre ? TORRE_NIVEL_MIN : Math.min(NIVEL_MAX, zdef.nivel[0]);
  if (!forcar && d.nivel < req) { if (G.tempo - (G.bloqT || -9) < 2.5) return; G.bloqT = G.tempo; notificarCurto(`${zdef.nome}: requer nível ${req} (você é nível ${d.nivel})`, '#ff8080'); SFX.tocar('erro'); return; }
  const def = ZONA(destino);
  iniciarCarregamento(def);
  G.zona = gerarZona(def, MP.ativo ? MP.semente(destino) : (Math.random() * 1e9) | 0); // no multiplayer o mapa é igual para todos do canal
  G.projs = []; G.efeitos = []; G.particulas = []; G.textos = []; G.drops = []; G.agenda = []; G.clima = []; G.vagalumes = []; G.sequencia = 0; G.cine = null; document.body.classList.remove('cinema');
  G.chefe = null; G.chefe2 = null; G.chefeInvocado = false; G.chefeMorto = false; G.eclipseTotal = null; esconderBarraChefe();
  if (destino === 'vila') G.pesadeloAtivo = G.pesadeloAtivo && d.pesadelo;
  const p = G.p; p.x = G.zona.spawn.x; p.y = G.zona.spawn.y; p.dash = null; p.rola = null;
  G.cam.x = p.x; G.cam.y = p.y;
  if (G.p.montado && (destino === 'torre' || destino === 'mina')) desmontar(); G.minerando = null; if (G.p.montando) G.p.montando = null;
  if (MP.ativo) MP.entrarZona(destino === 'torre' ? chaveTorre() : destino === 'prova' ? 'prova:' + MP.id : destino === 'mina' ? 'mina:' + MP.id : destino); else povoarZona(G.zona); // a Torre é sempre individual
  d.zonaAtual = destino;
  SFX.tocar('portal'); SFX.musicaZona(destino); SFX.setCombate(0);
  const fd = $('fade'); fd.classList.remove('sai'); fd.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => { fd.classList.remove('on'); fd.classList.add('sai'); }));
  G.trovaoT = U.rand(12, 25);
  banner(def.nome, def.segura ? 'Zona segura' : `Níveis ${def.nivel[0] + (G.pesadeloAtivo ? 15 : 0)}–${def.nivel[1] + (G.pesadeloAtivo ? 15 : 0)}${G.pesadeloAtivo ? ' · Pesadelo' : ''}`, 'zona');
  explosaoParticulas(p.x, p.y - 20, '#c080ff', 30, 160, { grav: -30 });
  revelarMinimapa(G.zona, p.x, p.y);
  if (destino !== 'vila' && destino !== 'torre' && destino !== 'prova' && destino !== 'mina') dica('zona_' + destino, destino === 'floresta' ? 'Siga a trilha clara no chão: ela leva à arena do Guardião (💀 no minimapa). Áreas vermelhas = ataque chegando: saia delas ou use a investida (Espaço). Para voltar à cidade a qualquer momento, aperte H (ou o botão 🏠).' : `Bem-vindo(a) a ${def.nome}. O Guardião espera no fim da trilha.`);
  atualizarHUD(true); atualizarRastreador();
  salvar(true);
  acompanharCarregamento();
}

/* ---------- Loop principal ---------- */
function ajustarQualidade(dt) {
  const q = G.opcoes.qualidade;
  if (q !== 'auto') { G.qual = { alta: 2, media: 1, baixa: 0 }[q] ?? 2; return; }
  G.emaDt += (Math.min(dt, 0.1) - G.emaDt) * 0.05; G.qualT += dt;
  if (G.qualT > 2.5) {
    if (G.emaDt > 1 / 42 && G.qual > 0) { G.qual--; G.qualT = 0; }
    else if (G.emaDt < 1 / 57 && G.qual < 2 && G.qualT > 8) { G.qual++; G.qualT = 0; }
  }
}
function quadro(dtReal) {
  if (G.estado !== 'jogo') return;
  ajustarQualidade(dtReal);
  const p = G.p;
  lerControle(dtReal); atualizarMobile();
  if (!G.usandoPad) {
    G.mouse.wx = (G.mouse.x - G.W / 2) / G.zoom + G.cam.x;
    G.mouse.wy = (G.mouse.y - G.H / 2) / G.zoom + G.cam.y;
  }
  const pausado = !!G.janela && !MP.ativo; // no multiplayer o mundo nunca pausa (outros jogadores dependem dele)
  // escala de tempo: hit-stop e câmera lenta
  if (G.hitstop > 0) { G.hitstop -= dtReal; G.escala = 0.04; }
  else if (G.slowmo > 0) { G.slowmo -= dtReal; G.escala = 0.3; }
  else G.escala = 1;
  const dt = dtReal * G.escala;
  if (!pausado) {
    if (G.cine && MP.ativo) { G.cine.t -= dtReal; if (G.cine.t <= 0) { G.cine = null; document.body.classList.remove('cinema'); } }
    if (G.cine && !MP.ativo) {
      G.cine.t -= dtReal; atualizarParticulas(dtReal); atualizarEfeitos(0);
      if (G.cine.t <= 0) { G.cine = null; document.body.classList.remove('cinema'); }
    } else {
      G.tempo += dt; { const m0 = Math.floor(p.d.tempoJogo / 60); p.d.tempoJogo += dtReal; if (Math.floor(p.d.tempoJogo / 60) > m0) passeEvento('minutos', 1); }
      G.hora = (G.hora + dt / 480) % 1;
      for (let i = G.agenda.length - 1; i >= 0; i--) { const a = G.agenda[i]; a.t -= dt; if (a.t <= 0) { G.agenda.splice(i, 1); a.fn(); } }
      atualizarJogador(dt);
      if (G.estado !== 'jogo') return;
      if (G.eclipseTotal) G.eclipseTotal.t = Math.max(0, G.eclipseTotal.t - dt);
      MP.tick(dt);
      atualizarInimigos(dt); atualizarProjs(dt); atualizarEfeitos(dt); atualizarParticulas(dt);
      for (let i = G.textos.length - 1; i >= 0; i--) { const t = G.textos[i]; t.vida -= dtReal; t.y += t.vy * dtReal; t.x += (t.vx || 0) * dtReal; t.vy *= 0.95; if (t.vida <= 0) G.textos.splice(i, 1); }
      verificarArena();
      if (G.sequenciaT > 0) { G.sequenciaT -= dt; if (G.sequenciaT <= 0) G.sequencia = 0; }
    }
    atualizarClima(dtReal); atualizarVagalumes(dtReal);
    G.revelaT = (G.revelaT || 0) - dtReal; if (G.revelaT <= 0) { G.revelaT = 0.25; revelarMinimapa(G.zona, p.x, p.y); atualizarTutorial(); atualizarMusica(); }
    if (G.zona.def.clima === 'chuva') { G.trovaoT = (G.trovaoT || 15) - dtReal; if (G.trovaoT <= 0) { G.trovaoT = U.rand(14, 30); relampago(); } }
    G.autoSalvarT = (G.autoSalvarT || 0) + dtReal; if (G.autoSalvarT > 45) { G.autoSalvarT = 0; salvar(true); }
  }
  // câmera
  let ax, ay;
  if (G.cine) { ax = G.cine.x; ay = G.cine.y; }
  else { ax = p.x + (G.mouse.wx - p.x) * 0.1; ay = p.y - 24 + (G.mouse.wy - p.y) * 0.1; }
  const vel = G.cine ? 3 : 7;
  G.cam.x += (ax - G.cam.x) * Math.min(1, dtReal * vel); G.cam.y += (ay - G.cam.y) * Math.min(1, dtReal * vel);
  G.cam.shake = Math.max(0, G.cam.shake - dtReal * 30);
  try { desenhar(); } catch (err) { if (!G.erroDesenho) { G.erroDesenho = true; console.error(err); } } // um erro de desenho nunca pode travar o HUD
  if (G.flashBranco > 0) { G.flashBranco -= dtReal; $('flash-branco').style.opacity = Math.max(0, G.flashBranco); }
  atualizarHUD(false);
  G.mmT = (G.mmT || 0) - dtReal; if (G.mmT <= 0) { G.mmT = 0.1; desenharMinimapa(); }
  const alvo = !pausado && !p.morto ? alvoInteracao() : null;
  const pr = $('prompt');
  if (alvo) { const nome = alvo.tipo === 'portal' ? alvo.pt.nome : alvo.it.nome; if (pr.dataset.t !== nome) { pr.innerHTML = `<b>${G.usandoPad ? '▲' : 'E'}</b>${U.esc(nome)}`; pr.dataset.t = nome; } pr.classList.remove('oculto'); }
  else pr.classList.add('oculto');
}

/* ---------- Música dinâmica ---------- */
function atualizarMusica() {
  const p = G.p; if (!p || G.zona.def.segura) { SFX.setCombate(0); return; }
  let n = 0; for (const e of G.inimigos) if (e.aggro && !e.morto && !e.chefe && e.def.ai !== 'dummy' && U.dist(e.x, e.y, p.x, p.y) < 650) n++;
  SFX.setCombate(p.morto ? 0 : Math.min(1, n / 3));
  if (G.chefe && !G.chefe.morto) { const d = U.dist(p.x, p.y, G.chefe.x, G.chefe.y); if (d > 1500) SFX.musicaChefe(false); else if (d < 1000) SFX.musicaChefe(true); }
}
function relampago() {
  G.flashBranco = 0.5; setTimeout(() => { if (G.estado === 'jogo') G.flashBranco = 0.35; }, 120);
  setTimeout(() => SFX.tocar('trovao'), U.rand(250, 900));
}

/* ---------- Controle (gamepad) ---------- */
const PAD_ANT = {};
function lerControle(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads && Array.from(pads).find(x => x && x.connected);
  if (!gp || G.estado !== 'jogo') return;
  const zona = v => Math.abs(v) < 0.2 ? 0 : v;
  const lx = zona(gp.axes[0]), ly = zona(gp.axes[1]), rx = zona(gp.axes[2] || 0), ry = zona(gp.axes[3] || 0);
  const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5);
  const novo = i => { const v = b(i), a = PAD_ANT[i]; PAD_ANT[i] = v; return v && !a; };
  const ativo = lx || ly || rx || ry || gp.buttons.some(x => x.pressed);
  if (ativo) G.usandoPad = true;
  if (!G.usandoPad) return;
  G.teclas.KeyA = lx < 0; G.teclas.KeyD = lx > 0; G.teclas.KeyW = ly < 0; G.teclas.KeyS = ly > 0;
  const p = G.p;
  if (rx || ry) { const a = Math.atan2(ry, rx); G.mouse.wx = p.x + Math.cos(a) * 220; G.mouse.wy = p.y - 20 + Math.sin(a) * 220; }
  else {
    let alvo = null, md = 480; for (const e of G.inimigos) { if (e.morto || e.def.ai === 'dummy' && G.zona.def.id !== 'vila') continue; const d = U.dist(p.x, p.y, e.x, e.y); if (d < md) { md = d; alvo = e; } }
    if (alvo) { G.mouse.wx = alvo.x; G.mouse.wy = alvo.y - 20; }
    else if (lx || ly) { G.mouse.wx = p.x + lx * 220; G.mouse.wy = p.y - 20 + ly * 220; }
  }
  if (novo(9)) { if (G.janela) fecharJanela(); else abrirJanela('menu'); }
  if (novo(8)) abrirJanela('inventario');
  if (G.janela) { if (novo(1)) fecharJanela(); return; }
  G.mouse.esq = b(7) || b(5) && false;
  if (novo(0)) esquivar();
  if (novo(2)) usarSkill(0); if (novo(3)) usarSkill(1); if (novo(1)) usarSkill(2); if (novo(4)) usarSkill(3);
  if (novo(5)) ativarAurora();
  if (novo(14)) usarPocao('vida'); if (novo(15)) usarPocao('mana');
  if (novo(12)) interagir();
  if (novo(10) || novo(13)) alternarAuto();
  if (novo(11)) iniciarRetorno();
}
addEventListener('mousemove', () => { G.usandoPad = false; });

function desenhar() {
  const c = G.ctx, p = G.p;
  if (c.reset) c.reset(); // começa cada quadro com o canvas limpo (nada de estado vazado do quadro anterior)
  c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
  c.fillStyle = G.zona.def.vazio; c.fillRect(0, 0, G.W, G.H);
  const sh = G.opcoes.shake ? G.cam.shake : 0;
  const sx = (Math.random() - 0.5) * sh, sy = (Math.random() - 0.5) * sh;
  c.save();
  c.translate(G.W / 2 + sx, G.H / 2 + sy); c.scale(G.zoom, G.zoom); c.translate(-Math.round(G.cam.x * G.zoom) / G.zoom, -Math.round(G.cam.y * G.zoom) / G.zoom);
  desenharMundo(c);
  for (const pr of G.projs) desenharProj(c, pr);
  desenharEfeitosAr(c);
  desenharParticulas(c);
  desenharSetaObjetivo(c);
  desenharMarcadoresNPC(c);
  c.restore();
  desenharIluminacao(c);
  desenharNeblina(c);
  desenharClima(c);
  if (G.eclipseTotal) { // ECLIPSE TOTAL: escuridão com círculos de luz seguros
    const ET = G.eclipseTotal, k = 1 - ET.t / ET.dur;
    c.save(); c.translate(G.W / 2 + sx, G.H / 2 + sy); c.scale(G.zoom, G.zoom); c.translate(-G.cam.x, -G.cam.y);
    const x0 = G.cam.x - G.W / G.zoom, y0 = G.cam.y - G.H / G.zoom;
    c.beginPath(); c.rect(x0, y0, G.W / G.zoom * 2, G.H / G.zoom * 2); for (const q of ET.zonas) { c.moveTo(q.x + q.r, q.y); c.arc(q.x, q.y, q.r, 0, 6.283, true); }
    c.fillStyle = `rgba(6,0,4,${0.35 + k * 0.5})`; c.fill('evenodd');
    c.globalCompositeOperation = 'lighter';
    for (const q of ET.zonas) { const g = c.createRadialGradient(q.x, q.y, q.r * 0.3, q.x, q.y, q.r); g.addColorStop(0, 'rgba(255,240,176,0.05)'); g.addColorStop(1, 'rgba(255,230,150,0.35)'); c.fillStyle = g; circ(c, q.x, q.y, q.r);
      c.strokeStyle = '#fff0b0'; c.lineWidth = 3; c.setLineDash([12, 8]); c.lineDashOffset = -G.tempo * 40; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.283); c.stroke(); c.setLineDash([]); }
    c.restore();
    c.save(); c.textAlign = 'center'; c.font = 'bold 30px Cinzel, Georgia, serif'; c.lineWidth = 5; c.strokeStyle = '#000'; c.fillStyle = '#fff0b0';
    const tx = `ECLIPSE TOTAL — ENTRE NA LUZ!  ${ET.t.toFixed(1)}`; c.strokeText(tx, G.W / 2, G.H * 0.34); c.fillText(tx, G.W / 2, G.H * 0.34); c.restore();
  }
  // textos por cima da escuridão
  c.save(); c.translate(G.W / 2 + sx, G.H / 2 + sy); c.scale(G.zoom, G.zoom); c.translate(-G.cam.x, -G.cam.y);
  desenharTextos(c); c.restore();
  // dano na tela / vida baixa
  const vida = p.hp / p.s.vidaMax;
  if (G.flashTela > 0 || vida < 0.3) {
    const a = Math.max(G.flashTela, vida < 0.3 ? (0.3 - vida) * 1.2 * (0.7 + Math.sin(G.tempo * 6) * 0.3) : 0);
    const g = c.createRadialGradient(G.W / 2, G.H / 2, G.H * 0.3, G.W / 2, G.H / 2, G.H * 0.8); g.addColorStop(0, 'rgba(160,0,20,0)'); g.addColorStop(1, `rgba(160,0,20,${Math.min(0.6, a)})`);
    c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    G.flashTela = Math.max(0, G.flashTela - 0.03);
  }
}

function desenharSetaObjetivo(c) {
  const p = G.p, ob = objetivoAtual(); if (!ob || p.morto) return;
  const d = U.dist(p.x, p.y, ob.x, ob.y); if (d < 180) return;
  const a = U.ang(p.x, p.y, ob.x, ob.y), r = 62 + Math.sin(G.tempo * 4) * 4;
  c.save(); c.translate(p.x + Math.cos(a) * r, p.y - 16 + Math.sin(a) * r * 0.7); c.rotate(a);
  c.fillStyle = 'rgba(255,211,74,0.85)'; c.shadowColor = '#ffd34a'; c.shadowBlur = 10;
  poli(c, [12, 0, -6, -8, -2, 0, -6, 8]); c.restore();
}
function desenharMarcadoresNPC(c) {
  const m = missaoAtual(), z = G.zona;
  c.textAlign = 'center';
  for (const n of z.npcs) {
    c.font = 'bold 13px Cinzel, Georgia, serif'; c.lineWidth = 3; c.strokeStyle = '#000';
    c.strokeText(n.nome, n.x, n.y - 62); c.fillStyle = '#ffe9b0'; c.fillText(n.nome, n.x, n.y - 62);
    c.font = '11px Georgia, serif'; c.strokeText(n.titulo, n.x, n.y - 49); c.fillStyle = '#b8a888'; c.fillText(n.titulo, n.x, n.y - 49);
    const temMissao = (m && m.obj.tipo === 'falar' && m.obj.alvo === n.id) || (n.id === 'mira' && G.p.d.recompensas.some(r => r.prog >= r.qtd)) || (n.id === 'costureira' && !(G.p.d.trajes || []).length);
    if (temMissao) { c.font = 'bold 30px Cinzel, Georgia, serif'; c.fillStyle = '#ffd34a'; c.strokeText('!', n.x, n.y - 76 + Math.sin(G.tempo * 4) * 4); c.fillText('!', n.x, n.y - 76 + Math.sin(G.tempo * 4) * 4); }
  }
  if (m && m.obj.tipo === 'falar' && m.obj.alvo === 'gargula') { const it = z.interativos.find(i => i.id === 'gargula'); if (it) { c.font = 'bold 30px Cinzel, Georgia, serif'; c.fillStyle = '#ffd34a'; c.lineWidth = 3; c.strokeText('!', it.x, it.y - 140 + Math.sin(G.tempo * 4) * 4); c.fillText('!', it.x, it.y - 140 + Math.sin(G.tempo * 4) * 4); } }
  for (const pt of z.portais) { c.font = 'bold 13px Cinzel, Georgia, serif'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(pt.nome, pt.x, pt.y - 40); c.fillStyle = '#e0c0ff'; c.fillText(pt.nome, pt.x, pt.y - 40); }
}

/* ===================== SALVAMENTO E SERVIDOR ===================== */
function chaveLocal(slot) { return `sd_${G.conta || 'offline'}_slot${slot}`; }
async function api(metodo, rota, corpo) {
  const r = await fetch(SERVIDOR + '/api' + rota, { method: metodo, headers: Object.assign({ 'Content-Type': 'application/json' }, G.token ? { Authorization: 'Bearer ' + G.token } : {}), body: corpo ? JSON.stringify(corpo) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.erro || 'Erro ' + r.status); e.status = r.status; throw e; }
  return j;
}
async function verificarServidor() {
  const st = $('status-servidor');
  if (location.protocol === 'file:') { st.textContent = 'Aberto como arquivo — use o modo offline ou rode o servidor (veja LEIA-ME).'; st.className = 'status erro'; $('form-login').classList.add('oculto'); return; }
  try {
    const j = await api('GET', '/status'); G.servidor = true;
    st.textContent = `Servidor online · ${j.contas} contas · ${j.online} jogando agora`; st.className = 'status ok';
    const tk = localStorage.getItem('sd_token'), ct = localStorage.getItem('sd_conta');
    if (tk && ct) { G.token = tk; G.conta = ct; G.admin = !!localStorage.getItem('sd_admin') && ehContaAdmin(ct); try { await mostrarSlots(); return; } catch (e) { G.token = null; G.conta = null; localStorage.removeItem('sd_token'); } }
    if (ct) $('login-conta').value = ct;
  } catch (e) { st.textContent = 'Servidor indisponível — jogue offline (saves ficam neste navegador).'; st.className = 'status erro'; $('form-login').classList.add('oculto'); }
}
function salvarLocal() { if (!G.p) return; try { localStorage.setItem(chaveLocal(G.slot), JSON.stringify(G.p.d)); } catch (e) { } }
let salvando = false;
async function salvar(silencioso) {
  if (!G.p) return; const d = G.p.d; d.salvoEm = Date.now();
  salvarLocal();
  if (!G.offline && G.token && !salvando) {
    salvando = true;
    try { await api('POST', '/save/' + G.slot, d); if (!silencioso) notificarCurto('Jogo salvo no servidor ✔', '#7fe07f'); }
    catch (e) { if (!silencioso) notificarCurto('Falha ao salvar no servidor — salvo localmente', '#ff8080'); if (e.status === 401) { G.token = null; } }
    finally { salvando = false; }
  } else if (!silencioso) notificarCurto('Jogo salvo ✔', '#7fe07f');
}
async function listarSaves() {
  const out = [null, null, null];
  if (!G.offline && G.token) { const j = await api('GET', '/saves'); return j.slots; }
  for (let i = 1; i <= 3; i++) { try { const s = localStorage.getItem(chaveLocal(i)); if (s) { const d = JSON.parse(s); out[i - 1] = resumoSave(d); } } catch (e) { } }
  return out;
}
// Torre: instância solo (só sua) ou da equipe (mesmo andar para todo o grupo)
function chaveTorre() { const a = G.torreAndar || 1; return G.torreModo === 'equipe' && MP.ativo && MP.grupo ? `torre:${MP.grupo}:${a}` : `torre:${MP.id}:${a}`; }
function resumoSave(d) { return { nome: d.nome, classe: d.classe, gen: d.gen, nivel: d.nivel, zona: d.zonaAtual, tempo: d.tempoJogo, salvoEm: d.salvoEm }; }
async function carregarSave(slot) {
  if (!G.offline && G.token) {
    const remoto = await api('GET', '/save/' + slot);
    let local = null; try { local = JSON.parse(localStorage.getItem(chaveLocal(slot)) || 'null'); } catch (e) { }
    return local && local.salvoEm > (remoto.salvoEm || 0) + 5000 ? local : remoto;
  }
  return JSON.parse(localStorage.getItem(chaveLocal(slot)));
}

/* ---------- Telas de título ---------- */
function ligarTitulo() {
  $('form-login').onsubmit = async ev => {
    ev.preventDefault(); SFX.init();
    const conta = $('login-conta').value.trim().toLowerCase(), senha = $('login-senha').value;
    if (!/^[a-z0-9_]{3,20}$/.test(conta)) return alert('Nome da conta: 3 a 20 letras, números ou _ (sem espaços).');
    if (senha.length < 4) return alert('A senha precisa ter pelo menos 4 caracteres.');
    try {
      const j = await api('POST', '/login', { conta, senha });
      G.token = j.token; G.conta = conta; G.offline = false; G.admin = !!j.admin && ehContaAdmin(conta); localStorage.setItem('sd_admin', j.admin ? '1' : '');
      localStorage.setItem('sd_token', j.token); localStorage.setItem('sd_conta', conta);
      if (j.criada) notificar('Conta criada!', 'Bem-vindo(a), Portador(a) ' + conta, 'missao');
      await mostrarSlots();
    } catch (e) { alert(e.message); }
  };
  $('btn-offline').onclick = () => { SFX.init(); G.offline = true; G.conta = null; G.token = null; G.admin = false; mostrarSlots(); };
  $('btn-sair-conta').onclick = () => { localStorage.removeItem('sd_token'); G.token = null; G.conta = null; G.offline = false; $('painel-slots').classList.add('oculto'); $('painel-login').classList.remove('oculto'); verificarServidor(); };
  $('btn-ranking').onclick = mostrarRanking;
  $('btn-opcoes-titulo').onclick = () => { abrirModalTitulo('Opções', htmlOpcoes()); ligarOpcoes(); };
  $('cri-voltar').onclick = () => { $('tela-criacao').classList.add('oculto'); $('tela-titulo').classList.remove('oculto'); animarFundoTitulo(); };
  $('cri-aleatorio').onclick = criacaoAleatoria;
  ligarCriacao();
  $('cri-comecar').onclick = () => {
    const nome = $('cri-nome').value.trim();
    if (nome.length < 2) { $('cri-nome').focus(); $('cri-nome').placeholder = 'Digite um nome (mín. 2 letras)'; return; }
    const d = novoPersonagem(nome.slice(0, 16), CRI.gen, CRI.classe, Object.assign({}, CRI.v));
    G.slot = CRI.slot; entrarNoJogo(d, true);
  };
  const iniciarSomTitulo = () => { SFX.init(); if (G.estado !== 'jogo' && !SFX.faixa) SFX.musicaZona('titulo'); };
  document.addEventListener('pointerdown', iniciarSomTitulo); document.addEventListener('keydown', iniciarSomTitulo);
}
function abrirModalTitulo(titulo, html) {
  $('janela').classList.remove('oculto'); $('janela-fundo').classList.remove('oculto');
  $('janela-titulo').textContent = titulo; $('janela-corpo').innerHTML = html; $('janela').style.width = 'min(620px, 96vw)';
  G.janelaTitulo = true;
}
const fecharOriginal = () => { $('janela').classList.add('oculto'); $('janela-fundo').classList.add('oculto'); };
/* ---------- Escolha de canal (servidor) na tela inicial ---------- */
async function mostrarCanais() {
  const el = $('canais'); if (!el) return;
  if (G.offline) { el.innerHTML = '<div class="txt2">Modo offline: você joga sozinho(a). Entre com uma conta para jogar com amigos.</div>'; return; }
  G.canal = G.canal || localStorage.getItem('sd_canal') || 'Lúmen 1';
  let canais = [];
  try { canais = (await (await fetch(SERVIDOR + '/api/canais')).json()).canais || []; } catch (e) { }
  if (!canais.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="canais-t">🌐 Escolha o servidor (canal)</div><div class="canais-l">${canais.map(c => `<button class="canal ${c.nome === G.canal ? 'sel' : ''} ${c.online >= c.max ? 'cheio' : ''}" data-canal="${U.esc(c.nome)}"><b>${U.esc(c.nome)}</b><small>${c.online}/${c.max} online${c.online >= c.max ? ' · cheio' : ''}</small><i style="width:${Math.min(100, c.online / c.max * 100)}%"></i></button>`).join('')}</div><div class="txt2">Amigos no mesmo canal se encontram nos mapas e podem formar grupo.</div>`;
  el.querySelectorAll('[data-canal]').forEach(b => b.onclick = () => { G.canal = b.dataset.canal; try { localStorage.setItem('sd_canal', G.canal); } catch (e) { } SFX.tocar('clique'); mostrarCanais(); });
}
async function mostrarSlots() {
  $('painel-login').classList.add('oculto'); $('painel-slots').classList.remove('oculto');
  $('conta-nome').textContent = G.offline ? 'Modo offline (este navegador)' : 'Conta: ' + G.conta;
  $('btn-ranking').classList.toggle('oculto', G.offline);
  mostrarCanais();
  const slots = await listarSaves();
  $('lista-slots').innerHTML = slots.map((s, i) => s ? `<div class="slot"><div class="slot-icone">${CLASSES[s.classe] ? CLASSES[s.classe].icone : '❔'}</div><div class="slot-info"><div class="slot-nome">${U.esc(s.nome)}</div><div class="slot-det">${CLASSES[s.classe] ? CLASSES[s.classe].nome[s.gen] : ''} · Nível ${s.nivel} · ${ZONA(s.zona) ? ZONA(s.zona).nome : ''} · ${U.tempo(s.tempo || 0)}</div></div><button class="btn btn-ouro btn-p" data-jogar="${i + 1}">Jogar</button><button class="btn btn-perigo btn-p" data-apagar="${i + 1}" title="Apagar">🗑</button></div>`
    : `<div class="slot vazio" data-novo="${i + 1}">+ Novo personagem (espaço ${i + 1})</div>`).join('');
  document.querySelectorAll('[data-novo]').forEach(b => b.onclick = () => { SFX.init(); abrirCriacao(+b.dataset.novo); });
  document.querySelectorAll('[data-jogar]').forEach(b => b.onclick = async () => {
    SFX.init(); const slot = +b.dataset.jogar;
    try { const d = await carregarSave(slot); if (!d) throw new Error('Save vazio'); G.slot = slot; entrarNoJogo(corrigirSave(d), false); } catch (e) { alert('Não foi possível carregar: ' + e.message); }
  });
  document.querySelectorAll('[data-apagar]').forEach(b => b.onclick = async () => {
    const slot = +b.dataset.apagar; if (!confirm('Apagar este personagem para sempre?')) return;
    try { if (!G.offline && G.token) await api('DELETE', '/save/' + slot); localStorage.removeItem(chaveLocal(slot)); } catch (e) { alert(e.message); }
    mostrarSlots();
  });
}
async function mostrarRanking(tipo) {
  tipo = typeof tipo === 'string' ? tipo : 'nivel';
  try {
    const j = await api('GET', '/ranking?tipo=' + tipo);
    const col = tipo === 'conquistas' ? ['Pontos', r => U.fmt(r.pontos || 0)] : tipo === 'torre' ? ['Torre', r => 'Andar ' + (r.torre || 0)] : ['Chefes', r => r.chefes];
    abrirModalTitulo('🏆 Ranking do Servidor', `<div class="rank-abas">${[['nivel', '⭐ Nível'], ['conquistas', '🏆 Conquistas'], ['torre', '🗼 Torre']].map(([k, n]) => `<button class="btn ${k === tipo ? 'btn-ouro' : 'btn-p'}" data-rk="${k}">${n}</button>`).join('')}</div><table class="rank"><tr><th>#</th><th>Herói</th><th>Classe</th><th>Nível</th><th>${col[0]}</th><th>Conta</th></tr>${j.ranking.map((r, i) => `<tr><td>${i + 1}</td><td>${U.esc(r.nome)}</td><td>${CLASSES[r.classe] ? CLASSES[r.classe].icone + ' ' + CLASSES[r.classe].nome[r.gen || 'm'] : ''}</td><td>${r.nivel}</td><td>${col[1](r)}</td><td class="txt2">${U.esc(r.conta)}</td></tr>`).join('') || '<tr><td colspan=6 class="txt2">Ainda não há heróis.</td></tr>'}</table>`);
    document.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => mostrarRanking(b.dataset.rk));
  } catch (e) { alert(e.message); }
}

function entrarNoJogo(d, novo) {
  if (G.janelaTitulo) { fecharOriginal(); G.janelaTitulo = false; }
  $('tela-titulo').classList.add('oculto'); $('tela-criacao').classList.add('oculto'); $('hud').classList.remove('oculto');
  G.p = criarJogador(d); G.estado = 'jogo'; G.pesadeloAtivo = false; G.janela = null;
  SFX.init();
  const destino = d.zonaAtual && d.zonas[d.zonaAtual] ? d.zonaAtual : 'vila';
  G.zona = null; $('skills').innerHTML = ''; viajar(destino, true);
  montarHUD();
  if (!G.offline && G.token) MP.conectar(G.canal || localStorage.getItem('sd_canal') || 'Lúmen 1');
  if (d.avisoArma) { const n = d.avisoArma; delete d.avisoArma; setTimeout(() => notificar('Arma de outra classe', `${n} voltou para a mochila: sua classe só pode usar ${CLASSES[d.classe].armas.map(t => ARMAS[t].nome).join(' ou ')}.`, 'item'), 1500); }
  if (novo) {
    setTimeout(() => banner('Lúmen', 'A última luz do mundo', 'zona'), 200);
    G.p.d.tutorial = {}; tourQuandoPronto(iniciarTutorial); // primeiro o tour guiado pela interface, depois os primeiros passos
  }
  if (!G.offline && G.token) api('POST', '/online', {}).catch(() => { });
  passeDe(d); setTimeout(atualizarBotaoPasse, 500); montarTrilho(); checarConquistas(true); carregarEventos(); mostrarBotaoAdmin(); if (!G.offline && G.token) setTimeout(buscarPresentes, 3500);
  if (!novo && passeAtivo()) setTimeout(() => { if (G.estado === 'jogo' && G.p && !G.janela && !G.cine && !G.p.morto) abrirJanela('passe'); }, 1600); if (!G.offline && G.token) setTimeout(buscarEntregasCraw, 3000);
  clearInterval(G.pingIv); G.pingIv = setInterval(() => { if (G.estado === 'jogo' && !G.offline && G.token) api('POST', '/online', {}).catch(() => { }); }, 60000);
}
function sairParaTitulo() {
  MP.desconectar();
  G.estado = 'titulo'; G.janela = null; SFX.abafar(0); SFX.musicaZona('titulo');
  $('janela').classList.add('oculto'); $('janela-fundo').classList.add('oculto');
  $('hud').classList.add('oculto'); $('tela-titulo').classList.remove('oculto');
  G.p = null; animarFundoTitulo(); mostrarSlots();
}

/* fecha modais da tela de título também */
$('janela-fechar').addEventListener('click', () => { if (G.janelaTitulo) { fecharOriginal(); G.janelaTitulo = false; } });
$('janela-fundo').addEventListener('click', () => { if (G.janelaTitulo) { fecharOriginal(); G.janelaTitulo = false; } });

iniciar();

// ===== Moldura dourada da tela de abertura (segue o tamanho do painel) =====
function molduraAbertura() {
  const svg = document.getElementById('ab-moldura'); if (!svg) return;
  const caixa = svg.parentElement;
  const desenha = () => {
    const W = caixa.clientWidth, H = caixa.clientHeight; if (!W || !H) return;
    const k = W / 488, b = 32 * k;
    const oct = (i) => { const bb = Math.max(2, b - i * 0.42); return `M${bb + i},${i} H${W - bb - i} L${W - i},${bb + i} V${H - bb - i} L${W - bb - i},${H - i} H${bb + i} L${i},${H - bb - i} V${bb + i} Z`; };
    const cx = W / 2, dy = H - 2 * k, dw = 11 * k, dh = 8 * k;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<defs>
      <linearGradient id="abFundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1020"/><stop offset=".55" stop-color="#20111c"/><stop offset="1" stop-color="#33171d"/></linearGradient>
      <radialGradient id="abLuz" cx=".5" cy="0" r=".7"><stop offset="0" stop-color="rgba(255,170,80,.16)"/><stop offset="1" stop-color="rgba(255,170,80,0)"/></radialGradient>
      <linearGradient id="abOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7b0"/><stop offset=".35" stop-color="#e8a858"/><stop offset=".7" stop-color="#c47a38"/><stop offset="1" stop-color="#e89a50"/></linearGradient>
      <filter id="abBrilho" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${3.2 * k}"/></filter>
    </defs>
    <path d="${oct(1.5 * k)}" fill="none" stroke="#ffb060" stroke-width="${5 * k}" opacity=".55" filter="url(#abBrilho)"/>
    <path d="${oct(2 * k)}" fill="url(#abFundo)"/>
    <path d="${oct(2 * k)}" fill="url(#abLuz)"/>
    <path d="${oct(2 * k)}" fill="none" stroke="url(#abOuro)" stroke-width="${3.6 * k}"/>
    <path d="${oct(5.2 * k)}" fill="none" stroke="#1a0606" stroke-width="${2.2 * k}" opacity=".9"/>
    <path d="${oct(8.2 * k)}" fill="none" stroke="#8a5040" stroke-width="${1.1 * k}" opacity=".75"/>
    <g filter="url(#abBrilho)" opacity=".8"><path d="M${cx},${dy - dh} L${cx + dw},${dy} L${cx},${dy + dh} L${cx - dw},${dy} Z" fill="#ffb050"/></g>
    <path d="M${cx},${dy - dh} L${cx + dw},${dy} L${cx},${dy + dh} L${cx - dw},${dy} Z" fill="url(#abOuro)" stroke="#5a2a0a" stroke-width="${0.8 * k}"/>
    <path d="M${cx},${dy - dh * .45} L${cx + dw * .45},${dy} L${cx},${dy + dh * .45} L${cx - dw * .45},${dy} Z" fill="#fff0c0" opacity=".85"/>
    <path d="M${cx - dw - 22 * k},${dy} H${cx - dw - 2 * k} M${cx + dw + 2 * k},${dy} H${cx + dw + 22 * k}" stroke="url(#abOuro)" stroke-width="${1.4 * k}"/>`;
  };
  desenha();
  if (window.ResizeObserver) new ResizeObserver(desenha).observe(caixa); else addEventListener('resize', desenha);
}

/* ===== Tela de carregamento do Eclipse =====
   mostrarCarregamento(nome, sub) abre a tela; progressoCarregamento(0..1, status) avança; fecharCarregamento() some. */
const CAR = { el: null, brasas: [], raf: 0, alvo: 0, atual: 0, dicaT: 0 };
const CAR_DICAS = [
  'O 3º golpe seguido é um golpe final: ele quebra a postura dos chefes.',
  'Refine sua arma até +7, +10 e +12 para despertar auras cada vez mais poderosas.',
  'Com todos os itens em +12, a aura rubro-negra do Eclipse envolve o herói.',
  'O Chefe Mundial aparece a cada 2 horas. Junte heróis: cada um aumenta a recompensa.',
  'Role (Espaço) atravessa ataques: use no momento exato do golpe.',
  'Na mina, a picareta substitui sua arma. Cristais raros brilham mais forte.',
  'Varkhos devora a luz: quando o núcleo solar no peito dele brilhar, afaste-se.',
];
function _carMontar() {
  if (CAR.el) return CAR.el;
  const d = document.createElement('div'); d.id = 'carregamento';
  d.innerHTML = `<div class="car-fundo"></div><canvas class="car-brasas"></canvas><div class="car-vinheta"></div>
  <div class="car-centro">
    <div class="car-eclipse"><div class="halo"></div><div class="coroa c2"></div><div class="coroa"></div><div class="lua"></div>
      <svg class="anel" viewBox="0 0 258 258"><defs><linearGradient id="carGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset="1" stop-color="#ff8a20"/></linearGradient></defs>
        <circle class="trilho" cx="129" cy="129" r="124"/><circle class="prog" cx="129" cy="129" r="124" stroke-dasharray="779" stroke-dashoffset="779"/></svg>
      <div class="diamante"></div><div class="pct">0%</div></div>
    <h1 class="car-logo">ECLIPSE</h1><div class="car-sep"></div>
    <div class="car-zona"></div><div class="car-sub"></div><div class="car-status"></div>
  </div>
  <div class="car-dica"><b>DICA</b><span></span></div>`;
  document.body.appendChild(d); CAR.el = d; return d;
}
function _carBrasas() {
  const cv = CAR.el.querySelector('canvas'), x = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
  if (CAR.brasas.length === 0) for (let i = 0; i < 70; i++) CAR.brasas.push({ x: Math.random() * W, y: Math.random() * H, v: 15 + Math.random() * 45, r: 0.6 + Math.random() * 2.2, f: Math.random() * 6, a: 0.3 + Math.random() * 0.6 });
  let t0 = performance.now();
  const passo = (t) => {
    const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const b of CAR.brasas) {
      b.y -= b.v * dt; b.x += Math.sin(t / 900 + b.f) * 12 * dt; if (b.y < -10) { b.y = H + 10; b.x = Math.random() * W; }
      const g = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 4); g.addColorStop(0, `rgba(255,200,110,${b.a})`); g.addColorStop(1, 'rgba(255,90,20,0)');
      x.fillStyle = g; x.beginPath(); x.arc(b.x, b.y, b.r * 4, 0, 6.283); x.fill();
    }
    // progresso suave
    CAR.atual += (CAR.alvo - CAR.atual) * Math.min(1, dt * 6);
    const p = CAR.atual, el = CAR.el;
    el.querySelector('.prog').setAttribute('stroke-dashoffset', 779 * (1 - p));
    const a = -Math.PI / 2 + p * Math.PI * 2, R = 124 / 258 * 258 - 0; // raio do anel em px (o SVG tem 258px)
    el.querySelector('.diamante').style.transform = `translate(${Math.cos(a) * R}px, ${Math.sin(a) * R}px)`;
    el.querySelector('.pct').textContent = Math.round(p * 100) + '%';
    if ((CAR.dicaT -= dt) <= 0) { CAR.dicaT = 5; el.querySelector('.car-dica span').textContent = CAR_DICAS[(Math.random() * CAR_DICAS.length) | 0]; }
    CAR.raf = requestAnimationFrame(passo);
  };
  cancelAnimationFrame(CAR.raf); CAR.raf = requestAnimationFrame(passo);
}
function mostrarCarregamento(nome, sub) {
  const el = _carMontar(); CAR.alvo = 0; CAR.atual = 0; CAR.dicaT = 0;
  el.querySelector('.car-zona').textContent = nome || ''; el.querySelector('.car-sub').textContent = sub || '';
  el.querySelector('.car-status').textContent = 'Abrindo o portal…';
  el.classList.add('on'); requestAnimationFrame(() => el.classList.add('vis')); _carBrasas();
}
function progressoCarregamento(p, status) { CAR.alvo = Math.max(CAR.alvo, Math.min(1, p)); if (status && CAR.el) CAR.el.querySelector('.car-status').textContent = status; }
function fecharCarregamento() {
  if (!CAR.el) return; CAR.alvo = 1; const el = CAR.el;
  setTimeout(() => { el.classList.remove('vis'); setTimeout(() => { el.classList.remove('on'); cancelAnimationFrame(CAR.raf); }, 460); }, 250);
}

/* liga a tela ao jogo: abre ao viajar e só fecha quando o mapa, os mobs, as imagens e (online) o servidor estiverem prontos */
function iniciarCarregamento(def) {
  const sub = def.segura ? 'Zona segura' : def.torre ? 'Torre' : def.nivel ? `Níveis ${def.nivel[0] + (G.pesadeloAtivo ? 15 : 0)} – ${def.nivel[1] + (G.pesadeloAtivo ? 15 : 0)}${G.pesadeloAtivo ? ' · Pesadelo' : ''}` : '';
  const ja = CAR.el && CAR.el.classList.contains('on');
  if (!ja) mostrarCarregamento(def.nome, sub);
  else { CAR.el.querySelector('.car-zona').textContent = def.nome; CAR.el.querySelector('.car-sub').textContent = sub; CAR.alvo = Math.min(CAR.alvo, 0.3); }
  G.carregando = { t0: performance.now(), id: (G.carregando ? G.carregando.id : 0) + 1 };
  if (G.p) G.p.iframes = Math.max(G.p.iframes || 0, 3);
}
function _imagensProntas() {
  const l = [];
  if (typeof VK_IMG !== 'undefined') l.push(VK_IMG);
  if (typeof IMG_AURA !== 'undefined') l.push(...Object.values(IMG_AURA));
  for (const im of document.images) l.push(im);
  return l.every(im => im.complete);
}
function acompanharCarregamento() {
  const C = G.carregando; if (!C) return; const meu = C.id;
  progressoCarregamento(0.35, 'Erguendo o terreno…');
  const passo = () => {
    if (!G.carregando || G.carregando.id !== meu) return; // outra viagem começou: ela assume
    const dt = performance.now() - C.t0, mpOk = !MP.ativo || MP.zonaPronta, img = _imagensProntas(), fontes = !document.fonts || document.fonts.status === 'loaded';
    let p = 0.35, st = 'Erguendo o terreno…';
    if (G.zona) { p = 0.55; st = 'Despertando as criaturas…'; }
    if (img && fontes) { p = 0.72; st = 'Acendendo as tochas…'; }
    if (img && fontes && mpOk) { p = 0.9; st = MP.ativo ? 'Chamando os outros heróis…' : 'Quase lá…'; }
    progressoCarregamento(p, st);
    const pronto = img && fontes && mpOk && dt > 1100;
    if (pronto || dt > 6500) {
      progressoCarregamento(1, 'Pronto!'); G.carregando = null;
      if (G.p) G.p.iframes = Math.max(G.p.iframes || 0, 1.2); // um respiro ao aparecer no mapa
      fecharCarregamento(); return;
    }
    setTimeout(passo, 120);
  };
  setTimeout(passo, 120);
}
