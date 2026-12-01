/* =====================================================================
   PASSE DE BATALHA (temporada) + LOJA DE CRAW (PIX)
   ===================================================================== */
function passeDe(d) {
  if (!d.passe || d.passe.t !== PASSE.temporada) {
    const ganhos = (d.passe && d.passe.ganhos) || [];
    d.passe = { t: PASSE.temporada, xp: 0, prem: false, pegos: { g: [], p: [] }, ganhos, dia: '', md: {}, mdOk: [], sem: '', ms: {}, msOk: [] };
  }
  const ps = d.passe; ps.pegos = ps.pegos || { g: [], p: [] }; ps.ganhos = ps.ganhos || [];
  const hoje = hojeStr(), sem = semanaStr();
  if (ps.dia !== hoje) { ps.dia = hoje; ps.md = {}; ps.mdOk = []; }
  if (ps.sem !== sem) { ps.sem = sem; ps.ms = {}; ps.msOk = []; }
  return ps;
}
const passeAtivo = () => Date.now() < passeFim();
const passeNivel = ps => Math.min(PASSE.niveis, Math.floor(ps.xp / PASSE.xpNivel));
const missoesDia = () => sortearMissoes(MISSOES_PASSE.dia, 'd' + hojeStr(), 3);
const missoesSemana = () => sortearMissoes(MISSOES_PASSE.semana, 's' + semanaStr(), 3);

function ganharXPPasse(d, n) {
  const ps = passeDe(d); if (!passeAtivo() || n <= 0) return;
  const antes = passeNivel(ps);
  ps.xp = Math.min(PASSE.niveis * PASSE.xpNivel, ps.xp + n);
  const depois = passeNivel(ps);
  if (depois > antes) {
    SFX.tocar('missao');
    notificar(`🦅 Passe de Batalha: nível ${depois}!`, 'Recompensas prontas para resgatar · aperte P ou o botão Passe de Batalha', 'missao');
    atualizarBotaoPasse();
  }
}
// chamado pelo jogo: abates, chefes, torre, cristais, poções, minutos jogados
function passeEvento(tipo, qtd, xp) {
  const d = G.p && G.p.d; if (!d || !passeAtivo()) return;
  const ps = passeDe(d);
  if (xp) ganharXPPasse(d, xp);
  const checa = (lista, prog, ok, rotulo) => {
    for (const m of lista) {
      if ((m.tipo || m.id) !== tipo || ok.includes(m.id)) continue;
      prog[m.id] = (prog[m.id] || 0) + qtd;
      if (prog[m.id] >= m.n) { ok.push(m.id); notificar(`Missão ${rotulo} do passe concluída!`, `${m.txt.replace('{n}', U.fmt(m.n))} · +${m.xp} XP do passe`, 'missao'); ganharXPPasse(d, m.xp); }
    }
  };
  checa(missoesDia(), ps.md, ps.mdOk, 'diária');
  checa(missoesSemana(), ps.ms, ps.msOk, 'semanal');
  if (G.janela === 'passe' && !G.passeRedesenho) { G.passeRedesenho = true; setTimeout(() => { G.passeRedesenho = false; if (G.janela === 'passe') redesenharJanela(); }, 400); }
}
function passePendentes(d) {
  const ps = passeDe(d), nv = passeNivel(ps); let n = 0;
  for (let i = 1; i <= nv; i++) { if (!ps.pegos.g.includes(i)) n++; if (ps.prem && !ps.pegos.p.includes(i)) n++; }
  return n;
}
function atualizarBotaoPasse() {
  const b = $('btn-passe'); if (!b || !G.p) return;
  const n = passePendentes(G.p.d); b.classList.toggle('alerta', n > 0); b.dataset.n = n > 0 ? n : '';
  const ps = passeDe(G.p.d), bn = $('bpl-n'), sub = $('bpl-sub');
  if (bn) { bn.textContent = n; bn.classList.toggle('oculto', !n); }
  if (sub) sub.textContent = passeAtivo() ? `Nível ${passeNivel(ps)} · ${ps.prem ? '👑 Premium' : 'Temporada ' + PASSE.temporada}` : 'Temporada encerrada';
}
// entrega de uma recompensa; devolve false se não deu (ex.: mochila cheia)
function darRecompensa(d, r) {
  switch (r.t) {
    case 'pedras': d.pedras = (d.pedras || 0) + r.n; break;
    case 'cristais': d.cristais = (d.cristais || 0) + r.n; break;
    case 'bilhetes': d.bilhetes = (d.bilhetes || 0) + r.n; break;
    case 'craw': d.craw = (d.craw || 0) + r.n; break;
    case 'pergaminho': d.pergaminhos = (d.pergaminhos || 0) + r.n; break;
    case 'pocao': d.pocoesR = d.pocoesR || {}; d.pocoesR[r.id] = (d.pocoesR[r.id] || 0) + r.n; break;
    case 'bau': {
      let it = gerarItem({ ilvl: d.nivel, rar: 3, classe: d.classe });
      for (let k = 0; k < 20 && !armaDaClasse(it, d); k++) it = gerarItem({ ilvl: d.nivel, rar: 3, classe: d.classe });
      if (!darItem(d, it)) { notificarCurto('Mochila cheia — libere um espaço para o baú', '#ff8080'); return false; }
      notificar('🎁 Baú aberto!', `Você recebeu: ${nomeItem(it)}`, 'item'); break;
    }
    case 'traje': d.trajes = d.trajes || []; if (!d.trajes.includes(r.id)) d.trajes.push(r.id); break;
    case 'moldura': d.passe.ganhos.includes('moldura_' + r.id) || d.passe.ganhos.push('moldura_' + r.id); d.moldurasExtra = d.moldurasExtra || []; if (!d.moldurasExtra.includes(r.cor)) d.moldurasExtra.push(r.cor); break;
    case 'titulo': if (!d.passe.ganhos.includes(r.id)) d.passe.ganhos.push(r.id); break;
    case 'montaria': d.montarias = d.montarias || []; if (!d.montarias.includes(r.id)) d.montarias.push(r.id); break;
  }
  return true;
}
function resgatarPasse(trilha, n, silencioso) {
  const d = G.p.d, ps = passeDe(d), r = PASSE_REC[trilha][n];
  if (!r || n > passeNivel(ps) || ps.pegos[trilha].includes(n)) return false;
  if (trilha === 'p' && !ps.prem) return false;
  if (!darRecompensa(d, r)) return false;
  ps.pegos[trilha].push(n);
  if (!silencioso) {
    SFX.tocar(RARO_REC(r) ? 'lendario' : 'moeda');
    if (RARO_REC(r)) { G.flashBranco = 0.25; notificar('✦ Recompensa rara do passe!', nomeRec(r), 'item'); } else notificarCurto(`+ ${nomeRec(r)}`, '#ffd98a');
  }
  return true;
}

/* ---------- Janela do passe ---------- */
function celulaRec(trilha, n, ps, nv) {
  const r = PASSE_REC[trilha][n], pego = ps.pegos[trilha].includes(n), alcancado = n <= nv, travado = trilha === 'p' && !ps.prem;
  const pronto = alcancado && !pego && !travado, raro = RARO_REC(r);
  let img = '';
  if (r.t === 'traje') img = `<img src="${miniTraje(r.id)}" alt="">`;
  else if (r.t === 'montaria') img = `<img src="img/montarias/${r.id}_mini.png" alt="">`;
  const qtd = r.n && r.t !== 'bau' && r.t !== 'pergaminho' ? `<em>${r.t === 'craw' ? '✦' : '×'}${U.fmt(r.n)}</em>` : '';
  return `<button class="pb-cel ${trilha} ${pego ? 'pego' : ''} ${pronto ? 'pronto' : ''} ${travado ? 'trav' : ''} ${raro ? 'raro' : ''} ${!alcancado ? 'longe' : ''}" data-pb="${trilha}:${n}" title="${U.esc(nomeRec(r))}">
    ${img || `<span class="pb-ico">${ICONE_REC[r.t] || '🎁'}</span>`}${qtd}${pego ? '<i class="pb-ok">✔</i>' : travado ? '<i class="pb-lock">🔒</i>' : ''}</button>`;
}
function linhaMissao(m, prog, ok) {
  const v = Math.min(m.n, prog[m.id] || 0), feito = ok.includes(m.id);
  return `<div class="pb-mis ${feito ? 'ok' : ''}"><div><b>${m.txt.replace('{n}', U.fmt(m.n))}</b><small>+${m.xp} XP</small></div>
    <div class="pb-mbar"><div style="width:${v / m.n * 100}%"></div><span>${feito ? '✔ Concluída' : `${U.fmt(v)} / ${U.fmt(m.n)}`}</span></div></div>`;
}
function fmtResta(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return d ? `${d}d ${h}h` : h ? `${h}h ${m}min` : `${m}min`; }
JANELAS.passe = (sel) => {
  const d = G.p.d, ps = passeDe(d), nv = passeNivel(ps), ativo = passeAtivo();
  const xpNv = ps.xp - nv * PASSE.xpNivel, max = nv >= PASSE.niveis;
  sel = sel || G.passeSel || `p:${Math.min(PASSE.niveis, nv + 1)}`; G.passeSel = sel;
  const [st, sn] = sel.split(':'), sr = PASSE_REC[st][+sn];
  let cols = '';
  for (let n = 1; n <= PASSE.niveis; n++) cols += `<div class="pb-col ${n === nv ? 'atual' : ''} ${n <= nv ? 'feito' : ''}"><div class="pb-num">${n}</div>${celulaRec('g', n, ps, nv)}${celulaRec('p', n, ps, nv)}</div>`;
  const amanha = new Date(); amanha.setHours(24, 0, 0, 0);
  const semFim = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t.getTime() + (7 - ((t.getDay() + 6) % 7)) * 864e5; })();
  const pend = passePendentes(d);
  // vitrine: próximo prêmio raro
  const prox = [15, 25, 30, 40, 45, 50].find(n => !ps.pegos.p.includes(n)) || 50, rp = PASSE_REC.p[prox];
  const vitImg = rp.t === 'traje' ? `<canvas id="pb-vit" width="230" height="230" data-traje="${rp.id}"></canvas>` : rp.t === 'montaria' ? `<img class="pb-vit-img" src="img/montarias/${rp.id}_mini.png" alt="">` : `<div class="pb-vit-ico">${ICONE_REC[rp.t]}</div>`;
  janela('Passe de Batalha', `
  <div class="pb">
    <div class="pb-topo">
      <div class="pb-tit"><small>TEMPORADA ${PASSE.temporada}</small><h2>${PASSE.nome}</h2><span class="pb-tempo">${ativo ? `⏳ Termina em ${fmtResta(passeFim() - Date.now())}` : '⛔ Temporada encerrada'}</span></div>
      <div class="pb-nivel"><b>${nv}</b><small>de ${PASSE.niveis}</small></div>
      <div class="pb-xp"><div class="pb-xbar"><div style="width:${max ? 100 : xpNv / PASSE.xpNivel * 100}%"></div></div>
        <div class="pb-xtxt"><span>${max ? 'Nível máximo!' : `${U.fmt(xpNv)} / ${U.fmt(PASSE.xpNivel)} XP para o nível ${nv + 1}`}</span><span>✦ ${U.fmt(d.craw || 0)} Craw</span></div>
        <div class="pb-acoes">
          ${ps.prem ? `<span class="pb-prem-on">👑 Premium ativo</span>` : `<button class="bt2 ouro" id="pb-prem" ${ativo ? '' : 'disabled'}>👑 Ativar Premium · ✦ ${U.fmt(PASSE.premium)}</button>`}
          ${!max && ativo ? `<button class="bt2" id="pb-pular">⏩ Pular nível · ✦ ${PASSE.pularNivel}</button>` : ''}
          <button class="bt2" id="pb-loja">✦ Comprar Craw</button>
          ${pend ? `<button class="bt2 ouro" id="pb-tudo">🎁 Resgatar tudo (${pend})</button>` : ''}
        </div></div>
    </div>
    <div class="pb-meio">
      <div class="pb-rotulos"><div></div><div class="g">GRÁTIS</div><div class="p">PREMIUM</div></div>
      <div class="pb-trilha" id="pb-trilha">${cols}</div>
    </div>
    <div class="pb-baixo">
      <div class="pb-det">
        <div class="pb-vit">${vitImg}<div><small>PRÓXIMO PRÊMIO RARO · NÍVEL ${prox}</small><b>${U.esc(nomeRec(rp))}</b><span class="txt2">${rp.t === 'montaria' ? MONTARIAS[rp.id].desc : rp.t === 'traje' ? (TRAJE(rp.id) || {}).desc : 'Só na trilha Premium desta temporada.'}</span></div></div>
        <div class="pb-sel">Selecionado: <b>Nível ${sn} · ${st === 'p' ? 'Premium' : 'Grátis'}</b> — ${U.esc(nomeRec(sr))}</div>
      </div>
      <div class="pb-missoes">
        <div class="pb-msec">MISSÕES DIÁRIAS <small>renovam em ${fmtResta(amanha - Date.now())}</small></div>
        ${missoesDia().map(m => linhaMissao(m, ps.md, ps.mdOk)).join('')}
        <div class="pb-msec">MISSÕES SEMANAIS <small>renovam em ${fmtResta(semFim - Date.now())}</small></div>
        ${missoesSemana().map(m => linhaMissao(m, ps.ms, ps.msOk)).join('')}
        <div class="pb-dica">Também dão XP do passe: abates (+${PASSE_XP.abate}, elite +${PASSE_XP.elite}), chefes (+${PASSE_XP.chefe}), andares da Torre (+${PASSE_XP.andarTorre}) e cristais da Mina.</div>
      </div>
    </div>
  </div>`, 1180, 'ornada');
  const tr = $('pb-trilha');
  if (tr) { tr.scrollLeft = G.passeScroll != null ? G.passeScroll : Math.max(0, (nv - 3) * 92); tr.onscroll = () => { G.passeScroll = tr.scrollLeft; };
    tr.onwheel = e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { tr.scrollLeft += e.deltaY; e.preventDefault(); } }; }
  document.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => {
    const [t, n] = b.dataset.pb.split(':'); G.passeSel = b.dataset.pb;
    if (resgatarPasse(t, +n)) { salvar(true); atualizarHUD(true); atualizarBotaoPasse(); } else SFX.tocar('clique');
    JANELAS.passe();
  });
  if ($('pb-prem')) $('pb-prem').onclick = () => {
    if ((d.craw || 0) < PASSE.premium) { notificarCurto(`Faltam ✦ ${U.fmt(PASSE.premium - (d.craw || 0))} Craw`, '#ff8080'); return abrirJanela('lojaCraw'); }
    if (!confirm(`Ativar o Passe Premium da temporada ${PASSE.temporada} por ${PASSE.premium} Craw?`)) return;
    d.craw -= PASSE.premium; ps.prem = true; SFX.tocar('lendario'); G.flashBranco = 0.3;
    banner('👑 PASSE PREMIUM ATIVADO', 'Todas as recompensas premium já alcançadas estão liberadas', 'zona'); salvar(true); atualizarBotaoPasse(); JANELAS.passe();
  };
  if ($('pb-pular')) $('pb-pular').onclick = () => {
    if ((d.craw || 0) < PASSE.pularNivel) { notificarCurto('Craw insuficiente', '#ff8080'); return abrirJanela('lojaCraw'); }
    d.craw -= PASSE.pularNivel; ganharXPPasse(d, (nv + 1) * PASSE.xpNivel - ps.xp); salvar(true); JANELAS.passe();
  };
  if ($('pb-loja')) $('pb-loja').onclick = () => abrirJanela('lojaCraw');
  if ($('pb-tudo')) $('pb-tudo').onclick = () => {
    let k = 0; for (let n = 1; n <= nv; n++) { if (resgatarPasse('g', n, true)) k++; if (ps.prem && resgatarPasse('p', n, true)) k++; }
    if (k) { SFX.tocar('lendario'); notificar('🎁 Recompensas resgatadas', `${k} recompensa${k > 1 ? 's' : ''} do passe`, 'item'); }
    salvar(true); atualizarHUD(true); atualizarBotaoPasse(); JANELAS.passe();
  };
  const vc = $('pb-vit'); if (vc) desenharVitrineTraje(vc, vc.dataset.traje);
};
function desenharVitrineTraje(cv, id) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, T = TRAJE(id);
  const g = c.createRadialGradient(W / 2, H * 0.62, 6, W / 2, H * 0.55, W * 0.55); g.addColorStop(0, U.rgba(T.cor[1], 0.45)); g.addColorStop(1, U.rgba(T.cor[1], 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, H - 22); c.scale(1.25, 1.25);
  const bak = G.p.d.traje; G.p.d.traje = id;
  try { desenharRig(c, opcoesPersonagem(G.p.d, { ang: 0.3, t: performance.now() / 1000, movendo: false, passo: 0, atk: 0 })); } catch (e) { }
  G.p.d.traje = bak; c.restore();
}

/* ---------- Loja de Craw (PIX) ---------- */
const PACOTES_VISUAL = { punhado: { ico: '🪙', bonus: '' }, bolsa: { ico: '💰', bonus: '+10%' }, bau: { ico: '🧰', bonus: '+20%', destaque: true }, tesouro: { ico: '👑', bonus: '+30%' } };
const fmtReal = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
JANELAS.lojaCraw = () => {
  const d = G.p.d, L = G.lojaCraw = G.lojaCraw || { pacotes: null, modo: '', pedido: null, erro: '', carregando: false };
  if (G.offline || !G.token) {
    janela('Loja de Craw', `<div class="lc"><div class="lc-off">✦ A Loja de Craw só funciona jogando <b>online</b> (com conta no servidor).<br><small class="txt2">Saia e entre com sua conta para comprar Craw.</small></div></div>`, 640, 'ornada'); return;
  }
  if (!L.pacotes && !L.carregando) { L.carregando = true; api('GET', '/pix/pacotes').then(j => { L.pacotes = j.pacotes; L.modo = j.modo; }).catch(e => { L.erro = e.message; }).finally(() => { L.carregando = false; if (G.janela === 'lojaCraw') JANELAS.lojaCraw(); }); }
  const P = L.pacotes, pd = L.pedido;
  let corpo = '';
  if (!P) corpo = `<div class="lc-off">${L.erro ? '⚠️ ' + U.esc(L.erro) : 'Carregando pacotes…'}</div>`;
  else if (L.modo === 'off') corpo = `<div class="lc-off">A loja ainda não foi configurada pelo administrador.</div>`;
  else {
    corpo = `<div class="lc-grade">${Object.entries(P).map(([id, k]) => { const v = PACOTES_VISUAL[id] || {}; return `<button class="lc-pk ${v.destaque ? 'dest' : ''} ${pd && pd.pacote === id ? 'sel' : ''}" data-pk="${id}">
      ${v.destaque ? '<i class="lc-tag">MAIS VENDIDO</i>' : ''}<span class="lc-ico">${v.ico || '✦'}</span><b>✦ ${U.fmt(k.craw)}</b><small>${U.esc(k.nome)}${v.bonus ? ` · <em>${v.bonus}</em>` : ''}</small><span class="lc-preco">${fmtReal(k.valor)}</span></button>`; }).join('')}</div>`;
    if (pd) {
      const pago = pd.status === 'pago' || pd.status === 'entregue', exp = pd.status === 'expirado' || pd.status === 'cancelado';
      corpo += `<div class="lc-pix ${pago ? 'pago' : ''}">
        ${pago ? `<div class="lc-qr ok">✔</div>` : pd.qr ? `<img class="lc-qr" src="data:image/png;base64,${pd.qr}" alt="QR Code PIX">` : !exp && pd.copiaCola ? `<img class="lc-qr" id="lc-qrimg" alt="QR Code PIX">` : `<div class="lc-qr ico">PIX</div>`}
        <div class="lc-pinfo">
          <b>${pago ? `Pagamento confirmado! +✦ ${U.fmt(pd.craw)} Craw` : exp ? 'Pedido expirado' : `Pague com PIX — ${U.esc(pd.nome)} (${fmtReal(pd.valor)})`}</b>
          ${pago ? `<small class="txt2">O Craw já foi entregue para ${U.esc(d.nome)}.</small>` : exp ? `<small class="txt2">Escolha o pacote de novo para gerar outro PIX.</small>` :
            pd.modo === 'mp' ? `<small class="txt2">Escaneie o QR Code no app do seu banco ou use o código copia e cola. O Craw entra sozinho assim que o pagamento for aprovado.</small>`
              : `<small class="txt2">Escaneie o QR Code ou use o código copia e cola no app do seu banco (chave PIX <code>${U.esc(pd.chave)}</code>). O pedido <b>${pd.id}</b> já vai junto no código. Depois que o administrador confirmar o pagamento, o Craw entra sozinho (pode levar algumas horas).</small>`}
          ${!pago && !exp ? `<div class="lc-cc"><input id="lc-codigo" readonly value="${U.esc(pd.copiaCola)}"><button class="bt2 ouro" id="lc-copiar">📋 Copiar código</button></div>
            <div class="lc-st"><span class="lc-pulso"></span>Pedido <b>${pd.id}</b> · aguardando pagamento · expira em ${fmtResta(pd.expira - Date.now())} <button class="btn-link" id="lc-verif">verificar agora</button></div>` : ''}
        </div></div>`;
    } else corpo += `<div class="lc-aviso">Escolha um pacote para gerar o PIX. ${L.modo === 'mp' ? 'O QR Code é gerado na hora pelo Mercado Pago e o Craw cai automaticamente.' : 'O pagamento é confirmado pelo administrador.'}</div>`;
    corpo += `<div class="lc-rodape">O Craw entra no personagem que estiver jogando (<b>${U.esc(d.nome)}</b>). É uma moeda virtual do jogo, sem valor fora dele. Menores de 18 anos: compre só com autorização dos responsáveis.</div>`;
  }
  janela('Loja de Craw', `<div class="lc"><div class="lc-topo"><span class="lc-moeda">✦</span><div><h2>Loja de Craw</h2><small>Moeda especial: Passe Premium, níveis do passe e skins de montaria</small></div>
    <div class="lc-saldo">Seu saldo<b>✦ ${U.fmt(d.craw || 0)}</b></div></div>${corpo}</div>`, 880, 'ornada');
  document.querySelectorAll('[data-pk]').forEach(b => b.onclick = async () => {
    if (L.gerando) return; L.gerando = true; SFX.tocar('clique');
    try { const j = await api('POST', '/pix/pedido', { pacote: b.dataset.pk }); L.pedido = j.pedido; L.erro = ''; vigiarPedido(); }
    catch (e) { notificarCurto(e.message, '#ff8080'); }
    finally { L.gerando = false; if (G.janela === 'lojaCraw') JANELAS.lojaCraw(); }
  });
  if ($('lc-qrimg')) { try { $('lc-qrimg').src = QR.canvas(pd.copiaCola, 6).toDataURL(); } catch (e) { } }
  if ($('lc-copiar')) $('lc-copiar').onclick = () => { const i = $('lc-codigo'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } notificarCurto('Código PIX copiado ✔', '#7fe07f'); };
  if ($('lc-verif')) $('lc-verif').onclick = () => conferirPedido(true);
};
async function conferirPedido(manual) {
  const L = G.lojaCraw; if (!L || !L.pedido || !G.token) return;
  try {
    const j = await api('GET', '/pix/pedido/' + L.pedido.id); L.pedido = j.pedido;
    if (j.pedido.status === 'pago') await buscarEntregasCraw();
    else if (manual) notificarCurto(j.pedido.status === 'pendente' ? 'Ainda não recebemos o pagamento' : 'Pedido ' + j.pedido.status, '#ffd98a');
  } catch (e) { if (manual) notificarCurto(e.message, '#ff8080'); }
  if (G.janela === 'lojaCraw') JANELAS.lojaCraw();
}
function vigiarPedido() { // confere sozinho a cada 5 s enquanto a loja estiver aberta com um pedido pendente
  clearInterval(G.lojaTimer);
  G.lojaTimer = setInterval(() => {
    const L = G.lojaCraw; if (G.janela !== 'lojaCraw' || !L || !L.pedido || L.pedido.status !== 'pendente') { clearInterval(G.lojaTimer); return; }
    conferirPedido(false);
  }, 5000);
}
// Craw pago esperando para entrar no personagem
async function buscarEntregasCraw() {
  if (G.offline || !G.token || !G.p || G.buscandoCraw) return; G.buscandoCraw = true;
  try {
    const d = G.p.d, j = await api('GET', '/pix/entregas'); d.crawRec = d.crawRec || [];
    const novas = (j.entregas || []).filter(e => !d.crawRec.includes(e.id));
    if (novas.length) {
      let tot = 0; for (const e of novas) { d.craw = (d.craw || 0) + e.craw; d.crawRec.push(e.id); tot += e.craw; }
      d.crawRec = d.crawRec.slice(-100);
      SFX.tocar('lendario'); G.flashBranco = 0.25; banner('✦ CRAW RECEBIDO!', `+${U.fmt(tot)} Craw · obrigado pelo apoio!`, 'zona');
      await salvar(true); atualizarHUD(true);
    }
    const ids = (j.entregas || []).map(e => e.id);
    if (ids.length) await api('POST', '/pix/entregue', { ids, slot: G.slot, personagem: d.nome });
    if (G.janela === 'lojaCraw' || G.janela === 'passe' || G.janela === 'estabulo') redesenharJanela();
  } catch (e) { } finally { G.buscandoCraw = false; }
}
setInterval(() => { if (G.estado === 'jogo') { buscarEntregasCraw(); atualizarBotaoPasse(); } }, 90000);

/* ---------- comandos de admin ---------- */
function comandoPasse(args) {
  const d = G.p.d, ps = passeDe(d), sub = (args[0] || '').toLowerCase(), n = +args[1];
  if (sub === 'xp') { ganharXPPasse(d, n || 1000); consoleLog(`XP do passe: ${ps.xp} (nível ${passeNivel(ps)})`); }
  else if (sub === 'nivel') { ps.xp = U.clamp(n || 0, 0, PASSE.niveis) * PASSE.xpNivel; consoleLog(`Passe no nível ${passeNivel(ps)}`); }
  else if (sub === 'premium') { ps.prem = !ps.prem; consoleLog('Premium: ' + (ps.prem ? 'SIM' : 'não')); }
  else if (sub === 'reset') { d.passe = null; passeDe(d); consoleLog('Passe zerado'); }
  else if (sub === 'missoes') { ps.dia = ''; ps.sem = ''; passeDe(d); consoleLog('Missões do passe renovadas'); }
  else consoleLog(';passe xp N · ;passe nivel N · ;passe premium (liga/desliga) · ;passe reset · ;passe missoes');
  atualizarBotaoPasse(); salvar(true);
}
async function comandoPix(args) {
  if (!G.token) return consoleLog('Só funciona online.');
  try {
    if (!args[0]) {
      const j = await api('GET', '/pix/admin');
      if (!j.pedidos.length) return consoleLog('Nenhum pedido aguardando.');
      j.pedidos.forEach(p => consoleLog(`${p.id} · ${p.conta} · ${p.nome} · ${fmtReal(p.valor)} · ${p.status}${p.modo === 'manual' ? ' (manual)' : ''} · ${new Date(p.criado).toLocaleString('pt-BR')}`));
      consoleLog('Para confirmar um pagamento que caiu na sua conta: ;pix CODIGO');
    } else { const j = await api('POST', '/pix/admin/confirmar', { id: args[0] }); consoleLog(`✔ ${j.pedido.id} confirmado: +${j.pedido.craw} Craw para a conta ${j.pedido.conta} (entra quando ela estiver jogando).`); }
  } catch (e) { consoleLog('Erro: ' + e.message); }
}

/* ---------- Gerador de QR Code (byte, correção M, versões 1-15) ---------- */
const QR = (() => {
  const ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], BLK_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10];
  const rawMod = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const dataCw = v => Math.floor(rawMod(v) / 8) - ECC_M[v] * BLK_M[v];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  function divisor(deg) { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { r[j] = mul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function resto(data, dv) { const r = new Array(dv.length).fill(0); for (const b of data) { const f = b ^ r.shift(); r.push(0); dv.forEach((c, i) => r[i] ^= mul(c, f)); } return r; }
  function gerar(txt) {
    const bytes = Array.from(new TextEncoder().encode(txt));
    let v = 1; for (; v <= 15; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataCw(v) * 8) break;
    if (v > 15) throw new Error('texto grande demais para o QR');
    const cap = dataCw(v) * 8, bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    // blocos + correção de erros, intercalados
    const nb = BLK_M[v], el = ECC_M[v], raw = Math.floor(rawMod(v) / 8), nCurto = nb - raw % nb, lCurto = Math.floor(raw / nb), dv = divisor(el), blocos = [];
    for (let i = 0, k = 0; i < nb; i++) { const dat = data.slice(k, k + lCurto - el + (i < nCurto ? 0 : 1)); k += dat.length; const ec = resto(dat, dv); if (i < nCurto) dat.push(0); blocos.push(dat.concat(ec)); }
    const cw = []; for (let i = 0; i < blocos[0].length; i++) for (let j = 0; j < nb; j++) if (i !== lCurto - el || j >= nCurto) cw.push(blocos[j][i]);
    // matriz
    const N = v * 4 + 17, M = [], F = [];
    for (let y = 0; y < N; y++) { M.push(new Array(N).fill(false)); F.push(new Array(N).fill(false)); }
    const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
    for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [N - 4, 3], [3, N - 4]].forEach(([x, y]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const dd = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < N && yy >= 0 && yy < N) set(xx, yy, dd !== 2 && dd !== 4); } });
    if (v > 1) { const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, pos = [6]; for (let p = N - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      pos.forEach((a, i) => pos.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
    const formato = mask => { const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i)); set(8, N - 8, true); };
    formato(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) === 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit); set(c, a, bit); } }
    let i = 0; for (let dir = N - 1; dir >= 1; dir -= 2) { if (dir === 6) dir = 5; for (let vt = 0; vt < N; vt++) for (let j = 0; j < 2; j++) { const x = dir - j, up = ((dir + 1) & 2) === 0, y = up ? N - 1 - vt : vt;
      if (!F[y][x] && i < cw.length * 8) { M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
    const cond = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const aplica = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && cond[m](x, y)) M[y][x] = !M[y][x]; };
    const nota = () => { let p = 0, esc = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (M[y][x]) esc++;
        if (x < N - 1 && y < N - 1 && M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3; }
      for (let a = 0; a < N; a++) for (const lin of [true, false]) { let run = 1; for (let b = 1; b < N; b++) { const c0 = lin ? M[a][b] : M[b][a], c1 = lin ? M[a][b - 1] : M[b - 1][a]; if (c0 === c1) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      return p + Math.floor(Math.abs(esc * 20 - N * N * 10) / (N * N)) * 10; };
    let melhor = 0, menor = Infinity; for (let m = 0; m < 8; m++) { aplica(m); formato(m); const n = nota(); if (n < menor) { menor = n; melhor = m; } aplica(m); }
    aplica(melhor); formato(melhor);
    return M;
  }
  function canvas(txt, px = 4) { const M = gerar(txt), N = M.length, q = 4, cv = document.createElement('canvas'); cv.width = cv.height = (N + q * 2) * px; const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#000'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (M[y][x]) c.fillRect((x + q) * px, (y + q) * px, px, px); return cv; }
  return { gerar, canvas };
})();
