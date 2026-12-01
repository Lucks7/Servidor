'use strict';
/* Endereço do servidor do jogo.
   - Jogando pelo navegador (PC ou celular na mesma rede): deixe vazio ''.
   - No app de celular (Play Store / App Store): coloque o endereço público do seu servidor,
     por exemplo 'https://eclipse.seusite.com.br' (o script do app preenche isso sozinho). */
window.ECLIPSE_SERVIDOR = window.ECLIPSE_SERVIDOR || '';
const SERVIDOR = String(window.ECLIPSE_SERVIDOR || '').replace(/\/+$/, '');
