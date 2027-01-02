import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cards } from '../tools/cards.js';
import { sites } from '../tools/sites.js';

const works = JSON.parse(readFileSync('works.json', 'utf8'));
const show = JSON.parse(readFileSync('../ai-yurume-talk/show.json', 'utf8'));
const podcast = `<p>${show.tagline}。${show.about}</p>
<div class="links">
<a class="listen" href="${show.url}">番組サイトで聴く</a>
${show.services.filter(x => x.name !== 'RSS').map(x => `<a href="${x.url}">${x.name}</a>`).join('\n')}
</div>`;
const card = x => `<a class="card" href="${x.url}"><img src="${x.image}" alt="" width="1200" height="750"><b>${x.title}${x.monorepo ? ' <small>monorepo</small>' : ''}</b><p>${x.text}</p>${x.why ? `<p class="why">${x.why}</p>` : ''}<code>${x.tag}</code></a>`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
cpSync('img', 'dist/img', { recursive: true });
for (const file of ['robots.txt', 'sitemap.xml', 'blocks.js']) cpSync(file, `dist/${file}`);
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8')
  .replace('<!-- podcast -->', podcast)
  .replace('<!-- works -->', cards(works, sites).map(card).join('\n')));
