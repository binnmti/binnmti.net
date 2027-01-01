import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isValid, totals } from '../api/likes.js';

const visitor = '123e4567-e89b-42d3-a456-426614174000';

test('記事の番号と端末の番号だけを受け付ける', () => {
  assert.ok(isValid('12345', visitor));
  assert.ok(!isValid('0', visitor));
  assert.ok(!isValid("1' or true", visitor));
  assert.ok(!isValid('1', 'x'));
});

test('記事ごとに数える', () =>
  assert.deepEqual(totals([{ partitionKey: '1' }, { partitionKey: '2' }, { partitionKey: '1' }]), { 1: 2, 2: 1 }));
