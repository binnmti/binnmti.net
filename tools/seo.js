const tags = {
  title: /<title>[^<]+<\/title>/,
  description: /<meta name="description"/,
  canonical: /<link rel="canonical"/,
  'og:title': /<meta property="og:title"/,
  'og:description': /<meta property="og:description"/,
  'og:url': /<meta property="og:url"/,
};

export function seoProblems(files) {
  const missingFiles = ['sitemap.xml', 'robots.txt'].filter(name => !(name in files)).map(name => `${name} がない`);
  const missingTags = Object.entries(files)
    .filter(([name, html]) => name.endsWith('.html') && !/<meta name="robots" content="noindex/.test(html))
    .flatMap(([name, html]) => Object.entries(tags).filter(([, tag]) => !tag.test(html)).map(([label]) => `${name}: ${label} がない`));
  return [...missingFiles, ...missingTags];
}
