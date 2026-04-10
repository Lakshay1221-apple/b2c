const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { io } = require('socket.io-client');

const BASE_URL = 'http://localhost:3001';

function waitForServerReady(serverProcess) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Server did not become ready in time'));
    }, 8000);

    serverProcess.stdout.on('data', (chunk) => {
      const msg = String(chunk);
      if (msg.includes('Backend running on port')) {
        clearTimeout(timeout);
        resolve();
      }
    });

    serverProcess.on('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`Server exited early with code ${code}`));
    });
  });
}

function createClient(name) {
  return new Promise((resolve, reject) => {
    const socket = io(BASE_URL, {
      transports: ['websocket'],
      timeout: 5000,
    });

    const timer = setTimeout(() => {
      socket.disconnect();
      reject(new Error(`Timeout connecting client ${name}`));
    }, 7000);

    socket.on('connect', () => {
      clearTimeout(timer);
      resolve(socket);
    });

    socket.on('connect_error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function once(socket, event, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Timed out waiting for ${event}`)), timeoutMs);
    socket.once(event, (payload) => {
      clearTimeout(timeout);
      resolve(payload);
    });
  });
}

test('4-player roundtrip: room lifecycle + start game + move + invalid move rejected', async () => {
  const server = spawn('node', ['index.js'], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await waitForServerReady(server);

  const clients = [];
  try {
    const p1 = await createClient('P1');
    const p2 = await createClient('P2');
    const p3 = await createClient('P3');
    const p4 = await createClient('P4');
    clients.push(p1, p2, p3, p4);

    p1.emit('CREATE_ROOM', { playerName: 'Alice' });
    const created = await once(p1, 'ROOM_CREATED');
    assert.equal(typeof created.roomId, 'string');
    assert.equal(created.roomId.length, 6);

    const roomId = created.roomId;

    p2.emit('JOIN_ROOM', { roomId, playerName: 'Bob' });
    p3.emit('JOIN_ROOM', { roomId, playerName: 'Cara' });
    p4.emit('JOIN_ROOM', { roomId, playerName: 'Drew' });

    const joinedPayload = await once(p1, 'PLAYER_JOINED');
    assert.equal(joinedPayload.roomId, roomId);

    p1.emit('START_GAME', { roomId });

    const stateAfterStart = await once(p1, 'GAME_STATE_UPDATE');
    assert.equal(stateAfterStart.status, 'playing');
    assert.equal(stateAfterStart.players.length, 4);
    assert.equal(stateAfterStart.board.tikiColumn.length, 9);

    const p1Private = await once(p1, 'PRIVATE_DATA');
    assert.equal(Array.isArray(p1Private.hand), true);
    assert.equal(Array.isArray(p1Private.secretObjective), true);
    assert.equal(p1Private.secretObjective.length, 3);

    // Wrong player attempts action
    const currentTurnId = stateAfterStart.players[stateAfterStart.currentTurnIndex].id;
    const wrongPlayer = [p1, p2, p3, p4].find((s) => s.id !== currentTurnId);
    wrongPlayer.emit('PLAY_CARD', { roomId, cardId: 'up_1', targetTikiColor: stateAfterStart.board.tikiColumn[2] });

    const invalid = await once(wrongPlayer, 'ERROR_INVALID_MOVE');
    assert.match(invalid.message, /Not your turn/i);

    // Current player plays a legal card from their own hand
    const actor = [p1, p2, p3, p4].find((s) => s.id === currentTurnId);
    const actorPrivate = actor === p1 ? p1Private : await once(actor, 'PRIVATE_DATA');

    const cardId = actorPrivate.hand[0];
    let targetTikiColor;
    if (cardId.startsWith('up_')) {
      targetTikiColor = stateAfterStart.board.tikiColumn[3];
    } else if (cardId === 'topple') {
      targetTikiColor = stateAfterStart.board.tikiColumn[0];
    }

    actor.emit('PLAY_CARD', { roomId, cardId, targetTikiColor });

    const animation = await once(actor, 'ANIMATE_ACTION');
    assert.equal(animation.actionType, cardId);
    assert.equal(typeof animation.newIndex, 'number');

    const nextState = await once(actor, 'GAME_STATE_UPDATE');
    assert.equal(nextState.players.length, 4);
    assert.equal(Array.isArray(nextState.board.tikiColumn), true);
  } finally {
    for (const c of clients) {
      if (c.connected) c.disconnect();
    }
    server.kill('SIGTERM');
  }
});
