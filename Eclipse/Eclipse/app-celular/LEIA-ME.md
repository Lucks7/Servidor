# Eclipse no celular: testar e publicar

## 1. Testar no celular (antes de virar app)

**No próprio celular, pela rede Wi-Fi de casa:**
1. Abra o servidor do jogo no PC, como sempre.
2. Na janela do servidor aparece uma linha **"Na sua rede local: http://192.168.X.X:8080"**. Anote esse endereço.
3. Conecte o celular **no mesmo Wi-Fi** do PC.
4. No celular, abra o Chrome (Android) ou o Safari (iPhone) e digite esse endereço.
5. Deite o celular. Os controles de toque aparecem sozinhos.
6. Opcional: no menu do navegador, use **"Adicionar à tela inicial"** para abrir o jogo como se fosse um app, com o ícone do Eclipse.

> Se não abrir: na primeira vez o Windows pergunta se libera o Node.js na rede. Marque **Redes privadas** e clique em **Permitir**. Se você já negou antes, libere em *Firewall do Windows → Permitir um aplicativo*.

**No PC, simulando um celular:**
1. Abra `http://localhost:8080/?celular=1`.
2. Aperte **F12** e depois **Ctrl+Shift+M**. Isso liga o modo celular do Chrome, em que o mouse vira um dedo.
3. Escolha um celular na lista (ex.: iPhone 12 Pro), clique no ícone de girar para deitar a tela e recarregue com **F5**.

## 2. Transformar em app (Android → Play Store)

**Você precisa de:**
- Node.js (o mesmo que já roda o servidor).
- **Android Studio**, grátis: https://developer.android.com/studio
- Conta de desenvolvedor Google Play: taxa única de US$ 25.
- **Um servidor público com HTTPS.** No celular dos jogadores, o app conversa com o seu servidor pela internet, não pela sua rede de casa. Exemplo: uma VPS ou Render/Railway com um domínio como `https://eclipse.seusite.com.br`.

**Passo a passo:**
1. Abra a pasta `app-celular` no Prompt de Comando (`cmd`).
2. Escreva o endereço do servidor no arquivo **`servidor.txt`**:
   - Para **testar** o app no seu celular pela rede de casa: `http://192.168.X.X:8080`
   - Para **publicar**: `https://eclipse.seusite.com.br`
3. Rode uma vez: `npm install`
4. Rode uma vez: `npx cap add android`
5. Gere os ícones e a tela de abertura: `npm run icones`
6. Abra no Android Studio: `npm run android`
7. No Android Studio:
   - Para **testar**: ligue o celular no cabo USB (com a *Depuração USB* ativada) e clique em ▶ **Run**.
   - Para **publicar**: use *Build → Generate Signed App Bundle* e gere um arquivo **.aab**. Esse é o arquivo que você envia no Google Play Console.

Sempre que mudar o jogo, rode `npm run android` de novo. Ele recopia os arquivos do jogo para dentro do app.

## 3. Transformar em app (iPhone → App Store)

**Você precisa de:**
- Um **Mac** com **Xcode**. A Apple não deixa gerar o app de iPhone no Windows.
- Conta Apple Developer: US$ 99 por ano.

**Passo a passo:**
1. No Mac, rode: `npm install`, depois `npx cap add ios`, depois `npm run icones`.
2. Rode `npm run ios`. O Xcode abre o projeto.
3. No Xcode, escolha o seu *Team* (a conta de desenvolvedor) e rode no iPhone para testar.
4. Para publicar: *Product → Archive → Distribute App → App Store Connect*.

> **Atenção (Apple):** a Apple recusa apps que são "só um site dentro de um app". O Eclipse tem jogo completo, controles próprios e modo offline, o que ajuda. Mesmo assim, descreva bem o jogo na página da loja.

## 4. Antes de publicar, revise

- **Identificador do app:** em `capacitor.config.json`, troque `appId` (`br.com.eclipse.portadores`) por um identificador seu. Ele não pode ser mudado depois de publicar.
- **Política de privacidade:** as duas lojas pedem um link para uma página de política de privacidade.
- **Compras com Craw (PIX):** as lojas exigem que itens digitais vendidos dentro do app usem o sistema de pagamento delas (Google Play Billing / Apple In-App Purchase). Antes de publicar, a loja de Craw por PIX precisa ser **desligada no app** ou trocada pelo sistema da loja. Senão o app pode ser recusado.
