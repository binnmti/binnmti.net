import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drop, move, newGame, rotate } from './blocks.js';

const pick = n => () => n / 7; // 0:I 1:O 2:T 3:S 4:Z 5:J 6:L
const row = (...empty) => Array.from({ length: 10 }, (_, x) => empty.includes(x) ? 0 : 1);

test('壁の外へは動かない', () => {
  const game = newGame(pick(1));
  for (let i = 0; i < 20; i++) move(game, -1, 0);
  assert.equal(game.x, 0);
  for (let i = 0; i < 20; i++) move(game, 1, 0);
  assert.equal(game.x, 8);
});

test('壁ぎわでも内側にずらして回せる', () => {
  const game = newGame(pick(0));
  rotate(game);
  for (let i = 0; i < 20; i++) move(game, 1, 0);
  rotate(game);
  assert.deepEqual(game.piece, [[1, 1, 1, 1]]);
  assert.equal(game.x, 6);
});

test('落とすと底に固まり、次が出る', () => {
  const game = newGame(pick(1));
  drop(game);
  assert.deepEqual(game.board[19], [0, 0, 0, 0, 2, 2, 0, 0, 0, 0]);
  assert.equal(game.y, 0);
});

test('そろった行が消え、上の行が下がる', () => {
  const game = newGame(pick(1));
  game.board[17] = row(0, 4, 5);
  game.board[18] = row(4, 5);
  game.board[19] = row(4, 5);
  drop(game);
  assert.equal(game.lines, 2);
  assert.deepEqual(game.board[19], row(0, 4, 5));
  assert.deepEqual(game.board[18], row(...Array(10).keys()));
});

test('次を置けなければ終わり、もう動かない', () => {
  const game = newGame(pick(1));
  for (let i = 0; i < 10; i++) drop(game);
  assert.equal(game.over, true);
  const { x } = game;
  move(game, 1, 0);
  assert.equal(game.x, x);
});
