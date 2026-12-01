/* Copia o jogo (../public) para www/ e aponta o app para o servidor escrito em servidor.txt */
const fs = require('fs'), path = require('path');
const ORIGEM = path.join(__dirname, '..', 'public'), DESTINO = path.join(__dirname, 'www');
const IGNORAR = new Set(['editor.html', 'prev.html', 'chibi.js', 'boneco_v3.js', 'gotico.js', 'arteviva.js', 'sw.js']);
const servidor = fs.readFileSync(path.join(__dirname, 'servidor.txt'), 'utf8').trim().replace(/\/+$/, '');
if (!/^https?:\/\/.+/.test(servidor)) { console.error('\n  ✖ Escreva em servidor.txt o endereço do servidor, ex.: https://eclipse.seusite.com.br\n'); process.exit(1); }

fs.rmSync(DESTINO, { recursive: true, force: true });
(function copiar(de, para) {
  fs.mkdirSync(para, { recursive: true });
  for (const n of fs.readdirSync(de)) {
    if (IGNORAR.has(n)) continue;
    const a = path.join(de, n), b = path.join(para, n);
    if (fs.statSync(a).isDirectory()) copiar(a, b); else fs.copyFileSync(a, b);
  }
})(ORIGEM, DESTINO);

// endereço do servidor dentro do app
fs.writeFileSync(path.join(DESTINO, 'js', 'config.js'),
  `'use strict';\nwindow.ECLIPSE_SERVIDOR = ${JSON.stringify(servidor)};\nconst SERVIDOR = String(window.ECLIPSE_SERVIDOR || '').replace(/\\/+$/, '');\n`);

// http (teste em rede local) precisa liberar tráfego sem criptografia; https (publicação) não
const cfgArq = path.join(__dirname, 'capacitor.config.json'), cfg = JSON.parse(fs.readFileSync(cfgArq, 'utf8'));
const http = servidor.startsWith('http://');
cfg.server = Object.assign({}, cfg.server, { androidScheme: http ? 'http' : 'https', cleartext: http });
fs.writeFileSync(cfgArq, JSON.stringify(cfg, null, 2));

console.log(`\n  ✔ Jogo copiado para www/`);
console.log(`  ✔ Servidor do app: ${servidor}${http ? '  (http: só para TESTE — para publicar use https)' : ''}\n`);
