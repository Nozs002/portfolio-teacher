import type { ContentKind, ExternalAssetInput, LocalizedContent } from '../database/contracts';

export const contentKinds = ['profile', 'project', 'experience', 'achievement', 'result', 'sample'] as const;
export const isUuid = (value: unknown): value is string => typeof value === 'string' && /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value);
const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value: Record<string, unknown>, keys: string[]) => Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
export const isContentKind = (value: unknown): value is ContentKind => contentKinds.some((kind) => value === kind);

export function validLocalization(value: unknown): value is LocalizedContent {
  return object(value) && exactKeys(value, ['title', 'summary', 'body'])
    && typeof value.title === 'string' && value.title.trim().length > 0 && value.title.length <= 200
    && typeof value.summary === 'string' && value.summary.length <= 2000
    && typeof value.body === 'string' && value.body.length <= 50000;
}
export function validExternalUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048 || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}
export function validAsset(value: unknown): value is ExternalAssetInput {
  if (!object(value) || !exactKeys(value, ['kind', 'url', 'label_vi', 'label_en', 'alt_vi', 'alt_en'])) return false;
  if (!['image', 'video', 'pdf', 'product'].includes(String(value.kind)) || !validExternalUrl(value.url)) return false;
  for (const key of ['label_vi', 'label_en', 'alt_vi', 'alt_en']) {
    if (typeof value[key] !== 'string' || value[key].length > 2048) return false;
  }
  return (value.label_vi as string).trim().length > 0 && (value.label_en as string).trim().length > 0
    && (value.kind !== 'image' || ((value.alt_vi as string).trim().length > 0 && (value.alt_en as string).trim().length > 0));
}

export interface SaveCommand {
  action: 'save'; item_id: string | null; expected_revision_id: string | null;
  kind: ContentKind; vi: LocalizedContent; en: LocalizedContent | null; assets: ExternalAssetInput[];
}
export interface ReviewCommand { action: 'review'; item_id: string; expected_revision_id: string; }
export type ContentCommand = SaveCommand | ReviewCommand;

export function parseContentCommand(value: unknown): ContentCommand | null {
  if (!object(value)) return null;
  if (value.action === 'review') {
    return exactKeys(value, ['action', 'item_id', 'expected_revision_id']) && isUuid(value.item_id) && isUuid(value.expected_revision_id)
      ? value as unknown as ReviewCommand : null;
  }
  if (value.action !== 'save' || !exactKeys(value, ['action', 'item_id', 'expected_revision_id', 'kind', 'vi', 'en', 'assets'])) return null;
  if (!((value.item_id === null && value.expected_revision_id === null) || (isUuid(value.item_id) && isUuid(value.expected_revision_id)))) return null;
  if (!isContentKind(value.kind) || !validLocalization(value.vi) || !(value.en === null || validLocalization(value.en))) return null;
  return Array.isArray(value.assets) && value.assets.length <= 20 && value.assets.every(validAsset) ? value as unknown as SaveCommand : null;
}

export function parseListQuery(params: URLSearchParams) {
  const rawPage = params.get('page') || '1';
  const kind = params.get('kind') || 'all';
  if (!/^[1-9]\d{0,5}$/.test(rawPage) || (kind !== 'all' && !isContentKind(kind))) return null;
  return { page: Number(rawPage), kind: kind as ContentKind | 'all', pageSize: 20 };
}
