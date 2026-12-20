// Resenha Caótica — Expansão Oficial (+684 cartas únicas -> 1.080 cartas no total!)
// Distribuição por categoria: +45 Padrão, +23 [+18 Bebidas], +23 [++18 Insano], +23 [+++18 Brutal]

(function (global) {
  'use strict';

  const Data = global.ResenhaData;
  if (!Data || !Data.BUILTIN_CARDS) return;

  function appendPack(category, prefix, rows) {
    const target = Data.BUILTIN_CARDS[category];
    if (!target) return;
    rows.forEach((row, idx) => {
      const entry = {
        id: `${prefix}_${idx + 1}`,
        intensity: row[0],
        text: row[2]
      };
      if (row[1] > 0) entry.adultTier = row[1];
      if (row[3]) entry.prenda = row[3];
      target.push(entry);
    });
  }

  // =========================================================================
  // 1. VERDADE (+114 cartas -> 180 no total)
  // =========================================================================
  appendPack('verdade', 'vx', [
    // Padrão — Esquenta (15)
    ['esquenta', 0, 'Qual foi a coisa mais infantil que você fez nesta semana?'],
    ['esquenta', 0, '{JOGADOR_1}, qual comida todo mundo ama mas você acha horrível?'],
    ['esquenta', 0, 'Qual foi o apelido mais vergonhoso que já colocaram em você?'],
    ['esquenta', 0, 'Se você ganhasse na loteria hoje, qual seria a primeira besteira que compraria?'],
    ['esquenta', 0, '{JOGADOR_1}, qual filme ou série você fingiu ter assistido só para entrar na conversa?'],
    ['esquenta', 0, 'Qual foi a maior gafe que você já cometeu na escola ou faculdade?'],
    ['esquenta', 0, 'O que você faz no banho que ninguém desconfia?'],
    ['esquenta', 0, '{JOGADOR_1}, qual é o seu maior medo bobo que te dá vergonha de admitir?'],
    ['esquenta', 0, 'Qual foi o pior presente que você já ganhou e teve que fingir que adorou?'],
    ['esquenta', 0, 'Se você pudesse apagar uma tendência de moda que você usou no passado, qual seria?'],
    ['esquenta', 0, '{JOGADOR_1}, quem desta roda sobreviveria menos tempo num apocalipse zumbi?'],
    ['esquenta', 0, 'Qual foi o sonho mais maluco que você lembrou ao acordar?'],
    ['esquenta', 0, 'Qual celebridade você teria vergonha de admitir que acha atraente?'],
    ['esquenta', 0, '{JOGADOR_1}, você já falou sozinho(a) na rua e percebeu alguém olhando?'],
    ['esquenta', 0, 'Qual foi a coisa mais cara que você quebrou sem querer e colocou a culpa em outra coisa?'],

    // Padrão — Sem Filtro (15)
    ['sem_filtro', 0, '{JOGADOR_1}, qual foi o maior fora que você já levou na vida?'],
    ['sem_filtro', 0, 'Você já deu em cima de alguém comprometido(a) sem saber — ou sabendo?'],
    ['sem_filtro', 0, 'Qual pessoa do seu passado você torce para nunca mais cruzar na rua?'],
    ['sem_filtro', 0, '{JOGADOR_1}, você já inventou estar doente para faltar a um encontro?'],
    ['sem_filtro', 0, 'Qual foi a fofoca mais pesada que você já ouviu sobre alguém que você conhece?'],
    ['sem_filtro', 0, 'Você já apagou uma conversa inteira com medo de alguém pegar seu celular?'],
    ['sem_filtro', 0, '{JOGADOR_1}, qual foi a maior vergonha que você passou na frente de um crush?'],
    ['sem_filtro', 0, 'Qual defeito seu já estragou um relacionamento ou ficada?'],
    ['sem_filtro', 0, 'Se você pudesse ler a mente de alguém desta roda por 5 minutos, quem escolheria?'],
    ['sem_filtro', 0, '{JOGADOR_1}, você já se arrependeu de ter ficado com alguém segundos depois?'],
    ['sem_filtro', 0, 'Qual foi o motivo mais fútil pelo qual você parou de falar com alguém?'],
    ['sem_filtro', 0, 'Você já salvou o contato de alguém com outro nome para disfarçar?'],
    ['sem_filtro', 0, '{JOGADOR_1}, quem desta roda tem mais cara de ser manipulador(a) sem parecer?'],
    ['sem_filtro', 0, 'Qual foi a maior mentira que você contou no primeiro encontro para impressionar?'],
    ['sem_filtro', 0, 'Você já chorou por alguém que hoje te dá vergonha de lembrar?'],

    // Padrão — Caos Extremo (15)
    ['caos_extremo', 0, '{JOGADOR_1}, entre {JOGADOR_2} e a pessoa à sua esquerda, em quem você confia menos com um segredo?'],
    ['caos_extremo', 0, 'Qual foi a pior traição de amizade que você já cometeu ou sofreu?'],
    ['caos_extremo', 0, '{JOGADOR_1}, qual print escondido na sua galeria destruiria sua reputação se fosse postado?'],
    ['caos_extremo', 0, 'Você já ficou com alguém só para fazer ciúme em outra pessoa? Conta tudo!'],
    ['caos_extremo', 0, 'Quem desta roda você acha que tem a vida amorosa mais caótica?'],
    ['caos_extremo', 0, '{JOGADOR_1}, você já entrou no perfil de um(a) ex esta semana?'],
    ['caos_extremo', 0, 'Qual opinião pesada sobre alguém desta roda você nunca teve coragem de falar?'],
    ['caos_extremo', 0, 'Qual foi a maior loucura que você fez por carência de madrugada?'],
    ['caos_extremo', 0, '{JOGADOR_1}, se o celular de {JOGADOR_2} caísse desbloqueado na sua mão, qual app você abriria primeiro?'],
    ['caos_extremo', 0, 'Você já mentiu dizendo "eu te amo" sem sentir de verdade?'],
    ['caos_extremo', 0, 'Qual foi o maior erro financeiro ou profissional que você esconde de quase todo mundo?'],
    ['caos_extremo', 0, '{JOGADOR_1}, quem nesta roda você acha que vai casar por último?'],
    ['caos_extremo', 0, 'Você já falou mal de alguém desta roda para outra pessoa? Seja sincero(a)!'],
    ['caos_extremo', 0, 'Qual foi o momento mais egoísta que você já teve com alguém que gostava de você?'],
    ['caos_extremo', 0, '{JOGADOR_1}, qual pergunta você está rezando para NÃO cair na sua vez hoje?'],

    // +18 Bebidas (23: 8/8/7)
    ['esquenta', 1, 'Qual foi a primeira vez que você ficou bêbado(a) de verdade? Conte ou beba 1 gole.'],
    ['esquenta', 1, '{JOGADOR_1}, qual drink barato você ama mas tem vergonha de pedir em bar chique? Responda ou beba 1 gole.'],
    ['esquenta', 1, 'Você já fingiu estar bebendo álcool quando no copo tinha só refrigerante ou água? Confesse ou dê 2 goles.'],
    ['esquenta', 1, 'Quem desta roda fica mais falante depois do segundo copo? A pessoa escolhida bebe 1 gole.'],
    ['esquenta', 1, '{JOGADOR_1}, qual música você sempre pede para tocar quando já está calibrado(a)?'],
    ['esquenta', 1, 'Você já dormiu num bar, festa ou banco da praça depois de beber? Conte ou beba 2 goles.'],
    ['esquenta', 1, 'Qual foi a mistura de bebida mais criminosa que você já tomou? Responda ou dê 1 gole.'],
    ['esquenta', 1, '{JOGADOR_1}, quem da roda você nunca deixaria cuidar da sua bebida? Os dois dão 1 gole.'],

    ['sem_filtro', 1, 'Você já prometeu algo absurdo bêbado(a) e teve que cumprir no dia seguinte? Conte ou vire 2 goles.'],
    ['sem_filtro', 1, '{JOGADOR_1}, qual foi o lugar mais aleatório onde você já acordou após uma bebedeira?'],
    ['sem_filtro', 1, 'Você já mandou um "eu te amo" bêbado(a) para alguém que mal conhecia? Confesse ou beba 2 goles.'],
    ['sem_filtro', 1, 'Qual foi a pior ressaca da sua vida e o que você bebeu naquela noite?'],
    ['sem_filtro', 1, '{JOGADOR_1}, você já brigou ou chorou sem motivo algum depois de beber? Responda ou beba 1 dose.'],
    ['sem_filtro', 1, 'Já pediu comida bêbado(a) e esqueceu de receber o entregador? Se sim, dê 2 goles.'],
    ['sem_filtro', 1, 'Qual foi a maior quantia que você já gastou numa única noite de bar sem nem perceber?'],
    ['sem_filtro', 1, '{JOGADOR_1}, você já se declarou para alguém errado(a) por causa do álcool? Conte ou vire meio copo.'],

    ['caos_extremo', 1, 'Qual foi a maior besteira irreversível que você fez bêbado(a)? Conte ou vire 1 dose dupla.'],
    ['caos_extremo', 1, '{JOGADOR_1}, quem desta roda tem mais chance de ligar para o ex hoje depois de mais 2 drinks? O citado bebe 2 goles.'],
    ['caos_extremo', 1, 'Você já inventou uma emergência médica falsa para ir embora de um open bar porque passou mal?'],
    ['caos_extremo', 1, 'Já perdeu celular, carteira ou documento numa noite de bebida? Conte o desfecho ou vire 2 goles.'],
    ['caos_extremo', 1, '{JOGADOR_1}, qual segredo seu só sairia da sua boca depois de 5 doses? Fale ou beba 3 goles.'],
    ['caos_extremo', 1, 'Você já fez tatuagem, cortou o cabelo ou tomou decisão maluca sob efeito de álcool?'],
    ['caos_extremo', 1, 'Qual amigo desta roda você chamaria às 4h da manhã se desse PT no meio da rua?'],

    // ++18 Insano (23: 8/8/7)
    ['esquenta', 2, '{JOGADOR_1}, qual olhar ou gesto de alguém te faz querer beijar a pessoa na hora?'],
    ['esquenta', 2, 'Você prefere beijo no pescoço, mordidinha leve no lábio ou mão na cintura?'],
    ['esquenta', 2, '{JOGADOR_1}, se {JOGADOR_2} sentasse no seu colo agora, você ficaria sem graça ou entraria no clima?'],
    ['esquenta', 2, 'Qual foi o beijo mais inesperado que você já levou na vida?'],
    ['esquenta', 2, 'Você já beijou alguém de olhos abertos só para ver a reação da pessoa?'],
    ['esquenta', 2, '{JOGADOR_1}, qual peça de roupa em outra pessoa te chama mais atenção imediatamente?'],
    ['esquenta', 2, 'Você prefere dançar bem coladinho(a) na pista ou conversar de perto num canto escuro?'],
    ['esquenta', 2, 'Qual foi o maior tempo que você já ficou beijando alguém sem parar?'],

    ['sem_filtro', 2, '{JOGADOR_1}, quem desta roda você escolheria para trocar de roupa num quarto escuro?'],
    ['sem_filtro', 2, 'Você já ficou com alguém comprometido(a) numa festa porque o clima esquentou demais?'],
    ['sem_filtro', 2, 'Qual foi o pior beijo que você já deu na vida e o que a pessoa fez de errado?'],
    ['sem_filtro', 2, '{JOGADOR_1}, você já tirou a camisa ou blusa em alguma festa, praia ou desafio?'],
    ['sem_filtro', 2, 'Você já beijou alguém do mesmo gênero ou teria curiosidade de experimentar?'],
    ['sem_filtro', 2, '{JOGADOR_1}, se pudesse escolher uma pessoa desta roda para passar a noite colado(a), quem seria?'],
    ['sem_filtro', 2, 'Você já deixou alguém te dar um chupão de propósito para marcar território?'],
    ['sem_filtro', 2, 'Qual foi o lugar público mais movimentado onde você já deu um beijão sem se importar?'],

    ['caos_extremo', 2, '{JOGADOR_1}, entre todas as pessoas aqui, com quem você acha que teria o beijo mais intenso?'],
    ['caos_extremo', 2, 'Você já ficou com duas pessoas diferentes no mesmo dia sem nenhuma saber da outra?'],
    ['caos_extremo', 2, '{JOGADOR_1}, você toparia um beijo de verdade agora se {JOGADOR_2} propusesse? Responda sem fugir!'],
    ['caos_extremo', 2, 'Qual foi a pessoa mais improvável (chefe, professor, amigo de família, ex de amigo) que você já quis beijar?'],
    ['caos_extremo', 2, 'Você já ficou no colo de alguém trocando carícias enquanto outras pessoas estavam no mesmo ambiente?'],
    ['caos_extremo', 2, '{JOGADOR_1}, qual foi a maior loucura de pegação que você já fez dentro de um carro ou elevador?'],
    ['caos_extremo', 2, 'Se a roda apagasse as luzes por 1 minuto agora, quem você procuraria primeiro?'],

    // +++18 Brutal (23: 8/8/7)
    ['esquenta', 3, '{JOGADOR_1}, você prefere sexo lento e intenso ou rápido e selvagem?'],
    ['esquenta', 3, 'Qual horário do dia você sente mais fogo: manhã, tarde ou madrugada?'],
    ['esquenta', 3, 'Você gosta de falar sacanagem no ouvido na hora H ou prefere silêncio e gemidos?'],
    ['esquenta', 3, '{JOGADOR_1}, qual música colocaria de fundo para uma noite inesquecível entre quatro paredes?'],
    ['esquenta', 3, 'Qual elogio sobre seu desempenho na cama mais te deixou orgulhoso(a)?'],
    ['esquenta', 3, 'Você já pensou em outra pessoa enquanto estava na cama com alguém?'],
    ['esquenta', 3, '{JOGADOR_1}, qual parte do seu corpo você mais gosta que beijem ou toquem?'],
    ['esquenta', 3, 'Você prefere preliminares bem longas ou ir direto ao ponto?'],

    ['sem_filtro', 3, 'Qual foi a posição ou lugar mais desconfortável onde você já tentou transar?'],
    ['sem_filtro', 3, '{JOGADOR_1}, você já comprou ou usou brinquedo erótico? Qual ou qual compraria?'],
    ['sem_filtro', 3, 'Qual foi a mensagem mais safada que você já recebeu e guardou na memória?'],
    ['sem_filtro', 3, 'Você já fez sexo no primeiro encontro e nunca mais falou com a pessoa?'],
    ['sem_filtro', 3, '{JOGADOR_1}, qual é a sua maior curiosidade sexual que você ainda não riscou da lista?'],
    ['sem_filtro', 3, 'Você já filmou ou tirou foto íntima durante a hora H? Ainda existe ou apagou?'],
    ['sem_filtro', 3, 'Qual foi o maior susto de gravidez ou camisinha estourada que você já passou?'],
    ['sem_filtro', 3, '{JOGADOR_1}, você já teve uma noite tão barulhenta que vizinhos ou amigos ouviram tudo?'],

    ['caos_extremo', 3, 'Dê uma nota sincera de 0 a 10 para a sua última noite de sexo e explique o porquê da nota.'],
    ['caos_extremo', 3, '{JOGADOR_1}, qual foi a maior quantidade de vezes que você já transou num único dia?'],
    ['caos_extremo', 3, 'Você já transou na casa dos pais, na casa de um amigo ou numa festa enquanto tinha gente no cômodo ao lado?'],
    ['caos_extremo', 3, '{JOGADOR_1}, qual foi a proposta +18 mais inesperada que alguém já te fez? Você aceitou?'],
    ['caos_extremo', 3, 'Você já fez sexo com alguém cujo nome você não fazia a menor ideia?'],
    ['caos_extremo', 3, 'Qual fetiche de outra pessoa você já topou realizar só para agradar e acabou gostando?'],
    ['caos_extremo', 3, '{JOGADOR_1}, se pudesse realizar uma noite sem regras com alguém fora ou dentro desta roda, qual seria o roteiro?']
  ]);

  // =========================================================================
  // 2. DESAFIO (+114 cartas -> 180 no total)
  // =========================================================================
  appendPack('desafio', 'dx', [
    // Padrão — Esquenta (15)
    ['esquenta', 0, '{JOGADOR_1}, conte uma história de 15 segundos usando apenas palavras que comecem com vogal ou rime cada frase.'],
    ['esquenta', 0, 'Faça a melhor imitação de um famoso ou personagem escolhido por {JOGADOR_2}.'],
    ['esquenta', 0, '{JOGADOR_1}, fique sem piscar por 20 segundos enquanto a roda tenta te desconcentrar.'],
    ['esquenta', 0, 'Fale de trás para frente seu próprio nome e tente dizer 3 frutas em 5 segundos.'],
    ['esquenta', 0, '{JOGADOR_1}, faça uma serenata de 10 segundos para o objeto mais próximo de você.'],
    ['esquenta', 0, 'Equilibre o celular na palma aberta da mão e dê uma volta completa na sala sem deixar cair.'],
    ['esquenta', 0, 'Mande um emoji de abacaxi 🍍 sem contexto para o último grupo ativo do seu WhatsApp.'],
    ['esquenta', 0, '{JOGADOR_1}, faça 15 segundos de mímica de um filme escolhido por {JOGADOR_2}.'],
    ['esquenta', 0, 'Fale como se estivesse narrando um documentário sobre animais descrevendo {JOGADOR_2}.'],
    ['esquenta', 0, 'Tente encostar o nariz no cotovelo ou fazer a careta mais feia possível por 8 segundos.'],
    ['esquenta', 0, '{JOGADOR_1}, dê um aperto de mão absurdamente formal em cada pessoa da roda dizendo "Negócio fechado".'],
    ['esquenta', 0, 'Cante "Atirei o Pau no Gato" em ritmo de funk ou trap agora mesmo.'],
    ['esquenta', 0, 'Faça 10 segundos de aula de aeróbica inventada e toda a roda precisa copiar pelo menos 1 passo.'],
    ['esquenta', 0, '{JOGADOR_1}, fale seu maior defeito como se fosse a melhor qualidade do mundo numa entrevista de emprego.'],
    ['esquenta', 0, 'Fique em posição de estátua dramática até o próximo jogador virar a carta dele.'],

    // Padrão — Sem Filtro (15)
    ['sem_filtro', 0, '{JOGADOR_1}, mostre os 5 últimos emojis usados no seu teclado e explique o contexto de pelo menos 2.'],
    ['sem_filtro', 0, 'Deixe {JOGADOR_2} escolher uma pessoa dos seus contatos para você mandar: "Você não vai acreditar no que acabou de acontecer".'],
    ['sem_filtro', 0, '{JOGADOR_1}, abra seu Spotify ou YouTube e toque 10 segundos da música mais vergonhosa das suas recentes.'],
    ['sem_filtro', 0, 'Faça uma ligação de voz ou vídeo de 10 segundos para um amigo dizendo apenas "Tô te vendo" e desligue rindo.'],
    ['sem_filtro', 0, 'Deixe {JOGADOR_2} olhar suas últimas 5 pesquisas no Google ou TikTok e ler uma em voz alta.'],
    ['sem_filtro', 0, '{JOGADOR_1}, mande um áudio cantando 5 segundos de uma música romântica para um amigo escolhido pela roda.'],
    ['sem_filtro', 0, 'Fique de costas para a roda e tente adivinhar quem está falando quando imitarem uma voz diferente.'],
    ['sem_filtro', 0, 'Mostre a foto mais antiga que você tem nos favoritos da sua galeria.'],
    ['sem_filtro', 0, '{JOGADOR_1}, troque de lugar e imite os trejeitos de {JOGADOR_2} durante toda a próxima rodada.'],
    ['sem_filtro', 0, 'Leia em voz alta a última nota escrita no bloco de notas do seu celular (pode pular senhas!).'],
    ['sem_filtro', 0, 'Deixe a roda criar uma bio nova engraçada para você ler como se fosse postar no Instagram.'],
    ['sem_filtro', 0, '{JOGADOR_1}, faça uma declaração de amizade exageradamente dramática ajoelhado(a) diante de {JOGADOR_2}.'],
    ['sem_filtro', 0, 'Grave um áudio de 5 segundos fingindo que ganhou um carro e envie para um familiar ou amigo próximo.'],
    ['sem_filtro', 0, 'Mostre o print mais aleatório dos últimos 15 dias da sua galeria.'],
    ['sem_filtro', 0, '{JOGADOR_1}, fique 2 rodadas inteiras sem poder usar as mãos para gesticular — se mexer, +1 penalidade.'],

    // Padrão — Caos Extremo (15)
    ['caos_extremo', 0, '{JOGADOR_1}, deixe {JOGADOR_2} escolher 1 foto da sua galeria para virar seu papel de parede por 1 hora.'],
    ['caos_extremo', 0, 'Mande "Precisamos conversar sério amanhã" para o 5º contato do seu WhatsApp e só avise que é jogo depois de 3 minutos.'],
    ['caos_extremo', 0, '{JOGADOR_1}, abra sua caixa de entrada do Instagram e leia a última mensagem recebida em voz alta.'],
    ['caos_extremo', 0, 'Deixe {JOGADOR_2} digitar uma mensagem leve e maluca (sem ofensas) para enviar no grupo de amigos de vocês.'],
    ['caos_extremo', 0, 'Fique em pé e faça um ranking ao vivo de quem da roda você salvaria primeiro num naufrágio.'],
    ['caos_extremo', 0, '{JOGADOR_1}, ligue para alguém no viva-voz e tente convencer a pessoa por 20 segundos de que você vai abrir uma fazenda de patos.'],
    ['caos_extremo', 0, 'Mostre a última conversa arquivada ou silenciada do seu WhatsApp (apenas o nome ou última frase).'],
    ['caos_extremo', 0, 'Troque o calçado ou meias com {JOGADOR_2} até o fim da próxima rodada.'],
    ['caos_extremo', 0, '{JOGADOR_1}, deixe a roda escolher uma música e grave 10 segundos dançando (não precisa postar, só assistir na roda!).'],
    ['caos_extremo', 0, 'Mande um "Você ainda tá bravo(a) comigo?" para um amigo aleatório escolhido por {JOGADOR_2}.'],
    ['caos_extremo', 0, 'Mostre quanto tempo você passou no celular hoje na tela de Bem-Estar/Tempo de Uso.'],
    ['caos_extremo', 0, '{JOGADOR_1}, diga 1 defeito real e 1 qualidade real de {JOGADOR_2} olhando diretamente nos olhos.'],
    ['caos_extremo', 0, 'Fique sob silêncio absoluto pelas próximas 2 rodadas — se soltar um som, +2 penalidades.'],
    ['caos_extremo', 0, 'Deixe {JOGADOR_2} fazer um penteado totalmente caótico no seu cabelo por 2 rodadas.'],
    ['caos_extremo', 0, '{JOGADOR_1}, mande um ponto de interrogação "?" seco para alguém com quem você não fala há mais de 3 meses.'],

    // +18 Bebidas (23: 8/8/7)
    ['esquenta', 1, '{JOGADOR_1}, tome 1 gole para cada pessoa desta roda que estiver usando roupa preta agora.'],
    ['esquenta', 1, 'Faça um discurso de brinde de casamento improvisado para {JOGADOR_2} e todos bebem 1 gole no final.'],
    ['esquenta', 1, '{JOGADOR_1}, beba 2 goles segurando o copo com as duas mãos e os cotovelos colados no corpo.'],
    ['esquenta', 1, 'Escolha 1 pessoa para beber 2 goles com você — quem terminar por último bebe mais 1.'],
    ['esquenta', 1, 'Equilibre o copo nas costas da mão por 5 segundos; se conseguir, {JOGADOR_2} bebe 2 goles; se falhar, você bebe.'],
    ['esquenta', 1, '{JOGADOR_1}, beba 1 gole toda vez que alguém falar o seu nome na próxima rodada.'],
    ['esquenta', 1, 'Dê 1 gole de olhos fechados tentando adivinhar o que está no copo de {JOGADOR_2}.'],
    ['esquenta', 1, 'Todos os jogadores com o copo acima da metade bebem 1 gole junto com {JOGADOR_1}.'],

    ['sem_filtro', 1, '{JOGADOR_1}, beba 2 goles enquanto {JOGADOR_2} faz 10 segundos de elogios olhando nos seus olhos.'],
    ['sem_filtro', 1, 'Duelo de Jokenpô com copo cheio: {JOGADOR_1} vs {JOGADOR_2} — quem perder bebe 3 goles seguidos.'],
    ['sem_filtro', 1, '{JOGADOR_1}, distribua 4 goles entre a roda, mas para cada pessoa escolhida você precisa dizer o motivo.'],
    ['sem_filtro', 1, 'Vire 1 dose em pé com uma mão na cintura gritando o nome de {JOGADOR_2}.'],
    ['sem_filtro', 1, 'Quem tiver menos pontos de penalidade no placar agora brinda e bebe 2 goles com {JOGADOR_1}.'],
    ['sem_filtro', 1, '{JOGADOR_1}, beba 1 gole para cada ex com quem você ainda tem contato ou segue nas redes.'],
    ['sem_filtro', 1, 'Troque de copo com {JOGADOR_2} para dar 1 gole (se ambos toparem) ou cada um bebe 2 goles do próprio copo.'],
    ['sem_filtro', 1, 'Faça uma rima rápida usando a palavra "ressaca" em 10 segundos — se travar, vira 2 goles.'],

    ['caos_extremo', 1, '{JOGADOR_1}, encare a "Dose do Corajoso": vire 1 dose cheia agora e ganhe direito de mandar alguém da roda beber 2 goles.'],
    ['caos_extremo', 1, 'Aposta da Roda: diga quantas pessoas na roda já ficaram com alguém comprometido; se errar o número exato, bebe 3 goles.'],
    ['caos_extremo', 1, '{JOGADOR_1} e {JOGADOR_2} viram metade do copo juntos ou encaram uma verdade escolhida pela roda.'],
    ['caos_extremo', 1, 'Beba 1 gole para cada pessoa desta roda que você já teve curiosidade de beijar (sem precisar dizer quem!).'],
    ['caos_extremo', 1, 'Desafio do Bartender: prepare uma dose para você e outra para {JOGADOR_2} e virem juntos no 3.'],
    ['caos_extremo', 1, '{JOGADOR_1}, fique sem beber água ou drink por 2 rodadas — se quebrar a regra, vira o copo inteiro.'],
    ['caos_extremo', 1, 'Brinde da Verdade: escolha quem bebe 2 goles agora ou confessa o último crush que stalkeou.'],

    // ++18 Insano (23: 8/8/7)
    ['esquenta', 2, '{JOGADOR_1}, dê um abraço apertado de 10 segundos em {JOGADOR_2} sussurrando um elogio.'],
    ['esquenta', 2, 'Sente bem colado(a) ao lado de {JOGADOR_2} com o braço passado no ombro dele(a) por 2 rodadas.'],
    ['esquenta', 2, '{JOGADOR_1}, dê um beijo demorado na mão de {JOGADOR_2} olhando fixamente nos olhos dele(a).'],
    ['esquenta', 2, 'Troque de casaco, boné ou acessório com {JOGADOR_2} e pose como casal de novela por 5 segundos.'],
    ['esquenta', 2, '{JOGADOR_1}, encoste a testa na testa de {JOGADOR_2} por 10 segundos sem dar risada.'],
    ['esquenta', 2, 'Faça uma massagem caprichada nos ombros e nuca de {JOGADOR_2} por 20 segundos.'],
    ['esquenta', 2, '{JOGADOR_1}, dê um beijo na bochecha de duas pessoas da roda à sua escolha.'],
    ['esquenta', 2, 'Dance uma música lenta de olhos fechados abraçado(a) com {JOGADOR_2} por 15 segundos.'],

    ['sem_filtro', 2, '{JOGADOR_1}, sente no colo de {JOGADOR_2} por 2 rodadas inteiras (com consentimento) ou vire 2 doses.'],
    ['sem_filtro', 2, 'Troque a camiseta ou blusa com {JOGADOR_2} por 3 rodadas (se ambos toparem) ou ambos bebem 2 goles.'],
    ['sem_filtro', 2, '{JOGADOR_1}, dê um beijo lento no pescoço de {JOGADOR_2} (com consentimento) ou pague +2 penalidades + 2 goles.'],
    ['sem_filtro', 2, 'Beijo na boca ou Selinho: {JOGADOR_1} escolhe quem quer convidar na roda — se rolar, ambos ganham +1 desafio!'],
    ['sem_filtro', 2, '{JOGADOR_1}, tire uma peça opcional de roupa ou acessório (jaqueta, sapato, cinto, relógio) e entregue para {JOGADOR_2} guardar por 3 rodadas.'],
    ['sem_filtro', 2, 'Sente no colo de {JOGADOR_2} e dê 1 gole da bebida diretamente na boca dele(a) sem derramar.'],
    ['sem_filtro', 2, '{JOGADOR_1}, faça 15 segundos de olhar fatal a menos de 10 centímetros do rosto de {JOGADOR_2}.'],
    ['sem_filtro', 2, 'Troque de roupa (pelo menos 1 peça principal) com a pessoa à sua esquerda por 2 rodadas.'],

    ['caos_extremo', 2, '{JOGADOR_1}, dê um beijo de 8 segundos em quem aceitar na roda agora — se ninguém aceitar, vira meio copo.'],
    ['caos_extremo', 2, 'Sente de frente no colo de {JOGADOR_2} com as mãos nos ombros dele(a) durante toda a próxima rodada.'],
    ['caos_extremo', 2, '{JOGADOR_1} e {JOGADOR_2}: fiquem de rostos colados por 15 segundos — quem recuar primeiro bebe 2 doses.'],
    ['caos_extremo', 2, 'Tire 2 itens opcionais (acessório, calçado, casaco ou camiseta externa) até chegar a sua próxima vez ou vire o copo.'],
    ['caos_extremo', 2, '{JOGADOR_1}, escolha duas pessoas da roda para você dar um beijo no pescoço ou bochecha de cada uma.'],
    ['caos_extremo', 2, 'Desafio do Gelo no Pescoço: {JOGADOR_2} encosta um cubo de gelo no pescoço de {JOGADOR_1} por 8 segundos sem ele(a) gritar.'],
    ['caos_extremo', 2, '{JOGADOR_1}, puxe {JOGADOR_2} pela cintura e faça a cena final de um filme romântico de 10 segundos.'],

    // +++18 Brutal (23: 8/8/7)
    ['esquenta', 3, '{JOGADOR_1}, sussurre no ouvido de {JOGADOR_2} a coisa mais safada que vier à sua cabeça agora.'],
    ['esquenta', 3, 'Faça 15 segundos de dança sensual bem perto de {JOGADOR_2} enquanto a roda escolhe a batida.'],
    ['esquenta', 3, '{JOGADOR_1}, simule com a voz o seu tom mais provocante lendo a última mensagem recebida no seu WhatsApp.'],
    ['esquenta', 3, 'Dê uma mordidinha suave no ombro ou pescoço de {JOGADOR_2} (com consentimento) ou beba 2 doses.'],
    ['esquenta', 3, '{JOGADOR_1}, descreva em 10 segundos qual é a sua cena ideal de preliminares sem gaguejar.'],
    ['esquenta', 3, 'Deixe {JOGADOR_2} passar os dedos devagar pelo seu pescoço e cabelo por 15 segundos enquanto você não pode se mexer.'],
    ['esquenta', 3, '{JOGADOR_1}, olhe para alguém da roda e diga exatamente o que faria com essa pessoa se estivessem a sós.'],
    ['esquenta', 3, 'Faça uma demonstração teatral de 5 segundos da sua cara na hora H — se ficar sem graça, bebe 2 goles.'],

    ['sem_filtro', 3, '{JOGADOR_1}, faça uma lap dance de 15 segundos no colo de {JOGADOR_2} (com consentimento) ou vire 2 doses.'],
    ['sem_filtro', 3, 'De olhos vendados, {JOGADOR_1} precisa adivinhar quem da roda deu um beijo na sua bochecha ou pescoço.'],
    ['sem_filtro', 3, '{JOGADOR_1}, escolha alguém da roda para um beijo de língua de 10 segundos (só se ambos toparem!) ou pague +2 penalidades + 2 doses.'],
    ['sem_filtro', 3, 'Passe um gole de bebida da sua boca para a boca de {JOGADOR_2} (ou beba 1 dose dupla se recusarem).'],
    ['sem_filtro', 3, '{JOGADOR_1}, dê um beijo na clavícula ou barriga de {JOGADOR_2} (com consentimento) ou tire uma peça opcional + 1 dose.'],
    ['sem_filtro', 3, 'Mande um áudio bem baixo e provocante dizendo "Tô pensando em você agora..." para um contatinho (ou vire meio copo).'],
    ['sem_filtro', 3, '{JOGADOR_1} e {JOGADOR_2} vão para o canto da sala por 15 segundos para trocar um segredo proibido ou um beijo.'],
    ['sem_filtro', 3, 'Mostre o seu histórico de curtidas ou salvos mais suspeitos do Instagram para {JOGADOR_2} julgar.'],

    ['caos_extremo', 3, 'Modo Privado: {JOGADOR_1} escolhe uma pessoa da roda para sumirem juntos por 30 segundos (sem celular e sem perguntas!).'],
    ['caos_extremo', 3, '{JOGADOR_1}, escolha quem na roda merece um beijo demorado de 15 segundos (com consentimento!) — se rolar, ambos ganham Imunidade!'],
    ['caos_extremo', 3, 'Beijo no Escuro: apaguem a luz (ou fechem os olhos) por 10 segundos; {JOGADOR_1} dá um beijo surpresa onde {JOGADOR_2} autorizar.'],
    ['caos_extremo', 3, 'Jogo da Garrafa Instantâneo: gire o celular na mesa — {JOGADOR_1} e quem a ponta apontar decidem entre beijo de 5s ou 2 doses cada.'],
    ['caos_extremo', 3, '{JOGADOR_1}, fique sem camisa/blusa externa (ou sem 2 peças opcionais) pelas próximas 3 rodadas ou vire o copo inteiro.'],
    ['caos_extremo', 3, 'Sente de frente no colo de {JOGADOR_2} por 2 rodadas trocando olhares ou beijos sempre que alguém virar uma carta +18.'],
    ['caos_extremo', 3, 'Desafio Final Brutal: {JOGADOR_2} escolhe qualquer desafio +18 consensual para {JOGADOR_1} cumprir agora — se recusar, vira o copo + 3 penalidades.']
  ]);

  // =========================================================================
  // 3. ROLETA (+114 cartas -> 180 no total)
  // =========================================================================
  appendPack('roleta', 'rx', [
    // Padrão — Esquenta (15)
    ['esquenta', 0, 'Regra do Eco: pelas próximas 2 rodadas, {JOGADOR_1} precisa repetir a última palavra de cada frase que disser.'],
    ['esquenta', 0, 'Todos que estão usando tênis agora trocam de lugar entre si.'],
    ['esquenta', 0, '{JOGADOR_1} escolhe uma palavra proibida (ex: "eu" ou "não") válida por 2 rodadas.'],
    ['esquenta', 0, 'Quem tiver a bateria do celular acima de 70% ganha +1 desafio cumprido agora!'],
    ['esquenta', 0, 'Regra do Sotaque: {JOGADOR_1} precisa falar em portunhol até a roleta girar de novo.'],
    ['esquenta', 0, '{JOGADOR_1} e {JOGADOR_2} fazem uma competição de 5 segundos de pedra-papel-tesoura; o perdedor leva +1 penalidade.'],
    ['esquenta', 0, 'Todos que nasceram no primeiro semestre do ano precisam levantar e girar 360 graus agora.'],
    ['esquenta', 0, 'Mestre da Trilha: {JOGADOR_1} escolhe a próxima música da festa imediatamente.'],
    ['esquenta', 0, 'Regra da Mão na Cabeça: o último a colocar a mão na cabeça agora ganha +1 penalidade!'],
    ['esquenta', 0, '{JOGADOR_1} precisa elogiar {JOGADOR_2} usando 3 adjetivos começando com a mesma letra.'],
    ['esquenta', 0, 'Proibido cruzar as pernas pelas próximas 2 rodadas — quem esquecer soma +1 penalidade.'],
    ['esquenta', 0, 'Todos mostram a tela de bloqueio do celular; a roda vota na mais legal (o dono ganha +1 desafio).'],
    ['esquenta', 0, 'Regra do Robô: {JOGADOR_1} só pode se mexer em movimentos robóticos até sua próxima vez.'],
    ['esquenta', 0, 'Quem for o mais alto da roda e o mais baixo da roda trocam de assento agora.'],
    ['esquenta', 0, '{JOGADOR_1} inventa uma saudação oficial da festa que todos precisam fazer antes de jogar na próxima rodada.'],

    // Padrão — Sem Filtro (15)
    ['sem_filtro', 0, 'Regra do Olho no Olho: ninguém pode desviar o olhar de quem está falando na próxima rodada.'],
    ['sem_filtro', 0, 'Todos que já deram ghosting em alguém este ano ganham +1 penalidade agora.'],
    ['sem_filtro', 0, '{JOGADOR_1} pode roubar 1 ponto de desafio de {JOGADOR_2} se vencer um duelo de encarada de 10 segundos.'],
    ['sem_filtro', 0, 'Regra do Policial do Celular: {JOGADOR_1} vigia todos — quem desbloquear o próprio celular nos próximos 5 minutos leva +2.'],
    ['sem_filtro', 0, 'Todo mundo fala o nome da última série que maratonou; quem não lembrar em 3 segundos leva +1.'],
    ['sem_filtro', 0, '{JOGADOR_1} escolhe duas pessoas para trocarem um acessório (anel, pulseira, relógio, boné) por 3 rodadas.'],
    ['sem_filtro', 0, 'Regra da Sinceridade: por 2 rodadas, ninguém pode responder "não sei" ou "talvez" — tem que escolher um lado!'],
    ['sem_filtro', 0, 'Quem tiver mais abas abertas no navegador do celular agora mostra o número e leva +1 penalidade.'],
    ['sem_filtro', 0, '{JOGADOR_1} pode dar Imunidade para OUTRA pessoa da roda (não para si mesmo) na próxima rodada.'],
    ['sem_filtro', 0, 'Regra do Dedo Apontado: quem apontar o dedo para alguém sem ser na votação leva +1 ponto.'],
    ['sem_filtro', 0, 'Todos que ainda seguem pelo menos um ex nas redes sociais somam +1 ponto agora.'],
    ['sem_filtro', 0, '{JOGADOR_1} escolhe uma pessoa para responder uma pergunta relâmpago de "Sim ou Não" sem pensar.'],
    ['sem_filtro', 0, 'Modo Rádio: sempre que alguém rir alto na próxima rodada, precisa bater palma duas vezes.'],
    ['sem_filtro', 0, 'Quem estiver usando menos cores na roupa agora ganha +1 penalidade.'],
    ['sem_filtro', 0, '{JOGADOR_1} e {JOGADOR_2} formam aliança: pelos próximos 2 turnos, se um pontuar, o outro também pontua.'],

    // Padrão — Caos Extremo (15)
    ['caos_extremo', 0, 'Vingança do Placar: o jogador em ÚLTIMO lugar (mais penalidades) escolhe quem recebe +2 pontos agora!'],
    ['caos_extremo', 0, 'Regra do Silêncio Mortal: ninguém pode falar o nome próprio de ninguém por 3 rodadas (falou = +2 penalidades).'],
    ['caos_extremo', 0, '{JOGADOR_1} pode zerar 2 penalidades suas SE aceitar mostrar a última foto tirada na câmera.'],
    ['caos_extremo', 0, 'Caos no Assento: todos giram 2 lugares no sentido horário agora — quem demorar mais leva +1.'],
    ['caos_extremo', 0, 'Duelo de Verdades: {JOGADOR_1} e {JOGADOR_2} fazem 1 pergunta pesada um para o outro; quem arregar leva +2.'],
    ['caos_extremo', 0, 'Regra do Ditador: {JOGADOR_1} cria uma lei maluca que vale até a próxima vez que ele(a) girar a roleta.'],
    ['caos_extremo', 0, 'Quem tiver o menor número de penalidades no placar agora cumpre uma prenda escolhida por {JOGADOR_1}.'],
    ['caos_extremo', 0, 'Todos colocam os celulares no centro da mesa virados para cima por 2 rodadas — quem receber notificação primeiro leva +1.'],
    ['caos_extremo', 0, 'Troca de Destino: {JOGADOR_1} pode passar sua próxima carta difícil direto para {JOGADOR_2}.'],
    ['caos_extremo', 0, 'Julgamento Relâmpago: no 3, todos apontam quem está mentindo mais hoje — o escolhido leva +2 penalidades.'],
    ['caos_extremo', 0, 'Regra da Mão Presa: {JOGADOR_1} e {JOGADOR_2} ficam com uma mão encostada na do outro por 2 rodadas.'],
    ['caos_extremo', 0, 'Aposta Tudo ou Nada: se {JOGADOR_1} cumprir o próximo desafio, zera 2 penalidades; se arregar, leva +3!'],
    ['caos_extremo', 0, 'Todos que já silenciaram o grupo de amigos que estão nesta roda somam +1 ponto agora.'],
    ['caos_extremo', 0, 'Regra do Espelho Geral: toda vez que {JOGADOR_1} tocar no rosto, todo mundo precisa tocar no rosto — o último leva +1.'],
    ['caos_extremo', 0, 'Modo Sobrevivência: pelas próximas 2 rodadas, não existe "Pular" — quem recusar leva +3 penalidades!'],

    // +18 Bebidas (23: 8/8/7)
    ['esquenta', 1, 'Brinde da Direita: todo mundo bebe 1 gole olhando para a pessoa à sua direita.'],
    ['esquenta', 1, 'Todos os jogadores que estão de camiseta ou vestido estampado bebem 1 gole agora.'],
    ['esquenta', 1, 'Regra do Copo no Ar: ninguém pode apoiar o copo na mesa na próxima rodada — apoiou, bebe 1 gole!'],
    ['esquenta', 1, '{JOGADOR_1} escolhe uma letra; quem tiver o nome começando com ela bebe 2 goles.'],
    ['esquenta', 1, 'Quem estiver usando anel, colar ou pulseira agora brinda e dá 1 gole.'],
    ['esquenta', 1, 'Todos que já tomaram café hoje bebem 1 gole; quem não tomou bebe 2.'],
    ['esquenta', 1, '{JOGADOR_1} é o Fiscal da Hidratação: manda 2 pessoas beberem 1 gole de bebida e 1 gole de água.'],
    ['esquenta', 1, 'Rodada do Gole Duplo: todos que estão sentados ao lado de {JOGADOR_1} bebem 2 goles agora.'],

    ['sem_filtro', 1, 'Cascata Reversa: {JOGADOR_1} começa bebendo e a sequência segue no sentido anti-horário.'],
    ['sem_filtro', 1, 'Regra da Palavra "Bebe": ninguém pode falar "beber", "gole" ou "dose" por 2 rodadas — quem falar toma 2 goles!'],
    ['sem_filtro', 1, '{JOGADOR_1} escolhe quem toma 3 goles agora ou revela o último contatinho com quem conversou.'],
    ['sem_filtro', 1, 'Todos que já beijaram alguém este mês bebem 1 gole; quem está na seca bebe 2 para dar sorte!'],
    ['sem_filtro', 1, 'Parceiro de Dose: {JOGADOR_1} escolhe alguém para beber junto com ele(a) sempre que levar penalidade até o fim do jogo.'],
    ['sem_filtro', 1, 'Regra do Polegar: sempre que {JOGADOR_1} encostar o polegar na mesa, o último a copiar bebe 2 goles.'],
    ['sem_filtro', 1, 'Quem tiver mais fotos na galeria do celular agora dá 2 goles.'],
    ['sem_filtro', 1, 'Todos os solteiros brindam juntos com 2 goles; os comprometidos bebem 1 gole em silêncio.'],

    ['caos_extremo', 1, 'Shot Coletivo! Toda a roda conta até 3 e vira 1 dose/gole grande ao mesmo tempo.'],
    ['caos_extremo', 1, 'Imposto do Placar: para cada 2 pontos de penalidade que você tem no placar, dê 1 gole agora (máx. 4 goles).'],
    ['caos_extremo', 1, '{JOGADOR_1} e {JOGADOR_2} fazem duelo de encarada — quem rir ou piscar primeiro vira metade do copo.'],
    ['caos_extremo', 1, 'Roleta Russa do Copo: {JOGADOR_1} fecha os olhos e aponta para a roda; quem for apontado vira 1 dose!'],
    ['caos_extremo', 1, 'Regra do Silêncio Líquido: na próxima rodada, ninguém pode falar nada — só beber 1 gole para responder "sim".'],
    ['caos_extremo', 1, 'Quem estiver com o copo quase vazio agora precisa encher e dar 2 goles de boas-vindas.'],
    ['caos_extremo', 1, 'Aposta da Noite: {JOGADOR_1} vira 1 dose agora para ganhar +1 Imunidade imediata!'],

    // ++18 Insano (23: 8/8/7)
    ['esquenta', 2, 'Regra do Coladinho: {JOGADOR_1} e {JOGADOR_2} sentam juntinhos dividindo o mesmo espaço por 2 rodadas.'],
    ['esquenta', 2, 'Beijo no Rosto em Cadeia: cada jogador dá um beijo na bochecha da pessoa à sua direita.'],
    ['esquenta', 2, '{JOGADOR_1} escolhe quem na roda recebe uma massagem nos ombros de 15 segundos feita por {JOGADOR_2}.'],
    ['esquenta', 2, 'Troca de Casaco/Camisa: {JOGADOR_1} escolhe duas pessoas da roda para trocarem uma peça externa por 3 rodadas.'],
    ['esquenta', 2, 'Olhar Intenso: {JOGADOR_1} e {JOGADOR_2} ficam se olhando a um palmo de distância por 10 segundos.'],
    ['esquenta', 2, 'Todos que estão solteiros e disponíveis na roda levantam o copo e dão uma piscadinha para quem quiserem.'],
    ['esquenta', 2, '{JOGADOR_1} dá um beijo demorado na mão de {JOGADOR_2} antes de passar a vez.'],
    ['esquenta', 2, 'Dança Relâmpago: {JOGADOR_1} puxa alguém da roda para 15 segundos de dança bem colada.'],

    ['sem_filtro', 2, 'Colo Obrigatório: {JOGADOR_1} escolhe de quem vai sentar no colo durante a próxima rodada (com consentimento) ou bebe 2 doses.'],
    ['sem_filtro', 2, 'Selinho ou Dose Dupla: {JOGADOR_1} escolhe alguém da roda — se ambos toparem rola selinho; se não, ambos bebem 2 doses.'],
    ['sem_filtro', 2, 'Troca de Peça Principal: {JOGADOR_1} e {JOGADOR_2} trocam blusa/camiseta ou casaco por 3 rodadas (ou pagam 2 doses cada).'],
    ['sem_filtro', 2, 'Beijo no Pescoço: {JOGADOR_1} escolhe quem recebe um beijo no pescoço (com consentimento) ou paga prenda + 2 goles.'],
    ['sem_filtro', 2, 'Desafio do Gole no Colo: {JOGADOR_1} senta no colo de {JOGADOR_2} enquanto bebe 2 goles.'],
    ['sem_filtro', 2, 'Regra da Piscadinha: sempre que {JOGADOR_1} piscar para {JOGADOR_2}, {JOGADOR_2} precisa soprar um beijo ou beber 1 gole.'],
    ['sem_filtro', 2, 'Strip de 1 Item: todos que perderam alguma rodada hoje tiram 1 acessório ou peça opcional por 2 rodadas.'],
    ['sem_filtro', 2, 'Quase Beijo Coletivo: {JOGADOR_1} escolhe uma dupla da roda para ficar a 2 dedos de distância por 10 segundos.'],

    ['caos_extremo', 2, 'Beijo de 5 Segundos: {JOGADOR_1} propõe para alguém da roda — se aceitarem, ganham +2 desafios; se não, bebem 2 doses.'],
    ['caos_extremo', 2, 'Frente a Frente: {JOGADOR_1} senta de frente no colo de {JOGADOR_2} durante toda a próxima rodada.'],
    ['caos_extremo', 2, 'Troca-Troca Geral: duas duplas escolhidas por {JOGADOR_1} trocam uma peça de roupa entre si por 2 rodadas.'],
    ['caos_extremo', 2, 'Beijo Surpresa no Pescoço: {JOGADOR_1} fecha os olhos e {JOGADOR_2} decide se dá um beijo no rosto, pescoço ou mão.'],
    ['caos_extremo', 2, 'Mão Boba? Não, Mão Colada! {JOGADOR_1} e {JOGADOR_2} ficam de mãos entrelaçadas pelas próximas 3 rodadas.'],
    ['caos_extremo', 2, 'Cupido Sem Freio: {JOGADOR_1} escolhe duas pessoas que têm que dançar coladinho ou dar um selinho (se toparem!).'],
    ['caos_extremo', 2, 'Ou Beija ou Vira: {JOGADOR_1} escolhe o alvo — um selinho consensual ou os dois viram o copo inteiro.'],

    // +++18 Brutal (23: 8/8/7)
    ['esquenta', 3, 'Confissão +18 Coletiva: todos que já mandaram nudes bebem 2 goles agora.'],
    ['esquenta', 3, 'Sussurro Proibido: {JOGADOR_1} fala uma frase bem quente no ouvido de {JOGADOR_2} — proibido contar o que foi dito!'],
    ['esquenta', 3, 'Todos que já foram a um motel este ano brindam e dão 2 goles juntos.'],
    ['esquenta', 3, 'Regra do Duplo Sentido: na próxima rodada, {JOGADOR_1} precisa responder tudo em tom sedutor.'],
    ['esquenta', 3, 'Quem já teve uma noite inesquecível com alguém que conheceu no mesmo dia bebe 1 dose.'],
    ['esquenta', 3, '{JOGADOR_1} escolhe quem na roda tem que revelar a hora mais louca em que já transou (ou beber 2 goles).'],
    ['esquenta', 3, 'Todos que já usaram aplicativo de namoro para encontro casual de madrugada bebem 1 gole.'],
    ['esquenta', 3, 'Gelo no Corpo: {JOGADOR_1} passa um cubo de gelo no braço ou pescoço de {JOGADOR_2} por 10 segundos.'],

    ['sem_filtro', 3, 'Lap Dance Relâmpago: {JOGADOR_1} faz 12 segundos de dança sensual para {JOGADOR_2} (com consentimento) ou vira 2 doses.'],
    ['sem_filtro', 3, 'Verdade Brutal em Dupla: {JOGADOR_1} e {JOGADOR_2} respondem juntos qual é a maior fantasia de cada um.'],
    ['sem_filtro', 3, 'Beijo de Língua ou Copo Seco: {JOGADOR_1} propõe para quem quiser na roda — só vale com consentimento!'],
    ['sem_filtro', 3, 'Todos que já transaram em carro, praia ou lugar público bebem 2 goles agora.'],
    ['sem_filtro', 3, 'Mordidinha na Orelha: {JOGADOR_1} dá uma mordidinha leve na orelha ou pescoço de {JOGADOR_2} (se ambos toparem) ou ambos bebem 2 goles.'],
    ['sem_filtro', 3, 'Regra do Segredo Íntimo: quem errar ou arregar na próxima rodada responde uma pergunta +18 escolhida pela roda.'],
    ['sem_filtro', 3, 'Beijo às Cegas: {JOGADOR_1} fecha os olhos e adivinha quem o beijou no rosto/pescoço — se errar, vira 2 doses!'],
    ['sem_filtro', 3, 'Troca de Olhar no Colo: {JOGADOR_1} e {JOGADOR_2} ficam no mesmo assento até o próximo giro da roleta.'],

    ['caos_extremo', 3, '20 Segundos no Canto: {JOGADOR_1} escolhe uma pessoa da roda para saírem da vista de todos por 20 segundos.'],
    ['caos_extremo', 3, 'Strip Voluntário Brutal: quem perder o jokenpô entre {JOGADOR_1} e {JOGADOR_2} tira 1 peça opcional de roupa ou vira o copo inteiro.'],
    ['caos_extremo', 3, 'Beijo de 10 Segundos: {JOGADOR_1} e quem aceitar na roda dão um beijo de 10s e ambos zeram todas as penalidades do placar!'],
    ['caos_extremo', 3, 'Todos os jogadores que já ficaram com alguém desta roda (ou quiseram muito) viram 1 dose agora sem falar quem!'],
    ['caos_extremo', 3, 'Mestre do Caos +18: {JOGADOR_1} pode criar qualquer desafio +18 consensual para {JOGADOR_2} — se recusar, vira 2 doses + 2 penalidades.'],
    ['caos_extremo', 3, 'Beijo no Ponto Escolhido: {JOGADOR_2} escolhe um lugar seguro (pescoço, clavícula, ombro, barriga ou mão) para {JOGADOR_1} beijar.'],
    ['caos_extremo', 3, 'Rodada Sem Freio: pelos próximos 2 turnos, qualquer pessoa que arregar paga +3 penalidades e vira o copo!']
  ]);

  // =========================================================================
  // 4. EU NUNCA (+114 cartas -> 180 no total)
  // =========================================================================
  appendPack('eu_nunca', 'enx', [
    // Padrão — Esquenta (15)
    ['esquenta', 0, 'Eu nunca entrei num banheiro errado por distração e saí fingindo naturalidade.'],
    ['esquenta', 0, 'Eu nunca mandei um áudio gigantesco e ouvi ele inteiro depois porque gostei da minha própria voz.'],
    ['esquenta', 0, 'Eu nunca dei tchau de volta para alguém que na verdade estava acenando para quem estava atrás de mim.'],
    ['esquenta', 0, 'Eu nunca deixei uma mensagem sem responder por dias porque respondi só na minha cabeça.'],
    ['esquenta', 0, 'Eu nunca fingi que estava concentrado(a) no celular para escapar de uma conversa chata.'],
    ['esquenta', 0, 'Eu nunca dormi no transporte público e passei do ponto.'],
    ['esquenta', 0, 'Eu nunca fiz amizade com o cachorro ou gato da festa e ignorei os humanos.'],
    ['esquenta', 0, 'Eu nunca abri a geladeira 5 vezes seguidas esperando aparecer comida nova.'],
    ['esquenta', 0, 'Eu nunca ensaiei uma discussão inteira no chuveiro contra alguém que nem estava lá.'],
    ['esquenta', 0, 'Eu nunca menti dizendo que "li e concordo com os termos" sem ler uma única palavra.'],
    ['esquenta', 0, 'Eu nunca saí de casa achando que estava lindo(a) e só percebi depois que a roupa estava do avesso ou manchada.'],
    ['esquenta', 0, 'Eu nunca fingi que sabia cantar uma música em inglês inventando palavras no meio.'],
    ['esquenta', 0, 'Eu nunca disse "vamos marcar sim!" sabendo 100% que nunca ia marcar.'],
    ['esquenta', 0, 'Eu nunca comprei algo caro na internet de madrugada e me arrependi ao acordar.'],
    ['esquenta', 0, 'Eu nunca troquei o nome de alguém que conheço há anos na hora de chamar a pessoa.'],

    // Padrão — Sem Filtro (15)
    ['sem_filtro', 0, 'Eu nunca dei em cima de alguém só para ganhar atenção ou bebida grátis.'],
    ['sem_filtro', 0, 'Eu nunca fingi que esqueci o celular em casa para não responder alguém específico.'],
    ['sem_filtro', 0, 'Eu nunca entrei no perfil do novo namorado(a) do meu ex para comparar comigo.'],
    ['sem_filtro', 0, 'Eu nunca tirei print de uma conversa e mandei sem querer no próprio chat da pessoa.'],
    ['sem_filtro', 0, 'Eu nunca fui embora de uma festa sem me despedir de absolutamente ninguém.'],
    ['sem_filtro', 0, 'Eu nunca menti sobre minha idade ou profissão para impressionar alguém num rolê.'],
    ['sem_filtro', 0, 'Eu nunca guardei uma foto antiga de ex escondida numa pasta secreta.'],
    ['sem_filtro', 0, 'Eu nunca bloqueei alguém, desbloqueei 2 horas depois só para olhar e bloqueei de novo.'],
    ['sem_filtro', 0, 'Eu nunca falei mal de um ex para os amigos e voltei com a pessoa no mesmo fim de semana.'],
    ['sem_filtro', 0, 'Eu nunca dei "curtir" sem querer nos stories de alguém que eu nem sigo.'],
    ['sem_filtro', 0, 'Eu nunca fiquei com ciúme de alguém com quem eu nem tinha nada sério.'],
    ['sem_filtro', 0, 'Eu nunca inventei um drama pequeno só para ver se a pessoa se importava comigo.'],
    ['sem_filtro', 0, 'Eu nunca saí com alguém só porque estava entediado(a) em casa no sábado à noite.'],
    ['sem_filtro', 0, 'Eu nunca usei o famoso "não vi sua mensagem" depois de ler tudo pela notificação.'],
    ['sem_filtro', 0, 'Eu nunca me arrependi de contar um segredo meu para um amigo que não sabe guardar nada.'],

    // Padrão — Caos Extremo (15)
    ['caos_extremo', 0, 'Eu nunca saí com duas pessoas diferentes no mesmo fim de semana escondendo de ambas.'],
    ['caos_extremo', 0, 'Eu nunca descobri uma senha de celular ou rede social de alguém e olhei sem permissão.'],
    ['caos_extremo', 0, 'Eu nunca dei um fora cruel em alguém e depois tentei voltar atrás quando vi a pessoa feliz.'],
    ['caos_extremo', 0, 'Eu nunca entrei de penetra numa festa ou evento onde eu não conhecia ninguém.'],
    ['caos_extremo', 0, 'Eu nunca inventei uma mentira tão grande que precisei sustentar ela por meses.'],
    ['caos_extremo', 0, 'Eu nunca estraguei uma surpresa ou segredo de propósito só para ver a reação.'],
    ['caos_extremo', 0, 'Eu nunca fiquei com alguém só para fazer vingança ou provocar outra pessoa.'],
    ['caos_extremo', 0, 'Eu nunca desapareci da vida de alguém que gostava muito de mim sem dar explicação.'],
    ['caos_extremo', 0, 'Eu nunca briguei feio em público por causa de ciúme ou fofoca.'],
    ['caos_extremo', 0, 'Eu nunca menti olhando direto nos olhos de alguém desta roda.'],
    ['caos_extremo', 0, 'Eu nunca mandei mensagem para alguém comprometido(a) torcendo para dar brecha.'],
    ['caos_extremo', 0, 'Eu nunca criei confusão num grupo de WhatsApp e saí do grupo logo depois.'],
    ['caos_extremo', 0, 'Eu nunca fingi gostar de um amigo do meu par quando na verdade não suportava a pessoa.'],
    ['caos_extremo', 0, 'Eu nunca fiz um barraco memorável em bar, restaurante ou festa.'],
    ['caos_extremo', 0, 'Eu nunca guardei um segredo de alguém desta roda que ninguém mais imagina.'],

    // +18 Bebidas (23: 8/8/7)
    ['esquenta', 1, 'Eu nunca virei um copo inteiro num desafio só para não parecer fraco(a) (quem já fez: bebe 1 gole).'],
    ['esquenta', 1, 'Eu nunca fui ao banheiro da festa só para me olhar no espelho e conferir se já estava bêbado(a).'],
    ['esquenta', 1, 'Eu nunca abracei um desconhecido no bar como se fosse meu melhor amigo de infância.'],
    ['esquenta', 1, 'Eu nunca pedi "só um golinho" do drink de alguém e bebi metade do copo.'],
    ['esquenta', 1, 'Eu nunca falei que não ia beber nada no rolê e fui o primeiro a encher o copo.'],
    ['esquenta', 1, 'Eu nunca tomei um shot fazendo a careta mais feia da história.'],
    ['esquenta', 1, 'Eu nunca derrubei bebida na roupa de outra pessoa sem querer na balada.'],
    ['esquenta', 1, 'Eu nunca fiz um brinde solene para um motivo completamente idiota.'],

    ['sem_filtro', 1, 'Eu nunca fiz compras online ou pix aleatório depois de beber demais (quem já fez: bebe 2 goles).'],
    ['sem_filtro', 1, 'Eu nunca dormi de roupa e sapato depois de voltar de uma festa.'],
    ['sem_filtro', 1, 'Eu nunca falei uma verdade pesada na cara de alguém só por coragem líquida.'],
    ['sem_filtro', 1, 'Eu nunca acordei com uma foto ou vídeo no meu celular que eu não lembro de ter gravado.'],
    ['sem_filtro', 1, 'Eu nunca misturei cerveja, destilado e energético na mesma noite e paguei caro no domingo.'],
    ['sem_filtro', 1, 'Eu nunca chorei ouvindo sertanejo ou pagode depois de beber.'],
    ['sem_filtro', 1, 'Eu nunca fiz amizade com o motorista do Uber contando a história da minha vida inteira bêbado(a).'],
    ['sem_filtro', 1, 'Eu nunca prometi parar de beber num domingo de ressaca e bebi de novo na quinta-feira.'],

    ['caos_extremo', 1, 'Eu nunca perdi a noção de como cheguei em casa e precisei checar o histórico do Uber (bebe 2 goles).'],
    ['caos_extremo', 1, 'Eu nunca vomitei em um lugar extremamente inapropriado depois de passar do limite.'],
    ['caos_extremo', 1, 'Eu nunca bebi tanto num esquenta que nem consegui entrar na festa principal.'],
    ['caos_extremo', 1, 'Eu nunca mandei mensagem para o chefe, professor ou sogro(a) alterado(a) de madrugada.'],
    ['caos_extremo', 1, 'Eu nunca acordei numa casa que eu não reconhecia nos primeiros 5 segundos.'],
    ['caos_extremo', 1, 'Eu nunca apostei dinheiro ou prenda pesada bêbado(a) e perdi feio.'],
    ['caos_extremo', 1, 'Eu nunca bebi água da torneira desesperado(a) às 5h da manhã tentando salvar minha vida.'],

    // ++18 Insano (23: 8/8/7)
    ['esquenta', 2, 'Eu nunca fiquei olhando para a boca de alguém durante uma conversa inteira pensando em beijar.'],
    ['esquenta', 2, 'Eu nunca dancei tão colado(a) com alguém na festa que todo mundo achou que éramos casal.'],
    ['esquenta', 2, 'Eu nunca dei um beijo no pescoço que arrepiou a pessoa inteira.'],
    ['esquenta', 2, 'Eu nunca puxei alguém pela cintura de surpresa para dar um beijo.'],
    ['esquenta', 2, 'Eu nunca fiquei de mãos dadas ou no colo de alguém só pelo clima da festa.'],
    ['esquenta', 2, 'Eu nunca troquei de camisa ou casaco com alguém depois de um rolê.'],
    ['esquenta', 2, 'Eu nunca dei um selinho num amigo(a) por causa de brincadeira ou aposta.'],
    ['esquenta', 2, 'Eu nunca recebi uma cantada no ouvido que me deixou sem palavras.'],

    ['sem_filtro', 2, 'Eu nunca beijei alguém menos de 5 minutos depois de conhecer a pessoa.'],
    ['sem_filtro', 2, 'Eu nunca fiquei com mais de 4 pessoas diferentes na mesma balada ou carnaval.'],
    ['sem_filtro', 2, 'Eu nunca fui para o fundo do carro, escada ou canto escuro só para ficar com alguém.'],
    ['sem_filtro', 2, 'Eu nunca beijei alguém e depois descobri que a pessoa era comprometida.'],
    ['sem_filtro', 2, 'Eu nunca tirei a camisa ou parte da roupa num jogo de bebida ou desafio.'],
    ['sem_filtro', 2, 'Eu nunca deixei alguém sentar no meu colo durante uma viagem de carro ou festa cheia.'],
    ['sem_filtro', 2, 'Eu nunca fiquei com alguém só para esquecer outra pessoa na mesma noite.'],
    ['sem_filtro', 2, 'Eu nunca dei um beijo tão intenso na frente dos amigos que todo mundo ficou constrangido.'],

    ['caos_extremo', 2, 'Eu nunca beijei duas pessoas do mesmo grupo de amigos na mesma semana.'],
    ['caos_extremo', 2, 'Eu nunca fiquei com irmão, irmã ou primo(a) de um amigo próximo.'],
    ['caos_extremo', 2, 'Eu nunca fui flagrado(a) aos beijos num lugar onde absolutamente não podia estar.'],
    ['caos_extremo', 2, 'Eu nunca participei de um beijo triplo (ou quase participei).'],
    ['caos_extremo', 2, 'Eu nunca saí da casa de alguém de madrugada carregando o sapato na mão para não fazer barulho.'],
    ['caos_extremo', 2, 'Eu nunca fiquei com alguém da faculdade ou trabalho dentro do próprio prédio.'],
    ['caos_extremo', 2, 'Eu nunca beijei um ex depois de jurar para toda a roda que nunca mais encostaria na pessoa.'],

    // +++18 Brutal (23: 8/8/7)
    ['esquenta', 3, 'Eu nunca fiz sexo no primeiro encontro sem planejar nada.'],
    ['esquenta', 3, 'Eu nunca mandei uma mensagem de "tô sozinho(a) em casa" com segundas intenções óbvias.'],
    ['esquenta', 3, 'Eu nunca tirei a roupa inteira para nadar numa piscina ou praia à noite.'],
    ['esquenta', 3, 'Eu nunca li ou assisti conteúdo +18 para pegar ideias novas.'],
    ['esquenta', 3, 'Eu nunca fiquei com alguém só porque a química sexual era absurda.'],
    ['esquenta', 3, 'Eu nunca fiz uma playlist específica só para a hora H.'],
    ['esquenta', 3, 'Eu nunca dei ou recebi uma massagem que acabou virando outra coisa.'],
    ['esquenta', 3, 'Eu nunca fiquei sem dormir a noite inteira por motivos muito bons entre quatro paredes.'],

    ['sem_filtro', 3, 'Eu nunca fiz sexo dentro de um carro estacionado com gente passando perto.'],
    ['sem_filtro', 3, 'Eu nunca fui a um motel no meio da tarde em dia de semana.'],
    ['sem_filtro', 3, 'Eu nunca fiz ou recebi uma dança sensual particular (lap dance).'],
    ['sem_filtro', 3, 'Eu nunca usei gelo, chantilly, mel ou algo da cozinha na hora H.'],
    ['sem_filtro', 3, 'Eu nunca fiz sexo no chuveiro e quase escorreguei feio.'],
    ['sem_filtro', 3, 'Eu nunca mandei um áudio bem quente ou gemendo de propósito para provocar alguém.'],
    ['sem_filtro', 3, 'Eu nunca acordei sem saber onde estava minha roupa íntima no quarto de alguém.'],
    ['sem_filtro', 3, 'Eu nunca fiz sexo com a janela aberta ou cortina aberta correndo risco de alguém ver.'],

    ['caos_extremo', 3, 'Eu nunca transei na casa de um amigo durante uma festa enquanto o pessoal estava na sala.'],
    ['caos_extremo', 3, 'Eu nunca fiz sexo em banheiro de balada, bar ou restaurante.'],
    ['caos_extremo', 3, 'Eu nunca gravei um vídeo +18 meu com alguém (e apaguei depois... ou não).'],
    ['caos_extremo', 3, 'Eu nunca transei com duas pessoas diferentes no intervalo de 24 horas.'],
    ['caos_extremo', 3, 'Eu nunca realizei um fetiche que eu tinha vergonha de pedir em voz alta.'],
    ['caos_extremo', 3, 'Eu nunca quebrei uma cama, cadeira ou móvel durante a hora H.'],
    ['caos_extremo', 3, 'Eu nunca saí escondido(a) de um quarto porque alguém da casa chegou mais cedo do que devia.']
  ]);

  // =========================================================================
  // 5. QUEM É MAIS PROVÁVEL (+114 cartas -> 180 no total)
  // =========================================================================
  appendPack('mais_provavel', 'mpx', [
    // Padrão — Esquenta (15)
    ['esquenta', 0, 'Quem é mais provável de esquecer o próprio celular na geladeira?', 'Abrir o app de fotos e mostrar o último meme salvo.'],
    ['esquenta', 0, 'Quem é mais provável de adotar 5 cachorros num único fim de semana?', 'Imitar um cachorro pedindo petisco por 8 segundos.'],
    ['esquenta', 0, 'Quem é mais provável de queimar até água fervendo na cozinha?', 'Inventar em 10 segundos a receita de um prato gourmet absurdo.'],
    ['esquenta', 0, 'Quem é mais provável de chorar assistindo propaganda de margarina ou desenho animado?', 'Fazer uma cara de choro dramático de novela por 5 segundos.'],
    ['esquenta', 0, 'Quem é mais provável de clicar num golpe óbvio de internet achando que ganhou um prêmio?', 'Ler uma frase escolhida por {JOGADOR_1} como se fosse locutor de telemarketing.'],
    ['esquenta', 0, 'Quem é mais provável de cantar errado o refrão com 100% de confiança?', 'Cantar 10 segundos de qualquer música inventando a letra na hora.'],
    ['esquenta', 0, 'Quem é mais provável de se perder usando o GPS a pé?', 'Girar 3 vezes no lugar e apontar onde fica o norte.'],
    ['esquenta', 0, 'Quem é mais provável de rir num momento completamente sério?', 'Ficar 15 segundos olhando sério para {JOGADOR_2} sem rir.'],
    ['esquenta', 0, 'Quem é mais provável de sobreviver só de miojo e café por uma semana?', 'Fazer um discurso apaixonado de 10 segundos defendendo miojo.'],
    ['esquenta', 0, 'Quem é mais provável de marcar academia na segunda e cancelar na terça?', 'Fazer 5 flexões ou 10 agachamentos agora mesmo.'],
    ['esquenta', 0, 'Quem é mais provável de mandar um áudio de 5 minutos para responder "ok"?', 'Explicar o que comeu hoje usando no mínimo 30 segundos dramáticos.'],
    ['esquenta', 0, 'Quem é mais provável de aparecer na TV no fundo de uma reportagem fazendo careta?', 'Fazer sua melhor pose de entrevista ao vivo agora.'],
    ['esquenta', 0, 'Quem é mais provável de ficar rico(a) vendendo alguma ideia completamente maluca?', 'Tentar vender um guardanapo ou tampinha para a roda por 500 reais.'],
    ['esquenta', 0, 'Quem é mais provável de levar 2 horas para escolher um filme e dormir nos primeiros 10 minutos?', 'Recomendar um filme em 5 segundos fazendo a voz do trailer.'],
    ['esquenta', 0, 'Quem é mais provável de tropeçar no próprio pé andando em linha reta?', 'Andar em linha reta equilibrando um objeto na palma da mão.'],

    // Padrão — Sem Filtro (15)
    ['sem_filtro', 0, 'Quem é mais provável de se apaixonar pelo(a) atendente que só foi educado(a)?', 'Fazer uma cantada de padaria para {JOGADOR_2}.'],
    ['sem_filtro', 0, 'Quem é mais provável de stalkear o ex usando o celular de um amigo?', 'Confessar qual foi a última pessoa que pesquisou no Instagram.'],
    ['sem_filtro', 0, 'Quem é mais provável de ignorar todas as red flags porque a pessoa é bonita?', 'Citar 2 red flags que você já ignorou na vida real.'],
    ['sem_filtro', 0, 'Quem é mais provável de fazer um textão de despedida e apagar antes de enviar?', 'Improvisar uma frase de textão dramático olhando para o celular.'],
    ['sem_filtro', 0, 'Quem é mais provável de dar um fora em alguém e se arrepender 1 mês depois?', 'Dizer qual qualidade mais faz você se arrepender de perder alguém.'],
    ['sem_filtro', 0, 'Quem é mais provável de mentir dizendo "tô quase pronto(a)" ainda de pijama?', 'Mostrar o último alarme configurado no celular.'],
    ['sem_filtro', 0, 'Quem é mais provável de entrar numa fofoca só para descobrir o final e espalhar?', 'Contar um fato curioso sobre você que quase ninguém da roda sabe.'],
    ['sem_filtro', 0, 'Quem é mais provável de postar indireta nos stories achando que ninguém vai perceber?', 'Criar uma indireta bem brega em voz alta para a roda.'],
    ['sem_filtro', 0, 'Quem é mais provável de sumir do grupo dos amigos quando começa a namorar?', 'Prometer solenemente com a mão no peito que nunca vai abandonar a roda.'],
    ['sem_filtro', 0, 'Quem é mais provável de ter um crush secreto em alguém e nunca tomar atitude?', 'Falar a primeira letra do nome do último crush que teve.'],
    ['sem_filtro', 0, 'Quem é mais provável de discutir com um estranho nos comentários da internet?', 'Defender uma opinião absurda (ex: pizza de banana é a melhor) por 15 segundos.'],
    ['sem_filtro', 0, 'Quem é mais provável de aceitar um convite só pela comida grátis?', 'Dizer qual comida faria você atravessar a cidade agora.'],
    ['sem_filtro', 0, 'Quem é mais provável de esquecer o nome do contatinho no meio do encontro?', 'Falar o nome completo de todos os jogadores desta roda sem errar.'],
    ['sem_filtro', 0, 'Quem é mais provável de guardar print de 2021 só para usar numa discussão futura?', 'Mostrar quantas fotos tem no total na galeria do celular.'],
    ['sem_filtro', 0, 'Quem é mais provável de cancelar viagem em cima da hora por preguiça?', 'Inventar a melhor desculpa do mundo para furar um casamento.'],

    // Padrão — Caos Extremo (15)
    ['caos_extremo', 0, 'Quem é mais provável de virar assunto principal do grupo paralelo dos amigos?', 'Responder uma pergunta aberta de {JOGADOR_1} sem enrolar.'],
    ['caos_extremo', 0, 'Quem é mais provável de começar uma discussão política ou polêmica no jantar de família?', 'Dar uma opinião impopular sua agora mesmo.'],
    ['caos_extremo', 0, 'Quem é mais provável de pedir demissão num surto de segunda-feira?', 'Encenar um pedido de demissão cinematográfico de 10 segundos.'],
    ['caos_extremo', 0, 'Quem é mais provável de namorar escondido por 6 meses sem contar para ninguém da roda?', 'Confessar se já escondeu um romance dos amigos.'],
    ['caos_extremo', 0, 'Quem é mais provável de ser banido(a) de um aplicativo de namoro?', 'Improvisar a pior bio de Tinder possível em 10 segundos.'],
    ['caos_extremo', 0, 'Quem é mais provável de fugir de um encontro pela janela do banheiro?', 'Fazer cara de pânico e narrar como escaparia de um encontro péssimo.'],
    ['caos_extremo', 0, 'Quem é mais provável de namorar o ex de um conhecido e fingir naturalidade?', 'Responder sim ou não: você perdoaria um amigo que fizesse isso?'],
    ['caos_extremo', 0, 'Quem é mais provável de vazar um print no grupo errado?', 'Deixar {JOGADOR_2} escolher um emoji para você mandar no grupo de amigos.'],
    ['caos_extremo', 0, 'Quem é mais provável de ter um segredo que deixaria os pais de cabelo em pé?', 'Contar a versão "censurada" de uma loucura que seus pais não sabem.'],
    ['caos_extremo', 0, 'Quem é mais provável de entrar num reality show e ser eliminado(a) na primeira semana por barraco?', 'Fazer seu discurso de 10 segundos no paredão pedindo para ficar.'],
    ['caos_extremo', 0, 'Quem é mais provável de gastar o limite inteiro do cartão numa única noite de festa?', 'Mostrar a última compra aleatória que fez (sem mostrar valor).'],
    ['caos_extremo', 0, 'Quem é mais provável de trair um segredo depois de jurar de pé junto?', 'Ficar sem falar nada até a próxima carta ser virada.'],
    ['caos_extremo', 0, 'Quem é mais provável de voltar de uma viagem com uma tatuagem feita no impulso?', 'Desenhar no ar a tatuagem mais ridícula que você faria numa aposta.'],
    ['caos_extremo', 0, 'Quem é mais provável de dar ghosting em alguém que acabou de apresentar para os amigos?', 'Falar qual foi o pior motivo pelo qual já deu vácuo em alguém.'],
    ['caos_extremo', 0, 'Quem é mais provável de ser o verdadeiro vilão disfarçado de anjo desta roda?', 'Fazer uma risada maligna convincente por 5 segundos.'],

    // +18 Bebidas (23: 8/8/7)
    ['esquenta', 1, 'Quem é mais provável de pedir um drink bonito só para tirar foto e não aguentar beber?', 'Tome 2 goles do seu copo fazendo pose para foto.'],
    ['esquenta', 1, 'Quem é mais provável de virar sommelier de cerveja barata no meio da festa?', 'Dê 1 gole e faça uma avaliação chique de sommelier da sua bebida.'],
    ['esquenta', 1, 'Quem é mais provável de derrubar o copo cheio na mesa antes de completar 1 hora de rolê?', 'Beba 2 goles segurando o copo com as duas mãos.'],
    ['esquenta', 1, 'Quem é mais provável de puxar o primeiro "vira-vira" da noite?', 'Dê 2 goles grandes enquanto todos contam até 3.'],
    ['esquenta', 1, 'Quem é mais provável de ficar extremamente carinhoso(a) com todo mundo quando bebe?', 'Abraçar a pessoa à direita e beber 1 gole juntos.'],
    ['esquenta', 1, 'Quem é mais provável de beber água escondido fingindo que é vodka?', 'Tome 1 gole de bebida e 1 gole de água agora.'],
    ['esquenta', 1, 'Quem é mais provável de começar a cantar alto no meio do bar depois do 2º copo?', 'Cante 5 segundos de qualquer música segurando o copo como microfone e beba 1 gole.'],
    ['esquenta', 1, 'Quem é mais provável de encher o copo dos amigos mais do que o próprio?', 'Escolha 2 pessoas para beberem 1 gole junto com você.'],

    ['sem_filtro', 1, 'Quem é mais provável de fazer amizade com o segurança da balada depois de beber?', 'Beba 2 goles fazendo cara de VIP entrando na festa.'],
    ['sem_filtro', 1, 'Quem é mais provável de ligar para alguém às 4h da manhã só para falar besteira?', 'Vire 2 goles e confesse para quem já ligou bêbado(a).'],
    ['sem_filtro', 1, 'Quem é mais provável de pedir um combo inteiro de bebida sem dividir a conta direito?', 'Beba 1 dose e faça um brinde à pessoa mais próxima.'],
    ['sem_filtro', 1, 'Quem é mais provável de jurar que consegue andar em linha reta já totalmente tonto(a)?', 'Dê 3 passos em linha reta e beba 2 goles no final.'],
    ['sem_filtro', 1, 'Quem é mais provável de misturar 4 bebidas diferentes no mesmo copo?', 'Deixe {JOGADOR_2} escolher quantos goles (1 a 3) você toma agora.'],
    ['sem_filtro', 1, 'Quem é mais provável de mandar um "sdds" bêbado(a) e apagar antes da pessoa ler?', 'Tome 2 goles sem fazer careta.'],
    ['sem_filtro', 1, 'Quem é mais provável de passar a noite inteira dizendo "só mais essa e eu vou"?', 'Tome 1 dose de saideira simbólica agora.'],
    ['sem_filtro', 1, 'Quem é mais provável de acordar com a maior sede do planeta amanhã?', 'Beba 2 goles de braços cruzados com {JOGADOR_1}.'],

    ['caos_extremo', 1, 'Quem é mais provável de precisar ser carregado(a) pelos amigos no fim da noite?', 'Vire 1 dose dupla ou 3 goles grandes agora.'],
    ['caos_extremo', 1, 'Quem é mais provável de perder o RG, cartão e dignidade na mesma noite de open bar?', 'Beba 2 goles sem usar as mãos (com ajuda de {JOGADOR_2}).'],
    ['caos_extremo', 1, 'Quem é mais provável de falar um segredo proibido no microfone se beber demais?', 'Conte um segredo leve agora ou vire metade do copo.'],
    ['caos_extremo', 1, 'Quem é mais provável de dar PT em festa de família ou casamento open bar?', 'Vire 1 dose olhando seriamente para toda a roda.'],
    ['caos_extremo', 1, 'Quem é mais provável de desafiar alguém mais forte para queda de braço bêbado(a)?', 'Jogue par ou ímpar com {JOGADOR_1}: quem perder bebe 2 doses.'],
    ['caos_extremo', 1, 'Quem é mais provável de ir trabalhar direto da balada sem dormir?', 'Beba 2 goles e faça um brinde aos sobreviventes.'],
    ['caos_extremo', 1, 'Quem é mais provável de beber o resto do copo esquecido na mesa sem saber de quem é?', 'Vire o resto do próprio copo agora (ou tome 3 goles grandes).'],

    // ++18 Insano (23: 8/8/7)
    ['esquenta', 2, 'Quem é mais provável de flertar só com o olhar e conseguir o que quer?', 'Sustente um olhar fatal de 10 segundos com {JOGADOR_2}.'],
    ['esquenta', 2, 'Quem é mais provável de ser o(a) mais difícil de resistir quando está perfumado(a)?', 'Deixe a pessoa à sua direita sentir o seu perfume no pescoço/pulso.'],
    ['esquenta', 2, 'Quem é mais provável de puxar alguém pela cintura na pista sem nem perguntar o nome?', 'Dance coladinho(a) 10 segundos com quem aceitar na roda.'],
    ['esquenta', 2, 'Quem é mais provável de dar o melhor abraço apertado da festa?', 'Dê um abraço de 10 segundos em {JOGADOR_1}.'],
    ['esquenta', 2, 'Quem é mais provável de deixar uma marca de batom ou chupão sem querer?', 'Dê um beijo demorado no rosto ou na mão de quem você escolher.'],
    ['esquenta', 2, 'Quem é mais provável de fazer ciúme no ex beijando alguém na frente dele(a)?', 'Pisque lentamente para a pessoa que você acha mais bonita da roda.'],
    ['esquenta', 2, 'Quem é mais provável de aceitar trocar de casaco ou camisa no meio da festa?', 'Troque uma peça ou acessório com {JOGADOR_2} por 2 rodadas.'],
    ['esquenta', 2, 'Quem é mais provável de receber mais cantadas numa única noite?', 'Mande a sua melhor cantada olhando nos olhos de {JOGADOR_1}.'],

    ['sem_filtro', 2, 'Quem é mais provável de sentar no colo de alguém da festa para conversar mais de perto?', 'Sente no colo de {JOGADOR_1} por 1 rodada (se ambos toparem) ou beba 2 doses.'],
    ['sem_filtro', 2, 'Quem é mais provável de beijar alguém desta roda antes de o ano acabar?', 'Faça o desafio do quase beijo (10 segundos bem de perto) com {JOGADOR_2}.'],
    ['sem_filtro', 2, 'Quem é mais provável de tirar a camiseta/blusa no meio do rolê por causa de calor ou aposta?', 'Tire uma peça opcional ou acessório por 3 rodadas.'],
    ['sem_filtro', 2, 'Quem é mais provável de dar um beijo cinematográfico na chuva ou no meio da pista?', 'Dê um beijo no pescoço ou bochecha de quem topar na roda (ou beba 2 goles).'],
    ['sem_filtro', 2, 'Quem é mais provável de ficar com alguém que jurou que era "só amizade"?', 'Confesse se já ficou com alguém que chamava de "só amigo(a)".'],
    ['sem_filtro', 2, 'Quem é mais provável de propor um selinho só para testar a química?', 'Proponha um selinho a quem quiser na roda — se não rolar, beba 2 doses.'],
    ['sem_filtro', 2, 'Quem é mais provável de sumir para o carro com um crush no meio da resenha?', 'Fique sentado(a) colado(a) com {JOGADOR_2} de braços dados por 2 rodadas.'],
    ['sem_filtro', 2, 'Quem é mais provável de ter o beijo mais perigoso desta roda?', 'Sussurre algo bem quente no ouvido da pessoa à sua esquerda.'],

    ['caos_extremo', 2, 'Quem é mais provável de beijar duas pessoas diferentes no mesmo quarto da festa?', 'Escolha alguém da roda para um selinho (com consentimento) ou vire 2 doses.'],
    ['caos_extremo', 2, 'Quem é mais provável de trocar de roupa inteira com alguém num desafio valendo nada?', 'Troque a peça superior (blusa/camisa/casaco) com {JOGADOR_2} por 2 rodadas ou beba 3 goles.'],
    ['caos_extremo', 2, 'Quem é mais provável de beijar alguém proibido só pela adrenalina?', 'Encoste a testa na de {JOGADOR_1} por 15 segundos sem rir.'],
    ['caos_extremo', 2, 'Quem é mais provável de começar um clima tão tenso que todo mundo sai da sala?', 'Sente de frente no colo de quem topar na roda por 1 rodada (ou vire meio copo).'],
    ['caos_extremo', 2, 'Quem é mais provável de voltar pra casa de manhã com a roupa de outra pessoa?', 'Use uma peça ou acessório de {JOGADOR_1} até o fim do jogo.'],
    ['caos_extremo', 2, 'Quem é mais provável de topar um jogo da garrafa versão adulta agora mesmo?', 'Gire uma garrafa/celular e dê um beijo (bochecha, pescoço ou boca, combinado!) em quem cair.'],
    ['caos_extremo', 2, 'Quem é mais provável de já ter ficado com alguém comprometido no sigilo?', 'Beba 2 doses agora ou responda uma verdade sem filtro de {JOGADOR_2}.'],

    // +++18 Brutal (23: 8/8/7)
    ['esquenta', 3, 'Quem é mais provável de ter uma playlist secreta só para a hora H?', 'Fale 1 música que você colocaria para tocar entre quatro paredes.'],
    ['esquenta', 3, 'Quem é mais provável de mandar um "tô sem roupa" só para testar a velocidade da resposta?', 'Leia essa frase em voz baixa olhando para {JOGADOR_1}.'],
    ['esquenta', 3, 'Quem é mais provável de preferir preliminares longas com muita provocação?', 'Diga em 1 palavra o que mais te excita.'],
    ['esquenta', 3, 'Quem é mais provável de fazer um strip-tease só para rir e acabar esquentando o clima?', 'Faça 8 segundos de dança sensual no meio da roda.'],
    ['esquenta', 3, 'Quem é mais provável de já ter tomado banho junto com alguém num encontro?', 'Responda sim ou não sem pensar!'],
    ['esquenta', 3, 'Quem é mais provável de falar besteira no ouvido na hora certa?', 'Sussurre uma frase picante no ouvido de {JOGADOR_2}.'],
    ['esquenta', 3, 'Quem é mais provável de ter cara de tímido(a), mas mandar em tudo na cama?', 'Responda: prefere dominar ou ser dominado(a)?'],
    ['esquenta', 3, 'Quem é mais provável de receber um convite suspeito às 3 da manhã e ir correndo?', 'Confesse qual foi o horário mais maluco em que saiu para ver um contatinho.'],

    ['sem_filtro', 3, 'Quem é mais provável de ter um vídeo ou foto íntima guardada numa pasta trancada?', 'Responda sinceramente: já apagou tudo ou ainda tem algo salvo?'],
    ['sem_filtro', 3, 'Quem é mais provável de quebrar a cama ou fazer barulho demais no motel?', 'Faça uma cara de inocente enquanto bebe 2 goles.'],
    ['sem_filtro', 3, 'Quem é mais provável de fazer uma chamada de vídeo +18 de madrugada?', 'Confesse se já fez ou se faria — ou vire 2 doses.'],
    ['sem_filtro', 3, 'Quem é mais provável de já ter usado algema, venda ou brinquedo erótico?', 'Dê uma dica de 1 palavra sobre o que mais gosta na hora H.'],
    ['sem_filtro', 3, 'Quem é mais provável de transar no primeiro encontro e nem saber o sobrenome da pessoa?', 'Responda uma pergunta +18 direta escolhida por {JOGADOR_1}.'],
    ['sem_filtro', 3, 'Quem é mais provável de quase ter sido flagrado(a) pelos pais ou colegas de casa?', 'Conte em 10 segundos o maior susto que já passou (ou beba 2 doses).'],
    ['sem_filtro', 3, 'Quem é mais provável de fazer lap dance perfeita se a música ajudar?', 'Faça 10 segundos de dança provocante para {JOGADOR_2} (com consentimento) ou vire 2 doses.'],
    ['sem_filtro', 3, 'Quem é mais provável de já ter mandado nudes para a pessoa errada (ou quase)?', 'Mostre o penúltimo emoji usado no seu teclado.'],

    ['caos_extremo', 3, 'Quem é mais provável de topar um ménage ou experiência a três?', 'Responda sem fugir: sim, não ou depende de quem?'],
    ['caos_extremo', 3, 'Quem é mais provável de já ter transado em praia, banheiro de festa ou carro?', 'Fale apenas o número de lugares inusitados onde já fez (ou vire 2 doses).'],
    ['caos_extremo', 3, 'Quem é mais provável de ter o maior histórico de loucuras +18 da roda?', 'Passe 15 segundos no canto com alguém da roda ou vire 1 dose dupla.'],
    ['caos_extremo', 3, 'Quem é mais provável de ter um fetiche tão específico que ninguém adivinharia?', 'Revele 1 fetiche leve seu ou pague +2 penalidades + 2 goles.'],
    ['caos_extremo', 3, 'Quem é mais provável de já ter transado com duas pessoas diferentes no mesmo dia?', 'Beba 2 goles se já passou perto (ou se já fez!).'],
    ['caos_extremo', 3, 'Quem é mais provável de sumir no meio da festa para um quarto vazio com alguém?', 'Escolha quem merece um beijo no pescoço (com consentimento) ou vire o copo.'],
    ['caos_extremo', 3, 'Quem é mais provável de escrever um livro proibido só com as próprias histórias?', 'Conte o título que esse livro teria e vire 1 dose.']
  ]);

  // =========================================================================
  // 6. BOMBA RELÓGIO (+114 temas -> 180 no total)
  // =========================================================================
  appendPack('bomba_relogio', 'brx', [
    // Padrão — Esquenta (15)
    ['esquenta', 0, 'Coisas que você encontra numa geladeira de quem mora sozinho'],
    ['esquenta', 0, 'Motivos para chegar atrasado na escola ou trabalho'],
    ['esquenta', 0, 'Coisas que todo mundo faz quando está no elevador com estranhos'],
    ['esquenta', 0, 'Presentes clássicos de Amigo Secreto que ninguém quer ganhar'],
    ['esquenta', 0, 'Coisas que existem na praia no domingo lotado'],
    ['esquenta', 0, 'Objetos que somem misteriosamente dentro de casa'],
    ['esquenta', 0, 'Personagens de desenho ou filme que todo mundo conhece'],
    ['esquenta', 0, 'Coisas que dão muita preguiça de fazer no domingo'],
    ['esquenta', 0, 'Itens obrigatórios para levar num acampamento'],
    ['esquenta', 0, 'Coisas que acontecem quando acaba a luz em casa'],
    ['esquenta', 0, 'Nomes de músicas de pagode ou sertanejo famosos'],
    ['esquenta', 0, 'Coisas que irritam no cinema'],
    ['esquenta', 0, 'Mentiras pequenas que todo mundo conta para a mãe'],
    ['esquenta', 0, 'Coisas que você faz enquanto espera o micro-ondas terminar'],
    ['esquenta', 0, 'Lugares ruins para ficar sem bateria no celular'],

    // Padrão — Sem Filtro (15)
    ['sem_filtro', 0, 'Coisas que entregam que a pessoa está apaixonada'],
    ['sem_filtro', 0, 'Frases clássicas de quem está dando um fora educado'],
    ['sem_filtro', 0, 'Coisas que você descobre quando vai morar junto com alguém'],
    ['sem_filtro', 0, 'Sinais de que um amigo começou a namorar e sumiu'],
    ['sem_filtro', 0, 'Coisas que dão vergonha alheia em stories do Instagram'],
    ['sem_filtro', 0, 'Desculpas para não responder uma mensagem por 3 dias'],
    ['sem_filtro', 0, 'Tipos de fotos clichês em aplicativo de namoro'],
    ['sem_filtro', 0, 'Coisas que fazem um casal discutir em viagem'],
    ['sem_filtro', 0, 'Frases que ninguém quer ouvir do(a) ex'],
    ['sem_filtro', 0, 'Coisas que você faz quando está stalkeando alguém'],
    ['sem_filtro', 0, 'Sinais de que o rolê já morreu e está na hora de ir embora'],
    ['sem_filtro', 0, 'Coisas que nunca funcionam quando você tenta impressionar o crush'],
    ['sem_filtro', 0, 'Motivos bobos pelos quais casais brigam'],
    ['sem_filtro', 0, 'Coisas que você sempre promete na virada do ano e nunca cumpre'],
    ['sem_filtro', 0, 'Tipos de pessoas em qualquer grupo de WhatsApp'],

    // Padrão — Caos Extremo (15)
    ['caos_extremo', 0, 'Coisas que você NÃO deve dizer no primeiro jantar com os sogros'],
    ['caos_extremo', 0, 'Motivos para bloquear alguém em todas as redes sociais'],
    ['caos_extremo', 0, 'Piores lugares para mandar um áudio constrangedor no volume máximo'],
    ['caos_extremo', 0, 'Coisas que você apagaria do celular antes de emprestar para alguém'],
    ['caos_extremo', 0, 'Sinais claros de que alguém está traindo ou escondendo algo'],
    ['caos_extremo', 0, 'Piores coisas para ouvir numa DR às 2 da manhã'],
    ['caos_extremo', 0, 'Coisas que você faria se ganhasse 10 milhões hoje sem contar para ninguém'],
    ['caos_extremo', 0, 'Desculpas terríveis quando te pegam mentindo na cara dura'],
    ['caos_extremo', 0, 'Coisas que estragam uma amizade de anos'],
    ['caos_extremo', 0, 'Piores situações para encontrar alguém que você bloqueou'],
    ['caos_extremo', 0, 'Coisas que acontecem numa festa quando os pais viajam'],
    ['caos_extremo', 0, 'Motivos para sair correndo de um primeiro encontro'],
    ['caos_extremo', 0, 'Coisas que nunca devem ser postadas nos Melhores Amigos'],
    ['caos_extremo', 0, 'Piores frases para ouvir antes de "precisamos conversar"'],
    ['caos_extremo', 0, 'Segredos que quase todo mundo guarda mas finge que não'],

    // +18 Bebidas (23: 8/8/7)
    ['esquenta', 1, 'Sabores de caipirinha ou batida de festa'],
    ['esquenta', 1, 'Petiscos clássicos de boteco para acompanhar bebida'],
    ['esquenta', 1, 'Coisas que você encontra num bar raiz'],
    ['esquenta', 1, 'Drinks doces que enganam e derrubam rápido'],
    ['esquenta', 1, 'Jogos de bebida famosos em festas'],
    ['esquenta', 1, 'Motivos para brindar com os amigos hoje'],
    ['esquenta', 1, 'Coisas que todo mundo perde na balada'],
    ['esquenta', 1, 'Nomes de destilados (gin, vodka, rum, cachaça...)'],

    ['sem_filtro', 1, 'Sintomas clássicos de ressaca pesada no domingo'],
    ['sem_filtro', 1, 'Coisas que você compra no iFood às 4 da manhã bêbado(a)'],
    ['sem_filtro', 1, 'Frases que você fala quando já passou do 5º copo'],
    ['sem_filtro', 1, 'Coisas que parecem uma ótima ideia bêbado(a) e péssima sóbrio(a)'],
    ['sem_filtro', 1, 'Desculpas para não beber naquela noite (que ninguém acredita)'],
    ['sem_filtro', 1, 'Tipos de bêbado que existem em toda festa (o chorão, o sumido...)'],
    ['sem_filtro', 1, 'Coisas que acontecem na fila do banheiro da balada'],
    ['sem_filtro', 1, 'Mensagens perigosas para mandar depois de beber'],

    ['caos_extremo', 1, 'Piores lugares para acordar de ressaca'],
    ['caos_extremo', 1, 'Coisas que fazem você jurar "nunca mais bebo" no dia seguinte'],
    ['caos_extremo', 1, 'Provas no seu celular de que a noite saiu totalmente do controle'],
    ['caos_extremo', 1, 'Drinks ou shots que descem queimando tudo'],
    ['caos_extremo', 1, 'Coisas que amigos bêbados fazem no caminho de volta para casa'],
    ['caos_extremo', 1, 'Motivos para ser expulso de um bar open bar'],
    ['caos_extremo', 1, 'Mentiras que você conta no trabalho quando está de ressaca'],

    // ++18 Insano (23: 8/8/7)
    ['esquenta', 2, 'Lugares perfeitos para dar um beijo de cinema'],
    ['esquenta', 2, 'Coisas que deixam o clima romântico na hora'],
    ['esquenta', 2, 'Partes do corpo onde um beijo arrepia'],
    ['esquenta', 2, 'Estilos de dança para dançar bem colado'],
    ['esquenta', 2, 'Sinais claros de que o crush quer ficar com você hoje'],
    ['esquenta', 2, 'Perfumes ou cheiros que atraem na hora'],
    ['esquenta', 2, 'Desculpas para sentar mais perto de alguém'],
    ['esquenta', 2, 'Frases boas para falar no ouvido numa festa'],

    ['sem_filtro', 2, 'Coisas que arruínam um beijo na hora'],
    ['sem_filtro', 2, 'Desculpas para esconder um chupão no pescoço'],
    ['sem_filtro', 2, 'Peças de roupa que deixam alguém irresistível'],
    ['sem_filtro', 2, 'Lugares onde todo mundo já deu um beijo escondido'],
    ['sem_filtro', 2, 'Coisas que você pensa quando alguém senta no seu colo'],
    ['sem_filtro', 2, 'Motivos para ficar com alguém numa festa sem contar aos amigos'],
    ['sem_filtro', 2, 'Sinais de que a amizade já virou clima de pegação'],
    ['sem_filtro', 2, 'Coisas para fazer quando a luz acaba numa festa cheia'],

    ['caos_extremo', 2, 'Piores pessoas para encontrar saindo de um quarto escuro'],
    ['caos_extremo', 2, 'Coisas que acontecem no banco de trás de um carro estacionado'],
    ['caos_extremo', 2, 'Piores lugares para dar um beijo e ser filmado'],
    ['caos_extremo', 2, 'Coisas que você já esqueceu na casa de um(a) ficante'],
    ['caos_extremo', 2, 'Desculpas quando alguém pergunta "por que você tá com a camisa dele(a)?"'],
    ['caos_extremo', 2, 'Motivos para dar um selinho num desafio sem pensar duas vezes'],
    ['caos_extremo', 2, 'Coisas que entregam que duas pessoas da festa acabaram de ficar'],

    // +++18 Brutal (23: 8/8/7)
    ['esquenta', 3, 'Coisas que não podem faltar numa noite a dois'],
    ['esquenta', 3, 'Palavras comuns que ficam safadas dependendo do tom de voz'],
    ['esquenta', 3, 'Músicas perfeitas para a hora H'],
    ['esquenta', 3, 'Coisas que existem no cardápio ou frigobar de motel'],
    ['esquenta', 3, 'Tipos de lingerie ou roupa íntima'],
    ['esquenta', 3, 'Sinais de que o "vamos ver Netflix" não tem nada a ver com Netflix'],
    ['esquenta', 3, 'Elogios quentes para falar no ouvido'],
    ['esquenta', 3, 'Lugares dentro de casa para sair da rotina'],

    ['sem_filtro', 3, 'Coisas que dão muito errado na hora H'],
    ['sem_filtro', 3, 'Fetiches comuns que quase todo mundo já ouviu falar'],
    ['sem_filtro', 3, 'Coisas que você nunca deve dizer logo depois do sexo'],
    ['sem_filtro', 3, 'Posições ou nomes engraçados do Kama Sutra'],
    ['sem_filtro', 3, 'Desculpas quando os vizinhos reclamam de barulho de madrugada'],
    ['sem_filtro', 3, 'Coisas usadas na hora H que você compra na farmácia'],
    ['sem_filtro', 3, 'Perrengues clássicos de transar no chuveiro ou na praia'],
    ['sem_filtro', 3, 'Mensagens de madrugada que significam uma coisa só'],

    ['caos_extremo', 3, 'Piores momentos para o celular tocar durante a hora H'],
    ['caos_extremo', 3, 'Coisas que te fazem travar se alguém entrar no quarto sem bater'],
    ['caos_extremo', 3, 'Lugares arriscados onde só gente sem juízo já transou'],
    ['caos_extremo', 3, 'Frases proibidas para falar durante o sexo'],
    ['caos_extremo', 3, 'Piores músicas para tocar no aleatório durante a hora H'],
    ['caos_extremo', 3, 'Coisas que entregam para a casa inteira o que aconteceu no quarto'],
    ['caos_extremo', 3, 'Motivos absurdos para interromper a hora H no meio']
  ]);

  // +20 Prendas Rápidas Extras (total: 65 prendas rápidas!)
  const extraPenalties = [
    { adultTier: 0, text: 'Fale com voz de narrador de documentário até a próxima carta.' },
    { adultTier: 0, text: 'Fique com uma mão levantada como se quisesse fazer uma pergunta por 1 rodada.' },
    { adultTier: 0, text: 'Imite o som de uma sirene ou buzina toda vez que alguém rir na próxima rodada.' },
    { adultTier: 0, text: 'Troque de sapato ou chinelo com quem estiver à sua direita por 1 rodada.' },
    { adultTier: 0, text: 'Cante 8 segundos do refrão de um funk ou sertanejo em tom de ópera.' },

    { adultTier: 1, text: 'Beba 2 goles segurando o copo apenas com dois dedos (polegar e indicador).' },
    { adultTier: 1, text: 'Escolha 1 pessoa para brindar com você e ambos tomam 2 goles seguidos.' },
    { adultTier: 1, text: 'Dê 1 gole grande e diga um elogio dramático para a pessoa à sua esquerda.' },
    { adultTier: 1, text: 'Vire 1 dose sentado(a) no chão de pernas cruzadas.' },
    { adultTier: 1, text: 'Tome 2 goles olhando para quem está na sua frente sem piscar.' },

    { adultTier: 2, text: 'Dê um beijo demorado no rosto ou pescoço de alguém que concordar na roda (ou beba 2 doses).' },
    { adultTier: 2, text: 'Sente no colo da pessoa à sua esquerda durante toda a próxima rodada (com consentimento) ou vire 2 goles.' },
    { adultTier: 2, text: 'Troque uma peça externa de roupa (jaqueta, camisa ou acessório) com quem está à sua direita.' },
    { adultTier: 2, text: 'Encoste a testa na testa de quem você escolher por 10 segundos sem desviar.' },
    { adultTier: 2, text: 'Faça 10 segundos de massagem nos ombros de quem votou ou escolheu sua carta.' },

    { adultTier: 3, text: 'Vire 1 dose dupla e sussurre uma frase picante no ouvido de quem está à sua direita.' },
    { adultTier: 3, text: 'Faça 10 segundos de dança provocante olhando fixamente para alguém da roda.' },
    { adultTier: 3, text: 'Responda a pergunta +18 mais direta que a pessoa à sua esquerda inventar agora (ou vire o copo).' },
    { adultTier: 3, text: 'Proponha um selinho a alguém da roda — se ninguém aceitar, tome 2 doses seguidas.' },
    { adultTier: 3, text: 'Tire uma peça opcional ou acessório por 3 rodadas e dê 2 goles grandes.' }
  ];

  extraPenalties.forEach((p) => Data.QUICK_PENALTIES.push(p));
})(window);

