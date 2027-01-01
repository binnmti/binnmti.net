export const escape = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);

export const monthDay = iso => {
  const [, month, day] = /^\d+-(\d+)-(\d+)/.exec(iso);
  return `${+month}/${+day}`;
};

export const jst = (iso, options) => new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', ...options });

export const visible = (articles, marks, { hideRead, bookmarkedOnly, showHidden }) => articles.filter(({ id }) =>
  (showHidden || !marks.hidden.has(id)) && !(hideRead && marks.read.has(id)) && (!bookmarkedOnly || marks.bookmarked.has(id)));

const sourceClass = name => ({
  qiita: 'src-qiita', zenn: 'src-zenn', hatena: 'src-hatena', github: 'src-github', arxiv: 'src-arxiv',
  'google news en': 'src-google-en', google: 'src-google-jp',
})[['qiita', 'zenn', 'hatena', 'github', 'arxiv', 'google news en', 'google'].find(x => name.toLowerCase().includes(x))] ?? 'src-default';

const flags = { Japanese: [['jp', '日本語']], English: [['us', '英語']], Both: [['jp', '日英両対応'], ['us', '日英両対応']] };
const button = (name, on, icon, title, extra = '') =>
  `<button class="btn btn-sm ${name === 'liked' ? 'like-btn' : 'action-btn'}${on ? { read: ' active-read', bookmarked: ' active-bookmark', liked: ' liked', hidden: ' active-hidden' }[name] : ''}" data-mark="${name}" aria-pressed="${on}" title="${title}">${icon}${extra}</button>`;

export function articleCard(article, marks, likes) {
  const [read, bookmarked, liked, hidden] = ['read', 'bookmarked', 'liked', 'hidden'].map(x => marks[x].has(article.id));
  const count = likes[article.id] ? `<span class="like-count">${likes[article.id]}</span>` : '';
  return `<div class="article-item${read ? ' article-read' : ''}" data-id="${article.id}"><div class="d-flex gap-2">
<span>🔥</span><div class="flex-grow-1">
<a href="${escape(article.url)}" target="_blank" rel="noopener" class="article-title d-block" title="${escape(article.tooltip)}">${escape(article.title)}</a>
<div class="article-meta d-flex flex-wrap gap-1 mt-1 align-items-center">
<span class="src-badge ${sourceClass(article.source)}">${escape(article.source)}</span>
${(flags[article.language] ?? []).map(([code, label]) => `<span class="fi fi-${code} lang-flag" title="${label}"></span>`).join('')}
${article.score == null ? '' : `<span class="badge bg-light text-dark border" title="Popularity (Qiita LGTM等)">★${article.score}</span>`}
${article.publishedAt ? `<span class="text-muted small ms-1">${monthDay(article.publishedAt)}</span>` : ''}
<div class="ms-auto d-flex gap-1 align-items-center">
${button('read', read, read ? '📗' : '📖', read ? '読了マークを外す' : '読み終わったらクリック（読了）')}
${button('bookmarked', bookmarked, bookmarked ? '🔖' : '📑', bookmarked ? '後で読むリストから外す' : '後でじっくり読みたい記事を保存')}
${button('liked', liked, `<span class="like-heart">${liked ? '❤️' : '🤍'}</span>`, liked ? 'いいねを取り消す' : '良かったらクリック（他のユーザーにもカウントが見える）', count)}
${button('hidden', hidden, '✕', hidden ? '非表示を解除' : 'この記事を今後表示しない')}
</div></div></div></div></div>`;
}

const kinds = { study: ['🎤', '勉強会', 'kind-study'], conference: ['🌐', 'カンファレンス', 'kind-conf'], cfp: ['✍️', 'CFP募集中', 'kind-cfp'] };

export function eventCard(event) {
  const [icon, label, kindClass] = kinds[event.kind];
  const day = iso => jst(iso, { month: 'numeric', day: 'numeric' });
  return `<div class="article-item"><div class="d-flex gap-2"><span>${icon}</span><div class="flex-grow-1">
<a href="${escape(event.url)}" target="_blank" rel="noopener" class="article-title d-block" title="${escape(event.title)}">${escape(event.title)}</a>
<div class="article-meta d-flex flex-wrap gap-1 mt-1 align-items-center">
<span class="src-badge ${kindClass}">${label}</span><span class="src-badge src-default">${escape(event.platform)}</span>
${event.cfpDeadline ? `<span title="CFP 締切">✍️ ～${day(event.cfpDeadline)}</span>` : ''}
${event.startsAt ? `<span>📅 ${day(event.startsAt)}</span>` : ''}
${event.location ? `<span>📍 ${escape(event.location)}</span>` : ''}
${event.participants == null ? '' : `<span>👥 ${event.participants}${event.ticketLimit == null ? '' : `/${event.ticketLimit}`}</span>`}
</div></div></div></div>`;
}

export function summaryCard(summaries, index) {
  const summary = summaries[index];
  if (!summary) return '<p class="card-body mb-0 text-muted">このキーワードの週間サマリーはまだありません</p>';
  return `<div class="summary-card-header d-flex justify-content-between align-items-center">
<div class="summary-card-heading"><div class="summary-card-date">${summary.weekStart.slice(0, 4)}/${monthDay(summary.weekStart)} <span class="date-sep">〜</span> ${monthDay(summary.weekEnd)}</div>
<h5 class="summary-card-title mb-0">${escape(summary.title)}</h5></div>
<div class="history-nav">
<button class="btn btn-sm btn-outline-secondary" data-step="1" title="前の要約（古い方向）"${summaries[index + 1] ? '' : ' disabled'}>←</button>
<span class="history-badge${index ? '' : ' latest'}">${index ? '履歴' : '最新'}</span>
<button class="btn btn-sm btn-outline-secondary" data-step="-1" title="次の要約（新しい方向）"${index ? '' : ' disabled'}>→</button>
</div></div>
<div class="summary-card-body"><div class="summary-content reading-view">${summary.html}</div></div>
<div class="summary-card-footer d-flex justify-content-between align-items-center"><span>${summary.articleCount} 件の記事を参照</span>
<span>生成: ${jst(summary.generatedAt, { dateStyle: 'medium', timeStyle: 'short' })}</span></div>`;
}
