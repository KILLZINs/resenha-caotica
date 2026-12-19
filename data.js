// Resenha Caótica — Banco de Dados Local 100% Offline
// Todos os modos possuem 18+ cartas divididas nos 3 níveis de intensidade.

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
      color: '#00f5ff',
      description: 'Leve, engraçado e perfeito para quebrar o gelo.'
    },
    sem_filtro: {
      id: 'sem_filtro',
      label: 'Sem Filtro',
      short: 'Nível 2',
      emoji: '🌶️',
      color: '#ff2a85',
      description: 'Ousado, revelador e sem meias palavras.'
    },
    caos_extremo: {
      id: 'caos_extremo',
      label: 'Caos Extremo',
      short: 'Nível 3',
      emoji: '💀',
      color: '#b4ff00',
      description: 'Desafios sociais intensos, perguntas difíceis e prendas criativas.'
    }
  };

  const GAME_MODES = [
    {
      id: 'verdade_desafio',
      name: 'Verdade ou Desafio Intenso',
      shortName: 'Verdade ou Desafio',
      icon: '🎭',
      accent: '#ff2a85',
      badge: 'Clássico',
      description: 'Escolha entre revelar um segredo ou encarar o desafio. Se arregar, +2 penalidades e prenda!'
    },
    {
      id: 'roleta',
      name: 'Roleta de Prendas & Regras',
      shortName: 'Roleta Caótica',
      icon: '🎡',
      accent: '#00f5ff',
      badge: '8 Fatias',
      description: 'Gire a roleta neon e encare ações imediatas, duelos, regras da roda ou imunidade.'
    },
    {
      id: 'eu_nunca',
      name: 'Eu Nunca (Sem Limites)',
      shortName: 'Eu Nunca',
      icon: '🤫',
      accent: '#9d4edd',
      badge: 'Confissões',
      description: 'Afirmações reveladoras. Quem já fez toca no próprio nome na tela para marcar ponto!'
    },
    {
      id: 'mais_provavel',
      name: 'Quem é Mais Provável',
      shortName: 'Mais Provável',
      icon: '👉',
      accent: '#ff9e00',
      badge: 'Votação',
      description: 'No 3, todos apontam para alguém da roda. O mais votado cumpre a prenda da carta!'
    },
    {
      id: 'bomba_relogio',
      name: 'Bomba Relógio',
      shortName: 'Bomba Relógio',
      icon: '💣',
      accent: '#ff3b30',
      badge: 'Batata Quente',
      description: 'Cronômetro oculto acelerando! Fale algo do tema e passe o celular antes que exploda.'
    },
    {
      id: 'caos_total',
      name: 'Modo Caos Total',
      shortName: 'Caos Total',
      icon: '⚡',
      accent: '#b4ff00',
      badge: '5 em 1',
      description: 'Mistura imprevisível de todos os 5 modos anteriores a cada rodada. Ninguém está seguro!'
    }
  ];

  // 8 fatias fixas da Roleta de Prendas & Regras
  const ROULETTE_SLICES = [
    {
      id: 'trocar_lugar',
      label: 'Trocar de lugar',
      fullTitle: 'Todos trocam de lugar!',
      icon: '🔄',
      color: '#ff2a85',
      actionType: 'group',
      baseRule: 'AGORA! Todo mundo precisa levantar e sentar em outro lugar diferente. O último a sentar ganha +1 ponto de penalidade!'
    },
    {
      id: 'escolher_prenda',
      label: 'Escolha a prenda',
      fullTitle: 'Escolha alguém para cumprir uma prenda',
      icon: '🎯',
      color: '#00c2ff',
      actionType: 'target',
      baseRule: '{JOGADOR_1} tem o poder! Escolha qualquer pessoa da roda para cumprir a prenda sorteada abaixo.'
    },
    {
      id: 'dedo_mindinho',
      label: 'Dedo mindinho',
      fullTitle: 'Regra do Dedo Mindinho',
      icon: '🤙',
      color: '#9d4edd',
      actionType: 'rule',
      baseRule: 'Até a próxima vez que a roleta girar, sempre que alguém pegar um copo ou o celular, precisa levantar o dedo mindinho. Quem esquecer ganha +1 penalidade!'
    },
    {
      id: 'imunidade',
      label: 'Imunidade (1x)',
      fullTitle: 'Imunidade por 1 rodada!',
      icon: '🛡️',
      color: '#00e676',
      actionType: 'immunity',
      baseRule: 'Sorte grande! {JOGADOR_1} ganhou IMUNIDADE por 1 rodada e pode escapar de uma pergunta, votação ou prenda sem levar penalidade!'
    },
    {
      id: 'desafio_dupla',
      label: 'Desafio em dupla',
      fullTitle: 'Desafio em Dupla!',
      icon: '🤝',
      color: '#ff6b00',
      actionType: 'duo',
      baseRule: '{JOGADOR_1} e {JOGADOR_2} formam uma dupla agora! Se um falhar, os dois levam penalidade.'
    },
    {
      id: 'duelo_ppt',
      label: 'Duelo Jokenpô',
      fullTitle: 'Duelo de Pedra-Papel-Tesoura',
      icon: '✊',
      color: '#ffd60a',
      actionType: 'duel',
      baseRule: '{JOGADOR_1} desafia {JOGADOR_2} em uma melhor de 3 de Pedra, Papel e Tesoura! Quem perder cumpre a prenda abaixo.'
    },
    {
      id: 'regra_roda',
      label: 'Regra da Roda',
      fullTitle: 'Nova Regra da Roda!',
      icon: '📜',
      color: '#e040fb',
      actionType: 'rule',
      baseRule: 'Uma nova regra caótica entra em vigor imediatamente para todos os jogadores pelas próximas 3 rodadas!'
    },
    {
      id: 'prenda_relampago',
      label: 'Prenda Relâmpago',
      fullTitle: 'Prenda Relâmpago!',
      icon: '⚡',
      color: '#ff1744',
      actionType: 'solo',
      baseRule: 'Sem escapatória! {JOGADOR_1} precisa cumprir a prenda relâmpago agora mesmo ou aceitar +2 pontos de penalidade.'
    }
  ];

  // Banco de Cartas Oficial (18+ por categoria, distribuídas em esquenta / sem_filtro / caos_extremo)
  const BUILTIN_CARDS = {
    verdade: [
      // ESQUENTA (6)
      { id: 'v_e_1', intensity: 'esquenta', text: '{JOGADOR_1}, qual foi o maior mico que você já pagou em público e fingiu que ninguém viu?' },
      { id: 'v_e_2', intensity: 'esquenta', text: 'Qual é a mania mais esquisita que você tem quando está sozinho(a) em casa?' },
      { id: 'v_e_3', intensity: 'esquenta', text: '{JOGADOR_1}, se pudesse trocar de vida com alguém desta roda por 24 horas, quem seria e por quê?' },
      { id: 'v_e_4', intensity: 'esquenta', text: 'Qual foi a compra mais inútil e cara que você já fez por impulso?' },
      { id: 'v_e_5', intensity: 'esquenta', text: 'Qual música vergonhosa você sabe cantar inteira e ama ouvir no sigilo?' },
      { id: 'v_e_6', intensity: 'esquenta', text: '{JOGADOR_1}, qual foi a primeira impressão sincera que você teve de {JOGADOR_2}?' },

      // SEM FILTRO (6)
      { id: 'v_s_1', intensity: 'sem_filtro', text: 'Qual foi a maior mentira que você contou para alguém que está nesta roda?' },
      { id: 'v_s_2', intensity: 'sem_filtro', text: 'Qual foi o lugar mais inusitado onde você já ficou com alguém?' },
      { id: 'v_s_3', intensity: 'sem_filtro', text: '{JOGADOR_1}, você já deu "ghosting" em alguém que não merecia? Conta a história inteira!' },
      { id: 'v_s_4', intensity: 'sem_filtro', text: 'Qual foi o pior encontro da sua vida e qual desculpa você usou para fugir?' },
      { id: 'v_s_5', intensity: 'sem_filtro', text: 'Se você pudesse apagar uma mensagem que já mandou no WhatsApp da memória de alguém, qual seria?' },
      { id: 'v_s_6', intensity: 'sem_filtro', text: '{JOGADOR_1}, qual característica de {JOGADOR_2} mais te faz rir ou te irrita secretamente?' },

      // CAOS EXTREMO (6)
      { id: 'v_c_1', intensity: 'caos_extremo', text: '{JOGADOR_1}, mostre a última foto da sua galeria ou cumpra uma prenda dupla.' },
      { id: 'v_c_2', intensity: 'caos_extremo', text: 'Quem desta roda você beijaria se ninguém nunca ficasse sabendo?' },
      { id: 'v_c_3', intensity: 'caos_extremo', text: '{JOGADOR_1}, abra seu histórico recente de pesquisas no Instagram ou leia em voz alta a última conversa arquivada.' },
      { id: 'v_c_4', intensity: 'caos_extremo', text: 'Qual segredo seu, se vazasse hoje no grupo da família, causaria um caos imediato?' },
      { id: 'v_c_5', intensity: 'caos_extremo', text: 'Você já ficou com alguém desta roda ou já teve vontade e nunca contou? Sem nomes... ou com nomes!' },
      { id: 'v_c_6', intensity: 'caos_extremo', text: '{JOGADOR_1}, dê uma nota sincera de 0 a 10 para o gosto amoroso de {JOGADOR_2} e justifique na frente de todos.' }
    ],

    desafio: [
      // ESQUENTA (6)
      { id: 'd_e_1', intensity: 'esquenta', text: '{JOGADOR_1}, faça uma dança de 10 segundos no meio da roda.' },
      { id: 'd_e_2', intensity: 'esquenta', text: '{JOGADOR_1}, imite alguém desta roda por 20 segundos até os outros acertarem quem é.' },
      { id: 'd_e_3', intensity: 'esquenta', text: 'Fale com sotaque de locutor de rádio esportivo até chegar a sua próxima vez.' },
      { id: 'd_e_4', intensity: 'esquenta', text: '{JOGADOR_1}, faça um discurso dramático de premiação agradecendo {JOGADOR_2} como se tivesse ganhado um Oscar.' },
      { id: 'd_e_5', intensity: 'esquenta', text: 'Cante o refrão de um pagode ou sertanejo famoso olhando seriamente nos olhos de {JOGADOR_2}.' },
      { id: 'd_e_6', intensity: 'esquenta', text: '{JOGADOR_1}, faça 15 segundos de passarela de modelo profissional atravessando o ambiente.' },

      // SEM FILTRO (6)
      { id: 'd_s_1', intensity: 'sem_filtro', text: 'Fique sem olhar o celular pelos próximos 15 minutos; se olhar, ganha 2 pontos de penalidade.' },
      { id: 'd_s_2', intensity: 'sem_filtro', text: 'Troque uma peça de roupa ou acessório com {JOGADOR_2} por 3 rodadas.' },
      { id: 'd_s_3', intensity: 'sem_filtro', text: '{JOGADOR_1}, deixe {JOGADOR_2} escolher a próxima música da festa e você precisa dublar como se estivesse num clipe.' },
      { id: 'd_s_4', intensity: 'sem_filtro', text: 'Mande um áudio de 5 segundos para um amigo fora da roda dizendo apenas "Preciso te contar uma coisa séria amanhã..." e não explique nada por 10 minutos.' },
      { id: 'd_s_5', intensity: 'sem_filtro', text: '{JOGADOR_1}, faça a melhor cantada brega da sua vida para {JOGADOR_2} sem dar risada. Se rir, começa de novo!' },
      { id: 'd_s_6', intensity: 'sem_filtro', text: 'Deixe a roda escolher um filtro engraçado e tire uma selfie fazendo careta para deixar de foto temporária ou mandar no grupo dos amigos.' },

      // CAOS EXTREMO (6)
      { id: 'd_c_1', intensity: 'caos_extremo', text: '{JOGADOR_1}, deixe {JOGADOR_2} mandar um emoji aleatório para a 3ª pessoa do seu WhatsApp.' },
      { id: 'd_c_2', intensity: 'caos_extremo', text: '{JOGADOR_1}, leia em voz alta e com entonação de novela mexicana a última mensagem enviada que você tem no celular.' },
      { id: 'd_c_3', intensity: 'caos_extremo', text: 'Deixe {JOGADOR_2} postar um status/story misterioso no seu celular (sem ofensas!) escrito apenas "Aconteceu de novo... 👀" por 15 minutos.' },
      { id: 'd_c_4', intensity: 'caos_extremo', text: '{JOGADOR_1}, ligue para alguém da sua lista de contatos e tente manter a pessoa na linha por 20 segundos falando apenas em rimas.' },
      { id: 'd_c_5', intensity: 'caos_extremo', text: 'Entregue seu celular desbloqueado na tela do YouTube/TikTok para {JOGADOR_2} revelar em voz alta as 3 últimas coisas que aparecem no seu algoritmo.' },
      { id: 'd_c_6', intensity: 'caos_extremo', text: '{JOGADOR_1}, fique em pé e dê um elogio absurdamente sincero para cada pessoa da roda em menos de 30 segundos.' }
    ],

    roleta: [
      // ESQUENTA (6)
      { id: 'r_e_1', intensity: 'esquenta', text: 'Todo mundo precisa falar o próximo fraseado sussurrando como se estivesse numa biblioteca até a próxima rodada.' },
      { id: 'r_e_2', intensity: 'esquenta', text: '{JOGADOR_1} e {JOGADOR_2} têm 15 segundos para criar um aperto de mão secreto épico e apresentar para a roda!' },
      { id: 'r_e_3', intensity: 'esquenta', text: 'Proibido falar as palavras "sim" e "não" por 2 rodadas. Quem escorregar soma +1 penalidade!' },
      { id: 'r_e_4', intensity: 'esquenta', text: 'A pessoa à esquerda de {JOGADOR_1} escolhe um apelido carinhoso para {JOGADOR_1} usar até o fim do jogo.' },
      { id: 'r_e_5', intensity: 'esquenta', text: 'Desafio relâmpago: {JOGADOR_1} precisa fazer alguém da roda rir em 15 segundos sem encostar na pessoa.' },
      { id: 'r_e_6', intensity: 'esquenta', text: 'Regra do aplauso: sempre que alguém terminar de falar uma resposta, toda a roda precisa bater palma gritando "BRABO!".' },

      // SEM FILTRO (6)
      { id: 'r_s_1', intensity: 'sem_filtro', text: '{JOGADOR_1} escolhe duas pessoas da roda para fazerem um duelo de encarada: quem piscar ou rir primeiro leva +1 penalidade!' },
      { id: 'r_s_2', intensity: 'sem_filtro', text: 'Regra do telefone proibido: o primeiro que encostar no próprio celular a partir de agora (fora o celular do jogo) leva +2 penalidades!' },
      { id: 'r_s_3', intensity: 'sem_filtro', text: '{JOGADOR_1} e {JOGADOR_2} devem improvisar uma DR (discussão de relação) dramática de 20 segundos sobre alguém ter comido o último pedaço de pizza.' },
      { id: 'r_s_4', intensity: 'sem_filtro', text: 'Mestre da Roda: {JOGADOR_1} pode criar UMA regra livre agora que vale para todos pelas próximas 3 rodadas!' },
      { id: 'r_s_5', intensity: 'sem_filtro', text: 'O perdedor da ação precisa falar em voz alta qual foi a última pessoa que pesquisou no Instagram.' },
      { id: 'r_s_6', intensity: 'sem_filtro', text: 'Regra dos nomes proibidos: ninguém pode chamar ninguém pelo nome real pelas próximas 2 rodadas — só por apelido ou "chefe"!' },

      // CAOS EXTREMO (6)
      { id: 'r_c_1', intensity: 'caos_extremo', text: 'Transferência de Caos: {JOGADOR_1} pode transferir 1 ponto de penalidade seu para {JOGADOR_2} — mas só se aceitar uma pergunta secreta da roda!' },
      { id: 'r_c_2', intensity: 'caos_extremo', text: 'Tribunal da Resenha: todos têm 10 segundos para apontar quem está mais "de boa" no placar; o escolhido cumpre uma prenda escolhida por {JOGADOR_1}.' },
      { id: 'r_c_3', intensity: 'caos_extremo', text: '{JOGADOR_1} e {JOGADOR_2} precisam ficar de mãos dadas ou de braços dados pelas próximas 2 rodadas inteiras!' },
      { id: 'r_c_4', intensity: 'caos_extremo', text: 'Modo Espelho: durante as próximas 2 rodadas, tudo que {JOGADOR_2} fizer com as mãos ou rosto, {JOGADOR_1} precisa imitar imediatamente!' },
      { id: 'r_c_5', intensity: 'caos_extremo', text: 'Aposta Dobrada: na próxima rodada de {JOGADOR_1}, qualquer penalidade vale em DOBRO — mas se cumprir, ganha +2 desafios!' },
      { id: 'r_c_6', intensity: 'caos_extremo', text: 'Caos Coletivo: todos mostram a porcentagem de bateria do celular agora. Quem tiver MENOS bateria cumpre uma prenda decidida pela roda!' }
    ],

    eu_nunca: [
      // ESQUENTA (6)
      { id: 'en_e_1', intensity: 'esquenta', text: 'Eu nunca fingi que não vi alguém na rua para não precisar cumprimentar.' },
      { id: 'en_e_2', intensity: 'esquenta', text: 'Eu nunca dei risada de uma piada que não entendi só para não ficar estranho.' },
      { id: 'en_e_3', intensity: 'esquenta', text: 'Eu nunca disse "já estou saindo de casa" estando ainda de toalha ou deitado(a).' },
      { id: 'en_e_4', intensity: 'esquenta', text: 'Eu nunca mandei mensagem para a pessoa errada falando mal ou comentando sobre ela.' },
      { id: 'en_e_5', intensity: 'esquenta', text: 'Eu nunca comi comida que caiu no chão seguindo a "regra dos 5 segundos".' },
      { id: 'en_e_6', intensity: 'esquenta', text: 'Eu nunca stalkeei alguém tão fundo nas redes sociais que curti sem querer uma foto de 2019.' },

      // SEM FILTRO (6)
      { id: 'en_s_1', intensity: 'sem_filtro', text: 'Eu nunca mandei mensagem para ex de madrugada e apaguei no dia seguinte.' },
      { id: 'en_s_2', intensity: 'sem_filtro', text: 'Eu nunca inventei uma desculpa absurda para ir embora de um encontro.' },
      { id: 'en_s_3', intensity: 'sem_filtro', text: 'Eu nunca criei ou usei uma conta fake para espionar alguém.' },
      { id: 'en_s_4', intensity: 'sem_filtro', text: 'Eu nunca beijei alguém na festa e esqueci completamente o nome da pessoa 5 minutos depois.' },
      { id: 'en_s_5', intensity: 'sem_filtro', text: 'Eu nunca olhei o celular de outra pessoa escondido enquanto ela foi ao banheiro.' },
      { id: 'en_s_6', intensity: 'sem_filtro', text: 'Eu nunca jurei que "nunca mais" ia falar com alguém e mandei mensagem na mesma semana.' },

      // CAOS EXTREMO (6)
      { id: 'en_c_1', intensity: 'caos_extremo', text: 'Eu nunca fiquei com alguém sabendo que a pessoa era comprometida.' },
      { id: 'en_c_2', intensity: 'caos_extremo', text: 'Eu nunca fiquei com duas pessoas do mesmo grupo de amigos sem eles saberem.' },
      { id: 'en_c_3', intensity: 'caos_extremo', text: 'Eu nunca fui expulso(a) ou levei bronca pesada de segurança em uma balada ou bar.' },
      { id: 'en_c_4', intensity: 'caos_extremo', text: 'Eu nunca dei "sumiço ninja" da festa e fui parar em outra cidade ou outro rolê completamente aleatório.' },
      { id: 'en_c_5', intensity: 'caos_extremo', text: 'Eu nunca mandei uma mensagem picante para a pessoa errada e quase morri do coração.' },
      { id: 'en_c_6', intensity: 'caos_extremo', text: 'Eu nunca fingi estar dormindo ou sem sinal só para evitar uma conversa muito séria.' }
    ],

    mais_provavel: [
      // ESQUENTA (6)
      {
        id: 'mp_e_1',
        intensity: 'esquenta',
        text: 'Quem é mais provável de sumir da festa sem avisar ninguém?',
        prenda: 'Fazer uma despedida exageradamente dramática abraçando o ar por 10 segundos.'
      },
      {
        id: 'mp_e_2',
        intensity: 'esquenta',
        text: 'Quem é mais provável de se atrasar 1 hora e chegar dizendo "tava trânsito"?',
        prenda: 'Falar em câmera lenta pelos próximos 2 minutos.'
      },
      {
        id: 'mp_e_3',
        intensity: 'esquenta',
        text: 'Quem é mais provável de gastar todo o salário em besteira na primeira semana do mês?',
        prenda: 'Fazer um comercial de 15 segundos tentando vender um objeto aleatório da sala.'
      },
      {
        id: 'mp_e_4',
        intensity: 'esquenta',
        text: 'Quem é mais provável de virar amigo íntimo de um desconhecido na fila do banheiro?',
        prenda: 'Apresentar a pessoa à sua direita como se fosse uma celebridade internacional.'
      },
      {
        id: 'mp_e_5',
        intensity: 'esquenta',
        text: 'Quem é mais provável de esquecer o aniversário do melhor amigo?',
        prenda: 'Cantar "Parabéns pra Você" estilo ópera para a pessoa à sua esquerda.'
      },
      {
        id: 'mp_e_6',
        intensity: 'esquenta',
        text: 'Quem é mais provável de cair na rua olhando pro celular?',
        prenda: 'Ficar equilibrado(a) em um pé só por 15 segundos sem apoiar em nada.'
      },

      // SEM FILTRO (6)
      {
        id: 'mp_s_1',
        intensity: 'sem_filtro',
        text: 'Quem é mais provável de voltar com o ex ainda este mês?',
        prenda: 'Falar em voz alta qual é o maior defeito que costuma ignorar quando está apaixonado(a).'
      },
      {
        id: 'mp_s_2',
        intensity: 'sem_filtro',
        text: 'Quem é mais provável de mandar um áudio de 7 minutos chorando ou fofocando?',
        prenda: 'Contar uma fofoca rápida (real ou antiga) sem revelar nomes em 20 segundos.'
      },
      {
        id: 'mp_s_3',
        intensity: 'sem_filtro',
        text: 'Quem é mais provável de se apaixonar por alguém que conheceu há 20 minutos?',
        prenda: 'Fazer uma declaração romântica improvisada para um copo ou almofada.'
      },
      {
        id: 'mp_s_4',
        intensity: 'sem_filtro',
        text: 'Quem é mais provável de mandar print de conversa para a própria pessoa do print?',
        prenda: 'Mostrar o emoji mais usado recentemente no teclado do celular.'
      },
      {
        id: 'mp_s_5',
        intensity: 'sem_filtro',
        text: 'Quem é mais provável de inventar um compromisso falso só para ficar em casa vendo série?',
        prenda: 'Imitar a própria desculpa esfarrapada como se estivesse mandando um áudio agora.'
      },
      {
        id: 'mp_s_6',
        intensity: 'sem_filtro',
        text: 'Quem é mais provável de dar conselho amoroso perfeito e fazer exatamente o oposto?',
        prenda: 'Dar um conselho amoroso totalmente caótico para {JOGADOR_2}.'
      },

      // CAOS EXTREMO (6)
      {
        id: 'mp_c_1',
        intensity: 'caos_extremo',
        text: 'Quem é mais provável de ser preso por uma besteira?',
        prenda: 'Fazer uma pose de foto de ficha policial e deixar a roda inventar o "crime" absurdo.'
      },
      {
        id: 'mp_c_2',
        intensity: 'caos_extremo',
        text: 'Quem é mais provável de mandar mensagem comprometedora às 3 da manhã e se arrepender às 8h?',
        prenda: 'Deixar a roda escolher uma palavra aleatória que você precisa encaixar naturalmente nas próximas 3 frases.'
      },
      {
        id: 'mp_c_3',
        intensity: 'caos_extremo',
        text: 'Quem é mais provável de causar uma treta gigante no grupo da família no Natal?',
        prenda: 'Revelar uma opinião impopular sua que faria metade da roda discordar.'
      },
      {
        id: 'mp_c_4',
        intensity: 'caos_extremo',
        text: 'Quem é mais provável de casar em Las Vegas com alguém que conheceu na mesma noite?',
        prenda: 'Ajoelhar e fazer um pedido de casamento super dramático para a pessoa à sua frente.'
      },
      {
        id: 'mp_c_5',
        intensity: 'caos_extremo',
        text: 'Quem é mais provável de cancelar tudo e ir morar em outro país sem contar para ninguém?',
        prenda: 'Passar a próxima rodada inteira respondendo tudo em "portunhol" ou inglês enrolado.'
      },
      {
        id: 'mp_c_6',
        intensity: 'caos_extremo',
        text: 'Quem é mais provável de vazar um segredo sem querer no meio de uma roda cheia?',
        prenda: 'Responder uma pergunta livre escolhida por {JOGADOR_1} ou aceitar +2 pontos de penalidade!'
      }
    ],

    bomba_relogio: [
      // ESQUENTA (6)
      { id: 'br_e_1', intensity: 'esquenta', text: 'Desculpas para faltar ao trabalho' },
      { id: 'br_e_2', intensity: 'esquenta', text: 'Coisas que você encontra dentro de uma bolsa ou mochila bagunçada' },
      { id: 'br_e_3', intensity: 'esquenta', text: 'Comidas que todo mundo ama de madrugada' },
      { id: 'br_e_4', intensity: 'esquenta', text: 'Coisas que irritam no trânsito ou transporte público' },
      { id: 'br_e_5', intensity: 'esquenta', text: 'Músicas que todo brasileiro sabe cantar no karaokê' },
      { id: 'br_e_6', intensity: 'esquenta', text: 'Coisas que você sempre esquece de levar quando viaja' },

      // SEM FILTRO (6)
      { id: 'br_s_1', intensity: 'sem_filtro', text: 'Motivos para terminar um namoro' },
      { id: 'br_s_2', intensity: 'sem_filtro', text: 'Sinais claros de que o encontro deu MUITO errado' },
      { id: 'br_s_3', intensity: 'sem_filtro', text: 'Mentiras clássicas que as pessoas contam no primeiro encontro' },
      { id: 'br_s_4', intensity: 'sem_filtro', text: 'Coisas que você NUNCA deve mandar para o ex de madrugada' },
      { id: 'br_s_5', intensity: 'sem_filtro', text: 'Red flags (sinais de alerta) imediatos em um crush' },
      { id: 'br_s_6', intensity: 'sem_filtro', text: 'Desculpas clássicas para cancelar um rolê em cima da hora' },

      // CAOS EXTREMO (6)
      { id: 'br_c_1', intensity: 'caos_extremo', text: 'Lugares péssimos para encontrar o seu ex de surpresa' },
      { id: 'br_c_2', intensity: 'caos_extremo', text: 'Frases que acabam com o clima na hora H' },
      { id: 'br_c_3', intensity: 'caos_extremo', text: 'Coisas que fazem você perder o respeito por alguém em 5 segundos' },
      { id: 'br_c_4', intensity: 'caos_extremo', text: 'Desculpas absurdas se você fosse pego(a) no flagra' },
      { id: 'br_c_5', intensity: 'caos_extremo', text: 'Motivos para ser expulso de um grupo de WhatsApp' },
      { id: 'br_c_6', intensity: 'caos_extremo', text: 'Coisas que você faria se ficasse invisível por 1 hora na festa' }
    ]
  };

  // Prendas Sociais Rápidas (usadas ao clicar em "Pular / Arregar" ou quando a Bomba explode)
  const QUICK_PENALTIES = [
    'Fale na terceira pessoa sobre si mesmo(a) até a sua próxima rodada!',
    'Faça 10 segundos de dancinha do TikTok ou passinho sem música agora mesmo!',
    'Deixe a pessoa à sua direita escolher um novo emoji para o seu perfil no jogo!',
    'Fale um elogio extremamente exagerado para cada pessoa que está do seu lado!',
    'Fique sem encostar as costas na cadeira/sofá até a sua próxima vez!',
    'Cante os primeiros 10 segundos da música mais chiclete que vier à cabeça!',
    'Faça cara de estátua séria por 20 segundos enquanto a roda tenta te fazer rir!',
    'Termine todas as suas frases com "...segundo a ciência" nas próximas 2 rodadas!',
    'Imite um animal escolhido pela pessoa à sua esquerda por 5 segundos!',
    'Conte em 10 segundos uma vergonha leve que você passou recentemente!',
    'Troque de lugar com a pessoa que está mais distante de você na roda!',
    'Faça um brinde dramático com um copo invisível desejando caos para a roda!',
    'Fique sem rir até a próxima carta ser virada; se rir, +1 ponto de penalidade!',
    'Fale um trava-língua rápido 3 vezes ("O rato roeu a roupa do rei de Roma")!',
    'Aplauda de pé e grite "GÊNIO!" para a próxima pessoa que cumprir um desafio!'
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
