/* ==========================================================================
   ILHA DOS BÊS — TEXTOS DO JOGO
   --------------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar para mudar textos.
   Procure por  ✏️ EDITE AQUI  para achar o que pode (e deve) ser personalizado.
   ========================================================================== */

window.CONTENT = {

  /* ---------- Tela inicial ---------- */
  titulo: "Rumo ao Farol, Bê",                       // ✏️ EDITE AQUI: nome do jogo
  subtitulo: "Uma aventura para o Júnior",      // ✏️ EDITE AQUI
  dica_inicio: "Explore a ilha, ajude os moradores e encontre as 9 lembranças da nossa história, na ordem em que aconteceram, e junte todos os corações.",

  /* ---------- Abertura: casa da mãe, Uber e a viagem até a Chiquinho ---------- */
  /* Galerias de fotos que não são lembranças (abrem pela placa de viagens e pela Praia de Tabatinga 2). */
  galerias: {
    tabatinga: {
      rotulo: "Nossa praia", titulo: "Praia de Tabatinga 2",
      texto: "Falésia, areia clara e mar calmo. A gente sempre com cara de quem está exatamente onde queria estar.",
      fotos: [
        { src: "assets/fotos/tabatinga1.jpg", pos: "50% 40%", legenda: "A falésia ao entardecer" },
        { src: "assets/fotos/tabatinga2.jpg", pos: "50% 55%", legenda: "De mãos dadas pela areia" },
        { src: "assets/fotos/tabatinga3.jpg", pos: "50% 45%", legenda: "Debaixo da falésia" },
        { src: "assets/fotos/tabatinga4.jpg", pos: "50% 35%", legenda: "Na areia" },
        { src: "assets/fotos/tabatinga5.jpg", pos: "50% 55%", legenda: "Nós dois por aqui" }
      ]
    }
  },

  abertura: {
    bilhete: {
      titulo: "Para o Júnior 💌",
      linhas: [
        "Bê,",
        "Eu fiz este jogo escondido, pensando em você a cada detalhe.",
        "A ilha inteira é feita de nós dois: dos lugares que a gente viveu, das viagens, dos nossos gatinhos e de tudo que ainda vem por aí.",
        "Passeie sem pressa, converse com todo mundo e ajude quem precisar. No caminho você vai encontrar lembranças nossas e, no fim, um farol com uma pessoa te esperando.",
        "Feito com muito amor,",
        "Deivid"
      ],
      botao: "Abrir o jogo ♥"
    },
    tabatinga: {
      sentar: [
        "🏖️ Praia de Tabatinga 2",
        "A falésia ali atrás, as pedrinhas na areia e o mar mansinho. Aqui não tem barraca nem coqueiro: só as nossas cadeiras listradas, o nosso guarda-sol e a nossa canga.",
        "Desde o começo, a Tabatinga 2 é a nossa praia preferida. É a calmaria daqui que combina tanto com a gente. 💙"
      ],
      falta_deivid_antes: [
        "Duas cadeiras listradas, lado a lado, de frente para o mar. 💙",
        "Uma delas está vazia… Falta o Deivid. Quando o farol acender, volte aqui com ele."
      ],
      falta_deivid: [
        "Duas cadeiras listradas, lado a lado, de frente para o mar. 💙",
        "Pra sentar, o Deivid precisa estar junto. Chame ele pelo menu (⋯) e volte aqui."
      ],
      barco_antes: [
        "Um veleiro azul e branco balança devagarinho no cantinho do Rio de Janeiro, perto do Cristo.",
        "Parece estar esperando por vocês… quem sabe mais tarde, depois do farol. ⛵"
      ]
    },
    narrador: [
      "Júnior, esta ilha foi feita pra você. 💙",
      "Hoje você tem um encontro: vai tomar sorvete na Chiquinho Sorvetes com um rapaz que conheceu pelo Tinder.",
      "Você está na casa da sua mãe, a Celiane, que fica bem longe da orla. Que tal chamar um Uber?"
    ],
    celular: {
      titulo: "Uber",
      pergunta: "Para onde vamos?",
      destino: "Chiquinho Sorvetes",
      destinoSub: "Busto de Tamandaré, João Pessoa",
      pedir: "Pedir carro",
      buscando: "Procurando motorista por perto…",
      achou: "Motorista encontrado!",
      motorista: "Júnior",
      carro: "Carro azul-marinho · chegando agora",
      viagem: "Viagem longa: 14 km · cerca de 25 min",
      piada: "Ué… o motorista é você! 😅",
      entrar: "Entrar no carro"
    },
    dirigir: "Dirija até a Chiquinho Sorvetes! Siga a seta 🍦",
    chegada: [
      "Chegou! Dá pra sentir o cheirinho de casquinha no ar. 🍦",
      "Tem um rapaz te esperando ali na frente do mar… mas primeiro, fale com o Seu Chiquinho."
    ],
    casaMae: ["A casa da Celiane, sua mãe. Antes, quando você saía da minha casa pra vir pra cá, dava saudade de você. Hoje a gente vem aqui quase sempre juntos. 💜"]
  },

  /* ---------- Depois do final: visita à Celiane e sorvete no Chiquinho (✏️ rascunhos, edite à vontade) ---------- */
  celianeDepois: {
    com: [
      { nome: "Júnior", falas: ["Toc, toc… 🚪"] },
      { nome: "Celiane", falas: ["Juninho! Que surpresa boa! E o Deivid junto, que alegria! 💜", "Fiz aquela comida que você adora, meu filho. Tá quentinha! Venham comer com a gente."] },
      { nome: "Deivid", falas: ["Que cheiro bom vindo daí…"] },
      { nome: "Júnior", falas: ["Hoje a gente tá só passando, mainha. Mas outro dia a gente volta pra comer com a senhora, combinado?"] },
      { nome: "Celiane", falas: ["Combinado! Mas não demorem, hein? Vou guardar um pratinho pra vocês dois. 💜"] }
    ],
    sem: [
      { nome: "Júnior", falas: ["Toc, toc… 🚪"] },
      { nome: "Celiane", falas: ["Juninho! Que saudade, meu filho! E o Deivid, cadê ele?"] },
      { nome: "Júnior", falas: ["Tá por aí, mainha. Hoje eu tô só passando."] },
      { nome: "Celiane", falas: ["Fiz aquela comida que você gosta! Chama o Deivid e venham os dois comer.", "Se não der hoje, outro dia vocês voltam juntos. Vou guardar um pratinho. 💜"] },
      { nome: "Júnior", falas: ["Combinado, mainha. Outro dia a gente volta, os dois."] }
    ]
  },
  sorvete: {
    titulo: "Seu Chiquinho",
    botao: "Tomar um sorvete 🍦",
    sem: ["Sozinho, Júnior? Sorvete bom é sorvete dividido! Volta aqui com o Deivid, que eu capricho nas casquinhas. 🍦"],
    com: [
      { nome: "Seu Chiquinho", falas: ["Duas casquinhas saindo! 🍦🍦", "Podem sentar aí na frente, de frente pro mar."] },
      { nome: "", falas: ["Os dois sentam em frente à sorveteria, com a brisa do mar e uma casquinha na mão.", "O Júnior dá uma mordida enorme… e fica com o nariz todo sujo de sorvete. 😅"] },
      { nome: "Deivid", falas: ["Parado, Bê. Deixa que eu limpo."] },
      { nome: "Júnior", falas: ["Foi aqui que tudo começou, né, Bê? Eu lembro até hoje. 💙"] }
    ]
  },

  /* ---------- As 9 lembranças ----------
     foto: caminho da imagem dentro do repositório.
     ✏️ EDITE AQUI: coloque suas fotos em  assets/fotos/  com EXATAMENTE
     estes nomes (jpg) — ou mude o caminho abaixo. Tamanho ideal: ~900px de
     largura, até 300 KB cada.
     Se o arquivo não existir, aparece uma moldura "foto em breve". */
  lembrancas: [
    {
      id: "sorvete",
      missao: "chico",
      titulo: "A casquinha e o nariz sujo",
      foto: "assets/fotos/lembranca1.jpg",
      fotoPos: "50% 38%",
      legenda: "Chiquinho Sorvetes, João Pessoa",
      texto:
        "A gente se conheceu pelo Tinder e marcou de tomar um sorvete na Chiquinho Sorvetes. " +
        "Você saiu da casa da sua mãe de Uber e a gente se encontrou ali, de frente pro mar. " +
        "Cada um pegou a sua casquinha e sentamos bem em frente à sorveteria. " +
        "Você abocanhou o sorvete e sujou o nariz — e eu, sentado de frente pra você, limpei. " +
        "Você achou tão fofo que lembra até hoje. Eu também lembro, Bê. Foi ali que tudo começou."
    },
    {
      id: "beijo",
      titulo: "O primeiro beijo e o primeiro \"amei\"",
      // Várias fotos: toque na foto para trocar. ratio = proporção da moldura (largura/altura).
      fotos: [
        { src: "assets/fotos/lembranca2b.jpg", legenda: "Depois do nosso primeiro encontro" },
        { src: "assets/fotos/lembranca2a.jpg", legenda: "Abraços de despedida" }
      ],
      ratio: "9 / 8",
      texto:
        "Quando o sorvete acabou, fomos caminhar na areia, bem em frente ao mar, pertinho do Busto de Tamandaré. " +
        "Sentamos ali mesmo e demos o nosso primeiro beijo. Naquela noite, as mensagens vieram logo: \"foi melhor do que imaginei\", \"eu também achei\", \"tu é muito lindo, por fora e por dentro\". " +
        "No começo a gente ainda não morava junto. Você passava uns dias comigo e depois voltava pra casa da sua mãe, de coração apertado, e eu ficava com o meu apertado também. " +
        "Os abraços de despedida eram longos, daqueles que a gente não queria soltar. Cada encontro era uma desculpa pra ver você de novo."
    },
    {
      id: "namoro",
      missao: "aurora",                     // a lembrança só aparece depois de cumprir esta missão
      titulo: "Rua da Aurora",
      fotos: [
        { src: "assets/fotos/lembranca3.jpg", pos: "50% 50%", legenda: "Carnaval em Recife" },
        { src: "assets/fotos/carnaval2.jpg", pos: "50% 38%", legenda: "No Carnaval, de Mario e Luigi" }
      ],
      texto:
        "Viajamos pra Recife pro Carnaval e, na Rua da Aurora, você se ajoelhou e me pediu em namoro. " +
        "Eu aceitei na hora, com o coração disparado, no meio da folia e das sombrinhas coloridas de frevo."
    },
    {
      id: "jalapao",
      missao: "ze",
      titulo: "Jalapão: a nossa primeira viagem",
      // Várias fotos: toque na foto para trocar.
      fotos: [
        { src: "assets/fotos/jalapao2.jpg", pos: "50% 35%", legenda: "Começando a viagem, com destino ao Jalapão" },
        { src: "assets/fotos/jalapao.jpg", pos: "50% 55%", legenda: "Em cima do carro, de frente pra serra" },
        { src: "assets/fotos/jalapao3.jpg", pos: "50% 40%", legenda: "Cachoeira de água cor de chá" },
        { src: "assets/fotos/jalapao4.jpg", pos: "50% 45%", legenda: "Água transparente" },
        { src: "assets/fotos/jalapao5.jpg", pos: "50% 40%", legenda: "Boiando juntos" }
      ],
      texto:
        "Depois do namoro, a nossa primeira viagem juntos foi pro Jalapão. A gente ainda nem morava junto. " +
        "Boiamos nos fervedouros, vimos as dunas e a natureza mais linda que a gente já tinha visto, e ainda teve beijo em cima do carro, de frente pra serra. " +
        "Foi ali que eu descobri como é bom viajar com você."
    },
    {
      id: "casamento",
      titulo: "A aliança na areia",
      foto: "assets/fotos/lembranca4.jpg",
      fotoPos: "50% 75%",
      legenda: "Praia: o dia da nossa aliança",
      texto:
        "Num outro dia, ainda antes de morarmos juntos, eu levei uma aliança até a areia da praia porque quis selar o nosso compromisso. " +
        "Você aceitou. " +
        "Foi o nosso \"sim\" mais bonito: a gente na beira do mar, e a vida inteira pela frente."
    },
    {
      id: "mudanca",
      missao: "lala",
      titulo: "O nosso novo apê",
      // Várias fotos: toque na foto para trocar.
      fotos: [
        { src: "assets/fotos/lembranca5.jpg", pos: "50% 42%", legenda: "Nós dois no nosso primeiro apê" },
        { src: "assets/fotos/lembranca5b.jpg", pos: "50% 60%", legenda: "O apê em obra: tudo por fazer" },
        { src: "assets/fotos/lembranca5c.jpg", pos: "50% 57%", legenda: "A chave do nosso começo" }
      ],
      texto:
        "Depois da aliança, chegou a hora de morar juntos. Entre caixas, plantas e vasos espalhados por todo canto, a gente se mudou pro nosso novo apê. " +
        "Você, com o seu olho de designer, transformou cada cantinho, e foi assim que um apartamento virou o nosso lar."
    },
    {
      id: "chile",
      requer: "visita",                     // só libera depois da visita à casa da Celiane
      missao: "gelinho",
      titulo: "A primeira neve",
      // Várias fotos: toque na foto para trocar.
      fotos: [
        { src: "assets/fotos/lembranca6.jpg", pos: "50% 58%", legenda: "Chile: a primeira neve" },
        { src: "assets/fotos/lembranca6b.jpg", pos: "50% 20%", legenda: "Um beijo na neve" },
        { src: "assets/fotos/lembranca6c.jpg", pos: "50% 68%", legenda: "Nossa primeira viagem internacional" }
      ],
      texto:
        "Já morando juntos, a gente embarcou pro Chile: a sua primeira viagem internacional e o dia em que você conheceu a neve pela primeira vez. " +
        "Fizemos passeio atrás de passeio, e eu amei estar do seu lado em cada um deles. " +
        "Foi ali, no meio da neve, de óculos de esqui e bochecha vermelha de frio, que eu tive certeza de que quero viajar o mundo com você."
    },
    {
      id: "rio",
      missao: "marcos",
      titulo: "Rio de Janeiro: aos pés do Cristo",
      fotos: [
        { src: "assets/fotos/rio3.jpg", pos: "50% 35%", legenda: "Aos pés do Cristo" },
        { src: "assets/fotos/rio1.jpg", pos: "50% 55%", legenda: "Na areia branca" },
        { src: "assets/fotos/rio2.jpg", pos: "50% 45%", legenda: "De bike, de frente pra Lagoa" },
        { src: "assets/fotos/rio4.jpg", pos: "50% 40%", legenda: "No aquário" },
        { src: "assets/fotos/rio5.jpg", pos: "50% 55%", legenda: "No labirinto de espelhos" },
        { src: "assets/fotos/rio6.jpg", pos: "50% 55%", legenda: "No show do RBD" }
      ],
      texto:
        "Tem viagem que vira um álbum inteiro: o Rio de Janeiro foi uma dessas. Bike na Lagoa, o Cristo Redentor lá no alto, o aquário, o labirinto de espelhos e o show do RBD. " +
        "Cada passeio virou uma foto e muitas lembranças pra recordar. " +
        "Ali, aos pés do Cristo, com o mar do nosso lado, eu pensei: é isso, viajar o mundo com você é a melhor parte da minha vida."
    },
    {
      id: "vida",
      missao: "cleide",
      titulo: "Nossa vida: casa, gatos e estrada",
      fotos: [
        { src: "assets/fotos/lembranca7.jpg", pos: "50% 20%", legenda: "Nosso lar, Niko e Gato" },
        { src: "assets/fotos/vida2.jpg", pos: "50% 28%", legenda: "O aniversário do Niko 🎂" }
      ],
      texto:
        "No nosso lar, o Niko e o Gato viraram nossos filhos, e a casa ficou completa. " +
        "A gente ama viajar: Jalapão, Recife, Natal, a nossa Praia de Tabatinga 2… e compramos o nosso primeiro carro. " +
        "Trabalhamos lado a lado, em casa, no mesmo escritório. " +
        "Hoje somos muito mais que companheiros: somos o braço direito um do outro."
    }
  ],

  /* ---------- Dicas das missões: "Pedir uma dica" aparece quando o Júnior volta a falar com quem pediu a ajuda ---------- */
  dica: {
    titulo: "Precisa de uma ajudinha?",
    botao: "💡 Pedir uma dica",
    modelos: {
      chico:   "Se não me engano, vi uma concha brilhando {onde}.",
      aurora:  "Acho que vi a minha sombrinha de frevo {onde}.",
      lala:    "Um dos vasos está {onde}.",
      ze:      "Tem um fervedouro escondido {onde}.",
      gelinho: "Dá uma olhada: a cenoura está {onde}.",
      marcos:  "Eu vi uma boia boiando no mar, {onde}.",
      cleide:  "Pelas pegadinhas na porta, parece que o {gato} está {onde}."
    },
    // pontos de referência (x, y em tiles) usados para dizer "perto de…". ✏️ EDITE AQUI se quiser mudar os nomes.
    lugares: [
      { x: 24, y: 9, txt: "perto do farol" }, { x: 9, y: 11, txt: "perto da casa da Celiane" }, { x: 9, y: 22, txt: "perto da ponte do rio" },
      { x: 14, y: 16, txt: "perto dos sobrados da Rua da Aurora" }, { x: 16, y: 8, txt: "perto da neve do Chile" }, { x: 36, y: 12, txt: "perto das dunas do Jalapão" },
      { x: 28, y: 14, txt: "perto da praça das viagens" }, { x: 14, y: 31, txt: "perto da sorveteria" }, { x: 27, y: 32, txt: "perto do Busto de Tamandaré" },
      { x: 14, y: 26, txt: "perto da horta" }, { x: 20, y: 20, txt: "perto da nossa casa" }, { x: 28, y: 20, txt: "perto da casa azul" },
      { x: 34, y: 27, txt: "perto da casa verde" }, { x: 40, y: 27, txt: "perto da Praia de Tabatinga 2" }, { x: 41, y: 37, txt: "perto do Cristo do Rio de Janeiro" },
      { x: 24, y: 32, txt: "perto do calçadão" }
    ]
  },

  /* ---------- Carta final ----------
     ✏️ EDITE AQUI: este é um RASCUNHO. Troque por suas palavras.
     Cada item da lista é um parágrafo. */
  carta: {
    saudacao: "Meu Bê,",
    paragrafos: [
      "Desde aquela casquinha de sorvete eu já sabia que ia gostar de limpar o seu nariz pelo resto da vida.",
      "De lá pra cá teve café, praia, Carnaval em Recife, neve no Chile, estrada, dois gatos que viraram nossos filhos e uma casa que a gente foi montando do nosso jeito, com o seu olhar de designer em cada cantinho.",
      "Eu trabalho do seu lado, sonho do seu lado e acordo do seu lado. Você é meu braço direito, meu melhor amigo e o meu lugar favorito no mundo.",
      "Obrigado por cada viagem, por cada risada, por cada \"vai dar certo\" e por me escolher todos os dias.",
      "E o melhor é que a nossa história ainda está no começo. Eu quero muito mais com você: mais viagens, mais manhãs de café lado a lado, mais cantinhos da nossa casa pra você transformar, mais gatinhos bagunçando tudo.",
      "É com você que eu quero envelhecer. Quero ver o seu cabelo ficar branquinho (o da barba no caso né 🤭🤭), rir das mesmas piadas pela milésima vez e continuar te achando a pessoa mais linda do mundo. Quero viver com você o resto dos meus dias.",
      "Porque eu sou, e vou ser pra sempre, eternamente apaixonado por você.",
      "Esta ilha é pequena perto de tudo que você é pra mim, mas queria que você soubesse: sempre vai ter um farol aceso esperando você.",
      "Te amo, Bê. Hoje, amanhã e sempre."
    ],
    assinatura: "Do seu Bê, Deivid"
  },

  /* ---------- Etapa obrigatória: visita à casa da mãe (depois da lembrança do novo apê) ---------- */
  visita: {
    convite: [
      "Primeiro apê arrumado! Mas ainda falta uma conversa importante.",
      "A Celiane, sua mãe, precisa ouvir de você que vocês vão morar juntos. Peça um Uber e vá contar pra ela."
    ],
    celularIda: {
      destino: "Casa da Celiane", destinoSub: "Casa da mãe, lá no cantinho noroeste da ilha",
      motorista: "Marcos", carro: "Carro prata · chegando em 2 min", viagem: "", piada: "", avatar: "ze", entrar: "Entrar no carro"
    },
    viagemIda: "🚗 A caminho da casa da Celiane…",
    chegada: [
      "A casa da sua mãe. Antes, quando você saía da minha casa pra vir pra cá, eu ficava com saudade de você…",
      "Hoje é diferente: você veio contar uma novidade. Vá falar com a Celiane."
    ],
    // ✏️ EDITE AQUI: a conversa com a Celiane. Cada bloco é uma fala; nome = quem fala.
    cena: [
      { nome: "Celiane", falas: ["Juninho! Meu filho! Entra, entra!", "Já comeu? Fiz um bolo, um cuscuz e embrulhei uma marmita pra você levar. Tá magrinho!"] },
      { nome: "Júnior", falas: ["Mainha, eu já almocei… mas o bolo eu aceito. 😄", "Vim aqui porque tenho uma novidade: eu vou morar junto com o Deivid."] },
      { nome: "Celiane", falas: ["Juninho?! Já? Mas vocês se conheceram faz tão pouco tempo…", "Não é cedo demais, meu filho?"] },
      { nome: "Júnior", falas: ["Não, mainha. A gente já sabe o que quer.", "Eu sei o que eu sinto, e ele também. É ele."] },
      { nome: "Celiane", falas: ["Eu só quero te ver feliz, Juninho.", "Então vai. Casa nova, vida nova. E a minha porta vai estar sempre aberta pra vocês dois. 💜"] }
    ],
    abraco: ["Você abraça a Celiane bem apertado. A despedida é leve: daqui a pouco vocês se veem de novo."],
    convite_volta: ["Hora de voltar pra casa. Peça um Uber de volta pro nosso apê."],
    celularVolta: {
      destino: "Nosso apê", destinoSub: "A nossa casa, Casa dos Bês",
      motorista: "Marcos", carro: "O mesmo motorista simpático", viagem: "", piada: "", avatar: "ze", entrar: "Entrar no carro"
    },
    viagemVolta: "🚗 A caminho de casa…",
    chegadaCasa: [
      "Chegou em casa. 🏠",
      "Antes, eu sentia saudade toda vez que você ia pra casa da sua mãe. Agora a volta é pra cá: pra casa onde a gente mora junto, e a gente visita a Celiane quase sempre juntos.",
      "Agora sim, dá pra seguir a viagem."
    ]
  },

  /* ---------- Moradores e missões ---------- */
  npcs: {
    chico: {
      nome: "Seu Chiquinho",
      inicio: [
        "Olá, Júnior! Bem-vindo à Chiquinho Sorvetes!",
        "O vento levou 3 conchas da minha vitrine pela areia. Você pode me ajudar a achá-las?"
      ],
      andamento: ["Já achou as conchas? Procure na areia, pela orla. Faltam {faltam}."],
      fim: [
        "Você achou todas! Tome uma casquinha por conta da casa.",
        "Mas cuidado com o nariz… 😉",
        "Ah, e olha só: algo brilhou ali perto das cadeirinhas da sorveteria. Parece uma lembrança sua! ✨"
      ],
      depois: ["Casquinha boa é a que a gente divide com quem ama."]
    },
    aurora: {
      nome: "Dona Aurora",
      inicio: [
        "Ai, meu querido! A minha sombrinha de frevo voou com o vento e sumiu, não sei pra onde foi.",
        "Você pode buscar pra mim? Ela deve estar em algum lugar da ilha. Dê uma volta e procure!"
      ],
      andamento: ["Minha sombrinha de frevo ainda está perdida, meu bem. Ela deve estar em algum lugar da ilha. Procure bem!"],
      fim: [
        "Minha sombrinha! Agora é só abrir e dançar! 💃",
        "Aqui na Rua da Aurora muito amor já atravessou essa ponte. Dizem que é lugar de pedido de namoro…",
        "Olha ali, perto da ponte: algo brilhou. Parece uma lembrança sua! ✨"
      ],
      bloqueado: ["Bom dia, meu querido! Hoje a Rua da Aurora está linda, né?", "Agora está tudo em ordem por aqui. Passe mais tarde, quem sabe eu precise de você."],
      depois: ["Que o frevo acompanhe vocês dois, sempre!"]
    },
    gelinho: {
      nome: "Boneco de Neve",
      inicio: [
        "Brrr… prazer! Eu sou o Gelinho.",
        "Estou sem graça: perdi meu nariz de cenoura. Tem uma horta lá no sul da ilha. Você traz uma pra mim?"
      ],
      andamento: ["A cenoura fica na horta, ao sul da ilha. Estou te esperando aqui, sem derreter!"],
      fim: [
        "Agora sim! Que charme! Obrigado, Júnior.",
        "Sabia que eu já ouvi falar de alguém que viu a neve pela primeira vez no Chile? Disseram que os olhos brilharam mais que a neve. ❄️",
        "Ei, tem um brilho azul aqui pertinho na neve. Parece uma lembrança sua! ✨"
      ],
      bloqueado: ["Brrr… prazer! Eu sou o Gelinho.", "Agora estou só me aquecendo e admirando a neve. Volte mais tarde!"],
      depois: ["A neve é bonita, mas o melhor da viagem é quem vai com a gente."]
    },
    lala: {
      nome: "Dona Berê",
      inicio: [
        "Oi! Eu sou a Dona Berê, arquiteta.",
        "Tenho 3 vasos de design espalhados pela ilha, todos sem vida, e eu sozinha não dou conta de cuidar deles. Você tem olho de designer, né? Procure os vasos por aí e dê um jeito neles!"
      ],
      andamento: ["Ainda faltam {faltam} vasos para você enfeitar. Você tem olho de designer, confio!"],
      fim: [
        "Ficou lindo! Você entende mesmo de decoração.",
        "Todo canto bonito começa com um olhar cuidadoso.",
        "Olha só: algo brilhou aqui pertinho. Parece uma lembrança sua! ✨"
      ],
      bloqueado: ["Oi! Eu sou a Dona Berê, arquiteta.", "No momento estou só estudando uma planta nova. Volte mais tarde, tá?"],
      depois: ["Quando precisar de inspiração, é só voltar aqui."]
    },
    /* Missão dos gatos: quem "fala" é a nossa casa (sem morador). Não há personagem aqui. */
    cleide: {
      nome: "",
      inicio: [
        "URGENTE! A gente chegou da natação e, como sempre, Niko e Gato estavam de plantão na porta, esperando pra sair. Abrimos a porta e os dois passaram voando!",
        "Procure por eles pela ilha e traga-os de volta! Um é rajadinho, de olhos amarelos. O outro é tricolor: branco, marrom e preto."
      ],
      andamento: ["Niko e Gato ainda estão soltos pela ilha. Faltam {faltam}. Procure nos cantinhos mais escondidos!", "(Quando os dois voltarem pra casa, é só vir aqui conferir.)"],
      fim: [
        "Você abre a porta e… Niko e Gato estão aqui, a salvo! Os dois correram direto pra casa e já estão dormindo na varanda. 🐱🐱",
        "Dessa vez eles entraram sem pedir licença. 😄",
        "Mas… algo brilhou aqui na frente da nossa casa. Parece uma lembrança! ✨"
      ],
      bloqueado: ["Nossa casa. Dois cantinhos de trabalho lado a lado e os melhores colegas do mundo.", "(Aqui sempre cheira a café e tem pelo de gato no sofá.)"],
      depois: ["Niko e Gato estão dormindo na varanda, igual anjinhos. 🐱🐱"],
      urgente: "Niko e Gato escaparam de novo! A gente chegou da natação, eles estavam de plantão na porta e passaram voando. Corre pra casa! 🏠"
    },
    marcos: {
      nome: "Seu Marcos",
      inicio: [
        "Opa, Júnior! Eu sou o Marcos, barqueiro. Aqui no Rio, e lá em Arraial do Cabo também, é de barco que a gente conhece o melhor da costa.",
        "Ontem o mar estava agitado e 3 boias de sinalização do meu barco se soltaram e ficaram boiando perto da areia.",
        "Dá pra dar uma força? Dê uma volta pela ilha e procure as 3 boias no mar, bem pertinho da praia!"
      ],
      andamento: ["Ainda faltam {faltam} boias! Elas estão boiando no mar, pertinho da areia. Dê uma volta pela orla da ilha."],
      fim: [
        "Show de bola! As três boias de volta e o passeio de barco está garantido. ⛵",
        "Ah, e você ganhou um passeio de barco por conta da casa! ⛵ Mas só vale depois que o farol estiver aceso, e com a família toda: Deivid, Niko e Gato seguindo você. Combinado?",
        "Olha lá no monumento do Cristo, na pontinha da ilha: algo brilhou. Parece uma lembrança de vocês! ✨"
      ],
      bloqueado: ["Oi! Eu sou o Marcos, barqueiro. O mar hoje está de ressaca…", "Volte mais tarde, tá? Aí eu te peço uma ajudinha."],
      depois: ["Lembra do passeio de barco que você ganhou? Depois que o farol acender, traga o Deivid, o Niko e o Gato. Arraial do Cabo que o diga! ⛵"],
      depois_final: [
        "O farol está aceso e o seu passeio de barco está liberado! ⛵",
        "É só chamar o Deivid, o Niko e o Gato pelo menu (⋯) pra seguirem você. Depois vá até o veleiro, aqui mesmo no cantinho do Rio de Janeiro, no cais ao lado do Cristo, e toque em Embarcar."
      ],
      depois_junto: [
        "Olha só, a família toda junta! ⛵",
        "O veleiro está logo ali, no cais aqui do lado do Cristo. É só tocar em Embarcar. Bom passeio!"
      ]
    },
    ze: {
      nome: "Seu Zé",
      inicio: [
        "Bem-vindo ao Jalapão, Júnior! Aqui eu sou guia há muitos anos.",
        "Essa região tem 3 fervedouros escondidos: piscinas naturais onde a água borbulha de baixo pra cima e ninguém afunda.",
        "Que tal conhecer os três? É só chegar e boiar. Mas eles estão bem escondidos: explore o Jalapão!"
      ],
      andamento: ["Ainda faltam {faltam} fervedouros. Explore a região do Jalapão, eles estão por aí!"],
      fim: [
        "Gostou, hein? Boiar sem afundar é uma sensação que a gente nunca esquece.",
        "Olha ali, perto do jipe: algo brilhou. Parece uma lembrança sua! ✨"
      ],
      bloqueado: [
        "Aqui no Jalapão o capim dourado brilha no fim da tarde.",
        "Quem vem pra cá volta com a alma mais leve. E de preferência acompanhado!"
      ],
      depois: ["O Jalapão não se esquece. Volte sempre!"]
    },
    albano: {
      nome: "Seu Albano",
      antes: [
        "Sou o faroleiro. O farol está apagado e o portão, trancado.",
        "O portão só abre quando você achar as 9 lembranças e juntar todos os corações da ilha. Volte aqui e eu te entrego a chave. Procure os brilhos azuis (eles aparecem um de cada vez, na ordem em que tudo aconteceu) e não deixe nenhum coração pra trás!"
      ],
      chave: [
        "Júnior! Você achou todas as lembranças e todos os corações da ilha. Eu sabia que você ia conseguir!",
        "Tem alguém esperando por você lá no alto do farol. Toma aqui a chave do portão. 🗝️",
        "Ela guarda a nossa história inteira. Vai lá, o portão fica aqui do lado."
      ],
      lembrete: ["O portão fica logo ali, é só usar a chave. Tem alguém te esperando lá em cima!"],
      depois: ["O farol acendeu! Vá logo: tem alguém esperando por você lá em cima."]
    }
  },

  /* ---------- DEPOIS DO FINAL: textos das interações extras (EDITE AQUI) ---------- */
  pos: {
    menu: { album: "Álbum de lembranças", foto: "Modo foto", deivid_chamar: "Chamar o Deivid", deivid_dispensar: "Pedir pro Deivid ficar", gatos_chamar: "Chamar Niko e Gato", gatos_dispensar: "Mandar os gatos pra casa", horario: "Horário: ", fazer: "O que fazer agora?" },
    o_que_fazer: [
      "A ilha agora é toda sua, Bê! Ainda tem muita coisa pra fazer por aqui. ✨",
      "💌 Procure os {t} bilhetes do Deivid: 6 estão em garrafas pelas praias e 1 está na Praia de Tabatinga 2. Você já achou {n} de {t}, e o contador fica no alto da tela.",
      "👫 Chame o Deivid, o Niko e o Gato pelo menu (⋯) ou falando com eles. Dá pra fazer carinho, jogar a bolinha, conversar e fazer um piquenique.",
      "📸 Tire fotos no Modo foto, reveja tudo no Álbum de lembranças, pesque nas praias e boie nos fervedouros do Jalapão.",
      "⛵ Com os três seguindo você, vá ao veleiro, no cais ao lado do Cristo, e passeie de barco. O Seu Marcos explica como.",
      "🌅 No menu dá pra mudar o horário e ver o pôr do sol e os vaga-lumes. Você pode rever esta lista em \"O que fazer agora?\" no menu. 💙"
    ],
    horarios: { dia: "dia", tarde: "pôr do sol", noite: "noite" },
    escolha_cancelar: "Voltar",

    /* Deivid */
    deivid_titulo: "Deivid",
    deivid_opcoes: { conversar: "Conversar", piquenique: "Fazer um piquenique", foto: "Tirar uma foto juntos", seguir: "Vem comigo, Bê?", ficar: "Pode ficar por aqui, Bê" },
    deivid_conversa: [
      ["Sabe o que eu mais gosto? Chegar em casa e ter você do lado, no escritório, mesmo quando a gente tá cada um no seu mundo. 💙"],
      ["Aqui na ilha eu só penso em uma coisa: como a gente vai ficar velhinho junto, rindo das mesmas piadas. 😄"],
      ["Se tivesse um bug na nossa história, eu faria teste e mais teste… mas ela é perfeita. Só tem feature boa! 🐞✨"],
      ["Você deixa tudo tão bonito, Bê. Até a ilha parece decorada por você. 🪴"],
      ["Já pensou na próxima viagem? Eu já tô com a mala na cabeça. 🧳"],
      ["Niko e Gato tão cuidando bem de você. Eles têm o melhor humano do mundo. 🐱🐱"]
    ],
    deivid_seguir: ["Claro, Bê! Vou logo atrás de você. 💙"],
    deivid_ficar: ["Tá bom, Bê. Fico por aqui te esperando. Qualquer coisa, é só chamar!"],
    deivid_chamado: "O Deivid está indo atrás de você 💙",

    /* Piquenique */
    piquenique: [
      ["Deivid: Bê, trouxe uma coisinha pra gente…", "Ele abre uma toalha xadrez, uma cestinha, e dois sorvetes de casquinha. 🍦"],
      ["Deivid: Dessa vez eu cuido pra você não sujar o nariz. 😏", "Júnior: Hahaha, eu agradeço! 🤭"],
      ["Os dois sentam lado a lado, ombro com ombro, olhando a ilha inteira cheia de luz."],
      ["Deivid: Obrigado por cada dia, Bê. Eu te amo.", "Júnior: Eu também te amo, Bê. 💙"]
    ],
    piquenique_repetido: ["Mais um piquenique! A cestinha dessa vez tem café, pão de queijo e muita risada. ☕🧀"],
    piquenique_toast: "Piquenique do casal ✨",

    /* Gatos */
    gatos_titulo: { niko: "Niko", gato: "Gato" },
    gatos_opcoes: { carinho: "Fazer carinho", bolinha: "Brincar com a bolinha", seguir: "Vem comigo!", ficar: "Pode ficar aqui" },
    gatos_carinho: [
      ["Miau! Ele se esfrega na sua perna e ronrona alto. 🐱💤"],
      ["Você coça atrás da orelha e ele fecha os olhinhos. Ronrom ronrom."],
      ["Ele vira de barriga pra cima. É uma armadilha, mas você cai mesmo assim! 😹"]
    ],
    gatos_bolinha: ["Você joga a bolinha e os dois saem correndo atrás! 🧶"],
    gatos_seguir: "Os gatinhos vão atrás de você! 🐾",
    gatos_ficar: "Os gatinhos voltaram pra casa.",

    /* Pesca e conchas */
    pesca: {
      acao: "Pescar", esperando: "Lançando a linha…", puxou: "Puxou!",
      peixes: ["uma tilápia", "uma sardinha", "um peixinho-azul", "um baiacu bem fofo", "um robalo", "um peixe-palhaço (onde você achou isso?)"],
      conchas: ["uma concha rosada", "uma concha espiralada", "uma estrela-do-mar", "uma concha brilhante"],
      outros: ["uma bota velha 👢 (clássico!)", "uma latinha amassada. Vamos reciclar! ♻️", "nada… mas a paisagem tá linda."],
      garrafa: "uma garrafa com um bilhete dentro! 💌",
      total: "Pescarias: {n} · Peixes: {p} · Conchas: {c}"
    },
    boiar_de_novo: [
      "A água borbulha e levanta você devagarinho. É tão bom boiar aqui que o tempo some. 💧",
      "Você fecha os olhos e boia. Do outro lado do céu, o farol pisca pra você. ✨"
    ],

    /* Bilhetinhos do Deivid (6) */
    bilhete_acao: "Ler bilhete",
    bilhetes: [
      "“Bê, se você achou este bilhete, é porque me procurou. E eu sempre vou te esperar do outro lado. 💙” — Deivid",
      "“Você me ensinou que casa é uma pessoa. E a minha é você.” — Deivid",
      "“Lembra do nariz com sorvete? Eu lembro até hoje. Foi ali que eu me apaixonei. 🍦” — Deivid",
      "“Obrigado por cada viagem, por cada risada e por cada café feito do seu jeito.” — Deivid",
      "“Quando bater um dia difícil, lembra: eu tô ao seu lado, sempre. 🫶” — Deivid",
      "“Último bilhete: eu te escolheria mil vezes, em qualquer vida, em qualquer ilha. Eternamente seu, Bê. 💙🏝️” — Deivid"
    ],
    bilhete_tabatinga: "“Aqui, nesta canga, a gente nunca precisou de mais nada: só do mar, do silêncio e de você do meu lado. A Praia de Tabatinga 2 sempre foi a nossa calmaria, Bê. 💙🏖️” — Deivid",
    barco: {
      acao: "Embarcar", descer: "Desembarcar", voltar_cais: "Voltar ao cais",
      faltam_1: "O passeio de barco só sai com a família toda a bordo: Júnior, Deivid, Niko e Gato.",
      embarcar: ["Todos a bordo! ⛵", "Júnior, Deivid, Niko e Gato: a família inteira no mesmo barquinho.", "Use o joystick para navegar. Pra descer, chegue pertinho da areia e toque em Desembarcar."],
      longe_titulo: "Estamos longe da areia. Quer voltar para o cais do Rio de Janeiro?",
      continuar: "Continuar navegando",
      desceu: "Desembarcaram! O barco volta sozinho para o cais do Rio de Janeiro ⛵",
      frases: [
        "O mar da Tabatinga 2 está calminho hoje. 🌊",
        "Niko está de olho nas gaivotas. 🐱",
        "Gato cochilou no meio da viagem. 💤",
        "Deivid: “Com você, qualquer mar é calmaria.” 💙",
        "O vento balança a vela azul e branca. ⛵",
        "Dá pra ver o farol de longe, piscando pra vocês. ✨",
        "Deivid encosta a cabeça no seu ombro. 🥰"
      ]
    },
    bilhetes_todos: ["Você achou todos os bilhetes! 💌", "Dá pra ouvir o Deivid de longe: “Te amo, Bê!”"],
    bilhetes_contador: "Bilhetes: {n}/{t}",

    /* Escritório */
    escritorio: {
      titulo: "O nosso escritório",
      entrada: ["Dois cantinhos, duas mesas, lado a lado. É aqui que a gente passa a maior parte do tempo juntos. 💻💻"],
      itens: [
        { nome: "Mesa do Deivid", texto: ["Dois monitores e uma planilha de testes. Na tela: “142 testes passando ✅”.", "Um post-it: “Não esquecer de abraçar o Júnior hoje.” 💛"] },
        { nome: "Mesa do Júnior", texto: ["Moodboard de cores terracota e azul-marinho, referências de design, uma plantinha e uma caneca de café sempre por perto. 🪴☕", "Dá pra sentir o olho de designer em cada detalhe."] },
        { nome: "Café do Júnior", texto: ["A cafeteira mora lá na cozinha, e o Júnior faz a viagem de ida e volta o dia inteiro: café todo dia, o dia todo. ☕", "No escritório, só a caneca fica de guarda. 😄"] },
        { nome: "Gatos", texto: ["O Niko dorme na prateleira da janela, de frente pro sol. 😴", "O Gato prefere o teclado do Deivid, ou a cadeira do Júnior quando ele sai da mesa. Os dois levam o cochilo muito a sério. 😹"] },
        { nome: "Quadros", texto: ["Arte abstrata em terracota e azul-marinho, com a assinatura do olhar de designer do Júnior. 🎨"] },
        { nome: "Janela", texto: ["Pela janela dá pra ver a ilha inteira, e lá no alto o farol aceso, sempre piscando pra vocês. 🌅"] }
      ],
      sair: "Sair do escritório"
    },

    /* Foto */
    foto: { titulo: "Modo foto", dica: "Ande até um lugar bonito e toque em 📸.", salvar: "Salvar foto", compartilhar: "Compartilhar", outra: "Tirar outra", fechar: "Fechar", legenda: "Rumo ao Farol, Bê" },

    /* Álbum */
    album: { titulo: "Álbum de lembranças", bloqueada: "Ainda não encontrada", carta: "Reler a carta", coleção: "Coleção da ilha", voltar: "Voltar" }
  },

  /* ---------- Fervedouros do Jalapão (um texto por fervedouro) ---------- */
  fervedouros: [
    ["Você entra devagar e a água borbulha por baixo. Dá pra boiar sem afundar! 💧"],
    ["É estranho e lindo ao mesmo tempo: a areia dança embaixo de você e a água é transparente."],
    ["Boiando de olhos fechados, você pensa: que sorte a nossa, viajar juntos pela primeira vez."]
  ],

  /* ---------- Textos pequenos ---------- */
  casa: [
    "Nossa casa. Dois cantinhos de trabalho lado a lado e os melhores colegas do mundo.",
    "(Aqui sempre cheira a café e tem pelo de gato no sofá.)"
  ],
  casa_gatos: [
    "Niko e Gato estão dormindo na varanda. 🐱🐱"
  ],
  portao_fechado: ["O portão do farol está trancado. Ele só abre quando as 9 lembranças e todos os corações forem encontrados, e com a chave do Seu Albano."],
  portao_fechado_pronto: ["O portão está trancado. Você já achou tudo! Fale com o Seu Albano, o faroleiro, que ele tem a chave."],
  portao_abriu: ["Você gira a chave na fechadura. Clique! O portão se abre devagar… 🗝️"],
  farol_pronto: [
    "Todas as lembranças e todos os corações foram encontrados!",
    "Agora fale com o Seu Albano, o faroleiro, na frente do farol. Ele guarda a chave do portão."
  ],
  falta_memoria: "Ainda faltam {n} lembranças.",
  farol_acendeu: [
    "O farol acendeu! Sua luz atravessa a ilha inteira. 💛",
    "Alguém está te esperando lá no alto. Siga o caminho!"
  ],
  deivid: {
    nome: "Deivid",
    chegada: ["Bê! Você chegou!", "Eu sabia que você ia encontrar tudo."],
    depois_abraco: ["Eu escrevi uma coisa pra você. Quer abrir?"],
    repetir: ["Oi, meu amor. Quer reler a carta?"]
  },
  fim: {
    titulo: "Te amo, Bê",
    texto: "Obrigado por jogar. A ilha é sua: pode continuar passeando quando quiser."
  },

  /* ---------- Placas do mundo ---------- */
  placas: {
    aurora: "Rua da Aurora",
    viagens: "Nossas viagens"
  }
};
