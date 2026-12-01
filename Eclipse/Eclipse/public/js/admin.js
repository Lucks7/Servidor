/* =====================================================================
   PAINEL DO ADMINISTRADOR — dar itens para você ou para outros jogadores
   ===================================================================== */
const PRESENTES_TIPOS = [
  { t: 'item', ico: '⚔️', nome: 'Equipamento', campos: ['rar', 'slot', 'n'], max: 20 },
  { t: 'unico', ico: '🌟', nome: 'Item único', campos: ['unico'] },
  { t: 'ouro', ico: '🪙', nome: 'Ouro', campos: ['n'], padrao: 100000 },
  { t: 'craw', ico: '✦', nome: 'Craw', campos: ['n'], padrao: 1000 },
  { t: 'pedras', ico: '💎', nome: 'Pedras de refino', campos: ['n'], padrao: 50 },
  { t: 'cristais', ico: '🔮', nome: 'Cristais roxos', campos: ['n'], padrao: 100 },
  { t: 'bilhetes', ico: '🎟️', nome: 'Bilhetes da Torre', campos: ['n'], padrao: 5 },
  { t: 'pergaminhos', ico: '📜', nome: 'Pergaminhos de proteção', campos: ['n'], padrao: 3 },
  { t: 'encant', ico: '✨', nome: 'Encantamentos', campos: ['n'], padrao: 3 },
  { t: 'frag', ico: '🧩', nome: 'Fragmentos', campos: ['n'], padrao: 200 },
  { t: 'pocoes', ico: '🧪', nome: 'Poções (vida + mana)', campos: ['n'], padrao: 20 },
  { t: 'pocaoRara', ico: '⚗️', nome: 'Poção rara', campos: ['pocao', 'n'], padrao: 5 },
  { t: 'xp', ico: '📈', nome: 'Experiência', campos: ['n'], padrao: 100000 },
  { t: 'niveis', ico: '⏫', nome: 'Subir níveis', campos: ['n'], padrao: 1 },
  { t: 'montaria', ico: '🐎', nome: 'Skin de montaria', campos: ['montaria'] },
  { t: 'traje', ico: '👘', nome: 'Traje', campos: ['traje'] },
  { t: 'passePremium', ico: '👑', nome: 'Passe Premium', campos: [] },
  { t: 'passeNiveis', ico: '🦅', nome: 'Níveis do passe', campos: ['n'], padrao: 5 },
];
const PT = t => PRESENTES_TIPOS.find(x => x.t === t);
function descPresente(g) {
  const T = PT(g.t); if (!T) return '?';
  if (g.t === 'item') return `${g.n > 1 ? g.n + '× ' : ''}Equipamento ${RARIDADES[g.rar] ? RARIDADES[g.rar].nome : ''}${g.slot ? ' (' + (SLOT_NOMES[g.slot] || g.slot) + ')' : ''}`;
  if (g.t === 'unico') { const u = UNICOS.find(x => x.id === g.id); return 'Único: ' + (u ? u.nome : g.id); }
  if (g.t === 'montaria') return 'Montaria: ' + ((MONTARIAS[g.id] || {}).nome || g.id);
  if (g.t === 'traje') return 'Traje: ' + ((TRAJE(g.id) || {}).nome || g.id);
  if (g.t === 'pocaoRara') { const q = POCOES_RARAS.find(x => x.id === g.id); return `${U.fmt(g.n)}× ${q ? q.nome : g.id}`; }
  if (g.t === 'passePremium') return 'Passe Premium';
  return `${U.fmt(g.n)} ${T.nome}`;
}
// aplica um presente no personagem atual
function aplicarPresente(d, g) {
  const n = g.n || 1;
  switch (g.t) {
    case 'ouro': d.ouro += n; break;
    case 'craw': d.craw = (d.craw || 0) + n; break;
    case 'frag': d.frag = (d.frag || 0) + n; break;
    case 'pedras': d.pedras = (d.pedras || 0) + n; break;
    case 'cristais': d.cristais = (d.cristais || 0) + n; break;
    case 'bilhetes': d.bilhetes = (d.bilhetes || 0) + n; break;
    case 'pergaminhos': d.pergaminhos = (d.pergaminhos || 0) + n; break;
    case 'encant': for (let k = 0; k < Math.min(n, 50); k++) d.encant.push(gerarEncantamento(60)); break;
    case 'pocoes': d.pocoes.vida += n; d.pocoes.mana += n; break;
    case 'pocaoRara': d.pocoesR = d.pocoesR || {}; d.pocoesR[g.id] = (d.pocoesR[g.id] || 0) + n; break;
    case 'xp': ganharXP(n); break;
    case 'niveis': { d.nivel = U.clamp(d.nivel + n, 1, NIVEL_MAX); d.xp = 0; d.pontosAttr += 5 * n; d.pontosSkill += n; if (G.p) { recalc(G.p); G.p.hp = G.p.s.vidaMax; } break; }
    case 'item': { let ok = 0; for (let k = 0; k < Math.min(n, 20); k++) { let it = gerarItem({ ilvl: d.nivel, rar: U.clamp(g.rar | 0, 0, 6), slot: SLOTS.includes(g.slot) ? g.slot : null, classe: d.classe });
        for (let j = 0; j < 20 && !armaDaClasse(it, d); j++) it = gerarItem({ ilvl: d.nivel, rar: U.clamp(g.rar | 0, 0, 6), slot: SLOTS.includes(g.slot) ? g.slot : null, classe: d.classe });
        if (darItem(d, it)) ok++; } if (ok < n) notificarCurto(`Mochila cheia: ${n - ok} item(ns) não couberam`, '#ff8080'); break; }
    case 'unico': { const u = UNICOS.find(x => x.id === g.id); if (u) { const it = gerarItem({ ilvl: d.nivel, rar: 4, unico: u.id, classe: d.classe }); if (!darItem(d, it)) notificarCurto('Mochila cheia: o único não coube', '#ff8080'); } break; }
    case 'montaria': d.montarias = d.montarias || []; if (MONTARIAS[g.id] && !d.montarias.includes(g.id)) d.montarias.push(g.id); break;
    case 'traje': d.trajes = d.trajes || []; if (TRAJE(g.id) && !d.trajes.includes(g.id)) d.trajes.push(g.id); break;
    case 'passePremium': passeDe(d).prem = true; break;
    case 'passeNiveis': { const ps = passeDe(d); ps.xp = Math.min(PASSE.niveis * PASSE.xpNivel, (passeNivel(ps) + n) * PASSE.xpNivel); break; }
  }
}
// presentes enviados pelo admin esperando este jogador
async function buscarPresentes() {
  if (G.offline || !G.token || !G.p || G.buscandoPres) return; G.buscandoPres = true;
  try {
    const d = G.p.d, j = await api('GET', '/presentes'); d.presRec = d.presRec || [];
    const novos = (j.presentes || []).filter(p => !d.presRec.includes(p.id));
    for (const p of novos) {
      p.itens.forEach(g => aplicarPresente(d, g)); d.presRec.push(p.id); if (!p.torreSem && !p.mundial) est(d).presentes = 1; if (p.torreSem) est(d).torreSemTop = 1;
      SFX.tocar('lendario'); G.flashBranco = 0.2;
      banner('🎁 PRESENTE DO ADMINISTRADOR', p.itens.map(descPresente).join(' · '), 'zona');
      if (MP.ativo) MP.addChat({ sistema: true, adm: true, txt: `🎁 Você recebeu de ${p.de}: ${p.itens.map(descPresente).join(', ')}${p.msg ? ' — “' + p.msg + '”' : ''}` });
    }
    d.presRec = d.presRec.slice(-200);
    if (novos.length) { await salvar(true); atualizarHUD(true); atualizarBotaoPasse(); }
    const ids = (j.presentes || []).map(p => p.id); if (ids.length) await api('POST', '/presentes/ok', { ids, personagem: d.nome });
    if (novos.length && G.janela && G.janela !== 'admin') redesenharJanela();
  } catch (e) { } finally { G.buscandoPres = false; }
}
setInterval(() => { if (G.estado === 'jogo') buscarPresentes(); }, 60000);

/* ---------- janela ---------- */
JANELAS.admin = () => {
  if (!G.admin) { fecharJanela(); return; }
  const d = G.p.d, A = G.adm = G.adm || { alvo: 'eu', tipo: 'item', rar: 4, slot: '', n: 1, id: '', msg: '', online: [], contas: [], hist: [], carregou: false };
  const online = !G.offline && G.token;
  if (online && !A.carregou) { A.carregou = true; carregarAdmin(); }
  const T = PT(A.tipo), sel = (nome, opts, val) => `<select id="adm-${nome}">${opts.map(([v, t]) => `<option value="${v}" ${String(v) === String(val) ? 'selected' : ''}>${U.esc(t)}</option>`).join('')}</select>`;
  const campos = T.campos.map(cp => {
    if (cp === 'n') return `<label>Quantidade<input id="adm-n" type="number" min="1" value="${A.n}"></label>`;
    if (cp === 'rar') return `<label>Raridade${sel('rar', RARIDADES.map((r, i) => [i, r.nome]), A.rar)}</label>`;
    if (cp === 'slot') return `<label>Parte${sel('slot', [['', 'Qualquer']].concat(SLOTS.map(s => [s, SLOT_NOMES[s]])), A.slot)}</label>`;
    if (cp === 'unico') return `<label>Item único${sel('id', UNICOS.map(u => [u.id, `${u.nome} (${SLOT_NOMES[u.slot] || u.slot}${u.tipo ? ' · ' + ARMAS[u.tipo].nome : ''})`]), A.id || UNICOS[0].id)}</label>`;
    if (cp === 'montaria') return `<label>Montaria${sel('id', Object.entries(MONTARIAS).map(([k, m]) => [k, m.nome]), A.id || 'alce')}</label>`;
    if (cp === 'traje') return `<label>Traje${sel('id', TRAJES.map(t => [t.id, t.nome + (t.passe ? ' (passe)' : '')]), A.id || TRAJES[0].id)}</label>`;
    if (cp === 'pocao') return `<label>Poção${sel('id', POCOES_RARAS.map(q => [q.id, q.nome]), A.id || 'lendaria')}</label>`;
    return '';
  }).join('');
  const alvoNome = A.alvo === 'eu' ? `${d.nome} (você)` : A.alvo;
  const listaOn = A.online.filter(j => j.conta !== G.conta);
  janela('👑 Painel do Administrador', `<div class="adm">
    <div class="adm-col">
      <div class="adm-sec">PARA QUEM</div>
      <button class="adm-alvo ${A.alvo === 'eu' ? 'sel' : ''}" data-alvo="eu"><b>🙋 Eu mesmo</b><small>${U.esc(d.nome)} · nível ${d.nivel} · recebe na hora</small></button>
      ${online ? `<div class="adm-sub">ONLINE AGORA (${listaOn.length})</div>
        ${listaOn.length ? listaOn.map(j => `<button class="adm-alvo ${A.alvo === j.conta ? 'sel' : ''}" data-alvo="${U.esc(j.conta)}"><b>${CLASSES[j.classe] ? CLASSES[j.classe].icone : '👤'} ${U.esc(j.nome)}</b><small>conta ${U.esc(j.conta)} · nv ${j.nivel} · ${U.esc(j.canal || '')}</small></button>`).join('') : '<small class="txt2">Ninguém mais online.</small>'}
        <div class="adm-sub">OUTRA CONTA (mesmo offline)</div>
        <div class="adm-linha"><input id="adm-conta" list="adm-contas" placeholder="nome da conta" value="${A.alvo !== 'eu' && !listaOn.some(j => j.conta === A.alvo) ? U.esc(A.alvo) : ''}"><button class="btn btn-p" id="adm-usar">Usar</button></div>
        <datalist id="adm-contas">${A.contas.map(c => `<option value="${U.esc(c)}">`).join('')}</datalist>
        <button class="btn btn-p" id="adm-atualizar">↻ Atualizar lista</button>`
        : '<small class="txt2">Jogando offline: só dá para dar itens para você mesmo. Entre com a sua conta para dar itens a outros jogadores.</small>'}
    </div>
    <div class="adm-col adm-meio">
      <div class="adm-sec">O QUE DAR</div>
      <div class="adm-tipos">${PRESENTES_TIPOS.map(x => `<button class="adm-tipo ${x.t === A.tipo ? 'sel' : ''}" data-tipo="${x.t}"><span>${x.ico}</span>${x.nome}</button>`).join('')}</div>
      <div class="adm-campos">${campos || '<small class="txt2">Sem opções extras.</small>'}</div>
      ${A.alvo !== 'eu' ? `<label class="adm-msg">Mensagem (opcional)<input id="adm-msg" maxlength="120" placeholder="Ex.: Prêmio do evento de sábado!" value="${U.esc(A.msg)}"></label>` : ''}
      <button class="bt2 ouro adm-enviar" id="adm-enviar">🎁 Dar para ${U.esc(alvoNome)}</button>
      <small class="txt2">${A.alvo === 'eu' ? 'Vai direto para o personagem que você está jogando.' : 'Entra no personagem que a pessoa estiver jogando: na hora se estiver online, ou assim que ela entrar no jogo.'}</small>
    </div>
    <div class="adm-col">
      ${online ? `<div class="adm-sec">EVENTOS DO SERVIDOR</div>
      <div class="adm-ev">${A.ev && A.ev.evento ? `<div class="adm-evon">🎉 <b>${U.esc(A.ev.evento.nome)}</b><small>até ${new Date(A.ev.evento.ate).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></div>` : '<small class="txt2">Nenhum evento ativo.</small>'}
        <div class="adm-evbts">${[['xp', 1, '📈 XP 2× · 1h'], ['xp', 3, '📈 XP 2× · 3h'], ['drop', 1, '🎁 Drop 2× · 1h'], ['ouro', 1, '🪙 Ouro 2× · 1h'], ['tudo', 2, '🎉 Festival · 2h'], ['parar', 0, '⛔ Encerrar']].map(([t, h, n]) => `<button class="btn btn-p" data-ev="${t}" data-evh="${h}">${n}</button>`).join('')}</div>
        <button class="btn btn-ouro" id="adm-mundial">🌍 Invocar Chefe Mundial agora</button>
        ${A.ev && A.ev.mundial ? `<small class="txt2">Chefe Mundial ativo: ${U.esc(CHEFES[A.ev.mundial.chefe].nome)} em ${U.esc(ZONAS.find(z => z.id === A.ev.mundial.zona).nome)}</small>` : ''}
        <label class="adm-chk"><input type="checkbox" id="adm-fds" ${A.ev && A.ev.fimDeSemana ? 'checked' : ''}> +50% de XP automático nos fins de semana</label>
        <label class="adm-chk"><input type="checkbox" id="adm-mauto" ${A.ev && A.ev.mundialAuto ? 'checked' : ''}> Chefe Mundial automático (a cada 2 horas)</label></div>` : ''}
      <div class="adm-sec">ÚLTIMOS ENVIOS</div>
      <div class="adm-hist">${A.hist.length ? A.hist.map(h => `<div class="${h.status === 'entregue' ? 'ok' : ''}"><b>${U.esc(h.conta)}</b> <small>${new Date(h.criado).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${h.status === 'entregue' ? '✔ entregue' + (h.personagem ? ' a ' + U.esc(h.personagem) : '') : '⏳ aguardando'}</small><span>${h.itens.map(descPresente).map(U.esc).join(' · ')}</span></div>`).join('') : '<small class="txt2">Nada enviado ainda.</small>'}</div>
    </div>
  </div>`, 1180, 'ornada');
  const ler = () => { ['rar', 'slot', 'n', 'id'].forEach(k => { const el = $('adm-' + k); if (el) A[k] = k === 'n' || k === 'rar' ? Math.max(k === 'n' ? 1 : 0, Math.floor(+el.value || 0)) : el.value; }); if ($('adm-msg')) A.msg = $('adm-msg').value; };
  document.querySelectorAll('[data-alvo]').forEach(b => b.onclick = () => { ler(); A.alvo = b.dataset.alvo; SFX.tocar('clique'); JANELAS.admin(); });
  document.querySelectorAll('[data-tipo]').forEach(b => b.onclick = () => { ler(); A.tipo = b.dataset.tipo; A.id = ''; A.n = PT(A.tipo).padrao || 1; SFX.tocar('clique'); JANELAS.admin(); });
  if ($('adm-usar')) $('adm-usar').onclick = () => { ler(); const c = $('adm-conta').value.trim().toLowerCase(); if (!c) return; A.alvo = c; JANELAS.admin(); };
  if ($('adm-atualizar')) $('adm-atualizar').onclick = () => { ler(); carregarAdmin(); };
  const evPost = async corpo => { try { A.ev = await api('POST', '/admin/evento', corpo); SFX.tocar('missao'); } catch (e) { notificarCurto(e.message, '#ff8080'); } if (G.janela === 'admin') JANELAS.admin(); };
  document.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { ler(); evPost({ tipo: b.dataset.ev, horas: +b.dataset.evh }); });
  if ($('adm-mundial')) $('adm-mundial').onclick = () => { ler(); if (confirm('Invocar um Chefe Mundial agora em todos os canais?')) evPost({ mundial: true }); };
  if ($('adm-fds')) $('adm-fds').onchange = e => evPost({ fimDeSemana: e.target.checked });
  if ($('adm-mauto')) $('adm-mauto').onchange = e => evPost({ mundialAuto: e.target.checked });
  $('adm-enviar').onclick = async () => {
    ler(); const g = { t: A.tipo, n: A.n }; if (A.tipo === 'item') { g.rar = A.rar; g.slot = A.slot; } if (['unico', 'montaria', 'traje', 'pocaoRara'].includes(A.tipo)) g.id = A.id || ($('adm-id') && $('adm-id').value);
    if (A.alvo === 'eu') {
      aplicarPresente(d, g); SFX.tocar('lendario'); notificarCurto('🎁 ' + descPresente(g), '#ffd98a'); salvar(true); atualizarHUD(true); atualizarBotaoPasse();
      A.hist.unshift({ conta: 'você', criado: Date.now(), status: 'entregue', personagem: d.nome, itens: [g] }); A.hist = A.hist.slice(0, 25); JANELAS.admin(); return;
    }
    try { const r = await api('POST', '/admin/presente', { para: A.alvo, itens: [g], msg: A.msg }); notificarCurto(`🎁 Enviado para ${A.alvo}${r.online ? ' (online, recebe agora)' : ' (recebe quando entrar)'}`, '#7fe07f'); SFX.tocar('moeda'); carregarAdmin(); }
    catch (e) { notificarCurto(e.message, '#ff8080'); SFX.tocar('erro'); }
  };
};
async function carregarAdmin() {
  const A = G.adm; if (!A || G.offline || !G.token) return;
  try { const j = await api('GET', '/admin/jogadores'); A.online = j.online || []; A.contas = j.contas || []; const h = await api('GET', '/admin/historico'); A.hist = h.lista || []; A.ev = await api('GET', '/admin/evento'); }
  catch (e) { notificarCurto(e.message, '#ff8080'); }
  if (G.janela === 'admin') JANELAS.admin();
}
function mostrarBotaoAdmin() { const b = $('btn-admin'); if (b) b.classList.toggle('oculto', !G.admin); }
