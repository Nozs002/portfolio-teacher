export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  return origin !== null && origin === new URL(request.url).origin;
}

export function loginLocale(value: unknown): 'vi' | 'en' {
  return value === 'en' ? 'en' : 'vi';
}

export function supabaseConfig(url: unknown, key: unknown) {
  if (typeof url !== 'string' || typeof key !== 'string' || !key.trim()) return null;
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password || parsed.search || parsed.hash) return null;
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname))) return null;
    return { url: parsed.origin, key: key.trim() };
  } catch { return null; }
}
