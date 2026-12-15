export function selectReviews(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  return items.filter(review => {
    if (![4, 5].includes(review?.rating) || typeof review.text !== 'string' || !review.text.trim()) return false;
    if (typeof review.author !== 'string' || !review.author.trim() || !Number.isFinite(Date.parse(review.publishedAt))) return false;
    const key = `${review.author.trim()}|${review.publishedAt}|${review.text.trim()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 5);
}
