/* =====================================================================
   PROGRESSO: Conquistas · Bestiário · Contratos e Reputação · Eventos ·
   Chefe Mundial · Torre Semanal · Perfil público
   ===================================================================== */
function est(d) { d.est = d.est || {}; return d.est; }
function somaChefes(d) { return Object.values(d.chefes || {}).reduce((a, b) => a + (+b || 0), 0); }
const ZONAS_COMBATE = () => ZONAS.filter(z => !z.segura && z.inimigos && !z.torre);

/* =================== CONQUISTAS =================== */
const CAT_CONQ = { combate: ['⚔️', 'Combate'], explor: ['🗺️', 'Exploração'], torre: ['🗼', 'Torre e Mina'], forja: ['🔨', 'Forja'], colecao: ['💎', 'Coleção'], social: ['🤝', 'Social e Passe'], secreta: ['❓', 'Secretas'] };
function listaConquistas() {
  if (listaConquistas.c) return listaConquistas.c;
  const L = [], add = (cat, id, nome, desc, pts, meta, o = {}) => L.push(Object.assign({ cat, id, nome, desc, pts, meta }, o));
  const degraus = (cat, id, nomes, desc, valores, pts, f, icone) => valores.forEach((v, i) => add(cat, `${id}${i + 1}`, nomes[i], desc.replace('{n}', U.fmt(v)), pts[i], d => [Math.min(v, f(d)), v], { icone }));
  // ---- combate
  degraus('combate', 'abates', ['Primeiro Sangue', 'Caçador', 'Flagelo das Trevas', 'Exterminador', 'A Morte Encarnada'], 'Derrote {n} monstros', [100, 1000, 10000, 50000, 100000], [10, 15, 25, 40, 60], d => d.abates || 0, '⚔️');
  degraus('combate', 'elites', ['Caça Grossa', 'Matador de Elites', 'Pesadelo dos Elites'], 'Derrote {n} monstros de elite', [25, 250, 1000], [10, 25, 40], d => est(d).elites || 0, '💀');
  degraus('combate', 'seq', ['Em Chamas', 'Imparável'], 'Faça uma sequência de {n} abates', [50, 150], [15, 30], d => est(d).seqMax || 0, '🔥');
  degraus('combate', 'golpe', ['Mão Pesada', 'Golpe do Fim do Mundo'], 'Cause {n} de dano num único golpe', [10000, 100000], [15, 35], d => est(d).golpeMax || 0, '💥');
  degraus('combate', 'chefes', ['Caçador de Guardiões', 'Algoz de Guardiões', 'Lenda das Arenas'], 'Derrote chefes de região {n} vezes', [10, 50, 200], [15, 30, 50], somaChefes, '👑');
  ZONAS.filter(z => z.chefe).forEach(z => { const c = CHEFES[z.chefe];
    add('combate', 'ch_' + z.chefe, c.nome.split(',')[0], `Derrote ${c.nome} (${z.nome})`, 10, d => [Math.min(1, (d.chefes || {})[z.chefe] || 0), 1], { icone: '🐉' }); });
  add('combate', 'pesadelo', 'Pesadelo Desperto', 'Derrote um chefe no modo Pesadelo', 25, d => [Math.min(1, est(d).chefesPes || 0), 1], { icone: '😈' });
  degraus('combate', 'mundial', ['Contra o Colosso', 'Guerreiro do Mundo'], 'Participe da derrota de {n} Chefe(s) Mundial(is)', [1, 10], [20, 40], d => est(d).mundiais || 0, '🌍');
  add('combate', 'mundialTop', 'Campeão do Mundo', 'Fique em 1º no dano contra um Chefe Mundial', 50, d => [Math.min(1, est(d).mundialTop1 || 0), 1], { icone: '🥇' });
  // ---- exploração
  degraus('explor', 'nivel', ['Desperto', 'Aventureiro', 'Veterano', 'Campeão', 'Herói Lendário', 'Mito Vivo', 'Portador Supremo'], 'Alcance o nível {n}', [10, 25, 50, 75, 100, 125, 150], [5, 10, 15, 20, 30, 40, 60], d => d.nivel, '⭐');
  const nZ = () => ZONAS.filter(z => !z.segura && !z.torre && !z.mina && !z.prova && z.inimigos).length;
  degraus('explor', 'zonas', ['Andarilho', 'Desbravador'], 'Libere {n} regiões', [4, 8], [10, 20], d => Object.keys(d.zonas || {}).filter(k => k !== 'vila').length, '🧭');
  add('explor', 'zonasTodas', 'Cartógrafo do Eclipse', 'Libere todas as regiões do mundo', 50, d => [Math.min(nZ(), Object.keys(d.zonas || {}).filter(k => k !== 'vila').length), nZ()], { icone: '🗺️' });
  degraus('explor', 'tempo', ['Primeira Vigília', 'Dedicado', 'Morador de Lúmen', 'Guardião Eterno'], 'Jogue por {n} horas', [1, 10, 50, 100], [5, 15, 30, 50], d => Math.floor((d.tempoJogo || 0) / 3600), '⏳');
  degraus('explor', 'bestRegiao', ['Naturalista', 'Enciclopédia Viva'], 'Complete o Bestiário de {n} região(ões)', [1, 5], [20, 50], d => regioesCompletas(d).length, '📖');
  degraus('explor', 'bestEntradas', ['Observador', 'Estudioso das Feras'], 'Descubra {n} monstros no Bestiário', [20, 60], [10, 30], d => listaBestiario().filter(b => (abTipo(d, b.id)) >= BEST_ETAPAS[0]).length, '🔎');
  // ---- torre e mina
  degraus('torre', 'torre', ['O Primeiro Degrau', 'Desafiante', 'Conquistador da Torre', 'Senhor da Torre', 'Lenda da Torre', 'O Topo do Mundo'], 'Vença o andar {n} da Torre', [1, 10, 25, 50, 75, 100], [10, 15, 25, 40, 55, 80], d => (d.torre && d.torre.max) || 0, '🗼');
  degraus('torre', 'andares', ['Escalador', 'Incansável'], 'Vença {n} andares da Torre no total', [50, 200], [15, 35], d => est(d).andares || 0, '🧗');
  add('torre', 'torreSem', 'Pódio da Torre', 'Termine no top 3 do Desafio Semanal da Torre', 40, d => [Math.min(1, est(d).torreSemTop || 0), 1], { icone: '🏅' });
  degraus('torre', 'cristais', ['Picareta Nova', 'Minerador', 'Barão do Cristal'], 'Quebre {n} cristais na Mina', [10, 100, 500], [10, 20, 40], d => est(d).cristais || 0, '⛏️');
  add('torre', 'cristalAnc', 'Coração Ancestral', 'Quebre um Cristal Ancestral', 30, d => [Math.min(1, est(d).cristalAnc || 0), 1], { icone: '🔮' });
  // ---- forja
  degraus('forja', 'ref', ['Brilho Novo', 'Brilho Arcano', 'Obra-Prima'], 'Refine um equipamento até +{n}', [6, 10, 12], [10, 30, 60], d => d.refMax || 0, '🔨');
  degraus('forja', 'refinos', ['Aprendiz de Ferreiro', 'Mestre Ferreiro'], 'Faça {n} refinos bem-sucedidos', [20, 150], [10, 30], d => est(d).refinos || 0, '⚒️');
  // ---- coleção
  degraus('colecao', 'trajes', ['Estiloso', 'Passarela de Lúmen', 'Guarda-Roupa Real'], 'Tenha {n} trajes', [5, 15, 30], [10, 20, 40], d => (d.trajes || []).length, '👘');
  degraus('colecao', 'montarias', ['Cavaleiro', 'Domador', 'Mestre dos Estábulos'], 'Tenha {n} montarias', [1, 4, 8], [10, 20, 40], d => (d.montarias || []).length, '🐎');
  degraus('colecao', 'unicos', ['Relíquia', 'Colecionador de Relíquias', 'Museu Ambulante'], 'Encontre {n} itens únicos diferentes', [1, 10, 25], [10, 25, 50], d => (est(d).unicos || []).length, '🌟');
  degraus('colecao', 'titulos', ['Honrado', 'Ilustre'], 'Conquiste {n} títulos', [10, 25], [15, 30], d => listaTitulos().filter(t => t.ok(d)).length, '🏷️');
  degraus('colecao', 'icones', ['Retratista', 'Galeria de Lúmen'], 'Libere {n} ícones de perfil', [20, 50], [15, 30], d => listaAvatares().filter(a => a.ok(d) && !d.avTodos).length, '🖼️');
  degraus('colecao', 'craw', ['Bolsa de Craw', 'Tesouro de Craw'], 'Junte {n} Craw', [1000, 10000], [10, 25], d => d.craw || 0, '✦');
  degraus('colecao', 'ouro', ['Bolso Cheio', 'Magnata'], 'Tenha {n} de ouro', [100000, 5000000], [10, 30], d => d.ouro || 0, '🪙');
  // ---- social e passe
  add('social', 'grupo', 'Companheiros de Jornada', 'Entre num grupo com outro jogador', 10, d => [Math.min(1, est(d).grupo || 0), 1], { icone: '👥' });
  degraus('social', 'chat', ['Boa Prosa', 'Voz de Lúmen'], 'Envie {n} mensagens no chat', [50, 500], [5, 15], d => est(d).chat || 0, '💬');
  degraus('social', 'contratos', ['Contratado', 'Mercenário de Confiança', 'Lenda do Mural'], 'Complete {n} contratos', [10, 50, 200], [10, 25, 50], d => est(d).contratos || 0, '📋');
  FACCOES.forEach(f => add('social', 'rep_' + f.id, `Exaltado: ${f.nome}`, `Chegue a Exaltado com ${f.nome}`, 40, d => [Math.min(REP_NIVEIS[4].min, repDe(d, f.id)), REP_NIVEIS[4].min], { icone: f.icone }));
  degraus('social', 'passe', ['Temporada em Andamento', 'Temporada Completa'], 'Alcance o nível {n} do Passe de Batalha', [25, 50], [15, 35], d => d.passe ? Math.min(PASSE.niveis, Math.floor(d.passe.xp / PASSE.xpNivel)) : 0, '🦅');
  add('social', 'presente', 'Mimado pelo Admin', 'Receba um presente do Administrador', 5, d => [Math.min(1, est(d).presentes || 0), 1], { icone: '🎁' });
  // ---- secretas (o nome aparece só depois de liberar)
  add('secreta', 'boneco', 'Saco de Pancadas', 'Bata 1.000 vezes no boneco de treino', 15, d => [Math.min(1000, est(d).boneco || 0), 1000], { secreta: true, icone: '🎯' });
  add('secreta', 'afk', 'Contemplando o Farol', 'Fique 5 minutos parado na vila', 10, d => [Math.min(1, est(d).afk || 0), 1], { secreta: true, icone: '🗼' });
  add('secreta', 'mortes', 'Teimosia Imortal', 'Morra 100 vezes (e continue tentando)', 15, d => [Math.min(100, d.mortes || 0), 100], { secreta: true, icone: '⚰️' });
  add('secreta', 'coruja', 'Coruja da Madrugada', 'Jogue entre 3h e 5h da manhã', 10, d => [Math.min(1, est(d).coruja || 0), 1], { secreta: true, icone: '🦉' });
  add('secreta', 'falido', 'Bolsos Vazios', 'Fique com exatamente 0 de ouro', 10, d => [Math.min(1, est(d).falido || 0), 1], { secreta: true, icone: '🕳️' });
  add('secreta', 'azar', 'Lágrimas de Ferreiro', 'Falhe 5 refinos seguidos', 15, d => [Math.min(5, est(d).falhaSeqMax || 0), 5], { secreta: true, icone: '😭' });
  add('secreta', 'pocoes', 'Alquimista Viciado', 'Use 1.000 poções', 15, d => [Math.min(1000, est(d).pocoes || 0), 1000], { secreta: true, icone: '🧪' });
  add('secreta', 'pescador', 'Turista do Pântano', 'Morra no Charco das Lamúrias 10 vezes', 10, d => [Math.min(10, est(d).mortesPantano || 0), 10], { secreta: true, icone: '🐸' });
  return (listaConquistas.c = L);
}
// recompensas por pontos acumulados
const CONQ_RECOMP = [
  { pts: 100, r: { t: 'craw', n: 150 }, txt: '150 Craw' },
  { pts: 250, r: { t: 'moldura', cor: '#ff5ab4', nome: 'Moldura Glória' }, txt: 'Moldura Glória (perfil)' },
  { pts: 400, r: { t: 'multi', itens: [{ t: 'pedras', n: 10 }, { t: 'bilhetes', n: 3 }] }, txt: '10 Pedras + 3 Bilhetes' },
  { pts: 600, r: { t: 'titulo', id: 'conq600' }, txt: 'Título “Colecionador de Glórias”' },
  { pts: 850, r: { t: 'craw', n: 500 }, txt: '500 Craw' },
  { pts: 1100, r: { t: 'moldura', cor: '#40ffd0', nome: 'Moldura Lendária' }, txt: 'Moldura Lendária (perfil)' },
  { pts: 1400, r: { t: 'multi', itens: [{ t: 'titulo', id: 'conq1400' }, { t: 'craw', n: 1000 }] }, txt: 'Título “Imortal de Lúmen” + 1.000 Craw' },
];
const pontosConq = d => listaConquistas().reduce((s, c) => s + ((d.conq || {})[c.id] ? c.pts : 0), 0);
const totalPontos = () => listaConquistas().reduce((s, c) => s + c.pts, 0);
function darRecProgresso(d, r) {
  if (r.t === 'multi') { r.itens.forEach(x => darRecProgresso(d, x)); return; }
  if (r.t === 'moldura') { d.moldurasExtra = d.moldurasExtra || []; if (!d.moldurasExtra.includes(r.cor)) d.moldurasExtra.push(r.cor); return; }
  if (r.t === 'titulo') { d.titulosExtra = d.titulosExtra || []; if (!d.titulosExtra.includes(r.id)) d.titulosExtra.push(r.id); return; }
  aplicarPresente(d, r);
}
let filaConq = [];
function checarConquistas(silencioso) {
  const d = G.p && G.p.d; if (!d) return; d.conq = d.conq || {};
  if (d.ouro === 0) est(d).falido = 1;
  const h = new Date().getHours(); if (h >= 3 && h < 5) est(d).coruja = 1;
  let novas = 0;
  for (const c of listaConquistas()) { if (d.conq[c.id]) continue; const [a, b] = c.meta(d); if (a >= b) { d.conq[c.id] = Date.now(); novas++; if (!silencioso) filaConq.push(c); } }
  if (novas) { d.conqPts = pontosConq(d); atualizarTrilho(); if (!silencioso) mostrarFilaConq(); }
  d.conqPts = pontosConq(d);
}
function mostrarFilaConq() {
  if (G.conqMostrando || !filaConq.length) return; const c = filaConq.shift(); G.conqMostrando = true;
  const el = document.createElement('div'); el.className = 'conq-toast';
  el.innerHTML = `<div class="ct-ico">${c.icone || '🏆'}</div><div><small>${c.secreta ? 'CONQUISTA SECRETA DESBLOQUEADA' : 'CONQUISTA DESBLOQUEADA'}</small><b>${U.esc(c.nome)}</b><span>${U.esc(c.desc)}</span></div><div class="ct-pts">+${c.pts}</div>`;
  document.body.appendChild(el); SFX.tocar('lendario');
  setTimeout(() => el.classList.add('sai'), 3600); setTimeout(() => { el.remove(); G.conqMostrando = false; mostrarFilaConq(); }, 4100);
}
JANELAS.conquistas = (cat) => {
  const d = G.p.d; d.conq = d.conq || {}; checarConquistas(true); cat = cat || G.conqCat || 'todas'; G.conqCat = cat;
  const L = listaConquistas(), pts = pontosConq(d), tot = totalPontos(), feitas = L.filter(c => d.conq[c.id]).length;
  const pegas = d.conqRecPegas || [];
  const prox = CONQ_RECOMP.find(r => !pegas.includes(r.pts));
  const prog = c => { const [a, b] = c.meta(d); return a / b; };
  const lista = L.filter(c => cat === 'todas' || c.cat === cat).sort((a, b) => ((d.conq[a.id] ? 1 : 0) - (d.conq[b.id] ? 1 : 0)) || (a.secreta - b.secreta) || prog(b) - prog(a));
  janela('Livro de Conquistas', `<div class="cq">
    <div class="cq-topo">
      <div class="cq-pts"><b>${U.fmt(pts)}</b><small>pontos</small></div>
      <div class="cq-resumo"><div class="cq-bar"><div style="width:${pts / tot * 100}%"></div></div><span>${feitas}/${L.length} conquistas · ${U.fmt(pts)}/${U.fmt(tot)} pontos</span>
        <div class="cq-recs">${CONQ_RECOMP.map(r => { const ok = pts >= r.pts, pego = pegas.includes(r.pts);
          return `<button class="cq-rec ${pego ? 'pego' : ok ? 'pronto' : ''}" ${ok && !pego ? `data-cqrec="${r.pts}"` : ''} title="${U.esc(r.txt)}"><b>${r.pts}</b><small>${pego ? '✔' : ok ? 'Pegar!' : U.esc(r.txt)}</small></button>`; }).join('')}</div></div>
      <div class="cq-vit"><small>VITRINE DO PERFIL</small>${[0, 1, 2].map(i => { const c = L.find(x => x.id === (d.vitrine || [])[i]); return `<span class="cq-vslot" title="${c ? U.esc(c.nome) : 'Vazio'}">${c ? c.icone || '🏆' : '＋'}</span>`; }).join('')}<em>Clique ⭐ numa conquista feita</em></div>
    </div>
    <div class="pf-abas">${[['todas', ['🏆', 'Todas']]].concat(Object.entries(CAT_CONQ)).map(([k, [ic, nm]]) => { const sub = L.filter(c => k === 'todas' || c.cat === k);
      return `<button class="btn ${k === cat ? 'btn-ouro' : 'btn-p'}" data-cqcat="${k}">${ic} ${nm} <small>${sub.filter(c => d.conq[c.id]).length}/${sub.length}</small></button>`; }).join('')}</div>
    <div class="cq-lista" id="cq-lista">${lista.map(c => { const ok = !!d.conq[c.id], [a, b] = c.meta(d), oculta = c.secreta && !ok, vit = (d.vitrine || []).includes(c.id);
      return `<div class="cq-item ${ok ? 'ok' : ''} ${oculta ? 'oculta' : ''}"><div class="cq-ico">${oculta ? '❓' : c.icone || '🏆'}</div>
        <div class="cq-txt"><b>${oculta ? 'Conquista secreta' : U.esc(c.nome)}</b><span>${oculta ? 'Continue jogando para descobrir…' : U.esc(c.desc)}</span>
        ${ok ? `<small class="cq-data">✔ ${new Date(d.conq[c.id]).toLocaleDateString('pt-BR')}</small>` : `<div class="cq-pbar"><div style="width:${oculta ? 0 : a / b * 100}%"></div><span>${oculta ? '???' : `${U.fmt(a)} / ${U.fmt(b)}`}</span></div>`}</div>
        <div class="cq-val">${c.pts}<small>pts</small></div>${ok ? `<button class="cq-estrela ${vit ? 'on' : ''}" data-cqvit="${c.id}" title="${vit ? 'Tirar da vitrine' : 'Mostrar na vitrine do perfil'}">⭐</button>` : ''}</div>`; }).join('')}</div>
  </div>`, 1080, 'ornada');
  const l = $('cq-lista'); if (l) { l.scrollTop = G.cqScroll || 0; l.onscroll = () => { G.cqScroll = l.scrollTop; }; }
  document.querySelectorAll('[data-cqcat]').forEach(b => b.onclick = () => { G.cqScroll = 0; SFX.tocar('clique'); JANELAS.conquistas(b.dataset.cqcat); });
  document.querySelectorAll('[data-cqrec]').forEach(b => b.onclick = () => { const r = CONQ_RECOMP.find(x => x.pts === +b.dataset.cqrec); if (!r) return;
    d.conqRecPegas = (d.conqRecPegas || []).concat(r.pts); darRecProgresso(d, r.r); SFX.tocar('lendario'); G.flashBranco = 0.25; banner('🏆 RECOMPENSA DE CONQUISTAS', r.txt, 'zona'); salvar(true); atualizarHUD(true); JANELAS.conquistas(); });
  document.querySelectorAll('[data-cqvit]').forEach(b => b.onclick = () => { const id = b.dataset.cqvit; d.vitrine = d.vitrine || [];
    if (d.vitrine.includes(id)) d.vitrine = d.vitrine.filter(x => x !== id); else { if (d.vitrine.length >= 3) d.vitrine.shift(); d.vitrine.push(id); }
    SFX.tocar('clique'); enviarPerfil(); salvar(true); JANELAS.conquistas(); });
};

/* =================== BESTIÁRIO =================== */
const BEST_ETAPAS = [10, 50, 200];
const abTipo = (d, id) => (d.abTipo || {})[id] || 0;
function listaBestiario() {
  if (listaBestiario.c) return listaBestiario.c;
  const L = [], vistos = new Set();
  for (const z of ZONAS_COMBATE()) for (const id of new Set(z.inimigos)) { if (vistos.has(id) || !INIMIGOS[id]) continue; vistos.add(id); L.push({ id, zona: z.id, def: INIMIGOS[id] }); }
  return (listaBestiario.c = L);
}
function regioesCompletas(d) { return ZONAS_COMBATE().filter(z => [...new Set(z.inimigos)].every(id => abTipo(d, id) >= BEST_ETAPAS[2])).map(z => z.id); }
const NOME_AI = { melee: 'Combate corpo a corpo', ranged: 'Ataca à distância', caster: 'Conjurador de magias', charger: 'Avança em investidas', flyer: 'Voa e mergulha', phaser: 'Some e reaparece', slam: 'Golpes em área', summoner: 'Invoca aliados' };
function bestiarioMarco(e) { // chamado a cada abate (avatares.js conta d.abTipo)
  const d = G.p && G.p.d; if (!d || !e.tipo) return; const n = abTipo(d, e.tipo);
  if (!listaBestiario().some(b => b.id === e.tipo)) return;
  if (n === BEST_ETAPAS[0]) { notificarCurto(`📖 Bestiário: ${e.def.nome} descoberto!`, '#9ad0ff'); d.ouro += 50 * d.nivel; }
  if (n === BEST_ETAPAS[2]) { notificar('📖 Bestiário: domínio completo!', `${e.def.nome} · +2 Pedras de Refino`, 'missao'); d.pedras = (d.pedras || 0) + 2;
    const z = ZONAS.find(zz => (zz.inimigos || []).includes(e.tipo)); if (z && regioesCompletas(d).includes(z.id)) { banner('📖 REGIÃO COMPLETA!', `${z.nome}: +3% de dano permanente contra os monstros desta região`, 'zona'); SFX.tocar('lendario'); } }
}
function bonusRegiao() { const d = G.p && G.p.d; if (!d || !G.zona) return 1; return regioesCompletas(d).includes(G.zona.def.id) ? 1.03 : 1; }
JANELAS.bestiario = (sel) => {
  const d = G.p.d, L = listaBestiario(); sel = sel || G.bestSel || L[0].id; G.bestSel = sel;
  const zonas = ZONAS_COMBATE(), comp = regioesCompletas(d), b = L.find(x => x.id === sel) || L[0], n = abTipo(d, b.id), z = ZONAS.find(zz => zz.id === b.zona), def = b.def;
  const nv = Math.round((z.nivel[0] + z.nivel[1]) / 2), et = BEST_ETAPAS.filter(v => n >= v).length;
  const desc = n >= BEST_ETAPAS[0];
  janela('Bestiário', `<div class="bs">
    <div class="bs-lista" id="bs-lista">${zonas.map(zz => { const ids = [...new Set(zz.inimigos)].filter(id => INIMIGOS[id]); const ok = comp.includes(zz.id);
      return `<div class="bs-reg ${ok ? 'ok' : ''}"><div class="bs-rnome" style="color:${zz.cor}">${U.esc(zz.nome)} ${ok ? '<em>✔ +3% dano</em>' : `<small>${ids.filter(id => abTipo(d, id) >= BEST_ETAPAS[2]).length}/${ids.length}</small>`}</div>
        <div class="bs-grade">${ids.map(id => { const k = abTipo(d, id), e2 = BEST_ETAPAS.filter(v => k >= v).length;
          return `<button class="bs-m ${id === b.id ? 'sel' : ''} ${k >= BEST_ETAPAS[0] ? '' : 'desc'}" data-bs="${id}" title="${k >= BEST_ETAPAS[0] ? U.esc(INIMIGOS[id].nome) : '???'}">${avatarHTML(d, 'm_' + id)}<i class="bs-est">${'★'.repeat(e2)}${'☆'.repeat(3 - e2)}</i></button>`; }).join('')}</div></div>`; }).join('')}</div>
    <div class="bs-pag">
      <div class="bs-cab"><div class="bs-foto ${desc ? '' : 'desc'}">${avatarHTML(d, 'm_' + b.id)}</div>
        <div><small style="color:${z.cor}">${U.esc(z.nome).toUpperCase()} · NÍVEL ${z.nivel[0]}–${z.nivel[1]}</small><h2>${desc ? U.esc(def.nome) : '??????'}</h2>
        <div class="bs-et">${BEST_ETAPAS.map((v, i) => `<span class="${n >= v ? 'ok' : ''}">${n >= v ? '★' : '☆'} ${v}</span>`).join('')}</div>
        <div class="cq-pbar"><div style="width:${Math.min(1, n / BEST_ETAPAS[2]) * 100}%"></div><span>${U.fmt(n)} abates${n < BEST_ETAPAS[2] ? ` · próxima estrela em ${BEST_ETAPAS.find(v => v > n)}` : ' · DOMINADO'}</span></div></div></div>
      <div class="bs-info">
        <div class="${et >= 1 ? '' : 'trav'}"><b>📍 Onde vive</b><span>${et >= 1 ? `${U.esc(z.nome)} — ${U.esc(z.desc || '')}` : `🔒 Derrote ${BEST_ETAPAS[0]} para descobrir`}</span></div>
        <div class="${et >= 1 ? '' : 'trav'}"><b>🧠 Comportamento</b><span>${et >= 1 ? `${NOME_AI[def.ai] || 'Imprevisível'}${def.voa ? ' · voa' : ''}${def.divide ? ' · divide-se ao morrer' : ''}${def.proj ? ' · usa projéteis' : ''}` : '🔒'}</span></div>
        <div class="${et >= 2 ? '' : 'trav'}"><b>📊 Atributos (nível ${nv})</b><span>${et >= 2 ? `❤️ ${U.fmt(escalaNivel(def.hp, nv, 'hp'))} vida · ⚔️ ${U.fmt(escalaNivel(def.dano, nv, 'dano'))} dano · 🏃 velocidade ${def.vel} · ✨ ${U.fmt(escalaNivel(def.xp, nv, 'xp'))} XP` : `🔒 Derrote ${BEST_ETAPAS[1]} para revelar · libera o ícone de perfil`}</span></div>
        <div class="${et >= 3 ? '' : 'trav'}"><b>🎁 Espólios</b><span>${et >= 3 ? `Ouro, equipamentos até nível ${z.nivel[1] + 2}${z.eclipse ? ', chance de itens Lua Nova' : ''}, poções. Elites: 45% de item e chance de Bilhete da Torre. Guardião da região: ${CHEFES[z.chefe] ? U.esc(CHEFES[z.chefe].nome) : '—'}.` : `🔒 Derrote ${BEST_ETAPAS[2]} para revelar · +2 Pedras de Refino`}</span></div>
        <div class="bs-dica">Recompensas por monstro: ★ ${BEST_ETAPAS[0]} abates = ouro · ★★ ${BEST_ETAPAS[1]} = ícone de perfil · ★★★ ${BEST_ETAPAS[2]} = 2 Pedras. Dominar todos os monstros de uma região dá <em class="bs-dest">+3% de dano permanente</em> nela.</div>
      </div>
    </div></div>`, 1080, 'ornada');
  const l = $('bs-lista'); if (l) { l.scrollTop = G.bsScroll || 0; l.onscroll = () => { G.bsScroll = l.scrollTop; }; }
  document.querySelectorAll('[data-bs]').forEach(x => x.onclick = () => { SFX.tocar('clique'); JANELAS.bestiario(x.dataset.bs); });
};

/* =================== CONTRATOS E REPUTAÇÃO =================== */
const FACCOES = [
  { id: 'farol', nome: 'Ordem do Farol', icone: '🗼', cor: '#ffd34a', desc: 'Guardiões da última luz. Pagam por caçadas nas regiões do eclipse.' },
  { id: 'mineiros', nome: 'Liga dos Mineiros', icone: '⛏️', cor: '#c08aff', desc: 'Exploram a Mina de Cristal e precisam de braços fortes.' },
  { id: 'guardioes', nome: 'Guardiões da Torre', icone: '⚔️', cor: '#ff8a4a', desc: 'Vigiam a Torre dos Desafios e honram quem enfrenta o perigo.' },
];
const REP_NIVEIS = [{ nome: 'Neutro', min: 0 }, { nome: 'Amigável', min: 1500 }, { nome: 'Honrado', min: 4000 }, { nome: 'Reverenciado', min: 8000 }, { nome: 'Exaltado', min: 15000 }];
const repDe = (d, f) => ((d.rep || {})[f]) || 0;
const nivelRep = v => REP_NIVEIS.reduce((k, r, i) => v >= r.min ? i : k, 0);
const LOJA_REP = {
  farol: [{ id: 'f1', nv: 1, preco: 15000, nome: '3× Poção Épica', r: { t: 'pocaoRara', id: 'epica', n: 3 } }, { id: 'f2', nv: 2, preco: 40000, nome: 'Pergaminho de Proteção', r: { t: 'pergaminhos', n: 1 } },
    { id: 'f3', nv: 3, preco: 120000, nome: 'Equipamento Mítico da sua classe (1 por semana)', r: { t: 'item', rar: 5, n: 1 }, semanal: true }, { id: 'f4', nv: 4, preco: 200000, nome: 'Título “Lâmina do Farol” + Moldura Farol', r: { t: 'multi', itens: [{ t: 'titulo', id: 'repFarol' }, { t: 'moldura', cor: '#fff3a0' }] }, unico: true }],
  mineiros: [{ id: 'm1', nv: 1, preco: 15000, nome: '30 Cristais Roxos', r: { t: 'cristais', n: 30 } }, { id: 'm2', nv: 2, preco: 40000, nome: '5 Pedras de Refino', r: { t: 'pedras', n: 5 } },
    { id: 'm3', nv: 3, preco: 90000, nome: '120 Cristais Roxos (1 por semana)', r: { t: 'cristais', n: 120 }, semanal: true }, { id: 'm4', nv: 4, preco: 200000, nome: 'Título “Coração de Cristal” + Moldura Ametista', r: { t: 'multi', itens: [{ t: 'titulo', id: 'repMineiros' }, { t: 'moldura', cor: '#b05aff' }] }, unico: true }],
  guardioes: [{ id: 'g1', nv: 1, preco: 15000, nome: '2 Bilhetes da Torre', r: { t: 'bilhetes', n: 2 } }, { id: 'g2', nv: 2, preco: 40000, nome: '2× Poção Lendária', r: { t: 'pocaoRara', id: 'lendaria', n: 2 } },
    { id: 'g3', nv: 3, preco: 90000, nome: '10 Pedras de Refino (1 por semana)', r: { t: 'pedras', n: 10 }, semanal: true }, { id: 'g4', nv: 4, preco: 200000, nome: 'Título “Sentinela da Torre” + Moldura Brasa', r: { t: 'multi', itens: [{ t: 'titulo', id: 'repGuardioes' }, { t: 'moldura', cor: '#ff6a2a' }] }, unico: true }],
};
function zonaContrato(d) { const zs = ZONAS_COMBATE().filter(z => (d.zonas || {})[z.id] && z.nivel[0] <= d.nivel + 2); return zs.length ? zs[zs.length - 1] : ZONAS.find(z => z.id === 'floresta'); }
function gerarContratos(d) {
  const z = zonaContrato(d), z2 = ZONAS_COMBATE().filter(q => (d.zonas || {})[q.id] && q.nivel[0] <= d.nivel + 2).slice(-2)[0] || z;
  let h = 0; for (const ch of hojeStr() + d.nome) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
  const tipoM = z.inimigos[Math.floor(r() * z.inimigos.length)], ouro = n => Math.round(n * (60 + d.nivel * 40) / 100) * 100;
  const L = [
    { id: 'c1', f: 'farol', tipo: 'zona', zona: z.id, n: 40 + Math.floor(r() * 4) * 10, txt: `Derrote {n} monstros em ${z.nome}`, ouro: ouro(4), rep: 300 },
    { id: 'c2', f: 'farol', tipo: 'monstro', alvo: tipoM, n: 20 + Math.floor(r() * 3) * 5, txt: `Cace {n} ${INIMIGOS[tipoM].nome}`, ouro: ouro(3), rep: 250, extra: { t: 'pedras', n: 1 } },
    { id: 'c3', f: 'mineiros', tipo: 'cristal', n: 2 + Math.floor(r() * 3), txt: 'Quebre {n} cristais na Mina de Cristal', ouro: ouro(3), rep: 300, extra: { t: 'cristais', n: 10 } },
    { id: 'c4', f: 'mineiros', tipo: 'zona', zona: z2.id, n: 60, txt: `Limpe a trilha: derrote {n} monstros em ${z2.nome}`, ouro: ouro(4), rep: 250 },
    d.nivel >= TORRE_NIVEL_MIN ? { id: 'c5', f: 'guardioes', tipo: 'torre', n: 2, txt: 'Vença {n} andares da Torre dos Desafios', ouro: ouro(5), rep: 350, extra: { t: 'bilhetes', n: 1 } }
      : { id: 'c5', f: 'guardioes', tipo: 'elite', n: 6 + Math.floor(r() * 5), txt: 'Derrote {n} monstros de elite', ouro: ouro(4), rep: 300, extra: { t: 'bilhetes', n: 1 } },
    { id: 'c6', f: 'guardioes', tipo: 'chefe', n: 1, txt: 'Derrote 1 guardião de região', ouro: ouro(5), rep: 400, extra: { t: 'pedras', n: 2 } },
  ];
  return L;
}
function contratos(d) { if (!d.contr || d.contr.dia !== hojeStr()) d.contr = { dia: hojeStr(), lista: gerarContratos(d), prog: {}, pegos: [] }; return d.contr; }
function progContrato(tipo, info) {
  const d = G.p && G.p.d; if (!d) return; const C = contratos(d); let mud = false;
  for (const c of C.lista) {
    if (C.pegos.includes(c.id) || (C.prog[c.id] || 0) >= c.n) continue;
    let ok = false;
    if (c.tipo === tipo) { if (tipo === 'zona') ok = info.zona === c.zona; else if (tipo === 'monstro') ok = info.tipo === c.alvo; else ok = true; }
    if (!ok) continue; C.prog[c.id] = (C.prog[c.id] || 0) + 1; mud = true;
    if (C.prog[c.id] >= c.n) { SFX.tocar('missao'); notificar('📋 Contrato concluído!', `${c.txt.replace('{n}', c.n)} · busque a recompensa no Mural (Y)`, 'missao'); atualizarTrilho(); }
  }
  if (mud && G.janela === 'contratos' && !G.ctRed) { G.ctRed = true; setTimeout(() => { G.ctRed = false; if (G.janela === 'contratos') redesenharJanela(); }, 500); }
}
function contratosProntos(d) { const C = contratos(d); return C.lista.filter(c => !C.pegos.includes(c.id) && (C.prog[c.id] || 0) >= c.n).length; }
function ganharRep(d, f, v) {
  d.rep = d.rep || {}; const antes = nivelRep(repDe(d, f)); d.rep[f] = repDe(d, f) + v; const depois = nivelRep(d.rep[f]);
  if (depois > antes) { const F = FACCOES.find(x => x.id === f); SFX.tocar('lendario'); banner(`${F.icone} ${F.nome.toUpperCase()}`, `Reputação: ${REP_NIVEIS[depois].nome}! Novos itens na loja da facção.`, 'zona'); }
}
JANELAS.contratos = (aba) => {
  const d = G.p.d, C = contratos(d); aba = aba || G.ctAba || 'mural'; G.ctAba = aba;
  const amanha = new Date(); amanha.setHours(24, 0, 0, 0);
  const cartao = f => { const v = repDe(d, f.id), k = nivelRep(v), prox = REP_NIVEIS[k + 1];
    return `<div class="ct-fac" style="--fc:${f.cor}"><div class="ct-fi">${f.icone}</div><div><b>${f.nome}</b><small>${REP_NIVEIS[k].nome}${prox ? ` · ${U.fmt(v)}/${U.fmt(prox.min)}` : ' · máximo!'}</small>
      <div class="cq-pbar"><div style="width:${prox ? (v - REP_NIVEIS[k].min) / (prox.min - REP_NIVEIS[k].min) * 100 : 100}%;background:${f.cor}"></div></div></div></div>`; };
  let corpo = '';
  if (aba === 'mural') {
    corpo = `<div class="ct-lista">${C.lista.map(c => { const F = FACCOES.find(x => x.id === c.f), p = Math.min(c.n, C.prog[c.id] || 0), feito = p >= c.n, pego = C.pegos.includes(c.id);
      return `<div class="ct-c ${pego ? 'pego' : feito ? 'pronto' : ''}" style="--fc:${F.cor}"><div class="ct-sel">${F.icone}</div>
        <div class="ct-txt"><small style="color:${F.cor}">${F.nome.toUpperCase()}</small><b>${U.esc(c.txt.replace('{n}', U.fmt(c.n)))}</b>
          <div class="cq-pbar"><div style="width:${p / c.n * 100}%;background:${F.cor}"></div><span>${pego ? '✔ Entregue' : `${p} / ${c.n}`}</span></div></div>
        <div class="ct-rec"><span>🪙 ${U.fmt(c.ouro)}</span><span>${F.icone} +${c.rep} rep.</span>${c.extra ? `<span>${descPresente(c.extra)}</span>` : ''}</div>
        ${pego ? '<span class="ct-ok">✔</span>' : feito ? `<button class="bt2 ouro" data-ctpeg="${c.id}">Receber</button>` : ''}</div>`; }).join('')}</div>
      <div class="ct-rodape">Novos contratos em ${fmtResta(amanha - Date.now())}. Os contratos são diferentes para cada herói e mudam todo dia.</div>`;
  } else {
    const F = FACCOES.find(x => x.id === aba), nv = nivelRep(repDe(d, aba)), sem = semanaStr();
    corpo = `<div class="ct-loja"><div class="ct-ldesc">${F.icone} <b>${F.nome}</b> — ${F.desc} Você é <b style="color:${F.cor}">${REP_NIVEIS[nv].nome}</b>.</div>
      ${LOJA_REP[aba].map(it => { const trav = nv < it.nv, comprado = it.unico && (d.repCompras || {})[it.id], semana = it.semanal && (d.repCompras || {})[it.id] === sem;
        return `<div class="ct-li ${trav ? 'trav' : ''}"><div><b>${U.esc(it.nome)}</b><small>Requer ${REP_NIVEIS[it.nv].nome}</small></div><span class="ct-preco">🪙 ${U.fmt(it.preco)}</span>
          ${comprado ? '<span class="ct-ok">✔ Comprado</span>' : semana ? '<span class="txt2">Volte na próxima semana</span>' : trav ? '<span class="txt2">🔒</span>' : `<button class="bt2 ouro" data-ctcomp="${it.id}">Comprar</button>`}</div>`; }).join('')}</div>`;
  }
  janela('Mural de Contratos', `<div class="ct">
    <div class="ct-facs">${FACCOES.map(cartao).join('')}</div>
    <div class="pf-abas"><button class="btn ${aba === 'mural' ? 'btn-ouro' : 'btn-p'}" data-ctaba="mural">📋 Contratos do dia ${contratosProntos(d) ? `<small>(${contratosProntos(d)} prontos)</small>` : ''}</button>
      ${FACCOES.map(f => `<button class="btn ${aba === f.id ? 'btn-ouro' : 'btn-p'}" data-ctaba="${f.id}">${f.icone} Loja: ${f.nome}</button>`).join('')}</div>
    ${corpo}</div>`, 1080, 'ornada');
  document.querySelectorAll('[data-ctaba]').forEach(b => b.onclick = () => { SFX.tocar('clique'); JANELAS.contratos(b.dataset.ctaba); });
  document.querySelectorAll('[data-ctpeg]').forEach(b => b.onclick = () => { const c = C.lista.find(x => x.id === b.dataset.ctpeg); if (!c || C.pegos.includes(c.id)) return;
    C.pegos.push(c.id); d.ouro += c.ouro; ganharRep(d, c.f, c.rep); if (c.extra) aplicarPresente(d, c.extra); est(d).contratos = (est(d).contratos || 0) + 1;
    SFX.tocar('moeda'); notificarCurto(`+${U.fmt(c.ouro)} ouro · +${c.rep} reputação`, '#ffd98a'); checarConquistas(); salvar(true); atualizarHUD(true); atualizarTrilho(); JANELAS.contratos(); });
  document.querySelectorAll('[data-ctcomp]').forEach(b => b.onclick = () => { const it = LOJA_REP[aba].find(x => x.id === b.dataset.ctcomp); if (!it) return;
    if (d.ouro < it.preco) return notificarCurto('Ouro insuficiente', '#ff8080');
    d.ouro -= it.preco; d.repCompras = d.repCompras || {}; d.repCompras[it.id] = it.semanal ? semanaStr() : 1; darRecProgresso(d, it.r);
    SFX.tocar('lendario'); notificar('Compra realizada', it.nome, 'item'); salvar(true); atualizarHUD(true); JANELAS.contratos(); });
};

/* =================== EVENTOS DO SERVIDOR =================== */

function multEvento(tipo) { const e = G.evento; if (!e || e.ate < Date.now()) return 1; return e.tipo === tipo || e.tipo === 'tudo' ? (e.mult || 2) : 1; }
function receberEvento(ev) {
  const antes = G.evento && G.evento.ate > Date.now(); G.evento = ev;
  if (ev && !antes && G.estado === 'jogo') { banner('🎉 ' + ev.nome.toUpperCase(), `Até ${new Date(ev.ate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`, 'zona'); SFX.tocar('missao'); }
  atualizarTrilho();
}
async function carregarEventos() { if (G.offline || !G.token) return; try { const j = await api('GET', '/eventos'); receberEvento(j.evento); receberMundial(j.mundial, true); G.semanaServ = j.semana; } catch (e) { } }

/* =================== CHEFE MUNDIAL =================== */
// Chefe Mundial: o chefe mais forte do jogo (mais forte que o andar 100 da Torre)
const MUNDIAL = { nivel: 165, vidas: 5, hpBase: 100, hpPorJogador: 60, hpUnidade: 460000, dano: 17000, vel: 1.15 }; // vida por barra = hpUnidade × (100 + 60 × heróis no mapa)
function receberMundial(m, silencioso) {
  const novo = m && (!G.mundial || G.mundial.id !== m.id); G.mundial = m;
  if (novo && !silencioso && G.estado === 'jogo') {
    const z = ZONAS.find(x => x.id === m.zona); banner('🌍 CHEFE MUNDIAL DESPERTOU!', `${CHEFES[m.chefe].nome} surgiu em ${z.nome}. Todos contra ele!`, 'zona'); SFX.tocar('chefe');
    if (MP.ativo) MP.addChat({ sistema: true, adm: true, txt: `🌍 Chefe Mundial: ${CHEFES[m.chefe].nome} em ${z.nome}! Use o botão à esquerda para ir até lá.` });
  }
  atualizarTrilho();
}
function mundialAtivoAqui() { const m = G.mundial; return m && m.ate > Date.now() && G.zona && G.zona.def.id === m.zona && MP.ativo && !(m.derrotado || []).includes(MP.canal); }
const multMundial = n => MUNDIAL.hpBase + MUNDIAL.hpPorJogador * n;
function verificarMundial() { // o anfitrião do mapa cria e controla o chefe mundial
  if (!MP.ativo || !MP.host || !G.p) return;
  const vivo = G.inimigos.find(e => e.mundial && !e.morto);
  if (vivo) {
    // o tempo acabou: ele volta para as sombras
    if (!mundialAtivoAqui()) { vivo.morto = true; G.inimigos = G.inimigos.filter(e => e !== vivo); G.chefe = null; G.chefeInvocado = false; G.mundialVivo = false; esconderBarraChefe(); SFX.musicaChefe(false);
      banner('🌍 O CHEFE MUNDIAL SE RETIROU', 'Ninguém conseguiu derrotá-lo a tempo… ele volta em 2 horas.', 'zona'); return; }
    // chegou mais gente no mapa: ele fica ainda mais forte
    const n = 1 + MP.jogadoresNaZona().length;
    if (n > vivo.nJog) { const k = multMundial(n) / multMundial(vivo.nJog); vivo.hpMax *= k; vivo.hp *= k; vivo.poiseMax = vivo.hpMax * 0.14; vivo.nJog = n;
      notificarCurto(`🌍 O Chefe Mundial ficou mais forte: ${n} heróis no mapa`, '#ff8080'); }
    return;
  }
  if (!mundialAtivoAqui() || G.mundialVivo) return;
  const m = G.mundial, z = G.zona, def = CHEFES[m.chefe], p = G.p, n = 1 + MP.jogadoresNaZona().length;
  let x = p.x + 260, y = p.y; for (let k = 0; k < 24 && !pontoLivre(z, x, y, 40); k++) { const a = k * 0.8; x = p.x + Math.cos(a) * (220 + k * 10); y = p.y + Math.sin(a) * (220 + k * 10); }
  const e = criarInimigo(m.chefe, x, y, MUNDIAL.nivel, { chefe: true, vidas: MUNDIAL.vidas });
  e.hpMax = MUNDIAL.hpUnidade * multMundial(n); e.hp = e.hpMax; e.dano = e.danoBase = MUNDIAL.dano; // igual para qualquer chefe sorteado
  e.mundial = m.id; e.nJog = n; e.vel *= MUNDIAL.vel; e.escalaExtra = 1.45; e.raio *= 1.35; e.nome = `${def.nome.split(',')[0]} · Chefe Mundial`; e.danoPor = {};
  e.poiseMax = e.hpMax * 0.14; e.poise = e.poiseMax;
  G.inimigos.push(e); G.chefe = e; G.chefeInvocado = true; G.mundialVivo = true;
  SFX.tocar('chefe'); SFX.musicaChefe(true); G.cam.shake = 18; criarEfeito({ tipo: 'raios', x: e.x, y: e.y - 60, dur: 2.5, cor: def.cor2 || '#ff3d7f', r: 300 });
  mostrarBannerChefe(Object.assign({}, def, { nome: '🌍 ' + e.nome, titulo: `Nível ${MUNDIAL.nivel} · ${MUNDIAL.vidas} vidas · o chefe mais forte do mundo` }));
}
function mundialDerrotado(e) { // roda em todos os clientes que participaram
  const d = G.p.d; G.mundialVivo = false; G.chefe = null; G.chefeInvocado = false; esconderBarraChefe(); SFX.musicaChefe(false);
  banner('🌍 CHEFE MUNDIAL DERROTADO!', 'Os prêmios por dano chegam em instantes', 'zona'); est(d).mundiais = (est(d).mundiais || 0) + 1;
  if (MP.host && e.danoPor) MP.enviar({ t: 'mundialFim', id: e.mundial, rank: Object.entries(e.danoPor).map(([id, dano]) => ({ id, dano })) });
  checarConquistas();
}
function irAoMundial() { const m = G.mundial; if (!m) return; if (!(G.p.d.zonas || {})[m.zona]) return notificarCurto('Você ainda não liberou essa região', '#ff8080'); fecharJanela(); if (G.zona.def.id !== m.zona) viajar(m.zona); }

/* =================== TORRE SEMANAL =================== */
const MODS_TORRE = [
  { id: 'furia', nome: 'Fúria', icone: '💢', desc: 'Chefes 35% mais rápidos' },
  { id: 'colosso', nome: 'Colosso', icone: '🗿', desc: 'Chefes com +60% de vida, mas −15% de dano' },
  { id: 'vidro', nome: 'Canhão de Vidro', icone: '🔮', desc: 'Você causa +50% de dano e recebe +50% de dano' },
  { id: 'sede', nome: 'Sede', icone: '🚫', desc: 'Poções não funcionam na Torre' },
  { id: 'brutal', nome: 'Brutalidade', icone: '🩸', desc: 'Chefes causam +30% de dano' },
];
function modTorre() { let h = 0; for (const ch of 'torre' + semanaStr()) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return MODS_TORRE[h % MODS_TORRE.length]; }
const modTorreAtivo = id => G.zona && G.zona.def.torre && modTorre().id === id;
function aplicarModTorre(e) { const m = modTorre().id; if (m === 'furia') e.vel *= 1.35; if (m === 'colosso') { e.hpMax *= 1.6; e.hp = e.hpMax; e.dano *= 0.85; } if (m === 'brutal') e.dano *= 1.3; }
async function enviarTorreSemanal(n) {
  const d = G.p.d, ts = d.torreSem && d.torreSem.sem === semanaStr() ? d.torreSem : (d.torreSem = { sem: semanaStr(), max: 0 });
  if (n <= ts.max) return; ts.max = n; if (G.offline || !G.token) return;
  try { await api('POST', '/torre/semana', { andar: n, nome: d.nome, classe: d.classe, semana: semanaStr() }); } catch (e) { }
}
async function painelTorreSemanal(el) {
  const m = modTorre(), d = G.p.d, ts = d.torreSem && d.torreSem.sem === semanaStr() ? d.torreSem.max : 0;
  el.innerHTML = `<div class="tsem"><div class="tsem-mod"><span>${m.icone}</span><div><small>DESAFIO DA SEMANA</small><b>${m.nome}</b><em>${m.desc}</em></div></div>
    <div class="tsem-rk" id="tsem-rk"><small class="txt2">Seu recorde da semana: andar ${ts}. ${G.offline || !G.token ? 'Ranking só online.' : 'Carregando ranking…'}</small></div>
    <small class="txt2">Prêmios toda segunda: 🥇 500 Craw + Mítico + 20 Pedras · 🥈 300 Craw + Mítico · 🥉 150 Craw + 10 Pedras</small></div>`;
  if (G.offline || !G.token) return;
  try { const j = await api('GET', '/torre/semana'); const rk = $('tsem-rk'); if (!rk) return;
    rk.innerHTML = j.top.length ? j.top.map((r, i) => `<div class="${r.voce ? 'eu' : ''}"><b>${['🥇', '🥈', '🥉'][i] || i + 1 + 'º'}</b> ${CLASSES[r.classe] ? CLASSES[r.classe].icone : ''} ${U.esc(r.nome)}<span>andar ${r.andar}</span></div>`).join('') : '<small class="txt2">Ninguém subiu a Torre esta semana. Seja o primeiro!</small>'; } catch (e) { }
}

/* =================== PERFIL PÚBLICO =================== */
function enviarPerfil() {
  if (!MP.ativo || !G.p) return; const d = G.p.d, t = listaTitulos().find(x => x.id === d.titulo && x.ok(d));
  const av = avatarValido(d) ? d.avatar : 'classe';
  MP.enviar({ t: 'perfil', p: { titulo: t ? t.nome : '', lema: d.lema || '', avatar: av === 'heroi' ? 'classe' : av, moldura: d.molduraCor || '', pontos: d.conqPts || 0, vitrine: d.vitrine || [], torre: (d.torre && d.torre.max) || 0, abates: d.abates || 0, conq: Object.keys(d.conq || {}).length,
    rep: FACCOES.map(f => f.icone + REP_NIVEIS[nivelRep(repDe(d, f.id))].nome).join(' ') } });
}
function mostrarPerfilDe(p) {
  if (!p) return notificarCurto('Perfil indisponível', '#ff8080');
  const L = listaConquistas(), fake = { classe: p.classe, avatar: p.avatar };
  const av = p.avatar && p.avatar !== 'classe' && AVATAR(p.avatar) ? avatarHTML(fake, p.avatar) : `<span class="av-emoji">${CLASSES[p.classe] ? CLASSES[p.classe].icone : '❔'}</span>`;
  janela('Perfil de ' + p.nome, `<div class="pp">
    <div class="pf-emblema pp-emb" style="border-color:${p.moldura || '#e3bd62'}">${av}<b>${p.nivel}</b></div>
    <h2>${p.adm ? '👑 ' : ''}${U.esc(p.nome)}</h2>${p.titulo ? `<div class="pp-tit">« ${U.esc(p.titulo)} »</div>` : ''}
    <div class="txt2">${CLASSES[p.classe] ? CLASSES[p.classe].nome.m : ''} · Nível ${p.nivel}</div>${p.lema ? `<div class="pp-lema">“${U.esc(p.lema)}”</div>` : ''}
    <div class="pp-vit">${[0, 1, 2].map(i => { const c = L.find(x => x.id === (p.vitrine || [])[i]); return c ? `<div><span>${c.icone || '🏆'}</span><b>${U.esc(c.nome)}</b><small>${U.esc(c.desc)}</small></div>` : `<div class="vazio"><span>🏆</span><small>Vitrine vazia</small></div>`; }).join('')}</div>
    <div class="pp-est"><div><b>${U.fmt(p.pontos)}</b><small>Pontos de conquista</small></div><div><b>${p.conq}</b><small>Conquistas</small></div><div><b>${p.torre}</b><small>Recorde da Torre</small></div><div><b>${U.fmt(p.abates)}</b><small>Abates</small></div></div>
    <div class="txt2 pp-rep">${U.esc(p.rep || '')}</div></div>`, 620, 'ornada');
}

/* =================== BARRA À ESQUERDA =================== */
function atualizarTrilho() {
  const el = $('trilho-esq'); if (!el || !G.p) return; const d = G.p.d;
  const pts = d.conqPts || 0, recProntas = CONQ_RECOMP.filter(r => pts >= r.pts && !(d.conqRecPegas || []).includes(r.pts)).length, ctP = contratosProntos(d);
  const bc = $('tr-conq'); if (bc) { bc.querySelector('small').textContent = `${U.fmt(pts)} pontos`; bc.querySelector('i').textContent = recProntas || ''; bc.querySelector('i').classList.toggle('oculto', !recProntas); }
  const bb = $('tr-best'); if (bb) { const n = listaBestiario().filter(b => abTipo(d, b.id) >= BEST_ETAPAS[0]).length; bb.querySelector('small').textContent = `${n}/${listaBestiario().length} descobertos`; }
  const bt = $('tr-contr'); if (bt) { const C = contratos(d); bt.querySelector('small').textContent = `${C.pegos.length}/${C.lista.length} hoje`; bt.querySelector('i').textContent = ctP || ''; bt.querySelector('i').classList.toggle('oculto', !ctP); }
  const ev = $('tr-evento'), e = G.evento && G.evento.ate > Date.now() ? G.evento : null;
  if (ev) { ev.classList.toggle('oculto', !e); if (e) ev.innerHTML = `<span>🎉</span><div><b>${U.esc(e.nome)}</b><small>termina em ${fmtResta(e.ate - Date.now())}</small></div>`; }
  const mu = $('tr-mundial'), m = G.mundial && G.mundial.ate > Date.now() ? G.mundial : null;
  if (mu) { mu.classList.toggle('oculto', !m); if (m) { const z = ZONAS.find(x => x.id === m.zona), morto = (m.derrotado || []).includes(MP.canal);
    mu.innerHTML = `<span>🌍</span><div><b>${morto ? 'Chefe Mundial derrotado' : 'CHEFE MUNDIAL'}</b><small>${CHEFES[m.chefe].nome.split(',')[0]} · ${U.esc(z.nome)}</small><small>${morto ? 'neste canal' : `some em ${fmtResta(m.ate - Date.now())}`}</small></div>${!morto && G.zona.def.id !== m.zona ? '<button class="bt2 ouro" id="tr-ir">Ir</button>' : ''}`;
    if ($('tr-ir')) $('tr-ir').onclick = ev2 => { ev2.stopPropagation(); irAoMundial(); }; } }
}
function montarTrilho() {
  let el = $('trilho-esq');
  if (!el) {
    el = document.createElement('div'); el.id = 'trilho-esq'; $('hud').appendChild(el);
    const pas = $('btn-passe-lateral'); if (pas) el.appendChild(pas);
    el.insertAdjacentHTML('beforeend', `
      <button class="tr-bt" id="tr-conq" title="Livro de Conquistas (O)"><span>🏆</span><div><b>Conquistas</b><small></small></div><i class="oculto"></i></button>
      <button class="tr-bt" id="tr-best" title="Bestiário (U)"><span>📖</span><div><b>Bestiário</b><small></small></div></button>
      <button class="tr-bt" id="tr-contr" title="Mural de Contratos (Y)"><span>📋</span><div><b>Contratos</b><small></small></div><i class="oculto"></i></button>
      <div class="tr-card ev oculto" id="tr-evento"></div>
      <div class="tr-card mu oculto" id="tr-mundial"></div>`);
    $('tr-conq').onclick = () => { SFX.tocar('clique'); abrirJanela('conquistas'); };
    $('tr-best').onclick = () => { SFX.tocar('clique'); abrirJanela('bestiario'); };
    $('tr-contr').onclick = () => { SFX.tocar('clique'); abrirJanela('contratos'); };
  }
  atualizarTrilho();
}

/* =================== GANCHOS DO JOGO =================== */
function progressoAbate(e) { // chamado em recompensasAbate
  const d = G.p && G.p.d; if (!d || e.def.ai === 'dummy') return; const s = est(d);
  if (e.elite) s.elites = (s.elites || 0) + 1;
  s.seqMax = Math.max(s.seqMax || 0, G.sequencia || 0);
  bestiarioMarco(e);
  if (!e.chefe) { progContrato('zona', { zona: G.zona.def.id }); progContrato('monstro', { tipo: e.tipo }); if (e.elite) progContrato('elite', {}); }
}
function progressoChefe(id, primeira) { const d = G.p.d; if (G.pesadeloAtivo) est(d).chefesPes = (est(d).chefesPes || 0) + 1; progContrato('chefe', { id }); checarConquistas(); }
function progressoTorre(n) { const d = G.p.d; est(d).andares = (est(d).andares || 0) + 1; progContrato('torre', {}); enviarTorreSemanal(n); checarConquistas(); }
function progressoCristal(tam) { const d = G.p.d; est(d).cristais = (est(d).cristais || 0) + 1; if (tam === 'ancestral') est(d).cristalAnc = 1; progContrato('cristal', {}); checarConquistas(); }
function progressoItem(it) { if (!it || !it.unico || !G.p) return; const s = est(G.p.d); s.unicos = s.unicos || []; if (!s.unicos.includes(it.unico)) s.unicos.push(it.unico); }
let afkT = 0, ultPos = null;
setInterval(() => {
  if (G.estado !== 'jogo' || !G.p) return;
  const p = G.p;
  if (G.zona && G.zona.def.id === 'vila' && ultPos && Math.abs(p.x - ultPos.x) < 1 && Math.abs(p.y - ultPos.y) < 1) { afkT += 3; if (afkT >= 300) est(p.d).afk = 1; } else afkT = 0;
  ultPos = { x: p.x, y: p.y };
  checarConquistas(); atualizarTrilho(); verificarMundial();
  if (G.mundial && G.mundial.ate < Date.now()) { G.mundial = null; atualizarTrilho(); }
}, 3000);
setInterval(() => { if (G.estado === 'jogo') { enviarPerfil(); carregarEventos(); } }, 120000);
