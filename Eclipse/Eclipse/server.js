/* =====================================================================
   ECLIPSE: PORTADORES DA AURORA — Servidor do jogo (Node.js, sem dependências)
   - Serve os arquivos da pasta /public
   - Contas com senha (hash scrypt), saves por conta (3 espaços), ranking
   Uso:  node server.js          (porta padrão 8080)
         PORTA=3000 node server.js
   ===================================================================== */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const PORTA = parseInt(process.env.PORTA || process.env.PORT || '8080', 10);
const RAIZ = __dirname;
const PUBLICO = path.join(RAIZ, 'public');
const DADOS = path.join(RAIZ, 'dados');
const SAVES = path.join(DADOS, 'saves');
const ARQ_CONTAS = path.join(DADOS, 'contas.json');
const ARQ_SESSOES = path.join(DADOS, 'sessoes.json');
const ARQ_ADMINS = path.join(DADOS, 'admins.json');
const LIMITE_CORPO = 2 * 1024 * 1024; // 2 MB por save
const SESSAO_DIAS = 30;

fs.mkdirSync(SAVES, { recursive: true });

/* ---------- Persistência simples em JSON ---------- */
function lerJSON(arq, padrao) { try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { return padrao; } }
function gravarJSON(arq, obj) { const tmp = arq + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(obj, null, 1)); fs.renameSync(tmp, arq); }
const contas = lerJSON(ARQ_CONTAS, {});
const sessoes = lerJSON(ARQ_SESSOES, {});
// (dados/admins.json não é mais usado: o único administrador é a conta Thelucks7)
const ADMINS_FIXOS = ['thelucks7']; // administradores permanentes (além de dados/admins.json)
const ehAdmin = c => ADMINS_FIXOS.includes(String(c || '').toLowerCase()); // só a conta Thelucks7 é administradora
const online = new Map(); // conta -> timestamp

function hashSenha(senha, sal) { return crypto.scryptSync(senha, sal, 64).toString('hex'); }
function novoToken() { return crypto.randomBytes(32).toString('hex'); }
function contaDoToken(req) {
  const h = req.headers.authorization || ''; const tk = h.startsWith('Bearer ') ? h.slice(7) : '';
  const s = tk && sessoes[tk]; if (!s) return null;
  if (s.exp < Date.now()) { delete sessoes[tk]; return null; }
  return s.conta;
}
function limparSessoes() { const agora = Date.now(); for (const k in sessoes) if (sessoes[k].exp < agora) delete sessoes[k]; }

/* ---------- Limite de tentativas de login ---------- */
const tentativas = new Map();
function podeTentar(ip) {
  const agora = Date.now(), t = (tentativas.get(ip) || []).filter(x => agora - x < 60000);
  t.push(agora); tentativas.set(ip, t); return t.length <= 10;
}

/* ---------- Utilidades HTTP ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
function responder(res, cod, obj) { const b = JSON.stringify(obj); res.writeHead(cod, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(b); }
function lerCorpo(req, limite) {
  return new Promise((ok, falha) => {
    let tam = 0; const partes = [];
    req.on('data', c => { tam += c.length; if (tam > (limite || LIMITE_CORPO)) { falha(new Error('Corpo grande demais')); req.destroy(); } else partes.push(c); });
    req.on('end', () => { try { ok(partes.length ? JSON.parse(Buffer.concat(partes).toString('utf8')) : {}); } catch (e) { falha(new Error('JSON inválido')); } });
    req.on('error', falha);
  });
}
function arqSave(conta, slot) { return path.join(SAVES, conta, `slot${slot}.json`); }
function slotValido(s) { const n = parseInt(s, 10); return n >= 1 && n <= 3 ? n : 0; }
function resumo(d) { return { nome: String(d.nome || '?').slice(0, 16), classe: d.classe, gen: d.gen, nivel: d.nivel | 0, zona: d.zonaAtual, tempo: d.tempoJogo || 0, salvoEm: d.salvoEm || 0, chefes: Object.keys(d.chefes || {}).length, pontos: d.conqPts | 0, torre: (d.torre && d.torre.max) | 0 }; }

/* ---------- API ---------- */
async function api(req, res, rota) {
  const ip = req.socket.remoteAddress;
  // imagens de peças trocadas no Editor de Montagem (ficam em dados/boneco_img, não são apagadas pelas atualizações)
  if (rota === '/boneco-imagens' && req.method === 'GET') {
    const raiz = path.join(DADOS, 'boneco_img'), out = {};
    try { for (const d of fs.readdirSync(raiz)) for (const f of fs.readdirSync(path.join(raiz, d))) if (f.endsWith('.png')) { const st = fs.statSync(path.join(raiz, d, f)); out[`img/boneco/${d}/${f}`] = `/boneco-img/${d}/${f}?v=${Math.round(st.mtimeMs)}`; } } catch (e) { }
    return responder(res, 200, out);
  }
  if (rota === '/boneco-imagem' && req.method === 'POST') {
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip)) return responder(res, 403, { erro: 'Só dá para trocar imagens no computador do servidor.' });
    const d = await lerCorpo(req, 25 * 1024 * 1024), def = String(d.def || ''), nome = String(d.nome || '');
    if (!/^[a-z]_[a-z]{3}[mf]$/.test(def) || !/^[A-Za-z0-9_]{1,40}$/.test(nome)) return responder(res, 400, { erro: 'Peça inválida' });
    const pasta = path.join(DADOS, 'boneco_img', def), arq = path.join(pasta, nome + '.png');
    try {
      fs.mkdirSync(pasta, { recursive: true });
      if (d.voltar) { if (fs.existsSync(arq)) fs.renameSync(arq, arq + '.removida-' + Date.now()); return responder(res, 200, { ok: true }); }
      const b64 = String(d.png || '').replace(/^data:image\/png;base64,/, ''); if (!b64) return responder(res, 400, { erro: 'Imagem vazia' });
      if (fs.existsSync(arq)) fs.copyFileSync(arq, arq + '.anterior');
      fs.writeFileSync(arq, Buffer.from(b64, 'base64'));
    } catch (e) { return responder(res, 500, { erro: 'Falha ao gravar a imagem' }); }
    return responder(res, 200, { ok: true, url: `/boneco-img/${def}/${nome}.png?v=${Date.now()}` });
  }
  // ajustes de montagem dos bonecos (Editor de Montagem). Só o próprio computador pode salvar.
  if (rota === '/boneco-ajustes') {
    const arq = path.join(DADOS, 'boneco_ajustes.json');
    if (req.method === 'GET') return responder(res, 200, lerJSON(arq, {}));
    if (req.method === 'POST') {
      const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip);
      if (!local) return responder(res, 403, { erro: 'Só dá para salvar a montagem no computador do servidor.' });
      const d = await lerCorpo(req);
      try { if (fs.existsSync(arq)) fs.copyFileSync(arq, arq + '.anterior'); fs.writeFileSync(arq, JSON.stringify(d, null, 1)); } catch (e) { return responder(res, 500, { erro: 'Falha ao gravar' }); }
      return responder(res, 200, { ok: true });
    }
  }
  if (rota === '/status' && req.method === 'GET') {
    const agora = Date.now(); for (const [c, t] of online) if (agora - t > 150000) online.delete(c);
    return responder(res, 200, { ok: true, jogo: 'Eclipse', contas: Object.keys(contas).length, online: online.size });
  }
  if (rota === '/login' && req.method === 'POST') {
    if (!podeTentar(ip)) return responder(res, 429, { erro: 'Muitas tentativas. Aguarde 1 minuto.' });
    const { conta, senha } = await lerCorpo(req);
    const c = String(conta || '').toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(c)) return responder(res, 400, { erro: 'Nome de conta inválido (3-20 letras, números ou _).' });
    if (typeof senha !== 'string' || senha.length < 4 || senha.length > 64) return responder(res, 400, { erro: 'Senha deve ter de 4 a 64 caracteres.' });
    let criada = false;
    if (!contas[c]) {
      const sal = crypto.randomBytes(16).toString('hex');
      contas[c] = { sal, hash: hashSenha(senha, sal), criadaEm: Date.now() };
      gravarJSON(ARQ_CONTAS, contas); fs.mkdirSync(path.join(SAVES, c), { recursive: true }); criada = true;
      console.log(`[conta] nova conta: ${c} (${ip})`);
    } else {
      const ok = crypto.timingSafeEqual(Buffer.from(hashSenha(senha, contas[c].sal), 'hex'), Buffer.from(contas[c].hash, 'hex'));
      if (!ok) return responder(res, 401, { erro: 'Senha incorreta.' });
    }
    limparSessoes();
    const token = novoToken(); sessoes[token] = { conta: c, exp: Date.now() + SESSAO_DIAS * 86400000 }; gravarJSON(ARQ_SESSOES, sessoes);
    return responder(res, 200, { token, criada, admin: ehAdmin(c) });
  }
  if (rota === '/ranking' && req.method === 'GET') {
    const lista = [];
    for (const c of Object.keys(contas)) for (let s = 1; s <= 3; s++) {
      const d = lerJSON(arqSave(c, s), null); if (d) lista.push(Object.assign(resumo(d), { conta: c }));
    }
    const q = new URL(req.url, 'http://x').searchParams.get('tipo');
    if (q === 'conquistas') lista.sort((a, b) => b.pontos - a.pontos || b.nivel - a.nivel);
    else if (q === 'torre') lista.sort((a, b) => b.torre - a.torre || b.nivel - a.nivel);
    else lista.sort((a, b) => b.nivel - a.nivel || b.chefes - a.chefes || a.tempo - b.tempo);
    return responder(res, 200, { ranking: lista.slice(0, 20) });
  }
  if (rota === '/canais' && req.method === 'GET') return responder(res, 200, { canais: MP.resumoCanais() });
  if (rota === '/pix/webhook' && req.method === 'POST') return webhookPix(req, res);
  // rotas autenticadas
  const conta = contaDoToken(req);
  if (!conta) return responder(res, 401, { erro: 'Sessão expirada. Entre novamente.' });
  online.set(conta, Date.now());
  if (rota === '/online') return responder(res, 200, { ok: true });
  if (rota === '/eventos' || rota.startsWith('/torre/') || rota === '/admin/evento') { const r = await apiEventos(req, res, rota, conta); if (r !== null) return r; }
  if (rota.startsWith('/admin/') || rota.startsWith('/presentes')) { const r = await apiAdmin(req, res, rota, conta); if (r !== null) return r; }
  if (rota.startsWith('/pix/')) { const r = await apiPix(req, res, rota, conta); if (r !== null) return r; }
  if (rota === '/saves' && req.method === 'GET') {
    const slots = [1, 2, 3].map(s => { const d = lerJSON(arqSave(conta, s), null); return d ? resumo(d) : null; });
    return responder(res, 200, { slots });
  }
  const m = rota.match(/^\/save\/(\d)$/);
  if (m) {
    const slot = slotValido(m[1]); if (!slot) return responder(res, 400, { erro: 'Espaço inválido' });
    const arq = arqSave(conta, slot);
    if (req.method === 'GET') { const d = lerJSON(arq, null); return d ? responder(res, 200, d) : responder(res, 404, { erro: 'Vazio' }); }
    if (req.method === 'POST') {
      const d = await lerCorpo(req);
      if (!d || typeof d !== 'object' || !d.classe || !d.nome) return responder(res, 400, { erro: 'Save inválido' });
      fs.mkdirSync(path.dirname(arq), { recursive: true });
      if (fs.existsSync(arq)) fs.copyFileSync(arq, arq + '.bak'); // backup do save anterior
      gravarJSON(arq, d);
      return responder(res, 200, { ok: true });
    }
    if (req.method === 'DELETE') { try { if (fs.existsSync(arq)) fs.renameSync(arq, arq + '.apagado-' + Date.now()); } catch (e) { } return responder(res, 200, { ok: true }); }
  }
  return responder(res, 404, { erro: 'Rota não encontrada' });
}


/* =====================================================================
   LOJA DE CRAW · PIX (Mercado Pago, com modo reserva por chave PIX)
   Configuração em dados/pix-config.json (criado sozinho na 1ª vez).
   O Access Token NUNCA vai para o navegador: só o servidor fala com o Mercado Pago.
   ===================================================================== */
const https = require('https');
const ARQ_PIX_CFG = path.join(DADOS, 'pix-config.json');
const ARQ_PEDIDOS = path.join(DADOS, 'pix-pedidos.json');
const PACOTES_CRAW = { // preços valem aqui no servidor (o jogo só mostra)
  punhado: { nome: 'Punhado de Craw', craw: 500, valor: 5 },
  bolsa: { nome: 'Bolsa de Craw', craw: 1100, valor: 10 },
  bau: { nome: 'Baú de Craw', craw: 3000, valor: 25 },
  tesouro: { nome: 'Tesouro de Craw', craw: 6500, valor: 50 },
};
const PIX_PADRAO = {
  accessToken: '', // cole aqui o Access Token de PRODUÇÃO do Mercado Pago (APP_USR-...)
  chavePix: '6563d45f-d605-45c0-ba91-18de1197d84a', // usada no modo reserva (sem token)
  nomeRecebedor: 'ECLIPSE', cidade: 'SAO PAULO',
  urlPublica: '', // opcional: https://seu-dominio.ngrok-free.app (para o Mercado Pago avisar na hora)
  emailPagador: 'jogador@eclipse-portadores.com',
  minutosExpirar: 30,
};
if (!fs.existsSync(ARQ_PIX_CFG)) gravarJSON(ARQ_PIX_CFG, PIX_PADRAO);
function cfgPix() { return Object.assign({}, PIX_PADRAO, lerJSON(ARQ_PIX_CFG, {})); }
const pedidos = lerJSON(ARQ_PEDIDOS, {});
function gravarPedidos() { gravarJSON(ARQ_PEDIDOS, pedidos); }
function codigoPedido() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[crypto.randomInt(A.length)]; return 'ECL' + s; }
function pedidoPublico(p) { return { id: p.id, pacote: p.pacote, nome: p.nome, craw: p.craw, valor: p.valor, modo: p.modo, status: p.status, criado: p.criado, expira: p.expira, copiaCola: p.copiaCola || '', qr: p.qr || '', chave: p.modo === 'manual' ? cfgPix().chavePix : '' }; }
// --- PIX copia e cola (BR Code) para o modo reserva ---
function crc16(str) { let crc = 0xFFFF; for (let i = 0; i < str.length; i++) { crc ^= str.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; } return crc.toString(16).toUpperCase().padStart(4, '0'); }
function campo(id, v) { return id + String(v.length).padStart(2, '0') + v; }
function semAcento(t, n) { return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().slice(0, n) || 'ECLIPSE'; }
function brCode(chave, valor, txid, nome, cidade) {
  const mai = campo('00', 'br.gov.bcb.pix') + campo('01', chave);
  let p = campo('00', '01') + campo('26', mai) + campo('52', '0000') + campo('53', '986') + campo('54', valor.toFixed(2)) + campo('58', 'BR') + campo('59', semAcento(nome, 25)) + campo('60', semAcento(cidade, 15)) + campo('62', campo('05', txid.slice(0, 25)));
  p += '6304'; return p + crc16(p);
}
// --- chamada HTTPS ao Mercado Pago ---
function mpReq(metodo, caminho, corpo, extraHeaders) {
  const tk = cfgPix().accessToken;
  return new Promise((ok, falha) => {
    const dados = corpo ? JSON.stringify(corpo) : null;
    const teste = process.env.MP_TESTE ? process.env.MP_TESTE.split(':') : null; // só para testes locais
    const rq = (teste ? http : https).request({ hostname: teste ? teste[0] : 'api.mercadopago.com', port: teste ? +teste[1] : 443, path: caminho, method: metodo, timeout: 15000,
      headers: Object.assign({ Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, dados ? { 'Content-Length': Buffer.byteLength(dados) } : {}, extraHeaders || {}) }, r => {
      let b = ''; r.on('data', c => b += c); r.on('end', () => { let j = {}; try { j = JSON.parse(b || '{}'); } catch (e) { } if (r.statusCode >= 200 && r.statusCode < 300) ok(j); else falha(new Error(`Mercado Pago ${r.statusCode}: ${j.message || b.slice(0, 200)}`)); });
    });
    rq.on('timeout', () => rq.destroy(new Error('Mercado Pago não respondeu'))); rq.on('error', falha);
    if (dados) rq.write(dados); rq.end();
  });
}
async function criarPedido(conta, pacote) {
  const pk = PACOTES_CRAW[pacote]; if (!pk) throw new Error('Pacote inválido');
  const abertos = Object.values(pedidos).filter(p => p.conta === conta && p.status === 'pendente' && p.expira > Date.now());
  if (abertos.length >= 3) throw new Error('Você já tem 3 pedidos aguardando pagamento. Pague ou espere expirarem.');
  const cfg = cfgPix(), id = codigoPedido(), agora = Date.now(), expira = agora + (cfg.minutosExpirar || 30) * 60000;
  const p = { id, conta, pacote, nome: pk.nome, craw: pk.craw, valor: pk.valor, criado: agora, expira, status: 'pendente' };
  if (cfg.accessToken) {
    const corpo = { transaction_amount: pk.valor, description: `ECLIPSE - ${pk.nome} (${pk.craw} Craw)`, payment_method_id: 'pix', external_reference: id,
      date_of_expiration: new Date(expira).toISOString().replace('Z', '-00:00'), payer: { email: cfg.emailPagador, first_name: conta } };
    if (cfg.urlPublica) corpo.notification_url = cfg.urlPublica.replace(/\/$/, '') + '/api/pix/webhook';
    const r = await mpReq('POST', '/v1/payments', corpo, { 'X-Idempotency-Key': id });
    const td = (r.point_of_interaction && r.point_of_interaction.transaction_data) || {};
    Object.assign(p, { modo: 'mp', mpId: String(r.id), copiaCola: td.qr_code || '', qr: td.qr_code_base64 || '' });
  } else {
    if (!cfg.chavePix) throw new Error('A loja ainda não foi configurada pelo administrador.');
    Object.assign(p, { modo: 'manual', copiaCola: brCode(cfg.chavePix, pk.valor, id, cfg.nomeRecebedor, cfg.cidade) });
  }
  pedidos[id] = p; gravarPedidos();
  console.log(`[pix] pedido ${id} · ${conta} · ${pk.nome} · R$ ${pk.valor} (${p.modo})`);
  return p;
}
function marcarPago(p, origem) {
  if (p.status !== 'pendente' && p.status !== 'expirado') return false;
  p.status = 'pago'; p.pagoEm = Date.now(); p.origem = origem; gravarPedidos();
  console.log(`[pix] PAGO ${p.id} · ${p.conta} · +${p.craw} Craw (${origem})`);
  if (typeof MP !== 'undefined' && MP.avisarConta) MP.avisarConta(p.conta, { t: 'crawPago', id: p.id, craw: p.craw });
  return true;
}
async function conferirMP(p) { // pergunta ao Mercado Pago se o pagamento foi aprovado
  if (p.modo !== 'mp' || !p.mpId || p.status !== 'pendente') return p;
  const r = await mpReq('GET', '/v1/payments/' + encodeURIComponent(p.mpId));
  if (r.status === 'approved' && r.external_reference === p.id && Number(r.transaction_amount) >= p.valor) marcarPago(p, 'mercadopago');
  else if (r.status === 'cancelled' || r.status === 'rejected') { p.status = 'cancelado'; gravarPedidos(); }
  return p;
}
function expirarPedidos() { const agora = Date.now(); let mud = false; for (const p of Object.values(pedidos)) if (p.status === 'pendente' && p.expira < agora - (p.modo === 'manual' ? 7 * 864e5 : 0)) { p.status = 'expirado'; mud = true; } if (mud) gravarPedidos(); }
async function apiPix(req, res, rota, conta) {
  // ---- rotas da conta logada ----
  if (rota === '/pix/pacotes' && req.method === 'GET') { const c = cfgPix(); return responder(res, 200, { pacotes: PACOTES_CRAW, modo: c.accessToken ? 'mp' : c.chavePix ? 'manual' : 'off' }); }
  if (rota === '/pix/pedido' && req.method === 'POST') {
    const { pacote } = await lerCorpo(req);
    try { const p = await criarPedido(conta, String(pacote)); return responder(res, 200, { pedido: pedidoPublico(p) }); }
    catch (e) { console.error('[pix]', e.message); return responder(res, 400, { erro: /Mercado Pago/.test(e.message) ? 'Não foi possível gerar o PIX agora. Tente de novo em instantes.' : e.message }); }
  }
  let m = rota.match(/^\/pix\/pedido\/([A-Z0-9]{9})$/);
  if (m && req.method === 'GET') {
    const p = pedidos[m[1]]; if (!p || p.conta !== conta) return responder(res, 404, { erro: 'Pedido não encontrado' });
    try { await conferirMP(p); } catch (e) { console.error('[pix] conferir', e.message); }
    return responder(res, 200, { pedido: pedidoPublico(p) });
  }
  if (rota === '/pix/meus' && req.method === 'GET') {
    expirarPedidos();
    const meus = Object.values(pedidos).filter(p => p.conta === conta).sort((a, b) => b.criado - a.criado).slice(0, 10).map(pedidoPublico);
    return responder(res, 200, { pedidos: meus });
  }
  // Craw pago esperando entrega ao personagem
  if (rota === '/pix/entregas' && req.method === 'GET') {
    for (const p of Object.values(pedidos)) if (p.conta === conta && p.status === 'pendente' && p.modo === 'mp') { try { await conferirMP(p); } catch (e) { } }
    return responder(res, 200, { entregas: Object.values(pedidos).filter(p => p.conta === conta && p.status === 'pago').map(p => ({ id: p.id, craw: p.craw, nome: p.nome })) });
  }
  if (rota === '/pix/entregue' && req.method === 'POST') {
    const { ids, slot, personagem } = await lerCorpo(req);
    for (const id of [].concat(ids || [])) { const p = pedidos[id]; if (p && p.conta === conta && p.status === 'pago') { p.status = 'entregue'; p.entregueEm = Date.now(); p.slot = slot | 0; p.personagem = String(personagem || '').slice(0, 20); } }
    gravarPedidos(); return responder(res, 200, { ok: true });
  }
  // ---- administrador: confirmar pagamento manual (modo reserva) ----
  if (rota === '/pix/admin' && req.method === 'GET') {
    if (!ehAdmin(conta)) return responder(res, 403, { erro: 'Só administradores' });
    expirarPedidos();
    return responder(res, 200, { pedidos: Object.values(pedidos).filter(p => p.status === 'pendente' || p.status === 'pago').sort((a, b) => b.criado - a.criado).slice(0, 30).map(p => Object.assign(pedidoPublico(p), { conta: p.conta })) });
  }
  if (rota === '/pix/admin/confirmar' && req.method === 'POST') {
    if (!ehAdmin(conta)) return responder(res, 403, { erro: 'Só administradores' });
    const { id } = await lerCorpo(req); const p = pedidos[String(id || '').toUpperCase()];
    if (!p) return responder(res, 404, { erro: 'Pedido não encontrado' });
    if (!marcarPago(p, 'admin:' + conta)) return responder(res, 400, { erro: `Pedido já está "${p.status}"` });
    return responder(res, 200, { pedido: Object.assign(pedidoPublico(p), { conta: p.conta }) });
  }
  return null;
}
// aviso do Mercado Pago (webhook): não confiamos no corpo, conferimos direto na API
async function webhookPix(req, res) {
  let corpo = {}; try { corpo = await lerCorpo(req); } catch (e) { }
  const q = new URL(req.url, 'http://x').searchParams;
  const mpId = String((corpo.data && corpo.data.id) || q.get('data.id') || q.get('id') || '');
  responder(res, 200, { ok: true });
  if (!mpId || !cfgPix().accessToken) return;
  const p = Object.values(pedidos).find(x => x.mpId === mpId);
  if (p) { try { await conferirMP(p); } catch (e) { console.error('[pix] webhook', e.message); } }
}


/* =====================================================================
   PAINEL ADMIN: presentes para jogadores (entregues quando a conta estiver jogando)
   ===================================================================== */
const ARQ_PRESENTES = path.join(DADOS, 'presentes.json');
const presentes = lerJSON(ARQ_PRESENTES, {});
const TIPOS_PRESENTE = ['ouro', 'craw', 'frag', 'pedras', 'cristais', 'bilhetes', 'pergaminhos', 'encant', 'pocoes', 'pocaoRara', 'xp', 'niveis', 'item', 'unico', 'montaria', 'traje', 'passePremium', 'passeNiveis'];
function limparPresente(g) {
  if (!g || !TIPOS_PRESENTE.includes(g.t)) return null;
  const o = { t: g.t, n: Math.max(1, Math.min(1e9, Math.floor(+g.n || 1))) };
  if (g.t === 'niveis' || g.t === 'passeNiveis') o.n = Math.min(o.n, 200);
  if (g.t === 'item') { o.rar = Math.max(0, Math.min(6, g.rar | 0)); o.slot = String(g.slot || '').slice(0, 12); o.n = Math.min(o.n, 20); }
  if (['unico', 'montaria', 'traje', 'pocaoRara'].includes(g.t)) o.id = String(g.id || '').slice(0, 30);
  return o;
}
async function apiAdmin(req, res, rota, conta) {
  if (rota === '/presentes' && req.method === 'GET') return responder(res, 200, { presentes: Object.values(presentes).filter(p => p.conta === conta && p.status === 'pendente') });
  if (rota === '/presentes/ok' && req.method === 'POST') {
    const { ids, personagem } = await lerCorpo(req);
    for (const id of [].concat(ids || [])) { const p = presentes[id]; if (p && p.conta === conta && p.status === 'pendente') { p.status = 'entregue'; p.entregueEm = Date.now(); p.personagem = String(personagem || '').slice(0, 20); } }
    gravarJSON(ARQ_PRESENTES, presentes); return responder(res, 200, { ok: true });
  }
  if (!rota.startsWith('/admin/')) return null;
  if (!ehAdmin(conta)) return responder(res, 403, { erro: 'Só administradores' });
  if (rota === '/admin/jogadores' && req.method === 'GET') {
    return responder(res, 200, { online: MP.todosOnline(), contas: Object.keys(contas).sort() });
  }
  if (rota === '/admin/presente' && req.method === 'POST') {
    const { para, itens, msg } = await lerCorpo(req);
    const alvo = String(para || '').toLowerCase();
    if (!contas[alvo]) return responder(res, 404, { erro: `A conta "${alvo}" não existe` });
    const lista = [].concat(itens || []).map(limparPresente).filter(Boolean).slice(0, 20);
    if (!lista.length) return responder(res, 400, { erro: 'Nada para enviar' });
    const id = 'P' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();
    presentes[id] = { id, conta: alvo, de: conta, itens: lista, msg: String(msg || '').slice(0, 120), criado: Date.now(), status: 'pendente' };
    gravarJSON(ARQ_PRESENTES, presentes);
    console.log(`[adm] ${conta} → ${alvo}: ${lista.map(g => g.t + (g.id ? ':' + g.id : '') + ' x' + g.n).join(', ')}`);
    MP.avisarConta(alvo, { t: 'presente' });
    return responder(res, 200, { ok: true, id, online: MP.todosOnline().some(j => j.conta === alvo) });
  }
  if (rota === '/admin/historico' && req.method === 'GET') {
    return responder(res, 200, { lista: Object.values(presentes).sort((a, b) => b.criado - a.criado).slice(0, 25) });
  }
  return responder(res, 404, { erro: 'Rota não encontrada' });
}


/* =====================================================================
   EVENTOS do servidor · CHEFE MUNDIAL · TORRE SEMANAL
   ===================================================================== */
const ARQ_EVENTOS = path.join(DADOS, 'eventos.json');
const EV = lerJSON(ARQ_EVENTOS, { evento: null, fimDeSemana: true, mundialAuto: true, torreSem: {}, premiadas: [] });
function gravarEV() { gravarJSON(ARQ_EVENTOS, EV); }
const TIPOS_EVENTO = { xp: 'XP em dobro', drop: 'Drop em dobro', ouro: 'Ouro em dobro', tudo: 'Festival da Aurora (XP, drop e ouro em dobro)' };
function eventoAtual() {
  const agora = Date.now();
  if (EV.evento && EV.evento.ate > agora) return EV.evento;
  const dia = new Date().getDay();
  if (EV.fimDeSemana && (dia === 0 || dia === 6)) { const fim = new Date(); fim.setHours(24, 0, 0, 0); return { tipo: 'xp', mult: 1.5, ate: fim.getTime(), nome: 'Fim de semana: +50% de XP', auto: true }; }
  return null;
}
// semana (segunda-feira) no formato AAAA-M-D, igual ao jogo
function semanaId(t = Date.now()) { const d = new Date(t); d.setHours(0, 0, 0, 0); const seg = new Date(d.getTime() - ((d.getDay() + 6) % 7) * 864e5); return `${seg.getFullYear()}-${seg.getMonth() + 1}-${seg.getDate()}`; }
function premiarTorreSemanal() { // premia o top 3 das semanas que já acabaram
  const atual = semanaId(); EV.premiadas = EV.premiadas || [];
  for (const sem of Object.keys(EV.torreSem || {})) {
    if (sem === atual || EV.premiadas.includes(sem)) continue;
    const top = Object.entries(EV.torreSem[sem]).map(([conta, r]) => Object.assign({ conta }, r)).sort((a, b) => b.andar - a.andar || a.t - b.t).slice(0, 3);
    const premios = [[{ t: 'craw', n: 500 }, { t: 'item', rar: 5, n: 1 }, { t: 'pedras', n: 20 }], [{ t: 'craw', n: 300 }, { t: 'item', rar: 5, n: 1 }], [{ t: 'craw', n: 150 }, { t: 'pedras', n: 10 }]];
    top.forEach((r, i) => { const id = 'P' + Date.now().toString(36).toUpperCase() + i + crypto.randomBytes(2).toString('hex').toUpperCase();
      presentes[id] = { id, conta: r.conta, de: 'Guardiões da Torre', itens: premios[i], msg: `${i + 1}º lugar no Desafio Semanal da Torre (andar ${r.andar})`, criado: Date.now(), status: 'pendente', torreSem: i + 1 }; MP.avisarConta(r.conta, { t: 'presente' }); });
    gravarJSON(ARQ_PRESENTES, presentes); EV.premiadas.push(sem);
    if (top.length) console.log(`[torre] premiados da semana ${sem}: ${top.map(r => r.nome + ' (' + r.andar + ')').join(', ')}`);
  }
  for (const sem of Object.keys(EV.torreSem)) if (sem !== atual && EV.premiadas.includes(sem) && Object.keys(EV.torreSem).length > 6) delete EV.torreSem[sem];
  gravarEV();
}
async function apiEventos(req, res, rota, conta) {
  if (rota === '/eventos' && req.method === 'GET') return responder(res, 200, { evento: eventoAtual(), mundial: MP.mundialInfo(), semana: semanaId() });
  if (rota === '/torre/semana' && req.method === 'GET') {
    premiarTorreSemanal(); const sem = semanaId(), t = EV.torreSem[sem] || {};
    const top = Object.entries(t).map(([c, r]) => ({ nome: r.nome, classe: r.classe, andar: r.andar, voce: c === conta })).sort((a, b) => b.andar - a.andar).slice(0, 10);
    return responder(res, 200, { semana: sem, top, meu: t[conta] ? t[conta].andar : 0 });
  }
  if (rota === '/torre/semana' && req.method === 'POST') {
    const { andar, nome, classe, semana } = await lerCorpo(req); const sem = semanaId();
    if (semana && semana !== sem) return responder(res, 200, { ok: false });
    const n = Math.max(0, Math.min(200, andar | 0)); EV.torreSem[sem] = EV.torreSem[sem] || {};
    const at = EV.torreSem[sem][conta];
    if (!at || n > at.andar) { EV.torreSem[sem][conta] = { andar: n, nome: String(nome || conta).slice(0, 18), classe: String(classe || ''), t: Date.now() }; gravarEV(); }
    return responder(res, 200, { ok: true });
  }
  if (rota === '/admin/evento' && req.method === 'POST') {
    if (!ehAdmin(conta)) return responder(res, 403, { erro: 'Só administradores' });
    const { tipo, horas, fimDeSemana, mundial, mundialAuto } = await lerCorpo(req);
    if (fimDeSemana != null) EV.fimDeSemana = !!fimDeSemana;
    if (mundialAuto != null) EV.mundialAuto = !!mundialAuto;
    if (tipo === 'parar') EV.evento = null;
    else if (TIPOS_EVENTO[tipo]) EV.evento = { tipo, mult: 2, ate: Date.now() + Math.max(0.25, Math.min(72, +horas || 1)) * 3600e3, nome: TIPOS_EVENTO[tipo], por: conta };
    gravarEV();
    if (mundial) MP.iniciarMundial(true);
    MP.avisarEvento();
    console.log(`[evento] ${conta}: ${tipo || ''}${mundial ? ' chefe mundial' : ''}`);
    return responder(res, 200, { evento: eventoAtual(), fimDeSemana: EV.fimDeSemana, mundialAuto: EV.mundialAuto, mundial: MP.mundialInfo() });
  }
  if (rota === '/admin/evento' && req.method === 'GET') { if (!ehAdmin(conta)) return responder(res, 403, { erro: 'Só administradores' }); return responder(res, 200, { evento: eventoAtual(), fimDeSemana: EV.fimDeSemana, mundialAuto: EV.mundialAuto, mundial: MP.mundialInfo() }); }
  return null;
}

/* ---------- Arquivos estáticos ---------- */
function estatico(req, res, url) {
  let rel = decodeURIComponent(url.split('?')[0]);
  if (rel.startsWith('/boneco-img/')) { // imagens trocadas no editor
    const raiz = path.join(DADOS, 'boneco_img'), arq = path.normalize(path.join(raiz, rel.slice(12)));
    if (!arq.startsWith(raiz + path.sep) || !arq.endsWith('.png')) { res.writeHead(403); return res.end('Proibido'); }
    return fs.readFile(arq, (err, b) => { if (err) { res.writeHead(404); return res.end('Não encontrado'); } res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-cache' }); res.end(b); });
  }
  if (rel === '/' || rel === '') rel = '/index.html';
  const arq = path.normalize(path.join(PUBLICO, rel));
  if (!arq.startsWith(PUBLICO + path.sep) && arq !== PUBLICO) { res.writeHead(403); return res.end('Proibido'); }
  fs.stat(arq, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(arq).pipe(res);
  });
}

const servidor = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.url.startsWith('/api/')) { // o app de celular (Android/iOS) chama a API de outra origem
    res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  }
  try {
    if (req.url.startsWith('/api/')) return await api(req, res, req.url.slice(4).split('?')[0]);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    estatico(req, res, req.url);
  } catch (e) {
    console.error('[erro]', e.message);
    if (!res.headersSent) responder(res, 400, { erro: e.message });
  }
});

/* =====================================================================
   MULTIPLAYER: WebSocket (sem dependências) · canais · anfitrião por mapa · grupos · chat
   ===================================================================== */
const MP = (() => {
  const CANAIS = ['Lúmen 1', 'Lúmen 2', 'Lúmen 3'], MAX_CANAL = 30, MAX_GRUPO = 4;
  const jog = new Map();            // id -> jogador
  const hosts = new Map();          // 'canal|zona' -> id do anfitrião (simula os monstros daquele mapa)
  const chefeT = {};                // canal -> { zona: hora da morte do chefe }
  let seq = 0, seqGrupo = 0;
  const grupos = new Map();         // id do grupo -> Set de ids
  const chave = (c, z) => c + '|' + z;
  const doCanal = c => [...jog.values()].filter(j => j.canal === c);
  const daZona = (c, z) => [...jog.values()].filter(j => j.canal === c && j.zona === z);
  function enviar(j, msg) { if (j && j.ws && !j.ws.fechado) j.ws.enviar(typeof msg === 'string' ? msg : JSON.stringify(msg)); }
  function paraZona(j, msg, incluirEu) { const txt = JSON.stringify(msg); for (const o of daZona(j.canal, j.zona)) if (incluirEu || o !== j) enviar(o, txt); }
  function paraCanal(c, msg) { const txt = JSON.stringify(msg); for (const o of doCanal(c)) enviar(o, txt); }
  function lista(c) { return doCanal(c).map(j => ({ id: j.id, nome: j.nome, nivel: j.nivel, classe: j.classe, zona: j.zona, grupo: j.grupo || null, adm: !!j.admin })); }
  function avisarLista(c) { paraCanal(c, { t: 'lista', jogadores: lista(c) }); }
  function definirHost(c, z, motivo) {
    const k = chave(c, z), atual = hosts.get(k), na = daZona(c, z);
    if (atual && na.some(j => j.id === atual)) return atual;
    if (!na.length) { hosts.delete(k); return null; }
    const novo = (na.find(o => !o.oculto) || na[0]).id; hosts.set(k, novo);
    for (const o of na) enviar(o, { t: 'host', zona: z, host: novo, novo: motivo === 'vazio' });
    return novo;
  }
  function sairZona(j) {
    if (!j.zona) return;
    const z = j.zona; paraZona(j, { t: 'saiu', id: j.id }); j.zona = null;
    if (hosts.get(chave(j.canal, z)) === j.id) { hosts.delete(chave(j.canal, z)); definirHost(j.canal, z, 'troca'); }
  }
  function enviarGrupo(gid) {
    const g = grupos.get(gid); if (!g) return;
    const membros = [...g].map(id => jog.get(id)).filter(Boolean).map(j => ({ id: j.id, nome: j.nome, nivel: j.nivel, classe: j.classe, zona: j.zona, hp: j.hp, lider: j.id === [...g][0] }));
    for (const id of g) enviar(jog.get(id), { t: 'grupo', id: gid, membros });
  }
  function sairGrupo(j) {
    const gid = j.grupo; if (!gid) return; const g = grupos.get(gid); j.grupo = null;
    if (g) { g.delete(j.id); if (g.size <= 1) { for (const id of g) { const o = jog.get(id); if (o) { o.grupo = null; enviar(o, { t: 'grupo', id: null, membros: [] }); } } grupos.delete(gid); } else enviarGrupo(gid); }
    enviar(j, { t: 'grupo', id: null, membros: [] });
  }
  function aoMensagem(j, txt) {
    let m; try { m = JSON.parse(txt); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    if (!j.id) { // primeira mensagem: entrar
      if (m.t !== 'entrar') return;
      const s = sessoes[m.token]; if (!s || s.exp < Date.now()) return enviar(j, { t: 'erro', msg: 'Sessão expirada. Entre de novo.' });
      const c = CANAIS.includes(m.canal) ? m.canal : CANAIS[0];
      if (doCanal(c).length >= MAX_CANAL) return enviar(j, { t: 'erro', msg: `${c} está cheio. Escolha outro canal.` });
      for (const o of jog.values()) if (o.conta === s.conta) { enviar(o, { t: 'erro', msg: 'Sua conta entrou em outro lugar.' }); o.ws.fechar(); }
      j.id = 'j' + (++seq); j.conta = s.conta; j.canal = c; j.nome = String(m.nome || s.conta).slice(0, 18); j.nivel = m.nivel | 0; j.classe = m.classe; j.hp = 100;
      j.admin = ehAdmin(s.conta); jog.set(j.id, j); online.set(s.conta, Date.now());
      enviar(j, { t: 'ola', id: j.id, canal: c, chefeT: chefeT[c] || {} }); avisarLista(c);
      enviar(j, { t: 'evento', evento: eventoAtual() }); enviar(j, { t: 'mundial', mundial: mundialInfo() });
      paraCanal(c, { t: 'sistema', txt: `${j.nome} entrou em ${c}.` });
      if (j.admin) for (const o of jog.values()) enviar(o, { t: 'anuncio', txt: `👑 O Administrador ${j.nome} está online (${c})!` });
      else for (const o of jog.values()) if (o.admin && o.canal === c) enviar(j, { t: 'sistema', txt: `👑 Administrador online neste canal: ${o.nome}` });
      return;
    }
    online.set(j.conta, Date.now());
    switch (m.t) {
      case 'zona': {
        sairZona(j); j.zona = String(m.zona || 'vila'); const k = chave(j.canal, j.zona);
        const vazio = !hosts.has(k) || !daZona(j.canal, j.zona).some(o => o.id === hosts.get(k));
        if (vazio) hosts.set(k, j.id);
        enviar(j, { t: 'host', zona: j.zona, host: hosts.get(k), novo: vazio });
        paraZona(j, { t: 'entrou', id: j.id, nome: j.nome });
        avisarLista(j.canal); if (j.grupo) enviarGrupo(j.grupo);
        break;
      }
      case 'pos': j.nivel = m.n | 0 || j.nivel; j.hp = m.hp; m.de = j.id; paraZona(j, m); break;
      case 'vis': m.de = j.id; m.nome = j.nome; m.adm = !!j.admin; paraZona(j, m); break;
      case 'mobs': case 'fx': case 'pj': case 'eclipse': case 'morte':
        if (hosts.get(chave(j.canal, j.zona)) !== j.id) return; m.de = j.id; paraZona(j, m); break;
      case 'pjv': m.de = j.id; paraZona(j, m); break;
      case 'largarHost': { // a janela do anfitrião foi para o segundo plano: passa a simulação para outro jogador do mapa
        const k = chave(j.canal, j.zona); if (hosts.get(k) !== j.id) return;
        const outro = daZona(j.canal, j.zona).find(o => o !== j && !o.oculto); if (!outro) return;
        hosts.set(k, outro.id); for (const o of daZona(j.canal, j.zona)) enviar(o, { t: 'host', zona: j.zona, host: outro.id, novo: false });
        break;
      }
      case 'visivel': j.oculto = !m.v; break;
      case 'chefeMorto': if (hosts.get(chave(j.canal, j.zona)) !== j.id) return; (chefeT[j.canal] = chefeT[j.canal] || {})[j.zona] = Date.now(); paraCanal(j.canal, { t: 'chefeT', chefeT: chefeT[j.canal] }); break;
      case 'hit': case 'dot': case 'cc': { const h = jog.get(hosts.get(chave(j.canal, j.zona))); if (h && h !== j) { m.de = j.id; enviar(h, m); } break; }
      case 'dano': { const o = jog.get(m.para); if (o && o.canal === j.canal) enviar(o, m); break; }
      case 'chat': {
        const txt = String(m.txt || '').slice(0, 160).trim(); if (!txt) return;
        if (m.grupo && j.grupo) { for (const id of grupos.get(j.grupo) || []) enviar(jog.get(id), { t: 'chat', nome: j.nome, txt, grupo: true, adm: !!j.admin }); }
        else paraCanal(j.canal, { t: 'chat', nome: j.nome, txt, adm: !!j.admin });
        break;
      }
      case 'lista': enviar(j, { t: 'lista', jogadores: lista(j.canal) }); break;
      case 'mundialFim': mundialFim(j, m); break;
      case 'perfil': { const p = m.p || {}; j.perfil = { nome: j.nome, nivel: j.nivel, classe: j.classe, adm: !!j.admin, titulo: String(p.titulo || '').slice(0, 40), lema: String(p.lema || '').slice(0, 80), avatar: String(p.avatar || '').slice(0, 30),
          moldura: String(p.moldura || '').slice(0, 9), pontos: p.pontos | 0, vitrine: [].concat(p.vitrine || []).slice(0, 3).map(v => String(v).slice(0, 30)), torre: p.torre | 0, abates: p.abates | 0, conq: p.conq | 0, rep: String(p.rep || '').slice(0, 60) }; break; }
      case 'verPerfil': { const o = jog.get(String(m.id)); enviar(j, { t: 'perfilDe', id: m.id, perfil: o && o.perfil ? Object.assign({}, o.perfil, { nome: o.nome, nivel: o.nivel }) : null }); break; }
      case 'convite': {
        const o = jog.get(m.para); if (!o || o.canal !== j.canal || o === j) return;
        if (o.grupo && o.grupo === j.grupo) return enviar(j, { t: 'sistema', txt: `${o.nome} já está no seu grupo.` });
        if (j.grupo && grupos.get(j.grupo).size >= MAX_GRUPO) return enviar(j, { t: 'sistema', txt: 'Seu grupo está cheio (máx. 4).' });
        enviar(o, { t: 'convite', de: j.id, nome: j.nome, nivel: j.nivel }); enviar(j, { t: 'sistema', txt: `Convite enviado para ${o.nome}.` });
        break;
      }
      case 'aceitar': {
        const o = jog.get(m.de); if (!o || o.canal !== j.canal) return enviar(j, { t: 'sistema', txt: 'O convite expirou.' });
        sairGrupo(j);
        if (!o.grupo) { o.grupo = 'g' + (++seqGrupo); grupos.set(o.grupo, new Set([o.id])); }
        const g = grupos.get(o.grupo); if (g.size >= MAX_GRUPO) return enviar(j, { t: 'sistema', txt: 'O grupo está cheio.' });
        g.add(j.id); j.grupo = o.grupo; enviarGrupo(o.grupo); avisarLista(j.canal);
        for (const id of g) enviar(jog.get(id), { t: 'sistema', txt: `${j.nome} entrou no grupo.` });
        break;
      }
      case 'torreEquipe': { // líder chama a equipe para um andar da Torre
        if (!j.grupo) return; const g = grupos.get(j.grupo); if (!g || [...g][0] !== j.id) return enviar(j, { t: 'sistema', txt: 'Só o líder do grupo pode iniciar a Torre em equipe.' });
        const andar = Math.max(1, Math.min(100, m.andar | 0));
        for (const id of g) if (id !== j.id) enviar(jog.get(id), { t: 'torreConvite', nome: j.nome, andar });
        break;
      }
      case 'recusar': { const o = jog.get(m.de); if (o) enviar(o, { t: 'sistema', txt: `${j.nome} recusou o convite.` }); break; }
      case 'sairGrupo': sairGrupo(j); avisarLista(j.canal); break;
    }
  }
  function aoFechar(j) {
    if (!j.id) return; jog.delete(j.id); sairZona(j); sairGrupo(j);
    avisarLista(j.canal); paraCanal(j.canal, { t: 'sistema', txt: `${j.nome} saiu.` });
  }
  // atualização periódica dos grupos (vida/zona dos membros)
  setInterval(() => { for (const gid of grupos.keys()) enviarGrupo(gid); }, 1500);
  // ---------- WebSocket mínimo (RFC 6455) ----------
  function upgrade(req, socket) {
    const key = req.headers['sec-websocket-key'];
    if (!key || !req.url.startsWith('/ws')) { socket.destroy(); return; }
    const aceito = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + aceito + '\r\n\r\n');
    socket.setNoDelay(true);
    const ws = { fechado: false };
    const j = { ws };
    let buf = Buffer.alloc(0), partes = [];
    ws.enviar = txt => {
      if (ws.fechado) return; const dados = Buffer.from(txt), n = dados.length; let cab;
      if (n < 126) cab = Buffer.from([0x81, n]);
      else if (n < 65536) { cab = Buffer.alloc(4); cab[0] = 0x81; cab[1] = 126; cab.writeUInt16BE(n, 2); }
      else { cab = Buffer.alloc(10); cab[0] = 0x81; cab[1] = 127; cab.writeBigUInt64BE(BigInt(n), 2); }
      try { socket.write(Buffer.concat([cab, dados])); } catch (e) { }
    };
    ws.fechar = () => { if (ws.fechado) return; ws.fechado = true; try { socket.end(Buffer.from([0x88, 0])); } catch (e) { } aoFechar(j); };
    socket.on('data', chunk => {
      buf = Buffer.concat([buf, chunk]);
      while (buf.length >= 2) {
        const fin = buf[0] & 0x80, op = buf[0] & 0x0f, masc = buf[1] & 0x80; let n = buf[1] & 0x7f, off = 2;
        if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); off = 4; }
        else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); off = 10; }
        if (n > 4 * 1024 * 1024) { ws.fechar(); return; }
        const total = off + (masc ? 4 : 0) + n; if (buf.length < total) return;
        let dados = buf.slice(off + (masc ? 4 : 0), total);
        if (masc) { const mk = buf.slice(off, off + 4); dados = Buffer.from(dados); for (let i = 0; i < dados.length; i++) dados[i] ^= mk[i & 3]; }
        buf = buf.slice(total);
        if (op === 8) { ws.fechar(); return; }
        if (op === 9) { try { socket.write(Buffer.concat([Buffer.from([0x8a, dados.length]), dados])); } catch (e) { } continue; }
        if (op === 1 || op === 0) { partes.push(dados); if (fin) { const txt = Buffer.concat(partes).toString('utf8'); partes = []; try { aoMensagem(j, txt); } catch (e) { console.error('[mp]', e.message); } } }
      }
    });
    socket.on('close', () => { if (!ws.fechado) { ws.fechado = true; aoFechar(j); } });
    socket.on('error', () => { if (!ws.fechado) { ws.fechado = true; aoFechar(j); } });
  }
  function resumoCanais() { return CANAIS.map(nome => ({ nome, online: doCanal(nome).length, max: MAX_CANAL })); }

  /* ---- Chefe Mundial: a cada 2 horas (horas pares) aparece num mapa; dura 30 minutos ---- */
  const ZONAS_MUNDIAL = ['floresta', 'gelo', 'pantano', 'cripta', 'alemveu'];
  const CHEFES_MUNDIAL = ['varkhos', 'varkhos', 'varkhos', 'varkhos', 'varkhos']; // o Chefe Mundial agora é sempre Varkhos (só a região muda)
  let mundial = null; // { id, zona, chefe, inicio, ate, mortos: Set(canal) }
  function mundialInfo() { return mundial && mundial.ate > Date.now() ? { id: mundial.id, zona: mundial.zona, chefe: mundial.chefe, ate: mundial.ate, derrotado: [...mundial.mortos] } : null; }
  function iniciarMundial(forcar) {
    if (mundial && mundial.ate > Date.now() && !forcar) return;
    const k = Math.floor(Date.now() / 7200e3) % ZONAS_MUNDIAL.length;
    mundial = { id: 'M' + Date.now().toString(36), zona: ZONAS_MUNDIAL[k], chefe: CHEFES_MUNDIAL[k], inicio: Date.now(), ate: Date.now() + 30 * 60e3, mortos: new Set() };
    const info = mundialInfo();
    for (const o of jog.values()) { enviar(o, { t: 'mundial', mundial: info }); }
    console.log(`[mundial] ${mundial.chefe} em ${mundial.zona}`);
  }
  setInterval(() => {
    const d = new Date();
    if (EV.mundialAuto && d.getHours() % 2 === 0 && d.getMinutes() === 0 && (!mundial || Date.now() - mundial.inicio > 40 * 60e3)) iniciarMundial();
    if (mundial && mundial.ate < Date.now() && !mundial.fimAvisado) { mundial.fimAvisado = true; for (const o of jog.values()) enviar(o, { t: 'mundial', mundial: null }); }
    if (d.getMinutes() === 0) premiarTorreSemanal();
  }, 20e3);
  function avisarEvento() { const ev = eventoAtual(); for (const o of jog.values()) enviar(o, { t: 'evento', evento: ev }); }
  function mundialFim(j, m) {
    if (!mundial || mundial.ate < Date.now() || m.id !== mundial.id || mundial.mortos.has(j.canal)) return;
    if (hosts.get(chave(j.canal, j.zona)) !== j.id || j.zona !== mundial.zona) return;
    mundial.mortos.add(j.canal);
    const presentesNaZona = daZona(j.canal, j.zona);
    const rank = [].concat(m.rank || []).map(r => ({ j: jog.get(String(r.id)), dano: Math.max(0, +r.dano || 0) })).filter(r => r.j && r.j.canal === j.canal && r.dano > 0).sort((a, b) => b.dano - a.dano);
    rank.forEach((r, i) => {
      const itens = [{ t: 'craw', n: i === 0 ? 150 : i < 3 ? 80 : 40 }, { t: 'pedras', n: i < 3 ? 8 : 4 }, { t: 'item', rar: i === 0 ? 5 : 4, n: 1 }];
      if (i === 0) itens.push({ t: 'pocaoRara', id: 'lendaria', n: 3 });
      const id = 'P' + Date.now().toString(36).toUpperCase() + i + crypto.randomBytes(2).toString('hex').toUpperCase();
      presentes[id] = { id, conta: r.j.conta, de: 'Chefe Mundial', itens, msg: `${i + 1}º em dano contra o Chefe Mundial`, criado: Date.now(), status: 'pendente', mundial: i + 1 };
      enviar(r.j, { t: 'mundialPremio', pos: i + 1, total: rank.length }); avisarConta(r.j.conta, { t: 'presente' });
    });
    gravarJSON(ARQ_PRESENTES, presentes);
    const podio = rank.slice(0, 3).map((r, i) => `${['🥇', '🥈', '🥉'][i]} ${r.j.nome}`).join('  ');
    for (const o of jog.values()) enviar(o, { t: 'anuncio', txt: `🌍 O Chefe Mundial caiu em ${j.canal}! ${podio}` });
    paraCanal(j.canal, { t: 'mundial', mundial: mundialInfo() });
    console.log(`[mundial] derrotado em ${j.canal}: ${rank.map(r => r.j.nome + '=' + Math.round(r.dano)).join(', ')} (${presentesNaZona.length} no mapa)`);
  }
  function avisarConta(conta, msg) { for (const j of jog.values()) if (j.conta === conta) enviar(j, msg); }
  function todosOnline() { return [...jog.values()].filter(j => j.conta && j.nome).map(j => ({ conta: j.conta, nome: j.nome, nivel: j.nivel, classe: j.classe, canal: j.canal, zona: j.zona })); }
  return { upgrade, resumoCanais, avisarConta, todosOnline, mundialInfo, iniciarMundial, avisarEvento };
})();
servidor.on('upgrade', (req, socket) => MP.upgrade(req, socket));

servidor.listen(PORTA, '0.0.0.0', () => {
  console.log('\n  🌘  ECLIPSE: PORTADORES DA AURORA — servidor iniciado\n');
  console.log(`  Neste computador:   http://localhost:${PORTA}`);
  for (const lista of Object.values(os.networkInterfaces())) for (const n of lista || []) if (n.family === 'IPv4' && !n.internal) console.log(`  Na sua rede local:  http://${n.address}:${PORTA}`);
  console.log(`\n  Saves e contas ficam em: ${DADOS}`);
  console.log('  Administrador do jogo: somente a conta Thelucks7');
  { const c = cfgPix(); console.log(`  Loja de Craw (PIX): ${c.accessToken ? 'Mercado Pago ATIVO ✔' : 'modo reserva (chave PIX, confirmação manual com ;pix)'} · config: ${ARQ_PIX_CFG}`); }
  console.log('  Para desligar: feche esta janela ou aperte Ctrl+C\n');
});
servidor.on('error', e => {
  if (e.code === 'EADDRINUSE') console.error(`\n  A porta ${PORTA} já está em uso. Feche o outro servidor ou use outra porta (ex.: PORTA=3000).\n`);
  else console.error(e);
  process.exit(1);
});
