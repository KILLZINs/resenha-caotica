// Resenha Caótica — Servidor Estático PWA + API Multiplayer GPS em Tempo Real (SSE)
// Zero dependências externas: pronto para Railway HTTPS.
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const BLOCKED_FILES = new Set(['server.js', 'package.json', 'railway.json', '.gitignore', 'README.md']);

// ============================================================================
// MOTOR MULTIPLAYER GPS (MANHUNT, INFECÇÃO & RADAR)
// ============================================================================
const rooms = new Map(); // code -> room object
const ROOM_TTL_MS = 4 * 60 * 60 * 1000;

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let tries = 0; tries < 20; tries++) {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return 'RC' + String(Date.now()).slice(-2);
}

function generateId(prefix = 'u') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// Distância Haversine em metros
function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Ray-casting point-in-polygon para polígono [[lat, lng], ...]
function isPointInPolygon(lat, lng, polygon) {
  if (!Array.isArray(polygon) || polygon.length < 3) return true;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersect =
      yi > lng !== yj > lng &&
      lat < ((xj - xi) * (lng - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function computePolygonCentroid(polygon) {
  if (!Array.isArray(polygon) || !polygon.length) return null;
  let sumLat = 0;
  let sumLng = 0;
  for (const pt of polygon) {
    sumLat += pt[0];
    sumLng += pt[1];
  }
  return [sumLat / polygon.length, sumLng / polygon.length];
}

function computePolygonMaxRadius(polygon, center) {
  if (!center || !Array.isArray(polygon) || polygon.length < 3) return 250;
  let maxDist = 80;
  for (const pt of polygon) {
    const d = haversineMeters(center[0], center[1], pt[0], pt[1]);
    if (d > maxDist) maxDist = d;
  }
  return Math.round(maxDist);
}

function addRoomEvent(room, text) {
  room.events.unshift({
    id: generateId('ev'),
    time: Date.now(),
    text
  });
  if (room.events.length > 25) {
    room.events.length = 25;
  }
}

function clearRoomTimers(room) {
  if (room._headstartTimer) {
    clearTimeout(room._headstartTimer);
    room._headstartTimer = null;
  }
  if (room._zoneInterval) {
    clearInterval(room._zoneInterval);
    room._zoneInterval = null;
  }
}

function createRoom(hostName, hostEmoji) {
  const code = generateRoomCode();
  const hostId = generateId('p');
  const now = Date.now();
  const room = {
    code,
    hostId,
    createdAt: now,
    updatedAt: now,
    gameType: 'manhunt', // 'manhunt' | 'infeccao' | 'radar'
    status: 'lobby', // 'lobby' | 'headstart' | 'playing' | 'finished'
    winner: null,
    startedAt: null,
    headstartEndsAt: null,
    polygon: [], // [[lat, lng], ...]
    zone: {
      enabled: true,
      center: null, // [lat, lng]
      initialRadius: 300,
      currentRadius: 300,
      minRadius: 25,
      shrinkIntervalSec: 120,
      shrinkStepFactor: 0.72,
      phase: 0,
      nextShrinkAt: null
    },
    settings: {
      headstartSec: 45,
      pingIntervalSec: 20, // 0 = tempo real
      captureRadiusM: 15,
      captureMode: 'gps_auto', // 'gps_auto' (5s dentro do raio GPS) | 'gps_code' (GPS <= raio + código 4 dígitos)
      captureHoldSec: 5
    },
    players: {
      [hostId]: {
        id: hostId,
        name: String(hostName || 'Host').trim().slice(0, 20) || 'Host',
        emoji: String(hostEmoji || '🔥').slice(0, 4),
        role: 'hunter', // 'hunter' | 'runner' | 'eliminated'
        captureCode: String(1000 + Math.floor(Math.random() * 9000)),
        lat: null,
        lng: null,
        accuracy: null,
        publicLat: null,
        publicLng: null,
        lastLocationAt: null,
        lastPublicPingAt: null,
        outsideZone: false,
        outsideBoundary: false,
        captures: 0,
        lockStartedAt: null,
        lockHunterId: null
      }
    },
    events: [],
    clients: new Map(), // playerId -> Set<res>
    _headstartTimer: null,
    _zoneInterval: null
  };

  addRoomEvent(room, `${room.players[hostId].emoji} ${room.players[hostId].name} abriu a sala ${code}.`);
  rooms.set(code, room);
  return { room, hostId };
}

function getRadarTemperature(dist) {
  if (dist === null || dist === undefined) return 'SEM SINAL';
  if (dist <= 15) return 'EM CIMA!';
  if (dist <= 35) return 'PELANDO';
  if (dist <= 80) return 'QUENTE';
  if (dist <= 160) return 'MORNO';
  if (dist <= 320) return 'FRIO';
  return 'CONGELANDO';
}

function serializeRoomForPlayer(room, viewerId) {
  const viewer = room.players[viewerId] || null;
  const viewerRole = viewer ? viewer.role : 'runner';
  const isLobbyOrEnd = room.status === 'lobby' || room.status === 'finished';
  const isRadar = room.gameType === 'radar' && !isLobbyOrEnd;

  const playersList = Object.values(room.players).map((p) => {
    const isSelf = p.id === viewerId;
    let visibleLat = null;
    let visibleLng = null;
    let isDelayedPing = false;

    if (isSelf || isLobbyOrEnd) {
      visibleLat = p.lat;
      visibleLng = p.lng;
    } else if (!isRadar) {
      if (viewerRole === 'hunter') {
        if (p.role === 'hunter') {
          visibleLat = p.lat;
          visibleLng = p.lng;
        } else if (p.role === 'runner') {
          if (room.status === 'headstart') {
            // Durante a contagem de fuga, caçadores não veem fugitivos
            visibleLat = null;
            visibleLng = null;
          } else if (room.settings.pingIntervalSec === 0) {
            visibleLat = p.lat;
            visibleLng = p.lng;
          } else {
            visibleLat = p.publicLat;
            visibleLng = p.publicLng;
            isDelayedPing = true;
          }
        }
      } else {
        // Fugitivos e eliminados veem caçadores e aliados ao vivo
        visibleLat = p.lat;
        visibleLng = p.lng;
      }
    }

    let distanceToViewer = null;
    if (
      viewer &&
      viewer.lat !== null &&
      viewer.lng !== null &&
      p.lat !== null &&
      p.lng !== null &&
      !isSelf
    ) {
      distanceToViewer = Math.round(haversineMeters(viewer.lat, viewer.lng, p.lat, p.lng));
    }

    return {
      id: p.id,
      name: p.name,
      emoji: p.emoji,
      role: p.role,
      lat: visibleLat,
      lng: visibleLng,
      accuracy: isSelf ? p.accuracy : null,
      isDelayedPing,
      hasGps: p.lat !== null && p.lng !== null,
      lastLocationAt: p.lastLocationAt,
      lastPublicPingAt: p.lastPublicPingAt,
      outsideZone: p.outsideZone,
      outsideBoundary: p.outsideBoundary,
      captures: p.captures,
      distanceM: !isRadar || isSelf ? distanceToViewer : null,
      inCaptureRange:
        distanceToViewer !== null &&
        distanceToViewer <= room.settings.captureRadiusM &&
        p.lastLocationAt !== null &&
        Date.now() - p.lastLocationAt <= 90000,
      captureCode: isSelf && p.role === 'runner' ? p.captureCode : null,
      lockProgressPct:
        p.lockStartedAt && room.settings.captureHoldSec > 0
          ? Math.min(100, Math.round(((Date.now() - p.lockStartedAt) / (room.settings.captureHoldSec * 1000)) * 100))
          : 0,
      lockHunterId: p.lockHunterId || null,
      online: room.clients.has(p.id) && room.clients.get(p.id).size > 0
    };
  });

  // Distância do alvo mais próximo para o modo Radar (ou HUD de proximidade)
  let radar = null;
  if (viewer && viewer.lat !== null && viewer.lng !== null && !isLobbyOrEnd) {
    const targetRole = viewerRole === 'hunter' ? 'runner' : 'hunter';
    let nearestDist = null;
    let nearestName = null;
    for (const p of Object.values(room.players)) {
      if (p.id === viewerId || p.role !== targetRole || p.lat === null || p.lng === null) continue;
      const d = Math.round(haversineMeters(viewer.lat, viewer.lng, p.lat, p.lng));
      if (nearestDist === null || d < nearestDist) {
        nearestDist = d;
        nearestName = p.name;
      }
    }
    radar = {
      targetRole,
      nearestDistanceM: nearestDist,
      nearestLabel: isRadar ? null : nearestName,
      temperature: getRadarTemperature(nearestDist)
    };
  }

  return {
    code: room.code,
    hostId: room.hostId,
    gameType: room.gameType,
    status: room.status,
    winner: room.winner,
    startedAt: room.startedAt,
    headstartEndsAt: room.headstartEndsAt,
    serverNow: Date.now(),
    polygon: room.polygon,
    zone: room.zone,
    settings: room.settings,
    players: playersList,
    events: room.events.slice(0, 12),
    radar
  };
}

function broadcastRoom(room) {
  room.updatedAt = Date.now();
  for (const [playerId, resSet] of room.clients.entries()) {
    const payload = `data: ${JSON.stringify(serializeRoomForPlayer(room, playerId))}\n\n`;
    for (const res of resSet) {
      try {
        res.write(payload);
      } catch (_) {}
    }
  }
}

function shrinkZoneNow(room) {
  if (!room.zone.enabled || room.status !== 'playing') return;
  const nextRadius = Math.max(
    room.zone.minRadius,
    Math.round(room.zone.currentRadius * room.zone.shrinkStepFactor)
  );
  room.zone.currentRadius = nextRadius;
  room.zone.phase += 1;
  room.zone.nextShrinkAt =
    nextRadius > room.zone.minRadius
      ? Date.now() + room.zone.shrinkIntervalSec * 1000
      : null;

  // Recalcula quem ficou fora da nova zona
  if (room.zone.center) {
    for (const p of Object.values(room.players)) {
      if (p.lat !== null && p.lng !== null) {
        const dist = haversineMeters(room.zone.center[0], room.zone.center[1], p.lat, p.lng);
        p.outsideZone = dist > room.zone.currentRadius;
      }
    }
  }

  addRoomEvent(room, `Zona segura fechou para ${nextRadius}m (Fase ${room.zone.phase}).`);
  broadcastRoom(room);
}

function executeVerifiedCapture(room, hunter, target, viaLabel) {
  if (target.role !== 'runner' || room.status !== 'playing') return false;

  target.lockStartedAt = null;
  target.lockHunterId = null;

  if (hunter && hunter.id !== target.id && hunter.role === 'hunter') {
    hunter.captures += 1;
  }

  if (room.gameType === 'infeccao') {
    target.role = 'hunter';
    addRoomEvent(
      room,
      `☣️ ${target.emoji} ${target.name} foi pego (${viaLabel}) e agora é CAÇADOR!`
    );
  } else {
    target.role = 'eliminated';
    addRoomEvent(
      room,
      hunter && hunter.id !== target.id
        ? `🎯 ${hunter.emoji} ${hunter.name} capturou ${target.emoji} ${target.name} (${viaLabel})!`
        : `🎯 ${target.emoji} ${target.name} foi capturado (${viaLabel})!`
    );
  }

  const remainingRunners = Object.values(room.players).filter((p) => p.role === 'runner');
  if (remainingRunners.length === 0) {
    clearRoomTimers(room);
    room.status = 'finished';
    room.winner =
      room.gameType === 'infeccao'
        ? `Infecção completa! Último sobrevivente: ${target.emoji} ${target.name}`
        : 'Vitória dos Caçadores! Todos os fugitivos foram capturados.';
    addRoomEvent(room, `🏁 ${room.winner}`);
  }
  return true;
}

function evaluateGpsProximityLocks(room) {
  if (room.status !== 'playing') return;
  const now = Date.now();
  const maxAgeMs = 90000;
  const radius = room.settings.captureRadiusM;
  const holdMs = room.settings.captureHoldSec * 1000;
  const hunters = Object.values(room.players).filter(
    (p) => p.role === 'hunter' && p.lat !== null && p.lng !== null && p.lastLocationAt && now - p.lastLocationAt <= maxAgeMs
  );
  const runners = Object.values(room.players).filter((p) => p.role === 'runner');

  let changed = false;

  for (const runner of runners) {
    if (runner.lat === null || runner.lng === null || !runner.lastLocationAt || now - runner.lastLocationAt > maxAgeMs) {
      if (runner.lockStartedAt) {
        runner.lockStartedAt = null;
        runner.lockHunterId = null;
        changed = true;
      }
      continue;
    }

    let closestHunter = null;
    let closestDist = Infinity;
    for (const h of hunters) {
      const d = haversineMeters(h.lat, h.lng, runner.lat, runner.lng);
      if (d <= radius && d < closestDist) {
        closestDist = d;
        closestHunter = h;
      }
    }

    if (closestHunter) {
      if (!runner.lockStartedAt) {
        runner.lockStartedAt = now;
        runner.lockHunterId = closestHunter.id;
        changed = true;
      } else if (room.settings.captureMode === 'gps_auto' && now - runner.lockStartedAt >= holdMs) {
        executeVerifiedCapture(room, closestHunter, runner, `GPS ${Math.round(closestDist)}m`);
        changed = true;
      }
    } else if (runner.lockStartedAt) {
      runner.lockStartedAt = null;
      runner.lockHunterId = null;
      changed = true;
    }
  }

  if (changed) {
    broadcastRoom(room);
  }
}

function startActiveHuntingPhase(room) {
  room.status = 'playing';
  room.headstartEndsAt = null;
  const now = Date.now();

  // Atualiza pings públicos iniciais e gera código de captura novo para cada fugitivo
  for (const p of Object.values(room.players)) {
    p.captureCode = String(1000 + Math.floor(Math.random() * 9000));
    p.lockStartedAt = null;
    p.lockHunterId = null;
    if (p.lat !== null && p.lng !== null) {
      p.publicLat = p.lat;
      p.publicLng = p.lng;
      p.lastPublicPingAt = now;
    }
  }

  if (room.zone.enabled && room.zone.center) {
    room.zone.nextShrinkAt = now + room.zone.shrinkIntervalSec * 1000;
  }

  // Loop de 1s: fecha zona segura E verifica trava de captura automática por GPS
  room._zoneInterval = setInterval(() => {
    if (room.status !== 'playing') {
      clearRoomTimers(room);
      return;
    }
    if (room.zone.enabled && room.zone.nextShrinkAt && Date.now() >= room.zone.nextShrinkAt) {
      shrinkZoneNow(room);
    }
    evaluateGpsProximityLocks(room);
  }, 1000);

  addRoomEvent(room, 'Caçada liberada! Capturas verificadas por GPS.');
  broadcastRoom(room);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 200000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

async function handleApiRequest(req, res, pathname, searchParams) {
  // Limpa salas antigas periodicamente
  const now = Date.now();
  for (const [code, r] of rooms.entries()) {
    if (now - r.updatedAt > ROOM_TTL_MS && r.clients.size === 0) {
      clearRoomTimers(r);
      rooms.delete(code);
    }
  }

  // POST /api/rooms — cria nova sala
  if (req.method === 'POST' && pathname === '/api/rooms') {
    const body = await readJsonBody(req);
    const { room, hostId } = createRoom(body.name, body.emoji);
    return sendJson(res, 201, {
      code: room.code,
      playerId: hostId,
      room: serializeRoomForPlayer(room, hostId)
    });
  }

  // Rotas /api/rooms/:code/...
  const match = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]{4})(?:\/([a-z-]+))?$/);
  if (!match) {
    return sendJson(res, 404, { error: 'Rota não encontrada.' });
  }

  const code = match[1].toUpperCase();
  const action = match[2] || '';
  const room = rooms.get(code);
  if (!room) {
    return sendJson(res, 404, { error: `Sala ${code} não encontrada.` });
  }

  // GET /api/rooms/:code/stream?playerId=...
  if (req.method === 'GET' && action === 'stream') {
    const playerId = searchParams.get('playerId');
    if (!playerId || !room.players[playerId]) {
      return sendJson(res, 403, { error: 'Jogador não pertence à sala.' });
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    });

    if (!room.clients.has(playerId)) {
      room.clients.set(playerId, new Set());
    }
    room.clients.get(playerId).add(res);

    res.write(`data: ${JSON.stringify(serializeRoomForPlayer(room, playerId))}\n\n`);
    broadcastRoom(room);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch (_) {}
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
      const set = room.clients.get(playerId);
      if (set) {
        set.delete(res);
        if (set.size === 0) room.clients.delete(playerId);
      }
      broadcastRoom(room);
    });
    return;
  }

  // POST /api/rooms/:code/join
  if (req.method === 'POST' && action === 'join') {
    const body = await readJsonBody(req);
    if (body.playerId && room.players[body.playerId]) {
      return sendJson(res, 200, {
        code: room.code,
        playerId: body.playerId,
        room: serializeRoomForPlayer(room, body.playerId)
      });
    }
    const existingCount = Object.keys(room.players).length;
    if (existingCount >= 20) {
      return sendJson(res, 400, { error: 'Sala cheia (máximo 20 dispositivos).' });
    }
    const pid = generateId('p');
    const name = String(body.name || `Jogador ${existingCount + 1}`).trim().slice(0, 20);
    const emoji = String(body.emoji || '⚡').slice(0, 4);

    room.players[pid] = {
      id: pid,
      name: name || `Jogador ${existingCount + 1}`,
      emoji,
      role: 'runner',
      captureCode: String(1000 + Math.floor(Math.random() * 9000)),
      lat: null,
      lng: null,
      accuracy: null,
      publicLat: null,
      publicLng: null,
      lastLocationAt: null,
      lastPublicPingAt: null,
      outsideZone: false,
      outsideBoundary: false,
      captures: 0,
      lockStartedAt: null,
      lockHunterId: null
    };

    addRoomEvent(room, `${emoji} ${name} entrou na sala.`);
    broadcastRoom(room);
    return sendJson(res, 200, {
      code: room.code,
      playerId: pid,
      room: serializeRoomForPlayer(room, pid)
    });
  }

  // POST /api/rooms/:code/config
  if (req.method === 'POST' && action === 'config') {
    const body = await readJsonBody(req);
    if (body.playerId !== room.hostId) {
      return sendJson(res, 403, { error: 'Apenas o host pode configurar a sala.' });
    }

    if (['manhunt', 'infeccao', 'radar'].includes(body.gameType)) {
      room.gameType = body.gameType;
    }

    if (Array.isArray(body.polygon)) {
      const cleanPoly = body.polygon
        .filter((pt) => Array.isArray(pt) && pt.length === 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]))
        .slice(0, 40);
      room.polygon = cleanPoly;
      if (cleanPoly.length >= 3) {
        const centroid = computePolygonCentroid(cleanPoly);
        room.zone.center = centroid;
        const autoRadius = computePolygonMaxRadius(cleanPoly, centroid);
        room.zone.initialRadius = autoRadius;
        room.zone.currentRadius = autoRadius;
      }
    }

    if (body.zone && typeof body.zone === 'object') {
      if (typeof body.zone.enabled === 'boolean') room.zone.enabled = body.zone.enabled;
      if (
        Array.isArray(body.zone.center) &&
        body.zone.center.length === 2 &&
        Number.isFinite(body.zone.center[0]) &&
        Number.isFinite(body.zone.center[1])
      ) {
        room.zone.center = body.zone.center;
      }
      if (Number.isFinite(body.zone.initialRadius)) {
        const r = Math.max(40, Math.min(3000, Math.round(body.zone.initialRadius)));
        room.zone.initialRadius = r;
        if (room.status === 'lobby') room.zone.currentRadius = r;
      }
      if (Number.isFinite(body.zone.shrinkIntervalSec)) {
        room.zone.shrinkIntervalSec = Math.max(20, Math.min(600, Math.round(body.zone.shrinkIntervalSec)));
      }
      if (Number.isFinite(body.zone.minRadius)) {
        room.zone.minRadius = Math.max(10, Math.min(200, Math.round(body.zone.minRadius)));
      }
    }

    if (body.settings && typeof body.settings === 'object') {
      if (Number.isFinite(body.settings.headstartSec)) {
        room.settings.headstartSec = Math.max(0, Math.min(180, Math.round(body.settings.headstartSec)));
      }
      if (Number.isFinite(body.settings.pingIntervalSec)) {
        room.settings.pingIntervalSec = Math.max(0, Math.min(180, Math.round(body.settings.pingIntervalSec)));
      }
      if (Number.isFinite(body.settings.captureRadiusM)) {
        room.settings.captureRadiusM = Math.max(8, Math.min(50, Math.round(body.settings.captureRadiusM)));
      }
      if (['gps_auto', 'gps_code'].includes(body.settings.captureMode)) {
        room.settings.captureMode = body.settings.captureMode;
      }
    }

    if (body.toggleRolePlayerId && room.players[body.toggleRolePlayerId]) {
      const target = room.players[body.toggleRolePlayerId];
      target.role = target.role === 'hunter' ? 'runner' : 'hunter';
    }

    if (body.randomizeRoles) {
      const list = Object.values(room.players);
      if (list.length >= 2) {
        const hunterIdx = Math.floor(Math.random() * list.length);
        list.forEach((p, i) => {
          p.role = i === hunterIdx ? 'hunter' : 'runner';
        });
        addRoomEvent(room, `Papéis sorteados: ${list[hunterIdx].emoji} ${list[hunterIdx].name} é Caçador.`);
      }
    }

    broadcastRoom(room);
    return sendJson(res, 200, { ok: true, room: serializeRoomForPlayer(room, body.playerId) });
  }

  // POST /api/rooms/:code/start
  if (req.method === 'POST' && action === 'start') {
    const body = await readJsonBody(req);
    if (body.playerId !== room.hostId) {
      return sendJson(res, 403, { error: 'Apenas o host pode iniciar a partida.' });
    }
    const players = Object.values(room.players);
    if (players.length < 2) {
      return sendJson(res, 400, { error: 'Conecte pelo menos 2 dispositivos para iniciar.' });
    }

    // Garante pelo menos 1 caçador e 1 fugitivo
    let hunters = players.filter((p) => p.role === 'hunter');
    let runners = players.filter((p) => p.role === 'runner');
    if (hunters.length === 0) {
      players[0].role = 'hunter';
    }
    if (runners.length === 0) {
      const fallback = players.find((p) => p.id !== players[0].id);
      if (fallback) fallback.role = 'runner';
    }

    // Se ainda não há centro de zona, usa o GPS do host ou do primeiro jogador com GPS
    if (!room.zone.center) {
      const withGps = players.find((p) => p.lat !== null && p.lng !== null);
      if (withGps) {
        room.zone.center = [withGps.lat, withGps.lng];
      }
    }

    clearRoomTimers(room);
    room.winner = null;
    room.startedAt = Date.now();
    room.zone.phase = 0;
    room.zone.currentRadius = room.zone.initialRadius;
    room.zone.nextShrinkAt = null;
    players.forEach((p) => {
      p.captures = 0;
      p.outsideZone = false;
      p.outsideBoundary = false;
      if (p.role === 'eliminated') p.role = 'runner';
    });

    if (room.settings.headstartSec > 0) {
      room.status = 'headstart';
      room.headstartEndsAt = Date.now() + room.settings.headstartSec * 1000;
      addRoomEvent(room, `Fugitivos têm ${room.settings.headstartSec}s para correr e se esconder!`);
      broadcastRoom(room);
      room._headstartTimer = setTimeout(() => {
        startActiveHuntingPhase(room);
      }, room.settings.headstartSec * 1000);
    } else {
      startActiveHuntingPhase(room);
    }

    return sendJson(res, 200, { ok: true, room: serializeRoomForPlayer(room, body.playerId) });
  }

  // POST /api/rooms/:code/shrink
  if (req.method === 'POST' && action === 'shrink') {
    const body = await readJsonBody(req);
    if (body.playerId !== room.hostId) {
      return sendJson(res, 403, { error: 'Apenas o host pode fechar a zona manualmente.' });
    }
    shrinkZoneNow(room);
    return sendJson(res, 200, { ok: true });
  }

  // POST /api/rooms/:code/reset
  if (req.method === 'POST' && action === 'reset') {
    const body = await readJsonBody(req);
    if (body.playerId !== room.hostId) {
      return sendJson(res, 403, { error: 'Apenas o host pode reiniciar a sala.' });
    }
    clearRoomTimers(room);
    room.status = 'lobby';
    room.winner = null;
    room.headstartEndsAt = null;
    room.zone.phase = 0;
    room.zone.currentRadius = room.zone.initialRadius;
    room.zone.nextShrinkAt = null;
    Object.values(room.players).forEach((p) => {
      if (p.role === 'eliminated') p.role = 'runner';
      p.outsideZone = false;
      p.outsideBoundary = false;
    });
    addRoomEvent(room, 'Partida voltou para o lobby.');
    broadcastRoom(room);
    return sendJson(res, 200, { ok: true });
  }

  // POST /api/rooms/:code/location
  if (req.method === 'POST' && action === 'location') {
    const body = await readJsonBody(req);
    const player = room.players[body.playerId];
    if (!player) {
      return sendJson(res, 403, { error: 'Jogador não encontrado na sala.' });
    }
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return sendJson(res, 400, { error: 'Coordenadas inválidas.' });
    }

    const t = Date.now();
    player.lat = lat;
    player.lng = lng;
    player.accuracy = Number.isFinite(Number(body.accuracy)) ? Math.round(Number(body.accuracy)) : null;
    player.lastLocationAt = t;

    // Atualiza posição pública (ping periódico no Manhunt)
    const pingMs = room.settings.pingIntervalSec * 1000;
    if (
      room.status !== 'headstart' &&
      (player.publicLat === null || pingMs === 0 || !player.lastPublicPingAt || t - player.lastPublicPingAt >= pingMs)
    ) {
      player.publicLat = lat;
      player.publicLng = lng;
      player.lastPublicPingAt = t;
    }

    // Verifica área desenhada e zona segura fechando
    if (room.polygon.length >= 3) {
      player.outsideBoundary = !isPointInPolygon(lat, lng, room.polygon);
    } else {
      player.outsideBoundary = false;
    }

    if (room.zone.enabled && room.zone.center) {
      const dist = haversineMeters(room.zone.center[0], room.zone.center[1], lat, lng);
      player.outsideZone = dist > room.zone.currentRadius;
    } else {
      player.outsideZone = false;
    }

    evaluateGpsProximityLocks(room);
    broadcastRoom(room);
    return sendJson(res, 200, { ok: true });
  }

  // POST /api/rooms/:code/capture — Captura ESTRITAMENTE VERIFICADA POR GPS (+ código no modo gps_code)
  if (req.method === 'POST' && action === 'capture') {
    const body = await readJsonBody(req);
    const actor = room.players[body.playerId];
    const target = room.players[body.targetId];
    if (!actor || !target) {
      return sendJson(res, 404, { error: 'Jogador inválido.' });
    }
    if (room.status !== 'playing') {
      return sendJson(res, 400, { error: 'A caçada ainda não começou.' });
    }
    if (target.role !== 'runner') {
      return sendJson(res, 400, { error: 'Este jogador não é um fugitivo ativo.' });
    }
    if (actor.id === target.id) {
      return sendJson(res, 400, { error: 'A captura precisa ser verificada por GPS de um Caçador próximo.' });
    }
    if (actor.role !== 'hunter') {
      return sendJson(res, 403, { error: 'Apenas caçadores podem capturar.' });
    }

    // Verificação obrigatória de GPS dos dois dispositivos
    if (actor.lat === null || actor.lng === null || target.lat === null || target.lng === null) {
      return sendJson(res, 400, { error: 'GPS ativo nos dois aparelhos é obrigatório para verificar a captura.' });
    }

    const nowMs = Date.now();
    if (!actor.lastLocationAt || nowMs - actor.lastLocationAt > 90000 || !target.lastLocationAt || nowMs - target.lastLocationAt > 90000) {
      return sendJson(res, 400, { error: 'Sinal de GPS desatualizado. Aguarde nova leitura.' });
    }

    const distM = Math.round(haversineMeters(actor.lat, actor.lng, target.lat, target.lng));
    if (distM > room.settings.captureRadiusM) {
      return sendJson(res, 400, {
        error: `GPS bloqueou: vocês estão a ${distM}m (precisa estar a até ${room.settings.captureRadiusM}m).`
      });
    }

    if (room.settings.captureMode === 'gps_code') {
      const submitted = String(body.code || '').trim();
      if (submitted !== target.captureCode) {
        return sendJson(res, 400, { error: 'Código presencial incorreto! Peça o código de 4 dígitos na tela do fugitivo.' });
      }
      executeVerifiedCapture(room, actor, target, `GPS ${distM}m + Código`);
      broadcastRoom(room);
      return sendJson(res, 200, { ok: true, distanceM: distM });
    }

    // No modo gps_auto, exige também proximidade verificada
    executeVerifiedCapture(room, actor, target, `GPS ${distM}m`);
    broadcastRoom(room);
    return sendJson(res, 200, { ok: true, distanceM: distM });
  }

  return sendJson(res, 404, { error: 'Ação desconhecida.' });
}

// ============================================================================
// SERVIDOR HTTP PRINCIPAL (API + ARQUIVOS ESTÁTICOS PWA)
// ============================================================================
const server = http.createServer((req, res) => {
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, 'http://localhost');
  } catch (_) {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  const pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname === '/health') {
    return sendJson(res, 200, { ok: true, app: 'resenha-caotica', rooms: rooms.size });
  }

  if (pathname.startsWith('/api/')) {
    handleApiRequest(req, res, pathname, parsedUrl.searchParams).catch((err) => {
      if (!res.headersSent) {
        sendJson(res, 400, { error: err.message || 'Erro na requisição.' });
      }
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolvedPath = path.resolve(ROOT, relativePath);

  if (!resolvedPath.startsWith(ROOT) || BLOCKED_FILES.has(path.basename(resolvedPath))) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    const filePath = !err && stats.isFile() ? resolvedPath : path.join(ROOT, 'index.html');
    const ext = path.extname(filePath).toLowerCase();
    const base = path.basename(filePath).toLowerCase();

    const contentType =
      base === 'manifest.json'
        ? 'application/manifest+json; charset=utf-8'
        : MIME_TYPES[ext] || 'application/octet-stream';

    const headers = {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control':
        ext === '.png' || ext === '.svg' || ext === '.ico'
          ? 'public, max-age=86400'
          : 'no-cache, no-store, must-revalidate'
    };

    if (base === 'sw.js') {
      headers['Service-Worker-Allowed'] = '/';
    }

    res.writeHead(200, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500);
      res.end('Internal Server Error');
    });
    stream.pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Resenha Caótica rodando em http://${HOST}:${PORT}`);
});
