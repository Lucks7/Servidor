'use strict';
/* =====================================================================
   MULTIPLAYER (cliente)
   - Canais no servidor do jogo; todos no mesmo canal e mapa jogam no mesmo mundo.
   - O "anfitrião" do mapa (primeiro jogador a entrar) simula os monstros e envia
     o estado para os outros ~8x por segundo. Os outros enviam seus golpes ao anfitrião.
   - Recompensas: quem causou dano no monstro, ou é do grupo e está perto, recebe XP e loot.
   ===================================================================== */
window.MP = {
  ativo: false, ws: null, id: null, canal: null, host: false, zona: null,
  jogadores: new Map(), proxies: new Map(), lista: [], grupo: null, membros: [], chefeT: {},
  chat: [], tEnvio: 0, tMobs: 0, tVis: 0, ultVis: '', pLocal: null, reconectar: true, conviteAberto: null,

  /* ---------- conexão ---------- */
  conectar(canal) {
    if (G.offline || !G.token || typeof WebSocket === 'undefined') return;
    this.desconectar(true); this.reconectar = true; this.canal = canal;
    const ws = new WebSocket(SERVIDOR ? SERVIDOR.replace(/^http/, 'ws') + '/ws' : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    this.ws = ws;
    ws.onopen = () => { const d = G.p && G.p.d; ws.send(JSON.stringify({ t: 'entrar', token: G.token, canal, nome: d ? d.nome : G.conta, nivel: d ? d.nivel : 1, classe: d ? d.classe : '' })); };
    ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } try { this.receber(m); } catch (e) { console.error('[mp]', e); } };
    ws.onclose = () => {
      const estava = this.ativo; this.sairModo();
      if (estava) notificar('Desconectado do servidor', 'Você continua jogando sozinho(a). Tentando reconectar…', 'aviso');
      if (this.reconectar && G.estado === 'jogo') setTimeout(() => { if (!this.ativo && this.reconectar && G.estado === 'jogo') this.conectar(this.canal); }, 6000);
    };
  },
  desconectar(silencioso) { this.reconectar = !silencioso ? false : this.reconectar; if (this.ws) { try { this.ws.onclose = null; this.ws.close(); } catch (e) { } } this.ws = null; this.sairModo(); },
  sairModo() {
    const eraNaoHost = this.ativo && !this.host;
    this.ativo = false; this.host = false; this.jogadores.clear(); this.grupo = null; this.membros = [];
    if (eraNaoHost && G.zona) { for (const e of G.inimigos) { e.remoto = false; if (e.acao && !e.acao.tipo) e.acao = null; } } // os monstros continuam vivos localmente
    this.proxies.clear(); this.atualizarPainelGrupo(); const c = $('chat'); if (c) c.classList.add('oculto');
  },
  aoVisibilidade() {
    if (!this.ativo) return;
    this.enviar({ t: 'visivel', v: !document.hidden });
    if (document.hidden && this.host) this.enviar({ t: 'largarHost' });
  },
  enviar(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); },

  /* ---------- mapa e anfitrião ---------- */
  semente(zona) { let h = 2166136261; for (const ch of this.canal + '|' + zona) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 1000000000; },
  entrarZona(zona) {
    this.zona = zona; this.zonaPronta = false; this.host = false; this.jogadores.clear(); this.proxies.clear();
    G.inimigos = G.inimigos.filter(e => e.def.ai === 'dummy');
    this.enviar({ t: 'zona', zona }); this.ultVis = '';
  },
  virarHost(novo) {
    const tinha = G.inimigos.some(e => e.def.ai !== 'dummy');
    this.host = true;
    for (const e of G.inimigos) { e.remoto = false; if (e.acao && !e.acao.tipo) e.acao = null; e.aggro = e.aggro || e.chefe; }
    if (novo || !tinha) povoarZona(G.zona);
    this.proxies.clear();
  },

  /* ---------- mensagens ---------- */
  receber(m) {
    switch (m.t) {
      case 'ola':
        this.ativo = true; this.id = m.id; this.canal = m.canal; this.chefeT = m.chefeT || {}; setTimeout(enviarPerfil, 800);
        notificar(`Conectado: ${m.canal}`, 'Aperte Enter para conversar e G para ver os jogadores e o grupo.', 'missao');
        $('chat').classList.remove('oculto'); this.addChat({ sistema: true, txt: `Você entrou em ${m.canal}.` });
        this.enviar({ t: 'visivel', v: !document.hidden });
        if (G.zona.def.segura) this.entrarZona(G.zona.def.id); else viajar(G.zona.def.id, true); // refaz o mapa com a semente do canal
        break;
      case 'erro': notificar('Servidor', m.msg, 'aviso'); this.reconectar = false; break;
      case 'host':
        if (m.zona !== this.zona) return;
        this.zonaPronta = true; // o servidor já respondeu quem cuida dos monstros deste mapa
        if (m.host === this.id) { if (!this.host) this.virarHost(m.novo); }
        else if (this.host) { // deixei de ser anfitrião: meus monstros viram cópias do novo anfitrião
          this.host = false;
          for (const e of G.inimigos) if (e.def.ai !== 'dummy' && !e.morto) { e.remoto = true; e.tx = e.x; e.ty = e.y; e.vistoT = G.tempo; this.proxies.set(e.id, e); }
        }
        break;
      case 'lista': this.lista = m.jogadores || []; if (G.janela === 'jogadores') redesenharJanela(); break;
      case 'entrou': this.ultVis = ''; if (!this.jogadores.has(m.id)) this.addChat({ sistema: true, txt: `${m.nome} chegou neste mapa.` }); break;
      case 'saiu': this.jogadores.delete(m.id); break;
      case 'pos': {
        let r = this.jogadores.get(m.de);
        if (!r) { r = { id: m.de, remoto: true, raio: 14, buffs: {}, x: m.x, y: m.y, vis: null, nome: '' }; this.jogadores.set(m.de, r); this.ultVis = ''; }
        Object.assign(r, { tx: m.x, ty: m.y, ang: m.a, passo: m.ps, movendo: !!m.m, atk: m.at || 0, combo: m.cb || 0, hp: m.hp, nivel: m.n, morto: !!m.mo, mt: m.mt || 0, vistoT: G.tempo });
        break;
      }
      case 'vis': { let r = this.jogadores.get(m.de); if (!r) { r = { id: m.de, remoto: true, raio: 14, buffs: {}, x: 0, y: 0 }; this.jogadores.set(m.de, r); } r.vis = m.o; r.nome = m.nome; r.adm = !!m.adm; r.traje = m.o && m.o.trajeId; break; }
      case 'mobs': this.ultSnap = m; if (!this.host) this.aplicarSnapshot(m); break;
      case 'fx': if (!this.host && m.o) criarEfeito(Object.assign(m.o, { t: 0, rede: true })); break;
      case 'pj': if (!this.host && m.o) criarProj(Object.assign(m.o, { rede: true, ating: new Set() })); break;
      case 'pjv': if (m.o) criarProj(Object.assign(m.o, { dono: 'v', rede: true, mult: 0, ating: new Set() })); break;
      case 'eclipse': if (!this.host && m.et) { G.eclipseTotal = Object.assign(m.et, { remoto: true }); notificar('ECLIPSE TOTAL!', 'Corra para um círculo de luz antes que a escuridão caia!', 'nivel'); SFX.tocar('chefe'); } break;
      case 'morte': {
        if (this.host) return;
        const e = this.proxies.get(m.id); if (!e || e.morto) return;
        e.x = m.x; e.y = m.y; e.contrib = new Set(m.c || []); matarInimigo(e, true); this.proxies.delete(m.id); break;
      }
      case 'hit': { if (!this.host) return; const e = G.inimigos.find(o => o.id === m.id); if (e && !e.morto) danificarInimigo(e, m.d, { crit: m.crit, dot: m.dot, postura: m.po, remotoDe: m.de }); break; }
      case 'dot': { if (!this.host) return; const e = G.inimigos.find(o => o.id === m.id); if (e && !e.morto) { aplicarDot(e, m.k, m.dps, m.dur, m.ac); (e.contrib = e.contrib || new Set()).add(m.de); } break; }
      case 'cc': { if (!this.host) return; const e = G.inimigos.find(o => o.id === m.id); if (e && !e.morto) aplicarCC(e, m.k, m.dur); break; }
      case 'dano': if (G.p && !G.p.morto) ferirJogador(m.d, { efeito: m.ef, melee: !!m.me }); break;
      case 'chefeT': this.chefeT = m.chefeT || {}; break;
      case 'chat': this.addChat(m); break;
      case 'crawPago': buscarEntregasCraw(); break;
      case 'presente': buscarPresentes(); break;
      case 'evento': receberEvento(m.evento); break;
      case 'mundial': receberMundial(m.mundial); break;
      case 'mundialPremio': if (G.p) { if (m.pos === 1) est(G.p.d).mundialTop1 = 1; banner(`🌍 ${m.pos}º LUGAR EM DANO!`, `Entre ${m.total} heróis. Seus prêmios estão chegando.`, 'zona'); checarConquistas(); } break;
      case 'perfilDe': mostrarPerfilDe(m.perfil); break;
      case 'anuncio': this.addChat({ sistema: true, adm: true, txt: m.txt }); banner('👑 ADMINISTRADOR ONLINE', m.txt.replace(/^👑 /, ''), 'zona'); SFX.tocar('lendario'); break;
      case 'sistema': this.addChat({ sistema: true, txt: m.txt }); break;
      case 'convite': this.mostrarConvite(m); break;
      case 'torreConvite': this.mostrarConviteTorre(m); break;
      case 'grupo': this.grupo = m.id; this.membros = m.membros || []; if (G.p && this.membros.length > 1) est(G.p.d).grupo = 1; this.atualizarPainelGrupo(); if (G.janela === 'jogadores') redesenharJanela(); break;
    }
  },

  /* ---------- monstros compartilhados ---------- */
  snapshot() {
    const pts = [G.p].concat([...this.jogadores.values()]), l = [];
    for (const e of G.inimigos) {
      if (e.morto || e.def.ai === 'dummy') continue;
      if (!pts.some(q => Math.abs(q.x - e.x) < 1700 && Math.abs(q.y - e.y) < 1300)) continue;
      const s = { i: e.id, k: e.chefe ? e.chefeId || e.tipo : e.tipo, x: Math.round(e.x), y: Math.round(e.y), h: Math.round(e.hp), H: Math.round(e.hpMax), a: +e.ang.toFixed(2), n: e.nivel };
      if (e.movendo) s.m = 1; if (e.passo) s.ps = +e.passo.toFixed(1); if (e.atkAnim > 0) s.at = +e.atkAnim.toFixed(2);
      if (e.acao && e.acao.aviso) s.av = 1; if (e.elite) { s.el = e.mod; s.nm = e.nome; } if (e.chefe) { s.ch = 1; s.vr = e.vidasRest; s.vm = e.vidasMax; s.mc = e.mecanica; }
      if (e.escudo) s.es = 1; if (e.transicao > 0) s.tr = 1; if (e.furiaDupla) s.fd = 1; if (e.quebrado > 0) s.q = 1; if (e.cong > 0) s.cg = 1;
      if (e.alpha != null && e.alpha < 1) s.al = +e.alpha.toFixed(2); if (e.selo) { s.sl = 1; if (e.dono) s.dn = e.dono.id; }
      if (e === G.chefe) s.cb = 1; else if (e === G.chefe2) s.cb = 2;
      l.push(s);
    }
    return l;
  },
  aplicarSnapshot(m) {
    const vistos = new Set();
    for (const s of m.l || []) {
      let e = this.proxies.get(s.i);
      if (!e) {
        try { e = criarInimigo(s.k, s.x, s.y, s.n, { chefe: !!s.ch, elite: !!s.el }); } catch (er) { continue; }
        e.id = s.i; e.remoto = true; e.aggro = true; e.tx = s.x; e.ty = s.y;
        if (s.el) { e.mod = s.el; e.nome = s.nm; }
        if (s.sl) e.selo = true;
        if (s.ch && mundialAtivoAqui() && s.k === G.mundial.chefe) { e.mundial = G.mundial.id; e.escalaExtra = 1.35; e.nome = `${e.def.nome.split(',')[0]} · Chefe Mundial`; G.mundialVivo = true; mostrarBannerChefe(Object.assign({}, e.def, { nome: '🌍 ' + e.nome, titulo: 'Todos os jogadores do mapa contra ele!' })); }
        this.proxies.set(s.i, e); G.inimigos.push(e);
      }
      vistos.add(s.i);
      const vrAntes = e.vidasRest;
      Object.assign(e, { tx: s.x, ty: s.y, hp: e.hpPrevisto > G.tempo ? Math.min(e.hp, s.h) : s.h, hpMax: s.H, ang: s.a, movendo: !!s.m, passo: s.ps || 0,
        atkAnim: s.at || 0, escudo: !!s.es, transicao: s.tr ? 1 : 0, furiaDupla: !!s.fd, quebrado: s.q ? 1 : 0, cong: s.cg ? 1 : 0, alpha: s.al != null ? s.al : null, vistoT: G.tempo });
      e.acao = s.av ? { aviso: true } : null;
      if (s.ch) {
        e.vidasRest = s.vr; e.vidasMax = s.vm; e.mecanica = s.mc;
        if (vrAntes && s.vr < vrAntes) banner(`${s.vr} ${s.vr === 1 ? 'VIDA RESTANTE' : 'VIDAS RESTANTES'}`, DICAS_MECANICA[s.mc] || e.def.nome, 'zona');
      }
      if (s.cb === 1 && G.chefe !== e) { G.chefe = e; G.chefeInvocado = true; if (!e.mundial) mostrarBannerChefe(e.def); }
      if (s.cb === 2) G.chefe2 = e;
      if (s.dn) e.donoId = s.dn;
    }
    for (const [id, e] of this.proxies) {
      if (!vistos.has(id) && G.tempo - (e.vistoT || 0) > 1.5) { e.morto = true; this.proxies.delete(id); }
      else if (e.donoId) e.dono = this.proxies.get(e.donoId) || null;
    }
    if (G.chefe && G.chefe.remoto && G.chefe.morto && !G.chefeMorto) { G.chefe = null; esconderBarraChefe(); }
  },
  interpolar(dt) {
    const k = Math.min(1, dt * 10);
    for (const e of this.proxies.values()) {
      if (e.morto) continue;
      e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.flash -= dt;
    }
  },
  /* alvo dos monstros: o jogador mais próximo (local ou de outro computador) */
  alvoPara(e, pl) {
    let melhor = pl, md = pl.morto ? 1e9 : U.dist(e.x, e.y, pl.x, pl.y);
    for (const r of this.jogadores.values()) { if (r.morto || r.x == null) continue; const d = U.dist(e.x, e.y, r.x, r.y); if (d < md - 30) { md = d; melhor = r; } }
    if (melhor !== pl && e.alvoId !== melhor.id) e.alvoId = melhor.id; else if (melhor === pl) e.alvoId = null;
    return melhor;
  },
  danoRemoto(r, dano, o) { r.flash = 0.1; this.enviar({ t: 'dano', para: r.id, d: Math.round(dano), ef: o && o.efeito, me: o && o.melee ? 1 : 0 }); return true; },
  golpe(e, d, o) { e.hpPrevisto = G.tempo + 0.6; this.enviar({ t: 'hit', id: e.id, d: Math.round(d), crit: o.crit ? 1 : 0, dot: o.dot ? 1 : 0, po: o.postura }); },
  elegivel(e) {
    const c = e.contrib; if (!c) return false;
    if (c.has(this.id)) return true;
    if (this.grupo && this.membros.some(mb => c.has(mb.id))) return U.dist(G.p.x, G.p.y, e.x, e.y) < 1300;
    return false;
  },
  anunciarMorte(e) { this.enviar({ t: 'morte', id: e.id, x: Math.round(e.x), y: Math.round(e.y), c: [...(e.contrib || [])] }); },
  serial(o) { return JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'function' || v instanceof Set || k === 'fonte' || k === 'alvo' || k === 'dono2') ? undefined : v)); },
  aoCriarEfeito(o) { if (this.ativo && this.host && o.dono === 'i' && !o.rede) this.enviar({ t: 'fx', o: this.serial(o) }); },
  aoCriarProj(o) {
    if (!this.ativo || o.rede) return;
    if (o.dono === 'i' && this.host) this.enviar({ t: 'pj', o: this.serial(o) });
    else if (o.dono === 'p') this.enviar({ t: 'pjv', o: { x: Math.round(o.x), y: Math.round(o.y), vx: Math.round(o.vx), vy: Math.round(o.vy), raio: o.raio, tipo: o.tipo, cor: o.cor, vida: o.vida, luz: o.luz } });
  },
  aoEclipse(et) { if (this.ativo && this.host) this.enviar({ t: 'eclipse', et }); },

  /* ---------- ciclo ---------- */
  tick(dt) {
    if (!this.ativo || !G.p) return;
    const p = G.p, d = p.d;
    for (const r of this.jogadores.values()) { if (r.tx == null) continue; const k = Math.min(1, dt * 12); r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; r.flash = (r.flash || 0) - dt; if (r.atk > 0) r.atk = Math.max(0, r.atk - dt * 4); }
    if (!this.host) this.interpolar(dt);
    this.tEnvio -= dt;
    if (this.tEnvio <= 0) {
      this.tEnvio = 0.1;
      this.enviar({ t: 'pos', x: Math.round(p.x), y: Math.round(p.y), a: +((p.angVis != null ? p.angVis : p.ang) || 0).toFixed(2), ps: +(p.passo || 0).toFixed(1), m: p.movendo ? 1 : 0, at: p.atkAnim > 0 ? +p.atkAnim.toFixed(2) : 0, cb: p.comboVis || 0, hp: Math.round(p.hp / p.s.vidaMax * 100), n: d.nivel, mo: p.morto ? 1 : 0, mt: p.montado || 0 });
    }
    this.tVis -= dt;
    if (this.tVis <= 0) {
      this.tVis = 1;
      const o = opcoesPersonagem(d, {}); for (const k of ['ang', 'passo', 'movendo', 't', 'atk', 'combo', 'brilho', 'velCapa']) delete o[k];
      o.nivelJ = d.nivel; const js = JSON.stringify(o);
      this.tVisForca = (this.tVisForca || 0) + 1;
      if (js !== this.ultVis || this.tVisForca >= 6) { this.ultVis = js; this.tVisForca = 0; this.enviar({ t: 'vis', o }); }
    }
    if (this.host) { this.tMobs -= dt; if (this.tMobs <= 0) { this.tMobs = 0.125; if (this.jogadores.size) this.enviar({ t: 'mobs', l: this.snapshot() }); } }
    if (G.eclipseTotal && G.eclipseTotal.remoto && G.eclipseTotal.t <= 0) resolverEclipseTotal(null);
  },
  jogadoresNaZona() { return [...this.jogadores.values()].filter(r => r.tx != null && G.tempo - (r.vistoT || 0) < 4); },

  /* ---------- desenho dos outros jogadores ---------- */
  desenharRemoto(c, r) {
    if (!r.vis) return;
    const o = Object.assign({}, r.vis, { ang: r.ang || 0, passo: r.passo || 0, movendo: r.movendo, t: G.tempo, atk: r.atk, combo: r.combo, brilho: r.atk, velCapa: 0 });
    sombraChao(c, r.x, r.y, 16, 6);
    const T = r.vis.trajeId && TRAJE(r.vis.trajeId);
    if (T && G.qual > 0) desenharAuraTraje(c, r.x, r.y, T.aura, G.tempo);
    c.save(); if (r.morto) c.globalAlpha = 0.35;
    if (r.mt && MONTARIAS[r.mt]) desenharMontado(c, r.x, r.y, o, { ang: r.ang || 0, movendo: r.movendo, passo: r.passo || 0 }, { flash: r.flash, corContorno: T ? T.contorno : '#0a0710', brilhoContorno: !!(T && T.brilho) }, r.mt);
    else desenharContornado(c, r.x, r.y, 170, a => desenharRig(a, o), { flash: r.flash, corContorno: T ? T.contorno : '#0a0710', brilhoContorno: !!(T && T.brilho) });
    c.restore();
    const doGrupo = this.membros.some(mb => mb.id === r.id);
    c.font = 'bold 12px Marcellus, Cinzel, Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#000';
    const txt = `${r.adm ? '👑 [ADM] ' : ''}${r.nome || '...'} · Nv ${r.vis.nivelJ || r.nivel || ''}`;
    c.strokeText(txt, r.x, r.y - 70); c.fillStyle = r.adm ? '#ffd34a' : doGrupo ? '#8ff0a0' : '#bfe0ff'; c.fillText(txt, r.x, r.y - 70);
    const w = 40; c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(r.x - w / 2 - 1, r.y - 65, w + 2, 5); c.fillStyle = doGrupo ? '#4fd060' : '#d04050'; c.fillRect(r.x - w / 2, r.y - 64, w * Math.max(0, (r.hp || 0) / 100), 3);
  },

  /* ---------- chat ---------- */
  addChat(m) {
    this.chat.push(Object.assign({ hora: Date.now() }, m)); if (this.chat.length > 60) this.chat.shift();
    const log = $('chat-log'); if (!log) return;
    log.innerHTML = this.chat.slice(-8).map(x => x.sistema ? `<div class="ch-sis ${x.adm ? 'ch-adm' : ''}">• ${U.esc(x.txt)}</div>` : `<div class="${x.grupo ? 'ch-grupo' : ''} ${x.adm ? 'ch-adm' : ''}"><b>${x.adm ? '👑 [ADM] ' : ''}${U.esc(x.nome)}${x.grupo ? ' (grupo)' : ''}:</b> ${U.esc(x.txt)}</div>`).join('');
    log.scrollTop = log.scrollHeight; $('chat').classList.add('recente'); clearTimeout(this.chatT); this.chatT = setTimeout(() => $('chat').classList.remove('recente'), 8000);
  },
  abrirChat() { if (!this.ativo) return false; const i = $('chat-input'); $('chat').classList.add('digitando'); i.focus(); return true; },
  enviarChat(txt) {
    txt = txt.trim(); if (!txt) return;
    if (txt.startsWith(';')) { if (G.admin) executarComando(txt); else this.addChat({ sistema: true, txt: 'Comandos só para administradores.' }); return; }
    if (txt.startsWith('/g ')) this.enviar({ t: 'chat', txt: txt.slice(3), grupo: true }); else this.enviar({ t: 'chat', txt });
    if (G.p) { est(G.p.d).chat = (est(G.p.d).chat || 0) + 1; }
  },

  /* ---------- grupo ---------- */
  convidar(id) { this.enviar({ t: 'convite', para: id }); SFX.tocar('clique'); },
  mostrarConvite(m) {
    const box = $('convite'); this.conviteAberto = m;
    box.innerHTML = `<div class="cv-t">👥 Convite para grupo</div><div><b>${U.esc(m.nome)}</b> (nível ${m.nivel}) chamou você para o grupo.</div><div class="linha-botoes"><button class="btn btn-ouro" id="cv-sim">Aceitar</button><button class="btn btn-p" id="cv-nao">Recusar</button></div>`;
    box.classList.remove('oculto'); SFX.tocar('missao');
    $('cv-sim').onclick = () => { this.enviar({ t: 'aceitar', de: m.de }); box.classList.add('oculto'); };
    $('cv-nao').onclick = () => { this.enviar({ t: 'recusar', de: m.de }); box.classList.add('oculto'); };
    clearTimeout(this.cvT); this.cvT = setTimeout(() => box.classList.add('oculto'), 30000);
  },
  mostrarConviteTorre(m) {
    const box = $('convite'), d = G.p.d, baixo = d.nivel < TORRE_NIVEL_MIN;
    box.innerHTML = `<div class="cv-t">🗼 Torre dos Desafios</div><div><b>${U.esc(m.nome)}</b> chamou a equipe para o <b>Andar ${m.andar}</b>.</div>${baixo ? `<div class="menos">Você precisa ser nível ${TORRE_NIVEL_MIN}+.</div>` : ''}<div class="linha-botoes"><button class="btn btn-ouro" id="cv-sim" ${baixo ? 'disabled' : ''}>Entrar</button><button class="btn btn-p" id="cv-nao">Agora não</button></div>`;
    box.classList.remove('oculto'); SFX.tocar('missao');
    $('cv-sim').onclick = () => { box.classList.add('oculto'); G.torreModo = 'equipe'; entrarTorre(m.andar, true); };
    $('cv-nao').onclick = () => box.classList.add('oculto');
    clearTimeout(this.cvT); this.cvT = setTimeout(() => box.classList.add('oculto'), 45000);
  },
  atualizarPainelGrupo() {
    const el = $('painel-grupo'); if (!el) return;
    const outros = this.membros.filter(mb => mb.id !== this.id);
    if (!this.grupo || !outros.length) { el.innerHTML = ''; el.classList.add('oculto'); return; }
    el.classList.remove('oculto');
    el.innerHTML = `<div class="pg-t">👥 Grupo</div>` + outros.map(mb => `<div class="pg-m"><div class="pg-n">${mb.lider ? '👑 ' : ''}${U.esc(mb.nome)} <small>Nv ${mb.nivel}</small></div><div class="pg-b"><i style="width:${Math.max(0, mb.hp || 0)}%"></i></div><small class="pg-z">${ZONA(mb.zona) ? ZONA(mb.zona).nome : '—'}</small></div>`).join('');
  },
};

/* ---------- Janela: jogadores online e grupo (tecla G) ---------- */
JANELAS.jogadores = () => {
  if (!MP.ativo) { janela('Jogadores', `<div class="dialogo">Você está jogando sozinho(a) (modo offline ou sem conexão com o servidor).</div><p class="txt2">Para jogar junto, entre com uma conta e escolha um canal na tela inicial.</p>`, 560); return; }
  if (!MP.listaT || Date.now() - MP.listaT > 3000) { MP.listaT = Date.now(); MP.enviar({ t: 'lista' }); } // evita pedir a lista em loop
  const d = G.p.d, noGrupo = id => MP.membros.some(mb => mb.id === id);
  let h = `<div class="dialogo">Canal <b>${U.esc(MP.canal)}</b> · ${MP.lista.length} jogador(es) online. Jogadores no mesmo mapa enfrentam os mesmos monstros e chefes. No grupo, quem está perto ganha XP e loot juntos.</div>`;
  if (MP.grupo) h += `<div class="secao">Seu grupo</div>` + MP.membros.map(mb => `<div class="linha-loja"><span class="ll-i">${mb.lider ? '👑' : '🛡️'}</span><span class="ll-n">${U.esc(mb.nome)}${mb.id === MP.id ? ' (você)' : ''}<small>Nível ${mb.nivel} · ${ZONA(mb.zona) ? ZONA(mb.zona).nome : '—'}</small></span>${mb.id !== MP.id && mb.zona && !String(mb.zona).startsWith('torre') && mb.zona !== G.zona.def.id ? `<button class="btn btn-p" data-irate="${mb.zona}">Ir até</button>` : ''}</div>`).join('') + `<div class="linha-botoes" style="justify-content:flex-start"><button class="btn btn-p" id="g-sair">Sair do grupo</button></div>`;
  h += `<div class="secao">Jogadores no canal</div>`;
  const outros = MP.lista.filter(j => j.id !== MP.id);
  h += outros.length ? outros.map(j => `<div class="linha-loja"><span class="ll-i">${CLASSES[j.classe] ? CLASSES[j.classe].icone : '❔'}</span><span class="ll-n"${j.adm ? ' style="color:#ffd34a"' : ''}>${j.adm ? '👑 [ADM] ' : ''}${U.esc(j.nome)}<small>Nível ${j.nivel} · ${ZONA(j.zona) ? ZONA(j.zona).nome : '—'}${j.grupo && j.grupo === MP.grupo ? ' · no seu grupo' : ''}</small></span><button class="btn btn-p" data-verperfil="${j.id}">🪪 Perfil</button>${noGrupo(j.id) ? '<button class="btn btn-p" disabled>No grupo</button>' : `<button class="btn btn-ouro" data-convidar="${j.id}">👥 Convidar</button>`}</div>`).join('')
    : '<p class="txt2">Ninguém mais neste canal agora. Mande o link do jogo para seus amigos e escolham o mesmo canal!</p>';
  h += `<p class="txt2">💬 Enter abre o chat · <b>/g mensagem</b> fala só com o grupo.</p>`;
  janela('👥 Jogadores e Grupo', h, 620);
  document.querySelectorAll('[data-verperfil]').forEach(b => b.onclick = () => MP.enviar({ t: 'verPerfil', id: b.dataset.verperfil }));
  document.querySelectorAll('[data-convidar]').forEach(b => b.onclick = () => { MP.convidar(b.dataset.convidar); b.disabled = true; b.textContent = 'Convite enviado'; });
  document.querySelectorAll('[data-irate]').forEach(b => b.onclick = () => { const z = b.dataset.irate; if (!d.zonas[z] && z !== 'vila') return notificarCurto('Você ainda não liberou essa região', '#ff8080'); fecharJanela(); viajar(z); });
  if ($('g-sair')) $('g-sair').onclick = () => { MP.enviar({ t: 'sairGrupo' }); };
};

document.addEventListener('visibilitychange', () => MP.aoVisibilidade());
