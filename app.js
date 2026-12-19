// Resenha Caótica — Controlador Principal da UI & 6 Modos de Jogo

(function (global) {
  'use strict';

  const AudioFX = global.ResenhaAudio;
  const Data = global.ResenhaData;
  const Game = global.ResenhaGame;
  const RouletteWheel = global.ResenhaRoulette;

  // Estado efêmero de UI
  const ui = {
    currentView: 'setup', // 'setup' | 'menu' | 'game' | 'custom' | 'scoreboard'
    selectedEmoji: Data.AVATAR_EMOJIS[0],
    rankTab: 'penalties', // 'penalties' | 'challenges'
    activeMode: null, // 'verdade_desafio' | 'roleta' | 'eu_nunca' | 'mais_provavel' | 'bomba_relogio' | 'caos_total'
    chaosSubMode: null,
    lastChaosSubMode: null,
    activeWheel: null,
    bombTimerId: null,
    bombTickTimeoutId: null,
    bombRunning: false,
    bombPasses: 0,
    countdownActive: false
  };

  // Referências DOM
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const dom = {
    views: {
      setup: $('#view-setup'),
      menu: $('#view-menu'),
      game: $('#view-game'),
      custom: $('#view-custom'),
      scoreboard: $('#view-scoreboard')
    },
    btnBackMenu: $('#btn-back-menu'),
    headerSubtitle: $('#header-subtitle'),
    btnIntensityPill: $('#btn-intensity-pill'),
    intensityPillEmoji: $('#intensity-pill-emoji'),
    intensityPillText: $('#intensity-pill-text'),
    btnToggleSound: $('#btn-toggle-sound'),
    btnToggleHaptics: $('#btn-toggle-haptics'),
    playerCount: $('#player-count'),
    btnDemoPlayers: $('#btn-demo-players'),
    addPlayerForm: $('#add-player-form'),
    btnSelectedEmoji: $('#btn-selected-emoji'),
    inputPlayerName: $('#input-player-name'),
    emojiPicker: $('#emoji-picker'),
    playersList: $('#players-list'),
    setupMinHint: $('#setup-min-hint'),
    intensitySelector: $('#intensity-selector'),
    toggleMixIntensities: $('#toggle-mix-intensities'),
    btnGoPlay: $('#btn-go-play'),
    menuPlayersSummary: $('#menu-players-summary'),
    menuCurrentTurn: $('#menu-current-turn'),
    modesGrid: $('#modes-grid'),
    btnResetDecks: $('#btn-reset-decks'),
    gameArena: $('#game-arena'),
    customCardForm: $('#custom-card-form'),
    customCategory: $('#custom-category'),
    customIntensity: $('#custom-intensity'),
    customText: $('#custom-text'),
    customPrendaGroup: $('#custom-prenda-group'),
    customPrenda: $('#custom-prenda'),
    customCardsCount: $('#custom-cards-count'),
    customCardsList: $('#custom-cards-list'),
    btnResetScores: $('#btn-reset-scores'),
    scoreboardList: $('#scoreboard-list'),
    explosionFlash: $('#explosion-flash'),
    countdownOverlay: $('#countdown-overlay'),
    countdownNumber: $('#countdown-number'),
    countdownLabel: $('#countdown-label'),
    toastContainer: $('#toast-container')
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'warn' ? ' warn' : '');
    el.textContent = message;
    dom.toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function cleanupActiveGameResources() {
    if (ui.activeWheel) {
      ui.activeWheel.destroy();
      ui.activeWheel = null;
    }
    if (ui.bombTimerId) {
      clearTimeout(ui.bombTimerId);
      ui.bombTimerId = null;
    }
    if (ui.bombTickTimeoutId) {
      clearTimeout(ui.bombTickTimeoutId);
      ui.bombTickTimeoutId = null;
    }
    ui.bombRunning = false;
    dom.countdownOverlay.classList.add('hidden');
    ui.countdownActive = false;
  }

  // =========================================================
  // NAVEGAÇÃO & HEADER
  // =========================================================
  function switchView(viewName) {
    if (viewName === 'menu' && !Game.canStartGame()) {
      showToast('Cadastre pelo menos 2 jogadores para começar!', 'warn');
      AudioFX.penalty();
      viewName = 'setup';
    }

    if (viewName !== 'game') {
      cleanupActiveGameResources();
      ui.activeMode = null;
      ui.chaosSubMode = null;
    }

    ui.currentView = viewName;
    Object.keys(dom.views).forEach((k) => {
      dom.views[k].classList.toggle('hidden', k !== viewName);
    });

    dom.btnBackMenu.classList.toggle('hidden', viewName !== 'game');

    $$('.bottom-nav .nav-item').forEach((btn) => {
      const target = btn.dataset.view;
      btn.classList.toggle('active', target === viewName || (viewName === 'game' && target === 'menu'));
    });

    if (viewName === 'setup') {
      dom.headerSubtitle.textContent = 'Configuração da Partida';
      renderSetup();
    } else if (viewName === 'menu') {
      dom.headerSubtitle.textContent = '6 Modos • Offline Neon';
      renderMenu();
    } else if (viewName === 'custom') {
      dom.headerSubtitle.textContent = 'Criador de Cartas';
      renderCustomCards();
    } else if (viewName === 'scoreboard') {
      dom.headerSubtitle.textContent = 'Placar em Tempo Real';
      renderScoreboard();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncTopBar() {
    const level = Data.INTENSITIES[Game.getIntensity()];
    dom.intensityPillEmoji.textContent = level.emoji;
    dom.intensityPillText.textContent = level.label;
    dom.btnIntensityPill.style.borderColor = level.color;

    const soundOn = Game.getState().settings.sound;
    dom.btnToggleSound.textContent = soundOn ? '🔊' : '🔇';
    dom.btnToggleSound.classList.toggle('active', soundOn);
    dom.btnToggleSound.classList.toggle('muted', !soundOn);

    const hapticsOn = Game.getState().settings.haptics;
    dom.btnToggleHaptics.textContent = hapticsOn ? '📳' : '📴';
    dom.btnToggleHaptics.classList.toggle('active', hapticsOn);
    dom.btnToggleHaptics.classList.toggle('muted', !hapticsOn);
  }

  function cycleIntensity() {
    const order = ['esquenta', 'sem_filtro', 'caos_extremo'];
    const nextIdx = (order.indexOf(Game.getIntensity()) + 1) % order.length;
    Game.setIntensity(order[nextIdx]);
    AudioFX.select();
    syncTopBar();
    const info = Data.INTENSITIES[order[nextIdx]];
    showToast(`Intensidade: ${info.emoji} ${info.label}`);
    if (ui.currentView === 'setup') renderIntensitySelector();
  }

  // =========================================================
  // VIEW: CONFIGURAÇÃO DA PARTIDA
  // =========================================================
  function renderEmojiPicker() {
    dom.emojiPicker.innerHTML = Data.AVATAR_EMOJIS.map(
      (emoji) =>
        `<button type="button" class="emoji-opt ${emoji === ui.selectedEmoji ? 'selected' : ''}" data-emoji="${emoji}">${emoji}</button>`
    ).join('');
  }

  function renderPlayersList() {
    const players = Game.getPlayers();
    dom.playerCount.textContent = players.length;

    if (!players.length) {
      dom.playersList.innerHTML = `<div class="empty-state" style="width:100%;padding:12px 6px;">Nenhum jogador ainda. Adicione a galera acima! 🎉</div>`;
    } else {
      dom.playersList.innerHTML = players
        .map(
          (p) => `
          <div class="player-chip">
            <span class="chip-emoji" data-cycle-emoji="${p.id}" title="Toque para trocar emoji">${p.emoji}</span>
            <span>${escapeHtml(p.name)}</span>
            <button type="button" class="chip-remove" data-remove-player="${p.id}" aria-label="Remover ${escapeHtml(p.name)}">×</button>
          </div>`
        )
        .join('');
    }

    const ready = Game.canStartGame();
    dom.btnGoPlay.disabled = !ready;
    dom.setupMinHint.textContent = ready
      ? `Tudo pronto com ${players.length} jogadores! Toque abaixo para jogar.`
      : `Falta${players.length === 1 ? '' : 'm'} ${2 - players.length} jogador(es) para liberar os jogos (mín. 2, máx. 15).`;
  }

  function renderIntensitySelector() {
    const active = Game.getIntensity();
    dom.intensitySelector.innerHTML = Object.values(Data.INTENSITIES)
      .map(
        (lvl) => `
        <button type="button" class="intensity-card ${lvl.id === active ? 'active' : ''}" data-intensity="${lvl.id}" style="--card-accent:${lvl.color}">
          <div class="intensity-icon">${lvl.emoji}</div>
          <div class="intensity-info">
            <strong>${lvl.short} • ${lvl.label}</strong>
            <small>${lvl.description}</small>
          </div>
        </button>`
      )
      .join('');

    dom.toggleMixIntensities.checked = Game.getState().includeLowerIntensities;
  }

  function renderSetup() {
    renderEmojiPicker();
    dom.btnSelectedEmoji.textContent = ui.selectedEmoji;
    renderPlayersList();
    renderIntensitySelector();
  }

  // =========================================================
  // VIEW: MENU PRINCIPAL (6 MODOS)
  // =========================================================
  function renderMenu() {
    const players = Game.getPlayers();
    const current = Game.getCurrentPlayer();
    dom.menuPlayersSummary.textContent = `${players.length} jogadores`;
    dom.menuCurrentTurn.textContent = current ? `${current.emoji} ${current.name}` : '—';

    dom.modesGrid.innerHTML = Data.GAME_MODES.map(
      (mode) => `
      <button type="button" class="mode-card" data-mode="${mode.id}" style="--mode-accent:${mode.accent}">
        <div class="mode-card-icon">${mode.icon}</div>
        <div class="mode-card-body">
          <div class="mode-card-top">
            <span class="mode-card-title">${mode.name}</span>
            <span class="mode-badge">${mode.badge}</span>
          </div>
          <p class="mode-card-desc">${mode.description}</p>
        </div>
      </button>`
    ).join('');
  }

  // =========================================================
  // HELPERS COMUNS DA ARENA DE JOGO
  // =========================================================
  function renderTurnBanner(extraLabel = 'Vez de') {
    const p = Game.getCurrentPlayer();
    if (!p) return '';
    return `
      <div class="turn-banner">
        <div class="turn-player">
          <div class="turn-avatar">${p.emoji}</div>
          <div>
            <span class="turn-label">${extraLabel}</span>
            <div class="turn-name">${escapeHtml(p.name)}</div>
          </div>
        </div>
        ${p.immunity ? '<span class="immunity-chip">🛡️ IMUNE (1x)</span>' : `<span class="card-counter">💀 ${p.penalties} • 🔥 ${p.challenges}</span>`}
      </div>
    `;
  }

  function renderChaosHeader(subModeName, subModeIcon) {
    if (ui.activeMode !== 'caos_total') return '';
    return `
      <div class="chaos-banner">
        <span>⚡ MODO CAOS TOTAL</span>
        <span>${subModeIcon} ${subModeName}</span>
      </div>
    `;
  }

  function createFlipCardMarkup({
    accent,
    backIcon,
    backTitle,
    categoryLabel,
    playedCount,
    totalCount,
    bodyHtml,
    subBoxHtml = '',
    intensityId,
    isCustom = false
  }) {
    const intensity = Data.INTENSITIES[intensityId] || Data.INTENSITIES[Game.getIntensity()];
    return `
      <div class="flip-scene">
        <div class="flip-card" id="active-flip-card" style="--card-accent:${accent}">
          <div class="card-face card-face-back">
            <div class="card-back-emblem">${backIcon}</div>
            <div class="card-back-title">${backTitle}</div>
            <div class="card-tap-cta">👆 Toque para virar</div>
          </div>
          <div class="card-face card-face-front">
            <div class="card-meta-row">
              <span class="card-category-pill">${categoryLabel}</span>
              <span class="card-counter">Carta ${playedCount}/${totalCount}</span>
            </div>
            <div class="card-main-text">${bodyHtml}</div>
            ${subBoxHtml}
            <div class="card-footer-tags">
              <span>${intensity.emoji} ${intensity.label}</span>
              <span>${isCustom ? '✨ Carta Personalizada' : '⚡ Resenha Caótica'}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindFlipCard(onFlipped) {
    const cardEl = $('#active-flip-card');
    if (!cardEl) return;
    let flipped = false;
    cardEl.addEventListener('click', () => {
      if (flipped) return;
      flipped = true;
      cardEl.classList.add('is-flipped');
      AudioFX.flip();
      if (typeof onFlipped === 'function') onFlipped();
    });
  }

  function proceedNextRound() {
    Game.advanceTurn();
    if (ui.activeMode === 'caos_total') {
      rollChaosRound();
    } else {
      launchSubMode(ui.activeMode);
    }
  }

  // =========================================================
  // INICIALIZADOR DOS 6 MODOS
  // =========================================================
  function startMode(modeId) {
    if (!Game.canStartGame()) {
      showToast('Cadastre pelo menos 2 jogadores!', 'warn');
      switchView('setup');
      return;
    }
    AudioFX.select();
    cleanupActiveGameResources();
    ui.activeMode = modeId;
    const modeInfo = Data.GAME_MODES.find((m) => m.id === modeId);
    dom.headerSubtitle.textContent = modeInfo ? modeInfo.shortName : 'Jogando';
    switchView('game');

    if (modeId === 'caos_total') {
      rollChaosRound();
    } else {
      launchSubMode(modeId);
    }
  }

  function launchSubMode(subModeId) {
    cleanupActiveGameResources();
    if (subModeId === 'verdade_desafio') renderVerdadeDesafioChoice();
    else if (subModeId === 'roleta') renderRoletaMode();
    else if (subModeId === 'eu_nunca') renderEuNuncaMode();
    else if (subModeId === 'mais_provavel') renderMaisProvavelMode();
    else if (subModeId === 'bomba_relogio') renderBombaRelogioMode();
  }

  // =========================================================
  // MODO 1: VERDADE OU DESAFIO INTENSO
  // =========================================================
  function renderVerdadeDesafioChoice() {
    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Verdade ou Desafio', '🎭')}
      ${renderTurnBanner('Sua vez na roda')}
      <div class="panel" style="text-align:center;">
        <h3 style="margin:0 0 6px;font-size:1.1rem;">Escolha o seu destino!</h3>
        <p class="hint-text" style="margin:0 0 14px;">Se arregar depois de virar a carta: <strong>+2 penalidades</strong> + prenda social rápida.</p>
        <div class="vd-choice-grid">
          <button type="button" class="vd-choice-btn truth" id="btn-pick-verdade">
            <span class="vd-choice-emoji">🗣️</span>
            <span class="vd-choice-title">VERDADE</span>
            <span class="vd-choice-sub">Responda sem mentir</span>
          </button>
          <button type="button" class="vd-choice-btn dare" id="btn-pick-desafio">
            <span class="vd-choice-emoji">🔥</span>
            <span class="vd-choice-title">DESAFIO</span>
            <span class="vd-choice-sub">Encare a pressão</span>
          </button>
        </div>
        <button type="button" class="btn btn-ghost btn-block" id="btn-pick-random" style="margin-top:12px;">
          🎲 Deixar a Sorte Escolher
        </button>
      </div>
    `;

    $('#btn-pick-verdade').addEventListener('click', () => {
      AudioFX.tap();
      renderVerdadeDesafioCard('verdade');
    });
    $('#btn-pick-desafio').addEventListener('click', () => {
      AudioFX.tap();
      renderVerdadeDesafioCard('desafio');
    });
    $('#btn-pick-random').addEventListener('click', () => {
      AudioFX.tap();
      renderVerdadeDesafioCard(Math.random() < 0.5 ? 'verdade' : 'desafio');
    });
  }

  function renderVerdadeDesafioCard(type) {
    const draw = Game.drawCard(type);
    if (!draw) return;
    if (draw.reshuffled) {
      showToast(`Baralho de ${type === 'verdade' ? 'Verdades' : 'Desafios'} completo! Embaralhado 🔀`);
    }

    const player = Game.getCurrentPlayer();
    const formatted = Game.formatDynamicText(draw.card.text, player);
    const isTruth = type === 'verdade';

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Verdade ou Desafio', '🎭')}
      ${renderTurnBanner(isTruth ? 'Verdade para' : 'Desafio para')}
      ${createFlipCardMarkup({
        accent: isTruth ? '#00f5ff' : '#ff2a85',
        backIcon: isTruth ? '🗣️' : '🔥',
        backTitle: isTruth ? 'CARTA DE VERDADE' : 'CARTA DE DESAFIO',
        categoryLabel: isTruth ? '🗣️ Verdade' : '🔥 Desafio',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: formatted.html,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom
      })}
      <div id="vd-actions" class="action-stack hidden">
        <button type="button" class="btn btn-lime btn-block" id="btn-vd-done">
          ✅ Cumpriu! (+1 Desafio)
        </button>
        ${
          player && player.immunity
            ? `<button type="button" class="btn btn-immunity btn-block" id="btn-vd-immunity">
                🛡️ Usar Imunidade (0 Penalidade)
              </button>`
            : ''
        }
        <button type="button" class="btn btn-danger btn-block" id="btn-vd-skip">
          🐔 Pular / Arregar (+2 Penalidade & Prenda)
        </button>
      </div>
      <div id="vd-penalty-area"></div>
    `;

    bindFlipCard(() => {
      $('#vd-actions').classList.remove('hidden');
    });

    $('#btn-vd-done').addEventListener('click', () => {
      Game.addChallenge(player.id, 1);
      AudioFX.success();
      showToast(`🔥 ${player.name} mandou bem! +1 Desafio`);
      proceedNextRound();
    });

    const immBtn = $('#btn-vd-immunity');
    if (immBtn) {
      immBtn.addEventListener('click', () => {
        Game.consumeImmunity(player.id);
        AudioFX.success();
        showToast(`🛡️ ${player.name} usou a Imunidade e escapou ileso!`);
        proceedNextRound();
      });
    }

    $('#btn-vd-skip').addEventListener('click', () => {
      Game.addPenalty(player.id, 2);
      AudioFX.penalty();
      const quickPenalty = Game.drawQuickPenalty();
      $('#vd-actions').classList.add('hidden');
      $('#vd-penalty-area').innerHTML = `
        <div class="penalty-box">
          <div class="penalty-box-header">
            <span>🐔 ARREGOU! +2 PENALIDADES</span>
            <span>${player.emoji} ${escapeHtml(player.name)}</span>
          </div>
          <p>⚡ Prenda Social Rápida: ${escapeHtml(quickPenalty)}</p>
          <button type="button" class="btn btn-primary btn-block" id="btn-vd-after-penalty">
            ➡️ Prenda Paga! Próxima Rodada
          </button>
        </div>
      `;
      $('#btn-vd-after-penalty').addEventListener('click', () => {
        AudioFX.tap();
        proceedNextRound();
      });
    });
  }

  // =========================================================
  // MODO 2: ROLETA DE PRENDAS & REGRAS (8 FATIAS)
  // =========================================================
  function renderRoletaMode() {
    const player = Game.getCurrentPlayer();
    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Roleta Caótica', '🎡')}
      ${renderTurnBanner('Quem gira a roleta')}
      <div class="panel" style="padding:14px 10px 16px;">
        <div class="roulette-stage">
          <div class="roulette-pointer" aria-hidden="true"></div>
          <canvas id="roulette-canvas" width="310" height="310"></canvas>
        </div>
        <button type="button" class="btn btn-neon-full" id="btn-spin-wheel" style="margin-top:12px;">
          🎡 GIRAR A ROLETA!
        </button>
      </div>
      <div id="roulette-result-area"></div>
    `;

    const canvas = $('#roulette-canvas');
    const wheel = new RouletteWheel(canvas, Data.ROULETTE_SLICES);
    ui.activeWheel = wheel;

    const triggerSpin = () => {
      if (wheel.spinning) return;
      const btn = $('#btn-spin-wheel');
      btn.disabled = true;
      btn.textContent = '🌀 GIRANDO...';
      $('#roulette-result-area').innerHTML = '';

      wheel.spin((slice) => {
        btn.disabled = false;
        btn.textContent = '🎡 GIRAR NOVAMENTE';
        renderRouletteOutcome(slice, player);
      });
    };

    $('#btn-spin-wheel').addEventListener('click', triggerSpin);
    canvas.addEventListener('click', triggerSpin);
  }

  function renderRouletteOutcome(slice, player) {
    const draw = Game.drawCard('roleta');
    if (draw && draw.reshuffled) {
      showToast('Todas as cartas extras da Roleta foram jogadas! Embaralhado 🔀');
    }

    const ruleFormatted = Game.formatDynamicText(slice.baseRule, player);
    const twistFormatted = draw
      ? Game.formatDynamicText(draw.card.text, player)
      : null;

    const area = $('#roulette-result-area');
    const isImmunity = slice.actionType === 'immunity';

    area.innerHTML = `
      <div class="roulette-result-card" style="border-color:${slice.color}">
        <div class="roulette-result-title">
          <span>${slice.icon}</span>
          <h3>${escapeHtml(slice.fullTitle)}</h3>
        </div>
        <p class="roulette-result-rule">${ruleFormatted.html}</p>
        ${
          twistFormatted && !isImmunity
            ? `
            <div class="roulette-twist-box">
              <small>⚡ Carta Bônus da Roleta (${draw.playedCount}/${draw.totalCount})</small>
              <p>${twistFormatted.html}</p>
            </div>`
            : ''
        }
        <div class="action-stack">
          ${
            isImmunity
              ? `<button type="button" class="btn btn-immunity btn-block" id="btn-roulette-grant-immunity">
                  🛡️ Ativar Imunidade para ${escapeHtml(player.name)}
                </button>`
              : `
              <div class="action-row-2">
                <button type="button" class="btn btn-lime" id="btn-roulette-done">
                  ✅ Cumprido (+1)
                </button>
                <button type="button" class="btn btn-danger" id="btn-roulette-fail">
                  💀 Arregou (+2)
                </button>
              </div>
              <button type="button" class="btn btn-ghost btn-block" id="btn-roulette-next">
                ➡️ Próxima Rodada
              </button>`
          }
        </div>
      </div>
    `;

    area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (isImmunity) {
      $('#btn-roulette-grant-immunity').addEventListener('click', () => {
        Game.setImmunity(player.id, true);
        AudioFX.success();
        showToast(`🛡️ ${player.name} agora tem IMUNIDADE por 1 rodada!`);
        proceedNextRound();
      });
    } else {
      $('#btn-roulette-done').addEventListener('click', () => {
        Game.addChallenge(player.id, 1);
        AudioFX.success();
        showToast(`🔥 +1 Desafio cumprido para ${player.name}!`);
        proceedNextRound();
      });
      $('#btn-roulette-fail').addEventListener('click', () => {
        Game.addPenalty(player.id, 2);
        AudioFX.penalty();
        showToast(`💀 +2 Penalidades para ${player.name}!`, 'warn');
        proceedNextRound();
      });
      $('#btn-roulette-next').addEventListener('click', () => {
        AudioFX.tap();
        proceedNextRound();
      });
    }
  }

  // =========================================================
  // MODO 3: EU NUNCA (SEM LIMITES)
  // =========================================================
  function renderEuNuncaMode() {
    const draw = Game.drawCard('eu_nunca');
    if (!draw) return;
    if (draw.reshuffled) {
      showToast('Todas as cartas de Eu Nunca foram jogadas! Embaralhado 🔀');
    }

    const formatted = Game.formatDynamicText(draw.card.text);
    const selectedIds = new Set();
    const players = Game.getPlayers();

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Eu Nunca', '🤫')}
      ${createFlipCardMarkup({
        accent: '#9d4edd',
        backIcon: '🤫',
        backTitle: 'EU NUNCA...',
        categoryLabel: '🤫 Eu Nunca',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: formatted.html,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom
      })}
      <div id="eununca-board" class="hidden">
        <div class="tap-section-title">Quem JÁ FEZ toca no próprio nome 👇</div>
        <div class="player-tap-grid" id="eununca-grid">
          ${players
            .map(
              (p) => `
              <button type="button" class="player-tap-btn" data-en-player="${p.id}">
                <span class="tap-emoji">${p.emoji}</span>
                <span class="tap-name">${escapeHtml(p.name)}</span>
                <span class="tap-badge"></span>
              </button>`
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" id="btn-eununca-confirm" style="margin-top:12px;">
          ➡️ Ninguém fez! Próxima Carta
        </button>
      </div>
    `;

    bindFlipCard(() => {
      $('#eununca-board').classList.remove('hidden');
    });

    const confirmBtn = $('#btn-eununca-confirm');
    const updateBtnLabel = () => {
      const n = selectedIds.size;
      confirmBtn.textContent =
        n === 0
          ? '➡️ Ninguém fez! Próxima Carta'
          : `🔥 Marcar ${n} ponto${n > 1 ? 's' : ''} & Próxima Carta`;
    };

    $('#eununca-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-en-player]');
      if (!btn) return;
      const pid = btn.dataset.enPlayer;
      if (selectedIds.has(pid)) {
        selectedIds.delete(pid);
        btn.classList.remove('selected');
        btn.querySelector('.tap-badge').textContent = '';
        AudioFX.tap();
      } else {
        selectedIds.add(pid);
        btn.classList.add('selected');
        btn.querySelector('.tap-badge').textContent = 'EU JÁ! +1';
        AudioFX.select();
      }
      updateBtnLabel();
    });

    confirmBtn.addEventListener('click', () => {
      if (selectedIds.size > 0) {
        selectedIds.forEach((pid) => Game.addEuNuncaPoint(pid, 1));
        AudioFX.penalty();
        showToast(`🤫 ${selectedIds.size} confissão(ões) registrada(s) no placar!`);
      } else {
        AudioFX.tap();
        showToast('😇 Só santinho nessa roda... sei!');
      }
      proceedNextRound();
    });
  }

  // =========================================================
  // MODO 4: QUEM É MAIS PROVÁVEL (VOTAÇÃO)
  // =========================================================
  function renderMaisProvavelMode() {
    const draw = Game.drawCard('mais_provavel');
    if (!draw) return;
    if (draw.reshuffled) {
      showToast('Todas as cartas de Mais Provável foram jogadas! Embaralhado 🔀');
    }

    const formatted = Game.formatDynamicText(draw.card.text);
    const prendaRaw = draw.card.prenda || Game.drawQuickPenalty();
    const prendaFormatted = Game.formatDynamicText(prendaRaw);
    const players = Game.getPlayers();
    let votedPlayerId = null;

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Quem é Mais Provável', '👉')}
      ${createFlipCardMarkup({
        accent: '#ff9e00',
        backIcon: '👉',
        backTitle: 'QUEM É MAIS PROVÁVEL?',
        categoryLabel: '👉 Votação',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: formatted.html,
        subBoxHtml: `
          <div class="card-sub-box">
            <strong>⚡ Prenda do Mais Votado</strong>
            <p>${prendaFormatted.html}</p>
          </div>
        `,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom
      })}
      <div id="mp-controls" class="action-stack hidden">
        <button type="button" class="btn btn-cyan btn-block" id="btn-mp-countdown">
          ⏱️ Contagem: 3... 2... 1... APONTEM!
        </button>
        <div class="tap-section-title">Toque em quem recebeu mais votos 👇</div>
        <div class="player-tap-grid" id="mp-grid">
          ${players
            .map(
              (p) => `
              <button type="button" class="player-tap-btn" data-mp-player="${p.id}">
                <span class="tap-emoji">${p.emoji}</span>
                <span class="tap-name">${escapeHtml(p.name)}</span>
                <span class="tap-badge">${p.immunity ? '🛡️' : ''}</span>
              </button>`
            )
            .join('')}
        </div>
        <div id="mp-verdict" class="action-stack hidden"></div>
      </div>
    `;

    bindFlipCard(() => {
      $('#mp-controls').classList.remove('hidden');
    });

    $('#btn-mp-countdown').addEventListener('click', () => {
      if (ui.countdownActive) return;
      runCountdown();
    });

    $('#mp-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mp-player]');
      if (!btn) return;
      AudioFX.select();
      votedPlayerId = btn.dataset.mpPlayer;
      $$('#mp-grid .player-tap-btn').forEach((b) => {
        b.classList.toggle('selected', b.dataset.mpPlayer === votedPlayerId);
      });

      const target = players.find((p) => p.id === votedPlayerId);
      const verdict = $('#mp-verdict');
      verdict.classList.remove('hidden');
      verdict.innerHTML = `
        <div class="panel" style="margin:4px 0 0;border-color:#ff9e00;">
          <p style="margin:0 0 10px;text-align:center;font-weight:800;">
            👉 Mais votado(a): <span class="player-tag tag-p1">${target.emoji} ${escapeHtml(target.name)}</span>
          </p>
          <div class="action-stack">
            <button type="button" class="btn btn-lime btn-block" id="btn-mp-done">
              ✅ Cumpriu a Prenda (+1 Desafio)
            </button>
            ${
              target.immunity
                ? `<button type="button" class="btn btn-immunity btn-block" id="btn-mp-imm">
                    🛡️ Usar Imunidade (Escapar da Prenda)
                  </button>`
                : ''
            }
            <button type="button" class="btn btn-danger btn-block" id="btn-mp-skip">
              🐔 Arregou da Prenda (+2 Penalidade)
            </button>
          </div>
        </div>
      `;

      $('#btn-mp-done').addEventListener('click', () => {
        Game.addChallenge(target.id, 1);
        AudioFX.success();
        showToast(`🔥 ${target.name} cumpriu a prenda! +1 Desafio`);
        proceedNextRound();
      });

      const immBtn = $('#btn-mp-imm');
      if (immBtn) {
        immBtn.addEventListener('click', () => {
          Game.consumeImmunity(target.id);
          AudioFX.success();
          showToast(`🛡️ ${target.name} ativou Imunidade!`);
          proceedNextRound();
        });
      }

      $('#btn-mp-skip').addEventListener('click', () => {
        Game.addPenalty(target.id, 2);
        AudioFX.penalty();
        showToast(`💀 ${target.name} arregou! +2 Penalidades`, 'warn');
        proceedNextRound();
      });
    });
  }

  function runCountdown() {
    ui.countdownActive = true;
    const steps = [
      { num: '3', label: 'PREPARE O DEDO...' },
      { num: '2', label: 'OLHA PRA RODA...' },
      { num: '1', label: 'SEM PIPOCAR...' },
      { num: '👉', label: 'APONTEM AGORA!' }
    ];

    dom.countdownOverlay.classList.remove('hidden');
    let idx = 0;

    const showStep = () => {
      if (!ui.countdownActive) return;
      const step = steps[idx];
      dom.countdownNumber.textContent = step.num;
      dom.countdownLabel.textContent = step.label;
      dom.countdownNumber.style.animation = 'none';
      void dom.countdownNumber.offsetWidth;
      dom.countdownNumber.style.animation = 'countPop 0.55s ease';

      const isFinal = idx === steps.length - 1;
      AudioFX.countdownBeep(isFinal);

      idx++;
      if (idx < steps.length) {
        setTimeout(showStep, 820);
      } else {
        setTimeout(() => {
          dom.countdownOverlay.classList.add('hidden');
          ui.countdownActive = false;
        }, 950);
      }
    };

    showStep();
  }

  // =========================================================
  // MODO 5: BOMBA RELÓGIO (BATATA QUENTE — 15s a 45s OCULTO)
  // =========================================================
  function renderBombaRelogioMode() {
    const draw = Game.drawCard('bomba_relogio');
    if (!draw) return;
    if (draw.reshuffled) {
      showToast('Todos os temas da Bomba Relógio foram jogados! Embaralhado 🔀');
    }

    const themeText = Game.formatDynamicText(draw.card.text).html;
    ui.bombPasses = 0;

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Bomba Relógio', '💣')}
      ${createFlipCardMarkup({
        accent: '#ff3b30',
        backIcon: '💣',
        backTitle: 'TEMA DA BOMBA',
        categoryLabel: '💣 Batata Quente',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: themeText,
        subBoxHtml: `
          <div class="card-sub-box" style="background:rgba(255,59,48,0.14);border-color:rgba(255,59,48,0.5);">
            <strong style="color:#ff8a80;">⏱️ Tempo Secreto: 15s a 45s</strong>
            <p>Fale uma resposta do tema e passe o celular antes de explodir!</p>
          </div>
        `,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom
      })}
      <div id="bomb-start-wrap" class="hidden">
        <button type="button" class="btn btn-danger btn-block" id="btn-bomb-ignite" style="min-height:56px;font-size:1.05rem;">
          🔥 ACENDER PAVIO & INICIAR!
        </button>
      </div>
    `;

    bindFlipCard(() => {
      $('#bomb-start-wrap').classList.remove('hidden');
    });

    $('#btn-bomb-ignite').addEventListener('click', () => {
      AudioFX.select();
      startBombCountdown(themeText);
    });
  }

  function startBombCountdown(themeHtml) {
    cleanupActiveGameResources();
    ui.bombRunning = true;
    ui.bombPasses = 0;

    // Cronômetro oculto aleatório entre 15 e 45 segundos
    const totalDurationMs = (15 + Math.random() * 30) * 1000;
    const startTime = performance.now();

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Bomba Relógio', '💣')}
      <div class="bomb-stage">
        <div class="bomb-theme-box">
          <small>💣 Tema da Rodada</small>
          <h3>${themeHtml}</h3>
        </div>
        <div class="bomb-visual" id="bomb-visual">💣</div>
        <div class="bomb-status-text" id="bomb-status">Fale uma palavra e PASSE O CELULAR!</div>
        <button type="button" class="btn btn-cyan btn-block" id="btn-bomb-pass" style="min-height:58px;font-size:1.02rem;">
          👋 FALEI & PASSEI! (0 passes)
        </button>
        <button type="button" class="text-btn" id="btn-bomb-abort">Cancelar bomba</button>
      </div>
    `;

    const bombVisual = $('#bomb-visual');
    const passBtn = $('#btn-bomb-pass');

    passBtn.addEventListener('click', () => {
      if (!ui.bombRunning) return;
      ui.bombPasses += 1;
      AudioFX.tap();
      passBtn.textContent = `👋 FALEI & PASSEI! (${ui.bombPasses} passe${ui.bombPasses > 1 ? 's' : ''})`;
    });

    $('#btn-bomb-abort').addEventListener('click', () => {
      cleanupActiveGameResources();
      showToast('Bomba desarmada.');
      renderBombaRelogioMode();
    });

    const scheduleNextTick = () => {
      if (!ui.bombRunning) return;
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / totalDurationMs);

      AudioFX.bombTick(progress);
      if (bombVisual) {
        bombVisual.classList.add('tick-pulse');
        setTimeout(() => bombVisual && bombVisual.classList.remove('tick-pulse'), 95);
      }

      // Intervalo acelera de ~900ms no início para ~135ms perto da explosão
      const nextDelay = Math.max(130, Math.round(900 - Math.pow(progress, 1.35) * 770));
      if (elapsed + nextDelay < totalDurationMs) {
        ui.bombTickTimeoutId = setTimeout(scheduleNextTick, nextDelay);
      }
    };

    scheduleNextTick();

    ui.bombTimerId = setTimeout(() => {
      if (!ui.bombRunning) return;
      triggerBombExplosion(themeHtml);
    }, totalDurationMs);
  }

  function triggerBombExplosion(themeHtml) {
    cleanupActiveGameResources();
    AudioFX.bombBoom();

    dom.explosionFlash.classList.remove('boom');
    void dom.explosionFlash.offsetWidth;
    dom.explosionFlash.classList.add('boom');

    const players = Game.getPlayers();
    const quickPenalty = Game.drawQuickPenalty();

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Bomba Relógio', '💣')}
      <div class="penalty-box">
        <div class="penalty-box-header">
          <span>💥 CABUM!! A BOMBA EXPLODIU!</span>
          <span>${ui.bombPasses} passes</span>
        </div>
        <p style="font-size:1.05rem;">Tema: ${themeHtml}</p>
        <div class="tap-section-title" style="color:#ffd60a;">Com quem o celular explodiu? (+2 Penalidade)</div>
        <div class="player-tap-grid" id="bomb-loser-grid" style="margin-bottom:12px;">
          ${players
            .map(
              (p) => `
              <button type="button" class="player-tap-btn" data-bomb-loser="${p.id}">
                <span class="tap-emoji">${p.emoji}</span>
                <span class="tap-name">${escapeHtml(p.name)}</span>
                <span class="tap-badge">${p.immunity ? '🛡️' : '💥'}</span>
              </button>`
            )
            .join('')}
        </div>
        <div id="bomb-aftermath"></div>
      </div>
    `;

    $('#bomb-loser-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bomb-loser]');
      if (!btn) return;
      const pid = btn.dataset.bombLoser;
      const loser = players.find((p) => p.id === pid);
      if (!loser) return;

      $('#bomb-loser-grid').classList.add('hidden');
      let msg = '';
      if (loser.immunity) {
        Game.consumeImmunity(loser.id);
        AudioFX.success();
        msg = `🛡️ <strong>${escapeHtml(loser.name)}</strong> tinha IMUNIDADE e sobreviveu à explosão sem levar pontos!`;
      } else {
        Game.addPenalty(loser.id, 2);
        AudioFX.penalty();
        msg = `💀 <strong>${escapeHtml(loser.name)}</strong> levou <strong>+2 pontos de penalidade</strong>!<br/><br/>⚡ Prenda extra: ${escapeHtml(quickPenalty)}`;
      }

      $('#bomb-aftermath').innerHTML = `
        <p style="margin:6px 0 14px;font-size:0.95rem;line-height:1.45;">${msg}</p>
        <button type="button" class="btn btn-primary btn-block" id="btn-bomb-next">
          ${ui.activeMode === 'caos_total' ? '⚡ Próxima Rodada Caótica!' : '💣 Próxima Bomba!'}
        </button>
      `;

      $('#btn-bomb-next').addEventListener('click', () => {
        AudioFX.tap();
        proceedNextRound();
      });
    });
  }

  // =========================================================
  // MODO 6: MODO CAOS TOTAL (MISTURA DOS 5 MODOS)
  // =========================================================
  function rollChaosRound() {
    cleanupActiveGameResources();
    const pool = [
      { id: 'verdade_desafio', name: 'Verdade ou Desafio', icon: '🎭' },
      { id: 'roleta', name: 'Roleta Caótica', icon: '🎡' },
      { id: 'eu_nunca', name: 'Eu Nunca', icon: '🤫' },
      { id: 'mais_provavel', name: 'Quem é Mais Provável', icon: '👉' },
      { id: 'bomba_relogio', name: 'Bomba Relógio', icon: '💣' }
    ];

    const candidates = pool.filter((m) => m.id !== ui.lastChaosSubMode);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    ui.lastChaosSubMode = chosen.id;
    ui.chaosSubMode = chosen.id;

    dom.gameArena.innerHTML = `
      <div class="chaos-roller">
        <div class="badge-pill">⚡ MODO CAOS TOTAL</div>
        <div class="chaos-roller-icon" id="chaos-icon">⚡</div>
        <div class="chaos-roller-name" id="chaos-name">Sorteando o caos...</div>
        <p class="hint-text" style="margin:0;">Misturando todos os 5 modos imprevisivelmente!</p>
      </div>
    `;

    let ticks = 0;
    const totalTicks = 10;
    const iconEl = $('#chaos-icon');
    const nameEl = $('#chaos-name');

    const interval = setInterval(() => {
      if (ui.activeMode !== 'caos_total') {
        clearInterval(interval);
        return;
      }
      const item = pool[ticks % pool.length];
      if (iconEl) iconEl.textContent = item.icon;
      if (nameEl) nameEl.textContent = item.name;
      AudioFX.chaosRoll();
      ticks += 1;

      if (ticks >= totalTicks) {
        clearInterval(interval);
        if (iconEl) iconEl.textContent = chosen.icon;
        if (nameEl) nameEl.textContent = `SORTEADO: ${chosen.name.toUpperCase()}!`;
        AudioFX.select();
        setTimeout(() => {
          if (ui.activeMode === 'caos_total') {
            launchSubMode(chosen.id);
          }
        }, 550);
      }
    }, 85);
  }

  // =========================================================
  // VIEW: CRIADOR DE CARTAS PERSONALIZADAS
  // =========================================================
  const CATEGORY_LABELS = {
    verdade: '🗣️ Verdade',
    desafio: '🔥 Desafio',
    roleta: '🎡 Roleta',
    eu_nunca: '🤫 Eu Nunca',
    mais_provavel: '👉 Mais Provável',
    bomba_relogio: '💣 Bomba Relógio'
  };

  function renderCustomCards() {
    const cards = Game.getCustomCards();
    dom.customCardsCount.textContent = cards.length;
    dom.customPrendaGroup.classList.toggle('hidden', dom.customCategory.value !== 'mais_provavel');

    if (!cards.length) {
      dom.customCardsList.innerHTML = `<div class="empty-state">Você ainda não criou cartas personalizadas.<br/>Escreva acima para misturar no baralho da festa!</div>`;
      return;
    }

    dom.customCardsList.innerHTML = cards
      .map((c) => {
        const lvl = Data.INTENSITIES[c.intensity] || Data.INTENSITIES.sem_filtro;
        return `
          <div class="custom-card-item">
            <div class="custom-card-head">
              <div class="custom-card-badges">
                <span class="tiny-badge">${CATEGORY_LABELS[c.category] || c.category}</span>
                <span class="tiny-badge">${lvl.emoji} ${lvl.label}</span>
              </div>
              <button type="button" class="btn-delete-card" data-delete-card="${c.id}">Excluir</button>
            </div>
            <p class="custom-card-text">${escapeHtml(c.text)}</p>
            ${c.prenda ? `<p class="custom-card-prenda">⚡ Prenda: ${escapeHtml(c.prenda)}</p>` : ''}
          </div>
        `;
      })
      .join('');
  }

  // =========================================================
  // VIEW: PLACAR DA RODADA
  // =========================================================
  function renderScoreboard() {
    const isPenalties = ui.rankTab === 'penalties';
    $$('.seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.rank === ui.rankTab);
    });

    const list = isPenalties ? Game.getPenaltyRanking() : Game.getChallengeRanking();
    if (!list.length) {
      dom.scoreboardList.innerHTML = `<div class="empty-state">Cadastre jogadores na aba <strong>Jogadores</strong> para acompanhar o placar!</div>`;
      return;
    }

    dom.scoreboardList.innerHTML = list
      .map((p, idx) => {
        const medal = idx === 0 ? '👑' : `#${idx + 1}`;
        const primaryVal = isPenalties ? p.penalties : p.challenges;
        const secondaryText = isPenalties
          ? `🔥 ${p.challenges} desafios • 🤫 ${p.euNunca || 0} Eu Nunca`
          : `💀 ${p.penalties} penalidades • 🤫 ${p.euNunca || 0} Eu Nunca`;
        return `
          <div class="score-row ${idx === 0 && primaryVal > 0 ? 'top-1' : ''}">
            <div class="score-rank">${medal}</div>
            <div class="score-avatar">${p.emoji}</div>
            <div class="score-info">
              <div class="score-name">${escapeHtml(p.name)} ${p.immunity ? '🛡️' : ''}</div>
              <div class="score-meta">${secondaryText}</div>
            </div>
            <div class="score-controls">
              <button type="button" class="score-adj-btn" data-adj-player="${p.id}" data-adj-delta="-1" aria-label="Diminuir">−</button>
              <div class="score-value">${primaryVal}</div>
              <button type="button" class="score-adj-btn" data-adj-player="${p.id}" data-adj-delta="1" aria-label="Aumentar">+</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // =========================================================
  // EVENTOS GLOBAIS
  // =========================================================
  function bindEvents() {
    // Top bar
    dom.btnBackMenu.addEventListener('click', () => {
      AudioFX.tap();
      switchView('menu');
    });

    dom.btnIntensityPill.addEventListener('click', cycleIntensity);

    dom.btnToggleSound.addEventListener('click', () => {
      const next = !Game.getState().settings.sound;
      Game.setSound(next);
      syncTopBar();
      if (next) AudioFX.tap();
      showToast(next ? '🔊 Efeitos sonoros ativados' : '🔇 Som silenciado');
    });

    dom.btnToggleHaptics.addEventListener('click', () => {
      const next = !Game.getState().settings.haptics;
      Game.setHaptics(next);
      syncTopBar();
      if (next) AudioFX.vibrate(30);
      showToast(next ? '📳 Vibração ativada' : '📴 Vibração desativada');
    });

    // Bottom navigation
    $$('.bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.tap();
        switchView(btn.dataset.view);
      });
    });

    // Setup: emoji picker
    dom.btnSelectedEmoji.addEventListener('click', () => {
      AudioFX.tap();
      dom.emojiPicker.classList.toggle('hidden');
    });

    dom.emojiPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-emoji]');
      if (!btn) return;
      ui.selectedEmoji = btn.dataset.emoji;
      dom.btnSelectedEmoji.textContent = ui.selectedEmoji;
      dom.emojiPicker.classList.add('hidden');
      AudioFX.select();
      renderEmojiPicker();
    });

    // Setup: add player
    dom.addPlayerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Game.addPlayer(dom.inputPlayerName.value, ui.selectedEmoji);
      if (!res.ok) {
        AudioFX.penalty();
        showToast(res.error, 'warn');
        return;
      }
      AudioFX.select();
      dom.inputPlayerName.value = '';
      // Avança automaticamente para o próximo emoji
      const nextEmojiIdx = (Data.AVATAR_EMOJIS.indexOf(ui.selectedEmoji) + 1) % Data.AVATAR_EMOJIS.length;
      ui.selectedEmoji = Data.AVATAR_EMOJIS[nextEmojiIdx];
      dom.btnSelectedEmoji.textContent = ui.selectedEmoji;
      renderEmojiPicker();
      renderPlayersList();
    });

    // Setup: demo players
    dom.btnDemoPlayers.addEventListener('click', () => {
      AudioFX.select();
      Game.loadDemoPlayers();
      renderPlayersList();
      showToast('⚡ 4 jogadores de exemplo adicionados!');
    });

    // Setup: remove or cycle player emoji
    dom.playersList.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-player]');
      if (removeBtn) {
        AudioFX.tap();
        Game.removePlayer(removeBtn.dataset.removePlayer);
        renderPlayersList();
        return;
      }
      const emojiSpan = e.target.closest('[data-cycle-emoji]');
      if (emojiSpan) {
        const pid = emojiSpan.dataset.cycleEmoji;
        const player = Game.getPlayers().find((p) => p.id === pid);
        if (player) {
          const idx = (Data.AVATAR_EMOJIS.indexOf(player.emoji) + 1) % Data.AVATAR_EMOJIS.length;
          Game.updatePlayerEmoji(pid, Data.AVATAR_EMOJIS[idx]);
          AudioFX.tap();
          renderPlayersList();
        }
      }
    });

    // Setup: intensity selector
    dom.intensitySelector.addEventListener('click', (e) => {
      const card = e.target.closest('[data-intensity]');
      if (!card) return;
      Game.setIntensity(card.dataset.intensity);
      AudioFX.select();
      syncTopBar();
      renderIntensitySelector();
    });

    dom.toggleMixIntensities.addEventListener('change', (e) => {
      Game.setIncludeLowerIntensities(e.target.checked);
      AudioFX.tap();
    });

    dom.btnGoPlay.addEventListener('click', () => {
      AudioFX.success();
      switchView('menu');
    });

    // Menu: select game mode
    dom.modesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-mode]');
      if (!card) return;
      startMode(card.dataset.mode);
    });

    dom.btnResetDecks.addEventListener('click', () => {
      Game.resetUsedDecks();
      AudioFX.select();
      showToast('🔀 Todos os baralhos foram embaralhados novamente!');
    });

    // Custom cards creator
    dom.customCategory.addEventListener('change', () => {
      dom.customPrendaGroup.classList.toggle('hidden', dom.customCategory.value !== 'mais_provavel');
    });

    $$('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.insert;
        const input = dom.customText;
        const start = input.selectionStart || input.value.length;
        const end = input.selectionEnd || input.value.length;
        input.value = input.value.slice(0, start) + tag + input.value.slice(end);
        input.focus();
        AudioFX.tap();
      });
    });

    dom.customCardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Game.addCustomCard({
        category: dom.customCategory.value,
        intensity: dom.customIntensity.value,
        text: dom.customText.value,
        prenda: dom.customPrenda.value
      });
      if (!res.ok) {
        AudioFX.penalty();
        showToast(res.error, 'warn');
        return;
      }
      AudioFX.success();
      dom.customText.value = '';
      dom.customPrenda.value = '';
      renderCustomCards();
      showToast('✨ Carta personalizada adicionada ao baralho da festa!');
    });

    dom.customCardsList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-delete-card]');
      if (!del) return;
      Game.deleteCustomCard(del.dataset.deleteCard);
      AudioFX.tap();
      renderCustomCards();
      showToast('Carta removida.');
    });

    // Scoreboard
    $$('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.rankTab = btn.dataset.rank;
        AudioFX.tap();
        renderScoreboard();
      });
    });

    dom.scoreboardList.addEventListener('click', (e) => {
      const adj = e.target.closest('[data-adj-player]');
      if (!adj) return;
      const pid = adj.dataset.adjPlayer;
      const delta = Number(adj.dataset.adjDelta);
      if (ui.rankTab === 'penalties') {
        Game.addPenalty(pid, delta);
      } else {
        Game.addChallenge(pid, delta);
      }
      AudioFX.tap();
      renderScoreboard();
    });

    dom.btnResetScores.addEventListener('click', () => {
      Game.resetScores();
      AudioFX.tap();
      renderScoreboard();
      showToast('🔄 Placar da rodada zerado!');
    });

    // Resize listener for roulette canvas
    window.addEventListener('resize', () => {
      if (ui.activeWheel) ui.activeWheel.resize();
    });
  }

  // =========================================================
  // PWA SERVICE WORKER (offline-first quando servido via HTTP/HTTPS)
  // =========================================================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // Inicialização
  function init() {
    AudioFX.init();
    syncTopBar();
    bindEvents();
    registerServiceWorker();

    // Se já tem 2+ jogadores salvos, abre no Menu; caso contrário, na Configuração
    if (Game.canStartGame()) {
      switchView('menu');
    } else {
      switchView('setup');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
