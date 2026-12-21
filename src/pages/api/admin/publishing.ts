import type { APIRoute } from 'astro';
import { isUuid } from '../../../lib/content/validation';

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.ownerId || !locals.supabase) return new Response(null, { status: 403 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') return new Response(null, { status: 415 });
  const reader = request.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) return new Response(null, { status: 400 });
  let body = '';
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    body += part.value;
    if (body.length > 32768) { await reader.cancel(); return new Response(null, { status: 413 }); }
  }
  const form = new URLSearchParams(body);
  const slug = form.get('page') === 'teaching' ? 'teaching' : 'overview';
  const lang = form.get('lang') === 'en' ? 'en' : 'vi';
  const redirect = (status: string) => new Response(null, { status: 303, headers: { Location: `/admin/publishing/?lang=${lang}&page=${slug}&status=${status}` } });
  const version = Number(form.get('version'));
  if (!Number.isSafeInteger(version) || version < 1) return redirect('invalid');
  const db = locals.supabase;
  try {
    const page = await db.from('portfolios').select('id').eq('slug', slug).single();
    if (page.error) return redirect('unavailable');
    const outcome = (error: {code: string} | null, success: string) => redirect(!error ? success : error.code === '40001' ? 'conflict' : ['22023','22P02','23505'].includes(error.code) ? 'invalid' : 'unavailable');
    if (form.get('action') === 'save') {
      const entries = [];
      const positions = new Set<number>();
      for (const [name, value] of form) {
        if (!name.startsWith('entry:') || !value) continue;
        const [, section, revision_id] = name.split(':');
        const position = Number(value);
        if (!isUuid(revision_id) || !['profile','projects','experience','achievements','results','samples'].includes(section)
          || !Number.isInteger(position) || position < 1 || position > 100 || positions.has(position)) return redirect('invalid');
        positions.add(position);
        entries.push({ section, revision_id, position });
      }
      entries.sort((a,b) => a.position-b.position);
      const result = await db.rpc('save_portfolio_draft', { p_portfolio_id: page.data.id, p_expected_version: version,
        p_config: { entries: entries.map(({section,revision_id}) => ({section,revision_id})) } });
      return outcome(result.error, 'saved');
    }
    const key = form.get('key');
    const release = form.get('release') || null;
    if (form.get('action') !== 'publish' || !isUuid(key) || (release !== null && !isUuid(release))) return redirect('invalid');
    const result = await db.rpc('publish_portfolios', { p_targets: [{ portfolio_id: page.data.id, expected_release_id: release, expected_draft_version: version }], p_idempotency_key: key });
    return outcome(result.error,'published');
  } catch { return redirect('unavailable'); }
};
