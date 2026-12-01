'use strict';
/* ===================== ITENS, ATRIBUTOS E PROGRESSÃO ===================== */

/* curva de XP longa: ~15 abates no nível 1, ~190 no 50, ~360 no 99 e ~430 no 149 (jornada de dezenas de horas) */
function xpProx(n) {
  const abates = 12 + 3.5 * Math.min(n, 100) + 1.5 * Math.max(0, n - 100);
  const xpBase = n < 100 ? 10 + 0.34 * n : 74 + (n - 100) * 2.2;
  return Math.floor(abates * xpBase * (1 + 0.55 * (n - 1)));
}
function tierIdx(ilvl) { return Math.min(5, Math.floor(ilvl / 9)); }
/* ---------- Mochila expansível (paga com ouro) ---------- */
const MOCHILA_PRECOS = [8000, 30000, 90000, 250000, 600000]; // cada compra: +8 espaços (máx. 80)
function tamMochila(d) { return INV_TAM + 8 * (d.invExtra || 0); }
function precoExpansao(d) { return MOCHILA_PRECOS[d.invExtra || 0]; }
function nivelReq(it) { return Math.min(NIVEL_MAX, Math.max(1, it.ilvl - 3)); }

function rolarRaridade(bonus = 0) {
  const r = Math.random();
  const ps = [0.001 + bonus * 0.008, 0.006 + bonus * 0.025, 0.03 + bonus * 0.07, 0.12 + bonus * 0.1, 0.32]; // drops mais difíceis
  let acc = 0;
  for (let i = 0; i < ps.length; i++) { acc += ps[i]; if (r < acc) return 5 - i; }
  return 0;
}

function gerarAfixo(slot, ilvl, existentes) {
  const pool = POOL_AFIXOS[slot].filter(s => !existentes.includes(s));
  const s = U.pick(pool.length ? pool : POOL_AFIXOS[slot]);
  return { s, v: AFIXOS[s].gen(ilvl) };
}

/* Gera um item. o: {slot, ilvl, rar, tipo, classe, unico} */
function gerarItem(o = {}) {
  const ilvl = Math.max(1, Math.round(o.ilvl || 1));
  let rar = o.rar != null ? o.rar : rolarRaridade(o.bonus || 0);
  let slot = o.slot || U.pick(SLOTS.concat(['arma', 'peito']));
  let unico = null;
  if (o.unico) { unico = UNICOS.find(u => u.id === o.unico); if (unico) { slot = unico.slot; rar = Math.max(rar, 4); } }
  if (!unico && rar >= 4 && rar <= 5 && (rar === 5 || Math.random() < 0.45)) {
    let cands = UNICOS.filter(u => u.slot === slot);
    if (slot === 'arma' && o.classe && Math.random() < 0.8) {
      const ok = cands.filter(u => CLASSES[o.classe].armas.includes(u.tipo)); if (ok.length) cands = ok;
    }
    if (cands.length) unico = U.pick(cands);
  }
  let tipo = o.tipo || null;
  if (slot === 'arma') {
    if (unico) tipo = unico.tipo;
    if (!tipo) { const cl = o.classe && CLASSES[o.classe]; tipo = (cl && Math.random() < 0.8) ? U.pick(cl.armas) : U.pick(Object.keys(ARMAS)); }
  }
  const R = RARIDADES[rar];
  const it = { uid: U.uid(), slot, tipo, rar, ilvl, up: 0, base: {}, afx: [], unico: unico ? unico.id : null, trava: false };
  if (tipo === 'arco') it.nerfArco = true;
  const variacao = U.rand(0.92, 1.08);
  if (slot === 'arma') it.base.dano = Math.round((6 + ilvl * 2.3) * ARMAS[tipo].dano * R.mult * variacao * 10) / 10;
  else if (ARMADURAS[slot].mult > 0) it.base.armadura = Math.round((3 + ilvl * 1.6) * ARMADURAS[slot].mult * R.mult * variacao);
  const nAfx = R.afixos + (slot === 'amuleto' || slot === 'anel' ? 1 : 0);
  if (unico) {
    unico.fixos.forEach(([s, v]) => it.afx.push({ s, v: v || Math.round(AFIXOS[s].gen(ilvl) * 1.5 * 1000) / 1000 }));
    while (it.afx.length < nAfx) { const a = gerarAfixo(slot, ilvl, it.afx.map(x => x.s)); it.afx.push(a); }
    it.nome = unico.nome;
  } else if (rar === 6) { // ECLIPSE: dois atributos fixos fortes + 4 aleatórios
    // atributos fixos da Lua Nova por tipo de peça (dano só na arma e nas joias, vida/armadura no resto)
    if (slot === 'arma') { it.afx.push({ s: 'danoPct', v: 0.15 }); it.afx.push({ s: 'critDano', v: 0.3 }); }
    else if (slot === 'amuleto' || slot === 'anel') { it.afx.push({ s: 'danoPct', v: 0.06 }); it.afx.push({ s: 'critPct', v: 0.03 }); }
    else { it.afx.push({ s: 'vida', v: Math.round(AFIXOS.vida.gen(ilvl) * 1.5) }); it.afx.push({ s: 'armadura', v: Math.round(AFIXOS.armadura.gen(ilvl) * 1.3) }); }
    while (it.afx.length < nAfx) it.afx.push(gerarAfixo(slot, ilvl, it.afx.map(x => x.s)));
    const lista = slot === 'arma' ? ARMAS[tipo].nomes : ARMADURAS[slot].nomes;
    it.nome = lista[tierIdx(ilvl)] + ' da Lua Nova';
    it.eclipse = true;
  } else {
    for (let i = 0; i < nAfx; i++) it.afx.push(gerarAfixo(slot, ilvl, it.afx.map(x => x.s)));
    const lista = slot === 'arma' ? ARMAS[tipo].nomes : ARMADURAS[slot].nomes;
    it.nome = lista[tierIdx(ilvl)];
    if (rar >= 2) it.nome += ' ' + U.pick(rar >= 3 ? SUFIXOS_RAROS : SUFIXOS);
  }
  // valores "flutuantes" arredondados
  it.afx.forEach(a => { if (a.v >= 1) a.v = Math.round(a.v); });
  return it;
}
const SUFIXOS = ['do Lobo', 'da Névoa', 'do Corvo', 'da Brasa', 'do Vigia', 'da Aurora', 'do Lamento', 'da Raiz'];
const SUFIXOS_RAROS = ['da Lua Negra', 'do Rei Caído', 'do Abismo', 'das Mil Almas', 'da Catedral', 'do Juramento', 'da Tempestade', 'do Véu Rasgado'];

/* Ícones pintados (img/ic/*.png) — usados na interface e nos drops */
const IC_TIPO = { espada: 'espada', machado: 'machado', katana: 'katana', adagas: 'adagas', cajado: 'cajado', arco: 'arco' };
const IC_SLOT = { elmo: 'capacete', peito: 'escudo', luvas: 'luvas', botas: 'botas', amuleto: 'amuleto', anel: 'anel' };
function arqIcone(it) { return it.slot === 'arma' ? (IC_TIPO[it.tipo] || 'espada') : (IC_SLOT[it.slot] || 'diamante'); }
function icoHTML(nome, cls = '') { return `<img class="ico ${cls}" src="img/ic/${nome}.png" alt="" draggable="false">`; }
function iconeHTML(it, cls) { return icoHTML(arqIcone(it), cls); }
const IMG_IC = {};
function imgIcone(nome) { let i = IMG_IC[nome]; if (!i) { i = IMG_IC[nome] = new Image(); i.src = `img/ic/${nome}.png`; } return i; }
function iconeItem(it) { return it.slot === 'arma' ? ARMAS[it.tipo].icone : SLOT_ICONE[it.slot]; }
function nomeItem(it) { return (it.ref ? `[+${it.ref}] ` : '') + it.nome + (it.up ? ` +${it.up}` : ''); }
function valorItem(it) { return Math.round(4 * (1 + it.ilvl) * Math.pow(it.rar + 1, 1.6) * (1 + it.up * 0.25)); }
function fragmentosItem(it) { return Math.max(1, Math.floor((it.rar + 1) * (1 + it.ilvl / 15) * (it.rar >= 4 ? 2 : 1))); }
function armaDaClasse(it, d) { return it.slot !== 'arma' || CLASSES[d.classe].armas.includes(it.tipo); }
function classesDaArma(tipo, gen) { return Object.values(CLASSES).filter(c => c.armas.includes(tipo)).map(c => c.nome[gen || 'm'] || c.nome.m || c.nome); }
function podeUsar(it, d) {
  if (it.slot === 'arma' && !CLASSES[d.classe].armas.includes(it.tipo)) return 'Sua classe não usa ' + ARMAS[it.tipo].nome;
  if (nivelReq(it) > d.nivel) return 'Requer nível ' + nivelReq(it);
  return null;
}
function upMult(it) { return (1 + 0.08 * it.up) * (1 + REF_BONUS[it.ref || 0]); }
function gerarEncantamento(andar) {
  const tipo = U.pick(Object.keys(ENCANTAMENTOS)), tier = U.clamp(1 + Math.floor((andar - 1) / 20) + (Math.random() < 0.15 ? 1 : 0), 1, 5);
  return { uid: U.uid(), tipo, tier };
}
function descEncantamento(enc) { const E = ENCANTAMENTOS[enc.tipo]; return `${E.icone} ${E.nome} ${ROMANO[enc.tier]}: ${AFIXOS[E.s].fmt(E.v[enc.tier - 1])}`; }

/* ---------- Cálculo de atributos do personagem ----------
   override: {slot: item|null} para simular trocas (comparação) */
function calcStats(d, override) {
  const cl = CLASSES[d.classe];
  const s = {
    for: d.attrs.for, des: d.attrs.des, int: d.attrs.int, vit: d.attrs.vit,
    vida: 0, mana: 0, armadura: 0, danoPct: 0, critPct: 0.05, critDano: 0.5, velAtq: 0, velMov: 0,
    rouboVida: 0, regenVida: 0, cdr: 0, ouroPct: 0, xpPct: 0, skillPct: 0,
    armaDano: 4, armaTipo: cl.armaInicial, efeitos: {},
  };
  const eq = Object.assign({}, d.equip, override || {});
  for (const slot of SLOTS) {
    const it = eq[slot]; if (!it || !armaDaClasse(it, d)) continue;
    const m = upMult(it);
    if (it.base.dano) { s.armaDano = it.base.dano * m; s.armaTipo = it.tipo; }
    if (it.base.armadura) s.armadura += it.base.armadura * m;
    for (const a of it.afx) s[a.s] += a.v * (1 + it.up * 0.03);
    if (it.enc && ENCANTAMENTOS[it.enc.tipo]) { const E = ENCANTAMENTOS[it.enc.tipo]; s[E.s] += E.v[it.enc.tier - 1]; }
    if (it.unico) { const u = UNICOS.find(x => x.id === it.unico); if (u) s.efeitos[u.efeito] = true; }
  }
  const raca = RACAS[(d.visual && d.visual.raca) || 'humano'] || RACAS.humano;
  s.vidaPctRaca = 0; for (const k in raca.bonus) s[k] = (s[k] || 0) + raca.bonus[k];
  const P = id => (d.passivas && d.passivas[id]) || 0;
  // passivas
  s.armadura *= 1 + 0.08 * P('peleFerro');
  s.rouboVida += 0.01 * P('sedeSangue');
  s.furia = 0.04 * P('furia');
  s.critPct += 0.02 * P('fio');
  s.velAtq += 0.05 * P('fluxo');
  s.eco = 0.05 * P('eco');
  s.skillPct += 0.06 * P('catalisador');
  s.barreira = 0.05 * P('barreira');
  s.critDano += 0.10 * P('olhoAguia');
  s.velMov += 0.03 * P('passosLeves');
  s.esquivaMult = (1 - 0.08 * P('passosLeves')) * (s.efeitos.andarilho ? 0.5 : 1);
  s.multiflecha = 0.08 * P('multiflecha');

  s.vidaMax = Math.round((70 + s.vit * 11 + d.nivel * 9 + s.vida) * (1 + 0.03 * P('peleFerro') + s.vidaPctRaca));
  s.manaMax = Math.round((50 + s.int * 5 + d.nivel * 3 + s.mana) * (1 + 0.10 * P('mente')));
  const prim = s[cl.primario];
  s.dano = s.armaDano * (1 + prim * 0.02 + s.for * 0.004) * (1 + s.danoPct);
  s.critPct = Math.min(0.75, s.critPct + s.des * 0.002);
  s.armadura = Math.round(s.armadura + s.for * 0.6 + s.vit * 0.3);
  s.reducao = Math.min(0.8, s.armadura / (s.armadura + 40 + d.nivel * 12));
  s.velAtqMult = 1 + s.velAtq + s.des * 0.003;
  s.regenMana = 1.5 + s.int * 0.12 + 0.6 * P('mente');
  s.regenVida += s.vit * 0.05;
  s.cdr = Math.min(0.4, s.cdr);
  s.velocidade = 200 * (1 + s.velMov);
  s.arma = ARMAS[s.armaTipo];
  s.dps = s.dano * s.arma.vel * s.velAtqMult / 0.62 * (1 + s.critPct * s.critDano);
  return s;
}

function custoMana(sk, nivel) { return Math.round(sk.mana * (1 + nivel * 0.03)); }

/* ---------- Aparência padrão ---------- */
function visualPadrao(gen) {
  return { raca: 'humano', fisico: 'atletico', altura: 1, pele: PELES[2], olhos: OLHOS[0], expressao: 'determinado', marca: 'nenhuma', barba: 'nenhuma',
    cabelo: gen === 'f' ? 'longo' : 'curto', corCabelo: CORES_CABELO[1], capa: CORES_CAPA[0], capaEstilo: 'longa', roupa: null, roupa2: null };
}

/* ---------- Novo personagem ---------- */
function novoPersonagem(nome, gen, classe, visual) {
  const cl = CLASSES[classe];
  const d = {
    versao: VERSAO_SAVE, nome, gen, classe, visual,
    nivel: 1, xp: 0, attrs: Object.assign({}, cl.base), pontosAttr: 0, pontosSkill: 0,
    skills: {}, passivas: {}, inv: new Array(INV_TAM).fill(null), equip: {},
    ouro: 40, frag: 0, pocoes: { vida: 4, mana: 3 },
    missao: { idx: 0, prog: 0 }, recompensas: [], chefes: {}, zonas: { vila: true, floresta: true },
    pesadelo: false, dificuldade: 0, tempoJogo: 0, abates: 0, mortes: 0, zonaAtual: 'vila', pedras: 0, pergaminhos: 0, encant: [], torre: { max: 0 }, pocoesR: {}, bilhetes: BILHETES_INICIAIS, autoPot: autoPotPadrao(), montarias: [], craw: 0, cristais: 0, mina: { p: {}, q: {} }, prova: { etapa: 0 }, emporio: { dia: '', comprado: {} },
    loja: null, arsenal: null, dicas: {}, criadoEm: Date.now(),
  };
  d.tutorial = {};
  cl.skills.forEach(id => d.skills[id] = 0);
  d.skills[cl.skills[0]] = 1;
  cl.passivas.forEach(id => d.passivas[id] = 0);
  SLOTS.forEach(s => d.equip[s] = null);
  d.equip.arma = gerarItem({ slot: 'arma', tipo: cl.armaInicial, ilvl: 1, rar: 0 });
  d.equip.peito = gerarItem({ slot: 'peito', ilvl: 1, rar: 0 });
  return d;
}

function corrigirSave(d) {
  // Garante compatibilidade com saves antigos
  const cl = CLASSES[d.classe];
  d.inv = d.inv || []; d.invExtra = d.invExtra || 0; while (d.inv.length < tamMochila(d)) d.inv.push(null);
  d.equip = d.equip || {}; SLOTS.forEach(s => { if (!(s in d.equip)) d.equip[s] = null; });
  if (d.equip.arma && !armaDaClasse(d.equip.arma, d)) { // arma de outra classe equipada (versões antigas): volta para a mochila
    const it = d.equip.arma, vaga = d.inv.indexOf(null); d.equip.arma = null;
    if (vaga >= 0) d.inv[vaga] = it; else d.inv.push(it);
    d.avisoArma = it.nome || 'arma';
  }
  // nerf do arco: corrige arcos gerados antes do ajuste de dano (-25%)
  for (const it of d.inv.concat(Object.values(d.equip))) if (it && it.tipo === 'arco' && !it.nerfArco && it.base.dano) { it.base.dano = Math.round(it.base.dano * 0.75 * 10) / 10; it.nerfArco = true; }
  for (const it of d.inv.concat(Object.values(d.equip))) if (it && it.rar === 6 && / do Eclipse$/.test(it.nome)) it.nome = it.nome.replace(/ do Eclipse$/, ' da Lua Nova');
  d.pedras = d.pedras || 0; d.pergaminhos = d.pergaminhos || 0; d.encant = d.encant || []; d.torre = d.torre || { max: 0 };
  d.zonas = d.zonas || {}; d.chefes = d.chefes || {};
  ZONAS.forEach((z, i) => { if (z.chefe && d.chefes[z.chefe] && ZONAS[i + 1]) d.zonas[ZONAS[i + 1].id] = true; });
  d.trajes = Array.isArray(d.trajes) ? d.trajes.filter(id => TRAJE(id)) : []; if (d.traje && !TRAJE(d.traje)) d.traje = null; if (d.traje === undefined) d.traje = null;
  d.skills = d.skills || {}; cl.skills.forEach(id => { if (d.skills[id] == null) d.skills[id] = 0; });
  d.passivas = d.passivas || {}; cl.passivas.forEach(id => { if (d.passivas[id] == null) d.passivas[id] = 0; });
  d.pocoes = d.pocoes || { vida: 0, mana: 0 }; d.pocoesR = d.pocoesR || {}; if (d.bilhetes == null) d.bilhetes = BILHETES_INICIAIS; d.autoPot = Object.assign(autoPotPadrao(), d.autoPot || {}); d.montarias = d.montarias || []; if (d.eclisitia != null) { d.craw = (d.craw || 0) + d.eclisitia; delete d.eclisitia; } if (d.craw == null) d.craw = 0; d.cristais = d.cristais || 0; d.mina = d.mina || { p: {}, q: {} }; d.prova = d.prova || { etapa: 0 }; d.emporio = d.emporio || { dia: '', comprado: {} }; d.missao = d.missao || { idx: 0, prog: 0 };
  d.recompensas = d.recompensas || []; d.chefes = d.chefes || {}; d.zonas = d.zonas || { vila: true, floresta: true };
  d.dicas = d.dicas || {}; d.frag = d.frag || 0; d.tutorial = d.tutorial || {};
  d.visual = Object.assign(visualPadrao(d.gen), d.visual || {});
  if (d.visual.rosto === 'barba' && !d.visual.barba) d.visual.barba = 'curta';
  if (d.visual.rosto === 'cicatriz' || d.visual.rosto === 'pintura') d.visual.marca = d.visual.marca === 'nenhuma' ? d.visual.rosto : d.visual.marca;
  d.versao = VERSAO_SAVE;
  return d;
}

function slotLivre(d) { return d.inv.findIndex(x => !x); }
function darItem(d, it) { const i = slotLivre(d); if (i < 0) return false; d.inv[i] = it; if (typeof progressoItem === 'function') progressoItem(it); return true; }

/* ---------- Loja e Arsenal ---------- */
function gerarLoja(d) {
  const itens = [];
  for (let i = 0; i < 8; i++) {
    const rar = Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1;
    itens.push(gerarItem({ ilvl: d.nivel, rar, classe: d.classe }));
  }
  d.loja = { itens, nivel: d.nivel };
}
function gerarArsenal(d) {
  const cl = CLASSES[d.classe]; const itens = [];
  cl.armas.forEach(t => itens.push(gerarItem({ slot: 'arma', tipo: t, ilvl: d.nivel + 1, rar: 2 })));
  itens.push(gerarItem({ slot: 'arma', tipo: U.pick(cl.armas), ilvl: d.nivel + 2, rar: 3 }));
  d.arsenal = { itens, nivel: d.nivel };
}
function precoPocao(tipo, nivel) { return Math.round((tipo === 'vida' ? 12 : 10) + nivel * 3); }
function precoCompra(it) { return valorItem(it) * 4; }

/* ---------- Forja ---------- */
function custoMelhoria(it) {
  return { ouro: Math.round(60 * Math.pow(it.up + 1, 2) * (1 + it.ilvl / 10)), frag: (it.up + 1) * 2 + it.rar };
}
const CHANCE_MELHORIA = [1, 1, 1, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3];
function custoEncantar(it) { return { ouro: Math.round(80 * (1 + it.ilvl / 6) * (it.rar + 1)), frag: 3 + it.rar }; }

/* ---------- Recompensas (quadro) ---------- */
function gerarRecompensa(d) {
  const zonas = ZONAS.filter(z => z.id !== 'vila' && d.zonas[z.id]);
  const z = U.pick(zonas);
  const nv = Math.round((z.nivel[0] + z.nivel[1]) / 2);
  if (Math.random() < 0.3) {
    const qtd = U.randi(2, 4);
    return { id: U.uid(), tipo: 'elite', zona: z.id, qtd, prog: 0, txt: `Abata ${qtd} inimigos de elite em ${z.nome}`,
      rec: { ouro: Math.round(nv * 30 * qtd), xp: Math.round(xpProx(nv) * 0.12 * qtd), frag: 3 * qtd } };
  }
  const qtd = U.randi(15, 30);
  return { id: U.uid(), tipo: 'matar', zona: z.id, qtd, prog: 0, txt: `Abata ${qtd} inimigos em ${z.nome}`,
    rec: { ouro: Math.round(nv * 4 * qtd), xp: Math.round(xpProx(nv) * 0.012 * qtd), frag: Math.ceil(qtd / 6) } };
}
