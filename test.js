// ─── Tiki Topple Integration Test ───
// Simulates 2 players: create room, join, start game, play cards through a round.

const { spawn } = require('child_process');
const { io } = require('socket.io-client');

const URL = 'http://localhost:3001';

let server;

function startServer() {
  return new Promise((resolve, reject) => {
    server = spawn('node', ['index.js'], { cwd: __dirname });
    
    server.stdout.on('data', (data) => {
      process.stdout.write(`[SERVER] ${data}`);
      if (data.toString().includes('running on port')) {
        resolve();
      }
    });
    
    server.stderr.on('data', (data) => {
      process.stderr.write(`[SERVER ERROR] ${data}`);
    });

    setTimeout(() => reject(new Error('Server failed to start')), 5000);
  });
}

function createClient(name) {
  return new Promise((resolve) => {
    const socket = io(URL);
    socket.on('connect', () => {
      console.log(`[${name}] Connected: ${socket.id}`);
      resolve(socket);
    });
  });
}

async function runTest() {
  console.log('\n═══════════════════════════════════════════');
  console.log(' TIKI TOPPLE INTEGRATION TEST');
  console.log('═══════════════════════════════════════════\n');

  // Start server
  console.log('[TEST] Starting server...');
  await startServer();
  console.log('[TEST] Server ready.\n');

  // Create two clients
  const p1 = await createClient('Player 1');
  const p2 = await createClient('Player 2');

  let roomId = null;

  // ─── Test 1: Create Room ────────────────
  console.log('[TEST 1] Creating room...');
  await new Promise((resolve) => {
    p1.on('ROOM_CREATED', (data) => {
      roomId = data.roomId;
      console.log(`  ✓ Room created: ${data.roomId}`);
      console.log(`  ✓ Host: ${data.hostId}`);
      console.log(`  ✓ Players: ${data.players.length}`);
      resolve();
    });
    p1.emit('CREATE_ROOM', { playerName: 'Alice' });
  });

  // ─── Test 2: Join Room ──────────────────
  console.log('\n[TEST 2] Joining room...');
  await new Promise((resolve) => {
    p2.on('PLAYER_JOINED', (data) => {
      console.log(`  ✓ Player joined: ${data.players.length} players`);
      console.log(`  ✓ Room: ${data.roomId}`);
      resolve();
    });
    p2.emit('JOIN_ROOM', { roomId, playerName: 'Bob' });
  });

  // ─── Test 3: Start Game ─────────────────
  console.log('\n[TEST 3] Starting game...');
  const gameState = await new Promise((resolve) => {
    p1.on('GAME_STATE_UPDATE', (data) => {
      console.log(`  ✓ Game started!`);
      console.log(`  ✓ Status: ${data.status}`);
      console.log(`  ✓ Tiki column: [${data.board.tikiColumn.join(', ')}]`);
      console.log(`  ✓ Round: ${data.roundNumber}/${data.totalRounds}`);
      resolve(data);
    });
    p1.emit('START_GAME', { roomId });
  });

  // Both players should have received private data
  const p1Private = await new Promise((resolve) => {
    p1.on('PRIVATE_DATA', (data) => {
      console.log(`  ✓ Player 1 hand: [${data.hand.join(', ')}]`);
      console.log(`  ✓ Player 1 secret: [${data.secretObjective.join(', ')}]`);
      resolve(data);
    });
  });

  // ─── Test 4: Invalid Move ───────────────
  console.log('\n[TEST 4] Testing invalid move...');
  await new Promise((resolve) => {
    // Find who is NOT the current turn player
    const wrongPlayer = gameState.players[gameState.currentTurnIndex].id === p1.id ? p2 : p1;
    
    wrongPlayer.once('ERROR_INVALID_MOVE', (data) => {
      console.log(`  ✓ Invalid move rejected: "${data.message}"`);
      resolve();
    });
    
    wrongPlayer.emit('PLAY_CARD', {
      roomId,
      cardId: 'up_1',
      targetTikiColor: gameState.board.tikiColumn[3]
    });
  });

  // ─── Test 5: Play a Card ────────────────
  console.log('\n[TEST 5] Playing a valid card...');
  const currentPlayer = gameState.players[gameState.currentTurnIndex].id === p1.id ? p1 : p2;
  const currentHand = gameState.players[gameState.currentTurnIndex].id === p1.id ? p1Private.hand : null;

  if (currentHand && currentHand.length > 0) {
    const card = currentHand[0];
    let targetColor = null;
    
    if (card.startsWith('up_')) {
      // Pick a tiki that isn't at the top
      targetColor = gameState.board.tikiColumn[gameState.board.tikiColumn.length - 1];
    } else if (card === 'topple') {
      targetColor = gameState.board.tikiColumn[0]; // topple the top one
    }
    // tiki_toss needs no target

    console.log(`  Playing: ${card}${targetColor ? ` on ${targetColor}` : ''}`);

    await new Promise((resolve) => {
      currentPlayer.once('ANIMATE_ACTION', (data) => {
        console.log(`  ✓ Animation received: ${data.actionType} ${data.tikiColor}`);
      });

      // Listen on the OTHER player for the game state update
      const otherPlayer = currentPlayer === p1 ? p2 : p1;
      otherPlayer.once('GAME_STATE_UPDATE', (data) => {
        console.log(`  ✓ State updated: [${data.board.tikiColumn.join(', ')}]`);
        console.log(`  ✓ Next turn: player index ${data.currentTurnIndex}`);
        resolve(data);
      });

      currentPlayer.emit('PLAY_CARD', {
        roomId,
        cardId: card,
        targetTikiColor: targetColor
      });
    });
  }

  // ─── Cleanup ────────────────────────────
  console.log('\n═══════════════════════════════════════════');
  console.log(' ALL TESTS PASSED ✓');
  console.log('═══════════════════════════════════════════\n');

  p1.disconnect();
  p2.disconnect();
  server.kill();
  process.exit(0);
}

runTest().catch((err) => {
  console.error('\n[TEST FAILED]', err);
  if (server) server.kill();
  process.exit(1);
});
