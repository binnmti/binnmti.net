export const isValid = (article, visitor) =>
  /^[1-9]\d{0,8}$/.test(article) && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(visitor);

export function totals(rows) {
  const counts = {};
  for (const { partitionKey } of rows) counts[partitionKey] = (counts[partitionKey] ?? 0) + 1;
  return counts;
}
