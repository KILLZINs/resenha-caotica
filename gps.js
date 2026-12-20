// Resenha Caótica — Modo Rua / GPS Multiplayer (Manhunt, Infecção & Radar)
// Conecta vários dispositivos via SSE + REST no servidor Railway + Mapa Leaflet.

(function (global) {
  'use strict';

  const AudioFX = global.ResenhaAudio;
  const Data = global.ResenhaData;

  const SESSION_KEY = 'resenha_gps_session_v1';

  const state = {
    code: null,
    playerId: null,
    room: null,
    eventSource: null,
    geoWatchId: null,
    lastSentLocAt: 0,
    myLat: null,
    myLng: null,
    myAccuracy: null,
    map: null,
    mapLayers: {
      polygon: null,
      vertexMarkers: [],
      zoneCircle: null,
      zoneCenter: null,
      playerMarkers: new Map()
    },
    tool: 'none', // 'none' | 'draw' | 'zoneCenter' | 'simulate'
    hasCenteredOnce: false,
    lastFittedKey: '',
    tickerId: null,
    lastAlertState: false,
    lastPhase: 0,
    lastStatus: null,
    prefillCode: ''
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function saveSession() {
    try {
      if (state.code && state.playerId) {
        global.localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ code: state.code, playerId: state.playerId })
        );
      } else {
        global.localStorage.removeItem(SESSION_KEY);
      }
    } catch (_) {}
  }

  function loadSession() {
    try {
      const raw = global.localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function toast(msg, warn = false) {
    if (global.ResenhaUI && typeof global.ResenhaUI.showToast === 'function') {
      global.ResenhaUI.showToast(msg, warn ? 'warn' : 'info');
    }
  }

  function isServerAvailable() {
    return location.protocol === 'http:' || location.protocol === 'https:';
  }

  async function apiPost(url, payload) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Erro de conexão com o servidor.');
    }
    return data;
  }

  function getMe() {
    if (!state.room || !state.playerId) return null;
    return state.room.players.find((p) => p.id === state.playerId) || null;
  }

  function isHost() {
    return Boolean(state.room && state.playerId && state.room.hostId === state.playerId);
  }

  // =========================================================
  // CONEXÃO SSE & GEOLOCALIZAÇÃO
  // =========================================================
  function disconnectStream() {
    if (state.eventSource) {
      state.eventSource.close();
      state.eventSource = null;
    }
    if (state.geoWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(state.geoWatchId);
      state.geoWatchId = null;
    }
    if (state.tickerId) {
      clearInterval(state.tickerId);
      state.tickerId = null;
    }
  }

  function connectStream() {
    disconnectStream();
    if (!state.code || !state.playerId) return;

    const url = `./api/rooms/${encodeURIComponent(state.code)}/stream?playerId=${encodeURIComponent(state.playerId)}`;
    const es = new EventSource(url);
    state.eventSource = es;

    es.onmessage = (evt) => {
      try {
        const roomData = JSON.parse(evt.data);
        handleRoomUpdate(roomData);
      } catch (_) {}
    };

    es.onerror = () => {
      // EventSource reconecta automaticamente
    };

    startGpsTracking();

    state.tickerId = setInterval(() => {
      updateLiveCountdowns();
    }, 500);
  }

  function sendLocation(lat, lng, accuracy = 10, force = false) {
    state.myLat = lat;
    state.myLng = lng;
    state.myAccuracy = accuracy;

    if (!state.code || !state.playerId) return;
    const now = Date.now();
    if (!force && now - state.lastSentLocAt < 2500) return;
    state.lastSentLocAt = now;

    apiPost(`./api/rooms/${state.code}/location`, {
      playerId: state.playerId,
      lat,
      lng,
      accuracy
    }).catch(() => {});
  }

  function startGpsTracking() {
    if (!navigator.geolocation) {
      toast('GPS indisponível neste aparelho. Use Simular GPS no mapa.', true);
      return;
    }

    state.geoWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (state.tool === 'simulate') return;
        const { latitude, longitude, accuracy } = pos.coords;
        sendLocation(latitude, longitude, accuracy);
        if (state.map && !state.hasCenteredOnce) {
          state.hasCenteredOnce = true;
          state.map.setView([latitude, longitude], 17);
        }
      },
      () => {
        // Usuário pode negar GPS ou testar indoor via Simular GPS
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 12000
      }
    );
  }

  // =========================================================
  // ATUALIZAÇÃO DO ESTADO DA SALA
  // =========================================================
  function handleRoomUpdate(room) {
    const prevStatus = state.lastStatus;
    const prevPhase = state.lastPhase;
    state.room = room;

    const me = getMe();

    // Efeitos sonoros e vibração em mudanças importantes
    if (prevStatus && prevStatus !== room.status) {
      if (room.status === 'headstart') {
        AudioFX.countdownBeep(false);
        toast('Fugitivos: corram e se escondam!');
      } else if (room.status === 'playing') {
        AudioFX.countdownBeep(true);
        toast('Caçada liberada!');
      } else if (room.status === 'finished') {
        AudioFX.rouletteWin();
      }
    }
    state.lastStatus = room.status;

    if (room.zone && room.zone.phase > prevPhase) {
      AudioFX.penalty();
      toast(`Zona fechou para ${room.zone.currentRadius}m!`, true);
    }
    state.lastPhase = room.zone ? room.zone.phase : 0;

    // Alerta de fora da zona / área
    const isDanger = Boolean(
      me &&
        room.status === 'playing' &&
        me.role !== 'eliminated' &&
        (me.outsideZone || me.outsideBoundary)
    );
    if (isDanger && !state.lastAlertState) {
      AudioFX.penalty();
      AudioFX.vibrate([120, 60, 120]);
    }
    state.lastAlertState = isDanger;

    renderRoomDynamicPanels();
    syncMapLayers();
  }

  // =========================================================
  // MAPA LEAFLET & DESENHO DA ÁREA
  // =========================================================
  function initMapIfNeeded() {
    const mapEl = document.getElementById('gps-map');
    if (!mapEl) return;

    if (typeof global.L === 'undefined') {
      mapEl.innerHTML =
        '<div class="gps-map-fallback">Conecte-se à internet para carregar o mapa GPS.</div>';
      return;
    }

    if (state.map) {
      setTimeout(() => state.map && state.map.invalidateSize(), 120);
      return;
    }

    const defaultCenter =
      state.myLat !== null && state.myLng !== null
        ? [state.myLat, state.myLng]
        : state.room && state.room.zone && state.room.zone.center
          ? state.room.zone.center
          : [-23.5505, -46.6333];

    const map = global.L.map(mapEl, {
      zoomControl: false,
      attributionControl: false,
      maxBoundsViscosity: 1.0
    }).setView(defaultCenter, 16);

    global.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    map.on('click', (e) => {
      handleMapClick(e.latlng.lat, e.latlng.lng);
    });

    state.map = map;
    state.hasCenteredOnce = state.myLat !== null;
    state.lastFittedKey = '';
    syncMapLayers();
    setTimeout(() => {
      if (state.map) {
        state.map.invalidateSize();
        state.lastFittedKey = '';
        syncMapLayers();
      }
    }, 180);
  }

  function destroyMap() {
    if (state.map) {
      state.map.remove();
      state.map = null;
    }
    state.mapLayers.polygon = null;
    state.mapLayers.vertexMarkers = [];
    state.mapLayers.zoneCircle = null;
    state.mapLayers.zoneCenter = null;
    state.mapLayers.playerMarkers.clear();
    state.hasCenteredOnce = false;
  }

  function handleMapClick(lat, lng) {
    if (!state.room) return;

    if (state.tool === 'simulate') {
      AudioFX.tap();
      sendLocation(lat, lng, 5, true);
      toast('Posição simulada atualizada.');
      return;
    }

    if (!isHost()) return;

    if (state.tool === 'draw' && state.room.status === 'lobby') {
      AudioFX.tap();
      const nextPoly = (state.room.polygon || []).concat([[Number(lat.toFixed(6)), Number(lng.toFixed(6))]]);
      apiPost(`./api/rooms/${state.code}/config`, {
        playerId: state.playerId,
        polygon: nextPoly
      }).catch((err) => toast(err.message, true));
      return;
    }

    if (state.tool === 'zoneCenter' && state.room.status === 'lobby') {
      AudioFX.select();
      state.tool = 'none';
      apiPost(`./api/rooms/${state.code}/config`, {
        playerId: state.playerId,
        zone: { center: [Number(lat.toFixed(6)), Number(lng.toFixed(6))] }
      }).catch((err) => toast(err.message, true));
      updateMapToolbarUI();
      toast('Centro da zona segura definido.');
    }
  }

  function createOctagonAround(lat, lng, radiusMeters) {
    const pts = [];
    const latDeg = radiusMeters / 111320;
    const lngDeg = radiusMeters / (111320 * Math.cos((lat * Math.PI) / 180));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      pts.push([
        Number((lat + Math.sin(a) * latDeg).toFixed(6)),
        Number((lng + Math.cos(a) * lngDeg).toFixed(6))
      ]);
    }
    return pts;
  }

  function syncMapLayers() {
    if (!state.map || !state.room || typeof global.L === 'undefined') return;
    const L = global.L;
    const map = state.map;
    const room = state.room;

    // 1. Polígono da área desenhada
    if (state.mapLayers.polygon) {
      map.removeLayer(state.mapLayers.polygon);
      state.mapLayers.polygon = null;
    }
    state.mapLayers.vertexMarkers.forEach((m) => map.removeLayer(m));
    state.mapLayers.vertexMarkers = [];

    if (room.polygon && room.polygon.length >= 2) {
      state.mapLayers.polygon =
        room.polygon.length >= 3
          ? L.polygon(room.polygon, {
              color: '#141210',
              weight: 3,
              fillColor: '#141210',
              fillOpacity: 0.06,
              dashArray: '8 5'
            }).addTo(map)
          : L.polyline(room.polygon, {
              color: '#141210',
              weight: 3,
              dashArray: '6 5'
            }).addTo(map);
    }

    if (room.status === 'lobby' && isHost() && room.polygon && room.polygon.length) {
      room.polygon.forEach((pt, idx) => {
        const icon = L.divIcon({
          className: 'gps-vertex-icon',
          html: `<span>${idx + 1}</span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        const marker = L.marker(pt, { icon }).addTo(map);
        state.mapLayers.vertexMarkers.push(marker);
      });
    }

    // 2. Zona Segura Fechando (Vermelhão #D9381E)
    if (state.mapLayers.zoneCircle) {
      map.removeLayer(state.mapLayers.zoneCircle);
      state.mapLayers.zoneCircle = null;
    }
    if (state.mapLayers.zoneCenter) {
      map.removeLayer(state.mapLayers.zoneCenter);
      state.mapLayers.zoneCenter = null;
    }

    if (room.zone && room.zone.enabled && room.zone.center) {
      state.mapLayers.zoneCircle = L.circle(room.zone.center, {
        radius: room.zone.currentRadius,
        color: '#D9381E',
        weight: 2.5,
        fillColor: '#D9381E',
        fillOpacity: 0.09
      }).addTo(map);

      const centerIcon = L.divIcon({
        className: 'gps-center-icon',
        html: '<span>◎</span>',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      state.mapLayers.zoneCenter = L.marker(room.zone.center, { icon: centerIcon }).addTo(map);
    }

    // 3. Marcadores dos jogadores (pontos limpos em vez de barra com nome)
    const activeIds = new Set();
    for (const p of room.players) {
      if (p.lat === null || p.lng === null) continue;
      activeIds.add(p.id);
      const isSelf = p.id === state.playerId;
      const roleClass =
        p.role === 'hunter'
          ? 'dot-hunter'
          : p.role === 'eliminated'
            ? 'dot-out'
            : 'dot-runner';
      const dotSize = isSelf ? 20 : 14;
      const html = `<span class="gps-dot-marker ${roleClass} ${isSelf ? 'dot-self' : ''} ${p.isDelayedPing ? 'dot-ping' : ''}"></span>`;
      const icon = L.divIcon({
        className: 'gps-pin-wrap',
        html,
        iconSize: [dotSize, dotSize],
        iconAnchor: [dotSize / 2, dotSize / 2]
      });

      const tooltipText = `${p.emoji} ${p.name}${isSelf ? ' (Você)' : ''}`;
      const existing = state.mapLayers.playerMarkers.get(p.id);
      if (existing) {
        existing.setLatLng([p.lat, p.lng]);
        existing.setIcon(icon);
        existing.setTooltipContent(tooltipText);
      } else {
        const marker = L.marker([p.lat, p.lng], { icon })
          .bindTooltip(tooltipText, { direction: 'top', offset: [0, -8] })
          .addTo(map);
        state.mapLayers.playerMarkers.set(p.id, marker);
      }
    }

    for (const [pid, marker] of state.mapLayers.playerMarkers.entries()) {
      if (!activeIds.has(pid)) {
        map.removeLayer(marker);
        state.mapLayers.playerMarkers.delete(pid);
      }
    }

    // 4. Trava e auto-ajuste do mapa com base na zona segura (safe)
    const isPlayingLock = room.status === 'headstart' || room.status === 'playing';
    const canFreeExplore =
      room.status === 'lobby' &&
      (state.tool === 'draw' || state.tool === 'zoneCenter' || state.tool === 'simulate' || !room.zone.center);

    let safeBounds = null;
    if (state.mapLayers.zoneCircle) {
      safeBounds = state.mapLayers.zoneCircle.getBounds();
    } else if (state.mapLayers.polygon && room.polygon && room.polygon.length >= 3) {
      safeBounds = state.mapLayers.polygon.getBounds();
    }

    if (safeBounds && safeBounds.isValid()) {
      const fitKey = [
        room.status,
        room.zone.enabled ? room.zone.currentRadius : 'off',
        room.zone.center ? room.zone.center.join(',') : 'nc',
        room.polygon ? room.polygon.length : 0
      ].join('|');

      if (isPlayingLock || !canFreeExplore) {
        // Trava foco na safe: sem arrastar para fora nem perder o enquadramento
        map.dragging.disable();
        map.touchZoom.disable();
        map.doubleClickZoom.disable();
        map.scrollWheelZoom.disable();
        map.boxZoom.disable();
        map.keyboard.disable();
        map.setMaxBounds(safeBounds.pad(0.08));

        if (state.lastFittedKey !== fitKey) {
          state.lastFittedKey = fitKey;
          state.hasCenteredOnce = true;
          map.fitBounds(safeBounds, { padding: [16, 16], animate: true });
        }
      } else {
        // No lobby desenhando área, permite navegar para marcar os pontos
        map.dragging.enable();
        map.touchZoom.enable();
        map.doubleClickZoom.enable();
        map.scrollWheelZoom.enable();
        map.setMaxBounds(null);
        if (!state.hasCenteredOnce) {
          state.hasCenteredOnce = true;
          map.fitBounds(safeBounds, { padding: [22, 22] });
        }
      }
    } else {
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
      map.setMaxBounds(null);
    }
  }

  // =========================================================
  // RENDERIZAÇÃO DA VIEW RUA / GPS
  // =========================================================
  function formatClock(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateLiveCountdowns() {
    const room = state.room;
    if (!room) return;
    const timerEl = document.getElementById('gps-live-timer');
    if (!timerEl) return;

    const now = Date.now();
    if (room.status === 'headstart' && room.headstartEndsAt) {
      timerEl.textContent = `Fuga: ${formatClock(room.headstartEndsAt - now)}`;
    } else if (room.status === 'playing' && room.zone && room.zone.enabled && room.zone.nextShrinkAt) {
      timerEl.textContent = `Fecha em ${formatClock(room.zone.nextShrinkAt - now)}`;
    } else if (room.status === 'playing' && room.zone && room.zone.enabled) {
      timerEl.textContent = `Zona final: ${room.zone.currentRadius}m`;
    } else {
      timerEl.textContent = room.status === 'finished' ? 'Encerrada' : 'Pronto';
    }
  }

  function render() {
    const root = document.getElementById('gps-root');
    if (!root) return;

    if (!state.code || !state.room) {
      destroyMap();
      renderEntryScreen(root);
      return;
    }

    renderRoomShell(root);
    initMapIfNeeded();
    renderRoomDynamicPanels();
  }

  function renderEntryScreen(root) {
    const defaultName =
      (global.ResenhaGame && global.ResenhaGame.getPlayers()[0] && global.ResenhaGame.getPlayers()[0].name) ||
      '';
    const defaultEmoji =
      (global.ResenhaGame && global.ResenhaGame.getPlayers()[0] && global.ResenhaGame.getPlayers()[0].emoji) ||
      '🔥';
    const onlineOk = isServerAvailable();

    root.innerHTML = `
      <div class="editorial-masthead compact">
        <div class="masthead-rule">
          <span>MODO RUA · GPS</span>
          <span>MULTI-DISPOSITIVO</span>
        </div>
        <h2 class="masthead-title">Manhunt &amp;<br/><em>caçada</em> ao vivo.</h2>
      </div>

      ${
        !onlineOk
          ? `<div class="penalty-box" style="margin-bottom:14px;">
              <div class="penalty-box-header"><span>REQUER SERVIDOR HTTPS</span></div>
              <p style="font-size:0.95rem;margin-bottom:0;">Abra o app pelo link do Railway para conectar vários celulares no GPS.</p>
            </div>`
          : ''
      }

      <div class="gps-mode-pills">
        <div class="gps-pill-card">
          <span class="idx-num">01</span>
          <strong>Manhunt</strong>
          <small>Área desenhada no mapa + zona fechando</small>
        </div>
        <div class="gps-pill-card">
          <span class="idx-num">02</span>
          <strong>Infecção</strong>
          <small>Quem é pego vira Caçador</small>
        </div>
        <div class="gps-pill-card">
          <span class="idx-num">03</span>
          <strong>Radar</strong>
          <small>Só distância quente ou frio</small>
        </div>
      </div>

      <div class="sheet" style="margin-bottom:14px;">
        <div class="sheet-head">
          <h3><span class="idx-num">01</span> Seu dispositivo</h3>
        </div>
        <div class="add-player-form" style="margin-bottom:12px;">
          <select id="gps-emoji-select" class="emoji-trigger" aria-label="Seu avatar" style="width:58px;font-size:1.2rem;">
            ${Data.AVATAR_EMOJIS.map(
              (em) => `<option value="${em}" ${em === defaultEmoji ? 'selected' : ''}>${em}</option>`
            ).join('')}
          </select>
          <input id="gps-player-name" class="ink-input" type="text" maxlength="20" placeholder="Seu nome..." value="${escapeHtml(defaultName)}" />
        </div>
        <button type="button" id="btn-gps-create" class="btn btn-accent btn-block">
          Criar sala GPS →
        </button>
      </div>

      <div class="sheet sheet-tinted">
        <div class="sheet-head">
          <h3><span class="idx-num">02</span> Entrar com código</h3>
        </div>
        <form id="gps-join-form" class="add-player-form" style="margin-bottom:0;">
          <input id="gps-room-code" class="ink-input" type="text" maxlength="4" placeholder="Ex: K7M4" value="${escapeHtml(state.prefillCode)}" style="text-transform:uppercase;letter-spacing:0.18em;font-weight:700;" />
          <button type="submit" class="btn btn-ink" style="flex-shrink:0;">Entrar</button>
        </form>
      </div>
    `;

    document.getElementById('btn-gps-create').addEventListener('click', async () => {
      const name = document.getElementById('gps-player-name').value.trim();
      const emoji = document.getElementById('gps-emoji-select').value;
      if (!name) {
        AudioFX.penalty();
        toast('Digite seu nome primeiro.', true);
        return;
      }
      try {
        AudioFX.select();
        const data = await apiPost('./api/rooms', { name, emoji });
        state.code = data.code;
        state.playerId = data.playerId;
        state.room = data.room;
        state.tool = 'draw';
        saveSession();
        connectStream();
        render();
        toast(`Sala ${data.code} criada!`);
      } catch (err) {
        AudioFX.penalty();
        toast(err.message, true);
      }
    });

    document.getElementById('gps-join-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('gps-player-name').value.trim();
      const emoji = document.getElementById('gps-emoji-select').value;
      const code = document.getElementById('gps-room-code').value.trim().toUpperCase();
      if (!name || code.length !== 4) {
        AudioFX.penalty();
        toast('Informe seu nome e o código de 4 letras.', true);
        return;
      }
      try {
        AudioFX.select();
        const data = await apiPost(`./api/rooms/${code}/join`, { name, emoji });
        state.code = data.code;
        state.playerId = data.playerId;
        state.room = data.room;
        state.tool = 'none';
        saveSession();
        connectStream();
        render();
        toast(`Conectado à sala ${data.code}!`);
      } catch (err) {
        AudioFX.penalty();
        toast(err.message, true);
      }
    });
  }

  function renderRoomShell(root) {
    if (document.getElementById('gps-map')) return; // Shell já montado (preserva instância do mapa!)

    root.innerHTML = `
      <div class="gps-room-bar">
        <div class="gps-code-block">
          <span class="turn-label">SALA ATIVA</span>
          <strong id="gps-code-text" class="gps-code-value">${escapeHtml(state.code)}</strong>
        </div>
        <div class="gps-bar-actions">
          <button type="button" id="btn-gps-share" class="btn btn-paper gps-mini-btn">Convidar</button>
          <button type="button" id="btn-gps-leave" class="ink-link danger-link">Sair</button>
        </div>
      </div>

      <div id="gps-hud-slot"></div>

      <div class="gps-map-frame">
        <div id="gps-map" class="gps-map"></div>
        <div class="gps-map-legend">
          <span><i class="legend-dot dot-self dot-runner"></i> Você</span>
          <span><i class="legend-dot dot-hunter"></i> Caçador</span>
          <span><i class="legend-dot dot-runner"></i> Fugitivo</span>
          <span><i class="legend-ring"></i> Safe</span>
        </div>
        <div id="gps-map-toolbar" class="gps-map-toolbar"></div>
      </div>

      <div id="gps-controls-slot"></div>
      <div id="gps-events-slot"></div>
    `;

    document.getElementById('btn-gps-share').addEventListener('click', async () => {
      AudioFX.tap();
      const shareUrl = `${location.origin}${location.pathname}?sala=${state.code}`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: `Resenha Caótica · Sala ${state.code}`,
            text: `Entra no Manhunt GPS! Sala ${state.code}`,
            url: shareUrl
          });
          return;
        } catch (_) {}
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast(`Link copiado! Código: ${state.code}`);
      } catch (_) {
        toast(`Código da sala: ${state.code}`);
      }
    });

    document.getElementById('btn-gps-leave').addEventListener('click', () => {
      AudioFX.tap();
      disconnectStream();
      destroyMap();
      state.code = null;
      state.playerId = null;
      state.room = null;
      state.tool = 'none';
      saveSession();
      render();
    });
  }

  function updateMapToolbarUI() {
    const bar = document.getElementById('gps-map-toolbar');
    if (!bar || !state.room) return;
    const hostLobby = isHost() && state.room.status === 'lobby';

    bar.innerHTML = `
      <button type="button" class="gps-tool-btn" id="btn-tool-center">📍 GPS</button>
      ${
        hostLobby
          ? `
          <button type="button" class="gps-tool-btn ${state.tool === 'draw' ? 'active' : ''}" id="btn-tool-draw">✏️ Área</button>
          <button type="button" class="gps-tool-btn" id="btn-tool-circle">◎ 250m</button>
          <button type="button" class="gps-tool-btn ${state.tool === 'zoneCenter' ? 'active' : ''}" id="btn-tool-zone">🎯 Centro</button>
          <button type="button" class="gps-tool-btn" id="btn-tool-undo">↩</button>
          <button type="button" class="gps-tool-btn" id="btn-tool-clear">✕</button>
          `
          : ''
      }
      <button type="button" class="gps-tool-btn ${state.tool === 'simulate' ? 'active' : ''}" id="btn-tool-sim">🧪 Simular</button>
    `;

    document.getElementById('btn-tool-center').addEventListener('click', () => {
      AudioFX.tap();
      state.lastFittedKey = '';
      if (state.map && state.mapLayers.zoneCircle) {
        state.map.fitBounds(state.mapLayers.zoneCircle.getBounds(), { padding: [16, 16], animate: true });
      } else if (state.map && state.myLat !== null && state.myLng !== null) {
        state.map.setView([state.myLat, state.myLng], 17);
      } else {
        toast('Aguardando GPS ou área desenhada.');
      }
    });

    document.getElementById('btn-tool-sim').addEventListener('click', () => {
      AudioFX.tap();
      state.tool = state.tool === 'simulate' ? 'none' : 'simulate';
      updateMapToolbarUI();
      syncMapLayers();
      if (state.tool === 'simulate') {
        toast('Toque em qualquer ponto do mapa para mover sua posição.');
      }
    });

    if (hostLobby) {
      document.getElementById('btn-tool-draw').addEventListener('click', () => {
        AudioFX.tap();
        state.tool = state.tool === 'draw' ? 'none' : 'draw';
        updateMapToolbarUI();
        syncMapLayers();
        if (state.tool === 'draw') toast('Toque no mapa para marcar os cantos da área.');
      });

      document.getElementById('btn-tool-circle').addEventListener('click', () => {
        AudioFX.select();
        const center =
          state.myLat !== null && state.myLng !== null
            ? [state.myLat, state.myLng]
            : state.map
              ? [state.map.getCenter().lat, state.map.getCenter().lng]
              : [-23.5505, -46.6333];
        const poly = createOctagonAround(center[0], center[1], 250);
        apiPost(`./api/rooms/${state.code}/config`, {
          playerId: state.playerId,
          polygon: poly
        }).catch((err) => toast(err.message, true));
        toast('Área circular de 250m criada!');
      });

      document.getElementById('btn-tool-zone').addEventListener('click', () => {
        AudioFX.tap();
        state.tool = state.tool === 'zoneCenter' ? 'none' : 'zoneCenter';
        updateMapToolbarUI();
        syncMapLayers();
        if (state.tool === 'zoneCenter') toast('Toque no mapa onde a zona segura deve fechar.');
      });

      document.getElementById('btn-tool-undo').addEventListener('click', () => {
        AudioFX.tap();
        const poly = (state.room.polygon || []).slice(0, -1);
        apiPost(`./api/rooms/${state.code}/config`, {
          playerId: state.playerId,
          polygon: poly
        }).catch(() => {});
      });

      document.getElementById('btn-tool-clear').addEventListener('click', () => {
        AudioFX.tap();
        apiPost(`./api/rooms/${state.code}/config`, {
          playerId: state.playerId,
          polygon: []
        }).catch(() => {});
      });
    }
  }

  function renderRoomDynamicPanels() {
    const room = state.room;
    if (!room) return;
    const me = getMe();
    const host = isHost();

    updateMapToolbarUI();

    // 1. HUD Superior (papel, zona, alerta, radar)
    const hudSlot = document.getElementById('gps-hud-slot');
    if (hudSlot) {
      const runnersAlive = room.players.filter((p) => p.role === 'runner').length;
      const roleLabel = !me
        ? '—'
        : me.role === 'hunter'
          ? 'CAÇADOR'
          : me.role === 'eliminated'
            ? 'ELIMINADO'
            : 'FUGITIVO';
      const showDanger = Boolean(
        me && room.status === 'playing' && me.role !== 'eliminated' && (me.outsideZone || me.outsideBoundary)
      );

      hudSlot.innerHTML = `
        <div class="gps-hud-strip">
          <div class="gps-hud-cell ${me && me.role === 'hunter' ? 'hud-accent' : ''}">
            <span>Seu papel</span>
            <strong>${roleLabel}</strong>
          </div>
          <div class="gps-hud-cell">
            <span>Zona · ${room.zone.enabled ? room.zone.currentRadius + 'm' : 'Off'}</span>
            <strong id="gps-live-timer">Pronto</strong>
          </div>
          <div class="gps-hud-cell">
            <span>Fugitivos</span>
            <strong>${runnersAlive}</strong>
          </div>
        </div>

        ${
          showDanger
            ? `<div class="gps-danger-banner">
                ⚠️ VOLTE PARA A ÁREA SEGURA! ${me.outsideZone ? '(Fora da zona)' : '(Fora do polígono)'}
              </div>`
            : ''
        }

        ${
          room.status === 'playing' && room.gameType === 'radar' && room.radar
            ? `<div class="gps-radar-card">
                <div>
                  <span class="kicker">RADAR DE PROXIMIDADE</span>
                  <strong>${room.radar.temperature}</strong>
                </div>
                <div class="radar-dist">
                  ${room.radar.nearestDistanceM !== null ? room.radar.nearestDistanceM + 'm' : '—'}
                </div>
              </div>`
            : ''
        }

        ${
          room.status === 'finished' && room.winner
            ? `<div class="penalty-box" style="margin-top:8px;">
                <div class="penalty-box-header"><span>FIM DE JOGO</span></div>
                <p style="margin-bottom:0;">${escapeHtml(room.winner)}</p>
              </div>`
            : ''
        }
      `;
      updateLiveCountdowns();
    }

    // 2. Painel de Controles (Lobby vs Jogando)
    const ctrlSlot = document.getElementById('gps-controls-slot');
    if (ctrlSlot) {
      if (room.status === 'lobby') {
        ctrlSlot.innerHTML = renderLobbyControls(room, host);
        bindLobbyEvents(room, host);
      } else {
        ctrlSlot.innerHTML = renderActiveMatchControls(room, me, host);
        bindActiveMatchEvents(room, me, host);
      }
    }

    // 3. Feed de Eventos
    const evSlot = document.getElementById('gps-events-slot');
    if (evSlot && room.events && room.events.length) {
      evSlot.innerHTML = `
        <div class="sheet sheet-tinted" style="padding:12px 14px;">
          <div class="tap-section-title" style="margin-top:0;">Registro ao vivo</div>
          <ul class="gps-event-list">
            ${room.events
              .slice(0, 5)
              .map((ev) => `<li>${escapeHtml(ev.text)}</li>`)
              .join('')}
          </ul>
        </div>
      `;
    }
  }

  function renderLobbyControls(room, host) {
    const modeNames = {
      manhunt: 'Manhunt',
      infeccao: 'Infecção',
      radar: 'Radar'
    };

    return `
      <div class="sheet">
        <div class="sheet-head">
          <h3><span class="idx-num">01</span> Dispositivos (${room.players.length})</h3>
          ${host ? '<button type="button" class="ink-link" id="btn-gps-rand-roles">Sortear caçador</button>' : ''}
        </div>
        <div class="gps-players-list">
          ${room.players
            .map((p) => {
              const isHunter = p.role === 'hunter';
              return `
                <div class="gps-player-row">
                  <div class="gps-player-left">
                    <span>${escapeHtml(p.emoji)}</span>
                    <strong>${escapeHtml(p.name)}${p.id === room.hostId ? ' · Host' : ''}</strong>
                    <span class="gps-dot ${p.hasGps ? 'ok' : ''}" title="${p.hasGps ? 'GPS ok' : 'Sem GPS'}"></span>
                  </div>
                  ${
                    host
                      ? `<button type="button" class="gps-role-toggle ${isHunter ? 'hunter' : 'runner'}" data-toggle-role="${p.id}">
                          ${isHunter ? 'Caçador' : 'Fugitivo'}
                        </button>`
                      : `<span class="tiny-badge">${isHunter ? 'Caçador' : 'Fugitivo'}</span>`
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      ${
        host
          ? `
          <div class="sheet sheet-tinted">
            <div class="sheet-head">
              <h3><span class="idx-num">02</span> Regras da caçada</h3>
            </div>

            <div class="adult-tier-strip" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px;">
              ${['manhunt', 'infeccao', 'radar']
                .map(
                  (t) =>
                    `<button type="button" class="adult-tier-btn ${room.gameType === t ? 'active' : ''}" data-gps-mode="${t}">${modeNames[t]}</button>`
                )
                .join('')}
            </div>

            <div class="form-row-2" style="margin-bottom:10px;">
              <label class="field-group">
                <span>Fuga inicial</span>
                <select id="cfg-headstart" class="ink-select">
                  ${[0, 30, 45, 60, 120]
                    .map((s) => `<option value="${s}" ${room.settings.headstartSec === s ? 'selected' : ''}>${s === 0 ? 'Sem espera' : s + 's'}</option>`)
                    .join('')}
                </select>
              </label>
              <label class="field-group">
                <span>Ping no mapa</span>
                <select id="cfg-ping" class="ink-select">
                  ${[0, 20, 45, 90]
                    .map((s) => `<option value="${s}" ${room.settings.pingIntervalSec === s ? 'selected' : ''}>${s === 0 ? 'Ao vivo' : 'A cada ' + s + 's'}</option>`)
                    .join('')}
                </select>
              </label>
            </div>

            <div class="form-row-2" style="margin-bottom:12px;">
              <label class="field-group">
                <span>Zona fecha a cada</span>
                <select id="cfg-shrink" class="ink-select">
                  ${[60, 120, 180, 300]
                    .map((s) => `<option value="${s}" ${room.zone.shrinkIntervalSec === s ? 'selected' : ''}>${s / 60} min</option>`)
                    .join('')}
                </select>
              </label>
              <label class="field-group">
                <span>Raio inicial</span>
                <select id="cfg-radius" class="ink-select">
                  ${[100, 200, 300, 500, 800, 1200]
                    .map((r) => `<option value="${r}" ${Math.abs(room.zone.initialRadius - r) < 45 ? 'selected' : ''}>${r}m</option>`)
                    .join('')}
                </select>
              </label>
            </div>

            <div class="form-row-2" style="margin-bottom:10px;">
              <label class="field-group">
                <span>Captura por GPS</span>
                <select id="cfg-capture-mode" class="ink-select">
                  <option value="gps_auto" ${room.settings.captureMode === 'gps_auto' ? 'selected' : ''}>Auto GPS (5s perto)</option>
                  <option value="gps_code" ${room.settings.captureMode === 'gps_code' ? 'selected' : ''}>GPS + Código 4 dígitos</option>
                </select>
              </label>
              <label class="field-group">
                <span>Raio de captura</span>
                <select id="cfg-capture-radius" class="ink-select">
                  ${[10, 15, 25]
                    .map((m) => `<option value="${m}" ${room.settings.captureRadiusM === m ? 'selected' : ''}>${m} metros</option>`)
                    .join('')}
                </select>
              </label>
            </div>

            <button type="button" id="btn-gps-start" class="btn btn-accent btn-block" ${room.players.length < 2 ? 'disabled' : ''}>
              ${room.players.length < 2 ? 'Aguardando +1 dispositivo...' : 'Iniciar caçada →'}
            </button>
          </div>`
          : `<div class="sheet sheet-tinted">
              <p class="micro-note" style="margin:0;">Modo: <strong>${modeNames[room.gameType]}</strong> · Aguardando o host desenhar a área e iniciar.</p>
            </div>`
      }
    `;
  }

  function bindLobbyEvents(room, host) {
    if (!host) return;

    const randBtn = document.getElementById('btn-gps-rand-roles');
    if (randBtn) {
      randBtn.addEventListener('click', () => {
        AudioFX.select();
        apiPost(`./api/rooms/${state.code}/config`, {
          playerId: state.playerId,
          randomizeRoles: true
        }).catch((err) => toast(err.message, true));
      });
    }

    document.querySelectorAll('[data-toggle-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.tap();
        apiPost(`./api/rooms/${state.code}/config`, {
          playerId: state.playerId,
          toggleRolePlayerId: btn.dataset.toggleRole
        }).catch(() => {});
      });
    });

    document.querySelectorAll('[data-gps-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.select();
        apiPost(`./api/rooms/${state.code}/config`, {
          playerId: state.playerId,
          gameType: btn.dataset.gpsMode
        }).catch(() => {});
      });
    });

    const pushConfig = () => {
      apiPost(`./api/rooms/${state.code}/config`, {
        playerId: state.playerId,
        settings: {
          headstartSec: Number(document.getElementById('cfg-headstart').value),
          pingIntervalSec: Number(document.getElementById('cfg-ping').value),
          captureMode: document.getElementById('cfg-capture-mode').value,
          captureRadiusM: Number(document.getElementById('cfg-capture-radius').value)
        },
        zone: {
          shrinkIntervalSec: Number(document.getElementById('cfg-shrink').value),
          initialRadius: Number(document.getElementById('cfg-radius').value)
        }
      }).catch(() => {});
    };

    ['cfg-headstart', 'cfg-ping', 'cfg-shrink', 'cfg-radius', 'cfg-capture-mode', 'cfg-capture-radius'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', pushConfig);
    });

    const startBtn = document.getElementById('btn-gps-start');
    if (startBtn) {
      startBtn.addEventListener('click', async () => {
        try {
          AudioFX.success();
          state.tool = 'none';
          await apiPost(`./api/rooms/${state.code}/start`, { playerId: state.playerId });
        } catch (err) {
          AudioFX.penalty();
          toast(err.message, true);
        }
      });
    }
  }

  function renderActiveMatchControls(room, me, host) {
    const runners = room.players.filter((p) => p.role === 'runner');
    const isHunter = me && me.role === 'hunter' && room.status === 'playing';
    const isRunner = me && me.role === 'runner' && room.status === 'playing';
    const radius = room.settings.captureRadiusM || 15;
    const isCodeMode = room.settings.captureMode === 'gps_code';

    return `
      <div class="sheet">
        <div class="sheet-head">
          <h3>${room.status === 'headstart' ? 'Fugitivos correndo...' : isHunter ? 'Verificação GPS de Captura' : 'Status da Fuga'}</h3>
          <span class="idx-num">≤ ${radius}m</span>
        </div>

        ${
          isRunner && me.lockProgressPct > 0
            ? `<div class="gps-lock-alert">
                <strong>⚠️ CAÇADOR NO RAIO GPS (${radius}m)! CORRA!</strong>
                <div class="gps-lock-bar"><div class="gps-lock-fill" style="width:${me.lockProgressPct}%"></div></div>
              </div>`
            : ''
        }

        ${
          isRunner && isCodeMode && me.captureCode
            ? `<div class="gps-pin-code-box">
                <span class="turn-label">SEU CÓDIGO PRESENCIAL (SÓ MOSTRE SE FOR PEGO)</span>
                <strong>${escapeHtml(me.captureCode)}</strong>
              </div>`
            : ''
        }

        ${
          isRunner && !isCodeMode
            ? `<p class="micro-note" style="margin-top:0;">Captura automática se um Caçador ficar a até <strong>${radius}m</strong> do seu GPS por <strong>${room.settings.captureHoldSec || 5}s</strong>.</p>`
            : ''
        }

        ${
          isHunter && runners.length
            ? `<div class="gps-players-list">
                ${runners
                  .map((r) => {
                    const distLabel = r.distanceM !== null ? `${r.distanceM}m` : 'Sem GPS';
                    const inRange = Boolean(r.inCaptureRange);
                    return `
                      <div class="gps-capture-item">
                        <div class="gps-player-row" style="border-bottom:none;padding:6px 0;">
                          <div class="gps-player-left">
                            <span>${escapeHtml(r.emoji)}</span>
                            <strong>${escapeHtml(r.name)}</strong>
                          </div>
                          <span class="tiny-badge ${inRange ? 'badge-in-range' : ''}">
                            ${inRange ? `NO RAIO · ${distLabel}` : distLabel}
                          </span>
                        </div>
                        ${
                          !isCodeMode
                            ? r.lockProgressPct > 0
                              ? `<div class="gps-lock-wrap">
                                  <small>Verificando proximidade GPS... ${r.lockProgressPct}%</small>
                                  <div class="gps-lock-bar"><div class="gps-lock-fill" style="width:${r.lockProgressPct}%"></div></div>
                                </div>`
                              : `<p class="micro-note" style="margin:0 0 6px;">Chegue a até ${radius}m pelo GPS e mantenha ${room.settings.captureHoldSec || 5}s para capturar.</p>`
                            : inRange
                              ? `<form class="gps-code-form" data-code-capture="${r.id}">
                                  <input type="text" inputmode="numeric" maxlength="4" class="ink-input gps-code-input" placeholder="Código 4 dígitos" />
                                  <button type="submit" class="btn btn-accent gps-mini-btn">Validar GPS</button>
                                </form>`
                              : `<p class="micro-note" style="margin:0 0 6px;">Bloqueado pelo GPS — aproxime-se a até ${radius}m para liberar a captura.</p>`
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
            : ''
        }

        ${
          host
            ? `<div class="action-row-2" style="margin-top:10px;">
                ${
                  room.status === 'playing' && room.zone.enabled
                    ? `<button type="button" class="btn btn-paper" id="btn-gps-shrink-now">Fechar zona</button>`
                    : '<span></span>'
                }
                <button type="button" class="btn btn-ink" id="btn-gps-reset">Voltar lobby</button>
              </div>`
            : ''
        }
      </div>
    `;
  }

  function bindActiveMatchEvents(room, me, host) {
    document.querySelectorAll('[data-code-capture]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const targetId = form.dataset.codeCapture;
        const input = form.querySelector('input');
        const code = input ? input.value.trim() : '';
        if (code.length !== 4) {
          AudioFX.penalty();
          toast('Digite o código de 4 dígitos do fugitivo.', true);
          return;
        }
        try {
          AudioFX.success();
          await apiPost(`./api/rooms/${state.code}/capture`, {
            playerId: state.playerId,
            targetId,
            code
          });
        } catch (err) {
          AudioFX.penalty();
          toast(err.message, true);
        }
      });
    });

    const shrinkBtn = document.getElementById('btn-gps-shrink-now');
    if (shrinkBtn && host) {
      shrinkBtn.addEventListener('click', () => {
        AudioFX.penalty();
        apiPost(`./api/rooms/${state.code}/shrink`, { playerId: state.playerId }).catch(() => {});
      });
    }

    const resetBtn = document.getElementById('btn-gps-reset');
    if (resetBtn && host) {
      resetBtn.addEventListener('click', () => {
        AudioFX.tap();
        apiPost(`./api/rooms/${state.code}/reset`, { playerId: state.playerId }).catch(() => {});
      });
    }
  }

  // =========================================================
  // API PÚBLICA DO MÓDULO GPS
  // =========================================================
  const GPS = {
    onEnterView() {
      // Renderiza imediatamente para nunca ficar tela em branco
      render();
      if (state.map) {
        setTimeout(() => state.map && state.map.invalidateSize(), 150);
      }

      // Se houver sessão salva e ainda não estamos em sala, tenta reconectar em segundo plano
      if (!state.room && isServerAvailable()) {
        const saved = loadSession();
        if (saved && saved.code && saved.playerId && !state.prefillCode) {
          apiPost(`./api/rooms/${saved.code}/join`, { playerId: saved.playerId })
            .then((data) => {
              state.code = data.code;
              state.playerId = data.playerId;
              state.room = data.room;
              connectStream();
              render();
            })
            .catch(() => {
              saveSession();
            });
        }
      }
    },

    setPrefillCode(code) {
      state.prefillCode = String(code || '').trim().toUpperCase().slice(0, 4);
    }
  };

  global.ResenhaGPS = GPS;
})(window);
