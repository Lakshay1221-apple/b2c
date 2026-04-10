// ─── Tiki Topple Room Manager ───
// Manages room lifecycle, player connections, and disconnect buffering.

const crypto = require('crypto');
const {
  ROOM_ID_LENGTH,
  MAX_PLAYERS,
  MIN_PLAYERS,
  RECONNECT_TIMEOUT_MS,
  STATUS,
  DEFAULT_ROUNDS,
  ROUND_OPTIONS
} = require('./constants');
const { createRoomState } = require('./gameState');

// ─── In-memory stores ─────────────────────────────────────────────

/** @type {Map<string, Room>} */
const rooms = new Map();

/** @type {Map<string, { roomId: string, playerData: object, timer: NodeJS.Timeout }>} */
const disconnectBuffer = new Map();

/**
 * Find a buffered player by room + player name.
 * Returns { oldPlayerId, buffered } or null.
 */
function findBufferedByRoomAndName(roomId, playerName) {
  const normalizedName = (playerName || '').trim().toLowerCase();
  for (const [oldPlayerId, buffered] of disconnectBuffer.entries()) {
    if (buffered.roomId !== roomId) continue;
    if ((buffered.playerData.name || '').trim().toLowerCase() === normalizedName) {
      return { oldPlayerId, buffered };
    }
  }
  return null;
}

// ─── Room ID Generation ──────────────────────────────────────────

function generateRoomId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
  let id = '';
  const bytes = crypto.randomBytes(ROOM_ID_LENGTH);
  for (let i = 0; i < ROOM_ID_LENGTH; i++) {
    id += chars[bytes[i] % chars.length];
  }
  // Ensure uniqueness
  if (rooms.has(id)) return generateRoomId();
  return id;
}

// ─── Room CRUD ───────────────────────────────────────────────────

/**
 * Create a new room. Returns the Room object.
 */
function createRoom(hostId, hostName, totalRounds = DEFAULT_ROUNDS) {
  const sanitizedRounds = ROUND_OPTIONS.includes(totalRounds) ? totalRounds : DEFAULT_ROUNDS;
  const roomId = generateRoomId();
  const room = {
    id: roomId,
    hostId,
    status: STATUS.WAITING,
    players: [
      { id: hostId, name: hostName }
    ],
    gameState: null,
    pausedForReconnect: null,
    totalRounds: sanitizedRounds
  };
  rooms.set(roomId, room);
  return room;
}

/**
 * Join an existing room. Returns { success, room?, error? }
 */
function joinRoom(roomId, playerId, playerName) {
  const room = rooms.get(roomId);
  if (!room) {
    return { success: false, error: 'Room not found.' };
  }
  if (room.status !== STATUS.WAITING) {
    return { success: false, error: 'Game already in progress.' };
  }
  if (room.players.length >= MAX_PLAYERS) {
    return { success: false, error: 'Room is full.' };
  }
  if (room.players.find(p => p.id === playerId)) {
    return { success: false, error: 'Already in this room.' };
  }

  room.players.push({ id: playerId, name: playerName });
  return { success: true, room };
}

/**
 * Set the number of rounds for the room (host only).
 */
function setRounds(roomId, hostId, rounds) {
  const room = rooms.get(roomId);
  if (!room) return { success: false, error: 'Room not found.' };
  if (room.hostId !== hostId) return { success: false, error: 'Only the host can change settings.' };
  if (!ROUND_OPTIONS.includes(rounds)) return { success: false, error: 'Invalid round count.' };
  room.totalRounds = rounds;
  return { success: true };
}

/**
 * Start the game in a room (host only). Returns { success, error? }
 */
function startGame(roomId, hostId) {
  const room = rooms.get(roomId);
  if (!room) return { success: false, error: 'Room not found.' };
  if (room.hostId !== hostId) return { success: false, error: 'Only the host can start the game.' };
  if (room.players.length < MIN_PLAYERS) {
    return { success: false, error: `Need at least ${MIN_PLAYERS} players.` };
  }
  if (room.status !== STATUS.WAITING) {
    return { success: false, error: 'Game already started.' };
  }

  room.gameState = createRoomState(roomId, room.players, room.totalRounds);
  room.status = STATUS.PLAYING;
  return { success: true, room };
}

// ─── Lookups ─────────────────────────────────────────────────────

function getRoom(roomId) {
  return rooms.get(roomId) || null;
}

function getRoomByPlayer(playerId) {
  for (const room of rooms.values()) {
    if (room.players.find(p => p.id === playerId)) {
      return room;
    }
  }
  return null;
}

function removeRoom(roomId) {
  rooms.delete(roomId);
}

function removePlayerFromRoom(roomId, playerId) {
  const room = rooms.get(roomId);
  if (!room) return null;
  room.players = room.players.filter(p => p.id !== playerId);

  // If host left and players remain, assign new host
  if (room.hostId === playerId && room.players.length > 0) {
    room.hostId = room.players[0].id;
  }

  // If room is empty, delete it
  if (room.players.length === 0) {
    rooms.delete(roomId);
    return null;
  }

  return room;
}

// ─── Disconnect Buffer ──────────────────────────────────────────

/**
 * Buffer a disconnected player's state for reconnection.
 */
function bufferDisconnect(playerId, roomId) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState) return;

  const playerData = room.gameState.players.find(p => p.id === playerId);
  if (!playerData) return;

  const timer = setTimeout(() => {
    // Player didn't reconnect in time — forfeit
    const currentRoom = rooms.get(roomId);
    if (currentRoom && currentRoom.pausedForReconnect?.playerId === playerId) {
      currentRoom.pausedForReconnect = null;
    }
    disconnectBuffer.delete(playerId);
  }, RECONNECT_TIMEOUT_MS);

  disconnectBuffer.set(playerId, {
    roomId,
    playerData: { ...playerData, hand: [...playerData.hand], secretObjective: [...playerData.secretObjective] },
    timer
  });

  room.pausedForReconnect = {
    playerId,
    playerName: playerData.name,
    expiresAt: Date.now() + RECONNECT_TIMEOUT_MS
  };
}

/**
 * Attempt to reconnect a player. Returns { success, roomId?, error? }
 */
function reconnectPlayer(oldPlayerId, newSocketId) {
  const buffered = disconnectBuffer.get(oldPlayerId);
  if (!buffered) {
    return { success: false, error: 'No active session to reconnect to.' };
  }

  const room = rooms.get(buffered.roomId);
  if (!room || !room.gameState) {
    disconnectBuffer.delete(oldPlayerId);
    return { success: false, error: 'Room no longer exists.' };
  }

  // Swap socket IDs
  const player = room.gameState.players.find(p => p.id === oldPlayerId);
  if (player) {
    player.id = newSocketId;
  }
  const roomPlayer = room.players.find(p => p.id === oldPlayerId);
  if (roomPlayer) {
    roomPlayer.id = newSocketId;
  }
  if (room.hostId === oldPlayerId) {
    room.hostId = newSocketId;
  }

  if (room.pausedForReconnect?.playerId === oldPlayerId) {
    room.pausedForReconnect = null;
  }

  clearTimeout(buffered.timer);
  disconnectBuffer.delete(oldPlayerId);

  return { success: true, roomId: buffered.roomId };
}

function isPlayerBuffered(playerId) {
  return disconnectBuffer.has(playerId);
}

function clearReconnectPause(roomId, playerId) {
  const room = rooms.get(roomId);
  if (!room) return;
  if (!playerId || room.pausedForReconnect?.playerId === playerId) {
    room.pausedForReconnect = null;
  }
}

module.exports = {
  createRoom,
  joinRoom,
  setRounds,
  startGame,
  getRoom,
  getRoomByPlayer,
  removeRoom,
  removePlayerFromRoom,
  bufferDisconnect,
  reconnectPlayer,
  isPlayerBuffered,
  findBufferedByRoomAndName,
  clearReconnectPause
};
