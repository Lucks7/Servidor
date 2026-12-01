# 🌘 ECLIPSE — Portadores da Aurora

O sol de Velmora foi partido pelo Eclipse, e criaturas das trevas despertaram. Você é um **Portador**: alguém que carrega um fragmento da Aurora no peito. Parta de **Lúmen**, a última cidade iluminada, derrote os 6 Guardiões do Eclipse e reacenda o sol.

## Como instalar e rodar (Windows)

1. Instale o **Node.js versão LTS**: https://nodejs.org (é só avançar até o fim).
2. Extraia a pasta do jogo em qualquer lugar do PC, por exemplo `C:\Jogos\eclipse`.
3. Dê dois cliques em **`iniciar-servidor.bat`**. Uma janela preta abre (é o servidor) e o navegador abre em `http://localhost:8080`.
4. Crie uma conta e depois o seu Portador.

> Deixe a janela preta aberta enquanto houver alguém jogando.

**Atualizando a partir da versão anterior (Shadow Dead):** apague a pasta `public` antiga e coloque a nova no lugar, junto com os outros arquivos. **Não apague a pasta `dados`**, porque é nela que ficam as contas e os saves. Os personagens antigos continuam funcionando e recebem a aparência padrão da versão nova.

No Linux ou no Mac: `./iniciar-servidor.sh` ou `node server.js`. Para usar outra porta: `PORTA=3000 node server.js`.

## Nova criação de personagem (arte pintada) 🎨
- Personagens agora usam arte pintada à mão (4 raças × 2 gêneros), animada: parado, correndo e atacando.
- Abas: **1 · Origem** (gênero, classe, raça) · **2 · Corpo** (físico e altura) · **3 · Cores** (cabelo, armadura, capa — ✦ volta à cor original).
- O traje de cada classe é fixo; só as cores mudam.
- Guardião já tem a arte grande; as demais classes usam a miniatura provisória até chegar a arte nova.
- Trajes da Lyssandra foram aposentados — nova coleção em breve.
- **Dentro do jogo** o herói agora é a mesma arte pintada da criação: pernas animadas ao andar, investida no ataque, vira para o lado que anda e monta só com o tronco na sela. As cores escolhidas valem no jogo e no multiplayer.
- Armas pintadas de cada classe (espada, adagas duplas, cajado, arco) na mão, com golpe animado, brilho/aura da arma, aura da classe nos pés, explosão arcana no cajado, flecha de luz no arco e rastro roxo nas adagas.

## Boneco por peças (novo sistema de personagem) 🛡️
- Personagem montado a partir de peças pintadas (cabeça, tronco, braços, pernas, capa, armas) com esqueleto animado: respira, pisca, corre com passada, golpeia com grito, cavalga sentado e minera.
- Já disponíveis (Humano e Sylvari, masculino e feminino): **Guardião, Tecelão, Lâmina e Patrulheiro**. As demais classes/raças/gêneros entram conforme as folhas de peças chegam (pasta `public/img/boneco/`).

## Multiplayer: jogar junto no mesmo mundo 👥

1. Abra o servidor (de preferência com `compartilhar-na-internet.bat`) e mande o link para os amigos.
2. Cada um entra com a **sua conta** (o modo offline joga sozinho).
3. Na tela de personagens, escolham o **mesmo canal** (Lúmen 1, 2 ou 3). Aparece quantos estão online em cada um.
4. Quem estiver no mesmo canal e no mesmo mapa **vê os outros e enfrenta os mesmos monstros e chefes**.

- **Grupo:** aperte **G** (ou o botão 👥) para ver quem está online e clicar em **Convidar**. O convidado recebe uma janela para Aceitar ou Recusar. Até 4 pessoas. Os membros aparecem à esquerda com vida e mapa, e dá para usar **Ir até** para viajar para o mapa de um amigo.
- **Recompensas:** quem causou dano no monstro ganha XP e loot. Membros do grupo que estão perto também ganham, mesmo sem bater. O loot é individual (cada um tira o seu).
- **Chat:** aperte **Enter**, digite e Enter de novo. Comece com **/g** para falar só com o grupo. (Admins ainda abrem o console com a tecla **'**; no chat, mensagens começando com **;** viram comando para admins.)
- **Chefes:** o tempo de 10 minutos vale para o canal inteiro.
- O primeiro jogador que chega num mapa "hospeda" os monstros dele. Se ele sair ou minimizar o jogo, outro jogador assume sozinho, sem perder a luta. No multiplayer o jogo **não pausa** com janelas abertas.

## Jogar com amigos

O jogo roda no seu PC: **o PC precisa ficar ligado e com o servidor aberto** enquanto os amigos jogam. Cada amigo cria a própria conta na tela inicial, e os saves ficam guardados no seu PC.

### Opção 1: pela internet, sem configurar nada (recomendado)
1. Dê dois cliques em **`compartilhar-na-internet.bat`**. Na primeira vez, ele instala sozinho o *Cloudflare Tunnel*, um programa gratuito que não pede conta.
2. Espere aparecer um link do tipo `https://palavras-aleatorias.trycloudflare.com`.
3. Copie esse link e mande para os amigos.

O link já vem com cadeado (HTTPS) e funciona no PC e no celular. **Ele muda toda vez que você abre o arquivo de novo**, então mande o link novo sempre que reabrir.

### Opção 2: amigos na mesma casa ou no mesmo Wi-Fi
A janela do servidor mostra um endereço `http://192.168.x.x:8080`. Mande esse endereço. Se o Windows perguntar sobre o Firewall, clique em **Permitir**.

### Opção 3: um link FIXO que nunca muda (ngrok, grátis)
1. Dê dois cliques em **`compartilhar-link-fixo.bat`**. Na primeira vez ele instala o ngrok sozinho.
2. Ainda na primeira vez, abre o site do ngrok: crie a conta grátis, copie o **Authtoken** e cole na janela preta (botão direito do mouse), depois ENTER. Isso só é pedido uma vez.
3. Aparece o seu link, do tipo `https://nome-aleatorio.ngrok-free.dev` — **ele é sempre o mesmo**. Mande uma vez para os amigos e pronto.

Bom saber (plano grátis do ngrok):
- Na primeira visita, o amigo vê uma página de aviso do ngrok: é só clicar em **Visit Site**.
- Limite de **1 GB de tráfego por mês** — dá para várias dezenas de horas de jogo em grupo; o uso aparece em dashboard.ngrok.com.
- O nome do link é escolhido pelo ngrok (não dá para trocar no plano grátis).

### Opção 4: seu próprio domínio (ex.: eclipse-jogo.com.br)
Com um domínio comprado (a partir de uns R$ 40/ano) dá para usar Cloudflare Tunnel nomeado: link fixo, sem página de aviso e sem limite de tráfego. Dá mais trabalho para configurar.

## Administradores 👑
- A conta **thelucks7** é administradora fixa (está no `server.js`, em `ADMINS_FIXOS`). Outras contas podem ser adicionadas em `dados/admins.json`.
- Admin abre o console com **'** (aspas) ou digita comandos no chat começando com **;** (ex.: `;skins`, `;montaria`, `;item 6`, `;ajuda`).
- Quando um admin entra no online, todos os canais recebem o anúncio **"👑 O Administrador ... está online!"**, e o nome dele aparece em dourado com **👑 [ADM]** sobre o personagem, no chat e na lista de jogadores.

## Controles

| Teclado e mouse | Controle de videogame | Ação |
|---|---|---|
| W A S D | Analógico esquerdo | Mover |
| Botão esquerdo (segurar) | RT | Ataque. O 3º golpe seguido é um **golpe final** |
| Botão direito ou 1 | X | Habilidade 1 |
| 2 · 3 · 4 | Y · B · LB | Habilidades 2 a 4 |
| Espaço | A | **Investida** (2 cargas, invulnerável) |
| R | RB | **Aurora Desperta** (com o medidor em 100%) |
| Q / F | Direcional ← / → | Poção de vida / mana |
| E | Direcional ↑ | Interagir |
| **H** ou botão 🏠 "Voltar à cidade" | R3 (clique do analógico direito) | **Voltar para Lúmen** a qualquer momento: fique parado 2,5s (4s em luta contra chefe). Mover-se ou levar dano cancela |
| **T** ou botão 🤖 na barra | L3 / Direcional ↓ | **Ataque automático**: Desligado → Ataque → Ataque + habilidades |
| I · C · K · J · M | Select (inventário) | Inventário · Personagem · Habilidades · Jornada · Mapa |
| Esc | Start | Menu |

No controle, a mira gruda sozinha no inimigo mais próximo. Use o analógico direito para mirar manualmente.

## Ataque automático 🤖

Clique no botão **🤖** (último da barra de habilidades) ou aperte **T** para alternar entre 3 modos:
1. **OFF**: você ataca segurando o mouse, como antes.
2. **ATQ** (verde): o personagem bate sozinho no inimigo mais próximo ao alcance da arma. Você só cuida do movimento e da investida.
3. **ATQ+HAB** (dourado): além de bater, usa as habilidades sozinho assim que ficam prontas, sempre guardando 20% da mana para emergências. As habilidades supremas usam a mana que houver.

**Caça automática:** com o automático ligado e sem você apertar as teclas de movimento, o personagem anda sozinho até o monstro mais próximo que estiver dentro do **alcance de visão**. Esse alcance aparece como um círculo verde tracejado em volta dele, e o alvo da caça ganha um marcador verde (vermelho quando está atacando).
- Ajuste o alcance em **Opções → Automático: alcance de visão**: Curto, Médio (padrão) ou Longo.
- Não persegue nada na cidade, nem atrás de paredes, nem com a vida abaixo de 20%. Se travar num obstáculo, troca de alvo sozinho.
- Apertar W/A/S/D assume o controle na hora; ao soltar, a caça continua.

Segurar o botão do mouse retoma a mira manual na hora. A escolha fica salva para a próxima vez.

## Regiões e nível máximo (150)

| Região | Níveis | Guardião |
|---|---|---|
| Bosque Sussurrante | 1–8 | Malakar |
| Picos de Geada Eterna | 8–16 | Ymir |
| Charco das Lamúrias | 16–24 | Morgrath |
| Necrópole de Aldor | 24–32 | Vharaxis |
| Fenda do Eclipse | 32–40 | O Arauto |
| Coroa do Sol Partido | 40–50 | Solenne |

> **Chefes dos mundos 1 a 5** (Bosque até a Fenda do Eclipse): **1 vida**, com fase de fúria na metade da vida.
> **Do mundo 6 em diante** (Coroa do Sol Partido para frente): **5 vidas** com mecânicas (veja "Terras do Eclipse").

| **Dunas de Âmbar** | 50–60 | Ankh-Raset, o Faraó Sem Nome |
| **Forja Primordial** | 60–70 | Ignar, o Forjador de Mundos |
| **Ruínas Afogadas de Thalassa** | 70–80 | Thalassor, o Leviatã Afogado |
| **Cavernas de Prisma** | 80–90 | Prismora, a Rainha de Cristal |
| **Trono do Vazio** | 90–100 | Nihil, o Devorador de Sóis |
| 🌑 **Floresta Umbral** | 100–110 | Morrigan, a Rainha dos Corvos (5 vidas) |
| 🌑 **Cidadela Carmesim** | 110–120 | Valdrak, o Rei Carmesim (5 vidas) |
| 🌑 **Coração do Eclipse** | 120–130 | Eclipsar, o Sol Negro (5 vidas) |
| ⚔️⚔️ **Ruínas Gêmeas de Solmara** | 130–140 | **Dupla:** Solaris, o Irmão Ardente + Selene, a Irmã Gélida |
| ⚔️⚔️ **O Céu Partido** | 140–150 | **Dupla:** Aurion, o Pai da Luz + Nyx, a Mãe da Noite |

- Derrotar o guardião de uma região libera a próxima no Portal. Quem já tinha vencido Solenne ganha as Dunas de Âmbar liberadas automaticamente.
- Cada guardião novo tem um item Único próprio.
- **Despertar (nível 50):** habilidades e passivas passam a subir até o nível 10.
- **Segundo Despertar (nível 100):** habilidades ativas sobem até o nível 15 (passivas continuam no 10).
- **Requisito de nível:** só dá para entrar numa região a partir do nível mínimo dela (ex.: Dunas de Âmbar só no nível 50).
- O **Modo Pesadelo** agora é liberado ao derrotar Nihil, o último guardião. Quem já tinha liberado continua com ele.

## Dificuldade elevada (jornada longa) ⚔️

- Todos os monstros do jogo têm **60% mais vida e 35% mais dano**, chegam em grupos maiores, há mais elites (18%) e eles te percebem de mais longe.
- A **curva de experiência ficou bem mais longa**: subir do 1 ao 150 leva dezenas de horas. Monstros de nível muito abaixo do seu dão pouca XP.
- **Morrer custa caro:** você perde 10% do ouro e 8% do XP do nível atual.

## Chefes em dupla ⚔️⚔️ (os 2 últimos mundos)

- Os dois chefes aparecem **juntos** na arena, cada um com 5 vidas e suas mecânicas. A barra do segundo chefe fica logo abaixo da principal.
- **A partir de 3 vidas, cada um entra em FÚRIA: dano base dobrado** (aura vermelha).
- Se um cair, o outro entra em **Fúria Vingativa** (+25% de dano e velocidade). A vitória só vem quando os dois caem.

## Terras do Eclipse (fim de jogo) 🌑

- Liberadas ao derrotar Nihil. Os monstros são **muito mais fortes** a cada mapa (mais vida, mais dano, mais rápidos), aparecem em grupos maiores e com muito mais elites. Eles têm uma aura escura (vermelha ou dourada).
- **Raridade Lua Nova** 🌑 (a mais forte do jogo, cor prateada, item com fundo de lua escura): 6 atributos, 2 deles fixos e fortes. Só cai nesses 3 mapas:
  - **Chefe: 5% de chance** a cada vez que é derrotado
  - Elite: 0,5% · Monstro comum: 0,05%
- Do **mundo 6 em diante** os chefes têm **5 vidas** (nos mundos 1 a 5 têm 1 vida). Todos batem 40% mais forte, atacam mais rápido e invocam mais ajudantes. Cada barra derrubada é uma vida (os corações no topo). A cada vida perdida o chefe se ergue com uma mecânica nova:
  - **Vida 4 — Selos:** ele fica com escudo dourado (imune). Destrua os Selos espalhados pela arena para quebrar o escudo, e aí ele fica atordoado.
  - **Vida 3 — Eclipse Total:** a tela escurece e aparecem círculos de luz. Entre num círculo antes do tempo acabar ou perca 90% da vida.
  - **Vida 2 — Selos + Eclipse Total juntos.**
  - **Vida 1 — Fúria:** ataques muito mais rápidos, invocações e Eclipse Total frequente.
  - Se você morrer ou fugir, o chefe volta com as 5 vidas.

## Renascimento dos chefes ⏳

- Depois de derrotado, **todo chefe leva 10 minutos para renascer**. O tempo aparece na arena e vale mesmo se você sair do mapa ou do jogo.
- Admin: `;renascer` zera o tempo de todos os chefes.
- Os **monstros comuns renascem o tempo todo**: um grupo eliminado volta uns 35 segundos depois, sempre longe dos jogadores.

## Drops (mais difíceis)

- Monstros comuns soltam item em 6% das vezes, elites em 45%. Chefes soltam 3 itens.
- Chance por item: Comum 52% · Incomum 32% · Raro 12% · Épico 3% · Lendário 0,6% · Sombrio 0,1% (elites e chefes têm um pouco mais).
- Recompensas de missão das Terras do Eclipse dão itens Sombrios. Lua Nova só cai de monstros e chefes.

## Mochila 🎒

- **Vender vários / Desmontar vários:** clique no botão (ou no botão direito de um item → Desmontar…) e marque os itens que quer. A barra mostra quanto você vai ganhar. Há atalhos "Selecionar até Raros" e "Selecionar tudo". Itens travados 🔒 nunca entram; itens Lendários ou melhores pedem confirmação.

- No Inventário, use **🎒 Expandir +8** para comprar mais espaço com ouro: 8.000 → 30.000 → 90.000 → 250.000 → 600.000 (de 40 até 80 espaços).

## Torre dos Desafios 🗼 (vila, lado direito) — nível 70+
- Só entra quem é **nível 70 ou mais**. 100 andares só de chefes (nível 71 no andar 1 até 160 no andar 100), com muito dano.
- Todo chefe tem **2 vidas**. As mecânicas ficam mais complexas conforme você sobe:
  - Andares 1–19: 2ª vida com Eclipse Total (corra para os círculos de luz).
  - 20–39: 2ª vida com Selos de escudo.
  - 40–59: Eclipse Total desde o início + Selos e Eclipse na 2ª vida.
  - 60–69: Fúria na 2ª vida. 70–79: Selos desde o início.
  - 80–100: Fúria + Selos + Eclipse na 2ª vida.
  - Andar 50 = Solaris + Selene, andar 100 = Aurion + Nyx (duplas).
- **Solo ou Equipe:** escolha na janela da Torre. Em equipe, só o líder do grupo inicia o andar e todos recebem o chamado para entrar. O chefe ganha +75% de vida por membro.
- **Drops (não dá equipamentos):** 4 💎 Pedras de Refino de Arma por chefe, 🧪 poções raras (Incomum, Rara, Épica, Lendária; quanto mais alto o andar, melhores), 25% de ✨ Encantamento (garantido a cada 10 andares) e 3% de 📜 Pergaminho de Blindagem.
- A tecla **Q** usa sempre a melhor poção que você tiver. A Lendária cura tudo e ainda regenera vida por 6 s.
- Os andares aparecem em lista vertical (estilo Portal Arcano), do 100 no topo ao 1 embaixo.

## Montarias 🦌 — A Prova do Herói (nível 50)
- Ao chegar no **nível 50**, fale com **Vargo, o Caçador** (na vila) e aceite **A Prova do Herói**.
- Você vai para o **Vale do Alce Ancestral** (instância só sua):
  1. Derrote os **12 caçadores** do Domador (lobos e espectros sombrios).
  2. **Kargrim, o Domador Sombrio** chega **montado no Alce Ancestral** (2 vidas). Na 1ª vida ele luta montado, com investidas rápidas.
  3. Ao perder a 1ª vida, o alce o derruba e foge; Kargrim luta a pé, mais furioso.
  4. Derrotado o Domador, chegue perto do alce e aperte **E** para acalmá-lo.
- Recompensa: **montaria Alce Ancestral** (+70% de velocidade), 25% de um nível em XP, 25.000 de ouro, 2 Bilhetes da Torre e o título **"Cavaleiro do Alce"**.
- **Montar:** tecla **Z** ou o botão 🦌 (acima de "Voltar à cidade"). Precisa estar fora de combate e parado por 1 segundo.
- Você **desmonta** ao atacar, usar habilidade, esquivar ou levar dano. Não dá para montar dentro da Torre.
- No online, os outros jogadores veem você montado.
- Admin: `;montaria` (libera o alce) e `;prova` (vai ao Vale; `;prova 0` refaz a prova do zero).

## Mina de Cristal ⛏ (portão oeste da vila)
- Saia pelo portão oeste da vila (seguindo a estrada de pedras) ou aperte **E** no portão. A mina é um mapa só seu, sem monstros.
- Lá dentro você só usa a **picareta**: nada de ataques, habilidades, Aurora ou montaria.
- Chegue perto de um cristal roxo: aparece **quanto tempo falta** para quebrá-lo. Aperte **E** para minerar e fique parado perto dele.
  - Pequeno 2 min (3 🔮) · Médio 10 min (12 🔮) · Grande 45 min (45 🔮) · Colossal 2 h (110 🔮) · Ancestral 5 h (300 🔮)
- Enquanto minera você ganha **XP a cada minuto** (0,3% do nível) e, ao quebrar, um bônus de XP e os **Cristais Roxos**.
- O tempo é real: pode deixar a aba em segundo plano (até 8 h). Andar pausa a mineração, mas o progresso de cada cristal fica salvo.
- Cristal quebrado cresce de novo depois de um tempo.
- **Refino de armaduras:** na Oficina da Brunna, aba Refinar, selecione qualquer armadura, elmo, luvas, botas ou joia: usa 🔮 Cristais Roxos no lugar das pedras, com as mesmas chances, custos e limite +12 (com Pergaminho de Blindagem no +11/+12).
- Admin: `;cristais N` e `;mina`.

## Trajes Lendários (Lyssandra) 👗
- Layout novo: vitrine do personagem à esquerda e coleção em cartões com mini-retrato à direita.
- **17 trajes** (8 novos: Rosa Sombria, Lobo Lunar, Trovão Antigo, Caçador Abissal, Dragão de Jade, Eclipse Carmesim, Samurai do Crepúsculo, Paladino Real), todos grátis na fase beta.
- Acabamento novo em todas as armaduras de traje: ombreiras em camadas, rebites, gorjal, lâminas no abdômen, saiote de placas, braçadeiras, grevas com joelheira, botas blindadas e elmos exclusivos (kabuto, lobo, coroa, chifres, plumas). Trajes de capuz usam couro com costuras.

## Estábulo de Lúmen 🐎 — skins de montaria
- A casa logo abaixo da Torre virou o **Estábulo de Lúmen**. Fale com **Hilda, a Estribeira** (tecla E) para ver as skins, com prévia animada da montaria com você em cima.
- As skins mudam só o visual (velocidade sempre +70%). Para usar qualquer uma, é preciso ter feito a **Prova do Herói**.
- Como conseguir:
  - Alce Ancestral: Prova do Herói (nível 50)
  - Lobo da Geada: chegar ao nível 70 · Javali de Guerra: abater 1.000 inimigos · Urso Couraçado: 10 horas de jogo
  - Tigre Rubi: vencer o andar 25 da Torre · Bisão Rúnico: refinar uma arma até +10
  - Pantera Arcana ✦1.500 · Leão Soberano ✦3.000 · Kitsune das Nove Caudas ✦4.000 · Dragão Carmesim ✦6.000 (**Craw**, a moeda especial — compre na Loja de Craw)
- Conquista cumprida = botão **Resgatar** no Estábulo.
- Admin: `;craw N` (dá Craw) e `;skins` (libera todas).

## Inventário novo 🎒 (tecla I)
- Visual dourado ornamentado com **ícones pintados** (pasta `public/img/ic/`).
- **Boneco ao vivo** do seu personagem com o equipamento e traje atuais (botões para girar e andar).
- Abas da mochila: **Itens**, **Consumíveis** e **Materiais**.
- **Consumíveis → uso automático:** ligue cada poção e escolha com quantos % de vida (ou mana) ela é usada sozinha. A ordem da lista é a prioridade (Lendária → Épica → Rara → Incomum → Vida comum; Mana à parte). Há um botão geral para ligar/desligar tudo. Não funciona na vila.

## Bilhete da Torre 🎟️ e Empório do Desafio
- Cada andar da Torre custa **1 Bilhete da Torre** (inclusive pelo portal "Subir"). Em equipe, só o líder paga.
- Vencer um andar **pela primeira vez devolve o bilhete**, ou seja, quem está progredindo não perde nada. Repetir andares para farmar gasta bilhete.
- Todo personagem começa com 3 bilhetes. Também caem de **chefes de mapa (25%)** e **elites (1%)** para quem é nível 70+.
- **Empório do Desafio** — Dorian, o Intendente, ao lado da porta da Torre. Estoque renova à meia-noite:
  - 🎟️ Bilhete da Torre — 2.500 ouro — 3 por dia
  - 💎 Pedra de Refino de Arma — 1.500 ouro — 5 por dia
  - 🎁 Baú de Equipamento Épico — 25.000 ouro — 1 por dia (equipamento Épico do seu nível; se for arma, sempre da sua classe)
- Admin: `;bilhete N` e `;emporio` (zera os limites do dia).

## Refino de Arma na Oficina da Brunna (ferreiro) 💎
- Só armas. Usa 1 tipo de pedra. Limite **+12**. Custo por nível: 10, 12, 15, 18, 22, 27, 33, 40, 48, 58, 70, 85 pedras.
- +1 a +5: sempre funciona. A partir do +6 pode **falhar**: você perde as pedras, nunca a arma.
- **+11 e +12**: falhar **destrói a arma**, a não ser que marque o **📜 Pergaminho de Blindagem**.
- Chances: +6 75% · +7 65% · +8 55% · +9 45% · +10 35% · +11 25% · +12 15%.
- **Novo visual:** +6 a +9 lâmina azul brilhante, +10/+11 roxa, +12 chamas douradas.

## Transferência de Arma 🔄 (Oficina da Brunna → aba Transferir)
- Escolha a arma de **origem** e a de **destino**: elas **trocam** o refino, a melhoria e/ou o encantamento (você marca quais). Nada é perdido e nunca falha.
- Custo em ouro e fragmentos, de acordo com o maior nível envolvido.

## Perfil e Títulos 🏅
- Clique no seu **retrato** (canto superior esquerdo) para abrir o Perfil: estatísticas, lema, cor da moldura e títulos.
- Os títulos são ganhos por **Nível** (10, 30, 50, 70, 100, 120, 150), **Mapa** (cada chefe de região derrotado e regiões liberadas) e **Masmorra** (andares 1, 10, 25, 50, 75 e 100 da Torre, e refino +12).
- O título equipado aparece embaixo do seu nome no HUD.

## Cursor do mouse 🖱️
- Em **Opções** (Esc → Opções) escolha entre: Padrão, Mira Dourada, Espada ou Runa Arcana.

## Mecânicas de combate

- **Combo de 3 golpes:** o terceiro golpe seguido avança, causa +60% de dano e empurra o inimigo. Nas classes de distância, o terceiro disparo é um tiro carregado que atravessa inimigos.
- **Investida e Esquiva Perfeita:** você tem 2 cargas de investida. Se desviar no último instante antes de levar um golpe, o tempo fica lento, você recupera uma carga e ganha **3 críticos garantidos**.
- **Postura:** elites e chefes têm uma barra amarela de postura. Golpes finais de combo e habilidades quebram a postura mais rápido. Com a postura quebrada, o inimigo fica atordoado e recebe **+50% de dano**.
- **Aurora:** o medidor enche quando você acerta e abate inimigos. Com 100%, aperte **R**: uma explosão de luz e, por 10s, +35% de dano, +25% de velocidade de ataque e regeneração.
- **Sequência de abates:** abates em sequência dão até +25% de experiência.
- **Áreas vermelhas no chão** avisam que um ataque está chegando. Saia delas ou atravesse com a investida.

## Criação de personagem

São 5 abas: **Origem** (gênero, 4 classes, 4 raças), **Corpo** (físico, altura, pele), **Rosto** (olhos, expressão, marcas, barba), **Cabelo** (12 estilos) e **Estilo** (capa e cores da roupa). Todas as opções de cor têm também um **seletor de cor livre**. O palco mostra o personagem parado, correndo ou atacando, e pode exibir uma prévia com armadura.

Raças: **Humano** (+8% de XP), **Sylvari** (+4% de crítico), **Eclipsado** (+8% de dano de habilidades) e **Aurorino** (+6% de vida).

## Música e efeitos

- **Trilha sonora composta para cada lugar:** Tema do Eclipse (título), Lúmen ao Entardecer, Bosque Sussurrante, Geada Eterna, Águas que Choram, Necrópole de Aldor, A Ferida no Céu e Coroa do Sol. Toda a música é gerada pelo próprio jogo em tempo real, sem arquivos de áudio.
- **Música dinâmica:** quando inimigos atacam, entram tambores e cordas de combate. Os chefes têm uma música própria (*O Guardião Desperta*), que fica mais intensa na fase de fúria.
- **Efeitos sonoros:** passos que mudam com o chão (grama, pedra, neve, lama), sons diferentes para cada raridade de item, fanfarra de nível e de vitória, trovões no Charco das Lamúrias e sons ao passar o mouse e abrir janelas.
- **Efeitos visuais:**
  - pilar de luz ao subir de nível;
  - raios de sol na Aurora e na vitória sobre um chefe;
  - itens que saltam do inimigo ao cair;
  - marcas de queimado e de gelo no chão;
  - rachaduras do Terremoto;
  - almas e ossos subindo ao derrotar inimigos;
  - flashes de impacto;
  - poeira dos passos;
  - relâmpagos;
  - transição suave ao trocar de região;
  - câmera lenta colorida (azul na esquiva perfeita, dourada na vitória, vermelha na morte).
- O volume da música e dos efeitos fica em **Menu → Opções**.

## Trajes lendários 👗 (grátis no BETA)

Fale com **Lyssandra**, na tenda roxa "TRAJES · BETA" a sudeste da fonte de Lúmen, ou clique em **👗 Trajes** no Inventário.

- São 9 trajes, todos de graça durante o beta: Assassino das Sombras, Alvorecer, Eclipse, Inverno Eterno, Infernal, Serafim, Bosque Antigo, Sol Partido e Vazio Estelar.
- O traje **sempre aparece**, por cima de qualquer armadura equipada. É só visual: dano, vida e armadura continuam vindo do seu equipamento.
- Use **Tirar traje** para voltar a mostrar o seu equipamento.

## Passe de Batalha 🦅 (tecla P)
- Abre sozinho ao entrar no jogo e tem um **botão brilhante** no lado esquerdo da tela (mostra o nível e quantas recompensas estão prontas).
- **Temporada 1 — Aurora Partida**: 30 dias (27/11 a 27/12), **50 níveis** de 1.000 XP.
- **Trilha grátis** (todos): pedras de refino, cristais roxos, bilhetes da Torre, poções raras/épicas e Craw.
- **Trilha Premium** (✦ 950 Craw): baús épicos, mais Craw, pergaminhos, poções lendárias e os exclusivos:
  - nível 15 **Vestes do Eclipse Negro** · nível 30 **Couraça do Grifo Real** · nível 45 **Armadura da Aurora Solar** (trajes);
  - nível 25 **Moldura Solar** (perfil) · nível 40 título **Portador da Aurora** · nível 50 montaria **Grifo Solar**.
- Ativar o Premium depois libera na hora tudo o que você já alcançou.
- **XP do passe**: 3 missões diárias + 3 semanais (iguais para todos, sorteadas pela data), abates (+2, elite +15), chefes (+120), andares da Torre (+80) e cristais da Mina (+6 a +250).
- **Pular nível**: ✦ 150 Craw. **Resgatar tudo** pega tudo o que estiver pronto de uma vez.
- Os trajes do passe aparecem na Lyssandra com a etiqueta PASSE e não entram no "pegar todos grátis".
- Admin: `;passe xp N` · `;passe nivel N` · `;passe premium` · `;passe reset` · `;passe missoes`.

## Craw e Loja de Craw ✦ (PIX)
- **Craw** é a moeda especial (antes chamada Eclisitia; o saldo antigo foi mantido). Serve para o Passe Premium, pular níveis e skins de montaria no Estábulo.
- Loja no botão **✦** do menu (só jogando online). Pacotes: R$ 5 = 500 · R$ 10 = 1.100 · R$ 25 = 3.000 · R$ 50 = 6.500.
- O Craw comprado entra no **personagem que estiver jogando** e é salvo no servidor.
- **Configuração**: arquivo `dados/pix-config.json` (criado sozinho na 1ª vez que o servidor liga; fica fora dos zips de atualização, então nunca é sobrescrito).
  - **Modo Mercado Pago (automático)**: cole o Access Token de PRODUÇÃO em `"accessToken"` e reinicie o servidor. O QR é gerado na hora, o jogo confere o pagamento a cada 5 s e o Craw cai sozinho.
    Onde pegar: mercadopago.com.br/developers → Suas integrações → criar aplicação (Pagamentos online / Checkout Transparente) → Credenciais de produção → Access Token. **Nunca compartilhe esse token.**
    Opcional: em `"urlPublica"` coloque seu endereço do ngrok (ex.: `https://seu-nome.ngrok-free.app`) para o Mercado Pago avisar o servidor na hora (webhook).
  - **Modo reserva (sem token)**: usa a sua chave PIX (`"chavePix"`). O jogo mostra QR Code e copia e cola com o código do pedido (ex.: `ECLAB12CD`). Quando o PIX cair no seu banco, confirme no console de admin: `;pix` lista os pedidos, `;pix CODIGO` libera o Craw.
- Ao ligar, o servidor mostra qual modo está ativo. Pedidos ficam em `dados/pix-pedidos.json` (histórico completo, com quem pagou e para qual personagem foi).

## Ícones de perfil 🖼️
- Clique no seu retrato (canto de cima) → **Perfil** → **🖼️ Trocar ícone** (ou clique no próprio emblema).
- Os retratos são feitos com os desenhos do próprio jogo. **Herói**: emblema da classe e o retrato do seu personagem (sempre liberados). **Monstros**: derrote **50** de cada tipo. **Chefes**: derrote o chefe uma vez. **Montarias**: tenha a montaria.
- Bloqueados aparecem como silhueta com 🔒 e a barra de progresso. Ao liberar, aparece o aviso "Novo ícone de perfil!".
- O contador por monstro começa a contar a partir desta atualização (chefes e montarias que você já tem já vêm liberados).
- Admin: `;icones` libera/volta todos.

## Painel do Administrador 👑 (F2)
- Só aparece para contas admin (a sua `thelucks7` já é). Abra com **F2**, com o botão **👑** do menu ou com `;painel` no console.
- **Para quem**: você mesmo (recebe na hora), um jogador online da lista ou **qualquer conta**, mesmo offline (digite o nome da conta).
- **O que dar**: equipamento (raridade + parte + quantidade), item único, ouro, Craw, pedras, cristais, bilhetes, pergaminhos, encantamentos, fragmentos, poções, poção rara, experiência, subir níveis, skin de montaria, traje, Passe Premium e níveis do passe.
- O presente entra no personagem que a pessoa estiver jogando: na hora se estiver online (aparece um aviso grande e uma mensagem no chat, com o seu texto opcional) ou assim que ela entrar no jogo.
- O histórico (quem recebeu, quando e em qual personagem) fica no painel e em `dados/presentes.json`. O servidor também mostra cada envio na janela dele.

## Barra da esquerda
Passe de Batalha, **🏆 Conquistas (O)**, **📖 Bestiário (U)**, **📋 Contratos (Y)**, e cartões que aparecem quando há **evento** ou **Chefe Mundial** (com botão "Ir").

## Livro de Conquistas 🏆 (O)
- 108 conquistas em 7 categorias: Combate, Exploração, Torre e Mina, Forja, Coleção, Social e Passe, e **Secretas** (o nome só aparece quando você libera).
- Cada uma vale pontos (total 2.515). Recompensas por pontos: 100 (150 Craw), 250 (Moldura Glória), 400 (10 Pedras + 3 Bilhetes), 600 (título Colecionador de Glórias), 850 (500 Craw), 1.100 (Moldura Lendária), 1.400 (título Imortal de Lúmen + 1.000 Craw).
- **Vitrine**: clique na ⭐ de até 3 conquistas feitas; elas aparecem no seu perfil público.
- Ranking do servidor ganhou as abas **Conquistas** e **Torre**.

## Bestiário 📖 (U)
- Uma página para cada monstro das regiões, com retrato e 3 estrelas: 10 abates (onde vive e comportamento + ouro), 50 (atributos + ícone de perfil), 200 (espólios + 2 Pedras).
- Dominar (200) todos os monstros de uma região dá **+3% de dano permanente** contra os monstros dela.
- Começa a contar a partir da atualização dos ícones de perfil.

## Mural de Contratos 📋 (Y) e Reputação
- 6 contratos por dia (diferentes para cada herói), de 3 facções: **Ordem do Farol** 🗼, **Liga dos Mineiros** ⛏️ e **Guardiões da Torre** ⚔️. Dão ouro, reputação e um bônus.
- Reputação: Neutro → Amigável (1.500) → Honrado (4.000) → Reverenciado (8.000) → Exaltado (15.000). Cada facção tem uma loja (com ouro) que libera itens por nível, incluindo um equipamento Mítico semanal e títulos + molduras exclusivos no Exaltado.

## Eventos 🎉
- **Fim de semana: +50% de XP** automático (sábado e domingo; dá para desligar no painel admin).
- No **Painel do Administrador (F2)**, coluna da direita: XP 2×, Drop 2×, Ouro 2× ou Festival (tudo 2×) por 1 a 3 horas, ou encerrar. Todos online recebem o aviso.

## Chefe Mundial 🌍
- A cada 2 horas (horas pares, ex.: 14h, 16h) um chefe gigante aparece numa região (gira entre Bosque, Picos, Charco, Necrópole e Fenda) e fica **30 minutos**.
- É o chefe mais forte do jogo: **nível 165, 5 vidas** com todas as mecânicas (selos, Eclipse Total, fúria), ~17.000 de dano por golpe e **46 milhões de vida por barra sozinho** (+27,6 milhões por barra para cada herói a mais no mapa, inclusive quem chega no meio da luta). Sozinho são ~336 milhões no total; com 5 heróis, ~840 milhões.
- Se ninguém o derrotar em 30 minutos, ele se retira.
- Aviso para todo o servidor e cartão vermelho à esquerda com botão **Ir**.
- Quando cai, todos que causaram dano ganham prêmios (Craw, Pedras, equipamento Épico; top 3 ganham mais; 1º ganha Mítico + 3 Poções Lendárias), e o pódio é anunciado.
- Admin: botão "Invocar Chefe Mundial agora" no painel; dá para desligar o automático.

## Desafio Semanal da Torre 🗼
- Toda semana a Torre tem uma regra especial (Fúria, Colosso, Canhão de Vidro, Sede ou Brutalidade), mostrada na janela da Torre junto com o ranking da semana.
- Toda segunda-feira o top 3 recebe prêmios automaticamente (1º: 500 Craw + Mítico + 20 Pedras; 2º: 300 Craw + Mítico; 3º: 150 Craw + 10 Pedras).

## Perfil público 🪪
- Na lista de jogadores (G), botão **Perfil** mostra ícone, título, lema, vitrine de conquistas, pontos, recorde da Torre e reputações do outro jogador.

## Novos comandos de admin
`;rep N` · `;contratos` · `;conquistas` · `;bestiario N`

## Console de admin

Contas admin podem abrir o console com a tecla **'** (aspas) ou **Enter**. Digite `;ajuda` para ver os comandos: `;nivel`, `;ouro`, `;ir <zona>`, `;item`, `;unico`, `;deus`, `;chefe`, `;matar`, `;missao`, `;pedras N`, `;pergaminho N`, `;encant N`, `;refino N` (arma equipada) e `;torre N` (vai ao andar N) entre outros.
- Trajes: `;trajes` libera todos e `;traje <id>` veste um (`;traje off` tira). IDs: sombrio, alvorecer, eclipse, glacial, infernal, serafim, druida, solar, astral.

- A conta chamada `admin` já vem liberada.
- Para liberar outras contas, edite o arquivo `dados/admins.json`, por exemplo: `["admin", "seunome"]`.
- No modo offline, o console fica sempre liberado.

## Qualidade gráfica

Em **Menu → Opções → Qualidade gráfica**, o modo **Automático** (recomendado) baixa a qualidade sozinho se o PC estiver lento. Se o jogo travar, escolha **Média** ou **Baixa**.

## Onde ficam os saves

- `dados/contas.json`: contas. As senhas ficam guardadas com hash scrypt, nunca em texto puro.
- `dados/saves/<conta>/`: personagens. A cada salvamento, o save anterior vira um `.bak`.
- **Backup:** copie a pasta `dados`.

## Estrutura dos arquivos

```
server.js                ← servidor (contas, saves, ranking, admins)
public/index.html        ← telas
public/css/style.css     ← visual da interface
public/js/data.js        ← CONTEÚDO: classes, raças, habilidades, inimigos, chefes, zonas, missões
public/js/items.js       ← itens, atributos, loja, forja
public/js/world.js       ← mapas, terreno, cidade de Lúmen, Grande Farol, cenário
public/js/render.js      ← personagens animados, contorno, luz, clima, efeitos
public/js/entities.js    ← combate, combos, postura, Aurora, IA dos inimigos e chefes
public/js/ui.js          ← HUD, janelas, criação de personagem, tutorial, console
public/js/main.js        ← loop do jogo, teclado, controle, salvamento
public/js/audio.js       ← trilha sonora (sintetizador e partituras) e efeitos sonoros
```

Para atualizar o jogo, substitua só os arquivos que mudaram e aperte **F5**. Só é preciso reiniciar o servidor se o `server.js` tiver mudado.
