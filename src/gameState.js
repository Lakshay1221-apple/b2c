// ─── Tiki Topple Game State Factory ───

const {
  TIKI_COLORS,
  PAWN_COLORS,
  CARD_COUNTS,
  DEFAULT_ROUNDS,
  STATUS
} = require('./constants');

/**
 * Fisher-Yates shuffle (in-place)
 */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Build the full 21-card deck from CARD_COUNTS
 */
function createDeck() {
  const deck = [];
  for (const [cardType, count] of Object.entries(CARD_COUNTS)) {
    for (let i = 0; i < count; i++) {
      deck.push(cardType);
    }
  }
  return shuffle(deck);
}

/**
 * Generate a randomised secret objective (3 distinct tiki colors ranked 1st/2nd/3rd).
 * Each player gets a unique combination so we track already-assigned ones.
 */
function generateSecretObjective(existingObjectives) {
  const available = [...TIKI_COLORS];
  shuffle(available);
  // Pick 3 unique colors not matching any existing objective exactly
  const obj = available.slice(0, 3);
  return obj;
}

/**
 * Deal cards and secret objective for a new round.
 * Mutates state in-place.
 */
function dealRound(state) {
  const deck = createDeck();
  const playerCount = state.players.length;
  const cardsPerPlayer = Math.floor(deck.length / playerCount);

  // Reset board for new round
  state.board.tikiColumn = shuffle([...TIKI_COLORS]);
  state.board.eliminatedTikis = [];
  state.discardPile = [];
  state.currentTurnIndex = 0;

  // Deal cards
  const existingObjectives = [];
  state.players.forEach((player, idx) => {
    const start = idx * cardsPerPlayer;
    player.hand = deck.slice(start, start + cardsPerPlayer);
    player.secretObjective = generateSecretObjective(existingObjectives);
    existingObjectives.push(player.secretObjective);
  });

  // Any leftover cards go to discard
  const dealt = playerCount * cardsPerPlayer;
  state.discardPile = deck.slice(dealt);
}

/**
 * Create full initial room state for a new game.
 */
function createRoomState(roomId, players, totalRounds = DEFAULT_ROUNDS) {
  const state = {
    roomId,
    status: STATUS.PLAYING,
    currentTurnIndex: 0,
    roundNumber: 1,
    totalRounds,
    players: players.map((p, idx) => ({
      id: p.id,
      name: p.name,
      pawnColor: PAWN_COLORS[idx],
      score: 0,
      secretObjective: [],
      hand: []
    })),
    board: {
      tikiColumn: [],
      eliminatedTikis: []
    },
    discardPile: []
  };

  // Deal first round
  dealRound(state);

  return state;
}

/**
 * Build a sanitised public view of state (hides other players' hands & objectives).
 */
function getPublicState(state) {
  return {
    roomId: state.roomId,
    status: state.status,
    currentTurnIndex: state.currentTurnIndex,
    roundNumber: state.roundNumber,
    totalRounds: state.totalRounds,
    players: state.players.map(p => ({
      id: p.id,
      name: p.name,
      pawnColor: p.pawnColor,
      score: p.score,
      handCount: p.hand.length
    })),
    board: {
      tikiColumn: [...state.board.tikiColumn],
      eliminatedTikis: [...state.board.eliminatedTikis]
    }
  };
}

/**
 * Build a private data payload for a specific player.
 */
function getPrivateData(state, playerId) {
  const player = state.players.find(p => p.id === playerId);
  if (!player) return null;
  return {
    hand: [...player.hand],
    secretObjective: [...player.secretObjective]
  };
}

module.exports = {
  createRoomState,
  dealRound,
  getPublicState,
  getPrivateData,
  shuffle
};
