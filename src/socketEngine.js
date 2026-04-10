// ─── Tiki Topple Socket Engine ───
// WebSocket event handlers — the bridge between clients and the game engine.

const { STATUS } = require('./constants');
const { getPublicState, getPrivateData } = require('./gameState');
const {
  validateCard,
  resolveCard,
  advanceTurn,
  checkRoundEnd,
  scoreRound,
  checkGameOver,
  getWinners,
  startNextRound
} = require('./gameEngine');
const roomManager = require('./roomManager');

// ─── Mutex: prevent race conditions on PLAY_CARD ─────────────────
const processingLock = new Set(); // roomIds currently processing a move

function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log(`[CONNECTED] ${socket.id}`);

    // ─── CREATE_ROOM ────────────────────────────────────────────
    socket.on('CREATE_ROOM', ({ playerName, totalRounds }, callback) => {
      const room = roomManager.createRoom(socket.id, playerName || 'Player', totalRounds);
      socket.join(room.id);

      const response = {
        roomId: room.id,
        players: room.players,
        hostId: room.hostId,
        totalRounds: room.totalRounds
      };

      socket.emit('ROOM_CREATED', response);
      if (typeof callback === 'function') callback(response);

      console.log(`[ROOM_CREATED] ${room.id} by ${playerName}`);
    });

    // ─── JOIN_ROOM ──────────────────────────────────────────────
    socket.on('JOIN_ROOM', ({ roomId, playerName }, callback) => {
      const result = roomManager.joinRoom(roomId, socket.id, playerName || 'Player');

      if (!result.success) {
        socket.emit('ERROR', { type: 'JOIN_ERROR', message: result.error });
        if (typeof callback === 'function') callback({ error: result.error });
        return;
      }

      socket.join(roomId);

      const payload = {
        roomId: result.room.id,
        players: result.room.players,
        hostId: result.room.hostId,
        totalRounds: result.room.totalRounds
      };

      // Notify everyone in the room
      io.to(roomId).emit('PLAYER_JOINED', payload);
      if (typeof callback === 'function') callback(payload);

      console.log(`[PLAYER_JOINED] ${playerName} → ${roomId}`);
    });

    // ─── RECONNECT_SESSION ─────────────────────────────────────
    socket.on('RECONNECT_SESSION', ({ roomId, playerName }, callback) => {
      const buffered = roomManager.findBufferedByRoomAndName(roomId, playerName);
      if (!buffered) {
        if (typeof callback === 'function') {
          callback({ success: false, error: 'No reconnect session found.' });
        }
        return;
      }

      const result = roomManager.reconnectPlayer(buffered.oldPlayerId, socket.id);
      if (!result.success) {
        if (typeof callback === 'function') {
          callback({ success: false, error: result.error });
        }
        return;
      }

      socket.join(roomId);
      const room = roomManager.getRoom(roomId);
      if (!room || !room.gameState) {
        if (typeof callback === 'function') {
          callback({ success: false, error: 'Room no longer exists.' });
        }
        return;
      }

      io.to(roomId).emit('PLAYER_JOINED', {
        roomId: room.id,
        players: room.players,
        hostId: room.hostId,
        totalRounds: room.totalRounds
      });
      io.to(roomId).emit('RECONNECT_RESOLVED', { playerName, playerId: socket.id });
      io.to(roomId).emit('GAME_STATE_UPDATE', getPublicState(room.gameState));
      io.to(socket.id).emit('PRIVATE_DATA', getPrivateData(room.gameState, socket.id));

      if (typeof callback === 'function') {
        callback({ success: true, roomId });
      }
      console.log(`[RECONNECTED] ${playerName} → ${roomId}`);
    });

    // ─── SET_ROUNDS ─────────────────────────────────────────────
    socket.on('SET_ROUNDS', ({ roomId, rounds }) => {
      const result = roomManager.setRounds(roomId, socket.id, rounds);
      if (!result.success) {
        return socket.emit('ERROR', { type: 'SETTINGS_ERROR', message: result.error });
      }
      const room = roomManager.getRoom(roomId);
      io.to(roomId).emit('SETTINGS_UPDATED', { totalRounds: room.totalRounds });
    });

    // ─── START_GAME ─────────────────────────────────────────────
    socket.on('START_GAME', ({ roomId }, callback) => {
      const result = roomManager.startGame(roomId, socket.id);

      if (!result.success) {
        socket.emit('ERROR', { type: 'START_ERROR', message: result.error });
        if (typeof callback === 'function') callback({ error: result.error });
        return;
      }

      const state = result.room.gameState;

      // Broadcast public state to all
      io.to(roomId).emit('GAME_STATE_UPDATE', getPublicState(state));

      // Send private data to each player individually
      state.players.forEach(p => {
        io.to(p.id).emit('PRIVATE_DATA', getPrivateData(state, p.id));
      });

      if (typeof callback === 'function') callback({ success: true });
      console.log(`[GAME_STARTED] Room ${roomId} — ${state.players.length} players — ${state.totalRounds} rounds`);
    });

    // ─── PLAY_CARD ──────────────────────────────────────────────
    socket.on('PLAY_CARD', ({ roomId, cardId, targetTikiColor }) => {
      const room = roomManager.getRoom(roomId);
      if (!room || !room.gameState) {
        return socket.emit('ERROR', { type: 'INVALID_MOVE', message: 'Room or game not found.' });
      }

      if (room.pausedForReconnect) {
        return socket.emit('ERROR_INVALID_MOVE', {
          message: `Game paused while ${room.pausedForReconnect.playerName} reconnects.`
        });
      }

      const state = room.gameState;

      // ── Mutex lock ──
      if (processingLock.has(roomId)) {
        return socket.emit('ERROR', { type: 'INVALID_MOVE', message: 'Another move is being processed.' });
      }
      processingLock.add(roomId);

      try {
        // Validate
        const validation = validateCard(state, socket.id, cardId, targetTikiColor);
        if (!validation.valid) {
          socket.emit('ERROR_INVALID_MOVE', { message: validation.reason });
          return;
        }

        // Resolve
        const animationData = resolveCard(state, socket.id, cardId, targetTikiColor);

        // Send animation instruction FIRST
        io.to(roomId).emit('ANIMATE_ACTION', {
          ...animationData,
          newIndex: animationData?.toIndex ?? -1
        });

        // Check round end
        if (checkRoundEnd(state)) {
          // Score the round
          const roundScores = scoreRound(state);

          // Slightly delay the state update so animation can play
          setTimeout(() => {
            if (checkGameOver(state)) {
              state.status = STATUS.GAME_OVER;
              const winners = getWinners(state);
              io.to(roomId).emit('GAME_STATE_UPDATE', getPublicState(state));
              io.to(roomId).emit('GAME_OVER', {
                winners,
                finalScores: state.players.map(p => ({
                  id: p.id,
                  name: p.name,
                  pawnColor: p.pawnColor,
                  score: p.score
                }))
              });
              console.log(`[GAME_OVER] Room ${roomId} — Winner: ${winners.map(w => w.name).join(', ')}`);
            } else {
              state.status = STATUS.ROUND_END;
              io.to(roomId).emit('ROUND_OVER', {
                roundNumber: state.roundNumber,
                scores: roundScores,
                tikiColumn: [...state.board.tikiColumn]
              });
              io.to(roomId).emit('GAME_STATE_UPDATE', getPublicState(state));
            }
          }, 800);

        } else {
          // Advance turn
          advanceTurn(state);

          // Broadcast updated state (with slight delay for animation)
          setTimeout(() => {
            io.to(roomId).emit('GAME_STATE_UPDATE', getPublicState(state));

            // Send updated private hand to the player who just played
            io.to(socket.id).emit('PRIVATE_DATA', getPrivateData(state, socket.id));
          }, 600);
        }

      } finally {
        processingLock.delete(roomId);
      }
    });

    // ─── NEXT_ROUND ─────────────────────────────────────────────
    socket.on('NEXT_ROUND', ({ roomId }) => {
      const room = roomManager.getRoom(roomId);
      if (!room || !room.gameState) return;

      const state = room.gameState;
      if (state.status !== STATUS.ROUND_END) return;

      startNextRound(state);

      io.to(roomId).emit('GAME_STATE_UPDATE', getPublicState(state));

      state.players.forEach(p => {
        io.to(p.id).emit('PRIVATE_DATA', getPrivateData(state, p.id));
      });

      console.log(`[NEXT_ROUND] Room ${roomId} — Round ${state.roundNumber}`);
    });

    // ─── LEAVE_ROOM ─────────────────────────────────────────────
    socket.on('LEAVE_ROOM', ({ roomId }) => {
      handlePlayerLeave(io, socket, roomId);
    });

    // ─── DISCONNECT ─────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`[DISCONNECTED] ${socket.id}`);
      const room = roomManager.getRoomByPlayer(socket.id);
      if (!room) return;

      if (room.status === STATUS.PLAYING || (room.gameState && room.gameState.status === STATUS.PLAYING)) {
        // Buffer for reconnection
        roomManager.bufferDisconnect(socket.id, room.id);
        const reconnectInfo = room.pausedForReconnect;
        io.to(room.id).emit('WAITING_FOR_RECONNECT', {
          playerId: reconnectInfo?.playerId || socket.id,
          playerName: reconnectInfo?.playerName || room.players.find(p => p.id === socket.id)?.name,
          timeoutMs: 60000
        });
        console.log(`[BUFFERED] ${socket.id} — waiting 60s for reconnect`);
      } else {
        handlePlayerLeave(io, socket, room.id);
      }
    });
  });
}

function handlePlayerLeave(io, socket, roomId) {
  socket.leave(roomId);
  const updatedRoom = roomManager.removePlayerFromRoom(roomId, socket.id);

  if (updatedRoom) {
    io.to(roomId).emit('PLAYER_LEFT', {
      playerId: socket.id,
      players: updatedRoom.players,
      hostId: updatedRoom.hostId
    });
  }
}

module.exports = { setupSocket };
