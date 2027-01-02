import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seoProblems } from './seo.js';
import { cards } from './cards.js';
import { sites } from './sites.js';

const head = `<title>t</title><meta name="description" content="d"><link rel="canonical" href="https://a/">
<meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:url" content="https://a/">`;

test('そろっていれば指摘はない', () => {
  assert.deepEqual(seoProblems({ 'index.html': head, 'sitemap.xml': '', 'robots.txt': '' }), []);
});

test('欠けているタグとファイルを指摘する', () => {
  assert.deepEqual(seoProblems({ 'index.html': head.replace('<title>t</title>', ''), 'robots.txt': '' }),
    ['sitemap.xml がない', 'index.html: title がない']);
});

test('noindex のページは見ない', () => {
  assert.deepEqual(seoProblems({ '404.html': '<meta name="robots" content="noindex">', 'sitemap.xml': '', 'robots.txt': '' }), []);
});

test('一覧は works の順に並べ、載っていないサイトは後ろに足す', () => {
  const sites = [{ dir: 'a', card: { title: 'A' } }, { dir: 'b', card: { title: 'B' } }, { dir: 'c' }];
  assert.deepEqual(cards([{ title: 'X' }, 'b'], sites).map(x => x.title), ['X', 'B', 'A']);
});

test('モノレポにあるサイトのカードにだけ印を付ける', () => {
  assert.deepEqual(cards([{ title: 'X' }], [{ dir: 'a', card: { title: 'A' } }]).map(x => !!x.monorepo), [false, true]);
});

test('どのサイトも build と test を書いている', () => {
  assert.deepEqual(sites.filter(x => !x.build || !x.test).map(x => x.dir), []);
});
