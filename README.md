# 🏝️ Rumo ao Farol, Bê

> **Ordem da aventura:** Júnior começa na casa da mãe (Celiane), chama um Uber e dirige até a Chiquinho Sorvetes. Cada missão só libera depois da lembrança anterior, e a lembrança azul só aparece depois de cumprir a missão: sorvete (conchas do Seu Chiquinho) → primeiro beijo → Carnaval (sombrinha da Dona Aurora) → Jalapão (3 fervedouros do Seu Zé) → anel → novo apê (vasos da Dona Berê) → visita obrigatória à casa da Celiane (Uber de ida e volta, +1 coração dourado) → Chile (nariz do Gelinho) → **Rio de Janeiro (barqueiro Seu Marcos: 3 boias no mar perto da areia; Cristo pequeno com a placa I ♥ RIO, perto do barco; botão 🗺️ no canto mostra o mapa completo)** → nossa vida (gatinhos que fugiram da nossa casa) → Seu Albano entrega a chave (só com as 9 lembranças **e** todos os corações) → portão → farol.

Um jogo de exploração em pixel art, feito com amor para o Júnior.
HTML + CSS + JavaScript puro, **sem build**, instalável como aplicativo (PWA) e com suporte offline.

## Como jogar

- **Celular:** joystick virtual (esquerda) para andar e botão ♥ (direita) para interagir.
- **Computador:** `WASD` ou setas para andar, `E` ou `Enter` para interagir.
- Encontre as **9 lembranças** (brilhos azuis), junte corações, ajude os moradores e chegue ao farol.
- Não há inimigos, vidas ou como perder. O progresso é salvo automaticamente no aparelho.
- No menu (`⋯`, canto superior direito) há som, "reler a carta" e o botão discreto de **reiniciar**.

---

## 🛠 Modo teste (só para você, Deivid)

Para validar qualquer parte sem refazer o jogo inteiro, abra o jogo com `?teste` no final do endereço:

`https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/?teste`

- Aparece um botão vermelho **🛠 TESTE** no canto da tela. Ele abre um painel com atalhos: ir direto para qualquer uma das 8 etapas, a visita à casa da Celiane, "tudo pronto → Seu Albano", "com a chave → portão", "farol aceso → abraço e carta" e "final concluído → modo livre".
- O modo teste usa um **save separado**. O progresso de verdade do Júnior não é tocado.
- **Não envie esse link ao Júnior.** Sem o `?teste` o painel não existe.

## 🎁 Depois do final (modo livre)

Depois da carta, o Júnior pode continuar explorando e brincando na ilha. Os textos estão em `js/content.js`, no bloco `pos`.

- **Deivid** (no farol): conversar, fazer um piquenique, tirar foto juntos e pedir pra ele acompanhar atrás do Júnior.
- **Niko e Gato** (na varanda da casa): fazer carinho, brincar com a bolinha e chamar os dois para seguirem o Júnior.
- **Modo foto** (botão 📸 ou menu): foto em moldura polaroid, que pode ser salva ou compartilhada.
- **Álbum de lembranças** (menu): reabre todas as lembranças já encontradas e a carta.
- **Pesca e conchas**: 5 pontos com placa pela praia. Boiar de novo nos fervedouros do Jalapão.
- **Bilhetinhos do Deivid**: 6 garrafas escondidas na areia (também podem ser pescadas) e um 7º bilhete fixo, em cima da canga na Praia de Tabatinga 2.
- **Passeio de veleiro**: no cais do Rio de Janeiro (canto sudoeste da pontinha do Cristo, ao lado do Seu Marcos), o Júnior toca em **Embarcar** e navega pelo mar com o Deivid, o Niko e o Gato a bordo. O passeio só existe depois do final do farol (o Seu Marcos avisa no fim da missão das boias que ele ganhou o passeio) e só sai se os três estiverem seguindo o Júnior; se faltar alguém, o jogo diz quem chamar. A terra bloqueia o barco; para descer, chegue perto da areia e toque em **Desembarcar** (ou escolha "Voltar ao cais" se estiver longe). Antes do final, o barco só aparece como enfeite.
- **Escritório da casa**: entre na porta da casa dos Bês e veja as duas mesas (Deivid com dois monitores, Júnior com a caneca de café) e os gatos, o Niko na prateleira da janela e o Gato no teclado.
- **Pôr do sol e noite** (menu "Horário"): o céu muda, aparecem vaga-lumes e a música fica mais lenta.

## ✏️ O que você deve personalizar

Tudo que é texto está em **`js/content.js`**. Procure por `✏️ EDITE AQUI`.

| O quê | Onde |
|---|---|
| Nome do jogo e subtítulo | `titulo`, `subtitulo` no topo de `js/content.js` |
| Título e texto das 9 lembranças | lista `lembrancas` |
| **Carta final** (⚠️ é um rascunho, troque pelas suas palavras) | objeto `carta` |
| Falas dos moradores e das missões | objeto `npcs` |

### 📸 Onde colocar as fotos das lembranças

Coloque as imagens na pasta **`assets/fotos/`** com exatamente estes nomes:

| Lembrança | Arquivo |
|---|---|
| 1. A casquinha e o nariz sujo | `assets/fotos/lembranca1.jpg` |
| 2. O primeiro beijo e o primeiro "amei" (2 fotos) | `lembranca2b.jpg` e `lembranca2a.jpg` |
| 3. Rua da Aurora (Carnaval em Recife) | `assets/fotos/lembranca3.jpg` |
| 4. Jalapão, nossa primeira viagem | `assets/fotos/jalapao.jpg` |
| 5. O anel na areia | `assets/fotos/lembranca4.jpg` |
| 6. O nosso novo apê (3 fotos) | `lembranca5.jpg`, `lembranca5b.jpg`, `lembranca5c.jpg` |
| 7. A primeira neve, Chile (3 fotos) | `lembranca6.jpg`, `lembranca6b.jpg`, `lembranca6c.jpg` |
| 8. Rio de Janeiro: aos pés do Cristo | `assets/fotos/rio3.jpg` (e `rio1`, `rio2`, `rio4`, `rio5`, `rio6`) |
| 9. Nossa vida: casa, gatos e estrada | `assets/fotos/lembranca7.jpg` |

- Tamanho ideal: ~900 px de largura, até ~300 KB cada (formato horizontal 4:3 fica melhor).
- Enquanto uma foto não existir, o jogo mostra uma moldura "Aqui vai uma foto nossa ♥". Para ver o nome do arquivo esperado dentro da moldura, abra o jogo com `?dev` no final do endereço.
- Se preferir outro formato (`.png`, `.webp`) ou outro nome, é só mudar o campo `foto:` da lembrança em `js/content.js`.
- Depois de trocar fotos ou textos, **aumente o número `VERSION` em `sw.js`** (por exemplo `'v2'`) para que o aparelho do Júnior baixe a versão nova.

---

## 🚀 Publicar no GitHub Pages

1. Crie um repositório (por exemplo `ilha-dos-bes`) e envie todos os arquivos desta pasta para a branch `main`.
2. No GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, branch `main`, pasta `/ (root)`, e salve.
3. Em ~1 minuto o jogo estará em `https://SEU-USUARIO.github.io/ilha-dos-bes/`.

Todos os caminhos são relativos, então funciona em subdiretórios do GitHub Pages sem ajuste.

### Testar no computador

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

(O service worker e a instalação só funcionam em `https://` ou `localhost`, não ao abrir o arquivo direto.)

---

## 📲 Como o Júnior instala o atalho

Depois de instalado, o jogo abre em **tela cheia, como um aplicativo**, e funciona **offline** (abra uma vez com internet).

### Android (Chrome)
1. Abra o link do jogo no **Chrome**.
2. Toque no botão **"Instalar jogo"** na tela inicial (ou no menu `⋮` do Chrome → **Instalar app** / **Adicionar à tela inicial**).
3. Confirme. O ícone do farol aparece na tela inicial.

### iPhone / iPad (Safari)
1. Abra o link no **Safari** (precisa ser o Safari).
2. Toque em **Compartilhar** (o quadrado com a seta para cima, na barra de baixo).
3. Role e escolha **Adicionar à Tela de Início**.
4. Toque em **Adicionar**. Pronto!

O próprio jogo mostra esse passo a passo na tela inicial ("Como instalar no iPhone").

> 💡 **Dica:** instale o atalho **antes** de começar a jogar. No iPhone, o app instalado guarda o progresso separado do Safari, então o jogo salvo no navegador não aparece no atalho (e vice-versa).

---

## 🗂️ Estrutura

```
index.html              página única (meta tags de iPhone/Android)
style.css               interface (HUD, diálogos, carta, telas)
manifest.webmanifest    nome, cores e ícones do app
sw.js                   service worker (cache offline)
js/content.js           ✏️ todos os textos
js/sprites.js           pixel art desenhada por código
js/map.js               mapa da ilha, colisões, posições
js/audio.js             sons e música gerados por código
js/game.js              motor do jogo
icons/                  ícones 192/512, maskable e apple-touch-icon
assets/fotos/           ✏️ fotos das lembranças
tools/gen_icons.py      gera os ícones (opcional)
```

Toda a arte e todos os personagens são originais, desenhados por código — nada foi copiado de outros jogos.

## 🔧 Dicas

- **Reiniciar:** menu `⋯` → *Reiniciar jogo*. Ou limpe os dados do site.
- **Modo teste:** adicione `?dev` ao endereço para ver nomes de arquivos nas molduras de foto.
- **Mudar a aparência dos personagens:** objeto `STYLES` em `js/sprites.js` (`junior` e `deivid`).


> **Itens das missões:** conchas, sombrinha, cenoura, vasos, fervedouros e gatinhos mudam de lugar toda vez que o jogo é aberto. As lembranças (brilhos azuis) e os corações ficam sempre no mesmo lugar. Para repetir um sorteio ao testar, abra com `?seed=123`.


## 🏖️ Praia de Tabatinga 2
A praia preferida do casal tem falésia, pedras e mar calmo, sem barracas nem coqueiros: só as cadeiras listradas azul e branco, o guarda-sol azul e branco e a canga estendida na areia. Para **Sentar** ali, o Júnior precisa estar com o Deivid junto (depois do final, chamando o Deivid pelo menu ⋯): os dois sentam, um em cada cadeira, e abre a galeria. Antes disso, só aparece uma mensagem pedindo o Deivid. O texto está em `js/content.js`, em `abertura.tabatinga`.

## 💌 Bilhete de abertura
Na primeira vez que o jogo é aberto, antes da narração, aparece um bilhete "Para o Júnior" com o botão "Abrir o jogo". Para mudar o texto, edite `abertura.bilhete` em `js/content.js`.

## 🌴 Depois do final
Ao tocar em **Explorar a ilha**, o jogo mostra a lista **"O que fazer agora?"** (a mesma lista fica no menu ⋯). No alto da tela aparece um contador **💌 n/7** com os bilhetes do Deivid encontrados. O texto da lista fica em `o_que_fazer` no `js/content.js`.

## 💡 Dicas nas missões
Ao voltar a falar com quem pediu a ajuda (ou com a nossa casa, na missão dos gatos) durante uma missão, aparece o botão **Pedir uma dica**. A pista diz a região da ilha e um ponto de referência perto (por exemplo, "no sul da ilha, perto da sorveteria"), sem seta. Os textos ficam em `dica` no `js/content.js`, incluindo a lista de pontos de referência.

## 📸 Galerias de fotos
As fotos do Rio agora fazem parte da lembrança 8, ao pé do Cristo Redentor em miniatura (ponta de terra no sudeste da ilha, ao lado do barco). Ao **Sentar** na Praia de Tabatinga 2, abre a galeria da **Tabatinga 2**. As legendas ficam em `galerias` no `js/content.js`. Elas não contam como lembranças.

## 📸 Onde colocar mais fotos
Coloque os arquivos em `assets/fotos/`. Cada lembrança aceita várias fotos pelo campo `fotos: [...]` em `js/content.js`. Se criar nomes novos, acrescente-os na lista `PHOTOS` do `sw.js` e aumente o número de `VERSION`, para o modo offline guardar as fotos também.


### Depois do final (Tabatinga 2, Celiane, Chiquinho)
Só com o Deivid seguindo: na Tabatinga 2 os dois sentam de frente (a leitura abre só na 1ª vez; para levantar, é só andar ou tocar em **Levantar**); na casa da Celiane ela sai, chama para comer e o Júnior diz que volta outro dia (sem o Deivid, ela pergunta por ele); no Seu Chiquinho aparece **Tomar um sorvete**. Os textos estão em `celianeDepois` e `sorvete`, em `js/content.js`.
