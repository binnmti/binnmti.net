import { readdirSync, readFileSync } from 'node:fs';
import { seoProblems } from './seo.js';

const dir = process.argv[2];
// _framework は Blazor の実行ファイルで、ページではない
const names = readdirSync(dir, { recursive: true }).map(x => x.replaceAll('\\', '/'))
  .filter(x => /(\.html|^sitemap\.xml|^robots\.txt)$/.test(x) && !x.startsWith('_framework/'));
const problems = seoProblems(Object.fromEntries(names.map(x => [x, readFileSync(`${dir}/${x}`, 'utf8')])));
problems.forEach(x => console.error(x));
process.exit(problems.length ? 1 : 0);
