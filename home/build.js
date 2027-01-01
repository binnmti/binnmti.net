import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cards } from '../tools/cards.js';
import { sites } from '../tools/sites.js';

const works = JSON.parse(readFileSync('works.json', 'utf8'));
const card = x => `<a class="card" href="${x.url}"><img src="${x.image}" alt="" width="1200" height="750"><b>${x.title}</b><p>${x.text}</p><code>${x.tag}</code></a>`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
cpSync('img', 'dist/img', { recursive: true });
for (const file of ['robots.txt', 'sitemap.xml', 'blocks.js']) cpSync(file, `dist/${file}`);
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('<!-- works -->', cards(works, sites).map(card).join('\n')));
