// Resenha Caótica — Estado da Partida, Anti-Repetição e Nomes Dinâmicos

(function (global) {
  'use strict';

  const STORAGE_KEY = 'resenha_caotica_state_v1';

  function createDefaultState() {
    return {
      players: [],
      intensity: 'sem_filtro',
      includeLowerIntensities: false,
      currentTurnIndex: 0,
      customCards: [],
      usedCards: {}, // key: `${category}:${intensityKey}` -> [cardId, ...]
      usedQuickPenalties: [],
      settings: {
        sound: true,
        haptics: true,
        adultTier: 0
      },
      roundCount: 0
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const rawSettings = parsed.settings || {};
      const migratedTier =
        typeof rawSettings.adultTier === 'number'
          ? Math.max(0, Math.min(3, Math.round(rawSettings.adultTier)))
          : rawSettings.adultMode
            ? 1
            : 0;
      return Object.assign(createDefaultState(), parsed, {
        settings: Object.assign({ sound: true, haptics: true, adultTier: 0 }, rawSettings, {
          adultTier: migratedTier
        })
      });
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const Game = {
    getState() {
      return state;
    },

    // --- JOGADORES (2 a 15) ---
    getPlayers() {
      return state.players;
    },

    addPlayer(name, emoji) {
      const trimmed = String(name || '').trim().slice(0, 22);
      if (!trimmed) return { ok: false, error: 'Digite o nome do jogador.' };
      if (state.players.length >= 15) {
        return { ok: false, error: 'Limite máximo de 15 jogadores atingido!' };
      }
      const duplicate = state.players.some(
        (p) => p.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: 'Já existe um jogador com esse nome na roda!' };
      }

      const avatars = global.ResenhaData.AVATAR_EMOJIS;
      const chosenEmoji = emoji || avatars[state.players.length % avatars.length];

      const player = {
        id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: trimmed,
        emoji: chosenEmoji,
        penalties: 0,
        challenges: 0,
        euNunca: 0,
        immunity: false
      };

      state.players.push(player);
      saveState();
      return { ok: true, player };
    },

    removePlayer(playerId) {
      state.players = state.players.filter((p) => p.id !== playerId);
      if (state.currentTurnIndex >= state.players.length) {
        state.currentTurnIndex = 0;
      }
      saveState();
    },

    updatePlayerEmoji(playerId, emoji) {
      const p = state.players.find((pl) => pl.id === playerId);
      if (p) {
        p.emoji = emoji;
        saveState();
      }
    },

    loadDemoPlayers() {
      const demo = [
        { name: 'Lucas', emoji: '🔥' },
        { name: 'Bia', emoji: '😈' },
        { name: 'Gabriel', emoji: '⚡' },
        { name: 'Mari', emoji: '🦄' }
      ];
      state.players = demo.map((d, i) => ({
        id: 'p_demo_' + i + '_' + Date.now(),
        name: d.name,
        emoji: d.emoji,
        penalties: 0,
        challenges: 0,
        euNunca: 0,
        immunity: false
      }));
      state.currentTurnIndex = 0;
      saveState();
    },

    canStartGame() {
      return state.players.length >= 2;
    },

    getCurrentPlayer() {
      if (!state.players.length) return null;
      const idx = state.currentTurnIndex % state.players.length;
      return state.players[idx];
    },

    advanceTurn() {
      if (!state.players.length) return null;
      state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
      state.roundCount += 1;
      saveState();
      return this.getCurrentPlayer();
    },

    pickRandomOtherPlayer(excludeId) {
      const others = state.players.filter((p) => p.id !== excludeId);
      if (!others.length) return state.players[0] || null;
      return others[Math.floor(Math.random() * others.length)];
    },

    // --- NOMES DINÂMICOS ({JOGADOR_1}, {JOGADOR_2}, {JOGADOR_3}) ---
    formatDynamicText(rawText, primaryPlayer = null) {
      const players = state.players;
      const p1 = primaryPlayer || this.getCurrentPlayer() || { name: 'Jogador 1', emoji: '🔥', id: null };
      const p2 = this.pickRandomOtherPlayer(p1.id) || { name: 'Jogador 2', emoji: '⚡', id: null };
      const remaining = players.filter((p) => p.id !== p1.id && p.id !== p2.id);
      const p3 = remaining.length
        ? remaining[Math.floor(Math.random() * remaining.length)]
        : p2;

      const makeTag = (player, cls) =>
        `<span class="player-tag ${cls}">${escapeHtml(player.emoji)} ${escapeHtml(player.name)}</span>`;

      const safeText = escapeHtml(rawText);
      const html = safeText
        .replace(/\{JOGADOR_1\}/gi, makeTag(p1, 'tag-p1'))
        .replace(/\{JOGADOR_2\}/gi, makeTag(p2, 'tag-p2'))
        .replace(/\{JOGADOR_3\}/gi, makeTag(p3, 'tag-p3'));

      const plainText = rawText
        .replace(/\{JOGADOR_1\}/gi, p1.name)
        .replace(/\{JOGADOR_2\}/gi, p2.name)
        .replace(/\{JOGADOR_3\}/gi, p3.name);

      return { html, plainText, p1, p2, p3 };
    },

    // --- INTENSIDADE & CONFIGURAÇÕES ---
    setIntensity(level) {
      if (global.ResenhaData.INTENSITIES[level]) {
        state.intensity = level;
        saveState();
      }
    },

    getIntensity() {
      return state.intensity;
    },

    setIncludeLowerIntensities(val) {
      state.includeLowerIntensities = Boolean(val);
      saveState();
    },

    setSound(enabled) {
      state.settings.sound = Boolean(enabled);
      global.ResenhaAudio.setSoundEnabled(state.settings.sound);
      saveState();
    },

    setHaptics(enabled) {
      state.settings.haptics = Boolean(enabled);
      global.ResenhaAudio.setHapticsEnabled(state.settings.haptics);
      saveState();
    },

    setAdultTier(level) {
      const clamped = Math.max(0, Math.min(3, Number(level) || 0));
      state.settings.adultTier = clamped;
      saveState();
    },

    getAdultTier() {
      return Number(state.settings.adultTier) || 0;
    },

    setAdultMode(enabled) {
      this.setAdultTier(enabled ? Math.max(1, this.getAdultTier()) : 0);
    },

    isAdultMode() {
      return this.getAdultTier() > 0;
    },

    getCardAdultTier(card) {
      if (!card) return 0;
      if (typeof card.adultTier === 'number') return card.adultTier;
      return card.adult ? 1 : 0;
    },

    // --- BARALHO & SISTEMA ANTI-REPETIÇÃO ---
    getAllowedIntensities() {
      const order = ['esquenta', 'sem_filtro', 'caos_extremo'];
      const idx = order.indexOf(state.intensity);
      if (state.includeLowerIntensities && idx >= 0) {
        return order.slice(0, idx + 1);
      }
      return [state.intensity];
    },

    getDeckForCategory(category) {
      const builtin = (global.ResenhaData.BUILTIN_CARDS[category] || []).slice();
      const custom = state.customCards.filter((c) => c.category === category);
      const maxTier = this.getAdultTier();
      const allowedIntensities = this.getAllowedIntensities();

      const ageFiltered = builtin.concat(custom).filter((c) => this.getCardAdultTier(c) <= maxTier);
      const filtered = ageFiltered.filter((c) => allowedIntensities.includes(c.intensity));
      return filtered.length ? filtered : ageFiltered;
    },

    drawCard(category) {
      const deck = this.getDeckForCategory(category);
      if (!deck.length) return null;

      const maxTier = this.getAdultTier();
      const deckKey = `${category}:${state.intensity}:${state.includeLowerIntensities ? 'mix' : 'exact'}:t${maxTier}`;
      const usedIds = state.usedCards[deckKey] || [];
      const validIds = new Set(deck.map((c) => c.id));
      const cleanUsed = usedIds.filter((id) => validIds.has(id));

      let available = deck.filter((c) => !cleanUsed.includes(c.id));
      let reshuffled = false;

      if (available.length === 0) {
        state.usedCards[deckKey] = [];
        available = deck.slice();
        reshuffled = true;
      } else {
        state.usedCards[deckKey] = cleanUsed;
      }

      const shuffled = shuffleArray(available);
      const card = shuffled[0];
      state.usedCards[deckKey].push(card.id);
      saveState();

      return {
        card,
        playedCount: state.usedCards[deckKey].length,
        totalCount: deck.length,
        reshuffled
      };
    },

    drawQuickPenalty() {
      const maxTier = this.getAdultTier();
      const list = global.ResenhaData.QUICK_PENALTIES.filter((item) => {
        const tier = typeof item === 'string' ? 0 : (item.adultTier || (item.adult ? 1 : 0));
        // Quando +18 está ativo, sorteia diretamente das prendas +18 acumuladas até o nível escolhido
        return maxTier > 0 ? tier >= 1 && tier <= maxTier : tier === 0;
      });
      const pool = list.length ? list : global.ResenhaData.QUICK_PENALTIES;
      const usedKey = `qp_t${maxTier}`;
      if (!Array.isArray(state.usedCards[usedKey])) state.usedCards[usedKey] = [];
      let used = state.usedCards[usedKey];

      let availableIndices = [];
      for (let i = 0; i < pool.length; i++) {
        if (!used.includes(i)) availableIndices.push(i);
      }
      if (!availableIndices.length) {
        used = [];
        availableIndices = pool.map((_, i) => i);
      }
      const chosenIdx = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      used.push(chosenIdx);
      state.usedCards[usedKey] = used;
      saveState();
      const picked = pool[chosenIdx];
      return typeof picked === 'string' ? picked : picked.text;
    },

    // --- CARTAS PERSONALIZADAS ---
    addCustomCard({ category, intensity, text, prenda = '', adultTier = 0, adult = false }) {
      const trimmed = String(text || '').trim();
      if (!trimmed) return { ok: false, error: 'Escreva o texto da carta!' };
      const resolvedTier = typeof adultTier === 'number' && adultTier > 0
        ? Math.min(3, Math.round(adultTier))
        : (adult ? 1 : 0);
      const card = {
        id: 'custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        category,
        intensity,
        text: trimmed,
        prenda: String(prenda || '').trim(),
        adultTier: resolvedTier,
        isCustom: true
      };
      state.customCards.unshift(card);
      saveState();
      return { ok: true, card };
    },

    deleteCustomCard(cardId) {
      state.customCards = state.customCards.filter((c) => c.id !== cardId);
      saveState();
    },

    getCustomCards() {
      return state.customCards;
    },

    // --- PLACAR EM TEMPO REAL ---
    addPenalty(playerId, points = 2) {
      const p = state.players.find((pl) => pl.id === playerId);
      if (!p) return null;
      p.penalties = Math.max(0, p.penalties + points);
      saveState();
      return p;
    },

    addChallenge(playerId, points = 1) {
      const p = state.players.find((pl) => pl.id === playerId);
      if (!p) return null;
      p.challenges = Math.max(0, p.challenges + points);
      saveState();
      return p;
    },

    addEuNuncaPoint(playerId, points = 1) {
      const p = state.players.find((pl) => pl.id === playerId);
      if (!p) return null;
      p.euNunca = Math.max(0, (p.euNunca || 0) + points);
      p.penalties = Math.max(0, p.penalties + points);
      saveState();
      return p;
    },

    setImmunity(playerId, hasImmunity) {
      const p = state.players.find((pl) => pl.id === playerId);
      if (!p) return null;
      p.immunity = Boolean(hasImmunity);
      saveState();
      return p;
    },

    consumeImmunity(playerId) {
      const p = state.players.find((pl) => pl.id === playerId);
      if (p && p.immunity) {
        p.immunity = false;
        saveState();
        return true;
      }
      return false;
    },

    resetScores() {
      state.players.forEach((p) => {
        p.penalties = 0;
        p.challenges = 0;
        p.euNunca = 0;
        p.immunity = false;
      });
      state.roundCount = 0;
      saveState();
    },

    resetUsedDecks() {
      state.usedCards = {};
      state.usedQuickPenalties = [];
      saveState();
    },

    getPenaltyRanking() {
      return state.players
        .slice()
        .sort((a, b) => b.penalties - a.penalties || a.challenges - b.challenges);
    },

    getChallengeRanking() {
      return state.players
        .slice()
        .sort((a, b) => b.challenges - a.challenges || a.penalties - b.penalties);
    }
  };

  // Inicializa preferências de áudio/vibração
  if (global.ResenhaAudio) {
    global.ResenhaAudio.setSoundEnabled(state.settings.sound);
    global.ResenhaAudio.setHapticsEnabled(state.settings.haptics);
  }

  global.ResenhaGame = Game;
})(window);
