export const isPortfolioCode = (value: unknown): value is 'overview' | 'teaching' => value === 'overview' || value === 'teaching';
export const deliveryHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-store',
};
export function deliveryResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: deliveryHeaders });
}
export function safeSiteUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const url = new URL(value.trim());
  if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.href.length > 2048) throw new Error('invalid_url');
  return url.href;
}
