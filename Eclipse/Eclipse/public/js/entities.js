'use strict';
/* ===================== ENTIDADES: jogador, combate, habilidades, inimigos, chefes ===================== */

/* ---------- Jogador ---------- */
function criarJogador(d) {
  const p = { d, x: 0, y: 0, raio: 13, voa: false, ang: 0, passo: 0, movendo: false, hp: 1, mana: 1, escudo: 0,
    cds: {}, buffs: {}, atkCd: 0, atkAnim: 0, atkDur: 0.25, esqCd: 0, iframes: 0, potCd: 0, flash: 0,
    dash: null, rola: null, morto: false, contAtq: 0, barreiraT: 0, renascerCd: 0, combateT: 99, venenoP: null,
    dashCargas: 2, dashMax: 2, dashRec: 0, combo: 0, comboVis: 0, ultimoAtq: -9, aurora: 0, fantasmas: [], velCapa: 0, foco: 0 };
  recalc(p); p.hp = p.s.vidaMax; p.mana = p.s.manaMax;
  return p;
}
function recalc(p) {
  const velhaVida = p.s ? p.s.vidaMax : 0;
  p.s = calcStats(p.d);
  if (velhaVida) p.hp = Math.min(p.s.vidaMax, p.hp + Math.max(0, p.s.vidaMax - velhaVida));
  p.hp = Math.min(p.hp, p.s.vidaMax); p.mana = Math.min(p.mana, p.s.manaMax);
}

function atualizarJogador(dt) {
  const p = G.p, s = p.s;
  if (p.morto) return;
  for (const k in p.cds) if (p.cds[k] > 0) p.cds[k] -= dt;
  p.atkCd -= dt; p.esqCd -= dt; p.iframes -= dt; p.combateT = (p.combateT || 0) + dt;
  atualizarMontaria(p, dt);
  if (p.dashCargas < p.dashMax) { p.dashRec += dt / (1.25 * p.s.esquivaMult); if (p.dashRec >= 1) { p.dashRec = 0; p.dashCargas++; } }
  for (const f of p.fantasmas) f.a -= dt * 3; p.fantasmas = p.fantasmas.filter(f => f.a > 0);
  if (p.buffs.aurora) { p.hp = Math.min(p.s.vidaMax, p.hp + p.s.vidaMax * 0.02 * dt); if (Math.random() < 0.4) particula(p.x + U.rand(-16, 16), p.y, { z: U.rand(0, 40), vx: 0, vy: 0, vz: U.rand(30, 70), grav: -10, cor: '#ffd070', vida: 0.8, tam: 2, brilho: true }); } p.potCd -= dt; autoPocao(p); p.flash -= dt; p.renascerCd -= dt; p.combateT += dt;
  if (p.atkAnim > 0) p.atkAnim = Math.max(0, p.atkAnim - dt / p.atkDur);
  for (const k in p.buffs) { p.buffs[k].t -= dt; if (p.buffs[k].t <= 0) delete p.buffs[k]; }
  // regeneração
  const segura = G.zona.def.segura;
  p.hp = Math.min(s.vidaMax, p.hp + (s.regenVida + (segura ? s.vidaMax * 0.08 : 0) + (p.combateT > 5 ? s.vidaMax * 0.01 : 0) + (p.regenPot > 0 ? s.vidaMax * 0.04 : 0)) * dt);
  if (p.regenPot > 0) p.regenPot -= dt;
  p.mana = Math.min(s.manaMax, p.mana + (s.regenMana + (segura ? s.manaMax * 0.1 : 0)) * dt);
  if (s.barreira) { p.barreiraT -= dt; if (p.barreiraT <= 0) { p.barreiraT = 10; p.escudo = Math.max(p.escudo, s.vidaMax * s.barreira); } }
  if (p.venenoP) { p.venenoP.t -= dt; p.venenoP.tick -= dt; if (p.venenoP.tick <= 0) { p.venenoP.tick = 0.5; aplicarDanoDireto(p.venenoP.dps * 0.5, '#9be04a'); } if (p.venenoP.t <= 0) p.venenoP = null; }
  p.ang = U.ang(p.x, p.y - 20, G.mouse.wx, G.mouse.wy);
  if (!p.movendo && (G.mouse.esq || G.mouse.dir || G.tempo - (p.ultimoAtq || -9) < 0.7 || p.angVis == null)) p.angVis = p.ang;
  // movimento
  let mx = 0, my = 0;
  if (G.teclas.KeyW || G.teclas.ArrowUp) my -= 1; if (G.teclas.KeyS || G.teclas.ArrowDown) my += 1;
  if (G.teclas.KeyA || G.teclas.ArrowLeft) mx -= 1; if (G.teclas.KeyD || G.teclas.ArrowRight) mx += 1;
  if (G.eixo && (G.eixo.x || G.eixo.y)) { mx = G.eixo.x; my = G.eixo.y; } // analógico virtual do celular
  let ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; } else if (ml) { const k = Math.max(0.55, ml); mx = mx / ml * k; my = my / ml * k; ml = 1; }
  // caça automática: sem teclas apertadas, anda sozinho até o monstro mais próximo dentro do alcance de visão
  p.cacando = null;
  if (!ml && (G.opcoes.auto || 0) && !p.retorno && !p.dash && !p.rola && !G.mouse.esq) {
    const v = perseguicaoAuto(p, dt); if (v) { mx = v.x; my = v.y; ml = 1; }
  }
  p.movendo = false;
  if (p.dash) {
    const dd = p.dash; const passo = Math.min(dt, dd.t); dd.t -= dt;
    const bloq = mover(p, dd.vx * passo, dd.vy * passo);
    p.iframes = Math.max(p.iframes, 0.05);
    for (const e of G.inimigos) if (!e.morto && !dd.atingidos.has(e) && U.dist(p.x, p.y, e.x, e.y) < e.raio + 34) { dd.atingidos.add(e); dd.onTocar(e); }
    if (Math.random() < 0.6) particula(p.x, p.y, { z: 10, vx: 0, vy: 0, vz: 10, grav: 0, cor: dd.cor || '#fff', vida: 0.35, tam: 4 });
    if (dd.t <= 0 || bloq) { p.dash = null; }
  } else if (p.rola) {
    const r = p.rola; r.t -= dt; r.dur += dt; mover(p, r.vx * dt, r.vy * dt); p.passo += dt * 20; p.movendo = true;
    if (r.dur - (r.ultFant || 0) > 0.035) { r.ultFant = r.dur; p.fantasmas.push({ x: p.x, y: p.y, ang: p.ang, passo: p.passo, a: 0.9 }); }
    if (G.p.s.efeitos.andarilho && Math.random() < 0.5) criarEfeito({ tipo: 'chama', x: p.x, y: p.y, r: 26, dur: 2.5, dono: 'p', tick: 0 });
    if (r.t <= 0) p.rola = null;
  } else if (ml) {
    let vel = s.velocidade * (p.buffs.veu ? 1.4 : 1) * (p.buffs.lento ? 0.6 : 1) * (p.buffs.tempestade ? 0.6 : 1);
    if (p.buffs.aurora) vel *= 1.15;
    if (p.montado) vel *= 1 + VEL_MONTARIA;
    p.tutMov = (p.tutMov || 0) + dt;
    const fasePasso = Math.floor(p.passo / Math.PI);
    if (fasePasso !== p.fasePassoAnt) { p.fasePassoAnt = fasePasso; somPasso(p); }
    mover(p, mx * vel * dt, my * vel * dt); p.movendo = true;
    // para onde o corpo olha: mira se estiver atacando, senão a direção do movimento
    const mirando = G.mouse.esq || G.mouse.dir || G.tempo - (p.ultimoAtq || -9) < 0.7 || (p.alvoAuto && (G.opcoes.auto || 0));
    p.angVis = mirando ? p.ang : Math.atan2(my, mx);
    // andando para trás enquanto mira: as pernas tocam ao contrário (passo de costas)
    const deCostas = mx * Math.cos(p.angVis) + my * Math.sin(p.angVis) < -0.3;
    p.passo += dt * vel / 22 * (deCostas ? -1 : 1);
  }
  p.velCapa += ((p.movendo ? (mx || 0) * Math.sign(Math.cos(p.ang) || 1) : 0) - p.velCapa) * Math.min(1, dt * 6);
  p.dirMov = ml && !p.cacando ? { x: mx, y: my } : null;
  // retorno à cidade (canalização)
  if (p.retorno) {
    if ((ml && !p.cacando) || p.dash || p.rola || G.mouse.esq) { cancelarRetorno('Retorno cancelado: você se moveu'); }
    else {
      p.retorno.t += dt;
      if (Math.random() < 0.7) { const a = Math.random() * 6.28, r = U.rand(30, 60); particula(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.5, { z: 2, vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 20, vz: U.rand(60, 120), grav: -30, cor: '#c8a0ff', vida: 0.8, tam: 2.2, brilho: true }); }
      if (p.retorno.t >= p.retorno.dur) { p.retorno = null; SFX.tocar('portal'); viajar('vila'); notificarCurto('Bem-vindo(a) de volta a Lúmen', '#ffe9a0'); return; }
    }
  }
  // ataque básico
  const modoAuto = p.retorno ? 0 : (G.opcoes.auto || 0);
  if (naMina()) { /* sem combate na mina */ }
  else if (modoAuto && !G.mouse.esq && !p.dash && !p.rola) combateAutomatico(p, modoAuto);
  else if (G.mouse.esq && p.atkCd <= 0 && !p.dash && !p.rola) atacarBasico();
  if (G.mouse.dir) usarSkill(0);
  // buffs contínuos
  if (p.buffs.laminas) atualizarLaminas(dt);
  if (p.buffs.tempestade) { const b = p.buffs.tempestade; b.tick -= dt; if (b.tick <= 0) { b.tick = 0.16; SFX.tocar('flecha'); for (let i = -2; i <= 2; i++) dispararFlecha(p.ang + i * 0.13 + U.rand(-0.04, 0.04), b.dano, { skill: true, semProc: i !== 0 }); } }
  // coletar drops
  coletarDrops(dt);
  // saídas
  for (const sd of G.zona.saidas) if (p.x > sd.x1 && p.x < sd.x2 && p.y > sd.y1 && p.y < sd.y2) { viajar(sd.destino); return; }
}

function superficie(x, y) {
  const z = G.zona, k = Math.floor(y / TILE) * z.w + Math.floor(x / TILE), est = z.def.estilo;
  if (est === 'grama') return z.chao[k] ? 'pedra' : 'grama';
  if (est === 'terra') return z.chao[k] ? 'terra' : 'grama';
  return { neve: 'neve', lama: 'lama', pedra: 'pedra', cinza: 'cinza', marmore: 'marmore' }[est] || 'grama';
}
const COR_POEIRA = { grama: 'rgba(120,140,90,0.5)', terra: 'rgba(130,110,80,0.6)', neve: 'rgba(240,248,255,0.85)', lama: 'rgba(70,80,40,0.7)', pedra: 'rgba(140,130,150,0.45)', cinza: 'rgba(150,100,190,0.5)', marmore: 'rgba(255,240,200,0.5)' };
function somPasso(p) {
  const sup = superficie(p.x, p.y); SFX.tocar('passo', sup);
  const n = sup === 'neve' || sup === 'lama' ? 3 : 1;
  for (let i = 0; i < n; i++) particula(p.x + U.rand(-6, 6), p.y, { z: 2, vx: U.rand(-25, 25), vy: U.rand(-8, 8), vz: U.rand(15, 45), grav: 120, cor: COR_POEIRA[sup], vida: 0.45, tam: sup === 'neve' ? 3.5 : 2.6, fumaca: sup !== 'neve' && sup !== 'lama', cresce: 6 });
}

/* ---------- Voltar à cidade (tecla H) ---------- */
function iniciarRetorno() {
  const p = G.p; if (!p || p.morto) return;
  if (G.zona.def.segura) { notificarCurto('Você já está em Lúmen', '#ffe9a0'); return; }
  if (p.retorno) { cancelarRetorno('Retorno cancelado'); return; }
  p.retorno = { t: 0, dur: G.chefe && !G.chefe.morto ? 4 : 2.5 };
  G.mouse.esq = false; SFX.tocar('portal');
  criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 70, r1: 10, dur: 0.6, cor: '#c8a0ff' });
  notificarCurto('Voltando para Lúmen… fique parado(a)', '#c8a0ff');
}
function cancelarRetorno(msg) { const p = G.p; if (!p || !p.retorno) return; p.retorno = null; notificarCurto(msg, '#ff9a8a'); SFX.tocar('erro'); }

/* ---------- Ataque automático ----------
   modo 1: ataca sozinho o inimigo mais próximo · modo 2: também usa as habilidades */
function alvoAutomatico(p) {
  const a = p.s.arma, alcance = a.tipo === 'melee' ? a.alcance + 45 : Math.min(a.alcance * 0.85, 480);
  let alvo = null, md = 1e9;
  for (const e of G.inimigos) {
    if (e.morto || (e.def.ai === 'dummy' && !G.zona.def.segura)) continue;
    const d = U.dist(p.x, p.y, e.x, e.y) - e.raio;
    if (d > alcance || d >= md) continue;
    if (a.tipo !== 'melee' && !linhaLivre(G.zona, p.x, p.y, e.x, e.y)) continue;
    md = d; alvo = e;
  }
  return alvo;
}
function combateAutomatico(p, modo) {
  const alvo = alvoAutomatico(p); p.alvoAuto = alvo;
  if (!alvo) return;
  p.ang = U.ang(p.x, p.y - 20, alvo.x, alvo.y - 20); p.angVis = p.ang;
  if (modo >= 2) {
    const cl = CLASSES[p.d.classe];
    for (let i = cl.skills.length - 1; i >= 0; i--) {
      const id = cl.skills[i], r = p.d.skills[id]; if (!r || (p.cds[id] || 0) > 0) continue;
      const sk = SKILLS[id], custo = custoMana(sk, p.d.nivel);
      if (p.mana - custo < p.s.manaMax * 0.2 && !sk.ult) continue;
      if (p.mana < custo) continue;
      if (id === 'grito' && p.hp > p.s.vidaMax * 0.85 && !alvo.elite && !alvo.chefe) continue;
      const mx = G.mouse.wx, my = G.mouse.wy; G.mouse.wx = alvo.x; G.mouse.wy = alvo.y - 20;
      usarSkill(i); G.mouse.wx = mx; G.mouse.wy = my;
      if ((p.cds[id] || 0) > 0) return;
    }
  }
  if (p.atkCd <= 0) atacarBasico();
}
/* ---------- Caça automática (alcance de visão) ---------- */
const RAIO_CACA = [320, 460, 640];
function raioCaca() { return RAIO_CACA[G.opcoes.autoRaio != null ? G.opcoes.autoRaio : 1]; }
function alcanceParado(p) { const a = p.s.arma; return a.tipo === 'melee' ? a.alcance * 0.75 : Math.min(a.alcance * 0.7, 400); }
function perseguicaoAuto(p, dt) {
  const z = G.zona; if (!z || z.def.segura) return null;
  if (p.hp < p.s.vidaMax * 0.2) return null; // vida baixa: não sai correndo atrás de briga
  const R = raioCaca(), ign = p.ignorarCaca || (p.ignorarCaca = new Map());
  const valido = e => e && !e.morto && G.inimigos.includes(e) && !(ign.get(e) > G.tempo) && e.def.ai !== 'dummy';
  let alvo = p.alvoCaca;
  if (!valido(alvo) || U.dist(p.x, p.y, alvo.x, alvo.y) > R * 1.25) {
    alvo = null; let md = R;
    for (const e of G.inimigos) {
      if (!valido(e)) continue;
      const d = U.dist(p.x, p.y, e.x, e.y); if (d >= md) continue;
      if (!linhaLivre(z, p.x, p.y, e.x, e.y)) continue;
      md = d; alvo = e;
    }
    p.alvoCaca = alvo; p.cacaProg = null;
  }
  if (!alvo) return null;
  const d = U.dist(p.x, p.y, alvo.x, alvo.y) - (alvo.raio || 14);
  const precisaVisao = p.s.arma.tipo !== 'melee' && !linhaLivre(z, p.x, p.y - 20, alvo.x, alvo.y - 20);
  if (d <= alcanceParado(p) && !precisaVisao) { p.cacaProg = null; return null; }
  // travou numa parede? desiste desse alvo por alguns segundos
  const pr = p.cacaProg || (p.cacaProg = { t: 0, d });
  pr.t += dt; if (pr.t > 1.2) { if (pr.d - d < 12) { ign.set(alvo, G.tempo + 4); p.alvoCaca = null; p.cacaProg = null; return null; } pr.t = 0; pr.d = d; }
  p.cacando = alvo;
  const a = U.ang(p.x, p.y, alvo.x, alvo.y);
  return { x: Math.cos(a), y: Math.sin(a) };
}
function alternarAuto() {
  const o = G.opcoes; o.auto = ((o.auto || 0) + 1) % 3;
  try { localStorage.setItem('sd_opcoes', JSON.stringify(o)); } catch (e) { }
  notificarCurto(['Ataque automático DESLIGADO', 'Ataque automático LIGADO', 'Ataque + habilidades automáticos'][o.auto], o.auto ? '#8fe09a' : '#ff9a8a');
  SFX.tocar(o.auto ? 'equipar' : 'clique'); atualizarHUD(true);
}

/* ---------- Ataque básico ---------- */
function atacarBasico() {
  const p = G.p, s = p.s, a = s.arma; if (naMina()) { p.atkCd = 0.4; avisoMina(); return; } if (p.montado) desmontar();
  const intervalo = 0.62 / (a.vel * s.velAtqMult * (p.buffs.aurora ? 1.25 : 1));
  if (G.tempo - p.ultimoAtq > intervalo + 0.55) p.combo = 0;
  p.combo = (p.combo % 3) + 1; p.comboVis = p.combo; p.ultimoAtq = G.tempo;
  const final = p.combo === 3;
  p.atkCd = intervalo * (final ? 1.25 : 1); p.atkDur = Math.min(intervalo * 0.85, final ? 0.32 : 0.24); p.atkAnim = 1;
  p.contAtq++; p.combateT = 0;
  if (a.tipo === 'melee') {
    if (final) { const L = 34; if (!colide(G.zona, p.x + Math.cos(p.ang) * L, p.y + Math.sin(p.ang) * L, p.raio)) { p.dash = { vx: Math.cos(p.ang) * L / 0.08, vy: Math.sin(p.ang) * L / 0.08, t: 0.08, atingidos: new Set(), onTocar: () => { }, cor: '#ffffff' }; } }
    golpeMelee(final ? 1.6 : 1, final);
    if (s.eco && Math.random() < s.eco) G.agenda.push({ t: 0.12, fn: () => { if (!p.morto) { golpeMelee(0.8); texto(p.x, p.y - 60, 'Eco!', '#b0c0ff', 13); } } });
    if (s.efeitos.runas && p.contAtq % 4 === 0) criarProj({ x: p.x, y: p.y, vx: Math.cos(p.ang) * 650, vy: Math.sin(p.ang) * 650, raio: 26, tipo: 'lamina', cor: '#80d0ff', perfura: 99, vida: 0.7, mult: 1.2, semProc: true, luz: true });
  } else if (final) {
    SFX.tocar(s.armaTipo === 'cajado' ? 'orbe' : 'flecha'); SFX.tocar('raio');
    criarProj({ x: p.x + Math.cos(p.ang) * 20, y: p.y + Math.sin(p.ang) * 20, vx: Math.cos(p.ang) * 900, vy: Math.sin(p.ang) * 900, raio: 11, tipo: s.armaTipo === 'cajado' ? 'orbe' : 'flechaGrande', cor: s.armaTipo === 'cajado' ? '#e0a0ff' : '#ffe080', vida: 0.8, mult: 1.6, perfura: 2, luz: true, postura: 2 });
  } else if (s.armaTipo === 'cajado') {
    SFX.tocar('orbe');
    const extra = (s.efeitos.orbesExtra ? 2 : 0) + (s.multiflecha && Math.random() < s.multiflecha ? 2 : 0);
    dispararOrbe(p.ang, 1);
    for (let i = 1; i <= extra / 2; i++) { dispararOrbe(p.ang + 0.18 * i, 0.7, true); dispararOrbe(p.ang - 0.18 * i, 0.7, true); }
  } else {
    SFX.tocar('flecha');
    dispararFlecha(p.ang, 1);
    if (s.multiflecha && Math.random() < s.multiflecha) { dispararFlecha(p.ang + 0.15, 0.7, { semProc: true }); dispararFlecha(p.ang - 0.15, 0.7, { semProc: true }); }
  }
}
function golpeMelee(mult, final) {
  const p = G.p, a = p.s.arma; SFX.tocar(final ? 'combo3' : 'golpe');
  const alc = a.alcance + (final ? 18 : 0), arco = a.arco + (final ? 0.5 : 0);
  criarEfeito({ tipo: 'corte', x: p.x, y: p.y - 22, ang: p.ang, arco, r: alc, dur: final ? 0.24 : 0.17, cor: p.buffs.aurora ? '#ffd070' : corDaArma(), inverso: p.combo === 1, grosso: final });
  let acertou = false;
  for (const e of G.inimigos) {
    if (e.morto) continue;
    const d = U.dist(p.x, p.y - 10, e.x, e.y - 10);
    if (d > alc + e.raio) continue;
    if (Math.abs(U.angDiff(p.ang, U.ang(p.x, p.y - 10, e.x, e.y - 10))) > arco / 2 + 0.25 && d > e.raio + 16) continue;
    golpe(e, mult, { kb: final ? 30 : 10, ang: p.ang, postura: final ? 2.2 : 1 }); acertou = true;
  }
  if (acertou) { G.cam.shake = Math.max(G.cam.shake, final ? 6 : 2.5); if (final) { G.hitstop = Math.max(G.hitstop, 0.07); criarEfeito({ tipo: 'anel', x: p.x + Math.cos(p.ang) * 40, y: p.y + Math.sin(p.ang) * 30, r0: 10, r1: 90, dur: 0.3, cor: corDaArma() }); } }
}
function corDaArma() { const it = G.p.d.equip.arma; return it && it.rar >= 2 ? RARIDADES[it.rar].cor : '#ffffff'; }
function dispararOrbe(ang, mult, semProc) {
  const p = G.p;
  criarProj({ x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, vx: Math.cos(ang) * p.s.arma.projVel, vy: Math.sin(ang) * p.s.arma.projVel, raio: 7, tipo: 'orbe', cor: corDaArma() === '#ffffff' ? '#b080ff' : corDaArma(), vida: 1.1, mult, semProc, luz: true });
}
function dispararFlecha(ang, mult, o = {}) {
  const p = G.p;
  criarProj(Object.assign({ x: p.x + Math.cos(ang) * 16, y: p.y + Math.sin(ang) * 16, vx: Math.cos(ang) * 780, vy: Math.sin(ang) * 780, raio: 6, tipo: 'flecha', cor: corDaArma() === '#ffffff' ? '#e0e0e0' : corDaArma(), vida: 0.85, mult, ricochete: p.s.efeitos.ricochete ? 2 : 0 }, o));
}

/* ---------- Dano do jogador ---------- */
function golpe(e, mult, o = {}) {
  const p = G.p, s = p.s;
  let d = s.dano * mult * U.rand(0.9, 1.1);
  if (o.skill) d *= 1 + s.skillPct;
  if (p.buffs.grito) d *= 1 + p.buffs.grito.v;
  if (p.buffs.aurora) d *= 1.35;
  if (s.furia) d *= 1 + s.furia * (p.hp / s.vidaMax < 0.4 ? 2 : 1);
  let crit = Math.random() < s.critPct;
  if (p.buffs.veuCrit && !o.dot) { crit = true; d *= 1 + p.buffs.veuCrit.v; delete p.buffs.veuCrit; }
  if (p.foco > 0 && !o.dot) { crit = true; p.foco--; d *= 1.3; }
  if (crit) d *= 1 + s.critDano;
  if (s.efeitos.execucao && e.hp / e.hpMax < 0.25) d *= 3;
  danificarInimigo(e, d, { crit, kb: o.kb, ang: o.ang, proc: !o.semProc, cor: o.cor, postura: (o.postura || 1) * (o.skill ? 1.3 : 1) });
  if (!o.dot) { p.aurora = Math.min(100, p.aurora + (crit ? 2.2 : 1.1) * (o.skill ? 0.7 : 1)); if (crit) G.hitstop = Math.max(G.hitstop, 0.035); }
  return d;
}

function danificarInimigo(e, d, o = {}) {
  if (e.morto) return;
  const p = G.p && G.p.remoto ? MP.pLocal : G.p, s = p.s;
  if (e.transicao > 0 || e.escudo) {
    if (!o.dot && (!e.imT || G.tempo - e.imT > 0.35)) { e.imT = G.tempo; texto(e.x, e.y - 60 * (e.def.escala || 1), e.escudo ? 'ESCUDO — destrua os Selos!' : 'IMUNE', '#ffd34a', 14); SFX.tocar('postura'); }
    return;
  }
  if (e.mod === 'blindado') d *= 0.6;
  if (e.quebrado > 0) d *= 1.5;
  if (!o.remotoDe) { d *= bonusRegiao() * (modTorreAtivo('vidro') ? 1.5 : 1); }
  d = Math.max(1, Math.round(d));
  if (!o.remotoDe && e.def.ai !== 'dummy' && G.p && !G.p.remoto) { const s0 = est(G.p.d); if (d > (s0.golpeMax || 0)) s0.golpeMax = d; }
  if (e.remoto) { MP.golpe(e, d, o); e.hp = Math.max(1, e.hp - d); } else { e.hp -= d; if (MP.ativo) (e.contrib = e.contrib || new Set()).add(o.remotoDe || MP.id); if (e.danoPor) { const q = o.remotoDe || MP.id; e.danoPor[q] = (e.danoPor[q] || 0) + d; } }
  e.flash = 0.1; e.aggro = true; e.semAggroT = 0;
  if (G.opcoes.numeros) texto(e.x, e.y - 50 * (e.def.escala || 1), U.fmt(d), o.cor || (o.crit ? '#ffb030' : o.dot ? '#a0e060' : '#ffffff'), o.crit ? 22 : o.dot ? 12 : 15, { crit: o.crit });
  if (!o.dot) SFX.tocar(o.crit ? 'critico' : 'acerto');
  if (o.kb && !e.chefe && e.def.ai !== 'dummy' && e.mod !== 'blindado') { mover(e, Math.cos(o.ang) * o.kb, Math.sin(o.ang) * o.kb); }
  if (!o.dot) { explosaoParticulas(e.x, e.y - 20, e.def.forma === 'esqueleto' ? '#e8e0c8' : e.def.forma === 'limo' ? e.def.cor : '#a01020', 4, 120); faiscas(e.x, e.y - 24, o.crit ? '#ffd070' : '#fff0d0', o.crit ? 7 : 3, o.ang); criarEfeito({ tipo: 'impacto', x: e.x + U.rand(-6, 6), y: e.y - 26 * (e.def.escala || 1) + U.rand(-6, 6), r: o.crit ? 30 : 16, dur: o.crit ? 0.22 : 0.14, cor: o.crit ? '#ffd070' : '#ffffff', ang: Math.random() * 3 }); }
  // postura (quebra de guarda)
  if (!o.dot && e.def.ai !== 'dummy' && !e.remoto) {
    if (e.poiseMax) {
      e.poiseT = 0;
      if (e.quebrado <= 0) { e.poise -= d * (o.postura || 1); if (e.poise <= 0) quebrarPostura(e); }
    } else if (d >= e.hpMax * 0.18 && e.acao && e.acao.tipo !== 'investida') { e.acao = null; e.atord = Math.max(e.atord, 0.25); }
  }
  if (o.remotoDe) { if (e.hp <= 0 && e.def.ai !== 'dummy') { if (e.vidasRest > 1) perderVida(e); else matarInimigo(e); } return; } // golpe vindo de outro jogador
  if (s.rouboVida && !o.dot) p.hp = Math.min(s.vidaMax, p.hp + d * s.rouboVida);
  if (o.proc) {
    const ef = s.efeitos;
    if (ef.ondaSombria && Math.random() < 0.2) { const a = U.ang(p.x, p.y, e.x, e.y); criarProj({ x: p.x, y: p.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, raio: 30, tipo: 'lamina', cor: '#b040ff', perfura: 99, vida: 0.8, mult: 1.5, semProc: true, luz: true }); }
    if (ef.congelar && Math.random() < 0.1) aplicarCC(e, 'cong', 1.5);
    if (ef.raioCadeia && Math.random() < 0.15) cadeiaRaio(e.x, e.y, 4, 0.8, true);
    if (ef.veneno) aplicarDot(e, 'veneno', d * 0.4 / 3, 3);
    if (ef.sangramento) aplicarDot(e, 'sangue', d * 0.5 / 3, 3, true);
  }
  if (e.def.ai === 'dummy') { if (e.hp <= 0) e.hp = e.hpMax; e.dpsAcum = (e.dpsAcum || 0) + d; if (!o.remotoDe && !o.dot && G.p && !G.p.remoto) { const s0 = est(G.p.d); s0.boneco = (s0.boneco || 0) + 1; } return; }
  if (e.remoto) return;
  if (e.hp <= 0) { if (e.vidasRest > 1) perderVida(e); else matarInimigo(e); }
}
function quebrarPostura(e) {
  e.quebrado = e.chefe ? 3.5 : 1.8; e.poise = e.poiseMax; e.acao = null;
  texto(e.x, e.y - 90 * (e.def.escala || 1), 'POSTURA QUEBRADA!', '#ffd34a', e.chefe ? 22 : 16, { crit: true });
  SFX.tocar('postura'); G.hitstop = Math.max(G.hitstop, 0.12); G.cam.shake = 10;
  criarEfeito({ tipo: 'raios', x: e.x, y: e.y - 30 * (e.def.escala || 1), dur: 0.7, cor: '#ffd34a', r: 80 * (e.def.escala || 1) });
  criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 10, r1: 140, dur: 0.5, cor: '#ffd34a', grosso: true });
  faiscas(e.x, e.y - 30, '#ffe080', 20);
  if (e.chefe) dica('postura', 'Postura quebrada! O chefe fica atordoado e recebe +50% de dano. Ataque com tudo!');
}
function aplicarCC(e, tipo, dur) { if (e.def.ai === 'dummy') return; if (e.remoto) { MP.enviar({ t: 'cc', id: e.id, k: tipo, dur }); return; } e[tipo] = Math.max(e[tipo] || 0, e.chefe ? dur * 0.3 : dur); if (tipo === 'cong') e.acao = e.chefe ? e.acao : null; }
function aplicarDot(e, tipo, dps, dur, acumula) {
  if (e.remoto) { MP.enviar({ t: 'dot', id: e.id, k: tipo, dps, dur, ac: acumula ? 1 : 0 }); return; }
  const k = tipo + 'Dot';
  if (e[k] && acumula) { e[k].dps += dps; e[k].t = dur; } else e[k] = { dps, t: dur, tick: 0.5 };
}

function matarInimigo(e, rede) {
  const p = G.p, d = p.d;
  if (MP.ativo && !rede && !e.remoto) MP.anunciarMorte(e);
  if (e.def.ai === 'selo') { e.morto = true; e.hp = 0; SFX.tocar('gelo'); explosaoParticulas(e.x, e.y - 30, '#ffd34a', 30, 260, { brilho: true });
    criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 10, r1: 120, dur: 0.5, cor: '#ffd34a', grosso: true }); const rest = G.inimigos.filter(o => o.selo && !o.morto).length;
    notificarCurto(rest ? `Selo destruído! Faltam ${rest}` : 'Todos os selos destruídos!', '#ffd34a'); return; }
  e.morto = true; e.hp = 0;
  if (e.prova) provaAbate(e);
  SFX.tocar('morteInimigo'); if (e.def.forma === 'esqueleto') SFX.tocar('ossos');
  explosaoParticulas(e.x, e.y - 20, e.def.forma === 'esqueleto' ? '#e8e0c8' : e.def.cor, 18, 200);
  for (let i = 0; i < (e.chefe ? 30 : e.elite ? 10 : 4); i++) particula(e.x + U.rand(-10, 10), e.y, { z: U.rand(10, 40), vx: U.rand(-15, 15), vy: U.rand(-8, 8), vz: U.rand(40, 90), grav: -25, cor: e.def.forma === 'anjo' ? '#fff0a0' : '#9fd8ff', vida: U.rand(0.9, 1.6), tam: 2.6, brilho: true });
  if (e.def.forma === 'esqueleto') for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, v = U.rand(80, 220); particula(e.x, e.y - 20, { z: 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: U.rand(80, 200), grav: 500, cor: '#e8e0c8', vida: U.rand(0.6, 1.1), tam: 2.4, osso: true }); }
  criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 6, r1: 50 * (e.def.escala || 1), dur: 0.35, cor: e.elite ? '#ffc94a' : '#ffffff' });
  const recomp = !MP.ativo || MP.elegivel(e);
  if (recomp) recompensasAbate(e);
  if (e.chefe && G.zona.def.torre && recomp) dropsTorre(e);
  if (!rede) {
    if (e.mod === 'profano') criarEfeito({ tipo: 'aviso', forma: 'circ', x: e.x, y: e.y, r: 100, dur: 0.9, dono: 'i', dano: e.dano * 1.5, cor: '#ff3030' });
    if (e.def.divide) for (let i = 0; i < 2; i++) { const n = criarInimigo('limoPequeno', e.x + U.rand(-15, 15), e.y + U.rand(-15, 15), e.nivel); n.aggro = true; G.inimigos.push(n); }
    if (e.dono) e.dono.minions = Math.max(0, (e.dono.minions || 1) - 1);
    if (e.pk != null) (G.zona.respawn = G.zona.respawn || {})[e.pk] = G.tempo;
  }
  if (e.chefe) {
    const outro = G.inimigos.find(o => o.chefe && !o.morto && o !== e);
    if (outro) parceiroCaiu(e, outro);
    else {
      if (e.mundial) { mundialDerrotado(e); return; }
      if (G.zona.def.torre) { torreVencida(e); return; }
      if (G.zona.def.prova) { provaVencida(e); return; }
      if (MP.ativo && !rede) MP.enviar({ t: 'chefeMorto' });
      if (recomp) chefeDerrotado(e.duoPrincipal ? Object.assign(Object.create(e), { chefeId: e.duoPrincipal }) : e);
      else { G.chefeMorto = true; G.chefe = null; G.chefe2 = null; esconderBarraChefe(); SFX.musicaChefe(false); banner('GUARDIÃO DERROTADO', 'Você não participou desta luta: sem recompensa', 'zona'); }
    }
  }
}
function recompensasAbate(e) {
  const p = G.p, d = p.d;
  // experiência
  const dif = d.nivel - e.nivel;
  let xp = e.xp * (dif > 3 ? Math.max(0.15, 1 - (dif - 3) * 0.12) : 1) * (1 + Math.min(0.25, Math.floor((G.sequencia || 0) / 5) * 0.01));
  ganharXP(xp * multEvento('xp'));
  // ouro
  const ouro = Math.round(U.rand(1, 3) * (1 + e.nivel * 0.8) * (e.elite ? 4 : 1) * (e.chefe ? 25 : 1) * (1 + p.s.ouroPct) * multEvento('ouro'));
  const nm = e.chefe ? 8 : e.elite ? 3 : 1;
  if (e.chefe || Math.random() < 0.55) for (let i = 0; i < nm; i++) soltarDrop({ tipo: 'ouro', valor: Math.ceil(ouro / nm), x: e.x, y: e.y });
  if (!G.zona.def.torre && Math.random() < 0.05) soltarDrop({ tipo: 'pocao', sub: Math.random() < 0.6 ? 'vida' : 'mana', x: e.x, y: e.y });
  // itens
  const bonus = (d.pesadelo && G.pesadeloAtivo ? 0.5 : 0) + (e.elite ? 0.4 : 0);
  if (!G.zona.def.torre && d.nivel >= TORRE_NIVEL_MIN && Math.random() < (e.chefe ? CHANCE_BILHETE.chefe : e.elite ? CHANCE_BILHETE.elite : 0)) {
    d.bilhetes = (d.bilhetes || 0) + 1; texto(e.x, e.y - 110, '+1 🎟️ Bilhete da Torre', '#ffd34a', 17); feed('+1 🎟️ Bilhete da Torre', '#ffd34a');
  }
  if (G.zona.def.torre) { /* Torre: sem itens — só poções raras, pedras de refino (dropsTorre) */ }
  else if (e.chefe) {
    const ch = CHEFES[e.chefeId];
    const unicoChance = G.pesadeloAtivo ? 0.25 : 0.12;
    soltarDrop({ tipo: 'item', item: gerarItem({ ilvl: e.nivel, rar: U.chance(unicoChance) ? 4 : 3, classe: d.classe, unico: U.chance(unicoChance) ? ch.unico : null }), x: e.x, y: e.y });
    for (let i = 0; i < 2; i++) soltarDrop({ tipo: 'item', item: gerarItem({ ilvl: e.nivel, bonus: 0.6 + bonus, classe: d.classe }), x: e.x, y: e.y });
    if (G.pesadeloAtivo && Math.random() < 0.12) soltarDrop({ tipo: 'item', item: gerarItem({ ilvl: e.nivel, rar: 5, classe: d.classe }), x: e.x, y: e.y });
    for (let i = 0; i < 2; i++) soltarDrop({ tipo: 'pocao', sub: i ? 'mana' : 'vida', x: e.x, y: e.y });
    if (G.zona.def.eclipse && Math.random() < CHANCE_LUA_NOVA.chefe) soltarDrop({ tipo: 'item', item: gerarItem({ ilvl: e.nivel, rar: 6, classe: d.classe }), x: e.x, y: e.y }); // LUA NOVA: 5%
  } else if (G.zona.def.eclipse && Math.random() < (e.elite ? CHANCE_LUA_NOVA.elite : CHANCE_LUA_NOVA.comum)) {
    soltarDrop({ tipo: 'item', item: gerarItem({ ilvl: e.nivel, rar: 6, classe: d.classe }), x: e.x, y: e.y }); // raridade LUA NOVA
  } else if (Math.random() < (e.elite ? 0.45 : 0.06) * (G.zona.def.eclipse ? 1.3 : 1) * multEvento('drop')) {
    soltarDrop({ tipo: 'item', item: gerarItem({ ilvl: e.nivel, bonus, classe: d.classe }), x: e.x, y: e.y });
  }
  // efeitos de únicos
  if (p.s.efeitos.explosaoOssos) { criarEfeito({ tipo: 'explosao', x: e.x, y: e.y - 10, r: 90, dur: 0.3, cor: '#e8e0c8' }); for (const o of G.inimigos) if (!o.morto && o !== e && U.dist(o.x, o.y, e.x, e.y) < 90) golpe(o, 0.6, { semProc: true }); }
  if (p.s.efeitos.vampiro) { p.hp = Math.min(p.s.vidaMax, p.hp + p.s.vidaMax * 0.04); }
  if (p.corteLunarAtivo) { p.cds.corteLunar = 0; }
  d.abates++; avatarAbate(e); progressoAbate(e);
  if (e.def.ai !== 'dummy' && !e.chefe) { passeEvento('abates', 1, e.elite ? PASSE_XP.elite : PASSE_XP.abate); if (e.elite) passeEvento('elites', 1); }
  if (e.def.ai !== 'dummy') { G.sequencia = (G.sequencia || 0) + 1; G.sequenciaT = 4; if (G.sequencia > 1 && G.sequencia % 10 === 0) { notificarCurto(`${G.sequencia} ABATES EM SEQUÊNCIA!`, '#ff9a40'); SFX.tocar('missao'); } }
  p.aurora = Math.min(100, p.aurora + (e.chefe ? 40 : e.elite ? 12 : 3));
  progressoMissao('matar', e);
}

/* ---------- Experiência e nível ---------- */
function ganharXP(v) {
  const p = G.p, d = p.d; if (d.nivel >= NIVEL_MAX) return;
  v = Math.max(1, Math.round(v * (1 + p.s.xpPct))); d.xp += v;
  let subiu = false;
  while (d.nivel < NIVEL_MAX && d.xp >= xpProx(d.nivel)) {
    d.xp -= xpProx(d.nivel); d.nivel++; d.pontosAttr += 5; d.pontosSkill += 1; subiu = true;
    const novas = CLASSES[d.classe].skills.filter(id => SKILLS[id].nivel === d.nivel).map(id => SKILLS[id].nome);
    const pas = PASSIVA_NIVEIS.includes(d.nivel) ? ['Nova passiva'] : [];
    if (d.nivel === NIVEL_DESPERTAR2) setTimeout(() => notificar('SEGUNDO DESPERTAR!', 'Suas habilidades ativas agora sobem até o nível 15. Aperte K.', 'nivel'), 2000);
    if (d.nivel === NIVEL_DESPERTAR) setTimeout(() => notificar('DESPERTAR!', 'Suas habilidades e passivas agora sobem até o nível 10. Aperte K.', 'nivel'), 1800);
    notificar(`Nível ${d.nivel}!`, `+5 pontos de atributo · +1 ponto de habilidade${novas.length ? ' · Nova habilidade: ' + novas.join(', ') : ''}${pas.length ? ' · Passiva liberada' : ''}`, 'nivel');
  }
  if (d.nivel >= NIVEL_MAX) d.xp = 0;
  if (subiu) {
    recalc(p); p.hp = p.s.vidaMax; p.mana = p.s.manaMax;
    SFX.tocar('nivel'); criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 10, r1: 160, dur: 0.8, cor: '#ffd34a', grosso: true });
    criarEfeito({ tipo: 'pilar', x: p.x, y: p.y, dur: 1.8, cor: '#ffd34a', larg: 46, segue: true }); criarEfeito({ tipo: 'raios', x: p.x, y: p.y - 30, dur: 1.5, cor: '#ffe9a0', r: 150, segue: true });
    explosaoParticulas(p.x, p.y - 20, '#ffd34a', 40, 240, { grav: -40 });
    dica('pontos', 'Você tem pontos para distribuir! Aperte C (atributos) e K (habilidades).');
    atualizarHUD(true); salvar(true);
  }
}

/* ---------- Dano no jogador ---------- */
function ferirJogador(dano, o = {}) {
  if (G.p && G.p.remoto) return MP.danoRemoto(G.p, dano, o); // monstro atacando outro jogador
  const p = G.p, s = p.s;
  if (G.deus) return false;
  if (modTorreAtivo('vidro')) dano *= 1.5;
  if (p.rola && !p.rola.perfeito && p.rola.dur < 0.13 && !G.zona.def.segura) { esquivaPerfeita(); return false; }
  if (p.morto || p.iframes > 0 || p.buffs.veu || p.dash) return false;
  if (G.zona.def.segura) return false;
  let arm = s.armadura * (p.buffs.grito ? 1 + p.buffs.grito.v : 1);
  const red = Math.min(0.8, arm / (arm + 40 + p.d.nivel * 12));
  let d = dano * (1 - red) * U.rand(0.9, 1.1);
  if (s.efeitos.sombraViva && Math.random() < 0.15) { p.iframes = 1; texto(p.x, p.y - 60, 'Sombra!', '#c080ff', 15); explosaoParticulas(p.x, p.y - 20, '#6020a0', 16, 120); return false; }
  if (p.escudo > 0) { const abs = Math.min(p.escudo, d); p.escudo -= abs; d -= abs; if (abs > 0) texto(p.x, p.y - 50, U.fmt(abs), '#80c0ff', 13); }
  if (d > 0) aplicarDanoDireto(d, '#ff4040');
  if (p.retorno && d > 0) cancelarRetorno('Retorno interrompido: você levou dano!');
  p.iframes = 0.12; p.combateT = 0; if (p.montado) desmontar(true); if (p.montando) cancelarMontar('Interrompido por um ataque');
  if (o.melee && o.fonte && s.efeitos.espinhos && !o.fonte.morto) danificarInimigo(o.fonte, dano * 0.4, { cor: '#c0a060' });
  if (o.efeito === 'lento' || (o.fonte && o.fonte.mod === 'gelido')) p.buffs.lento = { t: 1.5 };
  if (o.efeito === 'veneno') p.venenoP = { dps: dano * 0.12, t: 3, tick: 0.5 };
  if (o.fonte && o.fonte.mod === 'voraz') o.fonte.hp = Math.min(o.fonte.hpMax, o.fonte.hp + dano * 0.5);
  return true;
}
function aplicarDanoDireto(d, cor) {
  const p = G.p; if (p.morto) return;
  d = Math.max(1, Math.round(d));
  p.hp -= d; p.flash = 0.1; G.flashTela = Math.min(0.5, G.flashTela + d / p.s.vidaMax * 2);
  texto(p.x, p.y - 50, '-' + U.fmt(d), cor, 15); SFX.tocar('dano');
  G.cam.shake = Math.max(G.cam.shake, Math.min(8, 2 + d / p.s.vidaMax * 30));
  if (p.hp <= 0) {
    if (p.s.efeitos.renascer && p.renascerCd <= 0) { p.renascerCd = 120; p.hp = p.s.vidaMax * 0.4; p.iframes = 2; texto(p.x, p.y - 70, 'Renascido!', '#ffe070', 20); criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 10, r1: 200, dur: 0.8, cor: '#ffe070' }); return; }
    morrer();
  }
}
function morrer() {
  const p = G.p; p.morto = true; p.hp = 0; p.d.mortes++; if (G.zona && G.zona.def.id === 'pantano') est(p.d).mortesPantano = (est(p.d).mortesPantano || 0) + 1;
  SFX.tocar('morte'); SFX.abafar(1); G.slowmo = 1.2; G.slowmoTipo = 'morte'; explosaoParticulas(p.x, p.y - 20, '#a01020', 40, 200);
  setTimeout(() => mostrarMorte(), 900);
}
function renascer() {
  const p = G.p, perda = Math.floor(p.d.ouro * 0.1), perdaXp = p.d.nivel >= NIVEL_MAX ? 0 : Math.floor(Math.min(p.d.xp, xpProx(p.d.nivel) * DIFICULDADE.perdaXpMorte));
  p.d.ouro -= perda; p.d.xp -= perdaXp; p.morto = false; SFX.abafar(0); p.hp = p.s.vidaMax; p.mana = p.s.manaMax; p.buffs = {}; p.venenoP = null;
  viajar('vila');
  if (perda || perdaXp) notificar('Você retornou à Vila', `Perdeu ${U.fmt(perda)} de ouro${perdaXp ? ` e ${U.fmt(perdaXp)} de XP` : ''}.`, 'aviso');
}

/* ---------- Esquiva e poções ---------- */
function esquivar() {
  const p = G.p; if (p.morto || p.dashCargas <= 0 || p.dash || p.rola) return; if (p.montado) desmontar();
  const dir = p.dirMov || { x: Math.cos(p.ang), y: Math.sin(p.ang) };
  const vel = 190 / 0.2;
  p.rola = { vx: dir.x * vel, vy: dir.y * vel, t: 0.2, dur: 0, perfeito: false }; p.iframes = 0.28;
  p.dashCargas--; SFX.tocar('esquiva'); p.tutDash = true;
  explosaoParticulas(p.x, p.y, 'rgba(200,220,255,0.7)', 10, 80, { grav: 0, vz: 0 });
}
function esquivaPerfeita() {
  const p = G.p; p.rola.perfeito = true; p.iframes = Math.max(p.iframes, 0.6);
  G.slowmo = 0.7; G.slowmoTipo = 'perfeita'; p.foco = 3; p.dashCargas = Math.min(p.dashMax, p.dashCargas + 1); p.aurora = Math.min(100, p.aurora + 12);
  texto(p.x, p.y - 80, 'ESQUIVA PERFEITA!', '#8fd8ff', 20, { crit: true }); SFX.tocar('perfeita'); G.flashBranco = Math.max(G.flashBranco, 0.25);
  criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 10, r1: 180, dur: 0.6, cor: '#8fd8ff', grosso: true });
  dica('perfeita', 'Esquiva Perfeita! Desviar no último instante deixa o tempo lento e garante 3 golpes críticos.');
}
function ativarAurora() {
  const p = G.p; if (naMina()) { avisoMina(); return; } if (p.morto || p.aurora < 100 || p.buffs.aurora) { if (p.aurora < 100 && !p.morto) notificarCurto(`Aurora em ${Math.floor(p.aurora)}% — acerte inimigos para carregar`, '#ffd070'); return; }
  p.aurora = 0; p.buffs.aurora = { t: 10, icone: '☀️', nome: 'Aurora Desperta' };
  SFX.tocar('aurora'); G.hitstop = 0.12; G.cam.shake = 14; G.flashBranco = 0.6;
  criarEfeito({ tipo: 'raios', x: p.x, y: p.y - 30, dur: 1.2, cor: '#ffd070', r: 260, segue: true }); criarEfeito({ tipo: 'pilar', x: p.x, y: p.y, dur: 1.2, cor: '#ffd070', larg: 70, segue: true });
  criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 10, r1: 260, dur: 0.7, cor: '#ffd070', grosso: true });
  explosaoParticulas(p.x, p.y - 20, '#ffd070', 60, 320, { grav: -30, brilho: true });
  for (const e of G.inimigos) if (!e.morto && U.dist(p.x, p.y, e.x, e.y) < 240 + e.raio) golpe(e, 2, { skill: true, kb: 40, ang: U.ang(p.x, p.y, e.x, e.y), postura: 3 });
  banner('AURORA DESPERTA', '+35% dano · +25% velocidade · regeneração', 'zona');
}
function usarPocao(tipo) {
  const p = G.p, d = p.d; if (p.morto) return;
  if (p.potCd > 0) return;
  if (modTorreAtivo('sede')) { if (!G.sedeAvisoT || G.tempo - G.sedeAvisoT > 2) { G.sedeAvisoT = G.tempo; texto(p.x, p.y - 60, '🚫 Sede: sem poções esta semana', '#ff8080', 14); SFX.tocar('erro'); } return; }
  if (!d.pocoes[tipo] && !(tipo === 'vida' && POCOES_RARAS.some(q => d.pocoesR && d.pocoesR[q.id] > 0))) { texto(p.x, p.y - 60, 'Sem poções!', '#ff8080', 14); SFX.tocar('erro'); return; }
  if (tipo === 'vida' && p.hp >= p.s.vidaMax) return; if (tipo === 'mana' && p.mana >= p.s.manaMax) return;
  if (tipo === 'vida') { const pr = POCOES_RARAS.find(q => d.pocoesR && d.pocoesR[q.id] > 0); if (pr) { usarPocaoRara(pr); return; } }
  d.pocoes[tipo]--; p.potCd = 2.5; SFX.tocar('pocao'); passeEvento('pocoes', 1); est(d).pocoes = (est(d).pocoes || 0) + 1;
  if (tipo === 'vida') { const v = p.s.vidaMax * 0.4 + 20; p.hp = Math.min(p.s.vidaMax, p.hp + v); p.venenoP = null; texto(p.x, p.y - 60, '+' + U.fmt(v), '#60ff80', 16); explosaoParticulas(p.x, p.y - 20, '#60ff80', 14, 80, { grav: -60 }); }
  else { const v = p.s.manaMax * 0.5; p.mana = Math.min(p.s.manaMax, p.mana + v); texto(p.x, p.y - 60, '+' + U.fmt(v), '#60a0ff', 16); explosaoParticulas(p.x, p.y - 20, '#60a0ff', 14, 80, { grav: -60 }); }
}

function qtdPocao(d, id) { return id === 'vida' || id === 'mana' ? (d.pocoes[id] || 0) : (d.pocoesR && d.pocoesR[id]) || 0; }
function autoPocao(p) {
  const d = p.d, a = d.autoPot; if (!a || !a.on || p.morto || p.potCd > 0 || G.zona.def.segura || G.cine) return;
  const vp = p.hp / p.s.vidaMax * 100, mp = p.mana / p.s.manaMax * 100;
  for (const q of LISTA_AUTO) {
    const c = a[q.id]; if (!c || !c.on || qtdPocao(d, q.id) <= 0) continue;
    if (q.mana) { if (mp < c.pct) { usarPocao('mana'); return; } continue; }
    if (vp >= c.pct) continue;
    if (q.rara) usarPocaoRara(POCOES_RARAS.find(r => r.id === q.id));
    else { const bak = d.pocoesR; d.pocoesR = {}; usarPocao('vida'); d.pocoesR = bak; } // usa a comum, não a rara
    return;
  }
}
function usarPocaoRara(pr) {
  const p = G.p, d = p.d; d.pocoesR[pr.id]--; p.potCd = 2.5; SFX.tocar('pocao'); passeEvento('pocoes', 1); est(d).pocoes = (est(d).pocoes || 0) + 1;
  const v = p.s.vidaMax * pr.vida + 20, m = p.s.manaMax * pr.mana;
  p.hp = Math.min(p.s.vidaMax, p.hp + v); p.mana = Math.min(p.s.manaMax, p.mana + m); p.venenoP = null;
  if (pr.regen) p.regenPot = 6; // regenera 4% da vida por segundo por 6s
  texto(p.x, p.y - 60, `+${U.fmt(v)} (${pr.nome})`, pr.cor, 16); explosaoParticulas(p.x, p.y - 20, pr.cor, 22, 110, { grav: -60, brilho: true });
}

/* ---------- Montaria ---------- */
function alternarMontaria() {
  const p = G.p, d = p.d; if (p.morto) return;
  if (p.montado) { desmontar(); return; }
  if (p.montando) { cancelarMontar('Cancelado'); return; }
  const id = d.montarias && d.montarias.length ? (d.montaria && d.montarias.includes(d.montaria) ? d.montaria : d.montarias[0]) : null;
  if (!id) { notificarCurto(d.nivel >= NIVEL_PROVA ? 'Sem montaria: faça a Prova do Herói (fale com Vargo, na vila)' : `Montarias liberam no nível ${NIVEL_PROVA} (Prova do Herói)`, '#ffb080'); SFX.tocar('erro'); return; }
  if (G.zona.def.torre || G.zona.def.mina) { notificarCurto('Não dá para montar aqui dentro', '#ff8080'); return; }
  if (G.zona.def.prova && !(d.montarias || []).length) return;
  if (p.combateT < 3) { notificarCurto('Você está em combate', '#ff8080'); SFX.tocar('erro'); return; }
  p.montando = { t: 0, dur: 1.0, id }; SFX.tocar('portal');
}
function cancelarMontar(msg) { const p = G.p; if (!p.montando) return; p.montando = null; if (msg) notificarCurto(msg, '#ff8080'); }
function atualizarMontaria(p, dt) {
  atualizarAlceLivre(dt); atualizarMina(p, dt);
  const m = p.montando; if (!m) return;
  if (p.movendo || p.dash || p.rola || G.mouse.esq) { cancelarMontar('Montar cancelado: fique parado'); return; }
  m.t += dt;
  if (Math.random() < 0.5) particula(p.x + U.rand(-30, 30), p.y, { z: 2, vx: 0, vy: 0, vz: U.rand(30, 70), grav: 0, cor: '#e8c27a', vida: 0.6, tam: 3, brilho: true });
  if (m.t >= m.dur) { p.montando = null; p.montado = m.id; G.p.d.montaria = m.id; SFX.tocar('equipar'); SFX.tocar('pocao');
    explosaoParticulas(p.x, p.y - 10, '#c9a05a', 26, 160, { grav: 120 }); G.cam.shake = 4; }
}
function desmontar(porDano) {
  const p = G.p; if (!p.montado) return; p.montado = null;
  explosaoParticulas(p.x, p.y - 6, '#a07a4a', 14, 120, { grav: 160 }); SFX.tocar(porDano ? 'golpe' : 'clique');
  if (porDano) notificarCurto('Você foi derrubado da montaria!', '#ffb080');
}

/* ---------- Prova do Herói (montaria) ---------- */
function povoarProva(z) {
  const d = G.p.d; G.inimigos = []; z.respawn = {};
  G.provaEst = { fase: d.prova.etapa >= 2 ? 'livre' : 'lobos', mortos: 0 };
  if (d.prova.etapa >= 2) { colocarAlceLivre(z, true); return; }
  const grupos = [[-10, -3], [10, -3], [-8, 5], [8, 5], [0, -8]];
  for (let i = 0; i < PROVA_LOBOS; i++) { const g = grupos[i % grupos.length];
    const e = criarInimigo(i % 4 === 3 ? 'espectroUmbral' : 'loboUmbral', z.centro.x + g[0] * TILE + U.rand(-50, 50), z.centro.y + g[1] * TILE + U.rand(-40, 40), NIVEL_PROVA + 1, { elite: i % 6 === 5 });
    e.aggro = false; e.prova = true; G.inimigos.push(e); }
  G.agenda.push({ t: 1.4, fn: () => banner('A PROVA DO HERÓI', `Derrote os ${PROVA_LOBOS} caçadores do Domador Sombrio`, 'zona') });
  atualizarRastreador();
}
function provaAbate(e) {
  const st = G.provaEst; if (!st || st.fase !== 'lobos' || e.chefe) return;
  st.mortos++; atualizarRastreador();
  if (st.mortos < PROVA_LOBOS) { if (st.mortos % 4 === 0) notificarCurto(`Caçadores: ${st.mortos}/${PROVA_LOBOS}`, '#c9a05a'); return; }
  st.fase = 'chefe'; atualizarRastreador();
  const z = G.zona;
  G.cam.shake = 10; SFX.tocar('chefe');
  banner('O DOMADOR CHEGOU!', 'Kargrim desce a colina montado no Alce Ancestral', 'zona');
  G.agenda.push({ t: 1.6, fn: () => {
    const b = criarInimigo('domador', z.centro.x, z.centro.y - 2 * TILE, NIVEL_PROVA + 2, { chefe: true });
    b.aggro = true; b.montadoAlce = true; G.inimigos.push(b); G.chefe = b; G.chefeInvocado = true;
    explosaoParticulas(b.x, b.y - 40, '#c060ff', 50, 260, { brilho: true });
    mostrarBannerChefe(b.def); SFX.musicaChefe && SFX.musicaChefe(true);
  } });
}
// 1ª vida perdida: o alce derruba o Domador e foge; ele luta a pé, mais rápido e furioso
function domadorDerrubado(e) {
  e.montadoAlce = false; e.vel = e.def.vel * 0.85; e.raio = 22; e.padroes = ['nova', 'anel', 'invocar', 'nova'];
  const z = G.zona; z.alceLivre = { x: e.x, y: e.y, ang: 0, fugindo: true, tx: z.centro.x + 11 * TILE, ty: z.centro.y - 4 * TILE, passo: 0, calmo: false };
  banner('O ALCE SE LIBERTOU!', 'Kargrim caiu da montaria: acabe com ele!', 'zona');
}
function provaVencida(e) {
  const d = G.p.d, z = G.zona;
  G.chefeMorto = true; G.chefe = null; esconderBarraChefe(); SFX.musicaChefe(false);
  G.slowmo = 1.2; G.slowmoTipo = 'vitoria'; SFX.tocar('vitoria');
  G.provaEst.fase = 'acalmar';
  colocarAlceLivre(z, false);
  banner('KARGRIM FOI DERROTADO!', 'Aproxime-se do Alce Ancestral e aperte E', 'zona');
  atualizarRastreador(); salvar(true);
}
function colocarAlceLivre(z, jaDomado) {
  const a = z.alceLivre || (z.alceLivre = { x: z.centro.x + 4 * TILE, y: z.centro.y, ang: Math.PI, passo: 0 });
  a.fugindo = false; a.calmo = true; a.tx = z.centro.x + 2 * TILE; a.ty = z.centro.y + TILE;
  z.interativos = z.interativos.filter(i => i.id !== 'alceLivre');
  if (!jaDomado) z.interativos.push({ id: 'alceLivre', x: a.tx, y: a.ty, r: 110, nome: 'Acalmar o Alce Ancestral', seguir: a });
  else z.portais.push({ x: z.centro.x - 120, y: z.centro.y + 2 * TILE, destino: 'vila', nome: 'Voltar à Vila' });
}
function atualizarAlceLivre(dt) {
  const a = G.zona && G.zona.alceLivre; if (!a) return;
  const dx = a.tx - a.x, dy = a.ty - a.y, dd = Math.hypot(dx, dy), v = a.fugindo ? 260 : 90;
  if (dd > 6) { a.x += dx / dd * Math.min(dd, v * dt); a.y += dy / dd * Math.min(dd, v * dt); a.ang = Math.atan2(dy, dx); a.passo += dt * v / 22; a.movendo = true; }
  else { a.movendo = false; if (a.fugindo) { a.fugindo = false; } }
  const it = G.zona.interativos.find(i => i.seguir === a); if (it) { it.x = a.x; it.y = a.y; }
}
function domarAlce() {
  const d = G.p.d, z = G.zona;
  if (!d.montarias.includes('alce')) d.montarias.push('alce');
  d.montaria = 'alce'; d.prova.etapa = 2;
  z.interativos = z.interativos.filter(i => i.id !== 'alceLivre');
  ganharXP(xpProx(Math.min(d.nivel, NIVEL_MAX - 1)) * 0.25); d.ouro += 25000; d.bilhetes = (d.bilhetes || 0) + 2;
  SFX.tocar('lendario'); SFX.tocar('missao'); G.flashBranco = 0.4;
  explosaoParticulas(z.alceLivre.x, z.alceLivre.y - 50, '#ffd27a', 70, 300, { brilho: true });
  banner('NOVA MONTARIA: ALCE ANCESTRAL', 'Aperte Z (ou o botão 🦌) para montar · +70% de velocidade', 'zona');
  notificar('🦌 Prova do Herói concluída!', '+25% de um nível em XP · 🪙 25.000 · 🎟️ 2 Bilhetes da Torre · Título "Cavaleiro do Alce"', 'missao');
  z.portais.push({ x: z.centro.x - 120, y: z.centro.y + 2 * TILE, destino: 'vila', nome: 'Voltar à Vila' });
  verificarTitulos && verificarTitulos(); atualizarRastreador(); atualizarHUD(true); salvar(true);
}

/* ---------- Mina de Cristal ---------- */
function naMina() { return !!(G.zona && G.zona.def.mina); }
function avisoMina() { if (G.tempo - (G.minaAvT || -9) > 2) { G.minaAvT = G.tempo; notificarCurto('Na mina você só usa a picareta: chegue perto de um cristal e aperte E', '#c090ff'); } }
function cristalPronto(d, cr) { const q = d.mina.q[cr.idx]; return !q || Date.now() >= q; }
function iniciarMineracao(cr) {
  const d = G.p.d;
  if (G.minerando && G.minerando.cr === cr) { G.minerando = null; notificarCurto('Mineração pausada (o progresso fica salvo)', '#c090ff'); return; }
  if (!cristalPronto(d, cr)) { notificarCurto(`Este cristal ainda está crescendo: volta em ${fmtDur((d.mina.q[cr.idx] - Date.now()) / 1000)}`, '#ff9a9a'); return; }
  if (G.p.montado) desmontar();
  G.minerando = { cr, ult: Date.now(), golpe: 0 }; SFX.tocar('equipar');
}
function atualizarMina(p, dt) {
  const z = G.zona; if (!z || !z.def.mina) { G.minerando = null; return; }
  const d = p.d, agora = Date.now();
  // nome dinâmico dos cristais (tempo que falta) para o aviso de interação
  for (const it of z.interativos) if (it.cr) { const C = CRISTAIS[it.cr.tam], feito = d.mina.p[it.cr.idx] || 0;
    it.nome = !cristalPronto(d, it.cr) ? `${C.nome} — cresce de novo em ${fmtDur((d.mina.q[it.cr.idx] - agora) / 1000)}`
      : `Minerar ${C.nome} — ${fmtDur(C.tempo - feito)}${feito ? ` (${Math.floor(feito / C.tempo * 100)}%)` : ''} · ${C.qtd} 🔮`; }
  const m = G.minerando; if (!m) return;
  if (p.movendo || p.morto || U.dist(p.x, p.y, m.cr.x, m.cr.y) > 110) { G.minerando = null; notificarCurto('Mineração pausada (o progresso fica salvo)', '#c090ff'); return; }
  // tempo real: continua contando mesmo se a aba ficar em segundo plano (até 8 horas)
  const el = Math.min(8 * 3600, Math.max(0, (agora - m.ult) / 1000)); m.ult = agora;
  const C = CRISTAIS[m.cr.tam];
  d.mina.p[m.cr.idx] = (d.mina.p[m.cr.idx] || 0) + el;
  d.mina.xpAcc = (d.mina.xpAcc || 0) + el;
  while (d.mina.xpAcc >= 60) { d.mina.xpAcc -= 60; const xp = Math.max(1, Math.round(xpProx(Math.min(d.nivel, NIVEL_MAX - 1)) * MINA_XP_MIN)); ganharXP(xp); texto(p.x, p.y - 80, `+${U.fmt(xp)} XP (1 min minerando)`, '#c8a0ff', 14); }
  // animação: golpes de picareta e faíscas
  m.golpe -= dt; p.angVis = U.ang(p.x, p.y, m.cr.x, m.cr.y); p.ang = p.angVis;
  if (m.golpe <= 0) { m.golpe = 0.85; p.atkAnim = 1; p.atkDur = 0.5; p.comboVis = 3; SFX.tocar('gelo'); // golpe de cima para baixo no cristal
    explosaoParticulas(m.cr.x + U.rand(-8, 8), m.cr.y - 20 * C.esc, '#d8a8ff', 6, 110, { grav: 260, brilho: true }); }
  if (G.tempo - (m.salvoT || 0) > 30) { m.salvoT = G.tempo; salvar(true); }
  if (d.mina.p[m.cr.idx] >= C.tempo) quebrarCristal(m.cr);
}
function quebrarCristal(cr) {
  const p = G.p, d = p.d, C = CRISTAIS[cr.tam];
  delete d.mina.p[cr.idx]; d.mina.q[cr.idx] = Date.now() + C.regen * 1000; G.minerando = null;
  d.cristais = (d.cristais || 0) + C.qtd; passeEvento('cristais', 1, PASSE_XP.cristal[cr.tam] || 5); progressoCristal(cr.tam);
  const xp = Math.round(xpProx(Math.min(d.nivel, NIVEL_MAX - 1)) * C.xp); ganharXP(xp);
  SFX.tocar('quebra'); SFX.tocar(cr.tam === 'ancestral' || cr.tam === 'colossal' ? 'lendario' : 'moeda'); G.cam.shake = 4 + C.esc * 3;
  explosaoParticulas(cr.x, cr.y - 30 * C.esc, '#b46bff', 30 + C.esc * 20, 260, { brilho: true });
  criarEfeito({ tipo: 'anel', x: cr.x, y: cr.y, r0: 10, r1: 80 + C.esc * 50, dur: 0.6, cor: '#c090ff', grosso: true });
  notificar(`${C.nome} quebrado!`, `+${C.qtd} 🔮 Cristais Roxos · +${U.fmt(xp)} XP · cresce de novo em ${fmtDur(C.regen)}`, 'item');
  salvar(true); atualizarHUD(true);
}

/* ---------- Habilidades ---------- */
function usarSkill(i) {
  const p = G.p, d = p.d; if (p.morto || p.dash) return; if (naMina()) { avisoMina(); return; } if (p.montado) desmontar();
  const id = CLASSES[d.classe].skills[i], sk = SKILLS[id], r = d.skills[id] || 0;
  if (!r) { if (!G.mouse.dir) { notificarCurto(d.nivel < sk.nivel ? `${sk.nome} libera no nível ${sk.nivel}` : `Aprenda ${sk.nome} na tela de Habilidades (K)`); SFX.tocar('erro'); } return; }
  if ((p.cds[id] || 0) > 0) return;
  const custo = custoMana(sk, d.nivel);
  if (p.mana < custo) { if (!G.avisoManaT || G.tempo - G.avisoManaT > 1) { texto(p.x, p.y - 60, 'Sem mana!', '#60a0ff', 14); SFX.tocar('erro'); G.avisoManaT = G.tempo; } return; }
  p.mana -= custo; p.cds[id] = sk.cd(r) * (1 - p.s.cdr); p.combateT = 0; p.ultimoAtq = G.tempo;
  const v = sk.val(r);
  HAB[id](p, v, G.mouse.wx, G.mouse.wy);
}

const HAB = {
  giro(p, v) {
    SFX.tocar('golpe'); SFX.tocar('esquiva');
    criarEfeito({ tipo: 'giro', x: p.x, y: p.y - 16, r: v.raio, dur: 0.35, cor: corDaArma() });
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; particula(p.x + Math.cos(a) * v.raio * 0.8, p.y + Math.sin(a) * v.raio * 0.5, { z: 10, vx: -Math.sin(a) * 260, vy: Math.cos(a) * 160, vz: 30, grav: 0, cor: '#e8e0f0', vida: 0.3, tam: 2, risco: true, brilho: true }); }
    for (const e of G.inimigos) if (!e.morto && U.dist(p.x, p.y, e.x, e.y) < v.raio + e.raio) golpe(e, v.dano, { skill: true, kb: 22, ang: U.ang(p.x, p.y, e.x, e.y) });
    G.cam.shake = 4;
  },
  investida(p, v) {
    const a = p.ang, vel = 280 / 0.2; SFX.tocar('esquiva');
    p.dash = { vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, t: 0.2, atingidos: new Set(), cor: '#ffd080', onTocar: e => { golpe(e, v.dano, { skill: true, kb: 30, ang: a }); aplicarCC(e, 'atord', v.atordoa); G.cam.shake = 5; } };
  },
  grito(p, v) {
    SFX.tocar('grito'); p.hp = Math.min(p.s.vidaMax, p.hp + p.s.vidaMax * v.cura);
    p.buffs.grito = { t: v.dur, v: v.bonus, icone: '📯', nome: 'Grito de Guerra' };
    criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 20, r1: 220, dur: 0.6, cor: '#ff8040' });
    texto(p.x, p.y - 70, 'FÚRIA!', '#ff8040', 20);
  },
  terremoto(p, v) {
    const x = p.x, y = p.y;
    for (let k = 0; k < v.ondas; k++) G.agenda.push({ t: k * 0.32, fn: () => {
      const R = 170 + k * 70; SFX.tocar('explosao'); G.cam.shake = 10;
      criarEfeito({ tipo: 'rachaduras', x, y, r: R, dur: 2.2, semente: Math.random() * 1000 });
      criarEfeito({ tipo: 'anel', x, y, r0: 20, r1: R, dur: 0.45, cor: '#d08a40', grosso: true });
      explosaoParticulas(x, y, '#8a6a40', 24, R * 1.4, { grav: 400 });
      for (const e of G.inimigos) if (!e.morto && U.dist(x, y, e.x, e.y) < R + e.raio) { golpe(e, v.dano, { skill: true, semProc: k > 0 }); aplicarCC(e, 'atord', 1); }
    } });
  },
  corteLunar(p, v) {
    const a = p.ang, vel = v.dist / 0.16; SFX.tocar('golpe');
    p.corteLunarAtivo = true;
    p.dash = { vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, t: 0.16, atingidos: new Set(), cor: '#a0d0ff', onTocar: e => { golpe(e, v.dano, { skill: true, kb: 10, ang: a }); criarEfeito({ tipo: 'corte', x: e.x, y: e.y - 18, ang: a + 0.6, arco: 2, r: 50, dur: 0.2, cor: '#a0d0ff' }); } };
    G.agenda.push({ t: 0.25, fn: () => { p.corteLunarAtivo = false; } });
  },
  laminas(p, v) { p.buffs.laminas = { t: v.dur, qtd: v.qtd, dano: v.dano, ang: 0, hits: new Map(), icone: '🌪️', nome: 'Lâminas' }; SFX.tocar('esquiva'); },
  veu(p, v) {
    p.buffs.veu = { t: v.dur, icone: '👤', nome: 'Véu Sombrio' }; p.buffs.veuCrit = { t: v.dur + 4, v: v.critBonus, icone: '🎯', nome: 'Crítico garantido' };
    explosaoParticulas(p.x, p.y - 20, '#40205a', 24, 140); SFX.tocar('esquiva');
    for (const e of G.inimigos) if (e.aggro && U.dist(p.x, p.y, e.x, e.y) < 300) { e.alvoPerdido = v.dur; }
  },
  milCortes(p, v) {
    const alvos = G.inimigos.filter(e => !e.morto && e.def.ai !== 'dummy' && U.dist(p.x, p.y, e.x, e.y) < 420).sort((a, b) => U.dist(p.x, p.y, a.x, a.y) - U.dist(p.x, p.y, b.x, b.y)).slice(0, v.alvos);
    if (!alvos.length) { p.cds.milCortes = 0; p.mana += custoMana(SKILLS.milCortes, p.d.nivel); notificarCurto('Nenhum inimigo por perto'); return; }
    p.iframes = alvos.length * 0.09 + 0.3;
    alvos.forEach((e, i) => G.agenda.push({ t: i * 0.09, fn: () => {
      if (e.morto) return; const a = U.ang(p.x, p.y, e.x, e.y);
      const nx = e.x - Math.cos(a) * (e.raio + 18), ny = e.y - Math.sin(a) * (e.raio + 18);
      if (pontoLivre(G.zona, nx, ny, p.raio)) { criarEfeito({ tipo: 'rastro', x1: p.x, y1: p.y - 18, x2: nx, y2: ny - 18, dur: 0.3, cor: '#c0e0ff' }); p.x = nx; p.y = ny; }
      p.ang = a; p.atkAnim = 1; SFX.tocar('golpe');
      criarEfeito({ tipo: 'corte', x: e.x, y: e.y - 18, ang: a + U.rand(-1, 1), arco: 2.2, r: 60, dur: 0.2, cor: '#c0e0ff' });
      golpe(e, v.dano, { skill: true }); G.cam.shake = 4;
    } }));
  },
  bolaFogo(p, v) {
    SFX.tocar('fogo');
    criarProj({ x: p.x, y: p.y, vx: Math.cos(p.ang) * 560, vy: Math.sin(p.ang) * 560, raio: 10, tipo: 'fogo', cor: '#ff7a20', vida: 1.1, mult: 0, luz: true,
      rastroFogo: true,
      aoMorrer: pr => { SFX.tocar('explosao'); G.cam.shake = 4; criarEfeito({ tipo: 'explosao', x: pr.x, y: pr.y, r: v.raio, dur: 0.35, cor: '#ff7a20', luz: 200 });
        criarEfeito({ tipo: 'marca', x: pr.x, y: pr.y, r: v.raio * 0.7, dur: 5, cor: '#1a0c06' }); fumaca(pr.x, pr.y, 6, '#3a2a24');
        explosaoParticulas(pr.x, pr.y, '#ff9a30', 22, 220, { grav: 100 });
        for (const e of G.inimigos) if (!e.morto && U.dist(pr.x, pr.y, e.x, e.y) < v.raio + e.raio) { golpe(e, v.dano, { skill: true, kb: 14, ang: U.ang(pr.x, pr.y, e.x, e.y) }); aplicarDot(e, 'queima', p.s.dano * 0.15, 3); } } });
  },
  nova(p, v) {
    SFX.tocar('gelo'); criarEfeito({ tipo: 'anel', x: p.x, y: p.y, r0: 10, r1: v.raio, dur: 0.4, cor: '#a0e0ff', grosso: true });
    criarEfeito({ tipo: 'marca', x: p.x, y: p.y, r: v.raio, dur: 3, cor: '#bfe8ff', claro: true });
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; particula(p.x, p.y, { z: 12, vx: Math.cos(a) * 420, vy: Math.sin(a) * 260, vz: U.rand(40, 120), grav: 300, cor: '#d8f4ff', vida: 0.45, tam: 2.4, risco: true, brilho: true }); }
    explosaoParticulas(p.x, p.y, '#d0f0ff', 30, 300, { grav: 0, vz: 20 });
    for (const e of G.inimigos) if (!e.morto && U.dist(p.x, p.y, e.x, e.y) < v.raio + e.raio) { golpe(e, v.dano, { skill: true }); aplicarCC(e, 'cong', v.cong); }
  },
  corrente(p, v) {
    let inicio = null, melhor = 1e9;
    for (const e of G.inimigos) { if (e.morto) continue; const d = U.dist(G.mouse.wx, G.mouse.wy, e.x, e.y - 20); if (d < 160 && d < melhor && U.dist(p.x, p.y, e.x, e.y) < 600) { melhor = d; inicio = e; } }
    if (!inicio) for (const e of G.inimigos) { if (e.morto) continue; const d = U.dist(p.x, p.y, e.x, e.y); if (d < 450 && d < melhor) { melhor = d; inicio = e; } }
    if (!inicio) { p.cds.corrente = 0; p.mana += custoMana(SKILLS.corrente, p.d.nivel); notificarCurto('Nenhum alvo ao alcance'); return; }
    cadeiaRaio(p.x, p.y - 30, v.saltos, v.dano, false, inicio);
  },
  meteoros(p, v) {
    const cx = G.mouse.wx, cy = G.mouse.wy + 20;
    for (let k = 0; k < v.qtd; k++) G.agenda.push({ t: k * 0.2, fn: () => {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 150, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      criarEfeito({ tipo: 'aviso', forma: 'circ', x, y, r: 80, dur: 0.6, dono: 'p', cor: '#ff8030', meteoro: true, fn: () => {
        SFX.tocar('explosao'); G.cam.shake = 6; criarEfeito({ tipo: 'explosao', x, y, r: 85, dur: 0.4, cor: '#ff6020', luz: 220 });
        criarEfeito({ tipo: 'marca', x, y, r: 60, dur: 6, cor: '#140806' }); fumaca(x, y, 8, '#2a2020'); faiscas(x, y - 10, '#ffb050', 14);
        explosaoParticulas(x, y, '#ff8030', 20, 240, { grav: 300 });
        for (const e of G.inimigos) if (!e.morto && U.dist(x, y, e.x, e.y) < 85 + e.raio) { golpe(e, v.dano, { skill: true, semProc: true }); aplicarDot(e, 'queima', p.s.dano * 0.1, 3); }
      } });
    } });
  },
  perfurante(p, v) {
    SFX.tocar('flecha'); SFX.tocar('raio');
    dispararFlecha(p.ang, v.dano, { tipo: 'flechaGrande', perfura: 99, raio: 12, skill: true, vx: Math.cos(p.ang) * 1100, vy: Math.sin(p.ang) * 1100, cor: '#ffd060', luz: true, vida: 0.7 });
  },
  chuva(p, v) {
    const x = G.mouse.wx, y = G.mouse.wy + 20;
    criarEfeito({ tipo: 'chuvaFlechas', x, y, r: v.raio, dur: v.ondas * 0.33 + 0.1, ondas: v.ondas, dano: v.dano, tick: 0.1 });
  },
  armadilha(p, v) {
    const traps = G.efeitos.filter(e => e.tipo === 'armadilha'); if (traps.length >= 3) traps[0].dur = 0;
    let x = G.mouse.wx, y = G.mouse.wy + 20; const a = U.ang(p.x, p.y, x, y), dd = Math.min(380, U.dist(p.x, p.y, x, y));
    x = p.x + Math.cos(a) * dd; y = p.y + Math.sin(a) * dd;
    criarEfeito({ tipo: 'armadilha', x, y, r: 110, dur: 30, armar: 0.5, dano: v.dano, raiz: v.raiz });
    SFX.tocar('clique');
  },
  tempestade(p, v) { p.buffs.tempestade = { t: v.dur, tick: 0, dano: v.dano, icone: '🌠', nome: 'Tempestade' }; },
};

function atualizarLaminas(dt) {
  const p = G.p, b = p.buffs.laminas; b.ang += dt * 5;
  for (const [e, t] of b.hits) { if (t - dt <= 0) b.hits.delete(e); else b.hits.set(e, t - dt); }
  for (let i = 0; i < b.qtd; i++) {
    const a = b.ang + i / b.qtd * Math.PI * 2, bx = p.x + Math.cos(a) * 72, by = p.y - 16 + Math.sin(a) * 44;
    for (const e of G.inimigos) if (!e.morto && !b.hits.has(e) && U.dist(bx, by, e.x, e.y - 16) < e.raio + 18) { b.hits.set(e, 0.35); golpe(e, b.dano, { skill: true, semProc: true }); }
  }
}

function cadeiaRaio(x0, y0, saltos, mult, semProc, primeiro) {
  const pts = [[x0, y0]], ating = new Set(); let atual = primeiro || null;
  if (!atual) { let m = 1e9; for (const e of G.inimigos) { if (e.morto) continue; const d = U.dist(x0, y0, e.x, e.y); if (d < 260 && d < m) { m = d; atual = e; } } }
  SFX.tocar('raio');
  for (let i = 0; i < saltos && atual; i++) {
    ating.add(atual); pts.push([atual.x, atual.y - 22]);
    golpe(atual, mult, { skill: !semProc, semProc: true });
    let prox = null, m = 1e9;
    for (const e of G.inimigos) { if (e.morto || ating.has(e)) continue; const d = U.dist(atual.x, atual.y, e.x, e.y); if (d < 240 && d < m) { m = d; prox = e; } }
    atual = prox;
  }
  if (pts.length > 1) { criarEfeito({ tipo: 'raio', pts, dur: 0.3, cor: '#a0d8ff', luz: 0 }); for (const [px, py] of pts.slice(1)) { faiscas(px, py + 20, '#c0e8ff', 6); criarEfeito({ tipo: 'impacto', x: px, y: py, r: 26, dur: 0.2, cor: '#a0d8ff', ang: Math.random() * 3 }); } G.flashBranco = Math.max(G.flashBranco, 0.08); }
}

/* ---------- Projéteis ---------- */
function criarProj(o) {
  if (MP.ativo) MP.aoCriarProj(o);
  G.projs.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, raio: 6, dono: 'p', vida: 1.5, perfura: 0, ating: new Set(), tipo: 'orbe', cor: '#b080ff', mult: 1, semProc: false, skill: false, ricochete: 0, altura: 18 }, o));
}
function atualizarProjs(dt) {
  const z = G.zona, p = G.p;
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const pr = G.projs[i]; let morre = false;
    pr.vida -= dt; pr.x += pr.vx * dt; pr.y += pr.vy * dt;
    if (pr.vida <= 0 || solidoProj(z, pr.x, pr.y)) morre = true;
    if (pr.rastro !== false && Math.random() < 0.5) particula(pr.x, pr.y, { z: 18, vx: U.rand(-15, 15), vy: U.rand(-15, 15), vz: pr.rastroFogo ? 40 : 0, grav: pr.rastroFogo ? -40 : 0, cor: pr.cor, vida: pr.rastroFogo ? 0.45 : 0.25, tam: pr.rastroFogo ? 4 : 2.2, brilho: true });
    if (!morre && pr.dono === 'p') {
      for (const e of G.inimigos) {
        if (e.morto || pr.ating.has(e)) continue;
        if (U.dist(pr.x, pr.y, e.x, e.y - 16) > pr.raio + e.raio + 6) continue;
        pr.ating.add(e);
        if (pr.mult > 0) golpe(e, pr.mult, { skill: pr.skill, semProc: pr.semProc, kb: 6, ang: Math.atan2(pr.vy, pr.vx) });
        if (pr.ricochete > 0) {
          let prox = null, m = 1e9; for (const o of G.inimigos) { if (o.morto || pr.ating.has(o)) continue; const d = U.dist(e.x, e.y, o.x, o.y); if (d < 300 && d < m) { m = d; prox = o; } }
          if (prox) { const a = U.ang(e.x, e.y, prox.x, prox.y), v = Math.hypot(pr.vx, pr.vy); pr.vx = Math.cos(a) * v; pr.vy = Math.sin(a) * v; pr.ricochete--; pr.vida = 0.6; pr.semProc = true; continue; }
        }
        if (pr.perfura-- <= 0) { morre = true; break; }
      }
    } else if (!morre && pr.dono === 'i') {
      if (U.dist(pr.x, pr.y, p.x, p.y - 16) < pr.raio + p.raio + 2 && !p.morto) { if (ferirJogador(pr.dano, { efeito: pr.efeito, fonte: pr.fonte })) morre = true; else if (p.iframes > 0 || p.buffs.veu || p.dash) { /* atravessa durante esquiva */ } }
    }
    if (morre) { if (pr.aoMorrer) pr.aoMorrer(pr); else if (pr.dono === 'p') explosaoParticulas(pr.x, pr.y, pr.cor, 5, 90, { z: 18 }); G.projs.splice(i, 1); }
  }
}

/* ---------- Efeitos (visuais e áreas) ---------- */
function criarEfeito(o) { G.efeitos.push(Object.assign({ t: 0 }, o)); if (MP.ativo) MP.aoCriarEfeito(o); return o; }
function fumaca(x, y, n, cor = '#3a3438') { for (let i = 0; i < n; i++) particula(x + U.rand(-20, 20), y + U.rand(-10, 10), { z: U.rand(5, 25), vx: U.rand(-20, 20), vy: U.rand(-10, 10), vz: U.rand(20, 50), grav: -10, cor, vida: U.rand(0.9, 1.6), tam: U.rand(8, 14), fumaca: true, cresce: 28 }); }
function atualizarEfeitos(dt) {
  const p = G.p;
  for (let i = G.efeitos.length - 1; i >= 0; i--) {
    const e = G.efeitos[i]; e.t += dt;
    if (e.segue) { e.x = p.x; e.y = e.tipo === 'raios' ? p.y - 30 : p.y; }
    switch (e.tipo) {
      case 'aviso':
        if (e.t >= e.dur) {
          if (e.dono === 'i' && !p.morto) {
            const dentro = e.forma === 'linha' ? U.segDist(p.x, p.y, e.x, e.y, e.x2, e.y2) < e.larg / 2 + p.raio : U.dist(p.x, p.y, e.x, e.y) < e.r + p.raio * 0.5;
            if (dentro) ferirJogador(e.dano, { efeito: e.efeito });
            if (e.forma !== 'linha') { criarEfeito({ tipo: 'explosao', x: e.x, y: e.y, r: e.r, dur: 0.3, cor: e.cor }); }
            else criarEfeito({ tipo: 'feixe', x: e.x, y: e.y, x2: e.x2, y2: e.y2, larg: e.larg, dur: 0.3, cor: e.cor });
            if (e.poca) criarEfeito({ tipo: 'poca', x: e.x, y: e.y, r: e.r, dur: 4, dano: e.dano * 0.25, tick: 0, cor: e.cor });
            if (e.som !== false) SFX.tocar('explosao');
          }
          if (e.fn) e.fn();
        }
        break;
      case 'poca':
        if (U.dist(p.x, p.y, e.x, e.y) < e.r) { e.tick -= dt; if (e.tick <= 0) { e.tick = 0.5; ferirJogador(e.dano, { efeito: 'veneno' }); } }
        break;
      case 'chama':
        e.tick -= dt; if (e.tick <= 0) { e.tick = 0.5; for (const en of G.inimigos) if (!en.morto && U.dist(en.x, en.y, e.x, e.y) < e.r + en.raio) golpe(en, 0.3, { semProc: true, cor: '#c060ff' }); }
        break;
      case 'chuvaFlechas':
        e.tick -= dt;
        if (e.tick <= 0 && e.ondas > 0) {
          e.tick = 0.33; e.ondas--; SFX.tocar('flecha');
          for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * e.r; particula(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, { z: 120, vx: 0, vy: 0, vz: -500, grav: 0, cor: '#e0d0a0', vida: 0.24, tam: 2.5 }); }
          for (const en of G.inimigos) if (!en.morto && U.dist(en.x, en.y, e.x, e.y) < e.r + en.raio) { golpe(en, e.dano, { skill: true, semProc: true }); en.lento = Math.max(en.lento || 0, 1.5); }
        }
        break;
      case 'armadilha':
        if (e.t > e.armar) for (const en of G.inimigos) if (!en.morto && !en.def.voa && en.def.ai !== 'dummy' && U.dist(en.x, en.y, e.x, e.y) < 40 + en.raio) {
          SFX.tocar('explosao'); G.cam.shake = 5; criarEfeito({ tipo: 'explosao', x: e.x, y: e.y, r: e.r, dur: 0.35, cor: '#9040ff', luz: 180 });
          explosaoParticulas(e.x, e.y, '#a060ff', 24, 200);
          for (const o of G.inimigos) if (!o.morto && U.dist(o.x, o.y, e.x, e.y) < e.r + o.raio) { golpe(o, e.dano, { skill: true }); aplicarCC(o, 'raiz', e.raiz); }
          e.dur = 0; break;
        }
        break;
    }
    if (e.t >= e.dur) G.efeitos.splice(i, 1);
  }
}
function desenharEfeitosChao(c) {
  for (const e of G.efeitos) {
    const k = e.t / e.dur;
    switch (e.tipo) {
      case 'marca': {
        const a = Math.min(1, (e.dur - e.t) / 1.2) * (e.claro ? 0.45 : 0.6);
        const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r); g.addColorStop(0, U.rgba(e.cor, a)); g.addColorStop(0.7, U.rgba(e.cor, a * 0.6)); g.addColorStop(1, U.rgba(e.cor, 0));
        c.save(); c.translate(e.x, e.y); c.scale(1, 0.62); c.translate(-e.x, -e.y); c.fillStyle = g; circ(c, e.x, e.y, e.r); c.restore();
        if (!e.claro && e.t < 1.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,120,40,${0.35 * (1 - e.t / 1.2)})`; c.beginPath(); c.ellipse(e.x, e.y, e.r * 0.5, e.r * 0.3, 0, 0, 6.28); c.fill(); c.restore(); }
        break;
      }
      case 'rachaduras': {
        const rng = mulberry32(e.semente | 0), a = Math.min(1, (e.dur - e.t) / 0.8), cresc = Math.min(1, e.t / 0.25);
        c.save(); c.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          let ang = i / 10 * 6.28 + rng() * 0.4, x = e.x, y = e.y; const L = e.r * (0.5 + rng() * 0.5) * cresc;
          c.beginPath(); c.moveTo(x, y);
          for (let s2 = 0; s2 < 5; s2++) { ang += (rng() - 0.5) * 0.8; x += Math.cos(ang) * L / 5; y += Math.sin(ang) * L / 5 * 0.62; c.lineTo(x, y); }
          c.strokeStyle = `rgba(20,10,6,${0.7 * a})`; c.lineWidth = 4; c.stroke();
          c.strokeStyle = `rgba(255,140,50,${0.8 * a * Math.max(0, 1 - e.t / 1.2)})`; c.lineWidth = 1.6; c.stroke();
        }
        c.restore(); break;
      }
      case 'aviso': {
        c.save();
        const cor = e.cor || '#ff3030';
        if (e.forma === 'linha') {
          const a = Math.atan2(e.y2 - e.y, e.x2 - e.x), L = Math.hypot(e.x2 - e.x, e.y2 - e.y);
          c.translate(e.x, e.y); c.rotate(a);
          c.fillStyle = U.rgba(cor, 0.15); c.fillRect(0, -e.larg / 2, L, e.larg);
          c.fillStyle = U.rgba(cor, 0.35); c.fillRect(0, -e.larg / 2, L * k, e.larg);
          c.strokeStyle = U.rgba(cor, 0.7); c.lineWidth = 2; c.strokeRect(0, -e.larg / 2, L, e.larg);
        } else {
          c.fillStyle = U.rgba(cor, 0.12); c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * 0.75, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = U.rgba(cor, 0.3); c.beginPath(); c.ellipse(e.x, e.y, e.r * k, e.r * 0.75 * k, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = U.rgba(cor, 0.75); c.lineWidth = 2; c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * 0.75, 0, 0, Math.PI * 2); c.stroke();
          if (e.meteoro) { const h = (1 - k) * 400; c.fillStyle = '#ff9a40'; c.shadowColor = '#ff6020'; c.shadowBlur = 20; circ(c, e.x + h * 0.3, e.y - h, 12); c.shadowBlur = 0; }
        }
        c.restore(); break;
      }
      case 'poca': {
        const a = Math.min(1, (e.dur - e.t) * 2) * 0.45;
        c.fillStyle = U.rgba(e.cor || '#60c030', a); c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * 0.7, 0, 0, Math.PI * 2); c.fill();
        if (Math.random() < 0.1) particula(e.x + U.rand(-e.r, e.r) * 0.7, e.y + U.rand(-e.r, e.r) * 0.5, { z: 0, vx: 0, vy: 0, vz: 40, grav: 0, cor: e.cor || '#9be04a', vida: 0.6 });
        break;
      }
      case 'chama': {
        const a = Math.min(1, (e.dur - e.t)) * 0.6;
        const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r); g.addColorStop(0, `rgba(200,96,255,${a})`); g.addColorStop(1, 'rgba(80,20,160,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * 0.6, 0, 0, Math.PI * 2); c.fill();
        break;
      }
      case 'chuvaFlechas':
        c.strokeStyle = 'rgba(230,210,150,0.5)'; c.lineWidth = 2; c.setLineDash([8, 8]);
        c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * 0.75, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); break;
      case 'armadilha': {
        const pronta = e.t > e.armar;
        c.fillStyle = 'rgba(0,0,0,0.4)'; elipse(c, e.x, e.y, 18, 7);
        c.strokeStyle = pronta ? '#b060ff' : '#605070'; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, 16, 6, 0, 0, Math.PI * 2); c.stroke();
        c.fillStyle = pronta ? `rgba(180,96,255,${0.5 + Math.sin(G.tempo * 6) * 0.3})` : '#504060'; circ(c, e.x, e.y - 2, 4);
        for (let i = 0; i < 6; i++) { const a = i * 1.05; c.fillStyle = '#8a8a98'; poli(c, [e.x + Math.cos(a) * 14, e.y + Math.sin(a) * 5, e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 7 - 6, e.x + Math.cos(a + 0.2) * 14, e.y + Math.sin(a + 0.2) * 5]); }
        break;
      }
      case 'anel':
        c.strokeStyle = U.rgba(e.cor, 1 - k); c.lineWidth = e.grosso ? 10 * (1 - k) + 2 : 4;
        c.beginPath(); c.ellipse(e.x, e.y, U.lerp(e.r0, e.r1, k), U.lerp(e.r0, e.r1, k) * 0.7, 0, 0, Math.PI * 2); c.stroke(); break;
    }
  }
}
function desenharEfeitosAr(c) {
  for (const e of G.efeitos) {
    const k = e.t / e.dur;
    switch (e.tipo) {
      case 'impacto': {
        c.save(); c.globalCompositeOperation = 'lighter'; c.translate(e.x, e.y); c.rotate(e.ang || 0);
        const r = e.r * (0.6 + k * 0.8), a = 1 - k;
        c.fillStyle = U.rgba(e.cor, a); poli(c, [-r, 0, -r * 0.12, -r * 0.12, 0, -r * 0.7, r * 0.12, -r * 0.12, r, 0, r * 0.12, r * 0.12, 0, r * 0.7, -r * 0.12, r * 0.12]);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.8); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, U.rgba(e.cor, 0)); c.fillStyle = g; circ(c, 0, 0, r * 0.8);
        c.restore(); break;
      }
      case 'pilar': {
        const a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85, alt = 520, w = e.larg * (1 + Math.sin(e.t * 20) * 0.04);
        c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createLinearGradient(e.x - w, 0, e.x + w, 0); g.addColorStop(0, U.rgba(e.cor, 0)); g.addColorStop(0.5, U.rgba(e.cor, 0.55 * a)); g.addColorStop(1, U.rgba(e.cor, 0));
        const g2 = c.createLinearGradient(0, e.y - alt, 0, e.y); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
        c.fillStyle = g; c.globalAlpha = 1; c.fillRect(e.x - w, e.y - alt, w * 2, alt);
        c.fillStyle = `rgba(255,255,255,${0.5 * a})`; c.fillRect(e.x - w * 0.12, e.y - alt, w * 0.24, alt);
        for (let i = 0; i < 4; i++) { const yy = e.y - ((e.t * 260 + i * 130) % alt); c.fillStyle = U.rgba(e.cor, 0.8 * a); c.font = '16px serif'; c.fillText('✦', e.x + Math.sin(e.t * 3 + i) * w * 0.6, yy); }
        c.restore(); break;
      }
      case 'raios': {
        const a = k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88;
        c.save(); c.globalCompositeOperation = 'lighter'; c.translate(e.x, e.y); c.rotate(e.t * 0.9);
        const n = 12;
        for (let i = 0; i < n; i++) {
          c.rotate(6.28 / n); const L = e.r * (0.7 + 0.3 * Math.sin(e.t * 6 + i * 1.7));
          const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, U.rgba(e.cor, 0.55 * a)); g.addColorStop(1, U.rgba(e.cor, 0));
          c.fillStyle = g; poli(c, [0, -2, L, -L * 0.07, L, L * 0.07, 0, 2]);
        }
        const g = c.createRadialGradient(0, 0, 0, 0, 0, e.r * 0.4); g.addColorStop(0, `rgba(255,255,255,${0.6 * a})`); g.addColorStop(1, U.rgba(e.cor, 0)); c.fillStyle = g; circ(c, 0, 0, e.r * 0.4);
        c.restore(); break;
      }
      case 'corte': {
        c.save(); c.translate(e.x, e.y); c.rotate(e.ang); c.globalCompositeOperation = 'lighter';
        const prog = Math.min(1, k * 1.7);
        let a0 = -e.arco / 2, a1 = U.lerp(a0, e.arco / 2, prog);
        if (e.inverso) { a0 = e.arco / 2; a1 = U.lerp(a0, -e.arco / 2, prog); }
        const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
        const R = e.r * 0.85, esp = (e.grosso ? 16 : 10) * (1 - k * 0.7);
        c.globalAlpha = 1 - k;
        const g = c.createRadialGradient(0, 0, R - esp, 0, 0, R + esp * 0.4);
        g.addColorStop(0, U.rgba(e.cor, 0)); g.addColorStop(0.7, U.rgba(e.cor, 0.55)); g.addColorStop(1, 'rgba(255,255,255,0.95)');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, R + esp * 0.4, lo, hi); c.arc(0, 0, Math.max(1, R - esp), hi, lo, true); c.closePath(); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = e.grosso ? 2.5 : 1.6; c.beginPath(); c.arc(0, 0, R + esp * 0.3, e.inverso ? Math.max(lo, a1) : Math.max(lo, a1 - 0.35), e.inverso ? Math.min(hi, a1 + 0.35) : a1); c.stroke();
        c.restore(); break;
      }
      case 'giro': {
        c.save(); c.translate(e.x, e.y); c.globalAlpha = 1 - k; c.strokeStyle = e.cor; c.shadowColor = e.cor; c.shadowBlur = 12;
        for (let i = 0; i < 3; i++) { c.lineWidth = 6 - i * 1.5; const a = k * Math.PI * 4 + i * 2.1; c.beginPath(); c.ellipse(0, 0, e.r * (0.6 + i * 0.15), e.r * 0.45 * (0.6 + i * 0.15), 0, a, a + 2.2); c.stroke(); }
        c.restore(); break;
      }
      case 'explosao': {
        const r = e.r * (0.4 + k * 0.7);
        const g = c.createRadialGradient(e.x, e.y - 10, 0, e.x, e.y - 10, r); g.addColorStop(0, `rgba(255,255,220,${0.9 * (1 - k)})`); g.addColorStop(0.4, U.rgba(e.cor, 0.7 * (1 - k))); g.addColorStop(1, U.rgba(e.cor, 0));
        c.fillStyle = g; c.beginPath(); c.ellipse(e.x, e.y - 10, r, r * 0.8, 0, 0, Math.PI * 2); c.fill(); break;
      }
      case 'raio': {
        c.save(); c.globalAlpha = 1 - k; c.strokeStyle = e.cor; c.shadowColor = e.cor; c.shadowBlur = 14; c.lineWidth = 3;
        c.beginPath();
        for (let i = 0; i < e.pts.length - 1; i++) {
          const [x0, y0] = e.pts[i], [x1, y1] = e.pts[i + 1]; c.moveTo(x0, y0);
          for (let s = 1; s <= 6; s++) { const t = s / 6; c.lineTo(U.lerp(x0, x1, t) + (s < 6 ? U.rand(-10, 10) : 0), U.lerp(y0, y1, t) + (s < 6 ? U.rand(-10, 10) : 0)); }
        }
        c.stroke(); c.lineWidth = 1; c.strokeStyle = '#fff'; c.stroke(); c.restore(); break;
      }
      case 'feixe': {
        c.save(); const a = Math.atan2(e.y2 - e.y, e.x2 - e.x), L = Math.hypot(e.x2 - e.x, e.y2 - e.y);
        c.translate(e.x, e.y - 20); c.rotate(a); c.globalAlpha = 1 - k; c.fillStyle = e.cor; c.shadowColor = e.cor; c.shadowBlur = 20;
        c.fillRect(0, -e.larg * 0.35, L, e.larg * 0.7); c.fillStyle = '#fff'; c.fillRect(0, -e.larg * 0.12, L, e.larg * 0.24); c.restore(); break;
      }
      case 'rastro':
        c.save(); c.globalAlpha = 1 - k; c.strokeStyle = e.cor; c.lineWidth = 6 * (1 - k); c.shadowColor = e.cor; c.shadowBlur = 10;
        c.beginPath(); c.moveTo(e.x1, e.y1); c.lineTo(e.x2, e.y2); c.stroke(); c.restore(); break;
    }
  }
  // lâminas orbitais
  const p = G.p;
  if (p.buffs.laminas) {
    const b = p.buffs.laminas;
    for (let i = 0; i < b.qtd; i++) {
      const a = b.ang + i / b.qtd * Math.PI * 2, bx = p.x + Math.cos(a) * 72, by = p.y - 16 + Math.sin(a) * 44;
      c.save(); c.translate(bx, by); c.rotate(G.tempo * 14); c.shadowColor = '#a0d0ff'; c.shadowBlur = 12; c.fillStyle = '#d8ecff';
      poli(c, [0, -14, 3, 0, 0, 14, -3, 0]); c.restore();
    }
  }
}

/* ---------- Drops ---------- */
function soltarDrop(o) {
  const a = Math.random() * Math.PI * 2, r = U.rand(10, 50);
  let x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r;
  if (!pontoLivre(G.zona, x, y, 6)) { x = o.x; y = o.y; }
  o.x0 = o.x; o.y0 = o.y; o.x = x; o.y = y; o.fase = Math.random() * 6; o.t = 0; o.voo = 0.5;
  G.drops.push(o);
  if (o.tipo === 'item') {
    const r = o.item.rar;
    if (r === 6) { SFX.tocar('sombrio'); SFX.tocar('lendario'); G.cam.shake = 8; banner('🌑 LUA NOVA!', o.item.nome, 'zona'); }
    if (r >= 4) { SFX.tocar(r >= 5 ? 'sombrio' : 'lendario'); notificarCurto(`${RARIDADES[r].nome}: ${o.item.nome}!`, RARIDADES[r].cor); G.agenda.push({ t: 0.5, fn: () => { criarEfeito({ tipo: 'pilar', x, y, dur: 1.6, cor: RARIDADES[r].cor, larg: 26 }); criarEfeito({ tipo: 'raios', x, y: y - 10, dur: 1.4, cor: RARIDADES[r].cor, r: 90 }); } }); }
    else if (r >= 2) SFX.tocar(r === 3 ? 'drop3' : 'drop2');
  }
}
function coletarDrops(dt) {
  const p = G.p, d = p.d;
  for (let i = G.drops.length - 1; i >= 0; i--) {
    const dr = G.drops[i]; dr.t += dt;
    const dist = U.dist(p.x, p.y, dr.x, dr.y);
    if (dr.tipo === 'ouro' && dist < 130 && dr.t > 0.3) { const a = U.ang(dr.x, dr.y, p.x, p.y); dr.x += Math.cos(a) * 420 * dt; dr.y += Math.sin(a) * 420 * dt; }
    if (dist > 34 || dr.t < dr.voo) continue;
    if (dr.tipo === 'ouro') { d.ouro += dr.valor; SFX.tocar('moeda'); texto(p.x, p.y - 60, '+' + dr.valor + ' 🪙', '#ffd34a', 12); G.drops.splice(i, 1); }
    else if (dr.tipo === 'pocao') { d.pocoes[dr.sub]++; SFX.tocar('item'); feed('+1 Poção de ' + (dr.sub === 'vida' ? 'Vida 🧪' : 'Mana 🔷'), dr.sub === 'vida' ? '#ff7080' : '#70a0ff'); G.drops.splice(i, 1); }
    else if (dr.tipo === 'item') {
      if (darItem(d, dr.item)) { SFX.tocar('item'); explosaoParticulas(dr.x, dr.y - 10, RARIDADES[dr.item.rar].cor, 12, 90, { grav: -60, brilho: true, tam: 2 }); feed(iconeItem(dr.item) + ' ' + dr.item.nome + (melhorQueAtual(dr.item) > 0 ? '  ▲ melhor' : ''), RARIDADES[dr.item.rar].cor); G.drops.splice(i, 1); G.invNovo = true; dica('item', 'Você pegou um item! Aperte I para ver e equipar. Itens melhores mostram setas verdes.'); }
      else if (!G.avisoInvT || G.tempo - G.avisoInvT > 3) { G.avisoInvT = G.tempo; notificarCurto('Inventário cheio! Venda ou desmonte itens (I).', '#ff8080'); }
    }
  }
}

/* ===================== INIMIGOS ===================== */
function escalaNivel(base, nivel, tipo) {
  if (tipo === 'hp') return base * (1 + (nivel - 1) * 0.32) * (nivel > 20 ? 1 + Math.min(30, nivel - 20) * 0.03 + Math.max(0, nivel - 50) * 0.01 : 1);
  if (tipo === 'dano') return base * (1 + (nivel - 1) * 0.2);
  return base * (1 + (nivel - 1) * 0.55);
}
function criarInimigo(tipo, x, y, nivel, o = {}) {
  const def = o.chefe ? CHEFES[tipo] : INIMIGOS[tipo];
  const multPes = G.pesadeloAtivo ? 1.25 : 1;
  const e = { id: U.uid(), tipo, def, x, y, nivel, raio: def.raio, voa: !!def.voa, ang: 0, passo: 0, fase: Math.random() * 10,
    hpMax: Math.round(escalaNivel(def.hp, nivel, 'hp') * multPes), dano: escalaNivel(def.dano, nivel, 'dano') * multPes, vel: def.vel, xp: escalaNivel(def.xp, nivel, 'xp'),
    cd: U.rand(0.5, 1.5), aggro: false, acao: null, atkAnim: 0, flash: 0, morto: false, spawnX: x, spawnY: y, movendo: false, nome: def.nome,
    cong: 0, atord: 0, raiz: 0, lento: 0, semAggroT: 0, minions: 0 };
  if (o.elite) {
    const m = U.pick(PREFIXOS_ELITE); e.elite = true; e.mod = m.id; e.nome = `${def.nome} ${m.nome}`;
    e.hpMax *= m.id === 'ancestral' ? 4.5 : 3; e.dano *= 1.35; e.xp *= 3.5; e.escalaExtra = 1.15; e.raio *= 1.15;
    if (m.id === 'furioso') e.vel *= 1.45;
  }
  const zd = G.zona && G.zona.def;
  if (def.ai !== 'selo' && def.ai !== 'dummy') { e.hpMax *= o.chefe ? DIFICULDADE.chefeHp : DIFICULDADE.hp; e.dano *= DIFICULDADE.dano; }
  if (zd && zd.poder && def.ai !== 'selo') { const k = o.chefe ? 0.85 : 1; e.hpMax *= 1 + (zd.poder.hp - 1) * k; e.dano *= 1 + (zd.poder.dano - 1) * k; e.xp *= 1.5; e.vel *= 1 + (zd.eclipse || 0) * 0.05; e.eclipsado = true; }
  if (o.chefe) { e.chefe = true; e.chefeId = tipo; e.padroes = def.padroes.slice(); e.padIdx = 0; e.padCd = 2.5; e.xp = escalaNivel(def.xp, nivel, 'xp'); e.aggro = true; e.minions = 0; }
  e.hp = e.hpMax; e.quebrado = 0; e.danoBase = e.dano;
  if (o.chefe) { // TODOS os chefes: 5 vidas com mecânicas, mais dano e mais agressivos
    // mundos 1 a 5: chefe com 1 vida só (vida cheia numa barra); do 6º mundo em diante: 5 vidas com mecânicas
    const iMundo = ZONAS.filter(z => !z.segura).findIndex(z => z.chefe === tipo || z.chefe2 === tipo);
    const vidas = o.vidas || def.vidas || (iMundo >= 0 && iMundo < 5 ? 1 : 5);
    e.hpMax *= vidas === 1 ? 1 : zd && zd.eclipse ? 0.8 : 0.55; e.dano *= 1.4; e.vel *= 1.12; e.hp = e.hpMax; e.poiseMax = e.hpMax * 0.2; e.poise = e.poiseMax;
    e.vidasMax = vidas; e.vidasRest = e.vidasMax; e.mecanica = null; e.luzT = 0; e.transicao = 0; e.escudo = false; }
  if (o.torre) { e.torre = true; e.hpMax *= o.torre.hp; e.hp = e.hpMax; e.dano *= o.torre.dano; }
  if (e.chefe || e.elite) { e.poiseMax = e.hpMax * (e.chefe ? 0.14 : 0.3); e.poise = e.poiseMax; e.poiseT = 0; }
  e.danoBase = e.dano;
  return e;
}

function atualizarInimigos(dt) {
  if (MP.ativo && !MP.host) { G.inimigos = G.inimigos.filter(e => !e.morto); for (const e of G.inimigos) if (e.def.ai === 'dummy') { e.flash -= dt; } return; }
  const pl = G.p; MP.pLocal = pl;
  try { atualizarInimigosLocal(dt, pl); } finally { G.p = pl; }
  if (!G.zona.def.segura) renascerMonstros();
}
function atualizarInimigosLocal(dt, pl) {
  let p = pl;
  for (let i = G.inimigos.length - 1; i >= 0; i--) {
    const e = G.inimigos[i];
    if (e.morto) { G.inimigos.splice(i, 1); continue; }
    p = MP.ativo && MP.jogadores.size ? MP.alvoPara(e, pl) : pl; G.p = pl;
    const dist = U.dist(e.x, e.y, p.x, p.y);
    if (dist > 1300 && !e.chefe) continue; // dorme longe do jogador
    e.flash -= dt; if (e.atkAnim > 0) e.atkAnim = Math.max(0, e.atkAnim - dt * 4);
    // dots
    for (const k of ['venenoDot', 'queimaDot', 'sangueDot']) {
      const dd = e[k]; if (!dd) continue; dd.t -= dt; dd.tick -= dt;
      if (dd.tick <= 0) { dd.tick = 0.5; danificarInimigo(e, dd.dps * 0.5, { dot: true, cor: k === 'queimaDot' ? '#ff9a40' : k === 'sangueDot' ? '#ff4060' : '#9be04a' }); if (e.morto) break; }
      if (dd.t <= 0) e[k] = null;
    }
    if (e.morto) continue;
    G.p = p; // a partir daqui a IA mira no jogador mais próximo
    if (e.poiseMax) { e.poiseT += dt; if (e.poiseT > 3 && e.quebrado <= 0) e.poise = Math.min(e.poiseMax, e.poise + e.poiseMax * 0.25 * dt); }
    if (e.quebrado > 0) { e.quebrado -= dt; e.movendo = false; e.acao = null; continue; }
    if (e.cong > 0) { e.cong -= dt; e.movendo = false; continue; }
    if (e.atord > 0) { e.atord -= dt; e.movendo = false; continue; }
    e.raiz -= dt; e.lento -= dt; e.cd -= dt;
    if (e.alvoPerdido > 0) { e.alvoPerdido -= dt; e.movendo = false; continue; }
    if (e.def.ai === 'selo') { e.movendo = false; continue; }
    if (e.def.ai === 'dummy') { e.dpsT = (e.dpsT || 0) + dt; if (e.dpsT >= 3) { if (e.dpsAcum) texto(e.x, e.y - 90, 'DPS: ' + U.fmt(e.dpsAcum / 3), '#ffd34a', 15); e.dpsAcum = 0; e.dpsT = 0; } continue; }
    // aggro
    if (!e.aggro && dist < DIFICULDADE.aggro && !p.morto && !G.zona.def.segura) { e.aggro = true; if (U.chance(0.5)) e.cd = U.rand(0.2, 0.8); }
    if (e.aggro && (dist > 900 || p.morto) && !e.chefe) { e.semAggroT += dt; if (e.semAggroT > 2) { e.aggro = false; e.hp = Math.min(e.hpMax, e.hp + e.hpMax * 0.5); } }
    if (!e.aggro) { vaguear(e, dt); continue; }
    e.ang = U.ang(e.x, e.y, p.x, p.y);
    if (e.chefe) { atualizarChefe(e, dt, dist); separar(e, i); continue; }
    if (e.acao) { executarAcao(e, dt); continue; }
    const vel = e.vel * (e.lento > 0 ? 0.5 : 1) * (p.buffs.veu ? 0 : 1);
    const ai = e.def.ai;
    const alc = e.def.alcance + p.raio;
    if (ai === 'melee' || ai === 'flyer' || ai === 'charger' || ai === 'slam' || ai === 'phaser') {
      if (ai === 'phaser' && e.cd <= 0 && dist > 120 && dist < 500) { teleporteInimigo(e, p.x + U.rand(-80, 80), p.y + U.rand(-80, 80)); e.cd = 0.8; continue; }
      if (ai === 'charger' && e.cd <= 0 && dist > 120 && dist < 380 && linhaLivre(G.zona, e.x, e.y, p.x, p.y)) { iniciarInvestida(e, 1.0); continue; }
      if (ai === 'slam' && e.cd <= 0 && dist < 110) { e.acao = { tipo: 'slam', t: 0.85, aviso: true }; criarEfeito({ tipo: 'aviso', forma: 'circ', x: e.x, y: e.y, r: 105 * (e.def.escala || 1), dur: 0.85, dono: 'i', dano: e.dano * 1.4, efeito: e.def.efeito, cor: '#ff5030' }); e.cd = e.def.cd * 2.2; continue; }
      if (dist <= alc + 6) {
        e.movendo = false;
        if (e.cd <= 0) { e.acao = { tipo: 'atk', t: ai === 'flyer' ? 0.22 : 0.38, aviso: true }; e.cd = e.def.cd; }
      } else if (e.raiz <= 0) {
        let a = e.ang;
        if (ai === 'flyer') a += Math.sin(G.tempo * 4 + e.fase) * 0.9;
        moverInimigo(e, a, vel, dt);
      }
    } else if (ai === 'ranged' || ai === 'caster' || ai === 'summoner') {
      const alcance = e.def.alcance;
      if (ai === 'summoner' && e.cd <= 0 && e.minions < 4 && dist < alcance + 100) {
        e.acao = { tipo: 'invocar', t: 0.7, aviso: true }; e.cd = 5; continue;
      }
      const ve = linhaLivre(G.zona, e.x, e.y, p.x, p.y);
      if (dist < alcance && ve && e.cd <= 0) {
        if (ai === 'caster') { e.acao = { tipo: 'conjurar', t: 0.5, aviso: true }; criarEfeito({ tipo: 'aviso', forma: 'circ', x: p.x, y: p.y, r: 70, dur: 1.0, dono: 'i', dano: e.dano * 1.3, efeito: e.def.efeito, cor: e.def.cor2 || '#ff4040', poca: e.def.forma === 'bruxa' && !e.def.capuz }); }
        else e.acao = { tipo: 'tiro', t: 0.4, aviso: true };
        e.cd = e.def.cd * U.rand(0.85, 1.2); continue;
      }
      if (e.raiz > 0) { e.movendo = false; continue; }
      if (dist > alcance * 0.85 || !ve) moverInimigo(e, e.ang, vel, dt);
      else if (dist < alcance * 0.45) moverInimigo(e, e.ang + Math.PI, vel * 0.8, dt);
      else { moverInimigo(e, e.ang + Math.PI / 2 * (Math.sin(G.tempo * 0.7 + e.fase) > 0 ? 1 : -1), vel * 0.5, dt); }
    }
    separar(e, i);
  }
}
function vaguear(e, dt) {
  e.vagT = (e.vagT || 0) - dt;
  if (e.vagT <= 0) { e.vagT = U.rand(2, 5); e.vagAng = Math.random() < 0.4 ? null : U.rand(0, Math.PI * 2); if (U.dist(e.x, e.y, e.spawnX, e.spawnY) > 160) e.vagAng = U.ang(e.x, e.y, e.spawnX, e.spawnY); }
  if (e.vagAng != null && e.vel > 0) { moverInimigo(e, e.vagAng, e.vel * 0.35, dt); e.ang = e.vagAng; } else e.movendo = false;
}
function moverInimigo(e, a, vel, dt) {
  e.movendo = true; e.passo += dt * vel / 20 * (Math.cos(a) * Math.cos(e.ang) + Math.sin(a) * Math.sin(e.ang) < -0.3 ? -1 : 1);
  const dx = Math.cos(a) * vel * dt, dy = Math.sin(a) * vel * dt;
  if (mover(e, dx, dy)) {
    for (const off of [0.8, -0.8, 1.6, -1.6]) { const b = a + off * (e.desvio || 1); if (!colide(G.zona, e.x + Math.cos(b) * vel * dt * 2, e.y + Math.sin(b) * vel * dt * 2, e.raio, e.voa)) { mover(e, Math.cos(b) * vel * dt, Math.sin(b) * vel * dt); return; } }
    e.desvio = -(e.desvio || 1);
  }
}
function separar(e, i) {
  for (let j = i - 1; j >= Math.max(0, i - 12); j--) {
    const o = G.inimigos[j]; if (o.morto) continue;
    const d = U.dist(e.x, e.y, o.x, o.y), m = e.raio + o.raio;
    if (d < m && d > 0.1) { const a = U.ang(o.x, o.y, e.x, e.y), f = (m - d) * 0.5; if (!e.chefe) mover(e, Math.cos(a) * f, Math.sin(a) * f); if (!o.chefe) mover(o, -Math.cos(a) * f, -Math.sin(a) * f); }
  }
}
function teleporteInimigo(e, x, y) {
  if (!pontoLivre(G.zona, x, y, e.raio)) return false;
  explosaoParticulas(e.x, e.y - 20, e.def.cor, 12, 100, { grav: 0 });
  e.x = x; e.y = y; explosaoParticulas(x, y - 20, e.def.cor, 12, 100, { grav: 0 });
  return true;
}
function iniciarInvestida(e, mult) {
  const p = G.p, a = U.ang(e.x, e.y, p.x, p.y), L = Math.min(420, U.dist(e.x, e.y, p.x, p.y) + 80);
  e.acao = { tipo: 'investidaPrep', t: 0.7, aviso: true, a, L, mult };
  criarEfeito({ tipo: 'aviso', forma: 'linha', x: e.x, y: e.y, x2: e.x + Math.cos(a) * L, y2: e.y + Math.sin(a) * L, larg: e.raio * 2 + 20, dur: 0.7, dono: 'x', cor: '#ff4040' });
  e.cd = (e.def.cd || 1.4) * 3.5;
}
function executarAcao(e, dt) {
  const p = G.p, a = e.acao; a.t -= dt; e.movendo = false;
  if (a.tipo === 'investida') {
    const passo = 900 * dt; const bloq = mover(e, Math.cos(a.a) * passo, Math.sin(a.a) * passo); a.dist -= passo; e.movendo = true; e.passo += dt * 30;
    if (!a.acertou && U.dist(e.x, e.y, p.x, p.y) < e.raio + p.raio + 10) { a.acertou = true; ferirJogador(e.dano * a.mult, { melee: true, fonte: e }); }
    if (Math.random() < 0.5) particula(e.x, e.y, { z: 5, vx: 0, vy: 0, vz: 20, grav: 0, cor: '#a09080', vida: 0.4, tam: 5 });
    if (a.dist <= 0 || bloq) e.acao = null;
    return;
  }
  if (a.t > 0) { if (a.tipo === 'atk' && a.t < 0.12) e.atkAnim = 1; return; }
  e.acao = null;
  switch (a.tipo) {
    case 'atk':
      e.atkAnim = 1;
      if (U.dist(e.x, e.y, p.x, p.y) < e.def.alcance + p.raio + 16) ferirJogador(e.dano, { melee: true, fonte: e, efeito: e.def.efeito });
      break;
    case 'slam': e.atkAnim = 1; G.cam.shake = Math.max(G.cam.shake, 4); break;
    case 'tiro': {
      const d = e.def, n = d.leque || 1, base = U.ang(e.x, e.y, p.x, p.y - 4);
      for (let k = 0; k < n; k++) { const ang = base + (k - (n - 1) / 2) * 0.22; tiroInimigo(e, ang, d.proj.vel, d.proj.cor, d.proj.tipo); }
      e.atkAnim = 1; break;
    }
    case 'conjurar': e.atkAnim = 1; break;
    case 'invocar': {
      for (let k = 0; k < 2; k++) { const ang = Math.random() * 6.28, x = e.x + Math.cos(ang) * 50, y = e.y + Math.sin(ang) * 50; if (!pontoLivre(G.zona, x, y)) continue; const n = criarInimigo(e.def.invoca, x, y, e.nivel); n.aggro = true; n.dono = e; n.xp *= 0.3; e.minions++; G.inimigos.push(n); explosaoParticulas(x, y, '#b070ff', 14, 100); }
      break;
    }
    case 'investidaPrep': e.acao = { tipo: 'investida', a: a.a, dist: a.L, mult: a.mult }; break;
  }
}
function tiroInimigo(e, ang, vel, cor, tipo, mult = 1) {
  criarProj({ x: e.x, y: e.y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, raio: tipo === 'flecha' ? 5 : 8, dono: 'i', dano: e.dano * mult, cor, tipo: tipo === 'gelo' || tipo === 'veneno' || tipo === 'luz' ? 'orbe' : tipo, vida: 2.4, efeito: e.def.efeito, fonte: e, luz: tipo !== 'flecha', altura: 22 });
}

/* ===================== CHEFES ===================== */
function atualizarChefe(e, dt, dist) {
  const p = G.p, d = e.def;
  if (e.vidasMax > 1) {
    if (e.transicao > 0) { e.transicao -= dt; e.movendo = false; if (e.transicao <= 0) aplicarMecanica(e); return; }
    if (e.escudo && !G.inimigos.some(o => o.selo && !o.morto && o.dono === e)) {
      e.escudo = false; e.quebrado = 3.5; e.acao = null; G.cam.shake = 14; SFX.tocar('gelo'); SFX.tocar('chefe');
      criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 20, r1: 260, dur: 0.7, cor: '#ffd34a', grosso: true }); notificar('ESCUDO QUEBRADO!', `${d.nome} está atordoado: ataque agora!`, 'nivel');
    }
    if (d.furia3 && e.vidasRest <= (e.torre ? 1 : 3) && !e.furiaDupla) { // A PARTIR DE 3 VIDAS: FÚRIA com o dobro do dano base
      e.furiaDupla = true; e.dano = e.danoBase * 2 * (e.vinganca ? 1.25 : 1); G.cam.shake = 16; SFX.tocar('chefe');
      criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 20, r1: 320, dur: 0.8, cor: '#ff2020', grosso: true }); notificar(`${d.nome}: FÚRIA!`, 'Dano dobrado a partir de agora. Cuidado redobrado!', 'nivel');
    }
    if (!e.escudo && (e.mecanica === 'luz' || e.mecanica === 'selos+luz' || e.mecanica === 'furia') && !e.acao && dist < 1400 && !p.morto) {
      e.luzT -= dt; if (e.luzT <= 0) { if (G.eclipseTotal) e.luzT = 3; else { iniciarEclipseTotal(e); e.luzT = e.mecanica === 'furia' ? 13 : 17; return; } }
    }
  } else if (!e.fase2 && e.hp < e.hpMax * 0.5) {
    e.fase2 = true; e.vel *= 1.25; SFX.tocar('chefe'); SFX.faseChefe = 1; G.cam.shake = 12;
    notificarCurto(`${d.nome} se enfurece!`, '#ff4060'); criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 20, r1: 300, dur: 0.8, cor: d.cor2 || '#ff3d7f', grosso: true });
  }
  // abandonar a luta
  if (dist > 1400 || p.morto) { e.longeT = (e.longeT || 0) + dt; if (e.longeT > 4) { e.hp = e.hpMax; e.fase2 = false; e.vel = d.vel; e.x = e.spawnX; e.y = e.spawnY; e.acao = null; e.longeT = 0; if (e.vidasMax) resetarVidas(e); } return; } else e.longeT = 0;
  if (e.acao) { atualizarPadrao(e, dt); return; }
  e.padCd -= dt;
  if (e.padCd <= 0) {
    const pad = e.padroes[e.padIdx % e.padroes.length]; e.padIdx++;
    if (e.padIdx % e.padroes.length === 0) e.padroes.sort(() => Math.random() - 0.5);
    iniciarPadrao(e, pad); e.padCd = e.mecanica === 'furia' ? 0.85 : e.fase2 ? 1.25 : 1.9; return;
  }
  const alc = 70 * (d.escala || 1) * 0.6 + p.raio;
  if (dist < alc) { e.movendo = false; if (e.cd <= 0) { e.acao = { tipo: 'atkChefe', t: 0.5, aviso: true }; e.cd = e.mecanica === 'furia' ? 0.8 : 1.1; } }
  else moverInimigo(e, e.ang, e.vel * (e.lento > 0 ? 0.6 : 1), dt);
}
function iniciarPadrao(e, pad) {
  const p = G.p, d = e.def, f2 = e.fase2;
  const cor = d.projCor || d.cor2 || '#ff5050', tipoP = d.projTipo || 'orbe';
  switch (pad) {
    case 'anel': e.acao = { tipo: 'anel', t: 0.6, aviso: true, rep: f2 ? 3 : 2, cor, tipoP }; break;
    case 'espiral': e.acao = { tipo: 'espiral', t: 3, tick: 0, a: 0, aviso: true, cor, tipoP }; break;
    case 'salva': e.acao = { tipo: 'salva', t: 1.2, tick: 0.1, rep: 3, cor, tipoP }; break;
    case 'investida': iniciarInvestida(e, 1.6); e.acao.chefe = true; break;
    case 'invocar': {
      if (e.minions >= 10) { e.padCd = 0; return; }
      e.acao = { tipo: 'invocarChefe', t: 0.9, aviso: true }; break;
    }
    case 'nova': criarEfeito({ tipo: 'aviso', forma: 'circ', x: e.x, y: e.y, r: 190, dur: 1.1, dono: 'i', dano: e.dano * 1.7, efeito: d.efeito, cor: cor }); e.acao = { tipo: 'espera', t: 1.1, aviso: true }; break;
    case 'pisao': {
      const a = U.ang(e.x, e.y, p.x, p.y);
      for (let k = 0; k < (f2 ? 5 : 3); k++) { const x = e.x + Math.cos(a) * (90 + k * 100), y = e.y + Math.sin(a) * (90 + k * 100); criarEfeito({ tipo: 'aviso', forma: 'circ', x, y, r: 85, dur: 0.7 + k * 0.3, dono: 'i', dano: e.dano * 1.3, efeito: d.efeito, cor: cor }); }
      e.acao = { tipo: 'espera', t: 0.8, aviso: true }; break;
    }
    case 'pocas': {
      for (let k = 0; k < (f2 ? 6 : 4); k++) { const x = p.x + (k ? U.rand(-160, 160) : 0), y = p.y + (k ? U.rand(-120, 120) : 0); criarEfeito({ tipo: 'aviso', forma: 'circ', x, y, r: 75, dur: 1.1 + k * 0.1, dono: 'i', dano: e.dano * 1.1, efeito: d.efeito || 'veneno', cor: cor, poca: true, som: k === 0 }); }
      e.acao = { tipo: 'espera', t: 0.6, aviso: true }; break;
    }
    case 'teleporte': e.acao = { tipo: 'sumir', t: 0.5 }; break;
    case 'raios': {
      const n = f2 ? 8 : 4, base = Math.random() * Math.PI, L = 750;
      for (let k = 0; k < n; k++) { const a = base + k * Math.PI * 2 / n; criarEfeito({ tipo: 'aviso', forma: 'linha', x: e.x, y: e.y, x2: e.x + Math.cos(a) * L, y2: e.y + Math.sin(a) * L, larg: 46, dur: 1.2, dono: 'i', dano: e.dano * 1.6, cor: cor, som: k === 0 }); }
      e.acao = { tipo: 'espera', t: 1.2, aviso: true }; break;
    }
  }
}
function atualizarPadrao(e, dt) {
  const p = G.p, a = e.acao; e.movendo = false;
  if (a.tipo === 'investida' || a.tipo === 'investidaPrep') { executarAcao(e, dt); return; }
  a.t -= dt;
  if (a.tipo === 'eclipseTotal') { if (a.t <= 0) { resolverEclipseTotal(e); e.acao = null; } return; }
  switch (a.tipo) {
    case 'espiral':
      a.tick -= dt; a.a += dt * (e.fase2 ? 2.6 : 1.9);
      if (a.tick <= 0) { a.tick = e.fase2 ? 0.08 : 0.11; const n = e.fase2 ? 4 : 3; for (let k = 0; k < n; k++) tiroInimigo(e, a.a + k * Math.PI * 2 / n, 240, a.cor, a.tipoP, 0.8); SFX.tocar('orbe'); }
      if (a.t <= 0) e.acao = null; return;
    case 'salva':
      a.tick -= dt;
      if (a.tick <= 0 && a.rep > 0) { a.tick = 0.35; a.rep--; const base = U.ang(e.x, e.y, p.x, p.y); const n = e.fase2 ? 7 : 5; for (let k = 0; k < n; k++) tiroInimigo(e, base + (k - (n - 1) / 2) * 0.16, 360, a.cor, a.tipoP, 0.9); SFX.tocar('orbe'); }
      if (a.t <= 0) e.acao = null; return;
  }
  if (a.t > 0) return;
  e.acao = null;
  switch (a.tipo) {
    case 'atkChefe':
      e.atkAnim = 1; G.cam.shake = 5; SFX.tocar('golpe');
      criarEfeito({ tipo: 'corte', x: e.x, y: e.y - 30, ang: e.ang, arco: 2.4, r: 90 * (e.def.escala || 1) * 0.6, dur: 0.25, cor: e.def.cor2 || '#ff5050' });
      if (U.dist(e.x, e.y, p.x, p.y) < 90 * (e.def.escala || 1) * 0.6 + p.raio + 10) ferirJogador(e.dano * 1.2, { melee: true, fonte: e, efeito: e.def.efeito });
      break;
    case 'anel': {
      const n = e.fase2 ? 24 : 16, off = Math.random();
      for (let k = 0; k < n; k++) tiroInimigo(e, off + k * Math.PI * 2 / n, 260, a.cor, a.tipoP, 0.9);
      SFX.tocar('explosao');
      if (--a.rep > 0) e.acao = { tipo: 'anel', t: 0.45, aviso: true, rep: a.rep, cor: a.cor, tipoP: a.tipoP };
      break;
    }
    case 'invocarChefe': {
      const qtd = e.mecanica === 'furia' ? 6 : e.fase2 ? 5 : 4;
      for (let k = 0; k < qtd; k++) { const ang = k / qtd * 6.28, x = e.x + Math.cos(ang) * 90, y = e.y + Math.sin(ang) * 90; if (!pontoLivre(G.zona, x, y)) continue; const n = criarInimigo(e.def.invoca, x, y, Math.max(1, e.nivel - 2)); n.aggro = true; n.dono = e; n.xp *= 0.3; e.minions++; G.inimigos.push(n); explosaoParticulas(x, y, e.def.cor2 || '#b070ff', 16, 120); }
      SFX.tocar('portal'); break;
    }
    case 'sumir': {
      for (let k = 0; k < 10; k++) { const ang = Math.random() * 6.28, x = p.x + Math.cos(ang) * 220, y = p.y + Math.sin(ang) * 220; if (pontoLivre(G.zona, x, y, e.raio)) { teleporteInimigo(e, x, y); break; } }
      e.acao = { tipo: 'anel', t: 0.4, aviso: true, rep: 1, cor: e.def.projCor || e.def.cor2 || '#ff5050', tipoP: e.def.projTipo || 'orbe' };
      break;
    }
  }
}

/* ---------- Povoar zona ---------- */
/* monstros renascem o tempo todo: um grupo volta ~35s depois de eliminado, longe dos jogadores */
function povoarPacote(z, pk, idx) {
  const def = z.def, extra = G.pesadeloAtivo ? 15 : 0;
  const nivel = Math.round(U.lerp(def.nivel[0], def.nivel[1] - 1, pk.frac)) + extra;
  const qtd = U.randi(3, 5) + (def.pacoteExtra || 0), elite = Math.random() < (def.eliteChance || DIFICULDADE.elite);
  const tipoBase = U.pick(def.inimigos);
  for (let k = 0; k < qtd; k++) {
    const tipo = k === 0 || Math.random() < 0.5 ? tipoBase : U.pick(def.inimigos);
    let x = pk.tx * TILE + TILE / 2 + U.rand(-60, 60), y = pk.ty * TILE + TILE / 2 + U.rand(-60, 60);
    if (!pontoLivre(z, x, y, 16)) { x = pk.tx * TILE + TILE / 2; y = pk.ty * TILE + TILE / 2; }
    const e = criarInimigo(tipo, x, y, nivel, { elite: elite && k === 0 }); e.pk = idx; G.inimigos.push(e);
  }
}
function renascerMonstros() {
  const z = G.zona; if (!z.pacotes || !z.respawn) return;
  z.tRespawn = (z.tRespawn || 0) + 1; if (z.tRespawn % 60) return; // ~1x por segundo
  const vivos = new Set(); for (const e of G.inimigos) if (!e.morto && e.pk != null) vivos.add(e.pk);
  const jogs = [G.p].concat(MP.ativo ? MP.jogadoresNaZona() : []);
  for (const k in z.respawn) {
    const idx = +k; if (vivos.has(idx)) { delete z.respawn[k]; continue; }
    if (G.tempo - z.respawn[k] < 35) continue;
    const pk = z.pacotes[idx], px = pk.tx * TILE, py = pk.ty * TILE;
    if (jogs.some(q => q && U.dist(q.x, q.y, px, py) < 650)) continue;
    povoarPacote(z, pk, idx); delete z.respawn[k];
  }
}
function povoarZona(z) {
  if (z.def.prova) { povoarProva(z); return; }
  if (z.def.mina) { G.inimigos = []; z.respawn = {}; return; }
  if (z.def.torre) { // andar da Torre: só o(s) chefe(s) daquele andar
    G.inimigos = []; z.respawn = {};
    const info = infoAndar(z.def.andar);
    const equipe = G.torreModo === 'equipe' && MP.ativo && MP.grupo ? Math.max(1, MP.membros.length) : 1;
    info.chefes.forEach((id, k) => {
      const e = criarInimigo(id, z.centro.x + (info.chefes.length > 1 ? (k ? 130 : -130) : 0), z.centro.y, info.nivel, { chefe: true, vidas: info.vidas, torre: { hp: info.hp, dano: info.dano } });
      if (equipe > 1) { e.hpMax *= 1 + 0.75 * (equipe - 1); e.hp = e.hpMax; } // mais vida para cada membro da equipe
      aplicarModTorre(e); // desafio da semana
      e.torreMec = info.mec;
      if (info.mec.vida1) { e.mecanica = info.mec.vida1; if (e.mecanica === 'luz') e.luzT = 8; }
      e.aggro = false; G.inimigos.push(e); if (k === 0) G.chefe = e; else { G.chefe2 = e; e.duoPrincipal = info.chefes[0]; }
      if (k === 0 && info.chefes.length > 1) e.duoPrincipal = info.chefes[0];
    });
    G.chefeInvocado = true; G.agenda.push({ t: 1.2, fn: () => { if (G.chefe) mostrarBannerChefe(G.chefe.def); } });
    if (info.mec.vida1 === 'selos') G.agenda.push({ t: 3, fn: () => { const c = G.chefe; if (c && !c.morto && !c.escudo) invocarSelos(c, 3); } });
    return;
  }
  G.inimigos = [];
  const def = z.def;
  if (def.id === 'vila') { G.inimigos.push(criarInimigo('boneco', 19.5 * TILE, 29 * TILE, 1)); return; }
  z.respawn = {};
  z.pacotes.forEach((pk, idx) => povoarPacote(z, pk, idx));
}
function verificarArena() {
  const z = G.zona, p = G.p;
  if (!z.arena || G.chefeInvocado || G.chefeMorto) return;
  if (MP.ativo && !MP.host) return;
  const dentro = q => q && !q.morto && q.x != null && U.dist(q.x, q.y, z.arena.x, z.arena.y) < z.arena.r * 0.85;
  if (dentro(p) || (MP.ativo && MP.jogadoresNaZona().some(dentro))) {
    const falta = tempoRenascerChefe(z.def.chefe);
    if (falta > 0) { if (!G.avisoRenascerT || G.tempo - G.avisoRenascerT > 6) { G.avisoRenascerT = G.tempo; notificarCurto(`${CHEFES[z.def.chefe].nome} renasce em ${fmtTempo(falta)}`, '#ffb060'); } return; }
    G.chefeInvocado = true;
    const id = z.def.chefe, nivel = z.def.nivel[1] + (G.pesadeloAtivo ? 15 : 0);
    const id2 = z.def.chefe2;
    const e = criarInimigo(id, z.arena.x - (id2 ? 120 : 0), z.arena.y - 60, nivel, { chefe: true });
    G.inimigos.push(e); G.chefe = e; G.chefe2 = null;
    if (id2) { const e2 = criarInimigo(id2, z.arena.x + 120, z.arena.y - 60, nivel, { chefe: true }); e.duoPrincipal = e2.duoPrincipal = id; e2.luzT = 9; G.inimigos.push(e2); G.chefe2 = e2;
      criarEfeito({ tipo: 'raios', x: e2.x, y: e2.y - 60, dur: 2, cor: CHEFES[id2].cor2 || '#ff3d7f', r: 220 }); }
    SFX.tocar('chefe'); SFX.musicaChefe(true); G.cam.shake = 14;
    criarEfeito({ tipo: 'raios', x: e.x, y: e.y - 60, dur: 2, cor: CHEFES[id].cor2 || '#ff3d7f', r: 220 });
    G.cine = { t: 2.4, x: e.x, y: e.y - 60 }; document.body.classList.add('cinema');
    explosaoParticulas(e.x, e.y - 30, CHEFES[id].cor2 || '#ff3d7f', 60, 300);
    mostrarBannerChefe(CHEFES[id]);
  }
}
function chefeDerrotado(e) {
  const d = G.p.d, id = e.chefeId;
  G.chefeMorto = true; G.chefe = null; G.chefe2 = null;
  const primeira = !d.chefes[id];
  d.chefes[id] = (d.chefes[id] || 0) + 1; passeEvento('chefes', 1, PASSE_XP.chefe); progressoChefe(id, primeira);
  if (primeira && CHEFES[id]) setTimeout(() => notificar('🖼️ Novo ícone de perfil!', `${CHEFES[id].nome.split(',')[0]} · troque no seu Perfil`, 'missao'), 3500);
  d.chefeMorteT = d.chefeMorteT || {}; d.chefeMorteT[id] = Date.now(); const zc = ZONAS.find(z => z.chefe === id); if (zc && zc.chefe2) d.chefes[zc.chefe2] = (d.chefes[zc.chefe2] || 0) + (primeira ? 1 : 0); G.eclipseTotal = null;
  G.inimigos.forEach(o => { if (o.selo && !o.morto) o.morto = true; });
  G.inimigos.forEach(o => { if (o.dono === e && !o.morto) { o.morto = true; explosaoParticulas(o.x, o.y - 20, o.def.cor, 10, 100); } });
  progressoMissao('chefe', id);
  const idx = ZONAS.findIndex(z => z.chefe === id);
  const prox = ZONAS[idx + 1];
  if (primeira && prox) { d.zonas[prox.id] = true; notificar('Nova região desbloqueada!', `${prox.nome} (níveis ${prox.nivel[0]}-${prox.nivel[1]}) — use o Portal na Vila.`, 'missao'); }
  if (primeira && id === 'nihil') { d.pesadelo = true; notificar('MODO PESADELO DESBLOQUEADO', 'Inimigos +15 níveis e itens Sombrios. Escolha a dificuldade no Portal.', 'nivel'); }
  G.zona.portais.push({ x: e.x, y: e.y + 40, destino: 'vila', nome: 'Portal para a Vila' });
  SFX.musicaChefe(false); SFX.tocar('vitoria'); G.cam.shake = 16; G.slowmo = 1.1; G.slowmoTipo = 'vitoria'; G.flashBranco = 0.7;
  explosaoParticulas(e.x, e.y - 30, '#ffd34a', 80, 340, { grav: -20, brilho: true });
  criarEfeito({ tipo: 'raios', x: e.x, y: e.y - 40, dur: 2.5, cor: '#ffe9a0', r: 320 }); criarEfeito({ tipo: 'pilar', x: e.x, y: e.y, dur: 2.5, cor: '#ffe9a0', larg: 90 });
  banner('GUARDIÃO DERROTADO', 'Um fragmento da Aurora foi recuperado', 'zona');
  esconderBarraChefe();
  salvar(true);
}

/* ---------- Torre dos Desafios: recompensas e vitória ---------- */
function sortearPocaoTorre(n) {
  const r = Math.random(), lend = 0.02 + n * 0.0015, epi = 0.10 + n * 0.0025, rara = 0.35;
  return r < lend ? 'lendaria' : r < lend + epi ? 'epica' : r < lend + epi + rara ? 'rara' : 'incomum';
}
function dropsTorre(e) {
  const d = G.p.d, n = G.zona.def.andar || 1, grande = n % 10 === 0;
  d.pedras = (d.pedras || 0) + 4; d.pocoesR = d.pocoesR || {};
  texto(e.x, e.y - 90, '+4 💎 Pedras de Refino de Arma', '#8fd8ff', 18);
  feed('+4 💎 Pedras de Refino', '#8fd8ff');
  const qtd = 2 + Math.floor(n / 25) + (grande ? 1 : 0);
  for (let i = 0; i < qtd; i++) {
    const id = sortearPocaoTorre(n), pr = POCOES_RARAS.find(q => q.id === id);
    d.pocoesR[id] = (d.pocoesR[id] || 0) + 1; feed(`+1 ${pr.nome} 🧪`, pr.cor);
    if (id === 'lendaria') SFX.tocar('lendario');
  }
  if (grande || Math.random() < 0.25) {
    const enc = gerarEncantamento(n); d.encant.push(enc);
    notificar('Encantamento obtido!', descEncantamento(enc), 'item'); SFX.tocar('lendario');
  }
  if (Math.random() < 0.03) {
    d.pergaminhos = (d.pergaminhos || 0) + 1; SFX.tocar('sombrio');
    banner('📜 PERGAMINHO DE BLINDAGEM!', 'Protege sua arma de ser destruída no refino +11 e +12', 'zona');
  }
}
function torreVencida(e) {
  const d = G.p.d, n = G.zona.def.andar || 1, z = G.zona;
  const primeira = n > (d.torre.max || 0);
  d.torre.max = Math.max(d.torre.max || 0, n); passeEvento('torre', 1, PASSE_XP.andarTorre); progressoTorre(n);
  if (primeira) { d.bilhetes = (d.bilhetes || 0) + 1; feed('+1 🎟️ Bilhete devolvido (1ª vitória no andar)', '#ffd34a'); }
  G.chefeMorto = true; G.chefe = null; G.chefe2 = null; esconderBarraChefe(); SFX.musicaChefe(false);
  G.slowmo = 1.2; G.slowmoTipo = 'vitoria'; SFX.tocar('vitoria');
  banner(`ANDAR ${n} CONCLUÍDO!`, n >= TORRE_ANDARES ? 'Você conquistou o topo da Torre!' : `Seu recorde: andar ${d.torre.max}`, 'zona');
  if (n < TORRE_ANDARES) z.portais.push({ x: z.centro.x - 90, y: z.centro.y + 60, destino: 'torre', andar: n + 1, nome: `Subir ao andar ${n + 1}` });
  z.portais.push({ x: z.centro.x + 90, y: z.centro.y + 60, destino: 'vila', nome: 'Voltar à Vila' });
  salvar(true);
}

/* ---------- Chefes com 5 vidas: mecânicas ---------- */
const RENASCER_CHEFE_MS = 10 * 60 * 1000;
/* dificuldade geral do mundo */
const DIFICULDADE = { hp: 1.6, dano: 1.35, chefeHp: 1.3, elite: 0.18, aggro: 420, perdaXpMorte: 0.08 };
const CHANCE_LUA_NOVA = { chefe: 0.05, elite: 0.005, comum: 0.0005 }; // raridade máxima
function tempoRenascerChefe(id) { const d = G.p.d, z = ZONAS.find(q => q.chefe === id), t = MP.ativo ? (z && MP.chefeT[z.id]) : d.chefeMorteT && d.chefeMorteT[id]; return t ? Math.max(0, t + RENASCER_CHEFE_MS - Date.now()) : 0; }
function fmtTempo(ms) { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
const MECANICAS_VIDA = { 4: 'selos', 3: 'luz', 2: 'selos+luz', 1: 'furia' };
const DICAS_MECANICA = {
  selos: 'Escudo ativo: destrua os SELOS dourados para expor o chefe!',
  luz: 'Eclipse Total: quando a tela escurecer, entre num CÍRCULO DE LUZ!',
  'selos+luz': 'Destrua os SELOS e fuja do Eclipse Total para os círculos de luz!',
  furia: 'ÚLTIMA VIDA — FÚRIA: ataques mais rápidos e Eclipse Total frequente!',
};
function perderVida(e) {
  const d = e.def; e.vidasRest--; e.hp = e.hpMax; e.acao = null; e.quebrado = 0; if (e.poiseMax) e.poise = e.poiseMax;
  e.transicao = 2.4; e.mecanica = MECANICAS_VIDA[e.vidasRest] || null; e.fase2 = e.vidasRest <= 2;
  e.selosExtra = false;
  if (e.torreMec) { const m = e.torreMec.vida2; e.mecanica = m === 'furia+selos' ? 'furia' : m; e.selosExtra = m === 'furia+selos'; }
  if (e.chefeId === 'domador') { e.mecanica = null; if (e.montadoAlce) domadorDerrubado(e); }
  e.vel = d.vel * (e.vidasRest === 1 ? 1.4 : e.vidasRest <= 2 ? 1.2 : 1);
  G.cam.shake = 18; G.slowmo = 0.9; G.slowmoTipo = 'vitoria'; G.flashBranco = 0.5; SFX.tocar('chefe'); SFX.faseChefe = e.vidasRest <= 2 ? 2 : 1;
  criarEfeito({ tipo: 'anel', x: e.x, y: e.y, r0: 20, r1: 360, dur: 0.9, cor: d.cor2 || '#ff3d7f', grosso: true });
  criarEfeito({ tipo: 'pilar', x: e.x, y: e.y, dur: 2.4, cor: d.cor2 || '#ffd34a', larg: 80 });
  explosaoParticulas(e.x, e.y - 40, d.cor2 || '#ffd34a', 60, 320, { brilho: true });
  // empurra o jogador para longe
  const p = G.p, a = U.ang(e.x, e.y, p.x, p.y); if (U.dist(e.x, e.y, p.x, p.y) < 200) mover(p, Math.cos(a) * 120, Math.sin(a) * 120);
  banner(`${e.vidasRest} ${e.vidasRest === 1 ? 'VIDA RESTANTE' : 'VIDAS RESTANTES'}`, e.selosExtra ? 'FÚRIA + SELOS: destrua os selos e corra para a luz no Eclipse Total!' : (DICAS_MECANICA[e.mecanica] || d.nome), 'zona');
}
function aplicarMecanica(e) {
  if (e.mecanica === 'selos' || e.mecanica === 'selos+luz') invocarSelos(e, e.mecanica === 'selos' ? 4 : 5);
  if (e.mecanica === 'luz' || e.mecanica === 'selos+luz') e.luzT = 5;
  if (e.mecanica === 'furia') { e.luzT = 6; e.acao = { tipo: 'invocarChefe', t: 0.6, aviso: true }; }
  if (e.selosExtra) invocarSelos(e, 4);
}
function invocarSelos(e, n) {
  const z = G.zona, cx = z.arena ? z.arena.x : e.x, cy = z.arena ? z.arena.y : e.y, R = z.arena ? z.arena.r * 0.62 : 260;
  for (let k = 0; k < n; k++) {
    let x = cx, y = cy;
    for (let t = 0; t < 12; t++) { const a = k / n * Math.PI * 2 + Math.random() * 0.4 + t * 0.3; x = cx + Math.cos(a) * R * (0.8 + Math.random() * 0.3); y = cy + Math.sin(a) * R * (0.8 + Math.random() * 0.3); if (pontoLivre(z, x, y, 20)) break; }
    const s = criarInimigo('selo', x, y, e.nivel); s.selo = true; s.dono = e; s.hpMax *= 1 + (G.zona.def.eclipse || 0) * 0.6; s.hp = s.hpMax;
    G.inimigos.push(s); criarEfeito({ tipo: 'pilar', x, y, dur: 1, cor: '#ffd34a', larg: 30 });
  }
  e.escudo = true; SFX.tocar('portal'); notificar('ESCUDO DO ECLIPSE', `Destrua os ${n} Selos dourados pela arena para quebrar o escudo.`, 'missao');
}
function iniciarEclipseTotal(e) {
  const z = G.zona, p = G.p, cx = z.arena ? z.arena.x : e.x, cy = z.arena ? z.arena.y : e.y, R = z.arena ? z.arena.r * 0.7 : 300;
  const zonas = [];
  for (let k = 0; k < (e.mecanica === 'furia' ? 1 : 2); k++) {
    let x = cx, y = cy;
    for (let t = 0; t < 20; t++) { const a = Math.random() * 6.283, r = R * (0.3 + Math.random() * 0.7); x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r;
      if (pontoLivre(z, x, y, 30) && U.dist(x, y, p.x, p.y) > 170 && zonas.every(q => U.dist(q.x, q.y, x, y) > 200)) break; }
    zonas.push({ x, y, r: 72 });
  }
  const dur = e.mecanica === 'furia' ? 4.2 : 5;
  G.eclipseTotal = { t: dur, dur, zonas, cor: e.def.cor2 || '#ffd34a' }; MP.aoEclipse(G.eclipseTotal);
  e.acao = { tipo: 'eclipseTotal', t: dur, aviso: true };
  SFX.tocar('chefe'); G.cam.shake = 8; notificar('ECLIPSE TOTAL!', 'Corra para um círculo de luz antes que a escuridão caia!', 'nivel');
}
function resolverEclipseTotal(e) {
  const ET = G.eclipseTotal, p = G.p && G.p.remoto ? MP.pLocal : G.p; G.eclipseTotal = null; if (!ET || p.morto) return;
  const salvo = ET.zonas.some(q => U.dist(p.x, p.y, q.x, q.y) < q.r + p.raio * 0.3);
  G.flashBranco = 0.8; G.cam.shake = 22; SFX.tocar('explosao');
  for (const q of ET.zonas) criarEfeito({ tipo: 'pilar', x: q.x, y: q.y, dur: 1.2, cor: '#fff0b0', larg: 90 });
  if (salvo) { texto(p.x, p.y - 70, 'PROTEGIDO!', '#fff0b0', 20); return; }
  if (!G.deus) aplicarDanoDireto(p.s.vidaMax * 0.9, '#ff3040');
  texto(p.x, p.y - 70, 'ENGOLIDO PELO ECLIPSE', '#ff3040', 18);
}
function parceiroCaiu(e, outro) {
  G.chefe = outro; G.chefe2 = null; $('chefe-nome').textContent = outro.def.nome;
  outro.vinganca = true; outro.vel *= 1.2; outro.dano = outro.danoBase * (outro.furiaDupla ? 2 : 1) * 1.25;
  G.cam.shake = 18; G.slowmo = 1; G.slowmoTipo = 'vitoria'; SFX.tocar('chefe');
  criarEfeito({ tipo: 'pilar', x: outro.x, y: outro.y, dur: 2, cor: '#ff2020', larg: 70 });
  banner(`${e.def.nome} caiu!`, `${outro.def.nome} entra em FÚRIA VINGATIVA (+25% de dano e velocidade)`, 'zona');
}
function resetarVidas(e) {
  e.vidasRest = e.vidasMax; e.mecanica = null; e.escudo = false; e.transicao = 0; e.luzT = 0; G.eclipseTotal = null; e.furiaDupla = false; e.dano = e.danoBase * (e.vinganca ? 1.25 : 1);
  G.inimigos.forEach(o => { if (o.selo && o.dono === e) o.morto = true; });
}

/* ---------- Missões ---------- */
function missaoAtual() { return MISSOES[G.p.d.missao.idx] || null; }
function progressoMissao(evento, dado) {
  const p = G.p, d = p.d, m = missaoAtual(), st = d.missao;
  if (m) {
    const o = m.obj;
    if (o.tipo === 'falar' && evento === 'falar' && dado === o.alvo) concluirMissao();
    else if (o.tipo === 'equipar' && evento === 'equipar') concluirMissao();
    else if (o.tipo === 'chefe' && evento === 'chefe' && dado === o.alvo) concluirMissao();
    else if (o.tipo === 'matar' && evento === 'matar' && !dado.dono && G.zona.def.id === o.zona && (!o.alvos || o.alvos.includes(dado.tipo))) { st.prog++; if (st.prog >= o.qtd) concluirMissao(); else atualizarRastreador(); }
  }
  if (evento === 'matar' && !dado.dono) {
    for (const r of d.recompensas) {
      if (r.prog >= r.qtd || r.zona !== G.zona.def.id) continue;
      if (r.tipo === 'matar' || (r.tipo === 'elite' && dado.elite)) { r.prog++; if (r.prog >= r.qtd) { notificar('Recompensa cumprida!', r.txt + ' — fale com Vargo, em Lúmen, para receber.', 'missao'); SFX.tocar('missao'); } }
    }
    atualizarRastreador();
  }
}
function concluirMissao() {
  const p = G.p, d = p.d, m = missaoAtual(); if (!m) return;
  const r = m.rec; const partes = [];
  if (r.xp) partes.push(`+${U.fmt(r.xp)} XP`);
  if (r.ouro) { d.ouro += r.ouro; partes.push(`+${U.fmt(r.ouro)} ouro`); }
  if (r.pocoes) { d.pocoes.vida += r.pocoes; d.pocoes.mana += r.pocoes; partes.push(`+${r.pocoes} poções`); }
  if (r.item) { const it = gerarItem({ slot: r.item.slot, ilvl: Math.max(d.nivel, 2), rar: r.item.rar, classe: d.classe, tipo: r.item.slot === 'arma' ? CLASSES[d.classe].armaInicial : null }); if (!darItem(d, it)) soltarDrop({ tipo: 'item', item: it, x: p.x, y: p.y }); partes.push(`Item: ${it.nome}`); G.invNovo = true; }
  d.missao.idx++; d.missao.prog = 0;
  notificar(`Missão concluída: ${m.nome}`, partes.join(' · '), 'missao');
  SFX.tocar('missao');
  if (r.xp) ganharXP(r.xp / (1 + p.s.xpPct));
  const prox = missaoAtual();
  if (prox) setTimeout(() => notificar('Nova missão: ' + prox.nome, prox.desc, 'info'), 1600);
  atualizarRastreador(); salvar(true);
}

/* ---------- Objetivo atual (seta-guia) ---------- */
function objetivoAtual() {
  const d = G.p.d, m = missaoAtual(), z = G.zona; if (!m) return null;
  const o = m.obj;
  if (z.def.torre) return null; // na Torre não há seta de missão
  if (z.def.id === 'vila') {
    if (o.tipo === 'falar') { const it = z.interativos.find(i => i.id === o.alvo); return it ? { x: it.x, y: it.y } : null; }
    if (o.tipo === 'matar' || o.tipo === 'chefe') { const pt = z.portais[0]; return pt ? { x: pt.x, y: pt.y } : null; }
    return null;
  }
  if (o.tipo === 'chefe' && ZONAS.find(zz => zz.chefe === o.alvo).id === z.def.id && !G.chefeMorto) return { x: z.arena.x, y: z.arena.y };
  if ((o.tipo === 'matar' && o.zona !== z.def.id) || (o.tipo === 'chefe' && ZONAS.find(zz => zz.chefe === o.alvo).id !== z.def.id) || o.tipo === 'falar') { const pt = z.portais[0]; return pt ? { x: pt.x, y: pt.y } : null; }
  return null;
}
