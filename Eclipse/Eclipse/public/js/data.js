'use strict';
/* =====================================================================
   ECLIPSE: PORTADORES DA AURORA — DADOS DO JOGO
   Tudo que é "conteúdo" fica aqui: classes, habilidades, inimigos,
   chefes, zonas, itens, missões. Para balancear, mexa neste arquivo.
   ===================================================================== */
const TILE = 48;
const NIVEL_MAX = 150;
const INV_TAM = 40;
const VERSAO_SAVE = 2;

const pct = v => Math.round(v * 100) + '%';

/* ---------------- RARIDADES ---------------- */
const RARIDADES = [
  { id: 'comum',    nome: 'Comum',    cor: '#c9c9c9', mult: 1.00, afixos: 0 },
  { id: 'incomum',  nome: 'Incomum',  cor: '#62d96b', mult: 1.12, afixos: 1 },
  { id: 'raro',     nome: 'Raro',     cor: '#4ea8ff', mult: 1.28, afixos: 2 },
  { id: 'epico',    nome: 'Épico',    cor: '#b866ff', mult: 1.48, afixos: 3 },
  { id: 'lendario', nome: 'Lendário', cor: '#ffa726', mult: 1.75, afixos: 4 },
  { id: 'sombrio',  nome: 'Sombrio',  cor: '#ff3d7f', mult: 2.10, afixos: 5 },
  { id: 'eclipse',  nome: 'Lua Nova', cor: '#cfe0ff', mult: 2.70, afixos: 6 }, // raridade máxima: só cai nas Terras do Eclipse (chefe: 5%)
];

const SLOTS = ['arma', 'elmo', 'peito', 'luvas', 'botas', 'amuleto', 'anel'];
const SLOT_NOMES = { arma: 'Arma', elmo: 'Elmo', peito: 'Armadura', luvas: 'Luvas', botas: 'Botas', amuleto: 'Amuleto', anel: 'Anel' };
const SLOT_ICONE = { arma: '⚔️', elmo: '⛑️', peito: '🛡️', luvas: '🧤', botas: '👢', amuleto: '📿', anel: '💍' };

/* ---------------- ARMAS ----------------
   dano × vel ≈ 1.0~1.1 (DPS equilibrado entre tipos) */
const ARMAS = {
  espada:  { nome: 'Espada',  icone: '🗡️', tipo: 'melee', alcance: 74, arco: 1.8, vel: 1.00, dano: 1.00, cor: '#cfd6e0',
    nomes: ['Espada Enferrujada', 'Espada Longa', 'Lâmina Gótica', 'Espada do Cruzado', 'Montante Rúnico', 'Lâmina do Crepúsculo'] },
  machado: { nome: 'Machado', icone: '🪓', tipo: 'melee', alcance: 80, arco: 2.3, vel: 0.75, dano: 1.40, cor: '#b8b0a8',
    nomes: ['Machadinha Gasta', 'Machado de Lenhador', 'Machado Pesado', 'Machado de Guerra', 'Machado Carniceiro', 'Machado Infernal'] },
  katana:  { nome: 'Katana',  icone: '⚔️', tipo: 'melee', alcance: 80, arco: 1.5, vel: 1.25, dano: 0.88, cor: '#e8eef5',
    nomes: ['Katana Lascada', 'Katana de Aço', 'Katana Samurai', 'Lâmina do Vento', 'Katana Espectral', 'Katana Dourada'] },
  adagas:  { nome: 'Adagas',  icone: '🔪', tipo: 'melee', alcance: 58, arco: 1.4, vel: 1.75, dano: 0.62, cor: '#d8d0e8',
    nomes: ['Adagas Cegas', 'Adagas de Ferro', 'Adagas Góticas', 'Presas Gêmeas', 'Adagas da Noite', 'Adagas do Eclipse'] },
  cajado:  { nome: 'Cajado',  icone: '🪄', tipo: 'proj', alcance: 560, vel: 0.95, dano: 1.05, projVel: 540, cor: '#a070ff',
    nomes: ['Cajado de Carvalho', 'Cajado do Aprendiz', 'Cajado Arcano', 'Cetro do Véu', 'Cajado Rúnico', 'Cajado Astral'] },
  arco:    { nome: 'Arco',    icone: '🏹', tipo: 'proj', alcance: 640, vel: 1.15, dano: 0.66, projVel: 780, cor: '#d9b26a',
    nomes: ['Arco Curto', 'Arco de Teixo', 'Arco Longo', 'Arco do Caçador', 'Arco Sombrio', 'Arco Celestial'] },
};

const ARMADURAS = {
  elmo:    { mult: 0.70, nomes: ['Capuz de Couro', 'Elmo de Ferro', 'Elmo Gótico', 'Elmo do Cruzado', 'Coroa Sombria', 'Elmo Celestial'] },
  peito:   { mult: 1.25, nomes: ['Túnica Gasta', 'Cota de Malha', 'Couraça Gótica', 'Armadura de Placas', 'Couraça do Véu', 'Armadura Celestial'] },
  luvas:   { mult: 0.50, nomes: ['Luvas de Couro', 'Manoplas de Ferro', 'Manoplas Góticas', 'Garras de Aço', 'Manoplas do Véu', 'Manoplas Celestiais'] },
  botas:   { mult: 0.55, nomes: ['Botas Gastas', 'Botas de Ferro', 'Grevas Góticas', 'Botas do Cruzado', 'Botas do Véu', 'Botas Celestiais'] },
  amuleto: { mult: 0, nomes: ['Amuleto de Osso', 'Pingente de Prata', 'Relicário Gótico', 'Amuleto Rúnico', 'Talismã do Véu', 'Medalhão Celestial'] },
  anel:    { mult: 0, nomes: ['Anel de Cobre', 'Anel de Prata', 'Anel Gótico', 'Anel Rúnico', 'Anel do Véu', 'Anel Celestial'] },
};

/* ---------------- AFIXOS ---------------- */
const AFIXOS = {
  for:       { nome: 'Força',            fmt: v => `+${v} Força`,                 gen: l => Math.round(1 + l * U.rand(0.35, 0.6)) },
  des:       { nome: 'Destreza',         fmt: v => `+${v} Destreza`,              gen: l => Math.round(1 + l * U.rand(0.35, 0.6)) },
  int:       { nome: 'Inteligência',     fmt: v => `+${v} Inteligência`,          gen: l => Math.round(1 + l * U.rand(0.35, 0.6)) },
  vit:       { nome: 'Vitalidade',       fmt: v => `+${v} Vitalidade`,            gen: l => Math.round(1 + l * U.rand(0.35, 0.6)) },
  vida:      { nome: 'Vida',             fmt: v => `+${v} Vida`,                  gen: l => Math.round(U.rand(6, 12) + l * U.rand(3, 5)) },
  mana:      { nome: 'Mana',             fmt: v => `+${v} Mana`,                  gen: l => Math.round(U.rand(4, 8) + l * U.rand(1.5, 2.5)) },
  armadura:  { nome: 'Armadura',         fmt: v => `+${v} Armadura`,              gen: l => Math.round(2 + l * U.rand(0.8, 1.3)) },
  danoPct:   { nome: 'Dano',             fmt: v => `+${pct(v)} Dano`,             gen: l => +(U.rand(0.03, 0.07) + l * 0.0015).toFixed(3) },
  critPct:   { nome: 'Chance Crítica',   fmt: v => `+${(v * 100).toFixed(1)}% Chance de Crítico`, gen: l => +(U.rand(0.01, 0.035) + l * 0.0004).toFixed(3) },
  critDano:  { nome: 'Dano Crítico',     fmt: v => `+${pct(v)} Dano Crítico`,     gen: l => +(U.rand(0.08, 0.2) + l * 0.003).toFixed(3) },
  velAtq:    { nome: 'Vel. de Ataque',   fmt: v => `+${pct(v)} Velocidade de Ataque`, gen: l => +(U.rand(0.03, 0.08) + l * 0.0008).toFixed(3) },
  velMov:    { nome: 'Vel. de Movimento',fmt: v => `+${pct(v)} Velocidade de Movimento`, gen: l => +U.rand(0.03, 0.08).toFixed(3) },
  rouboVida: { nome: 'Roubo de Vida',    fmt: v => `+${(v * 100).toFixed(1)}% Roubo de Vida`, gen: l => +U.rand(0.006, 0.025).toFixed(3) },
  regenVida: { nome: 'Regeneração',      fmt: v => `+${v} Vida/s`,                gen: l => +(0.5 + l * U.rand(0.1, 0.2)).toFixed(1) },
  cdr:       { nome: 'Recarga',          fmt: v => `-${pct(v)} Tempo de Recarga`, gen: l => +U.rand(0.02, 0.06).toFixed(3) },
  ouroPct:   { nome: 'Ouro',             fmt: v => `+${pct(v)} Ouro Encontrado`,  gen: l => +U.rand(0.05, 0.18).toFixed(3) },
  xpPct:     { nome: 'Experiência',      fmt: v => `+${pct(v)} Experiência`,      gen: l => +U.rand(0.03, 0.08).toFixed(3) },
};
const POOL_AFIXOS = {
  arma:    ['for', 'des', 'int', 'danoPct', 'critPct', 'critDano', 'velAtq', 'rouboVida', 'vida'],
  elmo:    ['vit', 'int', 'vida', 'mana', 'armadura', 'critPct', 'xpPct', 'regenVida'],
  peito:   ['vit', 'for', 'vida', 'armadura', 'regenVida', 'danoPct'],
  luvas:   ['for', 'des', 'critPct', 'velAtq', 'critDano', 'danoPct'],
  botas:   ['des', 'vit', 'velMov', 'vida', 'armadura', 'ouroPct'],
  amuleto: ['for', 'des', 'int', 'vit', 'danoPct', 'critDano', 'cdr', 'vida', 'mana', 'xpPct'],
  anel:    ['for', 'des', 'int', 'critPct', 'critDano', 'rouboVida', 'cdr', 'ouroPct', 'regenVida', 'mana'],
};

/* ---------------- ITENS ÚNICOS (Lendários / Sombrios) ---------------- */
const UNICOS = [
  { id: 'eclipse',        nome: 'Lâmina do Eclipse',            slot: 'arma',    tipo: 'katana',  efeito: 'ondaSombria',  fixos: [['danoPct', 0.25], ['critPct', 0.05]], desc: '20% de chance ao acertar de liberar uma onda sombria que atravessa inimigos (150% de dano).' },
  { id: 'carrasco',       nome: 'Machado do Carrasco Infernal', slot: 'arma',    tipo: 'machado', efeito: 'execucao',     fixos: [['for', 0], ['critDano', 0.3]], desc: 'Golpes em inimigos com menos de 25% de vida causam dano triplo.' },
  { id: 'runica',         nome: 'Espada Rúnica de Lúmen',    slot: 'arma',    tipo: 'espada',  efeito: 'runas',        fixos: [['vida', 0], ['danoPct', 0.2]], desc: 'A cada 4º ataque, dispara uma lâmina rúnica que atravessa todos os inimigos.' },
  { id: 'nyx',            nome: 'Presas Gêmeas de Nyx',         slot: 'arma',    tipo: 'adagas',  efeito: 'sangramento',  fixos: [['des', 0], ['velAtq', 0.12]], desc: 'Seus acertos causam sangramento (50% do dano ao longo de 3s), acumulando.' },
  { id: 'invocador',      nome: 'Cajado do Invocador',          slot: 'arma',    tipo: 'cajado',  efeito: 'orbesExtra',   fixos: [['int', 0], ['mana', 0]], desc: 'Ataques básicos disparam 2 orbes adicionais em leque.' },
  { id: 'luaSangrenta',   nome: 'Arco da Lua Sangrenta',        slot: 'arma',    tipo: 'arco',    efeito: 'ricochete',    fixos: [['des', 0], ['critPct', 0.05]], desc: 'Flechas ricocheteiam para mais 2 inimigos próximos.' },
  { id: 'coroaMalakar',   nome: 'Coroa do Rei-Ossada',          slot: 'elmo',    efeito: 'explosaoOssos', fixos: [['vit', 0], ['armadura', 0]], desc: 'Inimigos abatidos explodem em estilhaços de osso, causando 60% de dano em área.' },
  { id: 'egide',          nome: 'Égide do Farol',            slot: 'peito',   efeito: 'espinhos',     fixos: [['armadura', 0], ['vida', 0]], desc: 'Reflete 40% do dano corpo a corpo recebido ao atacante.' },
  { id: 'armaduraSombria',nome: 'Armadura Sombria',             slot: 'peito',   efeito: 'sombraViva',   fixos: [['vit', 0], ['danoPct', 0.1]], desc: 'Ao receber dano, 15% de chance de virar sombra e ficar invulnerável por 1s.' },
  { id: 'trovao',         nome: 'Manoplas do Trovão',           slot: 'luvas',   efeito: 'raioCadeia',   fixos: [['velAtq', 0.08], ['critPct', 0]], desc: '15% de chance ao acertar de lançar um raio que salta entre 4 inimigos.' },
  { id: 'andarilho',      nome: 'Botas do Andarilho do Véu',    slot: 'botas',   efeito: 'andarilho',    fixos: [['velMov', 0.12], ['des', 0]], desc: 'A esquiva recarrega 50% mais rápido e deixa um rastro de chamas sombrias.' },
  { id: 'coracaoYmir',    nome: 'Coração de Ymir',              slot: 'amuleto', efeito: 'congelar',     fixos: [['vit', 0], ['vida', 0]], desc: '10% de chance ao acertar de congelar o alvo por 1,5s.' },
  { id: 'cetroRaset',     nome: 'Cetro do Faraó Sem Nome',      slot: 'arma',    tipo: 'cajado',  efeito: 'orbesExtra',   fixos: [['int', 0], ['cdr', 0.1]], desc: 'Seus feitiços disparam orbes extras de areia viva que perseguem inimigos.' },
  { id: 'marteloIgnar',   nome: 'Martelo de Ignar',             slot: 'arma',    tipo: 'machado', efeito: 'execucao',     fixos: [['for', 0], ['danoPct', 0.35]], desc: 'Forjado no coração do mundo. Golpes em inimigos com menos de 25% de vida causam dano triplo.' },
  { id: 'manoplasThalassa', nome: 'Manoplas da Maré Abissal',   slot: 'luvas',   efeito: 'raioCadeia',   fixos: [['velAtq', 0.15], ['critDano', 0.4]], desc: 'Seus golpes liberam correntes de raio marinho que saltam entre inimigos.' },
  { id: 'arcoPrisma',     nome: 'Arco Prismático de Prismora',  slot: 'arma',    tipo: 'arco',    efeito: 'ricochete',    fixos: [['des', 0], ['critPct', 0.08]], desc: 'Cada flecha se parte em luz e ricocheteia entre inimigos próximos.' },
  { id: 'laminaFim',      nome: 'Lâmina do Fim, Devoradora de Sóis', slot: 'arma', tipo: 'katana', efeito: 'ondaSombria', fixos: [['danoPct', 0.45], ['critPct', 0.08]], desc: 'Arrancada do trono de Nihil. Libera ondas do vazio que atravessam tudo (150% de dano).' },
  { id: 'penaSerafim',    nome: 'Pena do Serafim',              slot: 'amuleto', efeito: 'renascer',     fixos: [['regenVida', 0], ['cdr', 0.06]], desc: 'Ao sofrer dano fatal, renasce com 40% de vida (1 vez a cada 120s).' },
  { id: 'sanguessuga',    nome: 'Anel da Sanguessuga',          slot: 'anel',    efeito: 'vampiro',      fixos: [['rouboVida', 0.02], ['for', 0]], desc: 'Cada abate restaura 4% da sua vida máxima.' },
  { id: 'olhoMorgrath',   nome: 'Olho de Morgrath',             slot: 'anel',    efeito: 'veneno',       fixos: [['int', 0], ['critDano', 0]], desc: 'Seus acertos envenenam (40% do dano ao longo de 3s).' },
];

/* ---------------- CLASSES ---------------- */
const CLASSES = {
  cavaleiro: {
    nome: { m: 'Guardião do Alvorecer', f: 'Guardiã do Alvorecer' }, icone: '🛡️',
    desc: 'Juramentado(a) da última luz. Avança no meio das hordas com aço pesado, muita vida e golpes em área.', perfil: { forca: 5, agilidade: 2, magia: 1, defesa: 5, dificuldade: 1 },
    papel: 'Corpo a corpo · Tanque', armas: ['espada', 'machado'], armaInicial: 'espada', primario: 'for',
    base: { for: 8, des: 4, int: 2, vit: 8 }, auto: { for: 3, des: 0, int: 0, vit: 2 },
    roupa: '#5d6270', roupa2: '#8a8f9c',
    skills: ['giro', 'investida', 'grito', 'terremoto'], passivas: ['peleFerro', 'sedeSangue', 'furia'],
  },
  ronin: {
    nome: { m: 'Lâmina Crepuscular', f: 'Lâmina Crepuscular' }, icone: '⚔️',
    desc: 'Duelista que dança entre luz e sombra. Velocidade extrema, cortes em sequência e críticos devastadores.', perfil: { forca: 3, agilidade: 5, magia: 2, defesa: 2, dificuldade: 3 },
    papel: 'Corpo a corpo · Velocidade', armas: ['katana', 'adagas'], armaInicial: 'katana', primario: 'des',
    base: { for: 5, des: 9, int: 2, vit: 6 }, auto: { for: 1, des: 3, int: 0, vit: 1 },
    roupa: '#2a2d3a', roupa2: '#4a5470',
    skills: ['corteLunar', 'laminas', 'veu', 'milCortes'], passivas: ['fio', 'fluxo', 'eco'],
  },
  arcanista: {
    nome: { m: 'Tecelão de Éter', f: 'Tecelã de Éter' }, icone: '🔮',
    desc: 'Tece fogo, gelo e relâmpago a partir do éter. Frágil, mas destrói multidões à distância.', perfil: { forca: 1, agilidade: 2, magia: 5, defesa: 1, dificuldade: 3 },
    papel: 'Distância · Magia em área', armas: ['cajado'], armaInicial: 'cajado', primario: 'int',
    base: { for: 2, des: 4, int: 10, vit: 6 }, auto: { for: 0, des: 1, int: 3, vit: 1 },
    roupa: '#3a2a5a', roupa2: '#6a4aa0',
    skills: ['bolaFogo', 'nova', 'corrente', 'meteoros'], passivas: ['mente', 'catalisador', 'barreira'],
  },
  cacador: {
    nome: { m: 'Patrulheiro Lunar', f: 'Patrulheira Lunar' }, icone: '🏹',
    desc: 'Atirador(a) guiado(a) pela lua. Armadilhas, chuvas de flechas e controle total do campo de batalha.', perfil: { forca: 2, agilidade: 4, magia: 2, defesa: 2, dificuldade: 2 },
    papel: 'Distância · Controle', armas: ['arco'], armaInicial: 'arco', primario: 'des',
    base: { for: 3, des: 10, int: 3, vit: 6 }, auto: { for: 0, des: 3, int: 1, vit: 1 },
    roupa: '#3a3a26', roupa2: '#5a5a3a',
    skills: ['perfurante', 'chuva', 'armadilha', 'tempestade'], passivas: ['olhoAguia', 'passosLeves', 'multiflecha'],
  },
};

/* ---------------- HABILIDADES ATIVAS (rank 1 a 5) ---------------- */
const SKILL_RANK_MAX = 15;
/* Despertar: nível 50 libera ranks até 10; Segundo Despertar (nível 100) libera habilidades ativas até 15 (passivas param no 10) */
const NIVEL_DESPERTAR = 50, NIVEL_DESPERTAR2 = 100;
function rankMax(d, passiva) { d = d || (typeof G !== 'undefined' && G.p && G.p.d); if (!d) return 5; if (d.nivel >= NIVEL_DESPERTAR2 && !passiva) return 15; return d.nivel >= NIVEL_DESPERTAR ? 10 : 5; }
const SKILLS = {
  // ---- Cavaleiro(a)
  giro: { nome: 'Giro da Ruína', icone: '🌀', nivel: 1, mana: 12, cd: r => 3.4 - 0.15 * r,
    val: r => ({ dano: 1.5 + 0.25 * (r - 1), raio: 110 + 6 * r }),
    desc: v => `Gira a arma num turbilhão de aço, causando ${pct(v.dano)} de dano a todos os inimigos num raio de ${v.raio}.` },
  investida: { nome: 'Investida', icone: '🐗', nivel: 3, mana: 15, cd: r => 7 - 0.4 * r,
    val: r => ({ dano: 1.3 + 0.2 * (r - 1), atordoa: 0.8 + 0.1 * r }),
    desc: v => `Avança na direção do cursor atropelando inimigos: ${pct(v.dano)} de dano e atordoa por ${v.atordoa.toFixed(1)}s. Fica invulnerável durante o avanço.` },
  grito: { nome: 'Grito de Guerra', icone: '📯', nivel: 6, mana: 20, cd: r => 20 - r,
    val: r => ({ bonus: 0.2 + 0.06 * (r - 1), dur: 8, cura: 0.08 + 0.02 * r }),
    desc: v => `Brado que restaura ${pct(v.cura)} da vida e concede +${pct(v.bonus)} de dano e armadura por ${v.dur}s.` },
  terremoto: { nome: 'Terremoto', icone: '🌋', nivel: 10, mana: 40, cd: r => 26 - r, ult: true,
    val: r => ({ dano: 2.2 + 0.4 * (r - 1), ondas: 3 + Math.floor(r / 2) }),
    desc: v => `Golpeia o chão gerando ${v.ondas} ondas de choque crescentes. Cada onda causa ${pct(v.dano)} de dano e atordoa.` },
  // ---- Ronin
  corteLunar: { nome: 'Corte Lunar', icone: '🌙', nivel: 1, mana: 10, cd: r => 4.2 - 0.2 * r,
    val: r => ({ dano: 1.4 + 0.22 * (r - 1), dist: 200 }),
    desc: v => `Atravessa o campo num corte espectral (${pct(v.dano)} de dano em tudo no caminho). Recarrega na hora se abater um inimigo.` },
  laminas: { nome: 'Tempestade de Lâminas', icone: '🌪️', nivel: 3, mana: 22, cd: r => 13 - 0.5 * r,
    val: r => ({ dano: 0.55 + 0.1 * (r - 1), qtd: 4 + Math.ceil(r / 2), dur: 5 }),
    desc: v => `Invoca ${v.qtd} lâminas espectrais que orbitam você por ${v.dur}s. Cada toque causa ${pct(v.dano)} de dano.` },
  veu: { nome: 'Véu Sombrio', icone: '👤', nivel: 6, mana: 18, cd: r => 16 - 0.8 * r,
    val: r => ({ dur: 1.5 + 0.25 * r, critBonus: 1 + 0.25 * r }),
    desc: v => `Some nas sombras por ${v.dur.toFixed(1)}s: invulnerável e +40% de velocidade. O próximo golpe é crítico com +${pct(v.critBonus)} de dano.` },
  milCortes: { nome: 'Mil Cortes', icone: '⚡', nivel: 10, mana: 45, cd: r => 26 - r, ult: true,
    val: r => ({ dano: 2.4 + 0.4 * (r - 1), alvos: 5 + r }),
    desc: v => `Teleporta-se entre até ${v.alvos} inimigos próximos, golpeando cada um com ${pct(v.dano)} de dano. Invulnerável durante a técnica.` },
  // ---- Arcanista
  bolaFogo: { nome: 'Bola de Fogo Necrótica', icone: '🔥', nivel: 1, mana: 9, cd: r => 0.9,
    val: r => ({ dano: 1.6 + 0.25 * (r - 1), raio: 70 + 5 * r }),
    desc: v => `Lança uma esfera de fogo que explode em área (raio ${v.raio}), causando ${pct(v.dano)} de dano e queimando os alvos.` },
  nova: { nome: 'Nova Glacial', icone: '❄️', nivel: 3, mana: 20, cd: r => 8 - 0.3 * r,
    val: r => ({ dano: 1.1 + 0.18 * (r - 1), raio: 170, cong: 1.2 + 0.15 * r }),
    desc: v => `Explosão de gelo ao seu redor: ${pct(v.dano)} de dano e congela inimigos por ${v.cong.toFixed(1)}s.` },
  corrente: { nome: 'Corrente de Raios', icone: '🌩️', nivel: 6, mana: 14, cd: r => 2.5,
    val: r => ({ dano: 1.25 + 0.2 * (r - 1), saltos: 3 + r }),
    desc: v => `Um raio salta entre ${v.saltos} inimigos, causando ${pct(v.dano)} de dano em cada.` },
  meteoros: { nome: 'Chuva de Meteoros', icone: '☄️', nivel: 10, mana: 60, cd: r => 28 - r, ult: true,
    val: r => ({ dano: 2.0 + 0.35 * (r - 1), qtd: 7 + r }),
    desc: v => `${v.qtd} meteoros caem na área do cursor. Cada um causa ${pct(v.dano)} de dano em área.` },
  // ---- Caçador(a)
  perfurante: { nome: 'Tiro Perfurante', icone: '🎯', nivel: 1, mana: 10, cd: r => 3 - 0.15 * r,
    val: r => ({ dano: 1.5 + 0.24 * (r - 1) }),
    desc: v => `Dispara uma flecha carregada que atravessa todos os inimigos, causando ${pct(v.dano)} de dano.` },
  chuva: { nome: 'Chuva de Flechas', icone: '🏹', nivel: 3, mana: 18, cd: r => 9 - 0.4 * r,
    val: r => ({ dano: 0.5 + 0.08 * (r - 1), raio: 130, ondas: 6 }),
    desc: v => `Flechas caem no cursor (raio ${v.raio}): ${v.ondas} ondas de ${pct(v.dano)} de dano que deixam os inimigos lentos.` },
  armadilha: { nome: 'Armadilha Sombria', icone: '🪤', nivel: 6, mana: 15, cd: r => 6 - 0.3 * r,
    val: r => ({ dano: 2.5 + 0.4 * (r - 1), raiz: 1.5 + 0.2 * r }),
    desc: v => `Arma uma armadilha no cursor (máx. 3). Explode ao contato causando ${pct(v.dano)} de dano em área e prendendo por ${v.raiz.toFixed(1)}s.` },
  tempestade: { nome: 'Tempestade de Flechas', icone: '🌠', nivel: 10, mana: 45, cd: r => 24 - r, ult: true,
    val: r => ({ dano: 0.7 + 0.12 * (r - 1), dur: 3 }),
    desc: v => `Por ${v.dur}s, dispara rajadas contínuas de 5 flechas na direção do cursor. Cada uma causa ${pct(v.dano)} de dano.` },
};

/* ---------------- PASSIVAS ---------------- */
const PASSIVA_NIVEIS = [2, 5, 8];
const PASSIVAS = {
  peleFerro:   { nome: 'Pele de Ferro',     icone: '🪨', desc: r => `+${8 * r}% de armadura e +${3 * r}% de vida máxima.` },
  sedeSangue:  { nome: 'Sede de Sangue',    icone: '🩸', desc: r => `+${r}% de roubo de vida.` },
  furia:       { nome: 'Fúria Inabalável',  icone: '😤', desc: r => `+${4 * r}% de dano. Abaixo de 40% de vida, o bônus dobra.` },
  fio:         { nome: 'Fio da Lâmina',     icone: '🔪', desc: r => `+${2 * r}% de chance de crítico.` },
  fluxo:       { nome: 'Fluxo do Vento',    icone: '🍃', desc: r => `+${5 * r}% de velocidade de ataque.` },
  eco:         { nome: 'Eco Espectral',     icone: '👻', desc: r => `${5 * r}% de chance de cada ataque básico golpear duas vezes.` },
  mente:       { nome: 'Mente Arcana',      icone: '🧠', desc: r => `+${10 * r}% de mana máxima e +${(0.6 * r).toFixed(1)} de mana/s.` },
  catalisador: { nome: 'Catalisador',       icone: '🔮', desc: r => `+${6 * r}% de dano de habilidades.` },
  barreira:    { nome: 'Barreira Arcana',   icone: '🔰', desc: r => `A cada 10s, ganha um escudo de ${5 * r}% da vida máxima.` },
  olhoAguia:   { nome: 'Olho de Águia',     icone: '🦅', desc: r => `+${10 * r}% de dano crítico.` },
  passosLeves: { nome: 'Passos Leves',      icone: '🪶', desc: r => `+${3 * r}% de velocidade de movimento e esquiva ${8 * r}% mais rápida.` },
  multiflecha: { nome: 'Multiflecha',       icone: '🎆', desc: r => `${8 * r}% de chance de ataques básicos dispararem 2 projéteis extras.` },
};

/* ---------------- APARÊNCIA ---------------- */
const PELES = ['#f6dcc6', '#f3d2b3', '#e6bb95', '#c99067', '#9a6644', '#6e4a32', '#4a3122', '#9a8aa8', '#b9c7c9', '#c9b0d9'];
const CABELOS = [
  { id: 'curto', nome: 'Curto' }, { id: 'longo', nome: 'Longo liso' }, { id: 'longoOndulado', nome: 'Longo ondulado' }, { id: 'rabo', nome: 'Rabo de cavalo' },
  { id: 'rabos', nome: 'Maria-chiquinha' }, { id: 'chanel', nome: 'Chanel' }, { id: 'trancas', nome: 'Tranças' }, { id: 'coque', nome: 'Coque' },
  { id: 'moicano', nome: 'Moicano' }, { id: 'undercut', nome: 'Undercut' }, { id: 'espetado', nome: 'Espetado' }, { id: 'raspado', nome: 'Raspado' },
];
const CORES_CABELO = ['#17110f', '#3b2618', '#6b4226', '#b07a3a', '#e0c58f', '#c8c8cc', '#8a1e1e', '#5a2a8a', '#2a4a8a', '#f0f0f6', '#2a8a7a', '#e06aa0'];
const CORES_CAPA = ['#6a1e2a', '#2a1a40', '#1e3a5a', '#24402a', '#3a3a3a', '#7a5a1a', '#5a1a5a', '#121212'];

/* ---------------- INIMIGOS ----------------
   ai: melee | ranged | flyer | charger | caster | summoner | phaser | slam | dummy */
const INIMIGOS = {
  boneco:        { nome: 'Boneco de Treino', forma: 'boneco', cor: '#8a6a40', hp: 999999, dano: 0, vel: 0, xp: 0, ai: 'dummy', raio: 18, alcance: 0, cd: 99 },
  // Floresta
  esqueleto:     { nome: 'Esqueleto Guerreiro', forma: 'esqueleto', cor: '#e6dfc8', arma: 'espada', hp: 30, dano: 7, vel: 92, xp: 10, ai: 'melee', alcance: 36, cd: 1.2, raio: 14 },
  esqArqueiro:   { nome: 'Esqueleto Arqueiro', forma: 'esqueleto', cor: '#d8cfb0', arma: 'arco', hp: 22, dano: 6, vel: 82, xp: 11, ai: 'ranged', alcance: 320, cd: 2.0, raio: 14, proj: { vel: 330, cor: '#d9c38a', tipo: 'flecha' } },
  morcego:       { nome: 'Morcego Sanguinário', forma: 'morcego', cor: '#4a2236', hp: 14, dano: 5, vel: 175, xp: 7, ai: 'flyer', alcance: 24, cd: 0.9, raio: 11, voa: true },
  lobo:          { nome: 'Lobo Sombrio', forma: 'lobo', cor: '#3b3b46', hp: 28, dano: 8, vel: 150, xp: 11, ai: 'melee', alcance: 32, cd: 1.0, raio: 15 },
  // Gelo
  esqueletoGelo: { nome: 'Esqueleto Congelado', forma: 'esqueleto', cor: '#bfe3ff', arma: 'machado', hp: 40, dano: 9, vel: 85, xp: 13, ai: 'melee', alcance: 40, cd: 1.3, raio: 15, efeito: 'lento' },
  loboGelo:      { nome: 'Lobo do Inverno', forma: 'lobo', cor: '#dfe8f2', hp: 34, dano: 9, vel: 160, xp: 12, ai: 'melee', alcance: 32, cd: 1.0, raio: 15 },
  espectroGelo:  { nome: 'Espectro Gélido', forma: 'espectro', cor: '#9fd8ff', hp: 26, dano: 8, vel: 95, xp: 13, ai: 'ranged', alcance: 300, cd: 2.2, raio: 14, voa: true, efeito: 'lento', proj: { vel: 300, cor: '#bfe8ff', tipo: 'gelo' } },
  golemGelo:     { nome: 'Golem de Gelo', forma: 'golem', cor: '#8fb8d8', hp: 90, dano: 14, vel: 60, xp: 26, ai: 'slam', alcance: 46, cd: 1.8, raio: 22 },
  // Pântano
  carnical:      { nome: 'Carniçal do Pântano', forma: 'carnical', cor: '#6b7a4a', hp: 44, dano: 10, vel: 120, xp: 14, ai: 'melee', alcance: 36, cd: 1.0, raio: 15, efeito: 'veneno' },
  sapo:          { nome: 'Sapo Pestilento', forma: 'sapo', cor: '#5f9a3a', hp: 32, dano: 8, vel: 80, xp: 13, ai: 'ranged', alcance: 280, cd: 2.0, raio: 15, efeito: 'veneno', proj: { vel: 280, cor: '#9be04a', tipo: 'veneno' } },
  bruxaLodo:     { nome: 'Bruxa do Lodo', forma: 'bruxa', cor: '#4a5a3a', cor2: '#9be04a', hp: 38, dano: 12, vel: 80, xp: 18, ai: 'caster', alcance: 340, cd: 2.6, raio: 15 },
  limo:          { nome: 'Limo Tóxico', forma: 'limo', cor: '#7fd04a', hp: 40, dano: 9, vel: 75, xp: 12, ai: 'melee', alcance: 30, cd: 1.1, raio: 16, divide: true },
  limoPequeno:   { nome: 'Limo Pequeno', forma: 'limo', cor: '#9fe06a', hp: 14, dano: 5, vel: 110, xp: 4, ai: 'melee', alcance: 24, cd: 0.9, raio: 10, escala: 0.6 },
  // Cripta
  cavaleiroMorto:{ nome: 'Cavaleiro Morto-Vivo', forma: 'cavaleiro', cor: '#5a6070', cor2: '#7a2a2a', hp: 75, dano: 15, vel: 85, xp: 20, ai: 'charger', alcance: 40, cd: 1.4, raio: 16 },
  necromante:    { nome: 'Necromante', forma: 'bruxa', cor: '#2e2040', cor2: '#b070ff', capuz: true, hp: 40, dano: 11, vel: 80, xp: 22, ai: 'summoner', alcance: 320, cd: 2.4, raio: 15, invoca: 'esqueleto', proj: { vel: 300, cor: '#b070ff', tipo: 'orbe' } },
  espectro:      { nome: 'Espectro da Cripta', forma: 'espectro', cor: '#b0a0ff', hp: 36, dano: 12, vel: 110, xp: 18, ai: 'phaser', alcance: 34, cd: 1.1, raio: 14, voa: true },
  guardaOssuario:{ nome: 'Guarda Ossuário', forma: 'esqueleto', cor: '#f0e6b0', arma: 'machado', hp: 60, dano: 14, vel: 90, xp: 18, ai: 'slam', alcance: 42, cd: 1.5, raio: 17, escala: 1.25 },
  // Além-Véu
  sombra:        { nome: 'Sombra Faminta', forma: 'espectro', cor: '#2a1238', cor2: '#ff3d7f', hp: 40, dano: 14, vel: 140, xp: 20, ai: 'phaser', alcance: 34, cd: 1.0, raio: 14, voa: true },
  demonio:       { nome: 'Demônio Menor', forma: 'demonio', cor: '#8a2020', cor2: '#ffb030', hp: 60, dano: 15, vel: 115, xp: 22, ai: 'melee', alcance: 38, cd: 1.1, raio: 16 },
  olhoVeu:       { nome: 'Olho do Véu', forma: 'olho', cor: '#a040ff', hp: 42, dano: 12, vel: 70, xp: 22, ai: 'ranged', alcance: 340, cd: 2.0, raio: 16, voa: true, leque: 3, proj: { vel: 320, cor: '#d080ff', tipo: 'orbe' } },
  cavaleiroVeu:  { nome: 'Cavaleiro do Véu', forma: 'cavaleiro', cor: '#3a1a50', cor2: '#c060ff', hp: 90, dano: 18, vel: 95, xp: 26, ai: 'charger', alcance: 40, cd: 1.3, raio: 17 },
  // Elísio
  guardiaoAureo: { nome: 'Guardião Áureo', forma: 'cavaleiro', cor: '#e8d08a', cor2: '#ffffff', hp: 95, dano: 18, vel: 95, xp: 28, ai: 'charger', alcance: 40, cd: 1.3, raio: 17 },
  querubim:      { nome: 'Querubim Corrompido', forma: 'anjo', cor: '#fff2c0', cor2: '#ff6a6a', hp: 45, dano: 13, vel: 165, xp: 22, ai: 'flyer', alcance: 28, cd: 0.9, raio: 13, voa: true, escala: 0.75 },
  sentinela:     { nome: 'Sentinela Prismática', forma: 'olho', cor: '#7ff7ff', hp: 50, dano: 14, vel: 60, xp: 26, ai: 'ranged', alcance: 360, cd: 1.8, raio: 16, voa: true, leque: 5, proj: { vel: 360, cor: '#bfffff', tipo: 'luz' } },
  // Dunas de Âmbar
  mumia:         { nome: 'Múmia Ancestral', forma: 'mumia', cor: '#d8c8a0', cor2: '#40e0a0', hp: 66, dano: 14, vel: 82, xp: 27, ai: 'melee', alcance: 36, cd: 1.2, raio: 15, efeito: 'lento' },
  escorpiao:     { nome: 'Escorpião Colossal', forma: 'escorpiao', cor: '#b0702a', cor2: '#9aff40', hp: 74, dano: 16, vel: 120, xp: 30, ai: 'charger', alcance: 40, cd: 1.3, raio: 18, efeito: 'veneno' },
  serpenteAreia: { nome: 'Serpente das Dunas', forma: 'serpente', cor: '#c8a050', cor2: '#ffe080', hp: 48, dano: 13, vel: 150, xp: 25, ai: 'melee', alcance: 34, cd: 1.0, raio: 14, efeito: 'veneno' },
  djinn:         { nome: 'Djinn Errante', forma: 'espectro', cor: '#ff9a3a', cor2: '#ffe080', hp: 45, dano: 14, vel: 100, xp: 28, ai: 'caster', alcance: 340, cd: 2.2, raio: 15, voa: true },
  // Forja Primordial
  golemMagma:    { nome: 'Titã de Magma', forma: 'golem', cor: '#4a2418', cor2: '#ff7a1a', hp: 99, dano: 19, vel: 62, xp: 36, ai: 'slam', alcance: 48, cd: 1.8, raio: 22 },
  caoInfernal:   { nome: 'Cão Infernal', forma: 'lobo', cor: '#5a1a10', cor2: '#ff7a1a', hp: 53, dano: 16, vel: 172, xp: 30, ai: 'melee', alcance: 32, cd: 0.9, raio: 15 },
  diabrete:      { nome: 'Diabrete Ígneo', forma: 'demonio', cor: '#c03a10', cor2: '#ffd040', hp: 40, dano: 13, vel: 155, xp: 28, ai: 'flyer', alcance: 28, cd: 0.9, raio: 13, voa: true, escala: 0.75 },
  olhoMagma:     { nome: 'Olho de Magma', forma: 'olho', cor: '#ff6a1a', hp: 48, dano: 14, vel: 60, xp: 32, ai: 'ranged', alcance: 360, cd: 2.0, raio: 16, voa: true, leque: 3, proj: { vel: 340, cor: '#ffb040', tipo: 'orbe' } },
  // Ruínas Afogadas de Thalassa
  naga:          { nome: 'Naga das Marés', forma: 'serpente', cor: '#2a8a8a', cor2: '#80ffe0', capuzCobra: true, hp: 55, dano: 15, vel: 115, xp: 34, ai: 'ranged', alcance: 320, cd: 2.0, raio: 16, proj: { vel: 320, cor: '#80ffe0', tipo: 'gelo' } },
  afogado:       { nome: 'Marinheiro Afogado', forma: 'carnical', cor: '#4a7a7a', hp: 67, dano: 16, vel: 115, xp: 34, ai: 'melee', alcance: 36, cd: 1.0, raio: 16, efeito: 'lento' },
  aguaViva:      { nome: 'Água-Viva Abissal', forma: 'limo', cor: '#80c8ff', hp: 43, dano: 13, vel: 95, xp: 30, ai: 'phaser', alcance: 30, cd: 1.1, raio: 15, voa: true },
  olhoAbissal:   { nome: 'Olho Abissal', forma: 'olho', cor: '#20b0c0', hp: 49, dano: 14, vel: 60, xp: 36, ai: 'ranged', alcance: 360, cd: 1.9, raio: 16, voa: true, leque: 5, proj: { vel: 330, cor: '#60f0ff', tipo: 'gelo' } },
  // Cavernas de Prisma
  golemCristal:  { nome: 'Golem de Prisma', forma: 'golem', cor: '#7ac8f0', cor2: '#ff80ff', hp: 99, dano: 18, vel: 60, xp: 40, ai: 'slam', alcance: 48, cd: 1.8, raio: 22 },
  cavaleiroCristal:{ nome: 'Cavaleiro Cristalino', forma: 'cavaleiro', cor: '#a0e0ff', cor2: '#ff90ff', hp: 82, dano: 18, vel: 100, xp: 40, ai: 'charger', alcance: 40, cd: 1.3, raio: 17 },
  espectroPrisma:{ nome: 'Eco Prismático', forma: 'espectro', cor: '#e0a0ff', cor2: '#80ffff', hp: 45, dano: 15, vel: 132, xp: 36, ai: 'phaser', alcance: 34, cd: 1.0, raio: 14, voa: true },
  sentinelaPrisma:{ nome: 'Olho Refrator', forma: 'olho', cor: '#c080ff', hp: 51, dano: 15, vel: 60, xp: 40, ai: 'ranged', alcance: 380, cd: 1.8, raio: 16, voa: true, leque: 5, proj: { vel: 370, cor: '#ff90ff', tipo: 'luz' } },
  // Trono do Vazio
  devorador:     { nome: 'Devorador de Estrelas', forma: 'demonio', cor: '#1e1e48', cor2: '#9fc8ff', hp: 75, dano: 18, vel: 120, xp: 44, ai: 'melee', alcance: 40, cd: 1.1, raio: 17 },
  arautoVazio:   { nome: 'Anjo do Vazio', forma: 'anjo', cor: '#2a2850', cor2: '#9fc8ff', hp: 49, dano: 17, vel: 105, xp: 44, ai: 'caster', alcance: 360, cd: 2.1, raio: 16, voa: true },
  olhoVazio:     { nome: 'Olho do Nada', forma: 'olho', cor: '#4050c0', hp: 45, dano: 16, vel: 65, xp: 44, ai: 'ranged', alcance: 380, cd: 1.8, raio: 16, voa: true, leque: 5, proj: { vel: 360, cor: '#9fc8ff', tipo: 'orbe' } },
  cavaleiroVazio:{ nome: 'Cavaleiro do Vazio', forma: 'cavaleiro', cor: '#1a1830', cor2: '#7fa0ff', hp: 84, dano: 20, vel: 100, xp: 48, ai: 'charger', alcance: 42, cd: 1.3, raio: 18 },
  sombraVazio:   { nome: 'Sombra Estelar', forma: 'espectro', cor: '#0e0c24', cor2: '#9fc8ff', hp: 41, dano: 17, vel: 150, xp: 40, ai: 'phaser', alcance: 34, cd: 1.0, raio: 14, voa: true },
  // ===== TERRAS DO ECLIPSE (dificuldade elevada) =====
  // Floresta Umbral
  loboUmbral:    { nome: 'Lobo Umbral', forma: 'lobo', cor: '#1e1018', cor2: '#ff3040', hp: 90, dano: 20, vel: 185, xp: 50, ai: 'melee', alcance: 32, cd: 0.8, raio: 15 },
  carnicalUmbral:{ nome: 'Carniçal Eclipsado', forma: 'carnical', cor: '#3a2a34', hp: 110, dano: 22, vel: 130, xp: 52, ai: 'melee', alcance: 36, cd: 0.9, raio: 16, efeito: 'veneno' },
  espectroUmbral:{ nome: 'Espectro Rubro', forma: 'espectro', cor: '#3a0a1e', cor2: '#ff3040', hp: 80, dano: 21, vel: 150, xp: 50, ai: 'phaser', alcance: 34, cd: 0.9, raio: 14, voa: true },
  morcegoUmbral: { nome: 'Morcego do Eclipse', forma: 'morcego', cor: '#2a0a14', hp: 55, dano: 17, vel: 200, xp: 40, ai: 'flyer', alcance: 24, cd: 0.7, raio: 12, voa: true },
  olhoUmbral:    { nome: 'Olho Sangrento', forma: 'olho', cor: '#ff3040', hp: 85, dano: 20, vel: 60, xp: 54, ai: 'ranged', alcance: 380, cd: 1.6, raio: 16, voa: true, leque: 5, proj: { vel: 380, cor: '#ff5060', tipo: 'orbe' } },
  // Cidadela Carmesim
  cavaleiroCarmesim:{ nome: 'Cavaleiro Carmesim', forma: 'cavaleiro', cor: '#3a0a14', cor2: '#ff3040', hp: 170, dano: 27, vel: 110, xp: 62, ai: 'charger', alcance: 42, cd: 1.1, raio: 18 },
  sacerdotisa:   { nome: 'Sacerdotisa de Sangue', forma: 'bruxa', cor: '#2a0a14', cor2: '#ff3040', capuz: true, hp: 110, dano: 24, vel: 90, xp: 64, ai: 'summoner', alcance: 360, cd: 2.0, raio: 15, invoca: 'morcegoUmbral', proj: { vel: 340, cor: '#ff3040', tipo: 'orbe' } },
  gargulaCarmesim:{ nome: 'Gárgula Carmesim', forma: 'demonio', cor: '#4a4048', cor2: '#ff3040', hp: 150, dano: 26, vel: 140, xp: 60, ai: 'melee', alcance: 40, cd: 1.0, raio: 17 },
  golemSangue:   { nome: 'Colosso de Sangue', forma: 'golem', cor: '#3a1418', cor2: '#ff3040', hp: 260, dano: 32, vel: 66, xp: 70, ai: 'slam', alcance: 50, cd: 1.6, raio: 23 },
  // Coração do Eclipse
  guardiaoEclipse:{ nome: 'Guardião do Sol Negro', forma: 'cavaleiro', cor: '#141008', cor2: '#ffd34a', hp: 220, dano: 32, vel: 115, xp: 80, ai: 'charger', alcance: 42, cd: 1.0, raio: 18 },
  anjoEclipse:   { nome: 'Serafim Eclipsado', forma: 'anjo', cor: '#1a140c', cor2: '#ffd34a', hp: 160, dano: 30, vel: 120, xp: 80, ai: 'caster', alcance: 380, cd: 1.7, raio: 16, voa: true },
  olhoEclipse:   { nome: 'Olho da Coroa Negra', forma: 'olho', cor: '#ffb020', hp: 140, dano: 28, vel: 70, xp: 76, ai: 'ranged', alcance: 400, cd: 1.5, raio: 16, voa: true, leque: 7, proj: { vel: 400, cor: '#ffd34a', tipo: 'luz' } },
  devoradorEclipse:{ nome: 'Devorador da Coroa', forma: 'demonio', cor: '#1a1208', cor2: '#ffd34a', hp: 200, dano: 33, vel: 140, xp: 78, ai: 'melee', alcance: 40, cd: 0.9, raio: 17 },
  golemEclipse:  { nome: 'Titã do Eclipse', forma: 'golem', cor: '#1a140c', cor2: '#ffd34a', hp: 320, dano: 38, vel: 70, xp: 90, ai: 'slam', alcance: 50, cd: 1.5, raio: 23 },
  // Ruínas Gêmeas de Solmara (sol e lua)
  cavaleiroSolar:{ nome: 'Paladino do Sol Gêmeo', forma: 'cavaleiro', cor: '#8a4a10', cor2: '#ffb030', hp: 240, dano: 34, vel: 118, xp: 100, ai: 'charger', alcance: 42, cd: 1.0, raio: 18 },
  magoLunar:     { nome: 'Oráculo da Lua Gêmea', forma: 'bruxa', cor: '#2a3a6a', cor2: '#9fd8ff', capuz: true, hp: 150, dano: 30, vel: 95, xp: 96, ai: 'caster', alcance: 380, cd: 1.6, raio: 15, efeito: 'lento' },
  loboGemeo:     { nome: 'Lobo Crepuscular', forma: 'lobo', cor: '#4a4a6a', cor2: '#ffb030', hp: 150, dano: 30, vel: 195, xp: 90, ai: 'melee', alcance: 32, cd: 0.75, raio: 15 },
  elementalDuplo:{ nome: 'Colosso Bipartido', forma: 'golem', cor: '#2a2440', cor2: '#80e0ff', hp: 360, dano: 40, vel: 72, xp: 110, ai: 'slam', alcance: 50, cd: 1.4, raio: 23 },
  olhoGemeo:     { nome: 'Olho do Equinócio', forma: 'olho', cor: '#ff9a40', hp: 170, dano: 31, vel: 70, xp: 96, ai: 'ranged', alcance: 400, cd: 1.4, raio: 16, voa: true, leque: 7, proj: { vel: 410, cor: '#9fd8ff', tipo: 'luz' } },
  // O Céu Partido (primordiais)
  arcanjoPartido:{ nome: 'Arcanjo Partido', forma: 'anjo', cor: '#e8e0ff', cor2: '#b070ff', hp: 210, dano: 36, vel: 130, xp: 120, ai: 'caster', alcance: 400, cd: 1.5, raio: 16, voa: true },
  sentinelaPrimordial:{ nome: 'Sentinela Primordial', forma: 'golem', cor: '#d8d0b8', cor2: '#ffd34a', hp: 420, dano: 44, vel: 75, xp: 130, ai: 'slam', alcance: 52, cd: 1.3, raio: 24 },
  devoradorNoite:{ nome: 'Devorador da Noite Eterna', forma: 'demonio', cor: '#241038', cor2: '#c080ff', hp: 260, dano: 40, vel: 150, xp: 120, ai: 'melee', alcance: 40, cd: 0.85, raio: 17 },
  cavaleiroPrimordial:{ nome: 'Cavaleiro do Primeiro Dia', forma: 'cavaleiro', cor: '#e8e0c8', cor2: '#b070ff', hp: 300, dano: 42, vel: 122, xp: 126, ai: 'charger', alcance: 42, cd: 0.95, raio: 18 },
  olhoPrimordial:{ nome: 'Olho que Tudo Viu', forma: 'olho', cor: '#b070ff', hp: 200, dano: 36, vel: 72, xp: 120, ai: 'ranged', alcance: 420, cd: 1.3, raio: 17, voa: true, leque: 9, proj: { vel: 420, cor: '#d8a0ff', tipo: 'orbe' } },
  // mecânica de chefe: selos que sustentam o escudo
  selo:          { nome: 'Selo do Eclipse', forma: 'selo', cor: '#ffd34a', hp: 120, dano: 0, vel: 0, xp: 0, ai: 'selo', alcance: 0, cd: 99, raio: 18 },
  anjoCaido:     { nome: 'Anjo Caído', forma: 'anjo', cor: '#8a7a98', cor2: '#ffd34a', hp: 60, dano: 17, vel: 100, xp: 28, ai: 'caster', alcance: 340, cd: 2.2, raio: 16, voa: true },
};

const PREFIXOS_ELITE = [
  { id: 'furioso',  nome: 'Furioso',  desc: 'Muito mais rápido' },
  { id: 'blindado', nome: 'Blindado', desc: 'Recebe 40% menos dano' },
  { id: 'voraz',    nome: 'Voraz',    desc: 'Cura ao causar dano' },
  { id: 'profano',  nome: 'Profano',  desc: 'Explode ao morrer' },
  { id: 'ancestral',nome: 'Ancestral',desc: 'Vida muito alta' },
  { id: 'gelido',   nome: 'Gélido',   desc: 'Ataques deixam você lento' },
];

/* ---------------- CHEFES ----------------
   padroes: anel | espiral | salva | investida | invocar | nova | pisao | pocas | teleporte | raios */
const CHEFES = {
  domador:  { nome: 'Kargrim, o Domador Sombrio', forma: 'domador', cor: '#2a2236', cor2: '#c060ff', escala: 1, hp: 1500, dano: 30, vel: 150, xp: 2500, raio: 44, vidas: 2,
              padroes: ['investida', 'nova', 'investida', 'invocar', 'anel'], invoca: 'loboUmbral', titulo: 'Montado no Alce Ancestral' },
  malakar:  { nome: 'Malakar, o Rei-Ossada', forma: 'esqueleto', arma: 'machado', coroa: true, cor: '#f2e8c8', escala: 2.3, hp: 650, dano: 14, vel: 85, xp: 500, raio: 32,
              padroes: ['invocar', 'anel', 'investida', 'nova'], invoca: 'esqueleto', unico: 'coroaMalakar', titulo: 'Guardião do Primeiro Fragmento' },
  ymir:     { nome: 'Ymir, o Colosso de Geada', forma: 'golem', cor: '#9ccbe8', escala: 2.2, hp: 1500, dano: 24, vel: 70, xp: 1200, raio: 40, efeito: 'lento',
              padroes: ['salva', 'nova', 'pisao', 'anel'], unico: 'coracaoYmir', titulo: 'Guardião do Segundo Fragmento', projCor: '#bfe8ff', projTipo: 'gelo' },
  morgrath: { nome: 'Morgrath, a Mãe do Lodo', forma: 'bruxa', cor: '#3d5030', cor2: '#9be04a', escala: 2.0, hp: 2200, dano: 28, vel: 90, xp: 2200, raio: 30, efeito: 'veneno',
              padroes: ['pocas', 'teleporte', 'salva', 'invocar'], invoca: 'limo', unico: 'olhoMorgrath', titulo: 'Guardiã do Terceiro Fragmento', projCor: '#9be04a', projTipo: 'veneno' },
  vharaxis: { nome: 'Vharaxis, o Lich do Eclipse', forma: 'bruxa', capuz: true, coroa: true, cor: '#20182c', cor2: '#7ff0ff', escala: 2.1, hp: 2900, dano: 32, vel: 85, xp: 3600, raio: 30,
              padroes: ['espiral', 'invocar', 'raios', 'teleporte', 'anel'], invoca: 'guardaOssuario', unico: 'egide', titulo: 'Guardião do Quarto Fragmento', projCor: '#7ff0ff', projTipo: 'orbe' },
  arauto:   { nome: 'O Arauto da Fenda', forma: 'demonio', cor: '#401060', cor2: '#ff3d7f', escala: 2.5, hp: 3600, dano: 38, vel: 100, xp: 5200, raio: 36,
              padroes: ['investida', 'espiral', 'pocas', 'salva', 'raios'], invoca: 'sombra', unico: 'armaduraSombria', titulo: 'Guardião do Quinto Fragmento', projCor: '#ff3d7f', projTipo: 'orbe' },
  serafim:  { nome: 'Solenne, o Serafim Partido', forma: 'anjo', cor: '#fff6d8', cor2: '#ffd34a', escala: 2.5, hp: 4400, dano: 42, vel: 110, xp: 8000, raio: 34,
              padroes: ['raios', 'espiral', 'anel', 'teleporte', 'salva', 'nova'], invoca: 'querubim', unico: 'penaSerafim', titulo: 'Coração do Sol Partido', projCor: '#fff0a0', projTipo: 'luz' },
  morrigan: { nome: 'Morrigan, a Rainha dos Corvos', forma: 'anjo', cor: '#1a0a14', cor2: '#ff3040', escala: 2.5, hp: 5200, dano: 50, vel: 120, xp: 50000, raio: 34, vidas: 5,
              padroes: ['espiral', 'salva', 'teleporte', 'invocar', 'raios', 'anel'], invoca: 'morcegoUmbral', unico: null, titulo: 'Primeira Senhora do Eclipse', projCor: '#ff3040', projTipo: 'orbe' },
  valdrak:  { nome: 'Valdrak, o Rei Carmesim', forma: 'cavaleiro', coroa: true, cor: '#3a0a14', cor2: '#ff3040', escala: 2.6, hp: 5800, dano: 56, vel: 115, xp: 70000, raio: 38, vidas: 5,
              padroes: ['investida', 'anel', 'salva', 'invocar', 'nova', 'pisao'], invoca: 'cavaleiroCarmesim', unico: null, titulo: 'Senhor da Cidadela de Sangue', projCor: '#ff3040', projTipo: 'orbe' },
  eclipsar: { nome: 'Eclipsar, o Sol Negro', forma: 'sol', cor: '#0c0a06', cor2: '#ffd34a', escala: 2.4, hp: 6600, dano: 62, vel: 100, xp: 100000, raio: 46, vidas: 5, voa: true,
              padroes: ['espiral', 'raios', 'nova', 'salva', 'anel', 'invocar', 'pocas', 'teleporte'], invoca: 'anjoEclipse', unico: null, titulo: 'O Eclipse Encarnado', projCor: '#ffd34a', projTipo: 'luz' },
  varkhos:  { nome: 'Varkhos, o Sol Devorador', forma: 'varkhos', cor: '#2a1830', cor2: '#ffb030', escala: 2.4, hp: 7000, dano: 64, vel: 105, xp: 120000, raio: 46, vidas: 5,
              padroes: ['investida', 'nova', 'salva', 'pisao', 'espiral', 'anel', 'invocar', 'raios'], invoca: 'anjoEclipse', unico: null, titulo: 'O Eclipse Que Caminha · Chefe Mundial', projCor: '#ffb030', projTipo: 'luz' },
  // ===== DUPLAS (2 chefes ao mesmo tempo; a partir de 3 vidas entram em FÚRIA com o dobro do dano base) =====
  solaris:  { nome: 'Solaris, o Irmão Ardente', forma: 'cavaleiro', coroa: true, cor: '#8a3a08', cor2: '#ffb030', escala: 2.5, hp: 6200, dano: 60, vel: 120, xp: 140000, raio: 36, vidas: 5, furia3: true,
              padroes: ['investida', 'nova', 'pisao', 'salva', 'anel'], invoca: 'cavaleiroSolar', unico: null, titulo: 'Gêmeos de Solmara', projCor: '#ffb030', projTipo: 'orbe', parceiro: 'selene' },
  selene:   { nome: 'Selene, a Irmã Gélida', forma: 'bruxa', coroa: true, cor: '#2a3a7a', cor2: '#9fd8ff', escala: 2.3, hp: 5600, dano: 56, vel: 105, xp: 140000, raio: 32, vidas: 5, furia3: true, efeito: 'lento',
              padroes: ['espiral', 'raios', 'teleporte', 'salva', 'invocar'], invoca: 'magoLunar', unico: null, titulo: 'Gêmeos de Solmara', projCor: '#9fd8ff', projTipo: 'gelo', parceiro: 'solaris' },
  aurion:   { nome: 'Aurion, o Pai da Luz', forma: 'anjo', coroa: true, cor: '#fff4d8', cor2: '#ffd34a', escala: 2.7, hp: 7200, dano: 66, vel: 125, xp: 200000, raio: 36, vidas: 5, furia3: true,
              padroes: ['raios', 'espiral', 'anel', 'nova', 'salva', 'investida'], invoca: 'arcanjoPartido', unico: null, titulo: 'Os Primordiais', projCor: '#ffd34a', projTipo: 'luz', parceiro: 'nyx' },
  nyx:      { nome: 'Nyx, a Mãe da Noite', forma: 'sol', cor: '#14081e', cor2: '#c080ff', escala: 2.6, hp: 7000, dano: 64, vel: 105, xp: 200000, raio: 44, vidas: 5, furia3: true, voa: true,
              padroes: ['espiral', 'pocas', 'teleporte', 'raios', 'invocar', 'anel'], invoca: 'devoradorNoite', unico: null, titulo: 'Os Primordiais', projCor: '#c080ff', projTipo: 'orbe', parceiro: 'aurion' },
  raset:    { nome: 'Ankh-Raset, o Faraó Sem Nome', forma: 'mumia', coroa: true, cor: '#e8d8a8', cor2: '#40e0a0', escala: 2.4, hp: 4500, dano: 42, vel: 95, xp: 11000, raio: 32, efeito: 'lento',
              padroes: ['invocar', 'pocas', 'espiral', 'investida', 'anel'], invoca: 'mumia', unico: 'cetroRaset', titulo: 'Senhor das Areias Eternas', projCor: '#40e0a0', projTipo: 'orbe' },
  ignar:    { nome: 'Ignar, o Forjador de Mundos', forma: 'golem', cor: '#3a1c14', cor2: '#ff7a1a', escala: 2.6, hp: 4800, dano: 44, vel: 75, xp: 14000, raio: 42,
              padroes: ['pisao', 'nova', 'salva', 'pocas', 'anel'], unico: 'marteloIgnar', titulo: 'Coração da Forja Primordial', projCor: '#ffb040', projTipo: 'orbe' },
  thalassor:{ nome: 'Thalassor, o Leviatã Afogado', forma: 'serpente', capuzCobra: true, coroa: true, cor: '#1a6a7a', cor2: '#60f0ff', escala: 2.7, hp: 5000, dano: 46, vel: 110, xp: 18000, raio: 38, efeito: 'lento',
              padroes: ['espiral', 'salva', 'pocas', 'investida', 'invocar'], invoca: 'naga', unico: 'manoplasThalassa', titulo: 'Rei das Marés Mortas', projCor: '#60f0ff', projTipo: 'gelo' },
  prismora: { nome: 'Prismora, a Rainha de Cristal', forma: 'bruxa', coroa: true, cor: '#b8e0ff', cor2: '#ff80ff', escala: 2.3, hp: 5200, dano: 48, vel: 100, xp: 23000, raio: 32,
              padroes: ['raios', 'espiral', 'teleporte', 'anel', 'nova', 'invocar'], invoca: 'espectroPrisma', unico: 'arcoPrisma', titulo: 'A Luz Partida em Mil', projCor: '#ff90ff', projTipo: 'luz' },
  nihil:    { nome: 'Nihil, o Devorador de Sóis', forma: 'demonio', coroa: true, cor: '#100e28', cor2: '#9fc8ff', escala: 3.0, hp: 6000, dano: 52, vel: 115, xp: 32000, raio: 44,
              padroes: ['investida', 'espiral', 'raios', 'nova', 'teleporte', 'invocar', 'salva', 'anel'], invoca: 'sombraVazio', unico: 'laminaFim', titulo: 'O Fim de Todas as Luzes', projCor: '#9fc8ff', projTipo: 'orbe' },
};

/* ---------------- ZONAS ---------------- */
const ZONAS = [
  { id: 'vila', nome: 'Lúmen, a Cidade-Farol', nivel: [1, 1], segura: true, chao: ['#34482a', '#3c5230', '#2f4226'], caminho: '#3e3a44', estilo: 'grama',
    escuridao: 0.05, ciclo: true, clima: null, vazio: '#0e140d', cor: '#d9b45a', desc: 'A última cidade iluminada. O Grande Farol guarda o que resta da Aurora.' },
  { id: 'floresta', nome: 'Bosque Sussurrante', nivel: [1, 8], chao: ['#1c2618', '#202b1b', '#1a2316'], caminho: '#3a3122', estilo: 'terra',
    decor: ['pinheiro', 'pinheiro', 'pinheiro', 'arvoreMorta', 'pedra', 'lapide', 'arbusto'], decals: ['grama', 'folhas', 'flores'], borda: 'pinheiro',
    densidade: 0.13, liquido: null, inimigos: ['esqueleto', 'esqueleto', 'esqArqueiro', 'morcego', 'lobo'], chefe: 'malakar',
    escuridao: 0.3, ciclo: true, clima: 'folhas', neblina: '#a0b8a0', tocha: true, vazio: '#070b06', cor: '#6ab86a', desc: 'Árvores que sussurram nomes esquecidos. Os mortos despertaram sob o eclipse.' },
  { id: 'gelo', nome: 'Picos de Geada Eterna', nivel: [8, 16], chao: ['#c3d0dd', '#b9c7d6', '#cdd8e3'], caminho: '#9eb0c2', estilo: 'neve',
    decor: ['pinheiroNeve', 'pinheiroNeve', 'cristalGelo', 'pedraNeve'], decals: ['neve', 'gelo', 'pegadas'], borda: 'pinheiroNeve',
    densidade: 0.11, liquido: { cor: '#5f8cb4', cor2: '#9cc4e4', lim: 0.68 }, inimigos: ['esqueletoGelo', 'loboGelo', 'espectroGelo', 'golemGelo'], chefe: 'ymir',
    escuridao: 0.12, ciclo: true, clima: 'neve', tocha: true, vazio: '#2a3442', cor: '#9cd0ff', desc: 'Ventos cortantes e criaturas forjadas no gelo eterno.' },
  { id: 'pantano', nome: 'Charco das Lamúrias', nivel: [16, 24], chao: ['#252d1e', '#29321f', '#20281b'], caminho: '#3b3424', estilo: 'lama',
    decor: ['arvorePantano', 'arvorePantano', 'cogumeloBrilho', 'junco', 'pedra'], decals: ['lama', 'junco', 'grama'], borda: 'arvorePantano',
    densidade: 0.11, liquido: { cor: '#1c3526', cor2: '#3d5e3a', lim: 0.6 }, inimigos: ['carnical', 'sapo', 'bruxaLodo', 'limo'], chefe: 'morgrath',
    escuridao: 0.45, ciclo: true, clima: 'chuva', neblina: '#9ab890', vazio: '#060a05', cor: '#7fd04a', desc: 'Águas que choram. Bruxas, carniçais e lodo vivo.' },
  { id: 'cripta', nome: 'Necrópole de Aldor', nivel: [24, 32], chao: ['#2a2730', '#2e2a34', '#27242c'], caminho: '#3e3844', estilo: 'pedra',
    decor: ['pilar', 'pilar', 'sarcofago', 'ossada', 'vela'], decals: ['rachadura', 'rachadura', 'sangue', 'ossos'], borda: 'parede',
    densidade: 0.09, liquido: null, inimigos: ['cavaleiroMorto', 'necromante', 'espectro', 'guardaOssuario'], chefe: 'vharaxis',
    escuridao: 0.72, ciclo: false, clima: 'poeira', neblina: '#7a6a9a', tocha: true, vazio: '#08060b', cor: '#b0a0ff', desc: 'Cidade dos reis antigos, engolida pela escuridão.' },
  { id: 'alemveu', nome: 'Fenda do Eclipse', nivel: [32, 40], chao: ['#1d1424', '#22182a', '#1a1220'], caminho: '#3a2648', estilo: 'cinza',
    decor: ['cristalVeu', 'ruina', 'arvoreMorta', 'cristalVeu'], decals: ['runa', 'rachadura', 'cinza'], borda: 'rochaVeu',
    densidade: 0.1, liquido: { cor: '#07040c', cor2: '#3a1060', lim: 0.64, abismo: true }, inimigos: ['sombra', 'demonio', 'olhoVeu', 'cavaleiroVeu'], chefe: 'arauto',
    escuridao: 0.5, ciclo: false, clima: 'brasas', neblina: '#8a40c0', vazio: '#040208', cor: '#c060ff', desc: 'A ferida aberta pelo eclipse. Demônios e sombras famintas.' },
  { id: 'elisio', nome: 'Coroa do Sol Partido', nivel: [40, 50], chao: ['#e8e2d0', '#efe8d6', '#e2dbc6'], caminho: '#d9c38a', estilo: 'marmore',
    decor: ['colunaDourada', 'cristalLuz', 'colunaDourada', 'arbustoLuz'], decals: ['ouro', 'flores', 'runaLuz'], borda: 'nuvem',
    densidade: 0.07, liquido: { cor: '#8fbbe8', cor2: '#ffffff', lim: 0.62, ceu: true }, inimigos: ['guardiaoAureo', 'querubim', 'sentinela', 'anjoCaido'], chefe: 'serafim',
    escuridao: 0, ciclo: false, clima: 'luz', vazio: '#a8c8ee', cor: '#ffe08a', desc: 'Ilhas flutuantes ao redor do sol partido. A luz aqui também julga.' },
  { id: 'deserto', nome: 'Dunas de Âmbar', nivel: [50, 60], chao: ['#c9a66c', '#d4b27a', '#bf9a60'], caminho: '#a88458', estilo: 'areia',
    decor: ['cacto', 'cacto', 'cacto', 'pedraDuna', 'pedraDuna', 'ossoGigante', 'obelisco'], decals: ['ondaAreia', 'ossos', 'ondaAreia'], borda: 'rochaDuna',
    densidade: 0.055, liquido: { cor: '#2f8ab0', cor2: '#a8ecff', lim: 0.74 }, inimigos: ['mumia', 'escorpiao', 'serpenteAreia', 'djinn'], chefe: 'raset',
    escuridao: 0.04, ciclo: true, clima: 'areia', neblina: '#e8c890', vazio: '#3a2a14', cor: '#e8b860', desc: 'Um mar de areia dourada onde faraós esquecidos ainda reinam.' },
  { id: 'vulcao', nome: 'Forja Primordial', nivel: [60, 70], chao: ['#2a2020', '#322624', '#241c1c'], caminho: '#4a3830', estilo: 'cinza',
    decor: ['rochaVulcanica', 'rochaVulcanica', 'fumarola', 'cristalBrasa', 'arvoreMorta'], decals: ['rachaduraLava', 'cinza', 'rachadura'], borda: 'basalto',
    densidade: 0.1, liquido: { cor: '#ff5a14', cor2: '#ffd060', lim: 0.63, lava: true }, inimigos: ['golemMagma', 'caoInfernal', 'diabrete', 'olhoMagma'], chefe: 'ignar',
    escuridao: 0.38, ciclo: false, clima: 'brasas', neblina: '#ff7a3a', vazio: '#0a0404', cor: '#ff7a2a', desc: 'Onde o mundo foi forjado. Rios de lava e titãs de magma.' },
  { id: 'abismo', nome: 'Ruínas Afogadas de Thalassa', nivel: [70, 80], chao: ['#1a3a44', '#1f4450', '#16343e'], caminho: '#3a6470', estilo: 'pedra',
    decor: ['coral', 'coral', 'alga', 'conchaGigante', 'pilar'], decals: ['bolhas', 'conchas', 'rachadura'], borda: 'coralParede',
    densidade: 0.1, liquido: { cor: '#082838', cor2: '#40d0e0', lim: 0.6 }, inimigos: ['naga', 'afogado', 'aguaViva', 'olhoAbissal'], chefe: 'thalassor',
    escuridao: 0.42, ciclo: false, clima: 'bolhas', neblina: '#40b0c0', vazio: '#020c12', cor: '#40d0e0', desc: 'Uma cidade engolida pelo mar. As marés guardam segredos — e dentes.' },
  { id: 'cristal', nome: 'Cavernas de Prisma', nivel: [80, 90], chao: ['#1e1a30', '#251f3a', '#1a1628'], caminho: '#3e3460', estilo: 'cinza',
    decor: ['cristalPrisma', 'cristalPrisma', 'estalagmite', 'cogumeloGigante'], decals: ['brilhoPrisma', 'rachadura', 'brilhoPrisma'], borda: 'paredeCristal',
    densidade: 0.1, liquido: { cor: '#100a22', cor2: '#80f0ff', lim: 0.66, abismo: true }, inimigos: ['golemCristal', 'cavaleiroCristal', 'espectroPrisma', 'sentinelaPrisma'], chefe: 'prismora',
    escuridao: 0.6, ciclo: false, clima: 'prisma', neblina: '#a080ff', vazio: '#06040c', cor: '#c090ff', desc: 'Cavernas vivas de cristal que cantam. A luz aqui se parte em mil cores.' },
  { id: 'vazio', nome: 'Trono do Vazio', nivel: [90, 100], chao: ['#0e0b1a', '#120e20', '#0b0916'], caminho: '#2c2650', estilo: 'cinza',
    decor: ['monolito', 'monolito', 'fragmentoEstrela', 'ruina', 'cristalVeu'], decals: ['runaVazio', 'rachadura', 'estrelaChao'], borda: 'obsidiana',
    densidade: 0.08, liquido: { cor: '#03020c', cor2: '#9fc8ff', lim: 0.6, abismo: true, estrelas: true }, inimigos: ['devorador', 'arautoVazio', 'olhoVazio', 'cavaleiroVazio', 'sombraVazio'], chefe: 'nihil',
    escuridao: 0.55, ciclo: false, clima: 'estrelas', neblina: '#6050c0', vazio: '#000000', cor: '#9fb8ff', desc: 'O fim do mundo e o começo do nada. Nihil espera no trono, faminto por sóis.' },
  // ===== TERRAS DO ECLIPSE: fim de jogo, monstros muito mais fortes e raridade Eclipse =====
  { id: 'umbral', nome: 'Floresta Umbral', nivel: [100, 110], eclipse: 1, poder: { hp: 1.7, dano: 1.35 }, eliteChance: 0.22, pacoteExtra: 1,
    chao: ['#161014', '#1a1218', '#120c10'], caminho: '#2e1a22', estilo: 'terra',
    decor: ['arvoreUmbral', 'arvoreUmbral', 'arvoreUmbral', 'arvoreMorta', 'lapide', 'cristalSangue'], decals: ['sangue', 'folhas', 'rachadura'], borda: 'arvoreUmbral',
    densidade: 0.12, liquido: { cor: '#3a0a12', cor2: '#ff3040', lim: 0.68 }, inimigos: ['loboUmbral', 'carnicalUmbral', 'espectroUmbral', 'morcegoUmbral', 'olhoUmbral'], chefe: 'morrigan',
    escuridao: 0.55, ciclo: false, clima: 'brasas', neblina: '#ff3040', vazio: '#050203', cor: '#ff5060', desc: 'A primeira terra tocada pelo Eclipse. Tudo aqui está faminto — e muito mais forte.' },
  { id: 'carmesim', nome: 'Cidadela Carmesim', nivel: [110, 120], eclipse: 2, poder: { hp: 2.4, dano: 1.65 }, eliteChance: 0.28, pacoteExtra: 2,
    chao: ['#2a1418', '#30181e', '#241016'], caminho: '#4a2028', estilo: 'pedra',
    decor: ['pilar', 'pilar', 'vela', 'sarcofago', 'cristalSangue', 'estandarte'], decals: ['sangue', 'rachadura', 'sangue'], borda: 'parede',
    densidade: 0.09, liquido: { cor: '#4a0a14', cor2: '#ff3040', lim: 0.64 }, inimigos: ['cavaleiroCarmesim', 'sacerdotisa', 'gargulaCarmesim', 'golemSangue'], chefe: 'valdrak',
    escuridao: 0.62, ciclo: false, clima: 'poeira', neblina: '#c02030', tocha: true, vazio: '#060203', cor: '#ff3040', desc: 'O castelo onde o sangue nunca seca. Cavaleiros imortais guardam o Rei Carmesim.' },
  { id: 'coracao', nome: 'Coração do Eclipse', nivel: [120, 130], eclipse: 3, poder: { hp: 3.3, dano: 2.0 }, eliteChance: 0.35, pacoteExtra: 3,
    chao: ['#100c08', '#14100a', '#0c0906'], caminho: '#3a2e14', estilo: 'marmore',
    decor: ['pilarEclipse', 'pilarEclipse', 'monolito', 'cristalBrasa', 'fragmentoEstrela'], decals: ['ouro', 'runaLuz', 'rachadura'], borda: 'obsidiana',
    densidade: 0.08, liquido: { cor: '#000000', cor2: '#ffd34a', lim: 0.62, abismo: true, estrelas: true }, inimigos: ['guardiaoEclipse', 'anjoEclipse', 'olhoEclipse', 'devoradorEclipse', 'golemEclipse'], chefe: 'eclipsar',
    escuridao: 0.5, ciclo: false, clima: 'luz', neblina: '#ffb030', vazio: '#000000', cor: '#ffd34a', desc: 'O sol negro pulsa no centro do mundo. Só os mais fortes voltam daqui.' },
  // ===== Mundos finais: DOIS chefes por arena =====
  { id: 'solmara', nome: 'Ruínas Gêmeas de Solmara', nivel: [130, 140], eclipse: 4, poder: { hp: 4.2, dano: 2.3 }, eliteChance: 0.4, pacoteExtra: 3,
    chao: ['#2a2230', '#30263a', '#241e2a'], caminho: '#5a4a5a', estilo: 'marmore',
    decor: ['cristalBrasa', 'cristalGelo', 'pilar', 'ruina', 'cristalBrasa', 'cristalGelo'], decals: ['ouro', 'gelo', 'runaLuz'], borda: 'obsidiana',
    densidade: 0.09, liquido: { cor: '#0a0814', cor2: '#ffb030', lim: 0.62, abismo: true }, inimigos: ['cavaleiroSolar', 'magoLunar', 'loboGemeo', 'elementalDuplo', 'olhoGemeo'], chefe: 'solaris', chefe2: 'selene',
    escuridao: 0.45, ciclo: true, clima: 'neve', neblina: '#ffb030', vazio: '#04030a', cor: '#ffb030', desc: 'Onde o sol e a lua nasceram irmãos. Os Gêmeos lutam juntos — e não perdoam.' },
  { id: 'ceu', nome: 'O Céu Partido', nivel: [140, 150], eclipse: 5, poder: { hp: 5.2, dano: 2.6 }, eliteChance: 0.45, pacoteExtra: 4,
    chao: ['#e8e2f0', '#efe8f6', '#ddd6e8'], caminho: '#b8a8d8', estilo: 'marmore',
    decor: ['colunaDourada', 'cristalPrisma', 'colunaDourada', 'monolito', 'fragmentoEstrela'], decals: ['runaLuz', 'ouro', 'rachadura'], borda: 'nuvem',
    densidade: 0.07, liquido: { cor: '#0a0614', cor2: '#c080ff', lim: 0.6, abismo: true, estrelas: true }, inimigos: ['arcanjoPartido', 'sentinelaPrimordial', 'devoradorNoite', 'cavaleiroPrimordial', 'olhoPrimordial'], chefe: 'aurion', chefe2: 'nyx',
    escuridao: 0.1, ciclo: false, clima: 'prisma', neblina: '#c080ff', vazio: '#0a0614', cor: '#d8a0ff', desc: 'O topo do mundo, rachado ao meio. Aurion e Nyx, os Primordiais, guardam o fim de tudo.' },
];
const ZONA = id => id === 'mina' || (typeof id === 'string' && id.startsWith('mina:')) ? MINA_DEF : (id === 'torre' || (typeof id === 'string' && id.startsWith('torre:'))) ? TORRE_DEF : (id === 'prova' || (typeof id === 'string' && id.startsWith('prova:'))) ? PROVA_DEF : ZONAS.find(z => z.id === id);

/* ===================== TORRE DOS DESAFIOS ===================== */
const TORRE_ANDARES = 100;
const TORRE_DEF = { id: 'torre', nome: 'Torre dos Desafios', torre: true, nivel: [1, 160], chao: ['#24202c', '#2a2532', '#201c28'], caminho: '#3a3248', estilo: 'pedra',
  decor: ['pilar'], decals: ['runa', 'rachadura', 'sangue'], borda: 'parede', densidade: 0, liquido: null, inimigos: [], chefe: null,
  escuridao: 0.5, ciclo: false, clima: 'poeira', neblina: '#a070ff', vazio: '#06040c', cor: '#c090ff', tocha: true, desc: 'Cada andar guarda um chefe mais forte que o anterior.' };
const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V'];
const TORRE_NIVEL_MIN = 70; // nível mínimo para entrar na Torre
const BILHETES_INICIAIS = 3;   // todo personagem começa com 3 bilhetes
// mecânicas por faixa de andares: vida1 = mecânica desde o início, vida2 = mecânica ao perder a 1ª vida
function mecTorre(n) {
  return { vida1: n >= 70 ? 'selos' : n >= 40 ? 'luz' : null,
           vida2: n >= 80 ? 'furia+selos' : n >= 60 ? 'furia' : n >= 40 ? 'selos+luz' : n >= 20 ? 'selos' : 'luz' };
}
const NOME_MEC = { luz: 'Eclipse Total (círculos de luz)', selos: 'Selos de escudo', 'selos+luz': 'Selos + Eclipse Total', furia: 'Fúria (ataques rápidos + Eclipse)', 'furia+selos': 'Fúria + Selos + Eclipse' };
function infoAndar(n) {
  const roster = ZONAS.filter(z => z.chefe).map(z => z.chefe);
  const grande = n % 10 === 0;
  const chefes = n === 50 ? ['solaris', 'selene'] : n === 100 ? ['aurion', 'nyx'] : [roster[(n - 1) % roster.length]];
  const nivel = Math.min(160, Math.round(70 + n * 0.9));
  return { n, chefes, grande, nivel, vidas: 2, mec: mecTorre(n),
    hp: 1.8 + n * 0.025 + (grande ? 0.4 : 0), dano: 2.2 + n * 0.015 + (grande ? 0.2 : 0), recomendado: Math.min(150, Math.max(TORRE_NIVEL_MIN, nivel - 2)) };
}
/* ---------- Poções raras (só caem na Torre) ---------- */
const POCOES_RARAS = [ // da mais forte para a mais fraca: Q usa sempre a melhor que você tiver
  { id: 'lendaria', nome: 'Poção Lendária', cor: '#ff9a2e', vida: 1.0, mana: 0.8, regen: true },
  { id: 'epica', nome: 'Poção Épica', cor: '#b46bff', vida: 0.85, mana: 0.6 },
  { id: 'rara', nome: 'Poção Rara', cor: '#4aa8ff', vida: 0.7, mana: 0.45 },
  { id: 'incomum', nome: 'Poção Incomum', cor: '#5fd35f', vida: 0.55, mana: 0.3 },
];
/* ---------- Refino (+1 a +12) com Pedras de Refino ---------- */
const REF_MAX = 12;
const REF_CUSTO = [10, 12, 15, 18, 22, 27, 33, 40, 48, 58, 70, 85];         // pedras para ir do nível i ao i+1
const REF_CHANCE = [1, 1, 1, 1, 1, 0.75, 0.65, 0.55, 0.45, 0.35, 0.25, 0.15]; // chance de sucesso do nível i ao i+1
const REF_BONUS = [0, 0.04, 0.08, 0.12, 0.17, 0.22, 0.30, 0.38, 0.47, 0.57, 0.70, 0.85, 1.0]; // bônus nos atributos base
const refQuebra = alvo => alvo >= 11;  // +11 e +12: falha pode destruir o item (o Pergaminho de Blindagem protege)
const refRisco = alvo => alvo >= 6;    // a partir do +6: pode falhar (perde as pedras)
/* ---------- Encantamentos (caem na Torre) ---------- */
const ENCANTAMENTOS = {
  furia:      { nome: 'Fúria',      icone: '🔥', s: 'danoPct',   v: [0.04, 0.07, 0.10, 0.14, 0.18] },
  precisao:   { nome: 'Precisão',   icone: '🎯', s: 'critPct',   v: [0.02, 0.03, 0.04, 0.05, 0.06] },
  ruina:      { nome: 'Ruína',      icone: '💀', s: 'critDano',  v: [0.10, 0.16, 0.22, 0.30, 0.40] },
  celeridade: { nome: 'Celeridade', icone: '⚡', s: 'velAtq',    v: [0.04, 0.06, 0.08, 0.10, 0.13] },
  sangue:     { nome: 'Sangue',     icone: '🩸', s: 'rouboVida', v: [0.01, 0.015, 0.02, 0.03, 0.04] },
  eco:        { nome: 'Eco Arcano', icone: '🌀', s: 'cdr',       v: [0.03, 0.05, 0.07, 0.09, 0.12] },
};

/* ---------------- MISSÕES PRINCIPAIS ---------------- */
const MISSOES = [
  { id: 'm1',  nome: 'O Despertar', desc: 'Você acordou em Lúmen com um fragmento de luz no peito. Fale com o Oráculo Seren, aos pés do Grande Farol.', obj: { tipo: 'falar', alvo: 'elora' }, rec: { xp: 40, ouro: 30, pocoes: 2 } },
  { id: 'm2',  nome: 'A Forja de Brunna', desc: 'A ferreira Brunna tem uma arma para você. Vá até a forja (siga a seta dourada) e aperte E.', obj: { tipo: 'falar', alvo: 'gargula' }, rec: { xp: 50, item: { slot: 'arma', rar: 1 } } },
  { id: 'm3',  nome: 'Arma em Punho', desc: 'Abra o Inventário (tecla I) e clique na arma nova para equipá-la.', obj: { tipo: 'equipar' }, rec: { xp: 60, ouro: 40 } },
  { id: 'm4',  nome: 'Sussurros no Bosque', desc: 'Atravesse o Portal (ou o portão leste) até o Bosque Sussurrante e destrua 12 esqueletos.', obj: { tipo: 'matar', zona: 'floresta', alvos: ['esqueleto', 'esqArqueiro'], qtd: 12 }, rec: { xp: 300, ouro: 120 } },
  { id: 'm5',  nome: 'O Primeiro Fragmento', desc: 'Siga a trilha até o fundo do bosque e derrote Malakar, o Rei-Ossada.', obj: { tipo: 'chefe', alvo: 'malakar' }, rec: { xp: 700, ouro: 300, item: { slot: null, rar: 3 } } },
  { id: 'm6',  nome: 'Geada Eterna', desc: 'Viaje aos Picos de Geada Eterna e abata 20 criaturas.', obj: { tipo: 'matar', zona: 'gelo', qtd: 20 }, rec: { xp: 1600, ouro: 400 } },
  { id: 'm7',  nome: 'O Colosso de Geada', desc: 'Derrote Ymir no topo dos Picos e recupere o segundo fragmento.', obj: { tipo: 'chefe', alvo: 'ymir' }, rec: { xp: 3000, ouro: 800, item: { slot: null, rar: 3 } } },
  { id: 'm8',  nome: 'Águas que Choram', desc: 'Abata 25 criaturas no Charco das Lamúrias.', obj: { tipo: 'matar', zona: 'pantano', qtd: 25 }, rec: { xp: 5000, ouro: 900 } },
  { id: 'm9',  nome: 'A Mãe do Lodo', desc: 'Derrote Morgrath no coração do charco.', obj: { tipo: 'chefe', alvo: 'morgrath' }, rec: { xp: 8000, ouro: 1600, item: { slot: null, rar: 4 } } },
  { id: 'm10', nome: 'A Cidade dos Reis', desc: 'Abata 30 mortos-vivos na Necrópole de Aldor.', obj: { tipo: 'matar', zona: 'cripta', qtd: 30 }, rec: { xp: 11000, ouro: 2000 } },
  { id: 'm11', nome: 'O Lich do Eclipse', desc: 'Destrua Vharaxis e liberte o quarto fragmento.', obj: { tipo: 'chefe', alvo: 'vharaxis' }, rec: { xp: 16000, ouro: 3200, item: { slot: null, rar: 4 } } },
  { id: 'm12', nome: 'A Ferida no Céu', desc: 'Abata 30 criaturas na Fenda do Eclipse.', obj: { tipo: 'matar', zona: 'alemveu', qtd: 30 }, rec: { xp: 20000, ouro: 4000 } },
  { id: 'm13', nome: 'A Voz da Fenda', desc: 'Silencie o Arauto da Fenda.', obj: { tipo: 'chefe', alvo: 'arauto' }, rec: { xp: 28000, ouro: 6000, item: { slot: null, rar: 4 } } },
  { id: 'm14', nome: 'A Coroa do Sol', desc: 'Abata 30 seres celestiais na Coroa do Sol Partido.', obj: { tipo: 'matar', zona: 'elisio', qtd: 30 }, rec: { xp: 34000, ouro: 8000 } },
  { id: 'm15', nome: 'Aurora Restaurada', desc: 'Enfrente Solenne, o Serafim Partido, e reacenda o sol.', obj: { tipo: 'chefe', alvo: 'serafim' }, rec: { xp: 50000, ouro: 15000, item: { slot: null, rar: 5 } } },
  { id: 'm16', nome: 'Além do Sol', desc: 'Com a Aurora acesa, um portal se abriu para terras nunca vistas. Abata 35 criaturas nas Dunas de Âmbar.', obj: { tipo: 'matar', zona: 'deserto', qtd: 35 }, rec: { xp: 60000, ouro: 10000 } },
  { id: 'm17', nome: 'O Faraó Sem Nome', desc: 'Derrote Ankh-Raset no templo enterrado das dunas.', obj: { tipo: 'chefe', alvo: 'raset' }, rec: { xp: 90000, ouro: 16000, item: { slot: null, rar: 4 } } },
  { id: 'm18', nome: 'O Coração do Mundo', desc: 'Abata 40 criaturas na Forja Primordial.', obj: { tipo: 'matar', zona: 'vulcao', qtd: 40 }, rec: { xp: 115000, ouro: 20000 } },
  { id: 'm19', nome: 'O Forjador de Mundos', desc: 'Derrote Ignar sobre o rio de lava.', obj: { tipo: 'chefe', alvo: 'ignar' }, rec: { xp: 160000, ouro: 28000, item: { slot: null, rar: 4 } } },
  { id: 'm20', nome: 'A Cidade Afogada', desc: 'Abata 40 criaturas nas Ruínas Afogadas de Thalassa.', obj: { tipo: 'matar', zona: 'abismo', qtd: 40 }, rec: { xp: 190000, ouro: 32000 } },
  { id: 'm21', nome: 'O Leviatã', desc: 'Derrote Thalassor, o Leviatã Afogado.', obj: { tipo: 'chefe', alvo: 'thalassor' }, rec: { xp: 240000, ouro: 42000, item: { slot: null, rar: 5 } } },
  { id: 'm22', nome: 'A Canção do Cristal', desc: 'Abata 45 criaturas nas Cavernas de Prisma.', obj: { tipo: 'matar', zona: 'cristal', qtd: 45 }, rec: { xp: 280000, ouro: 48000 } },
  { id: 'm23', nome: 'A Rainha de Cristal', desc: 'Derrote Prismora no coração das cavernas.', obj: { tipo: 'chefe', alvo: 'prismora' }, rec: { xp: 340000, ouro: 60000, item: { slot: null, rar: 5 } } },
  { id: 'm24', nome: 'O Fim das Luzes', desc: 'Abata 50 criaturas no Trono do Vazio.', obj: { tipo: 'matar', zona: 'vazio', qtd: 50 }, rec: { xp: 380000, ouro: 70000 } },
  { id: 'm25', nome: 'O Devorador de Sóis', desc: 'Enfrente Nihil no Trono do Vazio e salve todas as luzes do mundo.', obj: { tipo: 'chefe', alvo: 'nihil' }, rec: { xp: 500000, ouro: 100000, item: { slot: null, rar: 5 } } },
  { id: 'm26', nome: 'As Terras do Eclipse', desc: 'A queda de Nihil rasgou o céu. Abata 50 criaturas na Floresta Umbral — elas são muito mais fortes.', obj: { tipo: 'matar', zona: 'umbral', qtd: 50 }, rec: { ouro: 120000, item: { slot: null, rar: 5 } } },
  { id: 'm27', nome: 'A Rainha dos Corvos', desc: 'Derrote Morrigan. Ela tem 5 vidas: siga as mecânicas de cada fase.', obj: { tipo: 'chefe', alvo: 'morrigan' }, rec: { ouro: 160000, item: { slot: null, rar: 5 } } },
  { id: 'm28', nome: 'O Castelo de Sangue', desc: 'Abata 60 criaturas na Cidadela Carmesim.', obj: { tipo: 'matar', zona: 'carmesim', qtd: 60 }, rec: { ouro: 200000, item: { slot: null, rar: 5 } } },
  { id: 'm29', nome: 'O Rei Carmesim', desc: 'Derrote Valdrak e suas 5 vidas.', obj: { tipo: 'chefe', alvo: 'valdrak' }, rec: { ouro: 260000, item: { slot: null, rar: 5 } } },
  { id: 'm30', nome: 'Rumo ao Coração', desc: 'Abata 70 criaturas no Coração do Eclipse.', obj: { tipo: 'matar', zona: 'coracao', qtd: 70 }, rec: { ouro: 320000, item: { slot: null, rar: 5 } } },
  { id: 'm31', nome: 'O Sol Negro', desc: 'Enfrente Eclipsar, o Eclipse Encarnado, e termine o que começou.', obj: { tipo: 'chefe', alvo: 'eclipsar' }, rec: { ouro: 500000, item: { slot: null, rar: 5 } } },
  { id: 'm32', nome: 'As Ruínas Gêmeas', desc: 'Abata 80 criaturas nas Ruínas Gêmeas de Solmara.', obj: { tipo: 'matar', zona: 'solmara', qtd: 80 }, rec: { ouro: 600000, item: { slot: null, rar: 5 } } },
  { id: 'm33', nome: 'Os Gêmeos', desc: 'Derrote Solaris e Selene juntos. A partir de 3 vidas eles entram em fúria (dano dobrado)!', obj: { tipo: 'chefe', alvo: 'solaris' }, rec: { ouro: 800000, item: { slot: null, rar: 5 } } },
  { id: 'm34', nome: 'O Céu Partido', desc: 'Abata 90 criaturas no Céu Partido.', obj: { tipo: 'matar', zona: 'ceu', qtd: 90 }, rec: { ouro: 1000000, item: { slot: null, rar: 5 } } },
  { id: 'm35', nome: 'Os Primordiais', desc: 'Derrote Aurion e Nyx, os Primeiros, e termine a história do Eclipse.', obj: { tipo: 'chefe', alvo: 'aurion' }, rec: { ouro: 2000000, item: { slot: null, rar: 5 } } },
];

/* ---------------- NPCs DA VILA ---------------- */
const NPCS = {
  elora:  { nome: 'Oráculo Seren', titulo: 'Missões · Bênçãos', gen: 'f', raca: 'aurorino', pele: '#f0d4bc', cabelo: 'longoOndulado', corCabelo: '#f4f0ff', roupa: '#e8e2f0', roupa2: '#c9a14a', capa: '#3a2a6a', capaEstilo: 'longa', olhos: '#ffd34a', fisico: 'esbelto', marca: 'runas' },
  gargula:{ nome: 'Brunna, a Ferreira', titulo: 'Forja · Arsenal', gen: 'f', raca: 'humano', pele: '#c99067', cabelo: 'trancas', corCabelo: '#b0401e', roupa: '#5a3a22', roupa2: '#2a2220', capa: null, olhos: '#3a2a1a', fisico: 'robusto', marca: 'sardas' },
  bram:   { nome: 'Tilde, a Mercadora', titulo: 'Loja · Poções e Itens', gen: 'f', raca: 'elfo', pele: '#e6bb95', cabelo: 'coque', corCabelo: '#e0c58f', roupa: '#2a4a3a', roupa2: '#c9a14a', capa: '#5a1a2a', capaEstilo: 'curta', olhos: '#3a8a5a', fisico: 'esbelto' },
  costureira: { nome: 'Lyssandra', titulo: 'Trajes Lendários · BETA GRÁTIS', gen: 'f', raca: 'elfo', pele: '#f0d4bc', cabelo: 'longoOndulado', corCabelo: '#c8a8ff', roupa: '#3a2a5a', roupa2: '#ffd34a', capa: '#6a2a8a', capaEstilo: 'longa', olhos: '#a070ff', fisico: 'esbelto', marca: 'runas' },
  estabulo: { nome: 'Hilda, a Estribeira', titulo: 'Estábulo de Lúmen · Skins de montaria', gen: 'f', raca: 'humano', pele: '#e0b48c', cabelo: 'trancas', corCabelo: '#a0522d', roupa: '#5a3a22', roupa2: '#c9a05a', capa: '#3a2a1a', capaEstilo: 'longa', olhos: '#6a8a3a', fisico: 'atletico' },
  intendente: { nome: 'Dorian, o Intendente', titulo: 'Empório do Desafio · Limites diários', gen: 'm', raca: 'humano', pele: '#d8a983', cabelo: 'curto', corCabelo: '#3a2a22', roupa: '#3a2a5a', roupa2: '#ffd34a', capa: '#2a1a4a', capaEstilo: 'longa', olhos: '#c090ff', fisico: 'atletico', barba: 'cheia' },
  mira:   { nome: 'Vargo, o Caçador', titulo: 'Contratos de Recompensa', gen: 'm', raca: 'eclipsado', pele: '#9a8aa8', cabelo: 'undercut', corCabelo: '#17110f', roupa: '#3a3a26', roupa2: '#6a5a3a', capa: '#24402a', capaEstilo: 'rasgada', olhos: '#ff6a3a', fisico: 'atletico', barba: 'curta' },
};

/* ---------------- RAÇAS E APARÊNCIA (v2) ---------------- */
const RACAS = {
  humano:    { nome: 'Humano',    icone: '🧑', desc: 'Adaptáveis e teimosos. +8% de experiência.', bonus: { xpPct: 0.08 } },
  elfo:      { nome: 'Sylvari',   icone: '🧝', desc: 'Elfos do bosque, de orelhas longas. +4% de chance de crítico.', bonus: { critPct: 0.04 } },
  eclipsado: { nome: 'Eclipsado', icone: '😈', desc: 'Tocados pelo eclipse: chifres e olhos que brilham. +8% de dano de habilidades.', bonus: { skillPct: 0.08 } },
  aurorino:  { nome: 'Aurorino',  icone: '✨', desc: 'Nascidos sob a última aurora, com marcas de luz. +6% de vida máxima.', bonus: { vidaPctRaca: 0.06 } },
};
const FISICOS = [{ id: 'esbelto', nome: 'Esbelto' }, { id: 'atletico', nome: 'Atlético' }, { id: 'robusto', nome: 'Robusto' }];
const OLHOS = ['#3a2a1a', '#3a6aa8', '#3a8a5a', '#8a5a2a', '#6a6a7a', '#a040ff', '#ffd34a', '#ff3d4f'];
const EXPRESSOES = [{ id: 'sereno', nome: 'Sereno' }, { id: 'determinado', nome: 'Determinado' }, { id: 'feroz', nome: 'Feroz' }];
const MARCAS = [{ id: 'nenhuma', nome: 'Nenhuma' }, { id: 'cicatriz', nome: 'Cicatriz' }, { id: 'pintura', nome: 'Pintura de guerra' }, { id: 'runas', nome: 'Runas de luz' }, { id: 'sardas', nome: 'Sardas' }];
const BARBAS = [{ id: 'nenhuma', nome: 'Nenhuma' }, { id: 'curta', nome: 'Curta' }, { id: 'cheia', nome: 'Cheia' }, { id: 'cavanhaque', nome: 'Cavanhaque' }];
const CAPA_ESTILOS = [{ id: 'nenhuma', nome: 'Sem capa' }, { id: 'curta', nome: 'Curta' }, { id: 'longa', nome: 'Longa' }, { id: 'rasgada', nome: 'Rasgada' }];
const CORES_ROUPA = ['#5d6270', '#2a2d3a', '#3a2a5a', '#3a3a26', '#5a2a22', '#22404a', '#e8e2d0', '#1a1a1e'];

/* ---------------- TRAJES (aparência) — grátis durante o BETA ----------------
   Só mudam o visual: cobrem qualquer armadura equipada, sem alterar atributos. */
const TRAJES = [
  { id: 'sombrio', nome: 'Assassino das Sombras', desc: 'Capuz, máscara e aço negro com runas roxas. A caveira no ombro brilha no escuro.', cor: ['#2a2234', '#b060ff'], destaque: true,
    roupa: '#1c1824', roupa2: '#3a2a4a', peito: { cor: '#2a2434', trim: '#b8aec8', tier: 5, runas: '#b060ff', emblema: '#c070ff' }, elmo: null,
    capuz: true, corCapuz: '#241c30', capuzTrim: '#a89cbc', mascara: '#141018', franja: true,
    luvas: '#2a2232', botas: '#1e1826', capa: '#6a2aa0', capaEstilo: 'longa', capaRasgada: true, capaPadrao: 'sombra', armaCor: '#b060ff', aura: { tipo: 'sombra', cor: '#a050f0' }, contorno: '#120818', brilho: true },
  { id: 'alvorecer', nome: 'Armadura do Alvorecer', desc: 'Placas brancas forjadas na primeira luz, com auréola e asas de luz.', cor: ['#f2ead6', '#ffd34a'],
    roupa: '#e8e2d0', roupa2: '#c9a14a', peito: { cor: '#f2ead6', trim: '#ffd34a', tier: 5, gema: '#ffe58a', runas: '#ffe9a0' }, elmo: { estilo: 'tiara', cor: '#ffd34a', gema: '#fff2b0' },
    luvas: '#e8dcc0', botas: '#d8c8a0', capa: '#f4ecd8', capaEstilo: 'longa', capaPadrao: 'luz', aureola: true, asas: 'anjo', corAsas: '#fff8e0', aura: { tipo: 'luz', cor: '#ffe9a0' }, contorno: '#5a3a08' },
  { id: 'eclipse', nome: 'Armadura Sombria do Eclipse', desc: 'Aço negro com veias roxas. Dizem que ela sussurra o nome de quem a veste.', cor: ['#24182e', '#b060ff'],
    roupa: '#1a1420', roupa2: '#6a20a0', peito: { cor: '#2a1c36', trim: '#b060ff', tier: 4, gema: '#c070ff', runas: '#b060ff', espinhos: true }, elmo: { tier: 4, cor: '#241a30', trim: '#b060ff' },
    luvas: '#2a1e34', botas: '#1e1626', capa: '#140c1c', capaEstilo: 'rasgada', capaPadrao: 'sombra', olhosBrilho: '#c070ff', aura: { tipo: 'sombra', cor: '#9a50e0' }, contorno: '#2a0a44', brilho: true },
  { id: 'glacial', nome: 'Armadura do Inverno Eterno', desc: 'Cristais que nunca derretem, colhidos no coração dos Picos de Geada.', cor: ['#a8d0ec', '#e8f8ff'],
    roupa: '#2a4a6a', roupa2: '#bfe8ff', peito: { cor: '#a8d0ec', trim: '#e8f8ff', tier: 4, gema: '#7fd8ff', cristais: '#dff6ff', runas: '#bfeaff' }, elmo: { tier: 2, cor: '#a8d0ec', trim: '#e8f8ff' },
    luvas: '#a8d0ec', botas: '#7aa8cc', capa: '#d8ecf8', capaEstilo: 'longa', capaPadrao: 'neve', aura: { tipo: 'neve', cor: '#e8f8ff' }, contorno: '#1a3a5a' },
  { id: 'infernal', nome: 'Armadura Infernal', desc: 'Placas carbonizadas com bordas de lava viva. Esquenta até a alma.', cor: ['#2e1a16', '#ff7a1a'],
    roupa: '#2a1010', roupa2: '#ff6a1a', peito: { cor: '#2e1a16', trim: '#ff7a1a', tier: 4, gema: '#ffb020', runas: '#ff6a1a', espinhos: true }, elmo: { tier: 4, cor: '#2a1814', trim: '#ff7a1a' },
    luvas: '#3a1e18', botas: '#2a1814', capa: '#4a0e0a', capaEstilo: 'rasgada', capaPadrao: 'chamas', olhosBrilho: '#ff8a20', aura: { tipo: 'brasas', cor: '#ff8a20' }, contorno: '#3a0a00', brilho: true },
  { id: 'serafim', nome: 'Vestes do Serafim', desc: 'Grandes asas douradas que batem sozinhas. Presente da Coroa do Sol.', cor: ['#fffaf0', '#ffd34a'],
    roupa: '#fff6e0', roupa2: '#ffd34a', peito: { cor: '#fffaf0', trim: '#ffd34a', tier: 5, gema: '#ffd34a', runas: '#fff0a0' }, elmo: { tier: 5, cor: '#fffaf0', trim: '#ffd34a' },
    luvas: '#fff6e0', botas: '#f0e0b0', capa: '#fff2d0', capaEstilo: 'longa', capaPadrao: 'luz', asas: 'anjo', corAsas: '#ffe9a8', asasGrandes: true, aureola: true, aura: { tipo: 'penas', cor: '#fff6d0' }, contorno: '#6a4a10' },
  { id: 'druida', nome: 'Manto do Bosque Antigo', desc: 'Casca de carvalho, musgo vivo e uma coroa de galhos que ainda floresce.', cor: ['#5a4428', '#7fd04a'],
    roupa: '#2a4a2a', roupa2: '#8a6a3a', peito: { cor: '#5a4428', trim: '#7fd04a', tier: 3, gema: '#7fd04a', runas: '#9fe06a', folhas: true }, elmo: { estilo: 'galhos', cor: '#5a3a22', gema: '#ff8ac0' },
    luvas: '#4a3a22', botas: '#3a2a18', capa: '#2e5a2a', capaEstilo: 'rasgada', capaPadrao: 'folhas', aura: { tipo: 'folhas', cor: '#8fd06a' }, contorno: '#14240a' },
  { id: 'solar', nome: 'Égide do Sol Partido', desc: 'Ouro rubro e uma coroa de raios: o próprio sol, em pedaços, protege você.', cor: ['#e0a030', '#ff5a2a'],
    roupa: '#5a1a10', roupa2: '#ffb020', peito: { cor: '#e0a030', trim: '#ff5a2a', tier: 5, gema: '#ff5a2a', runas: '#ffd060' }, elmo: { estilo: 'solar', cor: '#ffc040', gema: '#ff5a2a' },
    luvas: '#d09028', botas: '#b07020', capa: '#8a1e10', capaEstilo: 'longa', capaPadrao: 'chamas', aura: { tipo: 'luz', cor: '#ffb040' }, contorno: '#4a1a00' },
  { id: 'astral', nome: 'Armadura do Vazio Estelar', desc: 'Feita de noite pura. Constelações giram na capa de quem a veste.', cor: ['#1a2040', '#9fc8ff'],
    roupa: '#10142a', roupa2: '#7fb0ff', peito: { cor: '#1e2648', trim: '#9fc8ff', tier: 4, gema: '#ffffff', runas: '#7fb0ff' }, elmo: { tier: 3, cor: '#1e2648', trim: '#9fc8ff' },
    luvas: '#1a2040', botas: '#10142a', capa: '#0a0e24', capaEstilo: 'longa', capaPadrao: 'estrelas', olhosBrilho: '#9fc8ff', aura: { tipo: 'estrelas', cor: '#cfe0ff' }, contorno: '#060a20', brilho: true },
  { id: 'rosa', novo: true, nome: 'Vestes da Rosa Sombria', desc: 'Seda negra bordada com rosas de sangue. Pétalas caem a cada passo.', cor: ['#1e1218', '#ff3a5a'],
    roupa: '#1a0e14', roupa2: '#c01a3a', peito: { cor: '#2a141c', trim: '#ff4a6a', tier: 4, gema: '#ff2a4a', runas: '#ff3a5a' }, elmo: { estilo: 'tiara', cor: '#c01a3a', gema: '#ff6a80' },
    luvas: '#2a1018', botas: '#1a0c12', capa: '#5a0a1e', capaEstilo: 'rasgada', capaPadrao: 'folhas', aura: { tipo: 'folhas', cor: '#ff3a5a' }, contorno: '#3a0010', brilho: true },
  { id: 'lobolunar', novo: true, nome: 'Couraça do Lobo Lunar', desc: 'Prata lunar e pele de lobo das neves. Uiva sob a lua cheia.', cor: ['#9aa8c0', '#bfe0ff'],
    roupa: '#2a3448', roupa2: '#bfe0ff', peito: { cor: '#9aa8c0', trim: '#e8f4ff', tier: 4, gema: '#7fc8ff', runas: '#bfe0ff' }, elmo: { tier: 3, forma: 'lobo', cor: '#8a98b0', trim: '#e8f4ff' },
    luvas: '#7a88a0', botas: '#4a5670', capa: '#d8dce8', capaEstilo: 'longa', capaPadrao: 'neve', olhosBrilho: '#9fd8ff', aura: { tipo: 'neve', cor: '#bfe0ff' }, contorno: '#1a2840' },
  { id: 'trovao', novo: true, nome: 'Armadura do Trovão Antigo', desc: 'Aço negro carregado de relâmpagos de uma tempestade que nunca terminou.', cor: ['#2a2a34', '#ffe040'],
    roupa: '#1c1c26', roupa2: '#ffd020', peito: { cor: '#2e2e3a', trim: '#ffe040', tier: 5, gema: '#fff080', runas: '#ffe040', espinhos: true }, elmo: { tier: 4, cor: '#2a2a36', trim: '#ffe040' },
    luvas: '#2e2e3a', botas: '#22222c', capa: '#1a1a2a', capaEstilo: 'rasgada', capaPadrao: 'estrelas', olhosBrilho: '#fff060', armaCor: '#ffe040', aura: { tipo: 'estrelas', cor: '#ffe860' }, contorno: '#2a2400', brilho: true },
  { id: 'abissal', novo: true, nome: 'Manto do Caçador Abissal', desc: 'Couro das profundezas e capuz de escamas. Brilha como água-viva no escuro.', cor: ['#0e2a30', '#30e0c0'],
    roupa: '#0c1e24', roupa2: '#1a6a6a', peito: { cor: '#123238', trim: '#30e0c0', tier: 3, runas: '#30e0c0', emblema: '#40ffd8' }, elmo: null,
    capuz: true, corCapuz: '#0e2830', capuzTrim: '#30e0c0', mascara: '#081418', franja: true,
    luvas: '#12303a', botas: '#0c2028', capa: '#0a3a40', capaEstilo: 'longa', capaRasgada: true, capaPadrao: 'sombra', armaCor: '#40ffd8', aura: { tipo: 'sombra', cor: '#30e0c0' }, contorno: '#00201c', brilho: true },
  { id: 'jade', novo: true, nome: 'Armadura do Dragão de Jade', desc: 'Escamas de jade com garras de ouro, herança dos guardiões do Oriente.', cor: ['#2a6a4a', '#ffd34a'],
    roupa: '#1a3a2a', roupa2: '#ffd34a', peito: { cor: '#2f7a52', trim: '#ffd34a', tier: 5, gema: '#7fffb0', runas: '#a0ffc0', espinhos: true }, elmo: { tier: 5, cor: '#2f7a52', trim: '#ffd34a', pluma: '#e03a2a' },
    luvas: '#2a6a4a', botas: '#1e4a34', capa: '#a01e1e', capaEstilo: 'longa', capaPadrao: 'folhas', aura: { tipo: 'folhas', cor: '#7fffb0' }, contorno: '#0a2a14' },
  { id: 'carmesim', novo: true, nome: 'Traje do Eclipse Carmesim', desc: 'Capuz e máscara rubros: o traje dos que caçam sob o eclipse de sangue.', cor: ['#2a0e12', '#ff3040'],
    roupa: '#1e0a0e', roupa2: '#8a101c', peito: { cor: '#2e1216', trim: '#ff3040', tier: 4, runas: '#ff3040', emblema: '#ff5060' }, elmo: null,
    capuz: true, corCapuz: '#3a0c14', capuzTrim: '#ff6070', mascara: '#14060a', franja: false,
    luvas: '#2e1014', botas: '#1e0a0e', capa: '#6a0a14', capaEstilo: 'longa', capaRasgada: true, capaPadrao: 'chamas', olhosBrilho: '#ff3040', armaCor: '#ff3040', aura: { tipo: 'brasas', cor: '#ff3040' }, contorno: '#2a0006', brilho: true },
  { id: 'samurai', novo: true, nome: 'Armadura do Samurai do Crepúsculo', desc: 'Lâminas laqueadas em vermelho e preto, honra de um clã esquecido.', cor: ['#1a1418', '#e04a3a'],
    roupa: '#1a1216', roupa2: '#e04a3a', peito: { cor: '#2a1a1e', trim: '#e04a3a', tier: 5, gema: '#ffb040' }, elmo: { tier: 5, forma: 'kabuto', cor: '#2a1a1e', trim: '#ffb040' },
    luvas: '#2a1a1e', botas: '#1a1216', capa: '#e04a3a', capaEstilo: 'rasgada', capaPadrao: 'folhas', aura: { tipo: 'folhas', cor: '#ff9a8a' }, contorno: '#1a0004' },
  { id: 'paladino', novo: true, nome: 'Armadura do Paladino Real', desc: 'Azul real e ouro polido. O estandarte de Lúmen tremula em seus ombros.', cor: ['#2a4aa0', '#ffd34a'],
    roupa: '#1e2e5a', roupa2: '#ffd34a', peito: { cor: '#d8dce8', trim: '#ffd34a', tier: 5, gema: '#4a8aff', runas: '#ffe9a0' }, elmo: { tier: 5, forma: 'coroa', cor: '#d8dce8', trim: '#ffd34a', gema: '#4a8aff' },
    luvas: '#c8ccd8', botas: '#2a3a70', capa: '#2a4aa0', capaEstilo: 'longa', capaPadrao: 'luz', aura: { tipo: 'luz', cor: '#9ac0ff' }, contorno: '#0a1a40' },
  // ---- exclusivos do Passe de Batalha (temporada 1) ----
  { id: 'eclipsenegro', passe: 15, nome: 'Vestes do Eclipse Negro', desc: 'Exclusivo do Passe · Temporada 1. Seda negra e ouro velho; um sol apagado arde no peito.', cor: ['#14101c', '#ffb030'],
    roupa: '#120e18', roupa2: '#ffb030', peito: { cor: '#1c1624', trim: '#e8a030', tier: 5, gema: '#ff7a1a', runas: '#ffb030', emblema: '#ffcf4a' }, elmo: null,
    capuz: true, corCapuz: '#18121e', capuzTrim: '#e8a030', mascara: '#0c0810', franja: true,
    luvas: '#1c1624', botas: '#120e18', capa: '#1a1020', capaEstilo: 'longa', capaRasgada: true, capaPadrao: 'chamas', olhosBrilho: '#ffb030', armaCor: '#ffb030', aura: { tipo: 'brasas', cor: '#ffb030' }, contorno: '#1a0e00', brilho: true },
  { id: 'griforeal', passe: 30, nome: 'Couraça do Grifo Real', desc: 'Exclusivo do Passe · Temporada 1. Placas de ouro e penas de fogo, como as do Grifo Solar.', cor: ['#c8861e', '#ff5a1a'],
    roupa: '#5a1a10', roupa2: '#ffcf4a', peito: { cor: '#e8b040', trim: '#fff0b0', tier: 5, gema: '#d0202a', runas: '#ff8a2a', espinhos: true }, elmo: { tier: 5, cor: '#e8b040', trim: '#fff0b0', pluma: '#ff5a1a', gema: '#d0202a' },
    luvas: '#d8a038', botas: '#6a2a14', capa: '#c0201a', capaEstilo: 'longa', capaPadrao: 'chamas', olhosBrilho: '#ffcf4a', armaCor: '#ff9a2a', aura: { tipo: 'brasas', cor: '#ff8a2a' }, contorno: '#3a1400', brilho: true },
  { id: 'aurorasolar', passe: 45, nome: 'Armadura da Aurora Solar', desc: 'Exclusivo do Passe · Temporada 1. Marfim e ouro sagrado: a armadura de quem devolveu a luz ao sol.', cor: ['#f4ead4', '#ffcf4a'],
    roupa: '#f2e2b8', roupa2: '#ffcf4a', peito: { cor: '#f0cf78', trim: '#fff2c0', tier: 5, gema: '#ff8a1a', runas: '#ffffff', emblema: '#ff9a2a' }, elmo: { tier: 5, forma: 'coroa', cor: '#f0cf78', trim: '#fff2c0', gema: '#ff8a1a' },
    luvas: '#e8c060', botas: '#b88a3a', capa: '#ffffff', capaEstilo: 'longa', capaPadrao: 'luz', olhosBrilho: '#ffe9a0', armaCor: '#ffe9a0', aura: { tipo: 'luz', cor: '#ffe08a' }, contorno: '#4a3400', brilho: true }
];
const TRAJE = id => TRAJES.find(t => t.id === id);

/* ---------- Títulos (conquistas de nível, mapa e masmorra) ---------- */
const NOMES_CHEFE_TITULO = { malakar: 'Quebra-Ossos', ymir: 'Degelo Eterno', morgrath: 'Purificador do Lodo', vharaxis: 'Algoz do Lich', arauto: 'Selador da Fenda', serafim: 'Asa Partida', morrigan: 'Desafiante do Eclipse', raset: 'Senhor das Areias', ignar: 'Coração de Magma', thalassor: 'Domador do Abismo', prismora: 'Estilhaçador de Cristais', nihil: 'Vencedor do Vazio', valdrak: 'Matador de Valdrak', eclipsar: 'Fim do Eclipse', solaris: 'Apagador do Sol', selene: 'Eclipsador da Lua', aurion: 'Conquistador do Céu', nyx: 'Fim da Noite Eterna' };
function listaTitulos() {
  const L = [];
  // nível
  [[10, 'Aprendiz da Luz'], [30, 'Andarilho do Farol'], [50, 'Desperto'], [70, 'Veterano de Lúmen'], [100, 'Duas Vezes Desperto'], [120, 'Lenda Viva'], [150, 'Portador Supremo da Aurora']]
    .forEach(([n, nome]) => L.push({ id: 'nv' + n, cat: 'Nível', nome, req: `Alcançar o nível ${n}`, ok: d => d.nivel >= n, cor: n >= 150 ? '#ffc23c' : n >= 100 ? '#b46bff' : '#cfd6e0' }));
  // mapa: cada chefe de região derrotado + exploração
  ZONAS.filter(z => z.chefe).forEach(z => {
    [z.chefe, z.chefe2].filter(Boolean).forEach(id => {
      const ch = CHEFES[id]; if (!ch) return;
      L.push({ id: 'ch_' + id, cat: 'Mapa', nome: NOMES_CHEFE_TITULO[id] || `Algoz de ${ch.nome.split(',')[0]}`, req: `Derrotar ${ch.nome} (${z.nome})`, ok: d => !!(d.chefes && d.chefes[id]), cor: z.cor || '#cfd6e0' });
    });
  });
  const nz = ZONAS.filter(z => !z.segura).length;
  [[5, 'Explorador'], [10, 'Desbravador de Mundos'], [nz, 'Cartógrafo do Eclipse']]
    .forEach(([n, nome]) => L.push({ id: 'zn' + n, cat: 'Mapa', nome, req: `Liberar ${n} regiões`, ok: d => Object.keys(d.zonas || {}).filter(k => d.zonas[k] && k !== 'vila').length >= n, cor: '#7fd0ff' }));
  // masmorra (Torre)
  [[1, 'Escalador'], [10, 'Desafiante da Torre'], [25, 'Quebra-Andares'], [50, 'Conquistador da Torre'], [75, 'Senhor dos Andares'], [100, 'Soberano da Torre']]
    .forEach(([n, nome]) => L.push({ id: 'tr' + n, cat: 'Masmorra', nome, req: `Vencer o andar ${n} da Torre dos Desafios`, ok: d => (d.torre && d.torre.max || 0) >= n, cor: n >= 100 ? '#ffc23c' : n >= 50 ? '#ff4a6a' : '#c090ff' }));
  L.push({ id: 'montaria1', cat: 'Mapa', nome: 'Cavaleiro do Alce', req: 'Concluir a Prova do Herói e libertar o Alce Ancestral', ok: d => (d.montarias || []).includes('alce'), cor: '#c9a05a' });
  [['conq600', 'Colecionador de Glórias', '600 pontos de conquista', '#ff5ab4'], ['conq1400', 'Imortal de Lúmen', '1.400 pontos de conquista', '#40ffd0'], ['repFarol', 'Lâmina do Farol', 'Exaltado com a Ordem do Farol (loja)', '#fff3a0'], ['repMineiros', 'Coração de Cristal', 'Exaltado com a Liga dos Mineiros (loja)', '#c08aff'], ['repGuardioes', 'Sentinela da Torre', 'Exaltado com os Guardiões da Torre (loja)', '#ff8a4a']]
    .forEach(([id, nome, req, cor]) => L.push({ id, cat: 'Conquistas', nome, req, ok: d => (d.titulosExtra || []).includes(id), cor }));
  L.push({ id: 'passe1', cat: 'Passe', nome: 'Portador da Aurora', req: 'Passe de Batalha · Temporada 1 · nível 40 (Premium)', ok: d => !!(d.passe && (d.passe.ganhos || []).includes('titulo1')), cor: '#ffb030' });
  L.push({ id: 'ref12', cat: 'Masmorra', nome: 'Mestre do Refino', req: 'Refinar uma arma até +12', ok: d => (d.refMax || 0) >= 12, cor: '#ffc23c' });
  return L;
}
const CURSORES = {
  padrao: { nome: 'Padrão', css: 'crosshair' },
  mira: { nome: 'Mira Dourada', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="9" fill="none" stroke="#000" stroke-width="4"/><circle cx="16" cy="16" r="9" fill="none" stroke="#ffd34a" stroke-width="2"/><path d="M16 2v8M16 22v8M2 16h8M22 16h8" stroke="#000" stroke-width="4"/><path d="M16 2v8M16 22v8M2 16h8M22 16h8" stroke="#ffe9a8" stroke-width="2"/><circle cx="16" cy="16" r="1.8" fill="#fff"/></svg>', x: 16, y: 16 },
  espada: { nome: 'Espada', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M2 2 L20 14 L17 17 Z" fill="#e6edf5" stroke="#1a1420" stroke-width="1.5"/><path d="M15 19 L19 15 L24 20 L20 24 Z" fill="#c9a14a" stroke="#1a1420" stroke-width="1.5"/><path d="M21 21 L29 29" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="29" r="2.4" fill="#ffd34a" stroke="#1a1420"/></svg>', x: 2, y: 2 },
  runa: { nome: 'Runa Arcana', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="12" fill="none" stroke="#000" stroke-width="3.5"/><circle cx="16" cy="16" r="12" fill="none" stroke="#c090ff" stroke-width="2" stroke-dasharray="5 3"/><path d="M16 7 L23 20 L9 20 Z" fill="none" stroke="#000" stroke-width="3.5"/><path d="M16 7 L23 20 L9 20 Z" fill="none" stroke="#e9d8ff" stroke-width="1.6"/><circle cx="16" cy="16" r="2" fill="#fff"/></svg>', x: 16, y: 16 },
};
function cssCursor(id) { const c = CURSORES[id] || CURSORES.padrao; return c.css || `url("data:image/svg+xml,${encodeURIComponent(c.svg)}") ${c.x} ${c.y}, crosshair`; }
function aplicarCursor() { const cv = document.getElementById('jogo'); if (cv) cv.style.cursor = cssCursor((typeof G !== 'undefined' && G.opcoes && G.opcoes.cursor) || 'padrao'); }

/* ---------- Empório do Desafio (loja com limite diário) ---------- */
const EMPORIO = [
  { id: 'bilhete', nome: 'Bilhete da Torre', icone: '🎟️', desc: 'Entrada para 1 andar da Torre dos Desafios', preco: 2500, limite: 3 },
  { id: 'pedra', nome: 'Pedra de Refino de Arma', icone: '💎', desc: 'Usada no refino de armas na Oficina da Brunna', preco: 1500, limite: 5 },
  { id: 'bau', nome: 'Baú de Equipamento Épico', icone: '🎁', desc: 'Um equipamento Épico do seu nível (arma sempre da sua classe)', preco: 25000, limite: 1 },
];
const CHANCE_BILHETE = { chefe: 0.25, elite: 0.01 }; // drops no mundo (só para nível 70+)
function hojeStr() { const t = new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; }

/* ---------- Auto-poção (configurável na mochila → Consumíveis) ---------- */
// ordem = prioridade: a primeira ligada, com estoque e abaixo do % é a usada
const LISTA_AUTO = [
  { id: 'lendaria', nome: 'Poção Lendária', cor: '#ffb84a', ic: 'pocao_amarela', desc: 'Cura 100% da vida + 80% da mana · regenera por 6s', rara: true },
  { id: 'epica', nome: 'Poção Épica', cor: '#c07aff', ic: 'pocao_roxa', desc: 'Cura 85% da vida + 60% da mana', rara: true },
  { id: 'rara', nome: 'Poção Rara', cor: '#5ab4ff', ic: 'pocao_azul', desc: 'Cura 70% da vida + 45% da mana', rara: true },
  { id: 'incomum', nome: 'Poção Incomum', cor: '#6fe06f', ic: 'pocao_verde2', desc: 'Cura 55% da vida + 30% da mana', rara: true },
  { id: 'vida', nome: 'Poção de Vida', cor: '#ff7a7a', ic: 'pocao_verde', desc: 'Cura 40% da vida' },
  { id: 'mana', nome: 'Poção de Mana', cor: '#7fd4ff', ic: 'pocao_ciano', desc: 'Restaura 50% da mana', mana: true },
];
function autoPotPadrao() { const o = { on: true }; for (const q of LISTA_AUTO) o[q.id] = { on: false, pct: q.mana ? 30 : q.id === 'lendaria' ? 20 : q.id === 'epica' ? 30 : q.id === 'rara' ? 40 : 45 }; return o; }

/* ---------- Montarias (skins) ---------- */
// geometria gerada a partir das artes: largura/altura (px da arte), corte das patas, patas [sx, sw, sh, ox, oy, pivôX, pivôY], sela (x,y) e eixo dos cascos
const GEO_MONT = {"grifo":{"w":480,"h":348,"corte":249,"patas":[[0,128,109,0,239,89.5,249],[130,117,109,91,239,172.5,249],[249,80,109,186,239,230.0,249],[331,102,109,275,239,319.5,249]],"sela":[259,136],"larg":185,"anc":202.9},"alce":{"w":480,"h":367,"corte":267,"patas":[[0,70,110,154,257,198.0,267],[72,69,110,220,257,244.0,267],[143,77,110,309,257,357.0,267],[222,77,110,403,257,429.5,267]],"sela":[294,133],"larg":150,"anc":307.1},"urso":{"w":480,"h":337,"corte":270,"patas":[[0,125,77,19,260,101.0,270],[127,106,77,163,260,227.5,270],[235,98,77,270,260,330.0,270],[335,104,77,376,260,424.0,270]],"sela":[309,74],"larg":165,"anc":270.6},"pantera":{"w":480,"h":300,"corte":212,"patas":[[0,115,98,0,202,83.0,212],[117,119,98,95,202,182.2,212],[238,102,98,194,202,256.0,212],[342,128,98,301,202,352.5,212]],"sela":[245,84],"larg":160,"anc":218.4},"tigre":{"w":480,"h":312,"corte":215,"patas":[[0,120,107,38,205,119.0,215],[122,81,107,152,205,201.5,215],[205,119,107,326,205,373.0,215]],"sela":[279,89],"larg":160,"anc":231.2},"lobo":{"w":480,"h":339,"corte":247,"patas":[[0,100,102,48,237,123.0,247],[102,79,102,159,237,211.5,247],[183,86,102,250,237,304.0,247],[271,125,102,352,237,414.0,247]],"sela":[265,94],"larg":155,"anc":263.1},"leao":{"w":480,"h":335,"corte":252,"patas":[[0,111,93,0,242,77.5,252],[113,104,93,93,242,150.0,252],[219,123,93,292,242,337.5,252]],"sela":[225,109],"larg":165,"anc":188.3},"kitsune":{"w":480,"h":337,"corte":258,"patas":[[0,76,89,26,248,81.5,258],[78,59,89,107,248,142.5,258],[139,81,89,179,248,215.5,258],[222,128,89,275,248,338.5,258]],"sela":[211,123],"larg":165,"anc":194.5},"javali":{"w":480,"h":319,"corte":242,"patas":[[0,97,87,44,232,97.5,242],[99,129,87,136,232,198.0,242],[230,81,87,263,232,308.0,242],[313,107,87,365,232,408.5,242]],"sela":[338,94],"larg":160,"anc":253.0},"dragao":{"w":480,"h":330,"corte":252,"patas":[[0,92,88,77,242,142.5,252],[94,105,88,166,242,213.0,252],[201,72,88,287,242,308.5,252]],"sela":[211,157],"larg":185,"anc":221.3},"bisao":{"w":480,"h":317,"corte":250,"patas":[[0,104,77,48,240,114.5,250],[106,106,77,133,240,191.5,250],[214,93,77,231,240,289.5,250],[309,93,77,345,240,386.5,250]],"sela":[289,89],"larg":160,"anc":245.5}};
// como cada skin é obtida: prova | conquista (com progresso) | craw (moeda premium)
const MONTARIAS = {
  alce:    { nome: 'Alce Ancestral', raridade: 'Comum', cor: '#c9a05a', modo: 'prova', desc: 'Guardião das florestas de Lúmen, libertado na Prova do Herói.' },
  lobo:    { nome: 'Lobo da Geada', raridade: 'Raro', cor: '#5ab4ff', modo: 'conquista', req: 'Alcançar o nível 70', prog: d => [d.nivel, 70] },
  javali:  { nome: 'Javali de Guerra', raridade: 'Raro', cor: '#ff6a4a', modo: 'conquista', req: 'Abater 1.000 inimigos', prog: d => [d.abates || 0, 1000] },
  urso:    { nome: 'Urso Couraçado', raridade: 'Épico', cor: '#c07aff', modo: 'conquista', req: 'Jogar por 10 horas', prog: d => [Math.floor((d.tempoJogo || 0) / 60), 600], un: 'min' },
  tigre:   { nome: 'Tigre Rubi', raridade: 'Épico', cor: '#c07aff', modo: 'conquista', req: 'Vencer o andar 25 da Torre dos Desafios', prog: d => [(d.torre && d.torre.max) || 0, 25] },
  bisao:   { nome: 'Bisão Rúnico', raridade: 'Lendário', cor: '#ffb84a', modo: 'conquista', req: 'Refinar uma arma até +10', prog: d => [d.refMax || 0, 10] },
  pantera: { nome: 'Pantera Arcana', raridade: 'Lendário', cor: '#ffb84a', modo: 'craw', preco: 1500 },
  leao:    { nome: 'Leão Soberano', raridade: 'Mítico', cor: '#ff4a7a', modo: 'craw', preco: 3000 },
  kitsune: { nome: 'Kitsune das Nove Caudas', raridade: 'Mítico', cor: '#ff4a7a', modo: 'craw', preco: 4000 },
  dragao:  { nome: 'Dragão Carmesim', raridade: 'Eclipse', cor: '#cfe0ff', modo: 'craw', preco: 6000 },
  grifo:   { nome: 'Grifo Solar', raridade: 'Eclipse', cor: '#ffb030', modo: 'passe', req: 'Passe de Batalha · Temporada 1 · nível 50 (Premium)', desc: 'Grifo real de armadura dourada e rubis, com o estandarte do grifo na sela. Exclusivo da temporada Aurora Partida.' },
};
const VEL_MONTARIA = 0.7; // todas as skins: +70% de velocidade (são só visuais)
const NIVEL_PROVA = 50;
const PROVA_DEF = { id: 'prova', nome: 'Vale do Alce Ancestral', prova: true, nivel: [50, 52], chao: ['#1a2617', '#1e2b1a', '#172214'], caminho: '#3a3122', estilo: 'terra',
  decor: ['pinheiro', 'arvore', 'pedra', 'arbusto', 'cogumeloBrilho'], decals: ['grama', 'folhas', 'flores'], borda: 'pinheiro', densidade: 0, liquido: null, inimigos: [], chefe: null,
  escuridao: 0.35, ciclo: false, clima: 'folhas', neblina: '#9ab89a', tocha: true, vazio: '#060a05', cor: '#c9a05a', desc: 'Clareira sagrada onde o Domador Sombrio mantém o Alce Ancestral acorrentado.' };
const PROVA_LOBOS = 12; // caçadores do Domador a derrotar antes do chefe

/* ---------- Mina de Cristal (lado oeste da vila) ---------- */
const MINA_DEF = { id: 'mina', nome: 'Mina de Cristal', mina: true, segura: false, nivel: [1, 160], chao: ['#26222e', '#2a2534', '#221e2a'], caminho: '#3a3248', estilo: 'pedra',
  decor: ['estalagmite', 'pedra'], decals: ['rachadura', 'runa'], borda: 'parede', densidade: 0, liquido: null, inimigos: [], chefe: null,
  escuridao: 0.55, ciclo: false, clima: 'poeira', neblina: '#a070ff', vazio: '#07050c', cor: '#b46bff', desc: 'Veios de cristal roxo pulsam nas paredes. Minere com calma: alguns levam horas.' };
// tamanhos dos cristais: segundos para quebrar, cristais roxos que dá, bônus de XP (fração do nível) e tempo para crescer de novo
const CRISTAIS = {
  pequeno:   { nome: 'Cristal Pequeno', tempo: 120, qtd: 3, xp: 0.01, regen: 120, esc: 0.7 },
  medio:     { nome: 'Cristal Médio', tempo: 600, qtd: 12, xp: 0.03, regen: 600, esc: 0.95 },
  grande:    { nome: 'Cristal Grande', tempo: 2700, qtd: 45, xp: 0.1, regen: 1800, esc: 1.25 },
  colossal:  { nome: 'Cristal Colossal', tempo: 7200, qtd: 110, xp: 0.25, regen: 3600, esc: 1.6 },
  ancestral: { nome: 'Cristal Ancestral', tempo: 18000, qtd: 300, xp: 0.6, regen: 7200, esc: 2.1 },
};
const MINA_XP_MIN = 0.003; // XP por minuto minerando: 0,3% do nível
function fmtDur(s) { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60; return h ? `${h}h ${String(m).padStart(2, '0')}min` : m ? `${m}min ${String(ss).padStart(2, '0')}s` : `${ss}s`; }

/* ---------- Passe de Batalha ---------- */
const PASSE = { temporada: 1, nome: 'Aurora Partida', inicio: '2026-11-27', dias: 30, niveis: 50, xpNivel: 1000, premium: 950, pularNivel: 150 };
// fontes de XP do passe
const PASSE_XP = { abate: 2, elite: 15, chefe: 120, andarTorre: 80, cristal: { pequeno: 6, medio: 18, grande: 50, colossal: 110, ancestral: 250 } };
const MISSOES_PASSE = {
  dia: [
    { id: 'abates', txt: 'Derrote {n} monstros', n: 80, xp: 150 },
    { id: 'abates2', tipo: 'abates', txt: 'Derrote {n} monstros', n: 200, xp: 250 },
    { id: 'torre', txt: 'Vença {n} andares da Torre dos Desafios', n: 2, xp: 220 },
    { id: 'cristais', txt: 'Quebre {n} cristais na Mina', n: 3, xp: 160 },
    { id: 'chefes', txt: 'Derrote {n} chefe de região', n: 1, xp: 220 },
    { id: 'minutos', txt: 'Jogue por {n} minutos', n: 30, xp: 150 },
    { id: 'pocoes', txt: 'Use {n} poções', n: 6, xp: 100 },
    { id: 'elites', txt: 'Derrote {n} monstros de elite', n: 5, xp: 180 },
  ],
  semana: [
    { id: 'abates', txt: 'Derrote {n} monstros', n: 1000, xp: 700 },
    { id: 'torre', txt: 'Vença {n} andares da Torre dos Desafios', n: 12, xp: 900 },
    { id: 'cristais', txt: 'Quebre {n} cristais na Mina', n: 20, xp: 650 },
    { id: 'chefes', txt: 'Derrote {n} chefes de região', n: 8, xp: 800 },
    { id: 'minutos', txt: 'Jogue por {n} minutos', n: 300, xp: 700 },
  ],
};
// recompensas por nível: g = grátis, p = premium
const PASSE_REC = (() => {
  const g = {}, p = {};
  for (let n = 1; n <= 50; n++) {
    const k = n % 5;
    g[n] = n % 10 === 0 ? { t: 'craw', n: 50 } : k === 1 ? { t: 'pedras', n: 2 } : k === 2 ? { t: 'cristais', n: 10 } : k === 3 ? { t: 'bilhetes', n: 1 } : k === 4 ? { t: 'pocao', id: n > 25 ? 'epica' : 'rara', n: 2 } : { t: 'pedras', n: 3 };
    p[n] = k === 0 ? { t: 'bau', n: 1 } : k === 1 ? { t: 'craw', n: 40 } : k === 2 ? { t: 'pedras', n: 5 } : k === 3 ? { t: 'cristais', n: 30 } : { t: 'bilhetes', n: 2 };
  }
  Object.assign(p, {
    1: { t: 'craw', n: 100 }, 5: { t: 'pocao', id: 'lendaria', n: 3 }, 10: { t: 'bau', n: 1 },
    15: { t: 'traje', id: 'eclipsenegro' }, 20: { t: 'pergaminho', n: 1 }, 25: { t: 'moldura', id: 'solar', cor: '#ff8a1a', nome: 'Moldura Solar' },
    30: { t: 'traje', id: 'griforeal' }, 35: { t: 'pergaminho', n: 1 }, 40: { t: 'titulo', id: 'titulo1', nome: 'Título “Portador da Aurora”' },
    45: { t: 'traje', id: 'aurorasolar' }, 49: { t: 'craw', n: 200 }, 50: { t: 'montaria', id: 'grifo' },
  });
  return { g, p };
})();
const ICONE_REC = { pedras: '💎', cristais: '🔮', bilhetes: '🎟️', craw: '✦', pocao: '🧪', bau: '🎁', pergaminho: '📜', traje: '👘', moldura: '🖼️', titulo: '🏅', montaria: '🦅' };
function nomeRec(r) {
  if (!r) return '';
  switch (r.t) {
    case 'pedras': return `${r.n} Pedras de Refino`; case 'cristais': return `${r.n} Cristais Roxos`; case 'bilhetes': return `${r.n} Bilhete${r.n > 1 ? 's' : ''} da Torre`;
    case 'craw': return `${r.n} Craw`; case 'pocao': { const q = POCOES_RARAS.find(x => x.id === r.id); return `${r.n}× ${q ? q.nome : 'Poção'}`; }
    case 'bau': return 'Baú de Equipamento Épico'; case 'pergaminho': return 'Pergaminho de Proteção'; case 'traje': return `Traje: ${(TRAJE(r.id) || {}).nome}`;
    case 'moldura': return r.nome; case 'titulo': return r.nome; case 'montaria': return `Montaria: ${MONTARIAS[r.id].nome}`;
  }
  return '?';
}
const RARO_REC = r => ['traje', 'montaria', 'titulo', 'moldura'].includes(r.t);
function passeFim() { const [a, m, dd] = PASSE.inicio.split('-').map(Number); return new Date(a, m - 1, dd).getTime() + PASSE.dias * 864e5; }
function semanaStr() { const t = new Date(); t.setHours(0, 0, 0, 0); const seg = new Date(t.getTime() - ((t.getDay() + 6) % 7) * 864e5); return `${seg.getFullYear()}-${seg.getMonth() + 1}-${seg.getDate()}`; }
// sorteio determinístico das missões do dia/semana (iguais para todos os jogadores)
function sortearMissoes(lista, semente, qtd) {
  let h = 0; for (const ch of semente) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const ids = lista.map((_, i) => i), r = [];
  while (r.length < qtd && ids.length) { h = (h * 1103515245 + 12345) >>> 0; const i = ids.splice(h % ids.length, 1)[0]; const m = lista[i];
    if (r.some(x => (x.tipo || x.id) === (m.tipo || m.id))) continue; r.push(m); }
  return r;
}
