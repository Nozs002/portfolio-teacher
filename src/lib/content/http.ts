import { ContentDataError } from './repository';
import { databaseErrorStatus } from '../database/contracts';

export function contentJson(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: {
    'Content-Type': 'application/json', 'Cache-Control': 'private, no-store',
  } });
}
export function contentError(error: unknown) {
  if (error instanceof ContentDataError) {
    if (error.code === 'not_found') return contentJson({ error: 'not_found' }, 404);
    const status = databaseErrorStatus[error.code as keyof typeof databaseErrorStatus];
    if (status) return contentJson({ error: status === 409 ? 'conflict' : status === 403 ? 'access_denied' : 'invalid_input' }, status);
  }
  return contentJson({ error: 'service_unavailable' }, 503);
}

export async function readContentJson(request: Request): Promise<{ value: unknown; status: number }> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return { value: null, status: 415 };
  const reader = request.body?.getReader();
  if (!reader) return { value: null, status: 400 };
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 512 * 1024) { await reader.cancel(); return { value: null, status: 413 }; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try { return { value: JSON.parse(new TextDecoder().decode(bytes)), status: 200 }; }
  catch { return { value: null, status: 400 }; }
}
