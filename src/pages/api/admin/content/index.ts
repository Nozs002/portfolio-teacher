import type { APIRoute } from 'astro';
import { contentError, contentJson, readContentJson } from '../../../../lib/content/http';
import { getContent, listContent, mutateContent } from '../../../../lib/content/repository';
import { isUuid, parseContentCommand, parseListQuery } from '../../../../lib/content/validation';

export const GET: APIRoute = async ({ url, locals }) => {
  if (!locals.ownerId || !locals.supabase) return contentJson({ error: 'access_denied' }, 401);
  try {
    const id = url.searchParams.get('id');
    if (id !== null) return isUuid(id) ? contentJson(await getContent(locals.supabase, id)) : contentJson({ error: 'invalid_input' }, 400);
    const query = parseListQuery(url.searchParams);
    return query ? contentJson(await listContent(locals.supabase, query.page, query.kind)) : contentJson({ error: 'invalid_input' }, 400);
  } catch (error) { return contentError(error); }
};
export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.ownerId || !locals.supabase) return contentJson({ error: 'access_denied' }, 401);
  try {
    const parsed = await readContentJson(request);
    if (parsed.status !== 200) return contentJson({ error: 'invalid_input' }, parsed.status);
    const command = parseContentCommand(parsed.value);
    return command ? contentJson(await mutateContent(locals.supabase, command)) : contentJson({ error: 'invalid_input' }, 400);
  } catch (error) { return contentError(error); }
};
