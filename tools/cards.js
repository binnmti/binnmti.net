export function cards(works, sites) {
  const unlisted = sites.filter(x => x.card && !works.includes(x.dir)).map(x => x.dir);
  return [...works, ...unlisted].map(x => typeof x === 'string' ? { ...sites.find(s => s.dir === x).card, monorepo: true } : x);
}
