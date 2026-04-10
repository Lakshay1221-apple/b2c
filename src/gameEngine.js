// ─── Tiki Topple Game Engine ───
// Server-authoritative card resolution, scoring, and turn management.

const { UP_VALUES, POSITION_POINTS, TRACK_LENGTH, STATUS } = require('./constants');
const { dealRound } = require('./gameState');

// ─── Card Validators ──────────────────────────────────────────────

/**
 * Validate that a card play is legal.
 * Returns { valid: true } or { valid: false, reason: string }
 */
function validateCard(state, playerId, cardId, targetColor) {
  // Must be the current player's turn
  const currentPlayer = state.players[state.currentTurnIndex];
  if (!currentPlayer || currentPlayer.id !== playerId) {
    return { valid: false, reason: 'Not your turn.' };
  }

  // Must be in playing state
  if (state.status !== STATUS.PLAYING) {
    return { valid: false, reason: 'Game is not in playing state.' };
  }

  // Player must own the card
  const cardIndex = currentPlayer.hand.indexOf(cardId);
  if (cardIndex === -1) {
    return { valid: false, reason: 'You do not have that card.' };
  }

  // For Up and Topple cards, target must be a valid tiki in the column
  if (cardId.startsWith('up_') || cardId === 'topple') {
    if (!targetColor) {
      return { valid: false, reason: 'You must select a target tiki.' };
    }
    if (!state.board.tikiColumn.includes(targetColor)) {
      return { valid: false, reason: 'Target tiki is not in the column.' };
    }
  }

  // Tiki Toss requires no target — always removes bottom
  if (cardId === 'tiki_toss') {
    if (state.board.tikiColumn.length <= 3) {
      return { valid: false, reason: 'Cannot toss — only 3 tikis remain.' };
    }
  }

  // Up card: can't move tiki that's already at the very top (position 0)
  if (cardId.startsWith('up_')) {
    const idx = state.board.tikiColumn.indexOf(targetColor);
    if (idx === 0) {
      return { valid: false, reason: 'Tiki is already at the top.' };
    }
  }

  return { valid: true };
}

// ─── Card Resolution ──────────────────────────────────────────────

/**
 * Play an "Up" card — move target tiki up N positions in the column.
 * Returns animation data. Mutates state.
 */
function playUp(state, playerId, cardId, targetColor) {
  const column = state.board.tikiColumn;
  const currentIdx = column.indexOf(targetColor);
  const moveBy = UP_VALUES[cardId];
  const newIdx = Math.max(0, currentIdx - moveBy);

  // Remove from current position and insert at new position
  column.splice(currentIdx, 1);
  column.splice(newIdx, 0, targetColor);

  // Remove card from hand
  removeCardFromHand(state, playerId, cardId);

  return {
    actionType: cardId,
    tikiColor: targetColor,
    fromIndex: currentIdx,
    toIndex: newIdx
  };
}

/**
 * Play "Topple" — send target tiki to the very bottom of the column.
 * Returns animation data. Mutates state.
 */
function playTopple(state, playerId, targetColor) {
  const column = state.board.tikiColumn;
  const currentIdx = column.indexOf(targetColor);

  // Remove from current position
  column.splice(currentIdx, 1);
  // Push to the bottom
  column.push(targetColor);

  removeCardFromHand(state, playerId, 'topple');

  return {
    actionType: 'topple',
    tikiColor: targetColor,
    fromIndex: currentIdx,
    toIndex: column.length - 1
  };
}

/**
 * Play "Tiki Toss" — eliminate the BOTTOM tiki from the column entirely.
 * Returns animation data. Mutates state.
 */
function playTikiToss(state, playerId) {
  const column = state.board.tikiColumn;
  const bottomTiki = column[column.length - 1];

  // Remove from column
  column.pop();
  // Add to eliminated list
  state.board.eliminatedTikis.push(bottomTiki);

  removeCardFromHand(state, playerId, 'tiki_toss');

  return {
    actionType: 'tiki_toss',
    tikiColor: bottomTiki,
    fromIndex: state.board.tikiColumn.length, // was at bottom (now removed)
    toIndex: -1 // eliminated
  };
}

/**
 * Resolve a card play. Returns animation data or error.
 */
function resolveCard(state, playerId, cardId, targetColor) {
  if (cardId.startsWith('up_')) {
    return playUp(state, playerId, cardId, targetColor);
  }
  if (cardId === 'topple') {
    return playTopple(state, playerId, targetColor);
  }
  if (cardId === 'tiki_toss') {
    return playTikiToss(state, playerId);
  }
  return null;
}

// ─── Turn Management ──────────────────────────────────────────────

/**
 * Remove a specific card from a player's hand.
 */
function removeCardFromHand(state, playerId, cardId) {
  const player = state.players.find(p => p.id === playerId);
  if (!player) return;
  const idx = player.hand.indexOf(cardId);
  if (idx !== -1) {
    player.hand.splice(idx, 1);
  }
}

/**
 * Advance to the next player's turn.
 * Skips players with empty hands.
 */
function advanceTurn(state) {
  const playerCount = state.players.length;
  let next = (state.currentTurnIndex + 1) % playerCount;
  let checked = 0;

  // Skip players with no cards left
  while (state.players[next].hand.length === 0 && checked < playerCount) {
    next = (next + 1) % playerCount;
    checked++;
  }

  state.currentTurnIndex = next;
}

// ─── Round End Detection ──────────────────────────────────────────

/**
 * Check if the round should end.
 * Conditions: only 3 tikis remain OR all players have empty hands.
 */
function checkRoundEnd(state) {
  // 3 tikis remaining — immediate end
  if (state.board.tikiColumn.length <= 3) {
    return true;
  }

  // All hands empty
  const allEmpty = state.players.every(p => p.hand.length === 0);
  return allEmpty;
}

// ─── Scoring ──────────────────────────────────────────────────────

/**
 * Calculate points for the current round based on secret objectives.
 * Top 3 tikis in the column score POSITION_POINTS[0..2].
 * Each player gets points for each of their 3 secret colors that
 * appear in the top 3 positions.
 *
 * Returns an array of { playerId, name, pointsEarned, secretObjective, breakdown }
 */
function scoreRound(state) {
  const column = state.board.tikiColumn;
  const scoringTikis = column.slice(0, 3); // Top 3

  const results = state.players.map(player => {
    let pointsEarned = 0;
    const breakdown = [];

    player.secretObjective.forEach((color, rank) => {
      const posInColumn = scoringTikis.indexOf(color);
      if (posInColumn !== -1) {
        const pts = POSITION_POINTS[posInColumn];
        pointsEarned += pts;
        breakdown.push({
          color,
          rank: rank + 1,
          position: posInColumn + 1,
          points: pts
        });
      } else {
        breakdown.push({
          color,
          rank: rank + 1,
          position: null,
          points: 0
        });
      }
    });

    // Apply points to the player's score (capped at TRACK_LENGTH)
    player.score = Math.min(player.score + pointsEarned, TRACK_LENGTH);

    return {
      playerId: player.id,
      name: player.name,
      pawnColor: player.pawnColor,
      pointsEarned,
      totalScore: player.score,
      secretObjective: player.secretObjective,
      breakdown
    };
  });

  return results;
}

// ─── Game Over ────────────────────────────────────────────────────

/**
 * Check if the game is over (all rounds played).
 */
function checkGameOver(state) {
  return state.roundNumber >= state.totalRounds;
}

/**
 * Get the final winner(s). Player(s) with the highest score.
 */
function getWinners(state) {
  const maxScore = Math.max(...state.players.map(p => p.score));
  return state.players
    .filter(p => p.score === maxScore)
    .map(p => ({
      id: p.id,
      name: p.name,
      pawnColor: p.pawnColor,
      score: p.score
    }));
}

/**
 * Start a new round. Increments round number and re-deals.
 */
function startNextRound(state) {
  state.roundNumber++;
  state.status = STATUS.PLAYING;
  dealRound(state);
}

module.exports = {
  validateCard,
  resolveCard,
  advanceTurn,
  checkRoundEnd,
  scoreRound,
  checkGameOver,
  getWinners,
  startNextRound
};
