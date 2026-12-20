// Resenha Caótica — Banco de Dados Local 100% Offline
// 396 cartas prontas (66 por categoria: 30 padrão + 12 [+18 Bebidas] + 12 [++18 Insano] + 12 [+++18 Brutal])
// + 45 prendas rápidas em todos os níveis.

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

  // Níveis cumulativos de +18 (0 = Desligado, 1 = +18 Bebidas, 2 = ++18 Insano, 3 = +++18 Brutal)
  const ADULT_TIERS = [
    {
      level: 0,
      short: '+18',
      pill: 'Off',
      label: 'Padrão',
      stamp: '',
      hint: 'Sem cartas +18.'
    },
    {
      level: 1,
      short: '+18',
      pill: '+18',
      label: '+18 Bebidas',
      stamp: '+18',
      hint: 'Desafios e regras agora envolvem bebidas, doses e goles.'
    },
    {
      level: 2,
      short: '++18',
      pill: '++18',
      label: '++18 Insano',
      stamp: '++18 INSANO',
      hint: 'Bebidas + beijo, sentar no colo e trocar de roupa.'
    },
    {
      level: 3,
      short: '+++18',
      pill: '+++18',
      label: '+++18 Brutal',
      stamp: '+++18 BRUTAL',
      hint: '+18 total sem filtro com tudo dos níveis anteriores.'
    }
  ];

  const GAME_MODES = [
    {
      id: 'verdade_desafio',
      name: 'Verdade ou Desafio Intenso',
      shortName: 'Verdade ou Desafio',
      icon: '🎭',
      badge: 'Clássico'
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
  // BANCO DE CARTAS: 66 POR CATEGORIA = 396 CARTAS
  // adultTier: 0 (Padrão: 30) | 1 (+18 Bebidas: 12) | 2 (++18 Insano: 12) | 3 (+++18 Brutal: 12)
  // =========================================================================
  const BUILTIN_CARDS = {
    verdade: [
      // --- PADRÃO (30: 10/10/10) ---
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

      // --- +18 BEBIDAS (12: 4/4/4) ---
      { id: 'v_t1_e_1', intensity: 'esquenta', adultTier: 1, text: '{JOGADOR_1}, qual foi o maior mico que você já pagou bêbado(a)? Se não contar, vire 2 goles agora.' },
      { id: 'v_t1_e_2', intensity: 'esquenta', adultTier: 1, text: 'Qual bebida você jurou que "nunca mais bebia na vida" depois de uma ressaca histórica? Conte ou beba 1 dose.' },
      { id: 'v_t1_e_3', intensity: 'esquenta', adultTier: 1, text: 'Você já fingiu estar mais sóbrio(a) do que estava na frente da família? Se sim, conte ou dê 2 goles.' },
      { id: 'v_t1_e_4', intensity: 'esquenta', adultTier: 1, text: '{JOGADOR_1}, quem desta roda fica mais engraçado(a) ou caótico(a) depois de beber? A pessoa citada bebe 1 gole.' },

      { id: 'v_t1_s_1', intensity: 'sem_filtro', adultTier: 1, text: 'Qual foi a mensagem mais vergonhosa que você mandou alterado(a) de madrugada? Leia ou vire meio copo.' },
      { id: 'v_t1_s_2', intensity: 'sem_filtro', adultTier: 1, text: '{JOGADOR_1}, você já acordou sem lembrar como chegou em casa? Conta o que descobriram depois ou toma 2 doses.' },
      { id: 'v_t1_s_3', intensity: 'sem_filtro', adultTier: 1, text: 'Já ficou com alguém na festa e só no dia seguinte, sóbrio(a), pensou "o que eu fiz?"? Confesse ou beba 2 goles.' },
      { id: 'v_t1_s_4', intensity: 'sem_filtro', adultTier: 1, text: 'Qual foi a coisa mais cara que você perdeu, quebrou ou comprou bêbado(a)? Responda ou vire 1 dose.' },

      { id: 'v_t1_c_1', intensity: 'caos_extremo', adultTier: 1, text: '{JOGADOR_1}, fale o nome de alguém que você só teria coragem de chamar para sair depois de 3 drinks — ou beba 3 goles.' },
      { id: 'v_t1_c_2', intensity: 'caos_extremo', adultTier: 1, text: 'Você já deu trabalho sério para os amigos cuidarem de você num rolê? Conte tudo ou beba 1 dose inteira.' },
      { id: 'v_t1_c_3', intensity: 'caos_extremo', adultTier: 1, text: '{JOGADOR_1}, entre você e {JOGADOR_2}, quem aguenta menos bebida e apaga primeiro? Quem perder na votação da roda bebe 2 goles.' },
      { id: 'v_t1_c_4', intensity: 'caos_extremo', adultTier: 1, text: 'Qual segredo você já soltou sem querer porque bebeu demais? Se não revelar outro agora, vire 2 doses.' },

      // --- ++18 INSANO (12: 4/4/4 — beijo, colo, clima, química) ---
      { id: 'v_t2_e_1', intensity: 'esquenta', adultTier: 2, text: '{JOGADOR_1}, qual parte do corpo de {JOGADOR_2} mais chama atenção? Responda olhando nos olhos.' },
      { id: 'v_t2_e_2', intensity: 'esquenta', adultTier: 2, text: 'Qual foi o melhor beijo da sua vida e o que fez ele ser inesquecível?' },
      { id: 'v_t2_e_3', intensity: 'esquenta', adultTier: 2, text: '{JOGADOR_1}, você prefere beijo lento com pegada no pescoço ou beijo intenso contra a parede?' },
      { id: 'v_t2_e_4', intensity: 'esquenta', adultTier: 2, text: 'Quem desta roda tem cara de beijar melhor? Aponte sem pensar duas vezes.' },

      { id: 'v_t2_s_1', intensity: 'sem_filtro', adultTier: 2, text: '{JOGADOR_1}, se tivesse que escolher alguém da roda para sentar no seu colo pelo resto do jogo, quem seria?' },
      { id: 'v_t2_s_2', intensity: 'sem_filtro', adultTier: 2, text: 'Você já beijou alguém desta roda ou já imaginou como seria? Fale a verdade ou vire 2 goles.' },
      { id: 'v_t2_s_3', intensity: 'sem_filtro', adultTier: 2, text: 'Qual foi a peça de roupa mais ousada que você já tirou ou perdeu num rolê ou encontro?' },
      { id: 'v_t2_s_4', intensity: 'sem_filtro', adultTier: 2, text: '{JOGADOR_1}, quem da roda você chamaria para "ver um filme" sabendo que ninguém veria o filme?' },

      { id: 'v_t2_c_1', intensity: 'caos_extremo', adultTier: 2, text: 'Ranqueie o top 3 pessoas mais atraentes desta roda agora — sem fugir da resposta.' },
      { id: 'v_t2_c_2', intensity: 'caos_extremo', adultTier: 2, text: '{JOGADOR_1}, qual foi o beijo mais proibido que você já deu e nunca contou para ninguém?' },
      { id: 'v_t2_c_3', intensity: 'caos_extremo', adultTier: 2, text: 'Você já ficou com alguém só pela atração física mesmo não suportando a pessoa? Quem ou como foi?' },
      { id: 'v_t2_c_4', intensity: 'caos_extremo', adultTier: 2, text: '{JOGADOR_1}, se {JOGADOR_2} te puxasse para um beijo hoje no fim da festa, você desviaria ou deixaria rolar?' },

      // --- +++18 BRUTAL (12: 4/4/4 — +18 total sem filtro) ---
      { id: 'v_t3_e_1', intensity: 'esquenta', adultTier: 3, text: '{JOGADOR_1}, qual foi o elogio mais safado ou quente que já falaram no seu ouvido na hora H?' },
      { id: 'v_t3_e_2', intensity: 'esquenta', adultTier: 3, text: 'Você prefere luz acesa, meia-luz ou escuro total entre quatro paredes? Por quê?' },
      { id: 'v_t3_e_3', intensity: 'esquenta', adultTier: 3, text: 'Qual é o maior "corta-tesão" instantâneo que acaba com o seu clima na cama?' },
      { id: 'v_t3_e_4', intensity: 'esquenta', adultTier: 3, text: '{JOGADOR_1}, você é mais do tipo que comanda na hora H ou que gosta de ser dominado(a)?' },

      { id: 'v_t3_s_1', intensity: 'sem_filtro', adultTier: 3, text: 'Qual foi o lugar mais arriscado ou proibido onde você já transou quase sendo flagrado(a)?' },
      { id: 'v_t3_s_2', intensity: 'sem_filtro', adultTier: 3, text: '{JOGADOR_1}, qual fetiche ou fantasia você tem vontade real de realizar e ainda não contou?' },
      { id: 'v_t3_s_3', intensity: 'sem_filtro', adultTier: 3, text: 'Você já fingiu prazer na cama só para acabar logo? Conte a situação sem dó.' },
      { id: 'v_t3_s_4', intensity: 'sem_filtro', adultTier: 3, text: 'Qual foi o maior perrengue ou gafe absurda que já aconteceu com você na hora H?' },

      { id: 'v_t3_c_1', intensity: 'caos_extremo', adultTier: 3, text: '{JOGADOR_1}, fale qual foi a noite mais insana e sem limites da sua vida sexual — detalhes permitidos!' },
      { id: 'v_t3_c_2', intensity: 'caos_extremo', adultTier: 3, text: 'Você já teve vontade de fazer ménage ou ficar com um casal? Com quem ou em qual cenário toparia?' },
      { id: 'v_t3_c_3', intensity: 'caos_extremo', adultTier: 3, text: '{JOGADOR_1}, entre todos desta roda, quem você acha que tem mais fogo entre quatro paredes e por quê?' },
      { id: 'v_t3_c_4', intensity: 'caos_extremo', adultTier: 3, text: 'Qual foi a coisa mais ousada que você já mandou em foto, áudio ou vídeo para alguém de madrugada?' }
    ],

    desafio: [
      // --- PADRÃO (30: 10/10/10) ---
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

      // --- +18 BEBIDAS (12: 4/4/4) ---
      { id: 'd_t1_e_1', intensity: 'esquenta', adultTier: 1, text: '{JOGADOR_1}, faça um brinde dramático olhando nos olhos de {JOGADOR_2} e os dois dão 2 goles juntos.' },
      { id: 'd_t1_e_2', intensity: 'esquenta', adultTier: 1, text: 'Beba 2 goles do seu copo sem usar as mãos (ou peça para {JOGADOR_2} segurar o copo para você).' },
      { id: 'd_t1_e_3', intensity: 'esquenta', adultTier: 1, text: '{JOGADOR_1}, escolha 2 pessoas da roda para tomarem 1 dose/gole caprichado junto com você agora.' },
      { id: 'd_t1_e_4', intensity: 'esquenta', adultTier: 1, text: 'Beba 1 gole equilibrado(a) em um pé só — se perder o equilíbrio, bebe mais 1.' },

      { id: 'd_t1_s_1', intensity: 'sem_filtro', adultTier: 1, text: 'Brinde de braços entrelaçados! {JOGADOR_1} e {JOGADOR_2} bebem de braços cruzados olhando um para o outro sem rir.' },
      { id: 'd_t1_s_2', intensity: 'sem_filtro', adultTier: 1, text: '{JOGADOR_1}, deixe {JOGADOR_2} preparar a sua próxima mistura de bebida com o que estiver na mesa (nada nojento!) e dê 2 goles.' },
      { id: 'd_t1_s_3', intensity: 'sem_filtro', adultTier: 1, text: 'Cachoeira! {JOGADOR_1} começa bebendo e só para quando quiser; ninguém na roda pode parar de beber antes da pessoa à direita.' },
      { id: 'd_t1_s_4', intensity: 'sem_filtro', adultTier: 1, text: '{JOGADOR_1}, beba 3 goles seguidos sem fazer careta. Se fizer careta, toma mais 1.' },

      { id: 'd_t1_c_1', intensity: 'caos_extremo', adultTier: 1, text: 'Vira-vira! {JOGADOR_1} vira o resto do próprio copo agora OU escolhe duas pessoas para dividirem a missão com ele(a).' },
      { id: 'd_t1_c_2', intensity: 'caos_extremo', adultTier: 1, text: 'Roleta de Doses: {JOGADOR_1} e {JOGADOR_2} jogam par ou ímpar — o perdedor toma 1 dose dupla.' },
      { id: 'd_t1_c_3', intensity: 'caos_extremo', adultTier: 1, text: 'Garçom da Rodada: pelas próximas 3 rodadas, {JOGADOR_1} é responsável por encher o copo de quem ficar vazio.' },
      { id: 'd_t1_c_4', intensity: 'caos_extremo', adultTier: 1, text: 'Verdade ou Dose Tripla: {JOGADOR_2} faz qualquer pergunta para {JOGADOR_1}. Se recusar responder, bebe 3 goles grandes.' },

      // --- ++18 INSANO (12: 4/4/4 — beijo, colo, trocar de roupa) ---
      { id: 'd_t2_e_1', intensity: 'esquenta', adultTier: 2, text: '{JOGADOR_1}, sente no colo de {JOGADOR_2} até a sua próxima rodada (se ambos toparem) ou beba 2 doses.' },
      { id: 'd_t2_e_2', intensity: 'esquenta', adultTier: 2, text: '{JOGADOR_1}, dê um beijo demorado no pescoço ou na bochecha de {JOGADOR_2} — se alguém recusar, bebe 2 goles.' },
      { id: 'd_t2_e_3', intensity: 'esquenta', adultTier: 2, text: 'Troque de camiseta, casaco ou calçado com {JOGADOR_2} pelas próximas 3 rodadas!' },
      { id: 'd_t2_e_4', intensity: 'esquenta', adultTier: 2, text: '{JOGADOR_1}, dance coladinho(a) com {JOGADOR_2} por 20 segundos no meio da roda.' },

      { id: 'd_t2_s_1', intensity: 'sem_filtro', adultTier: 2, text: '{JOGADOR_1}, dê um selinho em {JOGADOR_2} (com consentimento dos dois!) — quem arregar bebe 1 dose dupla e soma +2 penalidades.' },
      { id: 'd_t2_s_2', intensity: 'sem_filtro', adultTier: 2, text: 'Sente no colo da pessoa à sua direita enquanto {JOGADOR_2} te dá 1 gole da sua bebida na boca.' },
      { id: 'd_t2_s_3', intensity: 'sem_filtro', adultTier: 2, text: '{JOGADOR_1}, escolha alguém da roda para trocar UMA peça de roupa principal (blusa, camisa, moletom ou jaqueta) por 3 rodadas.' },
      { id: 'd_t2_s_4', intensity: 'sem_filtro', adultTier: 2, text: 'Desafio do Quase Beijo: {JOGADOR_1} e {JOGADOR_2} ficam a 2 dedos de distância olhando nos olhos por 15 segundos sem recuar.' },

      { id: 'd_t2_c_1', intensity: 'caos_extremo', adultTier: 2, text: '{JOGADOR_1}, dê um beijo de 5 segundos em alguém da roda à sua escolha (com consentimento!) ou vire meio copo + 2 penalidades.' },
      { id: 'd_t2_c_2', intensity: 'caos_extremo', adultTier: 2, text: 'Sente no colo de {JOGADOR_2} de frente um para o outro por 2 rodadas inteiras.' },
      { id: 'd_t2_c_3', intensity: 'caos_extremo', adultTier: 2, text: '{JOGADOR_1}, tire uma peça opcional de roupa (camisa externa, jaqueta, cinto ou calçado) e fique sem ela por 3 rodadas.' },
      { id: 'd_t2_c_4', intensity: 'caos_extremo', adultTier: 2, text: 'Beijo no pescoço + sussurro: {JOGADOR_1} encosta no ouvido de {JOGADOR_2}, fala algo bem quente e dá um beijo no pescoço.' },

      // --- +++18 BRUTAL (12: 4/4/4 — +18 total) ---
      { id: 'd_t3_e_1', intensity: 'esquenta', adultTier: 3, text: '{JOGADOR_1}, faça uma lap dance / dança provocante de 15 segundos para {JOGADOR_2} sentado(a) na cadeira.' },
      { id: 'd_t3_e_2', intensity: 'esquenta', adultTier: 3, text: 'Passe um cubo de gelo (ou o dedo molhado de bebida) no pescoço ou braço de {JOGADOR_2} olhando fixamente nos olhos.' },
      { id: 'd_t3_e_3', intensity: 'esquenta', adultTier: 3, text: '{JOGADOR_1}, dê uma mordidinha leve no lóbulo da orelha ou no ombro de {JOGADOR_2} (com consentimento) ou vire 2 doses.' },
      { id: 'd_t3_e_4', intensity: 'esquenta', adultTier: 3, text: 'Mostre como você beija usando a própria mão ou faça uma demonstração real com quem topar na roda.' },

      { id: 'd_t3_s_1', intensity: 'sem_filtro', adultTier: 3, text: '{JOGADOR_1}, escolha alguém da roda para dar um beijo de língua de 10 segundos (se ambos toparem!) — se não rolar, vira 1 dose dupla.' },
      { id: 'd_t3_s_2', intensity: 'sem_filtro', adultTier: 3, text: 'De olhos vendados, {JOGADOR_1} recebe um beijo no rosto ou pescoço de alguém da roda escolhido por {JOGADOR_2} e precisa adivinhar quem foi.' },
      { id: 'd_t3_s_3', intensity: 'sem_filtro', adultTier: 3, text: '{JOGADOR_1}, mande "Acordei pensando na gente sem roupa" para um contatinho/crush no WhatsApp ou tire 2 peças opcionais/acessórios + 2 doses.' },
      { id: 'd_t3_s_4', intensity: 'sem_filtro', adultTier: 3, text: 'Sussurre no ouvido de {JOGADOR_2} exatamente o que você faria se os dois estivessem sozinhos num quarto agora.' },

      { id: 'd_t3_c_1', intensity: 'caos_extremo', adultTier: 3, text: '7 segundos no escuro! {JOGADOR_1} escolhe {JOGADOR_2} para irem para o canto/corredor por 15 segundos longe da roda (o que acontece lá, fica lá!).' },
      { id: 'd_t3_c_2', intensity: 'caos_extremo', adultTier: 3, text: 'Beijo no corpo: {JOGADOR_2} escolhe um lugar seguro (mão, ombro, pescoço, clavícula ou barriga) para {JOGADOR_1} dar um beijo demorado.' },
      { id: 'd_t3_c_3', intensity: 'caos_extremo', adultTier: 3, text: 'Beijo Triplo ou Dose Brutal: {JOGADOR_1} escolhe duas pessoas da roda para um selinho triplo (só com sim de todos!) ou vira o copo inteiro.' },
      { id: 'd_t3_c_4', intensity: 'caos_extremo', adultTier: 3, text: '{JOGADOR_1} e {JOGADOR_2}: fiquem abraçados bem colados no mesmo assento até a próxima vez de {JOGADOR_1}, trocando 1 beijo ou 1 dose a cada rodada.' }
    ],

    roleta: [
      // --- PADRÃO (30: 10/10/10) ---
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

      { id: 'r_c_1', intensity: 'caos_extremo', text: 'Transferência de Caos: {JOGADOR_1} pode transferir 1 penalidade sua para {JOGADOR_2} se aceitar uma pergunta secreta da roda.' },
      { id: 'r_c_2', intensity: 'caos_extremo', text: 'Tribunal da Resenha: todos apontam quem está mais "de boa" no placar; o escolhido cumpre prenda decidida por {JOGADOR_1}.' },
      { id: 'r_c_3', intensity: 'caos_extremo', text: '{JOGADOR_1} e {JOGADOR_2} ficam de mãos dadas ou braços dados pelas próximas 2 rodadas inteiras.' },
      { id: 'r_c_4', intensity: 'caos_extremo', text: 'Modo Espelho: durante 2 rodadas, tudo que {JOGADOR_2} fizer com as mãos ou rosto, {JOGADOR_1} precisa imitar.' },
      { id: 'r_c_5', intensity: 'caos_extremo', text: 'Aposta Dobrada: na próxima rodada de {JOGADOR_1}, penalidade vale em DOBRO — mas se cumprir, ganha +2 desafios.' },
      { id: 'r_c_6', intensity: 'caos_extremo', text: 'Caos Coletivo: todos mostram a porcentagem de bateria agora. Quem tiver MENOS bateria cumpre prenda da roda.' },
      { id: 'r_c_7', intensity: 'caos_extremo', text: '{JOGADOR_1} escolhe quem recebe +1 penalidade instantânea sem direito a defesa.' },
      { id: 'r_c_8', intensity: 'caos_extremo', text: 'O jogador com MENOS penalidades no placar agora precisa responder uma pergunta aberta criada por {JOGADOR_2}.' },
      { id: 'r_c_9', intensity: 'caos_extremo', text: 'Rodada Relâmpago: {JOGADOR_1} e {JOGADOR_2} têm 10 segundos para trocar de camisa, casaco ou calçado.' },
      { id: 'r_c_10', intensity: 'caos_extremo', text: 'Soberano da Noite: até a próxima vez que a roleta girar, ninguém pode olhar direto nos olhos de {JOGADOR_1} ou leva +1.' },

      // --- +18 BEBIDAS (12: 4/4/4) ---
      { id: 'r_t1_e_1', intensity: 'esquenta', adultTier: 1, text: 'Brinde Geral! Todos erguem o copo e tomam 1 gole agora; quem estiver de copo vazio precisa encher e tomar 2.' },
      { id: 'r_t1_e_2', intensity: 'esquenta', adultTier: 1, text: 'Parceiro de Copo: pelas próximas 3 rodadas, toda vez que {JOGADOR_1} beber, {JOGADOR_2} tem que beber junto.' },
      { id: 'r_t1_e_3', intensity: 'esquenta', adultTier: 1, text: 'Regra da Mão Esquerda: só pode segurar o copo com a mão esquerda até o próximo giro. Quem errar toma 1 dose.' },
      { id: 'r_t1_e_4', intensity: 'esquenta', adultTier: 1, text: 'Todos os solteiros da roda bebem 1 gole; quem está comprometido(a) bebe 2.' },

      { id: 'r_t1_s_1', intensity: 'sem_filtro', adultTier: 1, text: 'Distribuidor de Doses: {JOGADOR_1} tem 5 goles livres para distribuir como quiser entre os jogadores da roda.' },
      { id: 'r_t1_s_2', intensity: 'sem_filtro', adultTier: 1, text: 'Regra do Olho no Olho: proibição total de brindar sem encarar o olho da pessoa — quem esquecer vira 2 goles.' },
      { id: 'r_t1_s_3', intensity: 'sem_filtro', adultTier: 1, text: 'Cachoeira instantânea! {JOGADOR_1} inicia e a roda inteira bebe em sequência no sentido horário.' },
      { id: 'r_t1_s_4', intensity: 'sem_filtro', adultTier: 1, text: 'Quem tiver o copo mais cheio agora toma 2 goles; quem tiver o mais vazio enche e toma 1.' },

      { id: 'r_t1_c_1', intensity: 'caos_extremo', adultTier: 1, text: 'Shot da Verdade: {JOGADOR_1} escolhe quem responde uma pergunta sem filtro ou vira 1 dose dupla.' },
      { id: 'r_t1_c_2', intensity: 'caos_extremo', adultTier: 1, text: 'Todos que já deram PT ou passaram mal bebendo tomam 2 goles agora em homenagem ao passado.' },
      { id: 'r_t1_c_3', intensity: 'caos_extremo', adultTier: 1, text: 'Bebe Quem Apontar: no 3, todos apontam quem está mais alterado(a) na festa — o eleito toma 1 gole de água e 1 de drink.' },
      { id: 'r_t1_c_4', intensity: 'caos_extremo', adultTier: 1, text: 'Aposta do Copo: {JOGADOR_1} e {JOGADOR_2} fazem duelo de encarada — quem piscar vira metade do copo.' },

      // --- ++18 INSANO (12: 4/4/4 — beijo, colo, roupa) ---
      { id: 'r_t2_e_1', intensity: 'esquenta', adultTier: 2, text: 'Troca de Assento Insana: {JOGADOR_1} senta no colo de {JOGADOR_2} pelas próximas 2 rodadas (ou os dois bebem 2 doses).' },
      { id: 'r_t2_e_2', intensity: 'esquenta', adultTier: 2, text: 'Beijo no rosto ou no pescoço: {JOGADOR_1} escolhe quem recebe um beijo agora (com consentimento!).' },
      { id: 'r_t2_e_3', intensity: 'esquenta', adultTier: 2, text: 'Troca-troca de guarda-roupa: {JOGADOR_1} e {JOGADOR_2} trocam uma peça de roupa (camisa, casaco ou acessório) por 3 rodadas.' },
      { id: 'r_t2_e_4', intensity: 'esquenta', adultTier: 2, text: 'Dança colada: {JOGADOR_1} e {JOGADOR_2} dançam bem juntos por 15 segundos enquanto a roda canta.' },

      { id: 'r_t2_s_1', intensity: 'sem_filtro', adultTier: 2, text: 'Selinho Relâmpago: {JOGADOR_1} pode propor um selinho para alguém da roda — quem recusar toma 2 doses.' },
      { id: 'r_t2_s_2', intensity: 'sem_filtro', adultTier: 2, text: 'Colinho Obrigatório: toda vez que alguém falar a palavra "bebida" ou "copo", {JOGADOR_1} senta no colo de quem estiver à direita.' },
      { id: 'r_t2_s_3', intensity: 'sem_filtro', adultTier: 2, text: 'Strip de Acessório: quem tiver menos penalidades no placar tira 1 peça opcional (casaco, sapato, relógio, boné) até o fim do jogo.' },
      { id: 'r_t2_s_4', intensity: 'sem_filtro', adultTier: 2, text: 'Desafio do Pescoço: {JOGADOR_1} dá um beijo no pescoço de {JOGADOR_2} (se ambos concordarem) ou ambos viram 1 dose.' },

      { id: 'r_t2_c_1', intensity: 'caos_extremo', adultTier: 2, text: 'Cupido Caótico: {JOGADOR_1} escolhe DUAS pessoas da roda para darem um selinho (com consentimento) ou cada uma vira 2 doses.' },
      { id: 'r_t2_c_2', intensity: 'caos_extremo', adultTier: 2, text: 'Troca Completa: {JOGADOR_1} e {JOGADOR_2} trocam a parte de cima da roupa (blusa/camisa/jaqueta) por 3 rodadas ou bebem 3 goles.' },
      { id: 'r_t2_c_3', intensity: 'caos_extremo', adultTier: 2, text: 'Frente a Frente no Colo: {JOGADOR_1} senta de frente no colo de {JOGADOR_2} por 1 rodada inteira sem desviar o olhar.' },
      { id: 'r_t2_c_4', intensity: 'caos_extremo', adultTier: 2, text: 'Beijo ou Copo Seco: {JOGADOR_1} escolhe alguém da roda — ou rola um beijo de 5 segundos, ou os dois viram o copo.' },

      // --- +++18 BRUTAL (12: 4/4/4 — +18 total) ---
      { id: 'r_t3_e_1', intensity: 'esquenta', adultTier: 3, text: 'Confissão Quente Coletiva: todos que já transaram no primeiro encontro bebem 2 goles agora.' },
      { id: 'r_t3_e_2', intensity: 'esquenta', adultTier: 3, text: 'Voz Proibida: {JOGADOR_1} sussurra uma fantasia ou elogio picante no ouvido de {JOGADOR_2}; se {JOGADOR_2} corar ou rir, bebe 2 doses.' },
      { id: 'r_t3_e_3', intensity: 'esquenta', adultTier: 3, text: 'Olhos Fechados: todos fecham os olhos; quem já desejou alguém desta roda levanta a mão por 2 segundos (só {JOGADOR_1} vê!).' },
      { id: 'r_t3_e_4', intensity: 'esquenta', adultTier: 3, text: 'Gelo Quente: {JOGADOR_1} passa gelo ou bebida gelada no pescoço/ombro de {JOGADOR_2} por 8 segundos.' },

      { id: 'r_t3_s_1', intensity: 'sem_filtro', adultTier: 3, text: 'Verdade Brutal +18: {JOGADOR_2} faz a pergunta +18 mais pesada que imaginar para {JOGADOR_1}. Arregou = vira o copo + 2 penalidades.' },
      { id: 'r_t3_s_2', intensity: 'sem_filtro', adultTier: 3, text: 'Lap Dance da Roda: {JOGADOR_1} faz 15 segundos de dança sensual no colo de {JOGADOR_2} (com consentimento) ou paga dose dupla.' },
      { id: 'r_t3_s_3', intensity: 'sem_filtro', adultTier: 3, text: 'Direto do Direct: {JOGADOR_1} mostra a última conversa mais quente que tem no WhatsApp/Instagram ou vira 2 doses.' },
      { id: 'r_t3_s_4', intensity: 'sem_filtro', adultTier: 3, text: 'Beijo às Cegas: {JOGADOR_1} fecha os olhos e recebe um beijo no rosto, pescoço ou boca (conforme combinado) de alguém escolhido por {JOGADOR_2}.' },

      { id: 'r_t3_c_1', intensity: 'caos_extremo', adultTier: 3, text: 'Quarto/Canto por 20 Segundos: {JOGADOR_1} escolhe alguém da roda para sumirem juntos por 20 segundos (sem perguntas na volta!).' },
      { id: 'r_t3_c_2', intensity: 'caos_extremo', adultTier: 3, text: 'Strip Voluntário: quem perder um jokenpô rápido entre {JOGADOR_1} e {JOGADOR_2} tira 1 peça de roupa opcional ou vira o copo inteiro.' },
      { id: 'r_t3_c_3', intensity: 'caos_extremo', adultTier: 3, text: 'Beijo de 10 Segundos: {JOGADOR_1} desafia {JOGADOR_2} — se ambos toparem, rola beijo de 10 segundos; se não, ambos bebem 2 doses.' },
      { id: 'r_t3_c_4', intensity: 'caos_extremo', adultTier: 3, text: 'Pacto Brutal: pelas próximas 2 rodadas, toda penalidade da roda dobra em pontos E em goles de bebida.' }
    ],

    eu_nunca: [
      // --- PADRÃO (30: 10/10/10) ---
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

      // --- +18 BEBIDAS (12: 4/4/4 — quem já fez marca ponto E bebe!) ---
      { id: 'en_t1_e_1', intensity: 'esquenta', adultTier: 1, text: 'Eu nunca falei "hoje eu vou beber bem de leve" e fechei o bar (quem já fez: marca + bebe 1 gole).' },
      { id: 'en_t1_e_2', intensity: 'esquenta', adultTier: 1, text: 'Eu nunca misturei bebidas diferentes e me arrependi no dia seguinte (quem já fez: bebe 1 gole).' },
      { id: 'en_t1_e_3', intensity: 'esquenta', adultTier: 1, text: 'Eu nunca bebi escondido antes de chegar na festa para economizar (quem já fez: bebe 1 gole).' },
      { id: 'en_t1_e_4', intensity: 'esquenta', adultTier: 1, text: 'Eu nunca chorei ou me declarei para um amigo aleatório depois de beber (quem já fez: bebe 2 goles).' },

      { id: 'en_t1_s_1', intensity: 'sem_filtro', adultTier: 1, text: 'Eu nunca dei PT e precisei ser carregado(a) ou ajudado(a) até a cama (quem já fez: bebe 2 goles).' },
      { id: 'en_t1_s_2', intensity: 'sem_filtro', adultTier: 1, text: 'Eu nunca mandei áudio bêbado(a) de mais de 2 minutos que tive vergonha de ouvir depois (bebe 2 goles).' },
      { id: 'en_t1_s_3', intensity: 'sem_filtro', adultTier: 1, text: 'Eu nunca tive "amnésia alcoólica" e descobri o que fiz só pelos stories dos outros (bebe 2 goles).' },
      { id: 'en_t1_s_4', intensity: 'sem_filtro', adultTier: 1, text: 'Eu nunca liguei para o ex depois de beber demais (quem já fez: vira 2 goles agora).' },

      { id: 'en_t1_c_1', intensity: 'caos_extremo', adultTier: 1, text: 'Eu nunca fui trabalhar ou estudar virado(a) de ressaca pesada (quem já fez: bebe 2 goles).' },
      { id: 'en_t1_c_2', intensity: 'caos_extremo', adultTier: 1, text: 'Eu nunca gastei mais do que podia pagando rodada para gente que nem conhecia direito (bebe 2 goles).' },
      { id: 'en_t1_c_3', intensity: 'caos_extremo', adultTier: 1, text: 'Eu nunca bebi no meio da tarde em dia útil sem motivo nenhum (quem já fez: bebe 1 dose).' },
      { id: 'en_t1_c_4', intensity: 'caos_extremo', adultTier: 1, text: 'Eu nunca passei mal no banheiro da balada e voltei para a pista como se nada tivesse acontecido (bebe 2 goles).' },

      // --- ++18 INSANO (12: 4/4/4 — beijo, colo, roupa) ---
      { id: 'en_t2_e_1', intensity: 'esquenta', adultTier: 2, text: 'Eu nunca dei um beijo triplo ou fiquei com mais de uma pessoa na mesma noite.' },
      { id: 'en_t2_e_2', intensity: 'esquenta', adultTier: 2, text: 'Eu nunca recebi ou dei um chupão e tive que esconder com roupa ou maquiagem no dia seguinte.' },
      { id: 'en_t2_e_3', intensity: 'esquenta', adultTier: 2, text: 'Eu nunca fiquei no colo de alguém na festa trocando beijos sem ligar para quem estava olhando.' },
      { id: 'en_t2_e_4', intensity: 'esquenta', adultTier: 2, text: 'Eu nunca voltei para casa usando a camisa ou casaco de alguém que eu tinha acabado de conhecer.' },

      { id: 'en_t2_s_1', intensity: 'sem_filtro', adultTier: 2, text: 'Eu nunca fui embora de uma festa direto para a casa de alguém que conheci naquela noite.' },
      { id: 'en_t2_s_2', intensity: 'sem_filtro', adultTier: 2, text: 'Eu nunca participei de um jogo de verdade ou desafio que acabou em beijo de verdade.' },
      { id: 'en_t2_s_3', intensity: 'sem_filtro', adultTier: 2, text: 'Eu nunca tirei parte da roupa num desafio de festa, piscina ou praia à noite.' },
      { id: 'en_t2_s_4', intensity: 'sem_filtro', adultTier: 2, text: 'Eu nunca fiquei com alguém só porque o beijo era bom, mesmo sem suportar a pessoa.' },

      { id: 'en_t2_c_1', intensity: 'caos_extremo', adultTier: 2, text: 'Eu nunca beijei alguém desta roda (ou quase beijei em outro rolê).' },
      { id: 'en_t2_c_2', intensity: 'caos_extremo', adultTier: 2, text: 'Eu nunca fiquei com ex de amigo(a) próximo(a).' },
      { id: 'en_t2_c_3', intensity: 'caos_extremo', adultTier: 2, text: 'Eu nunca me peguei com alguém dentro do carro estacionado num lugar movimentado.' },
      { id: 'en_t2_c_4', intensity: 'caos_extremo', adultTier: 2, text: 'Eu nunca perdi uma peça íntima ou de roupa na casa de um(a) ficante e nunca fui buscar.' },

      // --- +++18 BRUTAL (12: 4/4/4 — +18 total) ---
      { id: 'en_t3_e_1', intensity: 'esquenta', adultTier: 3, text: 'Eu nunca troquei mensagens ou áudios bem quentes durante o expediente ou aula.' },
      { id: 'en_t3_e_2', intensity: 'esquenta', adultTier: 3, text: 'Eu nunca mandei ou recebi nudes e fiquei morrendo de medo de vazar.' },
      { id: 'en_t3_e_3', intensity: 'esquenta', adultTier: 3, text: 'Eu nunca tive um "amigo colorido" que acabou virando confusão sentimental.' },
      { id: 'en_t3_e_4', intensity: 'esquenta', adultTier: 3, text: 'Eu nunca fui para um motel e dei de cara com alguém conhecido na entrada ou saída.' },

      { id: 'en_t3_s_1', intensity: 'sem_filtro', adultTier: 3, text: 'Eu nunca acordei ao lado de alguém pelado(a) pensando "como eu vim parar aqui?".' },
      { id: 'en_t3_s_2', intensity: 'sem_filtro', adultTier: 3, text: 'Eu nunca fui pego(a) quase no flagra na hora H por pais, colegas de quarto ou seguranças.' },
      { id: 'en_t3_s_3', intensity: 'sem_filtro', adultTier: 3, text: 'Eu nunca fiz uma chamada de vídeo quente de madrugada.' },
      { id: 'en_t3_s_4', intensity: 'sem_filtro', adultTier: 3, text: 'Eu nunca usei venda, gelo, algema ou algum acessório picante entre quatro paredes.' },

      { id: 'en_t3_c_1', intensity: 'caos_extremo', adultTier: 3, text: 'Eu nunca transei em um lugar público ou semipúblico (praia, banheiro, escada, piscina, cinema).' },
      { id: 'en_t3_c_2', intensity: 'caos_extremo', adultTier: 3, text: 'Eu nunca chamei o nome da pessoa errada na hora H (ou quase deixei escapar).' },
      { id: 'en_t3_c_3', intensity: 'caos_extremo', adultTier: 3, text: 'Eu nunca fiquei com mais de uma pessoa na cama ao mesmo tempo ou recebi convite para ménage.' },
      { id: 'en_t3_c_4', intensity: 'caos_extremo', adultTier: 3, text: 'Eu nunca tive uma recaída quente com alguém que eu jurava que tinha superado.' }
    ],

    mais_provavel: [
      // --- PADRÃO (30: 10/10/10) ---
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

      // --- +18 BEBIDAS (12: 4/4/4) ---
      { id: 'mp_t1_e_1', intensity: 'esquenta', adultTier: 1, text: 'Quem é mais provável de dar PT antes da meia-noite?', prenda: 'Beba 2 goles agora e 1 gole de água para garantir.' },
      { id: 'mp_t1_e_2', intensity: 'esquenta', adultTier: 1, text: 'Quem é mais provável de falar "nem tô bêbado(a)" já tropeçando?', prenda: 'Fale um trava-língua rápido e beba 1 gole se errar.' },
      { id: 'mp_t1_e_3', intensity: 'esquenta', adultTier: 1, text: 'Quem é mais provável de virar o bartender oficial da festa misturando tudo?', prenda: 'Prepare ou sirva um brinde para a pessoa à sua esquerda e beba junto.' },
      { id: 'mp_t1_e_4', intensity: 'esquenta', adultTier: 1, text: 'Quem é mais provável de pagar uma rodada cara para todo mundo depois do 4º drink?', prenda: 'Faça um brinde de pé e dê 2 goles caprichados.' },

      { id: 'mp_t1_s_1', intensity: 'sem_filtro', adultTier: 1, text: 'Quem é mais provável de mandar áudio chorando para o ex depois de beber?', prenda: 'Vire 2 goles e confesse qual música te faz sofrer bêbado(a).' },
      { id: 'mp_t1_s_2', intensity: 'sem_filtro', adultTier: 1, text: 'Quem é mais provável de perder a linha completamente depois de 3 drinks?', prenda: 'Tome 1 dose olhando nos olhos de {JOGADOR_2}.' },
      { id: 'mp_t1_s_3', intensity: 'sem_filtro', adultTier: 1, text: 'Quem é mais provável de dormir no banheiro ou no Uber voltando da festa?', prenda: 'Beba 2 goles sem usar as mãos (com ajuda de alguém da roda).' },
      { id: 'mp_t1_s_4', intensity: 'sem_filtro', adultTier: 1, text: 'Quem é mais provável de acordar com a maior ressaca moral amanhã?', prenda: 'Tome 1 gole agora e escolha mais 1 pessoa para beber junto.' },

      { id: 'mp_t1_c_1', intensity: 'caos_extremo', adultTier: 1, text: 'Quem é mais provável de beber o copo de outra pessoa achando que era o seu?', prenda: 'Beba 2 goles de braços cruzados com {JOGADOR_1}.' },
      { id: 'mp_t1_c_2', intensity: 'caos_extremo', adultTier: 1, text: 'Quem é mais provável de convencer todo mundo a tomar "só a saideira" às 5h da manhã?', prenda: 'Vire 1 dose dupla ou distribua 3 goles e tome 1.' },
      { id: 'mp_t1_c_3', intensity: 'caos_extremo', adultTier: 1, text: 'Quem é mais provável de revelar um segredo enorme só porque bebeu demais?', prenda: 'Conte um segredo leve agora ou vire metade do copo.' },
      { id: 'mp_t1_c_4', intensity: 'caos_extremo', adultTier: 1, text: 'Quem é mais provável de pedir mais uma garrafa quando todo mundo já quer ir embora?', prenda: 'Beba 3 goles seguidos sem fazer careta.' },

      // --- ++18 INSANO (12: 4/4/4 — beijo, colo, roupa) ---
      { id: 'mp_t2_e_1', intensity: 'esquenta', adultTier: 2, text: 'Quem é mais provável de dar o primeiro beijo da noite antes de todo mundo?', prenda: 'Dê um beijo no rosto ou na mão de quem você escolher na roda.' },
      { id: 'mp_t2_e_2', intensity: 'esquenta', adultTier: 2, text: 'Quem é mais provável de conquistar alguém só no olhar e no sorriso?', prenda: 'Faça 10 segundos de olhar de conquista bem perto de {JOGADOR_2}.' },
      { id: 'mp_t2_e_3', intensity: 'esquenta', adultTier: 2, text: 'Quem é mais provável de acabar a noite usando a roupa de outra pessoa?', prenda: 'Troque uma peça de roupa ou acessório com {JOGADOR_1} por 2 rodadas.' },
      { id: 'mp_t2_e_4', intensity: 'esquenta', adultTier: 2, text: 'Quem é mais provável de puxar alguém para dançar coladinho no meio do rolê?', prenda: 'Dance colado(a) 15 segundos com quem estiver à sua frente.' },

      { id: 'mp_t2_s_1', intensity: 'sem_filtro', adultTier: 2, text: 'Quem é mais provável de sair da festa acompanhado(a) sem avisar os amigos?', prenda: 'Sente no colo de {JOGADOR_2} até a próxima carta (ou beba 2 doses).' },
      { id: 'mp_t2_s_2', intensity: 'sem_filtro', adultTier: 2, text: 'Quem é mais provável de transformar uma amizade de anos em "amizade colorida"?', prenda: 'Dê um abraço apertado e um beijo no pescoço/rosto de alguém que topar na roda.' },
      { id: 'mp_t2_s_3', intensity: 'sem_filtro', adultTier: 2, text: 'Quem é mais provável de topar um selinho num desafio sem pensar duas vezes?', prenda: 'Dê um selinho em quem topar na roda ou beba 2 doses.' },
      { id: 'mp_t2_s_4', intensity: 'sem_filtro', adultTier: 2, text: 'Quem é mais provável de já ter beijado mais de 3 pessoas na mesma festa?', prenda: 'Tire 1 peça opcional (casaco, boné, relógio ou sapato) por 3 rodadas.' },

      { id: 'mp_t2_c_1', intensity: 'caos_extremo', adultTier: 2, text: 'Quem é mais provável de topar um beijo triplo no meio da balada?', prenda: 'Escolha duas pessoas da roda para ficarem de mãos dadas com você por 1 rodada.' },
      { id: 'mp_t2_c_2', intensity: 'caos_extremo', adultTier: 2, text: 'Quem é mais provável de dar um perdido na festa para ficar com alguém no carro?', prenda: 'Fique no colo de alguém da roda de frente por 1 rodada inteira ou vire 2 doses.' },
      { id: 'mp_t2_c_3', intensity: 'caos_extremo', adultTier: 2, text: 'Quem é mais provável de trocar de roupa com alguém no meio do rolê sem vergonha?', prenda: 'Troque a blusa/camisa ou casaco com a pessoa à sua esquerda por 2 rodadas.' },
      { id: 'mp_t2_c_4', intensity: 'caos_extremo', adultTier: 2, text: 'Quem é mais provável de ter cara de santo(a), mas ser o maior perigo na pegação?', prenda: 'Faça o desafio do "quase beijo" de 10 segundos com {JOGADOR_1}.' },

      // --- +++18 BRUTAL (12: 4/4/4 — +18 total) ---
      { id: 'mp_t3_e_1', intensity: 'esquenta', adultTier: 3, text: 'Quem é mais provável de receber uma mensagem de "tá acordado(a)? vem cá" hoje?', prenda: 'Fale com voz bem baixa e provocante "vem cá agora" olhando para {JOGADOR_2}.' },
      { id: 'mp_t3_e_2', intensity: 'esquenta', adultTier: 3, text: 'Quem é mais provável de mandar foto picante e conferir 10 vezes se foi pra pessoa certa?', prenda: 'Confesse: prefere mandar foto quente ou receber?' },
      { id: 'mp_t3_e_3', intensity: 'esquenta', adultTier: 3, text: 'Quem é mais provável de ter a maior lista de contatinhos de madrugada?', prenda: 'Revele o apelido mais suspeito que já colocou num contato.' },
      { id: 'mp_t3_e_4', intensity: 'esquenta', adultTier: 3, text: 'Quem é mais provável de se envolver no sigilo com alguém proibido?', prenda: 'Responda sim ou não: já teve um lance 100% secreto?' },

      { id: 'mp_t3_s_1', intensity: 'sem_filtro', adultTier: 3, text: 'Quem é mais provável de ter a história mais caótica dentro de um motel?', prenda: 'Responda uma pergunta +18 direta escolhida por {JOGADOR_1} ou beba 2 doses.' },
      { id: 'mp_t3_s_2', intensity: 'sem_filtro', adultTier: 3, text: 'Quem é mais provável de mandar mensagem para dois contatinhos na mesma noite?', prenda: 'Faça 10 segundos da sua dança mais sensual no meio da roda.' },
      { id: 'mp_t3_s_3', intensity: 'sem_filtro', adultTier: 3, text: 'Quem é mais provável de ter um segredo picante que deixaria a roda de boca aberta?', prenda: 'Sussurre uma confissão quente no ouvido de {JOGADOR_2}.' },
      { id: 'mp_t3_s_4', intensity: 'sem_filtro', adultTier: 3, text: 'Quem é mais provável de não durar 5 minutos sem falar besteira quando o clima esquenta?', prenda: 'Diga uma frase de duplo sentido olhando seriamente para quem votou em você.' },

      { id: 'mp_t3_c_1', intensity: 'caos_extremo', adultTier: 3, text: 'Quem é mais provável de já ter transado em um lugar totalmente proibido?', prenda: 'Diga se já fez e revele a primeira letra do lugar (ou vire o copo inteiro).' },
      { id: 'mp_t3_c_2', intensity: 'caos_extremo', adultTier: 3, text: 'Quem é mais provável de ter a maior lista de fetiches escondida?', prenda: 'Revele 1 coisa que te deixa louco(a) na hora H sem enrolar.' },
      { id: 'mp_t3_c_3', intensity: 'caos_extremo', adultTier: 3, text: 'Quem é mais provável de topar uma loucura +18 com alguém que acabou de conhecer?', prenda: 'Escolha alguém da roda para um beijo no pescoço (com consentimento) ou vire 2 doses.' },
      { id: 'mp_t3_c_4', intensity: 'caos_extremo', adultTier: 3, text: 'Quem é mais provável de acabar a noite num after secreto hoje?', prenda: 'Vire 1 dose dupla e escolha uma pessoa para encarar uma pergunta brutal com você.' }
    ],

    bomba_relogio: [
      // --- PADRÃO (30: 10/10/10) ---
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

      // --- +18 BEBIDAS (12: 4/4/4) ---
      { id: 'br_t1_e_1', intensity: 'esquenta', adultTier: 1, text: 'Drinks ou bebidas clássicas de esquenta' },
      { id: 'br_t1_e_2', intensity: 'esquenta', adultTier: 1, text: 'Marcas de cerveja, gin ou destilados' },
      { id: 'br_t1_e_3', intensity: 'esquenta', adultTier: 1, text: 'Comidas ou remédios para curar ressaca' },
      { id: 'br_t1_e_4', intensity: 'esquenta', adultTier: 1, text: 'Frases que todo bêbado fala na balada' },

      { id: 'br_t1_s_1', intensity: 'sem_filtro', adultTier: 1, text: 'Coisas que você NUNCA deveria fazer depois de beber demais' },
      { id: 'br_t1_s_2', intensity: 'sem_filtro', adultTier: 1, text: 'Sinais claros de que seu amigo já passou do limite na bebida' },
      { id: 'br_t1_s_3', intensity: 'sem_filtro', adultTier: 1, text: 'Desculpas para tomar "só mais uma saideira"' },
      { id: 'br_t1_s_4', intensity: 'sem_filtro', adultTier: 1, text: 'Ingredientes que estragam qualquer drink' },

      { id: 'br_t1_c_1', intensity: 'caos_extremo', adultTier: 1, text: 'Lugares horríveis para dar PT' },
      { id: 'br_t1_c_2', intensity: 'caos_extremo', adultTier: 1, text: 'Coisas que você descobre que fez ontem olhando o celular de manhã' },
      { id: 'br_t1_c_3', intensity: 'caos_extremo', adultTier: 1, text: 'Motivos para ser barrado na entrada da balada' },
      { id: 'br_t1_c_4', intensity: 'caos_extremo', adultTier: 1, text: 'Misturas de bebidas que dão ressaca garantida' },

      // --- ++18 INSANO (12: 4/4/4) ---
      { id: 'br_t2_e_1', intensity: 'esquenta', adultTier: 2, text: 'Cantadas que dão vergonha alheia (ou funcionam depois de 3 drinks)' },
      { id: 'br_t2_e_2', intensity: 'esquenta', adultTier: 2, text: 'Músicas perfeitas para dançar coladinho' },
      { id: 'br_t2_e_3', intensity: 'esquenta', adultTier: 2, text: 'Sinais óbvios de que alguém quer te beijar agora' },
      { id: 'br_t2_e_4', intensity: 'esquenta', adultTier: 2, text: 'Peças de roupa ou acessórios para tirar num desafio' },

      { id: 'br_t2_s_1', intensity: 'sem_filtro', adultTier: 2, text: 'Perrengues clássicos de quem beija na balada' },
      { id: 'br_t2_s_2', intensity: 'sem_filtro', adultTier: 2, text: 'Coisas proibidas de falar durante um beijo' },
      { id: 'br_t2_s_3', intensity: 'sem_filtro', adultTier: 2, text: 'Desculpas para chamar o crush para "ver um filme" em casa' },
      { id: 'br_t2_s_4', intensity: 'sem_filtro', adultTier: 2, text: 'Coisas que deixam qualquer pessoa atraente na hora' },

      { id: 'br_t2_c_1', intensity: 'caos_extremo', adultTier: 2, text: 'Lugares onde você já beijou escondido' },
      { id: 'br_t2_c_2', intensity: 'caos_extremo', adultTier: 2, text: 'Mensagens de "oi sumido(a)" às 2 da manhã' },
      { id: 'br_t2_c_3', intensity: 'caos_extremo', adultTier: 2, text: 'Desculpas para sumir da festa com um contatinho' },
      { id: 'br_t2_c_4', intensity: 'caos_extremo', adultTier: 2, text: 'Coisas que estragam um beijo em 2 segundos' },

      // --- +++18 BRUTAL (12: 4/4/4) ---
      { id: 'br_t3_e_1', intensity: 'esquenta', adultTier: 3, text: 'Coisas que você encontra num quarto de motel' },
      { id: 'br_t3_e_2', intensity: 'esquenta', adultTier: 3, text: 'Nomes de objetos do dia a dia que viram duplo sentido' },
      { id: 'br_t3_e_3', intensity: 'esquenta', adultTier: 3, text: 'Apelidos picantes ou ousados de casal' },
      { id: 'br_t3_e_4', intensity: 'esquenta', adultTier: 3, text: 'Partes do corpo sensíveis ao toque' },

      { id: 'br_t3_s_1', intensity: 'sem_filtro', adultTier: 3, text: 'Frases que você pode falar no jantar em família E na cama' },
      { id: 'br_t3_s_2', intensity: 'sem_filtro', adultTier: 3, text: 'Desculpas se alguém abrir a porta do quarto sem bater' },
      { id: 'br_t3_s_3', intensity: 'sem_filtro', adultTier: 3, text: 'Coisas que estragam uma noite quente em 1 segundo' },
      { id: 'br_t3_s_4', intensity: 'sem_filtro', adultTier: 3, text: 'Itens que todo mundo já pensou em comprar num sex shop' },

      { id: 'br_t3_c_1', intensity: 'caos_extremo', adultTier: 3, text: 'Lugares inusitados ou arriscados onde pessoas já transaram' },
      { id: 'br_t3_c_2', intensity: 'caos_extremo', adultTier: 3, text: 'Fantasias ou cenários clichês de filme +18' },
      { id: 'br_t3_c_3', intensity: 'caos_extremo', adultTier: 3, text: 'Coisas que nunca podem faltar numa noite sem limites' },
      { id: 'br_t3_c_4', intensity: 'caos_extremo', adultTier: 3, text: 'Sons ou frases constrangedoras na hora H' }
    ]
  };

  // Prendas Sociais Rápidas (20 padrão + 10 [+18 bebidas] + 8 [++18 insano] + 7 [+++18 brutal] = 45)
  const QUICK_PENALTIES = [
    // Padrão (20)
    { adultTier: 0, text: 'Fale na terceira pessoa sobre si mesmo(a) até a sua próxima rodada.' },
    { adultTier: 0, text: 'Faça 10 segundos de dancinha ou passinho sem música agora mesmo.' },
    { adultTier: 0, text: 'Deixe a pessoa à sua direita escolher um novo emoji para o seu perfil no jogo.' },
    { adultTier: 0, text: 'Fale um elogio extremamente exagerado para cada pessoa que está do seu lado.' },
    { adultTier: 0, text: 'Fique sem encostar as costas na cadeira/sofá até a sua próxima vez.' },
    { adultTier: 0, text: 'Cante os primeiros 10 segundos da música mais chiclete que vier à cabeça.' },
    { adultTier: 0, text: 'Faça cara de estátua séria por 20 segundos enquanto a roda tenta te fazer rir.' },
    { adultTier: 0, text: 'Termine todas as suas frases com "...segundo a ciência" nas próximas 2 rodadas.' },
    { adultTier: 0, text: 'Imite um animal escolhido pela pessoa à sua esquerda por 5 segundos.' },
    { adultTier: 0, text: 'Conte em 10 segundos uma vergonha leve que você passou recentemente.' },
    { adultTier: 0, text: 'Troque de lugar com a pessoa que está mais distante de você na roda.' },
    { adultTier: 0, text: 'Faça um brinde dramático com um copo invisível desejando caos para a roda.' },
    { adultTier: 0, text: 'Fique sem rir até a próxima carta ser virada; se rir, +1 ponto de penalidade.' },
    { adultTier: 0, text: 'Fale um trava-língua rápido 3 vezes ("O rato roeu a roupa do rei de Roma").' },
    { adultTier: 0, text: 'Aplauda de pé e grite "GÊNIO!" para a próxima pessoa que cumprir um desafio.' },
    { adultTier: 0, text: 'Fale como se estivesse apresentando um telejornal até a sua próxima vez.' },
    { adultTier: 0, text: 'Equilibre um objeto leve (guardanapo, tampinha ou celular) na cabeça por 10 segundos.' },
    { adultTier: 0, text: 'Deixe a pessoa à sua esquerda escolher a próxima música da caixa de som.' },
    { adultTier: 0, text: 'Faça uma pose de capa de revista e segure por 8 segundos.' },
    { adultTier: 0, text: 'Conte a pior piada que você conhece — se ninguém rir, faça 5 polichinelos.' },

    // +18 Bebidas (10)
    { adultTier: 1, text: 'Tome 2 goles caprichados da sua bebida agora sem fazer careta.' },
    { adultTier: 1, text: 'Faça um brinde olhando nos olhos da pessoa à sua frente e vire 1 dose.' },
    { adultTier: 1, text: 'Beba 2 goles equilibrado(a) em um pé só.' },
    { adultTier: 1, text: 'Deixe a pessoa à sua direita segurar o copo enquanto você bebe 2 goles sem usar as mãos.' },
    { adultTier: 1, text: 'Vire 1 dose e escolha mais 1 pessoa da roda para beber com você.' },
    { adultTier: 1, text: 'Encha o copo de quem estiver mais vazio na mesa e dê 1 gole de brinde.' },
    { adultTier: 1, text: 'Beba 2 goles de braços cruzados com a pessoa à sua esquerda.' },
    { adultTier: 1, text: 'Tome 3 goles pequenos seguidos dizendo "eu mereço" entre cada um.' },
    { adultTier: 1, text: 'Fique com a mão esquerda no copo até sua próxima vez — se esquecer, bebe +1.' },
    { adultTier: 1, text: 'Dê 1 gole grande olhando para o teto sem derramar uma gota.' },

    // ++18 Insano (8)
    { adultTier: 2, text: 'Sente no colo da pessoa à sua direita até a próxima rodada (com consentimento) ou vire 2 doses.' },
    { adultTier: 2, text: 'Troque uma peça de roupa ou acessório (casaco, camisa, boné ou calçado) com quem está à sua frente por 2 rodadas.' },
    { adultTier: 2, text: 'Dê um beijo no rosto ou no pescoço de alguém que topar na roda (ou beba 2 doses).' },
    { adultTier: 2, text: 'Dance coladinho(a) por 12 segundos com a pessoa à sua esquerda.' },
    { adultTier: 2, text: 'Sussurre algo provocante no ouvido da pessoa à sua direita + 1 gole.' },
    { adultTier: 2, text: 'Faça 10 segundos de olhar de sedução a 1 palmo de distância de quem você escolher.' },
    { adultTier: 2, text: 'Tire uma peça opcional (jaqueta, relógio, cinto, sapato ou acessório) por 3 rodadas.' },
    { adultTier: 2, text: 'Dê um beijo demorado na mão de alguém da roda olhando fixamente nos olhos.' },

    // +++18 Brutal (7)
    { adultTier: 3, text: 'Vire 1 dose dupla E responda uma pergunta +18 direta escolhida por quem está à sua frente.' },
    { adultTier: 3, text: 'Faça 10 segundos de dança sensual no colo de quem topar na roda (ou vire meio copo).' },
    { adultTier: 3, text: 'Passe gelo ou o dedo molhado de bebida no pescoço de alguém que concordar na roda.' },
    { adultTier: 3, text: 'Confesse em 1 frase sua maior fantasia ou fetiche (ou vire o resto do copo).' },
    { adultTier: 3, text: 'Proponha um selinho a alguém da roda — se ninguém topar, vire 2 doses seguidas.' },
    { adultTier: 3, text: 'Fale uma frase de duplo sentido olhando nos olhos de cada pessoa da roda sem rir.' },
    { adultTier: 3, text: 'Sente no colo de frente para quem estiver à sua esquerda por 1 rodada inteira ou beba 3 goles.' }
  ];

  global.ResenhaData = {
    AVATAR_EMOJIS,
    INTENSITIES,
    ADULT_TIERS,
    GAME_MODES,
    ROULETTE_SLICES,
    BUILTIN_CARDS,
    QUICK_PENALTIES
  };
})(window);
