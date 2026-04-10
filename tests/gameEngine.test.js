const test = require('node:test');
const assert = require('node:assert/strict');

const {
  validateCard,
  resolveCard,
  scoreRound,
  checkRoundEnd,
} = require('../src/gameEngine');

function buildState() {
  return {
    status: 'playing',
    currentTurnIndex: 0,
    roundNumber: 1,
    totalRounds: 3,
    players: [
      {
        id: 'p1',
        name: 'Alice',
        pawnColor: 'red',
        score: 0,
        hand: ['up_3', 'topple', 'tiki_toss'],
        secretObjective: ['blue', 'pink', 'yellow'],
      },
      {
        id: 'p2',
        name: 'Bob',
        pawnColor: 'blue',
        score: 0,
        hand: ['up_1'],
        secretObjective: ['red', 'grey', 'orange'],
      },
    ],
    board: {
      tikiColumn: ['blue', 'yellow', 'red', 'purple', 'green', 'orange', 'brown', 'pink', 'grey'],
      eliminatedTikis: [],
    },
  };
}

test('validateCard rejects wrong-turn moves', () => {
  const state = buildState();
  const result = validateCard(state, 'p2', 'up_1', 'purple');
  assert.equal(result.valid, false);
  assert.match(result.reason, /Not your turn/i);
});

test('up_3 cannot move above top and reorders column correctly', () => {
  const state = buildState();

  const validation = validateCard(state, 'p1', 'up_3', 'purple');
  assert.equal(validation.valid, true);

  const animation = resolveCard(state, 'p1', 'up_3', 'purple');
  assert.equal(animation.actionType, 'up_3');
  assert.equal(animation.fromIndex, 3);
  assert.equal(animation.toIndex, 0);

  assert.deepEqual(state.board.tikiColumn, [
    'purple',
    'blue',
    'yellow',
    'red',
    'green',
    'orange',
    'brown',
    'pink',
    'grey',
  ]);

  assert.equal(state.players[0].hand.includes('up_3'), false);
});

test('topple moves a tiki to bottom', () => {
  const state = buildState();
  const animation = resolveCard(state, 'p1', 'topple', 'yellow');

  assert.equal(animation.actionType, 'topple');
  assert.equal(animation.fromIndex, 1);
  assert.equal(animation.toIndex, 8);
  assert.equal(state.board.tikiColumn.at(-1), 'yellow');
});

test('tiki_toss eliminates bottom tiki and triggers round end at 3 remaining', () => {
  const state = buildState();
  state.board.tikiColumn = ['blue', 'yellow', 'red', 'purple'];

  const animation = resolveCard(state, 'p1', 'tiki_toss');
  assert.equal(animation.actionType, 'tiki_toss');
  assert.equal(animation.tikiColor, 'purple');
  assert.equal(animation.toIndex, -1);

  assert.deepEqual(state.board.tikiColumn, ['blue', 'yellow', 'red']);
  assert.deepEqual(state.board.eliminatedTikis, ['purple']);
  assert.equal(checkRoundEnd(state), true);
});

test('scoreRound awards points by top-three positions and updates totals', () => {
  const state = buildState();
  state.board.tikiColumn = ['blue', 'pink', 'yellow', 'red', 'grey', 'orange', 'green', 'purple', 'brown'];

  const scores = scoreRound(state);
  const alice = scores.find((s) => s.playerId === 'p1');
  const bob = scores.find((s) => s.playerId === 'p2');

  assert.ok(alice);
  assert.ok(bob);

  // Alice objective is blue, pink, yellow => 7 + 5 + 3
  assert.equal(alice.pointsEarned, 15);
  assert.equal(alice.totalScore, 15);

  // Bob objective colors are not in top 3
  assert.equal(bob.pointsEarned, 0);
  assert.equal(bob.totalScore, 0);
});
