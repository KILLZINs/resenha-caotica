// Resenha Caótica — Banco de Dados Local 100% Offline
// 288 cartas prontas (48 por categoria: 30 padrão + 18 exclusivas +18) + 30 prendas rápidas.

(function (global) {
  'use strict';

  const AVATAR_EMOJIS = [
    '🔥', '😈', '🦄', '👽', '🦊', '🐯', '👑', '⚡',
    '🪩', '🎭', '💀', '🐙', '🥂', '🌶️', '🎯', '🚀',
    '💎', '🎸', '🐸', '🦋', '🃏', '💣', '🌈', '🦁'
  ];

  const INTENSITIES = {
    esquenta: {
      id: 'esquenta',
      label: 'Esquenta',
      short: 'Nível 1',
      emoji: '🔥',
      description: 'Leve, engraçado e perfeito para quebrar o gelo.'
    },
    sem_filtro: {
      id: 'sem_filtro',
      label: 'Sem Filtro',
      short: 'Nível 2',
      emoji: '🌶️',
      description: 'Ousado, revelador e sem meias palavras.'
    },
    caos_extremo: {
      id: 'caos_extremo',
      label: 'Caos Extremo',
      short: 'Nível 3',
      emoji: '💀',
      description: 'Desafios sociais intensos, perguntas difíceis e prendas criativas.'
    }
  };

  const GAME_MODES = [
    {
      id: 'verdade_desafio',
      name: 'Verdade ou Desafio Intenso',
      shortName: 'Verdade ou Desafio',
      icon: '🎭',
      badge: '48 cartas/cada'
    },
    {
      id: 'roleta',
      name: 'Roleta de Prendas & Regras',
      shortName: 'Roleta',
      icon: '🎡',
      badge: '8 fatias'
    },
    {
      id: 'eu_nunca',
      name: 'Eu Nunca (Sem Limites)',
      shortName: 'Eu Nunca',
      icon: '🤫',
      badge: 'Confissões'
    },
    {
      id: 'mais_provavel',
      name: 'Quem é Mais Provável',
      shortName: 'Mais Provável',
      icon: '👉',
      badge: 'Votação'
    },
    {
      id: 'bomba_relogio',
      name: 'Bomba Relógio',
      shortName: 'Bomba Relógio',
      icon: '💣',
      badge: 'Batata Quente'
    },
    {
      id: 'caos_total',
      name: 'Modo Caos Total',
      shortName: 'Caos Total',
      icon: '⚡',
      badge: '5 modos em 1'
    }
  ];

  const ROULETTE_SLICES = [
    {
      id: 'trocar_lugar',
      label: 'Trocar lugar',
      fullTitle: 'Todos trocam de lugar',
      icon: '🔄',
      actionType: 'group',
      baseRule: 'Todo mundo levanta e senta em outro lugar agora. O último a sentar ganha +1 ponto de penalidade.'
    },
    {
      id: 'escolher_prenda',
      label: 'Escolha prenda',
      fullTitle: 'Escolha alguém para cumprir uma prenda',
      icon: '🎯',
      actionType: 'target',
      baseRule: '{JOGADOR_1} escolhe qualquer pessoa da roda para cumprir a carta sorteada abaixo.'
    },
    {
      id: 'dedo_mindinho',
      label: 'Dedo mindinho',
      fullTitle: 'Regra do Dedo Mindinho',
      icon: '🤙',
      actionType: 'rule',
      baseRule: 'Até a roleta girar novamente, sempre que alguém pegar um copo ou o celular precisa levantar o dedo mindinho. Quem esquecer leva +1 penalidade.'
    },
    {
      id: 'imunidade',
      label: 'Imunidade 1x',
      fullTitle: 'Imunidade por 1 rodada',
      icon: '🛡️',
      actionType: 'immunity',
      baseRule: '{JOGADOR_1} ganhou imunidade por 1 rodada e pode escapar de uma pergunta, votação ou prenda sem levar pontos.'
    },
    {
      id: 'desafio_dupla',
      label: 'Em dupla',
      fullTitle: 'Desafio em Dupla',
      icon: '🤝',
      actionType: 'duo',
      baseRule: '{JOGADOR_1} e {JOGADOR_2} jogam juntos agora. Se um falhar, os dois levam penalidade.'
    },
    {
      id: 'duelo_ppt',
      label: 'Jokenpô',
      fullTitle: 'Duelo de Pedra-Papel-Tesoura',
      icon: '✊',
      actionType: 'duel',
      baseRule: '{JOGADOR_1} desafia {JOGADOR_2} em melhor de 3 de Pedra, Papel e Tesoura. Quem perder cumpre a carta abaixo.'
    },
    {
      id: 'regra_roda',
      label: 'Regra da roda',
      fullTitle: 'Nova Regra da Roda',
      icon: '📜',
      actionType: 'rule',
      baseRule: 'Uma regra entra em vigor imediatamente para todos pelas próximas 3 rodadas.'
    },
    {
      id: 'prenda_relampago',
      label: 'Relâmpago',
      fullTitle: 'Prenda Relâmpago',
      icon: '⚡',
      actionType: 'solo',
      baseRule: '{JOGADOR_1} precisa cumprir a prenda abaixo agora ou aceitar +2 pontos de penalidade.'
    }
  ];

  // =========================================================================
  // BANCO DE CARTAS: 48 POR CATEGORIA (30 PADRÃO + 18 EXCLUSIVAS +18) = 288
  // =========================================================================
  const BUILTIN_CARDS = {
    verdade: [
      // --- ESQUENTA (10 padrão) ---
      { id: 'v_e_1', intensity: 'esquenta', text: '{JOGADOR_1}, qual foi o maior mico que você já pagou em público e fingiu que ninguém viu?' },
      { id: 'v_e_2', intensity: 'esquenta', text: 'Qual é a mania mais esquisita que você tem quando está sozinho(a) em casa?' },
      { id: 'v_e_3', intensity: 'esquenta', text: '{JOGADOR_1}, se pudesse trocar de vida com alguém desta roda por 24 horas, quem seria e por quê?' },
      { id: 'v_e_4', intensity: 'esquenta', text: 'Qual foi a compra mais inútil e cara que você já fez por impulso?' },
      { id: 'v_e_5', intensity: 'esquenta', text: 'Qual música vergonhosa você sabe cantar inteira e ama ouvir no sigilo?' },
      { id: 'v_e_6', intensity: 'esquenta', text: '{JOGADOR_1}, qual foi a primeira impressão sincera que você teve de {JOGADOR_2}?' },
      { id: 'v_e_7', intensity: 'esquenta', text: 'Qual foi a desculpa mais esfarrapada que você já deu para desmarcar um rolê?' },
      { id: 'v_e_8', intensity: 'esquenta', text: 'Qual hábito de criança você mantém escondido até hoje?' },
      { id: 'v_e_9', intensity: 'esquenta', text: '{JOGADOR_1}, qual talento completamente inútil você se orgulha de ter?' },
      { id: 'v_e_10', intensity: 'esquenta', text: 'Se a roda pudesse ver seu tempo de tela de hoje, qual aplicativo te entregaria na hora?' },

      // --- SEM FILTRO (10 padrão) ---
      { id: 'v_s_1', intensity: 'sem_filtro', text: 'Qual foi a maior mentira que você contou para alguém que está nesta roda?' },
      { id: 'v_s_2', intensity: 'sem_filtro', text: 'Qual foi o lugar mais inusitado onde você já ficou com alguém?' },
      { id: 'v_s_3', intensity: 'sem_filtro', text: '{JOGADOR_1}, você já deu "ghosting" em alguém que não merecia? Conta a história inteira!' },
      { id: 'v_s_4', intensity: 'sem_filtro', text: 'Qual foi o pior encontro da sua vida e qual desculpa você usou para fugir?' },
      { id: 'v_s_5', intensity: 'sem_filtro', text: 'Se você pudesse apagar uma mensagem que já mandou no WhatsApp da memória de alguém, qual seria?' },
      { id: 'v_s_6', intensity: 'sem_filtro', text: '{JOGADOR_1}, qual característica de {JOGADOR_2} mais te faz rir ou te irrita secretamente?' },
      { id: 'v_s_7', intensity: 'sem_filtro', text: 'Qual foi o maior ciúme sem sentido que você já sentiu e nunca admitiu?' },
      { id: 'v_s_8', intensity: 'sem_filtro', text: 'Você já ficou falando mal de alguém e percebeu que a pessoa estava bem atrás ou no grupo?' },
      { id: 'v_s_9', intensity: 'sem_filtro', text: '{JOGADOR_1}, quem desta roda é a pior pessoa para guardar um segredo?' },
      { id: 'v_s_10', intensity: 'sem_filtro', text: 'Qual amizade antiga você finge que sente falta, mas no fundo foi um alívio se afastar?' },

      // --- CAOS EXTREMO (10 padrão) ---
      { id: 'v_c_1', intensity: 'caos_extremo', text: '{JOGADOR_1}, mostre a última foto da sua galeria ou cumpra uma prenda dupla.' },
      { id: 'v_c_2', intensity: 'caos_extremo', text: 'Quem desta roda você beijaria se ninguém nunca ficasse sabendo?' },
      { id: 'v_c_3', intensity: 'caos_extremo', text: '{JOGADOR_1}, abra seu histórico recente de pesquisas no Instagram ou leia em voz alta a última conversa arquivada.' },
      { id: 'v_c_4', intensity: 'caos_extremo', text: 'Qual segredo seu, se vazasse hoje no grupo da família, causaria um caos imediato?' },
      { id: 'v_c_5', intensity: 'caos_extremo', text: 'Você já ficou com alguém desta roda ou já teve vontade e nunca contou? Sem enrolar!' },
      { id: 'v_c_6', intensity: 'caos_extremo', text: '{JOGADOR_1}, dê uma nota sincera de 0 a 10 para o gosto amoroso de {JOGADOR_2} e justifique na frente de todos.' },
      { id: 'v_c_7', intensity: 'caos_extremo', text: 'Quem desta roda você NÃO chamaria para morar junto nem se o aluguel fosse de graça?' },
      { id: 'v_c_8', intensity: 'caos_extremo', text: '{JOGADOR_1}, qual foi a coisa mais tóxica que você já fez em um relacionamento ou ficada?' },
      { id: 'v_c_9', intensity: 'caos_extremo', text: 'Fale o nome de alguém que você já bloqueou em tudo, mas ainda stalkeia às vezes.' },
      { id: 'v_c_10', intensity: 'caos_extremo', text: 'Se você tivesse que apagar UMA pessoa desta roda dos seus contatos por 1 mês, quem seria?' },

      // --- +18 PICANTE (18 exclusivas: 6 esquenta / 6 sem_filtro / 6 caos_extremo) ---
      { id: 'v_18_e_1', intensity: 'esquenta', adult: true, text: '{JOGADOR_1}, qual foi o elogio mais quente que alguém já te fez no ouvido?' },
      { id: 'v_18_e_2', intensity: 'esquenta', adult: true, text: 'Qual parte do corpo você repara primeiro quando se interessa por alguém?' },
      { id: 'v_18_e_3', intensity: 'esquenta', adult: true, text: 'Você prefere beijo lento com tensão ou pegada forte de tirar o fôlego?' },
      { id: 'v_18_e_4', intensity: 'esquenta', adult: true, text: '{JOGADOR_1}, qual foi a cantada mais ousada que realmente funcionou com você?' },
      { id: 'v_18_e_5', intensity: 'esquenta', adult: true, text: 'Já ficou com alguém só pela química física sabendo que não combinavam em nada?' },
      { id: 'v_18_e_6', intensity: 'esquenta', adult: true, text: 'Qual música ou clima faz você entrar no modo sedução instantaneamente?' },

      { id: 'v_18_s_1', intensity: 'sem_filtro', adult: true, text: 'Qual foi o maior fora ou climão que já aconteceu na hora H com você?' },
      { id: 'v_18_s_2', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1}, você já mandou foto picante ou mensagem quente de madrugada e se arrependeu depois?' },
      { id: 'v_18_s_3', intensity: 'sem_filtro', adult: true, text: 'Qual foi o lugar mais arriscado onde você já se pegou com alguém quase sendo flagrado(a)?' },
      { id: 'v_18_s_4', intensity: 'sem_filtro', adult: true, text: 'Você já fingiu estar curtindo o momento na cama só para acabar logo?' },
      { id: 'v_18_s_5', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1}, qual fantasia ou fetiche leve você teria coragem de testar com a pessoa certa?' },
      { id: 'v_18_s_6', intensity: 'sem_filtro', adult: true, text: 'Qual é o maior "corta-tesão" instantâneo que faz você perder o clima na hora?' },

      { id: 'v_18_c_1', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1}, entre todos desta roda, quem tem mais cara de ser inesquecível entre quatro paredes?' },
      { id: 'v_18_c_2', intensity: 'caos_extremo', adult: true, text: 'Qual foi a noite mais insana e sem freio que você já viveu e quase ninguém sabe?' },
      { id: 'v_18_c_3', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1}, você topava um "remember" hoje à noite com o seu último ex? Responda sem rodeios.' },
      { id: 'v_18_c_4', intensity: 'caos_extremo', adult: true, text: 'Você já teve um crush proibido em alguém comprometido, colega de trabalho ou ex de amigo(a)?' },
      { id: 'v_18_c_5', intensity: 'caos_extremo', adult: true, text: 'Qual foi o maior número de pessoas com quem você já ficou na mesma festa ou noite?' },
      { id: 'v_18_c_6', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1}, se você e {JOGADOR_2} ficassem presos num quarto de hotel sem internet por 1 noite, o que aconteceria?' }
    ],

    desafio: [
      // --- ESQUENTA (10 padrão) ---
      { id: 'd_e_1', intensity: 'esquenta', text: '{JOGADOR_1}, faça uma dança de 10 segundos no meio da roda.' },
      { id: 'd_e_2', intensity: 'esquenta', text: '{JOGADOR_1}, imite alguém desta roda por 20 segundos até os outros acertarem quem é.' },
      { id: 'd_e_3', intensity: 'esquenta', text: 'Fale com sotaque de locutor de rádio esportivo até chegar a sua próxima vez.' },
      { id: 'd_e_4', intensity: 'esquenta', text: '{JOGADOR_1}, faça um discurso dramático de premiação agradecendo {JOGADOR_2} como se tivesse ganhado um Oscar.' },
      { id: 'd_e_5', intensity: 'esquenta', text: 'Cante o refrão de um pagode ou sertanejo famoso olhando seriamente nos olhos de {JOGADOR_2}.' },
      { id: 'd_e_6', intensity: 'esquenta', text: '{JOGADOR_1}, faça 15 segundos de passarela de modelo profissional atravessando o ambiente.' },
      { id: 'd_e_7', intensity: 'esquenta', text: 'Tente vender um chinelo ou copo vazio para {JOGADOR_2} como se valesse 10 mil reais.' },
      { id: 'd_e_8', intensity: 'esquenta', text: '{JOGADOR_1}, mande um áudio de 5 segundos no grupo da família dizendo apenas "Tudo resolvido, pessoal, não se preocupem".' },
      { id: 'd_e_9', intensity: 'esquenta', text: 'Faça 10 agachamentos enquanto narra o próprio dia em voz alta.' },
      { id: 'd_e_10', intensity: 'esquenta', text: 'Fique sem sorrir enquanto {JOGADOR_2} tem 20 segundos para tentar te fazer rir.' },

      // --- SEM FILTRO (10 padrão) ---
      { id: 'd_s_1', intensity: 'sem_filtro', text: 'Fique sem olhar o celular pelos próximos 15 minutos; se olhar, ganha 2 pontos de penalidade.' },
      { id: 'd_s_2', intensity: 'sem_filtro', text: 'Troque uma peça de roupa ou acessório com {JOGADOR_2} por 3 rodadas.' },
      { id: 'd_s_3', intensity: 'sem_filtro', text: '{JOGADOR_1}, deixe {JOGADOR_2} escolher a próxima música da festa e você precisa dublar como se estivesse num clipe.' },
      { id: 'd_s_4', intensity: 'sem_filtro', text: 'Mande um áudio de 5 segundos para um amigo fora da roda dizendo apenas "Preciso te contar uma coisa séria amanhã..." e não explique nada por 10 minutos.' },
      { id: 'd_s_5', intensity: 'sem_filtro', text: '{JOGADOR_1}, faça a melhor cantada brega da sua vida para {JOGADOR_2} sem dar risada. Se rir, começa de novo!' },
      { id: 'd_s_6', intensity: 'sem_filtro', text: 'Deixe a roda escolher um filtro engraçado e tire uma selfie fazendo careta para mandar no grupo dos amigos.' },
      { id: 'd_s_7', intensity: 'sem_filtro', text: '{JOGADOR_1}, deixe {JOGADOR_2} mudar a foto ou o nome de contato dele(a) no seu celular.' },
      { id: 'd_s_8', intensity: 'sem_filtro', text: 'Mostre os 3 últimos áudios que você enviou no WhatsApp (pode pular só 1 se for proibido).' },
      { id: 'd_s_9', intensity: 'sem_filtro', text: 'Fale uma verdade sincera e uma mentira descarada para {JOGADOR_2} sem revelar qual é qual.' },
      { id: 'd_s_10', intensity: 'sem_filtro', text: '{JOGADOR_1}, deixe a roda escolher uma palavra aleatória que você precisa encaixar naturalmente nas suas próximas 3 falas.' },

      // --- CAOS EXTREMO (10 padrão) ---
      { id: 'd_c_1', intensity: 'caos_extremo', text: '{JOGADOR_1}, deixe {JOGADOR_2} mandar um emoji aleatório para a 3ª pessoa do seu WhatsApp.' },
      { id: 'd_c_2', intensity: 'caos_extremo', text: '{JOGADOR_1}, leia em voz alta e com entonação de novela mexicana a última mensagem enviada que você tem no celular.' },
      { id: 'd_c_3', intensity: 'caos_extremo', text: 'Deixe {JOGADOR_2} postar um status/story misterioso no seu celular (sem ofensas!) escrito apenas "Aconteceu de novo... 👀" por 15 minutos.' },
      { id: 'd_c_4', intensity: 'caos_extremo', text: '{JOGADOR_1}, ligue para alguém da sua lista de contatos e tente manter a pessoa na linha por 20 segundos falando apenas em rimas.' },
      { id: 'd_c_5', intensity: 'caos_extremo', text: 'Entregue seu celular desbloqueado na tela do YouTube/TikTok para {JOGADOR_2} revelar em voz alta as 3 últimas coisas que aparecem no seu algoritmo.' },
      { id: 'd_c_6', intensity: 'caos_extremo', text: '{JOGADOR_1}, fique em pé e dê um elogio absurdamente sincero para cada pessoa da roda em menos de 30 segundos.' },
      { id: 'd_c_7', intensity: 'caos_extremo', text: 'Mande apenas um "Saudades..." para um amigo aleatório escolhido por {JOGADOR_2} e só explique depois de 5 minutos.' },
      { id: 'd_c_8', intensity: 'caos_extremo', text: '{JOGADOR_1}, mostre a conversa mais antiga que você ainda guarda fixada ou arquivada.' },
      { id: 'd_c_9', intensity: 'caos_extremo', text: 'Deixe {JOGADOR_2} escolher uma foto da sua galeria (dos últimos 30 dias) para a roda inteira ver e julgar.' },
      { id: 'd_c_10', intensity: 'caos_extremo', text: '{JOGADOR_1}, fique sob o comando de {JOGADOR_2} por 2 rodadas: toda vez que ele(a) bater palma, você precisa levantar e girar.' },

      // --- +18 PICANTE (18 exclusivas) ---
      { id: 'd_18_e_1', intensity: 'esquenta', adult: true, text: '{JOGADOR_1}, sustente um olhar intenso e sedutor para {JOGADOR_2} por 15 segundos sem rir.' },
      { id: 'd_18_e_2', intensity: 'esquenta', adult: true, text: 'Sussurre algo misterioso e provocante no ouvido de {JOGADOR_2} (a roda não pode ouvir o que foi dito).' },
      { id: 'd_18_e_3', intensity: 'esquenta', adult: true, text: '{JOGADOR_1}, faça uma massagem de 15 segundos nos ombros de {JOGADOR_2}.' },
      { id: 'd_18_e_4', intensity: 'esquenta', adult: true, text: 'Dê um beijo no rosto ou na mão de quem você escolher na roda como se fosse cena de filme.' },
      { id: 'd_18_e_5', intensity: 'esquenta', adult: true, text: '{JOGADOR_1}, escolha uma música lenta e dance colado(a) com {JOGADOR_2} por 15 segundos.' },
      { id: 'd_18_e_6', intensity: 'esquenta', adult: true, text: 'Faça um brinde olhando nos olhos da pessoa mais atraente da roda (sem dizer o nome, só encarando).' },

      { id: 'd_18_s_1', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1}, dê um beijo no pescoço ou na bochecha de {JOGADOR_2} — se ambos toparem! Se alguém recusar, paga 1 prenda.' },
      { id: 'd_18_s_2', intensity: 'sem_filtro', adult: true, text: 'Sente no colo de {JOGADOR_2} até a sua próxima rodada (se ambos estiverem de acordo) ou leve +2 penalidades.' },
      { id: 'd_18_s_3', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1}, faça uma demonstração de 10 segundos da sua melhor dança sensual no meio da roda.' },
      { id: 'd_18_s_4', intensity: 'sem_filtro', adult: true, text: 'Mande um emoji "🔥" no direct ou WhatsApp de um crush antigo — ou cumpra uma prenda dupla agora.' },
      { id: 'd_18_s_5', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1}, dê uma mordidinha leve no ar bem perto da orelha de {JOGADOR_2} sem encostar.' },
      { id: 'd_18_s_6', intensity: 'sem_filtro', adult: true, text: 'Fale com voz bem baixa e provocante a frase mais brega de livro romântico olhando para {JOGADOR_2}.' },

      { id: 'd_18_c_1', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1} e {JOGADOR_2}: desafio do "quase beijo" — fiquem a 2 dedos de distância olhando nos olhos por 10 segundos sem recuar.' },
      { id: 'd_18_c_2', intensity: 'caos_extremo', adult: true, text: 'Tire uma peça opcional de roupa ou acessório (casaco, relógio, sapato, pulseira) e entregue a {JOGADOR_2} por 3 rodadas.' },
      { id: 'd_18_c_3', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1}, escolha alguém da roda para dar um selinho (com consentimento dos dois!) ou pague +2 penalidades.' },
      { id: 'd_18_c_4', intensity: 'caos_extremo', adult: true, text: 'De olhos vendados (ou fechados), adivinhe pelo toque na mão quem da roda {JOGADOR_2} trouxe até você.' },
      { id: 'd_18_c_5', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1}, ligue ou mande áudio para alguém fora da roda dizendo "Sonhei com você hoje e acordei pensando besteira" (ou arregue +2).' },
      { id: 'd_18_c_6', intensity: 'caos_extremo', adult: true, text: 'Jogo dos 7 segundos no escuro/canto: {JOGADOR_1} escolhe {JOGADOR_2} para trocarem um segredo quente ou um selinho longe dos olhares da roda.' }
    ],

    roleta: [
      // --- ESQUENTA (10 padrão) ---
      { id: 'r_e_1', intensity: 'esquenta', text: 'Todo mundo precisa falar sussurrando como se estivesse numa biblioteca até a próxima rodada.' },
      { id: 'r_e_2', intensity: 'esquenta', text: '{JOGADOR_1} e {JOGADOR_2} têm 15 segundos para criar um aperto de mão secreto épico e apresentar para a roda.' },
      { id: 'r_e_3', intensity: 'esquenta', text: 'Proibido falar as palavras "sim" e "não" por 2 rodadas. Quem escorregar soma +1 penalidade.' },
      { id: 'r_e_4', intensity: 'esquenta', text: 'A pessoa à esquerda de {JOGADOR_1} escolhe um apelido para {JOGADOR_1} usar até o fim do jogo.' },
      { id: 'r_e_5', intensity: 'esquenta', text: '{JOGADOR_1} precisa fazer alguém da roda rir em 15 segundos sem encostar na pessoa.' },
      { id: 'r_e_6', intensity: 'esquenta', text: 'Regra do aplauso: sempre que alguém terminar de responder uma carta, todos batem palma dizendo "BRABO!".' },
      { id: 'r_e_7', intensity: 'esquenta', text: 'Todos os jogadores precisam imitar a postura corporal de {JOGADOR_1} até o próximo giro.' },
      { id: 'r_e_8', intensity: 'esquenta', text: 'Quem estiver segurando o copo ou celular com a mão direita agora ganha +1 penalidade.' },
      { id: 'r_e_9', intensity: 'esquenta', text: '{JOGADOR_1} escolhe uma música; todos têm que cantar o refrão juntos ou ninguém escapa de +1 ponto.' },
      { id: 'r_e_10', intensity: 'esquenta', text: 'Regra do T-Rex: ninguém pode esticar completamente os braços pelas próximas 2 rodadas.' },

      // --- SEM FILTRO (10 padrão) ---
      { id: 'r_s_1', intensity: 'sem_filtro', text: '{JOGADOR_1} escolhe duas pessoas da roda para um duelo de encarada: quem piscar ou rir primeiro leva +1 penalidade.' },
      { id: 'r_s_2', intensity: 'sem_filtro', text: 'Regra do telefone proibido: o primeiro que encostar no próprio celular (fora o do jogo) leva +2 penalidades.' },
      { id: 'r_s_3', intensity: 'sem_filtro', text: '{JOGADOR_1} e {JOGADOR_2} improvisam uma DR dramática de 20 segundos sobre alguém ter comido o último pedaço de pizza.' },
      { id: 'r_s_4', intensity: 'sem_filtro', text: 'Mestre da Roda: {JOGADOR_1} cria UMA regra livre agora que vale para todos pelas próximas 3 rodadas.' },
      { id: 'r_s_5', intensity: 'sem_filtro', text: 'O perdedor da ação precisa falar em voz alta qual foi a última pessoa que pesquisou no Instagram.' },
      { id: 'r_s_6', intensity: 'sem_filtro', text: 'Regra dos nomes proibidos: ninguém pode chamar ninguém pelo nome real por 2 rodadas — só por apelido.' },
      { id: 'r_s_7', intensity: 'sem_filtro', text: 'Quem tiver mais notificações não lidas na tela de bloqueio agora cumpre uma prenda rápida.' },
      { id: 'r_s_8', intensity: 'sem_filtro', text: '{JOGADOR_1} pode vetar a próxima pergunta de alguém e inventar uma pergunta própria na hora.' },
      { id: 'r_s_9', intensity: 'sem_filtro', text: 'Todos que já mandaram mensagem para ex este ano somam +1 ponto de penalidade agora.' },
      { id: 'r_s_10', intensity: 'sem_filtro', text: 'Regra do brinde: antes de falar qualquer coisa na próxima rodada, é obrigatório dizer "Com todo respeito...".' },

      // --- CAOS EXTREMO (10 padrão) ---
      { id: 'r_c_1', intensity: 'caos_extremo', text: 'Transferência de Caos: {JOGADOR_1} pode transferir 1 penalidade sua para {JOGADOR_2} se aceitar uma pergunta secreta da roda.' },
      { id: 'r_c_2', intensity: 'caos_extremo', text: 'Tribunal da Resenha: todos apontam quem está mais "de boa" no placar; o escolhido cumpre prenda decidida por {JOGADOR_1}.' },
      { id: 'r_c_3', intensity: 'caos_extremo', text: '{JOGADOR_1} e {JOGADOR_2} ficam de mãos dadas ou braços dados pelas próximas 2 rodadas inteiras.' },
      { id: 'r_c_4', intensity: 'caos_extremo', text: 'Modo Espelho: durante 2 rodadas, tudo que {JOGADOR_2} fizer com as mãos ou rosto, {JOGADOR_1} precisa imitar.' },
      { id: 'r_c_5', intensity: 'caos_extremo', text: 'Aposta Dobrada: na próxima rodada de {JOGADOR_1}, penalidade vale em DOBRO — mas se cumprir, ganha +2 desafios.' },
      { id: 'r_c_6', intensity: 'caos_extremo', text: 'Caos Coletivo: todos mostram a porcentagem de bateria agora. Quem tiver MENOS bateria cumpre prenda da roda.' },
      { id: 'r_c_7', intensity: 'caos_extremo', text: 'Troca de Placares? Não! Mas {JOGADOR_1} escolhe quem recebe +1 penalidade instantânea sem direito a defesa.' },
      { id: 'r_c_8', intensity: 'caos_extremo', text: 'O jogador com MENOS penalidades no placar agora precisa responder uma pergunta aberta criada por {JOGADOR_2}.' },
      { id: 'r_c_9', intensity: 'caos_extremo', text: 'Rodada Relâmpago: {JOGADOR_1} e {JOGADOR_2} têm 10 segundos para trocar de camisa, casaco ou calçado.' },
      { id: 'r_c_10', intensity: 'caos_extremo', text: 'Soberano da Noite: até a próxima vez que a roleta girar, ninguém pode olhar direto nos olhos de {JOGADOR_1} ou leva +1.' },

      // --- +18 PICANTE (18 exclusivas) ---
      { id: 'r_18_e_1', intensity: 'esquenta', adult: true, text: 'Regra do Olhar: sempre que {JOGADOR_1} piscar discretamente para alguém na roda, a pessoa precisa devolver um elogio.' },
      { id: 'r_18_e_2', intensity: 'esquenta', adult: true, text: '{JOGADOR_1} escolhe dois jogadores da roda que teriam a melhor química num encontro.' },
      { id: 'r_18_e_3', intensity: 'esquenta', adult: true, text: 'Todos que estão solteiros na roda levantam a mão e fazem um brinde; quem namora conta como conquistou o par.' },
      { id: 'r_18_e_4', intensity: 'esquenta', adult: true, text: '{JOGADOR_1} e {JOGADOR_2} precisam sentar lado a lado com os joelhos encostados pelas próximas 2 rodadas.' },
      { id: 'r_18_e_5', intensity: 'esquenta', adult: true, text: 'Quem já beijou alguém esta semana escapa; quem não beijou ganha +1 penalidade ou faz um brinde.' },
      { id: 'r_18_e_6', intensity: 'esquenta', adult: true, text: 'Regra da Voz Baixa: {JOGADOR_1} precisa falar em tom de rádio romântica na madrugada até a próxima vez.' },

      { id: 'r_18_s_1', intensity: 'sem_filtro', adult: true, text: 'Verdade Picante Relâmpago: {JOGADOR_2} faz UMA pergunta +18 direta para {JOGADOR_1}. Se arregar, +2 penalidades.' },
      { id: 'r_18_s_2', intensity: 'sem_filtro', adult: true, text: 'Todos que já ficaram com mais de uma pessoa na mesma semana marcam +1 ponto agora.' },
      { id: 'r_18_s_3', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1} escolhe uma pessoa da roda para receber um beijo no rosto ou um abraço demorado de 8 segundos.' },
      { id: 'r_18_s_4', intensity: 'sem_filtro', adult: true, text: 'Regra do Flertador: pelos próximos 2 turnos, toda resposta de {JOGADOR_1} precisa terminar com uma piscadinha para {JOGADOR_2}.' },
      { id: 'r_18_s_5', intensity: 'sem_filtro', adult: true, text: 'Quem já deu match em aplicativo de namoro com alguém conhecido na vida real soma +1 ponto.' },
      { id: 'r_18_s_6', intensity: 'sem_filtro', adult: true, text: '{JOGADOR_1} e {JOGADOR_2} têm 15 segundos para encenar a abertura de um filme de romance proibido.' },

      { id: 'r_18_c_1', intensity: 'caos_extremo', adult: true, text: 'Cúpido Caótico: {JOGADOR_1} aponta duas pessoas da roda para fazerem o desafio do olhar de 10 segundos bem de perto.' },
      { id: 'r_18_c_2', intensity: 'caos_extremo', adult: true, text: 'Todo mundo que já teve uma recaída com ex nos últimos 6 meses leva +1 ponto de penalidade agora.' },
      { id: 'r_18_c_3', intensity: 'caos_extremo', adult: true, text: '{JOGADOR_1} precisa confessar em 1 frase qual foi o maior perrengue ou ousadia que já viveu num motel ou festa.' },
      { id: 'r_18_c_4', intensity: 'caos_extremo', adult: true, text: 'Regra do Proibido: se {JOGADOR_1} ou {JOGADOR_2} desviarem o olhar quando forem chamados, levam +1 penalidade.' },
      { id: 'r_18_c_5', intensity: 'caos_extremo', adult: true, text: 'Pacto da Madrugada: {JOGADOR_1} escolhe quem precisa mostrar a última mensagem recebida no Direct do Instagram.' },
      { id: 'r_18_c_6', intensity: 'caos_extremo', adult: true, text: 'Todos os jogadores fecham os olhos; quem já teve interesse em alguém desta roda levanta a mão por 2 segundos (só {JOGADOR_1} pode espiar!).' }
    ],

    eu_nunca: [
      // --- ESQUENTA (10 padrão) ---
      { id: 'en_e_1', intensity: 'esquenta', text: 'Eu nunca fingi que não vi alguém na rua para não precisar cumprimentar.' },
      { id: 'en_e_2', intensity: 'esquenta', text: 'Eu nunca dei risada de uma piada que não entendi só para não ficar estranho.' },
      { id: 'en_e_3', intensity: 'esquenta', text: 'Eu nunca disse "já estou saindo de casa" estando ainda de toalha ou deitado(a).' },
      { id: 'en_e_4', intensity: 'esquenta', text: 'Eu nunca mandei mensagem para a pessoa errada falando mal ou comentando sobre ela.' },
      { id: 'en_e_5', intensity: 'esquenta', text: 'Eu nunca comi comida que caiu no chão seguindo a "regra dos 5 segundos".' },
      { id: 'en_e_6', intensity: 'esquenta', text: 'Eu nunca stalkeei alguém tão fundo nas redes sociais que curti sem querer uma foto de 2019.' },
      { id: 'en_e_7', intensity: 'esquenta', text: 'Eu nunca fingi estar falando no telefone para evitar conversar com alguém.' },
      { id: 'en_e_8', intensity: 'esquenta', text: 'Eu nunca saí de uma loja sem comprar nada fingindo que "só estava dando uma olhadinha" com vergonha.' },
      { id: 'en_e_9', intensity: 'esquenta', text: 'Eu nunca esqueci o nome da pessoa segundos depois de ela se apresentar.' },
      { id: 'en_e_10', intensity: 'esquenta', text: 'Eu nunca culpei o trânsito, o Wi-Fi ou a bateria quando na verdade só não queria ir.' },

      // --- SEM FILTRO (10 padrão) ---
      { id: 'en_s_1', intensity: 'sem_filtro', text: 'Eu nunca mandei mensagem para ex de madrugada e apaguei no dia seguinte.' },
      { id: 'en_s_2', intensity: 'sem_filtro', text: 'Eu nunca inventei uma desculpa absurda para ir embora de um encontro.' },
      { id: 'en_s_3', intensity: 'sem_filtro', text: 'Eu nunca criei ou usei uma conta fake para espionar alguém.' },
      { id: 'en_s_4', intensity: 'sem_filtro', text: 'Eu nunca beijei alguém na festa e esqueci completamente o nome da pessoa 5 minutos depois.' },
      { id: 'en_s_5', intensity: 'sem_filtro', text: 'Eu nunca olhei o celular de outra pessoa escondido enquanto ela foi ao banheiro.' },
      { id: 'en_s_6', intensity: 'sem_filtro', text: 'Eu nunca jurei que "nunca mais" ia falar com alguém e mandei mensagem na mesma semana.' },
      { id: 'en_s_7', intensity: 'sem_filtro', text: 'Eu nunca fui num rolê só porque sabia que certa pessoa estaria lá.' },
      { id: 'en_s_8', intensity: 'sem_filtro', text: 'Eu nunca postei um story pensando exclusivamente em UMA pessoa visualizar.' },
      { id: 'en_s_9', intensity: 'sem_filtro', text: 'Eu nunca me arrependi de ter bebido demais e acordei com medo de abrir o WhatsApp.' },
      { id: 'en_s_10', intensity: 'sem_filtro', text: 'Eu nunca saí de um encontro e fui direto contar cada detalhe no grupo dos amigos.' },

      // --- CAOS EXTREMO (10 padrão) ---
      { id: 'en_c_1', intensity: 'caos_extremo', text: 'Eu nunca fiquei com alguém sabendo que a pessoa era comprometida.' },
      { id: 'en_c_2', intensity: 'caos_extremo', text: 'Eu nunca fiquei com duas pessoas do mesmo grupo de amigos sem eles saberem.' },
      { id: 'en_c_3', intensity: 'caos_extremo', text: 'Eu nunca fui expulso(a) ou levei bronca pesada de segurança em uma balada ou bar.' },
      { id: 'en_c_4', intensity: 'caos_extremo', text: 'Eu nunca dei "sumiço ninja" da festa e fui parar em outra cidade ou outro rolê completamente aleatório.' },
      { id: 'en_c_5', intensity: 'caos_extremo', text: 'Eu nunca mandei uma mensagem picante para a pessoa errada e quase morri do coração.' },
      { id: 'en_c_6', intensity: 'caos_extremo', text: 'Eu nunca fingi estar dormindo ou sem sinal só para evitar uma conversa muito séria.' },
      { id: 'en_c_7', intensity: 'caos_extremo', text: 'Eu nunca beijei alguém da mesma festa menos de 10 minutos depois de beijar outra pessoa.' },
      { id: 'en_c_8', intensity: 'caos_extremo', text: 'Eu nunca menti para os meus pais ou parceiro(a) sobre onde eu realmente estava de madrugada.' },
      { id: 'en_c_9', intensity: 'caos_extremo', text: 'Eu nunca causei uma treta e fiquei quietinho(a) assistindo o circo pegar fogo.' },
      { id: 'en_c_10', intensity: 'caos_extremo', text: 'Eu nunca tive vontade de ficar com alguém que está sentado(a) nesta roda agora.' },

      // --- +18 PICANTE (18 exclusivas) ---
      { id: 'en_18_e_1', intensity: 'esquenta', adult: true, text: 'Eu nunca dei um beijo triplo ou fiquei com mais de uma pessoa na mesma noite.' },
      { id: 'en_18_e_2', intensity: 'esquenta', adult: true, text: 'Eu nunca troquei mensagens quentes durante o horário de trabalho ou aula.' },
      { id: 'en_18_e_3', intensity: 'esquenta', adult: true, text: 'Eu nunca fui embora de uma festa direto para a casa de alguém que conheci naquela noite.' },
      { id: 'en_18_e_4', intensity: 'esquenta', adult: true, text: 'Eu nunca recebi ou dei um chupão e tive que esconder com roupa ou maquiagem no dia seguinte.' },
      { id: 'en_18_e_5', intensity: 'esquenta', adult: true, text: 'Eu nunca baixei aplicativo de namoro só por tédio de madrugada.' },
      { id: 'en_18_e_6', intensity: 'esquenta', adult: true, text: 'Eu nunca fiquei com alguém só porque o beijo era bom, mesmo sem suportar a pessoa.' },

      { id: 'en_18_s_1', intensity: 'sem_filtro', adult: true, text: 'Eu nunca mandei ou recebi nudes e fiquei morrendo de medo de vazar.' },
      { id: 'en_18_s_2', intensity: 'sem_filtro', adult: true, text: 'Eu nunca fui para um motel e encontrei alguém conhecido na entrada ou saída.' },
      { id: 'en_18_s_3', intensity: 'sem_filtro', adult: true, text: 'Eu nunca fiz amor ou me peguei dentro de um carro estacionado.' },
      { id: 'en_18_s_4', intensity: 'sem_filtro', adult: true, text: 'Eu nunca acordei ao lado de alguém pensando "como eu vim parar aqui?".' },
      { id: 'en_18_s_5', intensity: 'sem_filtro', adult: true, text: 'Eu nunca fui pego(a) quase no flagra por pais, colegas de quarto ou seguranças.' },
      { id: 'en_18_s_6', intensity: 'sem_filtro', adult: true, text: 'Eu nunca tive um "amigo colorido" que acabou virando confusão sentimental.' },

      { id: 'en_18_c_1', intensity: 'caos_extremo', adult: true, text: 'Eu nunca transei em um lugar público ou semipúblico (praia, banheiro, escada, piscina).' },
      { id: 'en_18_c_2', intensity: 'caos_extremo', adult: true, text: 'Eu nunca fiz uma ligação de vídeo quente de madrugada.' },
      { id: 'en_18_c_3', intensity: 'caos_extremo', adult: true, text: 'Eu nunca fiquei com ex de amigo(a) próximo(a).' },
      { id: 'en_18_c_4', intensity: 'caos_extremo', adult: true, text: 'Eu nunca chamei o nome da pessoa errada na hora H (ou quase deixei escapar).' },
      { id: 'en_18_c_5', intensity: 'caos_extremo', adult: true, text: 'Eu nunca usei algum acessório, venda ou brincadeira picante entre quatro paredes.' },
      { id: 'en_18_c_6', intensity: 'caos_extremo', adult: true, text: 'Eu nunca tive uma recaída quente com alguém que eu jurava que tinha superado.' }
    ],

    mais_provavel: [
      // --- ESQUENTA (10 padrão) ---
      { id: 'mp_e_1', intensity: 'esquenta', text: 'Quem é mais provável de sumir da festa sem avisar ninguém?', prenda: 'Fazer uma despedida exageradamente dramática abraçando o ar por 10 segundos.' },
      { id: 'mp_e_2', intensity: 'esquenta', text: 'Quem é mais provável de se atrasar 1 hora e chegar dizendo "tava trânsito"?', prenda: 'Falar em câmera lenta pelos próximos 2 minutos.' },
      { id: 'mp_e_3', intensity: 'esquenta', text: 'Quem é mais provável de gastar todo o salário em besteira na primeira semana do mês?', prenda: 'Fazer um comercial de 15 segundos tentando vender um objeto aleatório da sala.' },
      { id: 'mp_e_4', intensity: 'esquenta', text: 'Quem é mais provável de virar amigo íntimo de um desconhecido na fila do banheiro?', prenda: 'Apresentar a pessoa à sua direita como se fosse uma celebridade internacional.' },
      { id: 'mp_e_5', intensity: 'esquenta', text: 'Quem é mais provável de esquecer o aniversário do melhor amigo?', prenda: 'Cantar "Parabéns pra Você" estilo ópera para a pessoa à sua esquerda.' },
      { id: 'mp_e_6', intensity: 'esquenta', text: 'Quem é mais provável de cair na rua olhando pro celular?', prenda: 'Ficar equilibrado(a) em um pé só por 15 segundos sem apoiar em nada.' },
      { id: 'mp_e_7', intensity: 'esquenta', text: 'Quem é mais provável de dormir no meio do rolê sentado no sofá?', prenda: 'Fazer 10 polichinelos gritando "TÔ ACORDADO!" a cada salto.' },
      { id: 'mp_e_8', intensity: 'esquenta', text: 'Quem é mais provável de perder a chave de casa ou o celular na própria mochila?', prenda: 'Mostrar 3 itens aleatórios que estiverem no bolso ou bolsa agora.' },
      { id: 'mp_e_9', intensity: 'esquenta', text: 'Quem é mais provável de virar meme nacional por acaso?', prenda: 'Fazer uma careta congelada por 10 segundos enquanto todos olham.' },
      { id: 'mp_e_10', intensity: 'esquenta', text: 'Quem é mais provável de pedir delivery às 3 da manhã e dormir antes de chegar?', prenda: 'Imitar o entregador batendo na porta desesperado por 10 segundos.' },

      // --- SEM FILTRO (10 padrão) ---
      { id: 'mp_s_1', intensity: 'sem_filtro', text: 'Quem é mais provável de voltar com o ex ainda este mês?', prenda: 'Falar em voz alta qual é o maior defeito que costuma ignorar quando está apaixonado(a).' },
      { id: 'mp_s_2', intensity: 'sem_filtro', text: 'Quem é mais provável de mandar um áudio de 7 minutos chorando ou fofocando?', prenda: 'Contar uma fofoca rápida (real ou antiga) sem revelar nomes em 20 segundos.' },
      { id: 'mp_s_3', intensity: 'sem_filtro', text: 'Quem é mais provável de se apaixonar por alguém que conheceu há 20 minutos?', prenda: 'Fazer uma declaração romântica improvisada para um copo ou almofada.' },
      { id: 'mp_s_4', intensity: 'sem_filtro', text: 'Quem é mais provável de mandar print de conversa para a própria pessoa do print?', prenda: 'Mostrar o emoji mais usado recentemente no teclado do celular.' },
      { id: 'mp_s_5', intensity: 'sem_filtro', text: 'Quem é mais provável de inventar um compromisso falso só para ficar em casa vendo série?', prenda: 'Imitar a própria desculpa esfarrapada como se estivesse mandando um áudio agora.' },
      { id: 'mp_s_6', intensity: 'sem_filtro', text: 'Quem é mais provável de dar conselho amoroso perfeito e fazer exatamente o oposto?', prenda: 'Dar um conselho amoroso totalmente caótico para {JOGADOR_2}.' },
      { id: 'mp_s_7', intensity: 'sem_filtro', text: 'Quem é mais provável de stalkear o crush novo até descobrir o nome do cachorro da avó?', prenda: 'Admitir qual foi a investigação mais absurda que já fez nas redes.' },
      { id: 'mp_s_8', intensity: 'sem_filtro', text: 'Quem é mais provável de prometer que vai beber só um copo e fechar o bar?', prenda: 'Fazer um discurso motivacional de 15 segundos sobre "beber água".' },
      { id: 'mp_s_9', intensity: 'sem_filtro', text: 'Quem é mais provável de se meter em fofoca que não tem nada a ver com ela?', prenda: 'Responder com 100% de sinceridade uma pergunta de sim ou não da roda.' },
      { id: 'mp_s_10', intensity: 'sem_filtro', text: 'Quem é mais provável de sumir do WhatsApp por 4 dias e voltar como se nada tivesse acontecido?', prenda: 'Mandar um "oi, tô vivo(a)" para alguém que está no vácuo no seu celular.' },

      // --- CAOS EXTREMO (10 padrão) ---
      { id: 'mp_c_1', intensity: 'caos_extremo', text: 'Quem é mais provável de ser preso por uma besteira?', prenda: 'Fazer uma pose de foto de ficha policial e deixar a roda inventar o "crime" absurdo.' },
      { id: 'mp_c_2', intensity: 'caos_extremo', text: 'Quem é mais provável de mandar mensagem comprometedora às 3 da manhã e se arrepender às 8h?', prenda: 'Deixar a roda escolher uma palavra aleatória que você precisa encaixar nas próximas 3 frases.' },
      { id: 'mp_c_3', intensity: 'caos_extremo', text: 'Quem é mais provável de causar uma treta gigante no grupo da família no Natal?', prenda: 'Revelar uma opinião impopular sua que faria metade da roda discordar.' },
      { id: 'mp_c_4', intensity: 'caos_extremo', text: 'Quem é mais provável de casar em Las Vegas com alguém que conheceu na mesma noite?', prenda: 'Ajoelhar e fazer um pedido de casamento dramático para a pessoa à sua frente.' },
      { id: 'mp_c_5', intensity: 'caos_extremo', text: 'Quem é mais provável de cancelar tudo e ir morar em outro país sem contar para ninguém?', prenda: 'Passar a próxima rodada inteira respondendo tudo em "portunhol" ou inglês enrolado.' },
      { id: 'mp_c_6', intensity: 'caos_extremo', text: 'Quem é mais provável de vazar um segredo sem querer no meio de uma roda cheia?', prenda: 'Responder uma pergunta livre escolhida por {JOGADOR_1} ou aceitar +2 penalidades.' },
      { id: 'mp_c_7', intensity: 'caos_extremo', text: 'Quem é mais provável de arrumar confusão na saída da balada por motivo bobo?', prenda: 'Encenar por 10 segundos como você separaria uma briga falando super calmo(a).' },
      { id: 'mp_c_8', intensity: 'caos_extremo', text: 'Quem é mais provável de manter dois contatinhos sem nenhum saber do outro?', prenda: 'Mostrar quantas conversas não lidas tem no WhatsApp ou Instagram agora.' },
      { id: 'mp_c_9', intensity: 'caos_extremo', text: 'Quem é mais provável de fingir demência quando for cobrado(a) por algo óbvio?', prenda: 'Falar a frase "eu nunca erro" 5 vezes seguidas olhando no olho de cada pessoa.' },
      { id: 'mp_c_10', intensity: 'caos_extremo', text: 'Quem é mais provável de terminar o rolê em outra cidade sem lembrar como foi?', prenda: 'Trocar de lugar com a pessoa mais distante da roda agora mesmo.' },

      // --- +18 PICANTE (18 exclusivas) ---
      { id: 'mp_18_e_1', intensity: 'esquenta', adult: true, text: 'Quem é mais provável de dar o primeiro beijo da noite antes de todo mundo?', prenda: 'Fazer um olhar de conquista por 10 segundos para a pessoa à sua direita.' },
      { id: 'mp_18_e_2', intensity: 'esquenta', adult: true, text: 'Quem é mais provável de ter a maior coleção de contatinhos salvos com apelido secreto?', prenda: 'Revelar o apelido mais criativo que já colocou em um contatinho.' },
      { id: 'mp_18_e_3', intensity: 'esquenta', adult: true, text: 'Quem é mais provável de conquistar alguém só no papo sem nem precisar se esforçar?', prenda: 'Mandar uma cantada improvisada olhando nos olhos de {JOGADOR_2}.' },
      { id: 'mp_18_e_4', intensity: 'esquenta', adult: true, text: 'Quem é mais provável de receber uma mensagem de "tá acordado(a)?" hoje de madrugada?', prenda: 'Ler em tom dramático a frase "tá acordado? vem cá" olhando para o teto.' },
      { id: 'mp_18_e_5', intensity: 'esquenta', adult: true, text: 'Quem é mais provável de se envolver com alguém do trabalho ou faculdade no sigilo?', prenda: 'Confessar se já teve crush em colega de trabalho ou turma.' },
      { id: 'mp_18_e_6', intensity: 'esquenta', adult: true, text: 'Quem é mais provável de ter cara de santo(a), mas ser o maior perigo na balada?', prenda: 'Fazer uma piscadinha lenta e um brinde para a roda.' },

      { id: 'mp_18_s_1', intensity: 'sem_filtro', adult: true, text: 'Quem é mais provável de sair da festa acompanhado(a) sem avisar os amigos?', prenda: 'Contar qual foi a melhor desculpa que já usou para escapar com alguém.' },
      { id: 'mp_18_s_2', intensity: 'sem_filtro', adult: true, text: 'Quem é mais provável de mandar foto picante e conferir 10 vezes se foi para a pessoa certa?', prenda: 'Responder sinceramente: prefere mandar foto ou receber?' },
      { id: 'mp_18_s_3', intensity: 'sem_filtro', adult: true, text: 'Quem é mais provável de já ter ficado com alguém que a roda inteira reprovaria?', prenda: 'Dar uma pista de 3 palavras sobre essa pessoa sem falar o nome.' },
      { id: 'mp_18_s_4', intensity: 'sem_filtro', adult: true, text: 'Quem é mais provável de ter a história mais caótica dentro de um motel?', prenda: 'Responder uma pergunta +18 rápida escolhida por {JOGADOR_1}.' },
      { id: 'mp_18_s_5', intensity: 'sem_filtro', adult: true, text: 'Quem é mais provável de transformar uma amizade de anos em "amizade colorida"?', prenda: 'Escolher alguém da roda para um abraço apertado de 8 segundos.' },
      { id: 'mp_18_s_6', intensity: 'sem_filtro', adult: true, text: 'Quem é mais provável de perder a linha completamente depois de 3 drinks?', prenda: 'Fazer 10 segundos da sua dança mais ousada no centro da roda.' },

      { id: 'mp_18_c_1', intensity: 'caos_extremo', adult: true, text: 'Quem é mais provável de já ter transado em um lugar totalmente proibido?', prenda: 'Dizer apenas "sim" ou "não" se já fez — e se for sim, falar a primeira letra do lugar.' },
      { id: 'mp_18_c_2', intensity: 'caos_extremo', adult: true, text: 'Quem é mais provável de topar um beijo triplo no meio da festa?', prenda: 'Escolher duas pessoas da roda que combinariam num filme de romance caótico.' },
      { id: 'mp_18_c_3', intensity: 'caos_extremo', adult: true, text: 'Quem é mais provável de mandar mensagem para dois contatinhos na mesma noite para ver quem responde primeiro?', prenda: 'Mostrar o último emoji enviado no WhatsApp.' },
      { id: 'mp_18_c_4', intensity: 'caos_extremo', adult: true, text: 'Quem é mais provável de ter um segredo picante que deixaria todos de boca aberta?', prenda: 'Contar uma meia-verdade quente que a roda precisa adivinhar se é real.' },
      { id: 'mp_18_c_5', intensity: 'caos_extremo', adult: true, text: 'Quem é mais provável de ter a maior lista de fetiches escondida?', prenda: 'Revelar 1 coisa que considera indispensável para uma noite perfeita.' },
      { id: 'mp_18_c_6', intensity: 'caos_extremo', adult: true, text: 'Quem é mais provável de já ter dado um perdido na festa para ficar com alguém no carro?', prenda: 'Pagar +1 penalidade extra ou encarar uma pergunta livre de {JOGADOR_2}.' }
    ],

    bomba_relogio: [
      // --- ESQUENTA (10 padrão) ---
      { id: 'br_e_1', intensity: 'esquenta', text: 'Desculpas para faltar ao trabalho' },
      { id: 'br_e_2', intensity: 'esquenta', text: 'Coisas que você encontra dentro de uma bolsa ou mochila bagunçada' },
      { id: 'br_e_3', intensity: 'esquenta', text: 'Comidas que todo mundo ama de madrugada' },
      { id: 'br_e_4', intensity: 'esquenta', text: 'Coisas que irritam no trânsito ou transporte público' },
      { id: 'br_e_5', intensity: 'esquenta', text: 'Músicas que todo brasileiro sabe cantar no karaokê' },
      { id: 'br_e_6', intensity: 'esquenta', text: 'Coisas que você sempre esquece de levar quando viaja' },
      { id: 'br_e_7', intensity: 'esquenta', text: 'Frases clássicas de mãe ou pai brasileiro' },
      { id: 'br_e_8', intensity: 'esquenta', text: 'Coisas que acontecem em todo churrasco de família' },
      { id: 'br_e_9', intensity: 'esquenta', text: 'Desculpas para não emprestar dinheiro' },
      { id: 'br_e_10', intensity: 'esquenta', text: 'Sabores de pizza ou salgado de festa' },

      // --- SEM FILTRO (10 padrão) ---
      { id: 'br_s_1', intensity: 'sem_filtro', text: 'Motivos para terminar um namoro' },
      { id: 'br_s_2', intensity: 'sem_filtro', text: 'Sinais claros de que o encontro deu MUITO errado' },
      { id: 'br_s_3', intensity: 'sem_filtro', text: 'Mentiras clássicas que as pessoas contam no primeiro encontro' },
      { id: 'br_s_4', intensity: 'sem_filtro', text: 'Coisas que você NUNCA deve mandar para o ex de madrugada' },
      { id: 'br_s_5', intensity: 'sem_filtro', text: 'Red flags (sinais de alerta) imediatos em um crush' },
      { id: 'br_s_6', intensity: 'sem_filtro', text: 'Desculpas clássicas para cancelar um rolê em cima da hora' },
      { id: 'br_s_7', intensity: 'sem_filtro', text: 'Frases que significam "tô com ciúme" sem admitir' },
      { id: 'br_s_8', intensity: 'sem_filtro', text: 'Coisas que só pessoas emocionadas fazem no início do namoro' },
      { id: 'br_s_9', intensity: 'sem_filtro', text: 'Motivos para dar unfollow ou bloquear alguém na hora' },
      { id: 'br_s_10', intensity: 'sem_filtro', text: 'Tipos de gente insuportável na balada' },

      // --- CAOS EXTREMO (10 padrão) ---
      { id: 'br_c_1', intensity: 'caos_extremo', text: 'Lugares péssimos para encontrar o seu ex de surpresa' },
      { id: 'br_c_2', intensity: 'caos_extremo', text: 'Frases que acabam com o clima na hora H' },
      { id: 'br_c_3', intensity: 'caos_extremo', text: 'Coisas que fazem você perder o respeito por alguém em 5 segundos' },
      { id: 'br_c_4', intensity: 'caos_extremo', text: 'Desculpas absurdas se você fosse pego(a) no flagra' },
      { id: 'br_c_5', intensity: 'caos_extremo', text: 'Motivos para ser expulso de um grupo de WhatsApp' },
      { id: 'br_c_6', intensity: 'caos_extremo', text: 'Coisas que você faria se ficasse invisível por 1 hora na festa' },
      { id: 'br_c_7', intensity: 'caos_extremo', text: 'Coisas que entregam na hora que alguém está mentindo' },
      { id: 'br_c_8', intensity: 'caos_extremo', text: 'Piores mensagens para receber do chefe numa segunda-feira' },
      { id: 'br_c_9', intensity: 'caos_extremo', text: 'Coisas que acontecem depois das 4 da manhã e nunca deveriam ser filmadas' },
      { id: 'br_c_10', intensity: 'caos_extremo', text: 'Motivos para fingir que não conhece seu amigo em público' },

      // --- +18 PICANTE (18 exclusivas) ---
      { id: 'br_18_e_1', intensity: 'esquenta', adult: true, text: 'Cantadas que dão vergonha alheia (ou funcionam depois de 3 drinks)' },
      { id: 'br_18_e_2', intensity: 'esquenta', adult: true, text: 'Drinks ou bebidas clássicas de esquenta' },
      { id: 'br_18_e_3', intensity: 'esquenta', adult: true, text: 'Músicas perfeitas para dançar coladinho' },
      { id: 'br_18_e_4', intensity: 'esquenta', adult: true, text: 'Sinais óbvios de que alguém está dando em cima de você' },
      { id: 'br_18_e_5', intensity: 'esquenta', adult: true, text: 'Apelidos carinhosos (ou bregas) de casal' },
      { id: 'br_18_e_6', intensity: 'esquenta', adult: true, text: 'Lugares clássicos de primeiro encontro' },

      { id: 'br_18_s_1', intensity: 'sem_filtro', adult: true, text: 'Coisas que você encontra num quarto de motel' },
      { id: 'br_18_s_2', intensity: 'sem_filtro', adult: true, text: 'Mensagens de "oi sumido(a)" às 2 da manhã' },
      { id: 'br_18_s_3', intensity: 'sem_filtro', adult: true, text: 'Desculpas para chamar o crush para "ver um filme" em casa' },
      { id: 'br_18_s_4', intensity: 'sem_filtro', adult: true, text: 'Coisas que deixam qualquer pessoa atraente na hora' },
      { id: 'br_18_s_5', intensity: 'sem_filtro', adult: true, text: 'Perrengues clássicos de quem beija na balada' },
      { id: 'br_18_s_6', intensity: 'sem_filtro', adult: true, text: 'Coisas proibidas de falar durante um beijo' },

      { id: 'br_18_c_1', intensity: 'caos_extremo', adult: true, text: 'Lugares inusitados onde pessoas já transaram' },
      { id: 'br_18_c_2', intensity: 'caos_extremo', adult: true, text: 'Frases que você pode falar no jantar em família E na cama' },
      { id: 'br_18_c_3', intensity: 'caos_extremo', adult: true, text: 'Desculpas se alguém abrir a porta do quarto sem bater' },
      { id: 'br_18_c_4', intensity: 'caos_extremo', adult: true, text: 'Coisas que estragam uma noite romântica em 1 segundo' },
      { id: 'br_18_c_5', intensity: 'caos_extremo', adult: true, text: 'Fantasias ou cenários clichês de filme adulto' },
      { id: 'br_18_c_6', intensity: 'caos_extremo', adult: true, text: 'Nomes de objetos que podem virar duplo sentido' }
    ]
  };

  // Prendas Sociais Rápidas (20 padrão + 10 exclusivas +18)
  const QUICK_PENALTIES = [
    { text: 'Fale na terceira pessoa sobre si mesmo(a) até a sua próxima rodada.' },
    { text: 'Faça 10 segundos de dancinha ou passinho sem música agora mesmo.' },
    { text: 'Deixe a pessoa à sua direita escolher um novo emoji para o seu perfil no jogo.' },
    { text: 'Fale um elogio extremamente exagerado para cada pessoa que está do seu lado.' },
    { text: 'Fique sem encostar as costas na cadeira/sofá até a sua próxima vez.' },
    { text: 'Cante os primeiros 10 segundos da música mais chiclete que vier à cabeça.' },
    { text: 'Faça cara de estátua séria por 20 segundos enquanto a roda tenta te fazer rir.' },
    { text: 'Termine todas as suas frases com "...segundo a ciência" nas próximas 2 rodadas.' },
    { text: 'Imite um animal escolhido pela pessoa à sua esquerda por 5 segundos.' },
    { text: 'Conte em 10 segundos uma vergonha leve que você passou recentemente.' },
    { text: 'Troque de lugar com a pessoa que está mais distante de você na roda.' },
    { text: 'Faça um brinde dramático com um copo invisível desejando caos para a roda.' },
    { text: 'Fique sem rir até a próxima carta ser virada; se rir, +1 ponto de penalidade.' },
    { text: 'Fale um trava-língua rápido 3 vezes ("O rato roeu a roupa do rei de Roma").' },
    { text: 'Aplauda de pé e grite "GÊNIO!" para a próxima pessoa que cumprir um desafio.' },
    { text: 'Fale como se estivesse apresentando um telejornal até a sua próxima vez.' },
    { text: 'Equilibre um objeto leve (guardanapo, tampinha ou celular) na cabeça por 10 segundos.' },
    { text: 'Deixe a pessoa à sua esquerda escolher a próxima música da caixa de som.' },
    { text: 'Faça uma pose de capa de revista e segure por 8 segundos.' },
    { text: 'Conte a pior piada que você conhece — se ninguém rir, faça 5 polichinelos.' },

    // +18
    { adult: true, text: 'Sussurre um elogio ousado no ouvido da pessoa à sua direita.' },
    { adult: true, text: 'Faça 10 segundos de olhar de sedução para quem está na sua frente sem piscar.' },
    { adult: true, text: 'Dê um gole caprichado (ou faça um brinde duplo) olhando nos olhos de quem escolheu a carta.' },
    { adult: true, text: 'Confesse em 5 segundos qual famoso(a) você beijaria sem pensar duas vezes.' },
    { adult: true, text: 'Dê um beijo na mão ou no rosto da pessoa à sua esquerda como cena de cinema.' },
    { adult: true, text: 'Dance em câmera lenta e provocante por 8 segundos no meio da roda.' },
    { adult: true, text: 'Fale uma palavra de duplo sentido com a voz mais séria possível.' },
    { adult: true, text: 'Mostre o último emoji usado no seu teclado e invente uma história quente sobre ele.' },
    { adult: true, text: 'Deixe quem está à sua frente escolher uma pergunta +18 de "sim ou não" para você responder.' },
    { adult: true, text: 'Tire um acessório opcional (relógio, anel, boné ou casaco) por 2 rodadas.' }
  ];

  global.ResenhaData = {
    AVATAR_EMOJIS,
    INTENSITIES,
    GAME_MODES,
    ROULETTE_SLICES,
    BUILTIN_CARDS,
    QUICK_PENALTIES
  };
})(window);
