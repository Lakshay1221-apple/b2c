const socket = io();

let myId = null;
let currentRoom = null;

let initialState = null;
let currentState = null;
let gameHistory = [];
let isReplaying = false;

let turnInterval = null;
let turnEndTime = 0;

const lobbyDiv = document.getElementById('lobby');
const gameDiv = document.getElementById('game');
const joinBtn = document.getElementById('joinBtn');
const lobbyStatus = document.getElementById('lobbyStatus');

const roomIdVal = document.getElementById('roomIdVal');
const turnVal = document.getElementById('turnVal');
const myIdVal = document.getElementById('myIdVal');
let stackContainer = document.getElementById('stackContainer');
const timerBar = document.getElementById('timerBar');

socket.on('connect', () => {
  myId = socket.id;
  myIdVal.textContent = myId;
});

joinBtn.addEventListener('click', () => {
  socket.emit('join_queue');
  joinBtn.disabled = true;
  joinBtn.textContent = 'Waiting...';
  lobbyStatus.textContent = 'Searching for opponent...';
});

socket.on('game_start', (data) => {
  currentRoom = data.roomId;
  lobbyDiv.classList.add('hidden');
  gameDiv.classList.remove('hidden');
  roomIdVal.textContent = currentRoom;
  
  initialState = JSON.parse(JSON.stringify(data.gameState));
  renderState(data.gameState);
});

socket.on('game_update', (state) => {
  if (isReplaying) return;
  renderState(state);
});

socket.on('turn_timeout', (data) => {
  // Flash effect can be added here
});

socket.on('error', (msg) => {
  if(!isReplaying) alert('Invalid Move: ' + msg);
});

socket.on('game_over', (data) => {
  gameHistory = data.history;
  renderScores(data.scores);
  if (turnInterval) clearInterval(turnInterval);
  timerBar.style.width = '0%';
});

socket.on('room_closed', () => {
  alert('Opponent disconnected. Refreshing.');
  location.reload();
});

function updateTimerUI() {
  const left = Math.max(0, turnEndTime - Date.now());
  const pct = (left / 10000) * 100;
  timerBar.style.width = pct + '%';
  timerBar.style.background = pct < 25 ? '#ff4757' : (pct < 50 ? '#ffa502' : '#2ed573');
  
  if (left <= 0 && turnInterval) {
    clearInterval(turnInterval);
  }
}

function renderState(state, viewingReplay = false) {
  currentState = state;
  const isMyTurn = state.turn === myId;
  turnVal.textContent = isMyTurn ? "Your Turn" : "Opponent's Turn";
  turnVal.style.color = isMyTurn ? "var(--secondary)" : "var(--primary)";
  
  if(viewingReplay) {
    turnVal.textContent = "Replaying: " + state.turn;
    turnVal.style.color = "white";
  } else {
    const duration = state.turnDuration || 10000;
    turnEndTime = state.turnStartTime + duration;
    if (turnInterval) clearInterval(turnInterval);
    turnInterval = setInterval(updateTimerUI, 50);
  }
  
  stackContainer.innerHTML = '';
  state.stack.forEach((token, index) => {
    const d = document.createElement('div');
    d.className = 'token';
    d.id = `token-${index}`;
    
    if(token.color) { d.style.borderLeftColor = token.color; }

    const isMine = token.player === myId;
    d.innerHTML = `
      <div>
        <span class="token-index">[${index}]</span> 
        <span>${isMine ? '(You)' : '(Opp)'} ${token.id.substring(0,6)}</span>
      </div>
      <span class="token-pos" id="pos-${index}">Pos: ${token.position} / ${state.trackLength}</span>
    `;
    stackContainer.appendChild(d);
  });
}

function renderScores(scores) {
  let html = '<h3>Game Over! Final Scores:</h3>';
  scores.sort((a,b) => b.score - a.score).forEach((s, i) => {
    html += `<p style="font-size: 1.2rem; font-weight: bold; color: ${s.id === myId ? 'var(--secondary)' : 'white'}">
      ${i+1}. ${s.id === myId ? 'You' : 'Opponent'} - ${s.score} pts
    </p>`;
  });
  html += `
    <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
      <button onclick="startReplay()" style="background: #ffa502; color: #2f3542;">Watch Replay</button>
      <button onclick="location.reload()">Play Again</button>
    </div>
  `;
  document.querySelector('.game-content').innerHTML = `
    <div class="box" style="grid-column: 1 / -1; text-align: center;">
      ${html}
    </div>
  `;
}

// Replay Logic
async function startReplay() {
  if(!initialState || !gameHistory) return;
  isReplaying = true;
  
  document.querySelector('.game-content').innerHTML = `
    <div id="boardContainer" style="grid-column: 1/-1;">
      <h3>Token Stack <small>(Replaying)</small></h3>
      <div id="stackContainer"></div>
    </div>
  `;
  
  let tempState = JSON.parse(JSON.stringify(initialState));
  stackContainer = document.getElementById('stackContainer'); 
  renderState(tempState, true);
  
  const moveEngine = {
    moveTokens: (s, c) => {
      s.stack.slice(0, c).forEach(t => { if(t.position < s.trackLength) t.position++; });
    },
    reorderTokens: (s, order) => {
      const top = s.stack.slice(0, order.length);
      const reordered = order.map(i => top[i]);
      s.stack.splice(0, order.length, ...reordered);
    }
  };

  for(let i=0; i<gameHistory.length; i++) {
    await new Promise(r => setTimeout(r, 1200));
    const h = gameHistory[i];
    
    if(h.move && h.move.type === 'move') moveEngine.moveTokens(tempState, h.move.count);
    if(h.move && h.move.type === 'reorder') moveEngine.reorderTokens(tempState, h.move.order);
    
    const idx = tempState.players.findIndex(p => p.id === tempState.turn);
    tempState.turn = tempState.players[(idx + 1) % tempState.players.length].id;
    
    renderState(tempState, true);
  }
}

window.makeMove = function(count) {
  if (!currentRoom || isReplaying) return;
  socket.emit('make_move', { roomId: currentRoom, move: { type: 'move', count } });
};

window.makeReorder = function() {
  if (!currentRoom || isReplaying) return;
  const inp = document.getElementById('reorderInput').value;
  try {
    const order = inp.split(',').map(s => parseInt(s.trim()));
    if(order.some(isNaN) || order.length < 2) throw new Error();
    socket.emit('make_move', { roomId: currentRoom, move: { type: 'reorder', order } });
  } catch(e) {
    alert("Invalid list format. Use comma separated numbers like 1,0 or 2,0,1");
  }
};

window.previewMove = function(count) {
  if(isReplaying || !currentState || currentState.turn !== myId) return;
  for(let i=0; i < count && i < currentState.stack.length; i++) {
    const el = document.getElementById(`token-${i}`);
    if(el) {
      el.classList.add('preview-move');
      const curPos = currentState.stack[i].position;
      document.getElementById(`pos-${i}`).innerHTML = `Pos: ${curPos} <span style="color:#2ed573;">→ ${Math.min(currentState.trackLength, curPos+1)}</span>`;
    }
  }
};

window.previewReorder = function() {
  clearPreview();
  if(isReplaying || !currentState || currentState.turn !== myId) return;
  const inp = document.getElementById('reorderInput').value;
  if(!inp) return;
  try {
    const order = inp.split(',').map(s => parseInt(s.trim()));
    if(order.length < 2 || order.some(isNaN)) return;
    for(let i=0; i<order.length; i++) {
      const el = document.getElementById(`token-${i}`);
      if(el) el.classList.add('preview-reorder');
      const name = document.querySelector(`#token-${order[i]} span:nth-child(2)`).innerHTML;
      document.querySelector(`#token-${i} span:nth-child(2)`).innerHTML = `<span style="color:#ffa502">Will be:</span> ${name}`;
    }
  } catch(e) {}
};

window.clearPreview = function() {
  if(isReplaying || !currentState) return;
  renderState(currentState, false);
};
