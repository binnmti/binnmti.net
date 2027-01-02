import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// site.json を置いたフォルダがサイト。ビルドとテストは必ず、SEOチェックと公開は skip に書かない限り付く
export const sites = readdirSync(root)
  .filter(dir => existsSync(`${root}/${dir}/site.json`))
  .map(dir => ({
    dir,
    token: `SWA_TOKEN_${dir.toUpperCase().replaceAll('-', '_')}`,
    deploy: '',
    skip: [],
    ...JSON.parse(readFileSync(`${root}/${dir}/site.json`, 'utf8')),
  }));

if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sites=${JSON.stringify(sites)}\n`);
