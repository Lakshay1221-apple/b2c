// ─── Tiki Topple Game Constants ───

const TIKI_COLORS = [
  'blue', 'yellow', 'red', 'purple', 'green',
  'orange', 'brown', 'pink', 'grey'
];

const PAWN_COLORS = ['red', 'blue', 'yellow', 'green'];

// Card deck composition (21 cards total)
const CARD_COUNTS = {
  up_1: 6,
  up_2: 5,
  up_3: 3,
  topple: 4,
  tiki_toss: 3
};

// How many positions each "Up" card moves a tiki
const UP_VALUES = {
  up_1: 1,
  up_2: 2,
  up_3: 3
};

// Points awarded based on final tiki position at round end
// Index = position from top (0 = 1st place, 1 = 2nd, 2 = 3rd)
const POSITION_POINTS = [7, 5, 3];

const TRACK_LENGTH = 35;

const ROOM_ID_LENGTH = 6;

const RECONNECT_TIMEOUT_MS = 60_000; // 60 seconds

const MAX_PLAYERS = 4;
const MIN_PLAYERS = 2;

const ROUND_OPTIONS = [1, 3, 5];
const DEFAULT_ROUNDS = 3;

// Room / game statuses
const STATUS = {
  WAITING: 'waiting',
  PLAYING: 'playing',
  ROUND_END: 'round_end',
  GAME_OVER: 'game_over'
};

module.exports = {
  TIKI_COLORS,
  PAWN_COLORS,
  CARD_COUNTS,
  UP_VALUES,
  POSITION_POINTS,
  TRACK_LENGTH,
  ROOM_ID_LENGTH,
  RECONNECT_TIMEOUT_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  ROUND_OPTIONS,
  DEFAULT_ROUNDS,
  STATUS
};
