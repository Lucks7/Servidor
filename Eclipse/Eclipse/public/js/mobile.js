'use strict';
/* =====================================================================
   VERSÃO CELULAR: controles de toque (analógico + botões), HUD compacto,
   tela cheia, aviso de "gire o celular" e toque longo = botão direito.
   Liga sozinho em celular/tablet. Para testar no PC: abra com ?celular=1
   ===================================================================== */
const MOBILE = (() => {
  const q = new URLSearchParams(location.search);
  const forcado = q.get('celular') === '1' || q.get('mobile') === '1';
  const desligado = q.get('celular') === '0';
  const nativo = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const toque = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 1;
  return { ativo: !desligado && (forcado || nativo || toque), nativo, forcado };
})();

function iniciarMobile() {
  if (!MOBILE.ativo) return;
  document.body.classList.add('mobile');
  G.eixo = { x: 0, y: 0 };
  // menos pixels por quadro: celulares têm tela de altíssima densidade
  G.opcoes.qualidade = G.opcoes.qualidade === 'alta' ? 'media' : G.opcoes.qualidade || 'media';

  /* escala das janelas: a tela do celular vira uma "tela virtual" de ~480px de altura */
  const escalar = () => { const mz = Math.max(0.55, Math.min(1, Math.min(innerHeight / 480, innerWidth / 900))); document.documentElement.style.setProperty('--mz', mz.toFixed(3)); };
  escalar(); addEventListener('resize', escalar); addEventListener('orientationchange', () => setTimeout(escalar, 300));

  /* ---------- camada de controles ---------- */
  const ui = document.createElement('div'); ui.id = 'controles-toque';
  ui.innerHTML = `
    <div id="mt-analogico"><div class="mt-base"></div><div class="mt-pino"></div></div>
    <button id="mt-interagir" class="mt-bt oculto">E</button>
    <button id="mt-chat" class="mt-mini" title="Chat">💬</button>`;
  document.body.appendChild(ui);
  const gire = document.createElement('div'); gire.id = 'gire-celular';
  gire.innerHTML = '<div class="gc-ico">📱</div><b>Gire o celular</b><span>O Eclipse é jogado com a tela deitada.</span>';
  document.body.appendChild(gire);

  /* ---------- analógico: aparece onde o polegar encosta (metade esquerda) ---------- */
  const an = $('mt-analogico'), pino = an.querySelector('.mt-pino'), R = 58;
  let dedoAn = null, ox = 0, oy = 0;
  const zonaAn = ev => ev.clientX < innerWidth * 0.45 && ev.clientY > innerHeight * 0.25;
  addEventListener('touchstart', ev => {
    SFX.init(); entrarTelaCheia();
    if (G.estado !== 'jogo' || G.janela || G.tour || dedoAn !== null) return;
    for (const t of ev.changedTouches) {
      if (!zonaAn(t) || t.target.closest('button, .slot-sk, #menu-botoes, #hud-retrato, #minimapa, #trilho-esq, #btn-passe-lateral, #janela, #chat, #tutorial')) continue;
      dedoAn = t.identifier; ox = t.clientX; oy = t.clientY;
      an.style.left = ox + 'px'; an.style.top = oy + 'px'; an.classList.add('on'); pino.style.transform = 'translate(-50%,-50%)';
      ev.preventDefault(); break;
    }
  }, { passive: false });
  addEventListener('touchmove', ev => {
    for (const t of ev.changedTouches) if (t.identifier === dedoAn) {
      let dx = t.clientX - ox, dy = t.clientY - oy; const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      pino.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      const m = Math.min(1, d / R); G.eixo.x = d > 8 ? dx / R : 0; G.eixo.y = d > 8 ? dy / R : 0; G.eixo.forca = m;
      ev.preventDefault();
    }
  }, { passive: false });
  const soltarAn = ev => { for (const t of ev.changedTouches) if (t.identifier === dedoAn) { dedoAn = null; G.eixo.x = G.eixo.y = 0; an.classList.remove('on'); } };
  addEventListener('touchend', soltarAn); addEventListener('touchcancel', soltarAn);

  /* ---------- botões: reaproveita os slots da barra de habilidades (com recarga e quantidades) ---------- */
  const segurar = (el, ini, fim) => {
    el.addEventListener('touchstart', ev => { ev.preventDefault(); ev.stopPropagation(); SFX.init(); el.classList.add('apertado'); ini && ini(); }, { passive: false });
    const sai = ev => { el.classList.remove('apertado'); fim && fim(); };
    el.addEventListener('touchend', sai); el.addEventListener('touchcancel', sai);
  };
  G.mobileMontar = () => {
    const sk = $('skills'); if (!sk) return;
    const cl = CLASSES[G.p.d.classe];
    sk.querySelectorAll('.slot-sk').forEach(el => { el.onclick = null; });
    const atk = $('sk-atk'); if (atk) segurar(atk, () => { G.toqueAtk = true; }, () => { G.toqueAtk = false; });
    cl.skills.forEach((id, i) => { const el = $('sk-' + id); if (el) { el.classList.add('m-s' + i); segurar(el, () => usarSkill(i)); } });
    const liga = (id, fn) => { const el = $('sk-' + id); if (el) segurar(el, fn); };
    liga('esquiva', () => esquivar()); liga('aurora', () => ativarAurora());
    liga('pvida', () => usarPocao('vida')); liga('pmana', () => usarPocao('mana')); liga('auto', () => alternarAuto());
  };
  segurar($('mt-interagir'), () => interagir());
  $('mt-chat').onclick = () => { if (MP.ativo) MP.abrirChat(); else notificarCurto('O chat funciona jogando online', '#a69eb6'); };

  /* ---------- toque longo = botão direito (menu de itens no inventário etc.) ---------- */
  let tl = null;
  addEventListener('touchstart', ev => {
    const t = ev.touches[0]; if (!t || !t.target.closest('#janela')) return;
    clearTimeout(tl); const alvo = t.target, x = t.clientX, y = t.clientY;
    tl = setTimeout(() => { alvo.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 })); tl = 'feito'; }, 480);
  }, { passive: true });
  addEventListener('touchmove', () => { if (tl !== 'feito') clearTimeout(tl); }, { passive: true });
  addEventListener('touchend', ev => { if (tl === 'feito') { ev.preventDefault(); } clearTimeout(tl); tl = null; }, { passive: false });

  /* app nativo (Android/iOS): esconde a barra de status e trata o botão "voltar" do Android */
  if (MOBILE.nativo) {
    const P = window.Capacitor.Plugins || {};
    try { P.StatusBar && P.StatusBar.hide(); } catch (e) { }
    try { P.App && P.App.addListener('backButton', () => { if (G.tour) fecharTour(true); else if (G.janela) fecharJanela(); else if (G.estado === 'jogo') abrirJanela('menu'); }); } catch (e) { }
    document.addEventListener('pause', () => { if (G.estado === 'jogo') salvar(true); });
  }

  /* textos dos tutoriais para toque */
  const T = (i, t) => { if (TUTORIAL[i]) TUTORIAL[i].txt = t; };
  T(0, 'Encoste o <b>polegar no lado esquerdo</b> da tela e arraste para andar');
  T(1, 'Segure o <b>botão grande de ataque</b> (canto direito) para atacar o <b>boneco de treino</b>. A mira é automática!');
  T(2, 'Toque no botão <b>💨</b> para uma <b>investida</b>: você fica invulnerável durante ela.');
  T(3, 'Toque em uma <b>habilidade</b> em volta do botão de ataque. Novas habilidades liberam com o nível.');
  T(4, 'A <b>seta dourada</b> aponta seu objetivo. Siga até o Oráculo Seren e toque no botão <b>💬</b> que aparece perto dele.');
  const TT = (titulo, txt) => { const s = TOUR.find(x => x.titulo === titulo); if (s) s.txt = txt; };
  TT('Bem-vindo ao Eclipse', 'O sol foi devorado e Lúmen é a última luz do mundo. Vou te mostrar <b>onde fica cada coisa</b> na tela.<br><br>Toque em <b>Próximo</b> para avançar ou em <b>Pular tutorial</b> se já conhece o jogo.');
  TT('Seu herói', 'Seu nome, classe e <b>nível</b>. Toque no retrato para ver o perfil.');
  TT('Ataque básico', '<b>Segure</b> este botão para atacar. A <b>mira é automática</b> no inimigo mais perto. O 3º golpe seguido é um golpe final mais forte.');
  TT('Habilidades', 'Toque para usar. A mira também é automática. Novas habilidades são liberadas conforme você sobe de nível.');
  TT('Investida', 'Joga o herói para frente e deixa você <b>invulnerável</b> durante o movimento. Tem 2 cargas: use para fugir das áreas vermelhas.');
  TT('Aurora', 'Enche enquanto você luta. Em <b>100%</b>, toque aqui para despertar a Aurora: 10 segundos de poder total.');
  TT('Poções', 'Toque para beber: vermelha cura a vida e azul recupera a mana.');
  TT('Ataque automático', 'Alterna: <b>desligado</b> → <b>ataque automático</b> → <b>ataque + habilidades automáticos</b>.');
  TT('Minimapa', 'Mostra a região ao seu redor. Toque nele para abrir o <b>mapa do mundo</b> e viajar.');
  TT('Menus', '🎒 Inventário · 👤 Personagem · ✨ Habilidades · 📜 Jornada · 🗺️ Mapa · 👥 Grupo · 🦅 Passe · ✦ Loja · ⚙️ Menu.<br>Conquistas, Bestiário e Contratos ficam no ⚙️ Menu.');
  TT('Ouro e Craw', '<b>Ouro</b> 🪙 compra itens e paga refinos na forja. <b>Craw</b> 💠 é a moeda especial da loja.');
  TT('Voltar à cidade', 'Toque aqui (parado) para voltar a Lúmen de qualquer lugar.');
  TT('Tudo pronto!', 'Agora é com você: <b>polegar esquerdo</b> anda, <b>botões da direita</b> lutam. Vou te acompanhar nos primeiros passos.<br><br>Para rever este tutorial: <b>⚙️ Menu → 📖 Rever tutorial</b>.');

  /* sem zoom por gesto nem rolagem da página */
  document.addEventListener('gesturestart', ev => ev.preventDefault());
  document.addEventListener('dblclick', ev => ev.preventDefault());
}

/* chamado a cada quadro: mira automática e botão de ataque */
function atualizarMobile() {
  if (!MOBILE.ativo || G.estado !== 'jogo' || !G.p) return;
  const p = G.p;
  // mira: inimigo mais próximo; sem inimigo, para onde o herói anda
  let alvo = null, md = 520;
  for (const e of G.inimigos) { if (e.morto || (e.def.ai === 'dummy' && G.zona.def.id !== 'vila')) continue; const d = U.dist(p.x, p.y, e.x, e.y); if (d < md) { md = d; alvo = e; } }
  if (alvo) { G.mouse.wx = alvo.x; G.mouse.wy = alvo.y - 20; }
  else if (G.eixo.x || G.eixo.y) { G.mouse.wx = p.x + G.eixo.x * 240; G.mouse.wy = p.y - 20 + G.eixo.y * 240; }
  else if (G.mouse.wx == null) { G.mouse.wx = p.x + 100; G.mouse.wy = p.y - 20; }
  G.usandoPad = true; // impede que o "mouse" sobrescreva a mira
  G.mouse.esq = !!G.toqueAtk && !G.janela;
  // botão de interagir só aparece perto de NPC/portal/cristal
  const bi = $('mt-interagir'), a = !G.janela && alvoInteracao();
  bi.classList.toggle('oculto', !a);
  if (a) bi.textContent = a.tipo === 'portal' ? '🌀' : a.it && a.it.id === 'cristal' ? '⛏' : '💬';
}

function entrarTelaCheia() {
  if (MOBILE.nativo || document.fullscreenElement || entrarTelaCheia.feito) return;
  entrarTelaCheia.feito = true;
  const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
  try { const r = f && f.call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { }
}

/* app instalável (PWA): funciona como app pela tela inicial do celular */
if ('serviceWorker' in navigator && !MOBILE.nativo && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}
