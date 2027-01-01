import { articleCard, escape, eventCard, jst, summaryCard, visible } from './view.js';

const pageSize = 10;
const dataUrl = 'https://techdivedata.blob.core.windows.net/site';
const load = name => fetch(`${dataUrl}/${name}.json`).then(response => response.ok ? response.json() : Promise.reject(response.status));
const element = id => document.getElementById(id);

const visitor = localStorage.visitor ??= crypto.randomUUID();
const marks = Object.fromEntries(['read', 'bookmarked', 'liked', 'hidden'].map(name => [name, new Set(JSON.parse(localStorage[name] ?? '[]'))]));
const columns = [
  { key: 'news', name: 'news', icon: '📰', title: 'ニュース' },
  { key: 'technology', name: 'tech', icon: '💻', title: '技術記事' },
  { key: 'academic', name: 'academic', icon: '📚', title: '研究' },
].map(column => ({ ...column, limit: pageSize }));

const { keywords } = await load('index');
const slug = decodeURIComponent(location.pathname.split('/')[2] ?? '');
const keyword = keywords.find(x => x.slug === slug) ?? keywords[0];
const isNew = x => Date.now() - Date.parse(x.createdAt) <= 14 * 86400_000;
element('tabs').innerHTML = keywords.map(x => `<a href="/weekly/${encodeURIComponent(x.slug)}" class="keyword-tab${x === keyword ? ' active' : ''}">${escape(x.term)}${isNew(x) ? '<span class="new-badge">NEW</span>' : ''}</a>`).join('');

const data = await load(encodeURIComponent(keyword.slug));
let likes = {};
let week = 0;

const column = (name, icon, title, tags, body) => `<div class="col-lg-3 mb-4"><div class="category-column category-${name}">
<div class="category-header d-flex align-items-center gap-2"><span class="fs-5">${icon}</span><h5 class="mb-0">${title}</h5></div>
<div class="trend-tags">${tags.map(tag => `<span class="trend-tag">#${escape(tag)}</span>`).join('')}</div>
<div class="category-articles" data-column="${name}">${body}</div></div></div>`;

function articleList({ key, limit }) {
  const articles = visible(data.categories[key].articles, marks, Object.fromEntries(new FormData(element('filters'))));
  const rest = Math.min(articles.length - limit, pageSize);
  return (articles.slice(0, limit).map(x => articleCard(x, marks, likes)).join('') || '<div class="empty-state"><p class="mb-0">おすすめ記事はありません</p></div>')
    + (rest > 0 ? `<div class="load-more-btn"><button class="btn btn-outline-secondary btn-sm" data-more>もっと見る（次の ${rest} 件）</button></div>` : '');
}

const renderSummary = () => element('summary').innerHTML = summaryCard(data.summaries, week);
// 一覧の中身だけを入れ替え、スクロール位置を保つ
const renderArticles = () => columns.forEach(x => document.querySelector(`[data-column=${x.name}]`).innerHTML = articleList(x));

element('updated').textContent = `${jst(data.exportedAt, { month: 'long', day: 'numeric' })} 更新`;
element('columns').innerHTML = columns.map(x => column(x.name, x.icon, x.title, data.categories[x.key].tags, '')).join('')
  + column('study', '🗓️', '関連イベント', data.eventTags, data.events.map(eventCard).join('') || '<div class="empty-state"><p class="mb-0">開催予定のイベントはありません</p></div>');
renderSummary();
renderArticles();

element('summary').addEventListener('click', event => {
  const step = event.target.closest('[data-step]')?.dataset.step;
  if (!step) return;
  week += Number(step);
  renderSummary();
});

element('filters').addEventListener('change', renderArticles);

element('columns').addEventListener('click', event => {
  const list = event.target.closest('[data-column]')?.dataset.column;
  if (event.target.closest('[data-more]')) {
    columns.find(x => x.name === list).limit += pageSize;
    return renderArticles();
  }
  const mark = event.target.closest('[data-mark]')?.dataset.mark;
  if (!mark) return;
  const id = Number(event.target.closest('[data-id]').dataset.id);
  const on = !marks[mark].has(id);
  marks[mark][on ? 'add' : 'delete'](id);
  localStorage[mark] = JSON.stringify([...marks[mark]]);
  if (mark === 'liked') {
    likes[id] = Math.max(0, (likes[id] ?? 0) + (on ? 1 : -1));
    fetch(`/api/likes/${id}/${visitor}`, { method: on ? 'PUT' : 'DELETE', keepalive: true }).catch(() => {});
  }
  renderArticles();
});

likes = await fetch('/api/likes').then(response => response.ok ? response.json() : {}).catch(() => ({}));
renderArticles();
