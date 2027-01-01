import assert from 'node:assert/strict';
import { test } from 'node:test';
import { articleCard, eventCard, summaryCard, visible } from '../public/view.js';

const marks = ({ read = [], bookmarked = [], liked = [], hidden = [] } = {}) =>
  ({ read: new Set(read), bookmarked: new Set(bookmarked), liked: new Set(liked), hidden: new Set(hidden) });
const ids = (filters, given) => visible([{ id: 1 }, { id: 2 }, { id: 3 }], marks(given), filters).map(x => x.id);

test('非表示の記事は、表示を選んだときだけ出す', () => {
  assert.deepEqual(ids({}, { hidden: [2] }), [1, 3]);
  assert.deepEqual(ids({ showHidden: 'on' }, { hidden: [2] }), [1, 2, 3]);
});

test('読了を隠す・後で読むだけにする', () => {
  assert.deepEqual(ids({ hideRead: 'on' }, { read: [1] }), [2, 3]);
  assert.deepEqual(ids({ bookmarkedOnly: 'on' }, { bookmarked: [3] }), [3]);
});

test('題名のタグは文字として出す', () => {
  const html = articleCard({ id: 1, url: 'https://example.com', title: '<img src=x>', source: 'Google News EN', language: 'English', score: 0, publishedAt: '2026-12-31' }, marks({ liked: [1] }), { 1: 2 });
  assert.ok(!html.includes('<img'));
  assert.match(html, /src-google-en/);
  assert.match(html, /★0/);
  assert.match(html, />12\/31</);
  assert.match(html, /<span class="like-count">2</);
});

test('イベントは日本の日付で出す', () =>
  assert.match(eventCard({ kind: 'study', title: '会', url: 'https://example.com', platform: 'Connpass', startsAt: '2027-01-12T15:30:00+00:00', participants: 6, ticketLimit: 34 }), /📅 1\/13.*👥 6\/34/s));

test('まとめは、最新より先と一番古い週より前へは進めない', () => {
  const week = { title: '週報', weekStart: '2026-12-21', weekEnd: '2026-12-27', html: '<p>本文</p>', articleCount: 30, generatedAt: '2026-12-28T12:12:00Z' };
  assert.match(summaryCard([week, week], 0), /2026\/12\/21.*data-step="1"[^>]*(?<!disabled)>.*最新.*data-step="-1"[^>]* disabled>/s);
  assert.match(summaryCard([week, week], 1), /data-step="1"[^>]* disabled>.*履歴/s);
  assert.match(summaryCard([], 0), /まだありません/);
});
