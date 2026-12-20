// Resenha Caótica — Controlador Principal (Design Editorial Papel & Tinta)

(function (global) {
  'use strict';

  const AudioFX = global.ResenhaAudio;
  const Data = global.ResenhaData;
  const Game = global.ResenhaGame;
  const RouletteWheel = global.ResenhaRoulette;

  const ui = {
    currentView: 'setup',
    selectedEmoji: Data.AVATAR_EMOJIS[0],
    rankTab: 'penalties',
    activeMode: null,
    chaosSubMode: null,
    lastChaosSubMode: null,
    activeWheel: null,
    bombTimerId: null,
    bombTickTimeoutId: null,
    bombRunning: false,
    bombPasses: 0,
    countdownActive: false,
    deferredInstallPrompt: null,
    isIosInstallable: false
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const dom = {
    views: {
      setup: $('#view-setup'),
      menu: $('#view-menu'),
      game: $('#view-game'),
      custom: $('#view-custom'),
      scoreboard: $('#view-scoreboard'),
      gps: $('#view-gps')
    },
    btnBackMenu: $('#btn-back-menu'),
    btnInstallApp: $('#btn-install-app'),
    installModal: $('#install-modal'),
    btnCloseInstallModal: $('#btn-close-install-modal'),
    btnInstallModalOk: $('#btn-install-modal-ok'),
    headerSubtitle: $('#header-subtitle'),
    btnIntensityPill: $('#btn-intensity-pill'),
    btnToggleAdult: $('#btn-toggle-adult'),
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
    adultTierSelector: $('#adult-tier-selector'),
    adultTierLabel: $('#adult-tier-label'),
    adultTierHint: $('#adult-tier-hint'),
    btnGoPlay: $('#btn-go-play'),
    menuPlayersSummary: $('#menu-players-summary'),
    menuCurrentTurn: $('#menu-current-turn'),
    menuAdultSelector: $('#menu-adult-selector'),
    menuAdultHint: $('#menu-adult-hint'),
    modesGrid: $('#modes-grid'),
    btnResetDecks: $('#btn-reset-decks'),
    gameArena: $('#game-arena'),
    customCardForm: $('#custom-card-form'),
    customCategory: $('#custom-category'),
    customIntensity: $('#custom-intensity'),
    customText: $('#custom-text'),
    customPrendaGroup: $('#custom-prenda-group'),
    customPrenda: $('#custom-prenda'),
    customAdultTier: $('#custom-adult-tier'),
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
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2400);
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
      showToast('Cadastre pelo menos 2 jogadores.', 'warn');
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
      dom.headerSubtitle.textContent = 'MESA';
      renderSetup();
    } else if (viewName === 'menu') {
      dom.headerSubtitle.textContent = 'BARALHO';
      renderMenu();
    } else if (viewName === 'custom') {
      dom.headerSubtitle.textContent = 'OFICINA';
      renderCustomCards();
    } else if (viewName === 'scoreboard') {
      dom.headerSubtitle.textContent = 'PLACAR';
      renderScoreboard();
    } else if (viewName === 'gps') {
      dom.headerSubtitle.textContent = 'RUA · GPS';
      if (global.ResenhaGPS) global.ResenhaGPS.onEnterView();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncTopBar() {
    const level = Data.INTENSITIES[Game.getIntensity()];
    dom.intensityPillEmoji.textContent = level.emoji;
    dom.intensityPillText.textContent = level.label;

    const tier = Game.getAdultTier();
    const tierInfo = Data.ADULT_TIERS[tier] || Data.ADULT_TIERS[0];
    dom.btnToggleAdult.textContent = tierInfo.short;
    dom.btnToggleAdult.classList.toggle('active', tier > 0 && tier < 3);
    dom.btnToggleAdult.classList.toggle('tier-3', tier === 3);
    dom.btnToggleAdult.setAttribute('aria-pressed', String(tier > 0));

    const soundOn = Game.getState().settings.sound;
    dom.btnToggleSound.textContent = soundOn ? '🔊' : '🔇';
    dom.btnToggleSound.classList.toggle('active', soundOn);
    dom.btnToggleSound.classList.toggle('muted', !soundOn);

    const hapticsOn = Game.getState().settings.haptics;
    dom.btnToggleHaptics.textContent = hapticsOn ? '📳' : '📴';
    dom.btnToggleHaptics.classList.toggle('active', hapticsOn);
    dom.btnToggleHaptics.classList.toggle('muted', !hapticsOn);
  }

  function setAdultTierUI(nextTier) {
    const level = Math.max(0, Math.min(3, Number(nextTier) || 0));
    Game.setAdultTier(level);
    AudioFX.select();
    syncTopBar();
    const info = Data.ADULT_TIERS[level];
    showToast(level === 0 ? 'Modo +18 desligado.' : `${info.label}: ${info.hint}`);
    if (ui.currentView === 'menu') renderMenu();
    if (ui.currentView === 'setup') renderIntensitySelector();
  }

  function cycleAdultTier() {
    const next = (Game.getAdultTier() + 1) % Data.ADULT_TIERS.length;
    setAdultTierUI(next);
  }

  function cycleIntensity() {
    const order = ['esquenta', 'sem_filtro', 'caos_extremo'];
    const nextIdx = (order.indexOf(Game.getIntensity()) + 1) % order.length;
    Game.setIntensity(order[nextIdx]);
    AudioFX.select();
    syncTopBar();
    const info = Data.INTENSITIES[order[nextIdx]];
    showToast(`Nível: ${info.label}`);
    if (ui.currentView === 'setup') renderIntensitySelector();
    if (ui.currentView === 'menu') renderMenu();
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
      dom.playersList.innerHTML = `<div class="empty-state">Nenhum nome na mesa.</div>`;
    } else {
      dom.playersList.innerHTML = players
        .map(
          (p) => `
          <div class="player-chip">
            <span class="chip-emoji" data-cycle-emoji="${p.id}" title="Trocar avatar">${p.emoji}</span>
            <span>${escapeHtml(p.name)}</span>
            <button type="button" class="chip-remove" data-remove-player="${p.id}" aria-label="Remover ${escapeHtml(p.name)}">×</button>
          </div>`
        )
        .join('');
    }

    const ready = Game.canStartGame();
    dom.btnGoPlay.disabled = !ready;
    dom.setupMinHint.textContent = ready
      ? `${players.length} na roda.`
      : `Falta${players.length === 1 ? '' : 'm'} ${2 - players.length}.`;
  }

  function renderIntensitySelector() {
    const active = Game.getIntensity();
    const levels = Object.values(Data.INTENSITIES);
    dom.intensitySelector.innerHTML = levels
      .map(
        (lvl, idx) => `
        <button type="button" class="intensity-card ${lvl.id === active ? 'active' : ''}" data-intensity="${lvl.id}">
          <div class="intensity-left">
            <span class="intensity-code">0${idx + 1}</span>
            <span class="intensity-name">${lvl.label}</span>
          </div>
          <span class="intensity-emoji">${lvl.emoji}</span>
        </button>`
      )
      .join('');

    dom.toggleMixIntensities.checked = Game.getState().includeLowerIntensities;

    const currentTier = Game.getAdultTier();
    const tierInfo = Data.ADULT_TIERS[currentTier] || Data.ADULT_TIERS[0];
    if (dom.adultTierLabel) dom.adultTierLabel.textContent = tierInfo.label;
    if (dom.adultTierHint) dom.adultTierHint.textContent = tierInfo.hint;
    if (dom.adultTierSelector) {
      dom.adultTierSelector.innerHTML = Data.ADULT_TIERS.map(
        (t) =>
          `<button type="button" class="adult-tier-btn ${t.level === currentTier ? 'active' : ''}" data-tier="${t.level}">${t.pill}</button>`
      ).join('');
    }
  }

  function renderSetup() {
    renderEmojiPicker();
    dom.btnSelectedEmoji.textContent = ui.selectedEmoji;
    renderPlayersList();
    renderIntensitySelector();
  }

  // =========================================================
  // VIEW: MENU PRINCIPAL (GRID EDITORIAL ASSIMÉTRICO)
  // =========================================================
  function renderMenu() {
    const players = Game.getPlayers();
    const current = Game.getCurrentPlayer();
    dom.menuPlayersSummary.textContent = `${players.length}`;
    dom.menuCurrentTurn.textContent = current ? `${current.emoji} ${current.name}` : '—';

    const activeTier = Game.getAdultTier();
    const tierInfo = Data.ADULT_TIERS[activeTier] || Data.ADULT_TIERS[0];
    const tierSuffix = activeTier > 0 ? ` · ${tierInfo.short}` : '';

    if (dom.menuAdultHint) dom.menuAdultHint.textContent = tierInfo.hint;
    if (dom.menuAdultSelector) {
      dom.menuAdultSelector.innerHTML = Data.ADULT_TIERS.map(
        (t) =>
          `<button type="button" class="adult-tier-btn ${t.level === activeTier ? 'active' : ''}" data-tier="${t.level}">${t.pill}</button>`
      ).join('');
    }

    dom.modesGrid.innerHTML = Data.GAME_MODES.map((mode, idx) => {
      const num = '0' + (idx + 1);
      let tagText = mode.badge;
      if (mode.id === 'verdade_desafio') {
        const count = Game.getDeckForCategory('verdade').length + Game.getDeckForCategory('desafio').length;
        tagText = `${count} cartas${tierSuffix}`;
      } else if (mode.id !== 'caos_total') {
        const count = Game.getDeckForCategory(mode.id).length;
        tagText = `${count} cartas${tierSuffix}`;
      } else {
        tagText = activeTier > 0 ? `5 modos${tierSuffix}` : '5 modos em 1';
      }
      return `
        <button type="button" class="mode-card" data-mode="${mode.id}" data-index="${idx}">
          ${idx === 0 ? `<span class="mode-num-big">${num}</span>` : `<span class="mode-num">${num} · ${mode.icon}</span>`}
          <span class="mode-card-title">${mode.name}</span>
          <span class="mode-card-tag">${tagText}</span>
        </button>
      `;
    }).join('');
  }

  // =========================================================
  // HELPERS DA ARENA DE JOGO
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
        ${p.immunity ? '<span class="immunity-chip">IMUNE 1x</span>' : `<span class="turn-stats">💀 ${p.penalties} &nbsp;·&nbsp; 🔥 ${p.challenges}</span>`}
      </div>
    `;
  }

  function renderChaosHeader(subModeName) {
    if (ui.activeMode !== 'caos_total') return '';
    return `
      <div class="chaos-banner">
        <span>CAOS TOTAL</span>
        <span>${subModeName}</span>
      </div>
    `;
  }

  function createFlipCardMarkup({
    backKicker,
    backTitle,
    backItalic,
    categoryLabel,
    playedCount,
    totalCount,
    bodyHtml,
    subBoxHtml = '',
    intensityId,
    isCustom = false,
    adultTier = 0
  }) {
    const intensity = Data.INTENSITIES[intensityId] || Data.INTENSITIES[Game.getIntensity()];
    const numStr = `${String(playedCount).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
    const tierMeta = Data.ADULT_TIERS[adultTier] || Data.ADULT_TIERS[0];
    const adultBadge =
      adultTier > 0
        ? `<span class="card-adult-stamp ${adultTier === 3 ? 'tier-3' : ''}">${tierMeta.stamp}</span>`
        : '';
    return `
      <div class="flip-scene">
        <div class="flip-card" id="active-flip-card">
          <div class="card-face card-face-back">
            <div class="card-back-top">
              <span>${backKicker}${adultTier > 0 ? ' · ' + tierMeta.short : ''}</span>
              <span>${numStr}</span>
            </div>
            <div class="card-back-title">
              ${backTitle}
              <em>${backItalic}</em>
            </div>
            <div class="card-tap-cta">Virar carta →</div>
          </div>
          <div class="card-face card-face-front">
            <div class="card-meta-row">
              <span class="card-category-pill">${categoryLabel}${adultBadge}</span>
              <span class="card-counter">${numStr}</span>
            </div>
            <div class="card-main-text">${bodyHtml}</div>
            ${subBoxHtml}
            <div class="card-footer-tags">
              <span>${intensity.label}</span>
              <span>${isCustom ? 'Carta própria' : 'Resenha Caótica'}</span>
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
      showToast('Cadastre pelo menos 2 jogadores.', 'warn');
      switchView('setup');
      return;
    }
    AudioFX.select();
    cleanupActiveGameResources();
    ui.activeMode = modeId;
    const modeInfo = Data.GAME_MODES.find((m) => m.id === modeId);
    dom.headerSubtitle.textContent = modeInfo ? modeInfo.shortName.toUpperCase() : 'JOGO';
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
      ${renderChaosHeader('Verdade ou Desafio')}
      ${renderTurnBanner('Na vez')}
      <div class="vd-choice-grid">
        <button type="button" class="vd-choice-btn truth" id="btn-pick-verdade">
          <span class="vd-choice-num">01</span>
          <span class="vd-choice-title">Verdade</span>
          <span class="vd-choice-sub">Sem filtro</span>
        </button>
        <button type="button" class="vd-choice-btn dare" id="btn-pick-desafio">
          <span class="vd-choice-num">02</span>
          <span class="vd-choice-title">Desafio</span>
          <span class="vd-choice-sub">Na hora</span>
        </button>
      </div>
      <button type="button" class="btn btn-paper btn-block" id="btn-pick-random">
        Sortear entre os dois
      </button>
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
      showToast(`Baralho de ${type === 'verdade' ? 'Verdades' : 'Desafios'} reembaralhado.`);
    }

    const player = Game.getCurrentPlayer();
    const formatted = Game.formatDynamicText(draw.card.text, player);
    const isTruth = type === 'verdade';

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Verdade ou Desafio')}
      ${renderTurnBanner(isTruth ? 'Verdade' : 'Desafio')}
      ${createFlipCardMarkup({
        backKicker: 'VERDADE OU DESAFIO',
        backTitle: isTruth ? 'Verdade' : 'Desafio',
        backItalic: player ? player.name : '',
        categoryLabel: isTruth ? 'Verdade' : 'Desafio',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: formatted.html,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom,
        adultTier: Game.getCardAdultTier(draw.card)
      })}
      <div id="vd-actions" class="action-stack hidden">
        <button type="button" class="btn btn-ink btn-block" id="btn-vd-done">
          Cumpriu (+1 desafio)
        </button>
        ${
          player && player.immunity
            ? `<button type="button" class="btn btn-paper btn-block" id="btn-vd-immunity">
                Usar imunidade (0 penalidade)
              </button>`
            : ''
        }
        <button type="button" class="btn btn-outline-accent btn-block" id="btn-vd-skip">
          Pular / Arregar (+2 penalidades)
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
      showToast(`${player.name}: +1 desafio.`);
      proceedNextRound();
    });

    const immBtn = $('#btn-vd-immunity');
    if (immBtn) {
      immBtn.addEventListener('click', () => {
        Game.consumeImmunity(player.id);
        AudioFX.success();
        showToast(`${player.name} usou imunidade.`);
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
            <span>ARREGOU · +2 PENALIDADES</span>
            <span>${player.emoji} ${escapeHtml(player.name)}</span>
          </div>
          <p>${escapeHtml(quickPenalty)}</p>
          <button type="button" class="btn btn-ink btn-block" id="btn-vd-after-penalty">
            Próxima rodada →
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
      ${renderChaosHeader('Roleta de Prendas')}
      ${renderTurnBanner('Gira a roleta')}
      <div class="sheet">
        <div class="roulette-stage">
          <div class="roulette-pointer" aria-hidden="true"></div>
          <canvas id="roulette-canvas" width="310" height="310"></canvas>
        </div>
        <button type="button" class="btn btn-accent btn-block" id="btn-spin-wheel" style="margin-top:12px;">
          Girar roleta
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
      btn.textContent = 'Girando...';
      $('#roulette-result-area').innerHTML = '';

      wheel.spin((slice) => {
        btn.disabled = false;
        btn.textContent = 'Girar novamente';
        renderRouletteOutcome(slice, player);
      });
    };

    $('#btn-spin-wheel').addEventListener('click', triggerSpin);
    canvas.addEventListener('click', triggerSpin);
  }

  function renderRouletteOutcome(slice, player) {
    const draw = Game.drawCard('roleta');
    if (draw && draw.reshuffled) {
      showToast('Cartas da Roleta reembaralhadas.');
    }

    const ruleFormatted = Game.formatDynamicText(slice.baseRule, player);
    const twistFormatted = draw
      ? Game.formatDynamicText(draw.card.text, player)
      : null;

    const area = $('#roulette-result-area');
    const isImmunity = slice.actionType === 'immunity';

    area.innerHTML = `
      <div class="roulette-result-card">
        <div class="roulette-result-title">
          <span>${slice.icon}</span>
          <h3>${escapeHtml(slice.fullTitle)}</h3>
        </div>
        <p class="roulette-result-rule">${ruleFormatted.html}</p>
        ${
          twistFormatted && !isImmunity
            ? `
            <div class="roulette-twist-box">
              <small>Carta bônus · ${draw.playedCount}/${draw.totalCount}${Game.getCardAdultTier(draw.card) > 0 ? ' · ' + Data.ADULT_TIERS[Game.getCardAdultTier(draw.card)].stamp : ''}</small>
              <p>${twistFormatted.html}</p>
            </div>`
            : ''
        }
        <div class="action-stack">
          ${
            isImmunity
              ? `<button type="button" class="btn btn-ink btn-block" id="btn-roulette-grant-immunity">
                  Ativar imunidade · ${escapeHtml(player.name)}
                </button>`
              : `
              <div class="action-row-2">
                <button type="button" class="btn btn-ink" id="btn-roulette-done">
                  Cumprido (+1)
                </button>
                <button type="button" class="btn btn-outline-accent" id="btn-roulette-fail">
                  Arregou (+2)
                </button>
              </div>
              <button type="button" class="btn btn-paper btn-block" id="btn-roulette-next">
                Próxima rodada →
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
        showToast(`${player.name}: imunidade ativa.`);
        proceedNextRound();
      });
    } else {
      $('#btn-roulette-done').addEventListener('click', () => {
        Game.addChallenge(player.id, 1);
        AudioFX.success();
        showToast(`${player.name}: +1 desafio.`);
        proceedNextRound();
      });
      $('#btn-roulette-fail').addEventListener('click', () => {
        Game.addPenalty(player.id, 2);
        AudioFX.penalty();
        showToast(`${player.name}: +2 penalidades.`, 'warn');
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
      showToast('Baralho de Eu Nunca reembaralhado.');
    }

    const formatted = Game.formatDynamicText(draw.card.text);
    const selectedIds = new Set();
    const players = Game.getPlayers();

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Eu Nunca')}
      ${createFlipCardMarkup({
        backKicker: 'CONFISSÃO',
        backTitle: 'Eu Nunca',
        backItalic: 'Sem limites',
        categoryLabel: 'Eu Nunca',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: formatted.html,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom,
        adultTier: Game.getCardAdultTier(draw.card)
      })}
      <div id="eununca-board" class="hidden">
        <div class="tap-section-title">Quem já fez toca no próprio nome</div>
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
        <button type="button" class="btn btn-ink btn-block" id="btn-eununca-confirm" style="margin-top:12px;">
          Ninguém fez →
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
          ? 'Ninguém fez →'
          : `Registrar ${n} ponto${n > 1 ? 's' : ''} →`;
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
        btn.querySelector('.tap-badge').textContent = '+1';
        AudioFX.select();
      }
      updateBtnLabel();
    });

    confirmBtn.addEventListener('click', () => {
      if (selectedIds.size > 0) {
        selectedIds.forEach((pid) => Game.addEuNuncaPoint(pid, 1));
        AudioFX.penalty();
        showToast(`${selectedIds.size} ponto(s) no placar.`);
      } else {
        AudioFX.tap();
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
      showToast('Baralho de Mais Provável reembaralhado.');
    }

    const formatted = Game.formatDynamicText(draw.card.text);
    const prendaRaw = draw.card.prenda || Game.drawQuickPenalty();
    const prendaFormatted = Game.formatDynamicText(prendaRaw);
    const players = Game.getPlayers();
    let votedPlayerId = null;

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Mais Provável')}
      ${createFlipCardMarkup({
        backKicker: 'VOTAÇÃO',
        backTitle: 'Quem é mais provável?',
        backItalic: 'No 3, apontem',
        categoryLabel: 'Votação',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: formatted.html,
        subBoxHtml: `
          <div class="card-sub-box">
            <strong>Prenda do mais votado</strong>
            <p>${prendaFormatted.html}</p>
          </div>
        `,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom,
        adultTier: Game.getCardAdultTier(draw.card)
      })}
      <div id="mp-controls" class="action-stack hidden">
        <button type="button" class="btn btn-accent btn-block" id="btn-mp-countdown">
          Contagem 3 · 2 · 1
        </button>
        <div class="tap-section-title">Mais votado da roda</div>
        <div class="player-tap-grid" id="mp-grid">
          ${players
            .map(
              (p) => `
              <button type="button" class="player-tap-btn" data-mp-player="${p.id}">
                <span class="tap-emoji">${p.emoji}</span>
                <span class="tap-name">${escapeHtml(p.name)}</span>
                <span class="tap-badge">${p.immunity ? 'IMUNE' : ''}</span>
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
        <div class="sheet" style="margin-top:4px;">
          <p style="margin:0 0 12px;font-family:var(--font-display);font-size:1.1rem;font-weight:800;">
            Escolhido: <span class="player-tag tag-p1">${target.emoji} ${escapeHtml(target.name)}</span>
          </p>
          <div class="action-stack">
            <button type="button" class="btn btn-ink btn-block" id="btn-mp-done">
              Cumpriu a prenda (+1)
            </button>
            ${
              target.immunity
                ? `<button type="button" class="btn btn-paper btn-block" id="btn-mp-imm">
                    Usar imunidade
                  </button>`
                : ''
            }
            <button type="button" class="btn btn-outline-accent btn-block" id="btn-mp-skip">
              Arregou (+2 penalidades)
            </button>
          </div>
        </div>
      `;

      $('#btn-mp-done').addEventListener('click', () => {
        Game.addChallenge(target.id, 1);
        AudioFX.success();
        showToast(`${target.name}: +1 desafio.`);
        proceedNextRound();
      });

      const immBtn = $('#btn-mp-imm');
      if (immBtn) {
        immBtn.addEventListener('click', () => {
          Game.consumeImmunity(target.id);
          AudioFX.success();
          showToast(`${target.name} usou imunidade.`);
          proceedNextRound();
        });
      }

      $('#btn-mp-skip').addEventListener('click', () => {
        Game.addPenalty(target.id, 2);
        AudioFX.penalty();
        showToast(`${target.name}: +2 penalidades.`, 'warn');
        proceedNextRound();
      });
    });
  }

  function runCountdown() {
    ui.countdownActive = true;
    const steps = [
      { num: '3', label: 'PREPARAR' },
      { num: '2', label: 'ESCOLHER' },
      { num: '1', label: 'SEM HESITAR' },
      { num: '→', label: 'APONTEM!' }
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
      dom.countdownNumber.style.animation = 'countPop 0.5s ease';

      const isFinal = idx === steps.length - 1;
      AudioFX.countdownBeep(isFinal);

      idx++;
      if (idx < steps.length) {
        setTimeout(showStep, 820);
      } else {
        setTimeout(() => {
          dom.countdownOverlay.classList.add('hidden');
          ui.countdownActive = false;
        }, 900);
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
      showToast('Temas da Bomba Relógio reembaralhados.');
    }

    const themeText = Game.formatDynamicText(draw.card.text).html;
    ui.bombPasses = 0;

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Bomba Relógio')}
      ${createFlipCardMarkup({
        backKicker: 'BATATA QUENTE',
        backTitle: 'Bomba Relógio',
        backItalic: '15s — 45s ocultos',
        categoryLabel: 'Tema',
        playedCount: draw.playedCount,
        totalCount: draw.totalCount,
        bodyHtml: themeText,
        subBoxHtml: `
          <div class="card-sub-box">
            <strong>Regra</strong>
            <p>Fale uma resposta e passe o celular antes de explodir.</p>
          </div>
        `,
        intensityId: draw.card.intensity,
        isCustom: draw.card.isCustom,
        adultTier: Game.getCardAdultTier(draw.card)
      })}
      <div id="bomb-start-wrap" class="hidden">
        <button type="button" class="btn btn-accent btn-block" id="btn-bomb-ignite" style="min-height:54px;">
          Acender pavio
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

    const totalDurationMs = (15 + Math.random() * 30) * 1000;
    const startTime = performance.now();

    dom.gameArena.innerHTML = `
      ${renderChaosHeader('Bomba Relógio')}
      <div class="bomb-stage">
        <div class="bomb-theme-box">
          <small>Tema ativo</small>
          <h3>${themeHtml}</h3>
        </div>
        <div class="bomb-center-row">
          <div class="bomb-visual" id="bomb-visual">💣</div>
          <div class="bomb-status-text">Fale uma palavra e passe o aparelho.</div>
        </div>
        <button type="button" class="btn btn-accent btn-block" id="btn-bomb-pass" style="min-height:56px;">
          Passei (0)
        </button>
        <button type="button" class="ink-link" id="btn-bomb-abort" style="color:var(--paper);border-color:rgba(244,239,230,0.4);">
          Cancelar
        </button>
      </div>
    `;

    const bombVisual = $('#bomb-visual');
    const passBtn = $('#btn-bomb-pass');

    passBtn.addEventListener('click', () => {
      if (!ui.bombRunning) return;
      ui.bombPasses += 1;
      AudioFX.tap();
      passBtn.textContent = `Passei (${ui.bombPasses})`;
    });

    $('#btn-bomb-abort').addEventListener('click', () => {
      cleanupActiveGameResources();
      renderBombaRelogioMode();
    });

    const scheduleNextTick = () => {
      if (!ui.bombRunning) return;
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / totalDurationMs);

      AudioFX.bombTick(progress);
      if (bombVisual) {
        bombVisual.classList.add('tick-pulse');
        setTimeout(() => bombVisual && bombVisual.classList.remove('tick-pulse'), 90);
      }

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
      ${renderChaosHeader('Bomba Relógio')}
      <div class="penalty-box">
        <div class="penalty-box-header">
          <span>EXPLODIU · ${ui.bombPasses} PASSES</span>
          <span>+2 PENALIDADES</span>
        </div>
        <p>${themeHtml}</p>
        <div class="tap-section-title">Com quem estourou?</div>
        <div class="player-tap-grid" id="bomb-loser-grid" style="margin-bottom:12px;">
          ${players
            .map(
              (p) => `
              <button type="button" class="player-tap-btn" data-bomb-loser="${p.id}">
                <span class="tap-emoji">${p.emoji}</span>
                <span class="tap-name">${escapeHtml(p.name)}</span>
                <span class="tap-badge">${p.immunity ? 'IMUNE' : ''}</span>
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
        msg = `${escapeHtml(loser.name)} usou imunidade e escapou sem pontos.`;
      } else {
        Game.addPenalty(loser.id, 2);
        AudioFX.penalty();
        msg = `${escapeHtml(loser.name)}: +2 penalidades. Prenda: ${escapeHtml(quickPenalty)}`;
      }

      $('#bomb-aftermath').innerHTML = `
        <p style="font-size:1rem;margin:6px 0 14px;">${msg}</p>
        <button type="button" class="btn btn-ink btn-block" id="btn-bomb-next">
          ${ui.activeMode === 'caos_total' ? 'Próxima rodada →' : 'Nova bomba →'}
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
      { id: 'roleta', name: 'Roleta de Prendas', icon: '🎡' },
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
        <span class="chaos-roller-kicker">MODO CAOS TOTAL · SORTEIO</span>
        <div class="chaos-roller-icon" id="chaos-icon">⚡</div>
        <div class="chaos-roller-name" id="chaos-name">Sorteando...</div>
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
        if (nameEl) nameEl.textContent = chosen.name;
        AudioFX.select();
        setTimeout(() => {
          if (ui.activeMode === 'caos_total') {
            launchSubMode(chosen.id);
          }
        }, 520);
      }
    }, 85);
  }

  // =========================================================
  // VIEW: CRIADOR DE CARTAS
  // =========================================================
  const CATEGORY_LABELS = {
    verdade: 'Verdade',
    desafio: 'Desafio',
    roleta: 'Roleta',
    eu_nunca: 'Eu Nunca',
    mais_provavel: 'Mais Provável',
    bomba_relogio: 'Bomba Relógio'
  };

  function renderCustomCards() {
    const cards = Game.getCustomCards();
    dom.customCardsCount.textContent = cards.length;
    dom.customPrendaGroup.classList.toggle('hidden', dom.customCategory.value !== 'mais_provavel');

    if (!cards.length) {
      dom.customCardsList.innerHTML = `<div class="empty-state">Nenhuma carta criada.</div>`;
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
                <span class="tiny-badge">${lvl.label}</span>
                ${Game.getCardAdultTier(c) > 0 ? `<span class="card-adult-stamp ${Game.getCardAdultTier(c) === 3 ? 'tier-3' : ''}" style="margin:0;">${Data.ADULT_TIERS[Game.getCardAdultTier(c)].short}</span>` : ''}
              </div>
              <button type="button" class="btn-delete-card" data-delete-card="${c.id}">Excluir</button>
            </div>
            <p class="custom-card-text">${escapeHtml(c.text)}</p>
            ${c.prenda ? `<p class="custom-card-prenda">Prenda: ${escapeHtml(c.prenda)}</p>` : ''}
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
      dom.scoreboardList.innerHTML = `<div class="empty-state">Sem jogadores na roda.</div>`;
      return;
    }

    dom.scoreboardList.innerHTML = list
      .map((p, idx) => {
        const rankStr = String(idx + 1).padStart(2, '0');
        const primaryVal = isPenalties ? p.penalties : p.challenges;
        const secondaryText = isPenalties
          ? `${p.challenges} desafios · ${p.euNunca || 0} Eu Nunca`
          : `${p.penalties} penalidades · ${p.euNunca || 0} Eu Nunca`;
        return `
          <div class="score-row ${idx === 0 && primaryVal > 0 ? 'top-1' : ''}">
            <div class="score-rank">${rankStr}</div>
            <div class="score-avatar">${p.emoji}</div>
            <div class="score-info">
              <div class="score-name">${escapeHtml(p.name)} ${p.immunity ? '· IMUNE' : ''}</div>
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
    dom.btnBackMenu.addEventListener('click', () => {
      AudioFX.tap();
      switchView('menu');
    });

    dom.btnIntensityPill.addEventListener('click', cycleIntensity);
    dom.btnToggleAdult.addEventListener('click', cycleAdultTier);

    dom.btnToggleSound.addEventListener('click', () => {
      const next = !Game.getState().settings.sound;
      Game.setSound(next);
      syncTopBar();
      if (next) AudioFX.tap();
      showToast(next ? 'Som ligado.' : 'Som mudo.');
    });

    dom.btnToggleHaptics.addEventListener('click', () => {
      const next = !Game.getState().settings.haptics;
      Game.setHaptics(next);
      syncTopBar();
      if (next) AudioFX.vibrate(25);
      showToast(next ? 'Vibração ligada.' : 'Vibração desligada.');
    });

    $$('.bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.tap();
        switchView(btn.dataset.view);
      });
    });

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
      const nextEmojiIdx = (Data.AVATAR_EMOJIS.indexOf(ui.selectedEmoji) + 1) % Data.AVATAR_EMOJIS.length;
      ui.selectedEmoji = Data.AVATAR_EMOJIS[nextEmojiIdx];
      dom.btnSelectedEmoji.textContent = ui.selectedEmoji;
      renderEmojiPicker();
      renderPlayersList();
    });

    dom.btnDemoPlayers.addEventListener('click', () => {
      AudioFX.select();
      Game.loadDemoPlayers();
      renderPlayersList();
    });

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

    if (dom.adultTierSelector) {
      dom.adultTierSelector.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tier]');
        if (!btn) return;
        setAdultTierUI(Number(btn.dataset.tier));
      });
    }

    if (dom.menuAdultSelector) {
      dom.menuAdultSelector.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tier]');
        if (!btn) return;
        setAdultTierUI(Number(btn.dataset.tier));
      });
    }

    dom.btnGoPlay.addEventListener('click', () => {
      AudioFX.success();
      switchView('menu');
    });

    dom.modesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-mode]');
      if (!card) return;
      startMode(card.dataset.mode);
    });

    dom.btnResetDecks.addEventListener('click', () => {
      Game.resetUsedDecks();
      AudioFX.select();
      showToast('Baralhos reembaralhados.');
    });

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
        prenda: dom.customPrenda.value,
        adultTier: Number(dom.customAdultTier.value)
      });
      if (!res.ok) {
        AudioFX.penalty();
        showToast(res.error, 'warn');
        return;
      }
      AudioFX.success();
      dom.customText.value = '';
      dom.customPrenda.value = '';
      dom.customAdultTier.value = '0';
      renderCustomCards();
      showToast('Carta salva no baralho.');
    });

    dom.customCardsList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-delete-card]');
      if (!del) return;
      Game.deleteCustomCard(del.dataset.deleteCard);
      AudioFX.tap();
      renderCustomCards();
    });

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
      showToast('Placar zerado.');
    });

    window.addEventListener('resize', () => {
      if (ui.activeWheel) ui.activeWheel.resize();
    });
  }

  function setupInstallPrompt() {
    const isStandalone =
      (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches) ||
      global.navigator.standalone === true;

    if (isStandalone) {
      dom.btnInstallApp.classList.add('hidden');
      return;
    }

    const ua = global.navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);

    if (isIos && isSafari) {
      ui.isIosInstallable = true;
      dom.btnInstallApp.classList.remove('hidden');
    }

    global.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      dom.btnInstallApp.classList.remove('hidden');
    });

    global.addEventListener('appinstalled', () => {
      ui.deferredInstallPrompt = null;
      ui.isIosInstallable = false;
      dom.btnInstallApp.classList.add('hidden');
      showToast('App instalado na tela inicial.');
    });

    const closeModal = () => dom.installModal.classList.add('hidden');
    dom.btnCloseInstallModal.addEventListener('click', () => {
      AudioFX.tap();
      closeModal();
    });
    dom.btnInstallModalOk.addEventListener('click', () => {
      AudioFX.tap();
      closeModal();
    });
    dom.installModal.addEventListener('click', (e) => {
      if (e.target === dom.installModal) closeModal();
    });

    dom.btnInstallApp.addEventListener('click', async () => {
      AudioFX.select();
      if (ui.deferredInstallPrompt) {
        ui.deferredInstallPrompt.prompt();
        try {
          const choice = await ui.deferredInstallPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            dom.btnInstallApp.classList.add('hidden');
          }
        } catch (_) {}
        ui.deferredInstallPrompt = null;
      } else if (ui.isIosInstallable) {
        dom.installModal.classList.remove('hidden');
      }
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        global.location.reload();
      });
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (reg && typeof reg.update === 'function') reg.update().catch(() => {});
      }).catch(() => {});
    }
  }

  function init() {
    global.ResenhaUI = { showToast, switchView };
    AudioFX.init();
    syncTopBar();
    bindEvents();
    setupInstallPrompt();
    registerServiceWorker();

    const params = new URLSearchParams(global.location.search || '');
    const roomParam = params.get('sala');
    if (roomParam && global.ResenhaGPS) {
      global.ResenhaGPS.setPrefillCode(roomParam);
      switchView('gps');
      return;
    }

    if (Game.canStartGame()) {
      switchView('menu');
    } else {
      switchView('setup');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
