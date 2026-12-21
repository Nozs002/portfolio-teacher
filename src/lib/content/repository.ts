import type { SupabaseClient } from '@supabase/supabase-js';
import type { ContentKind, ExternalAssetInput, LocalizedContent, RevisionResult } from '../database/contracts';
import type { ContentCommand } from './validation';

export interface ContentSummary {
  id: string; kind: ContentKind; revision_id: string; title_vi: string; title_en: string;
  en_reviewed: boolean;
}
export interface ContentPage { items: ContentSummary[]; total: number; page: number; pageSize: number; }
export interface ContentDetail {
  id: string; kind: ContentKind; revision_id: string; revision_number: number;
  vi: LocalizedContent; en: LocalizedContent | null; en_reviewed: boolean; assets: ExternalAssetInput[];
}
export class ContentDataError extends Error {
  code: string;
  constructor(code = 'service_unavailable') { super(code); this.code = code; }
}

export async function listContent(client: SupabaseClient, page: number, kind: ContentKind | 'all'): Promise<ContentPage> {
  let query = client.from('content_items').select('id,kind,latest_revision_id', { count: 'exact' })
    .order('created_at', { ascending: false }).order('id', { ascending: false });
  if (kind !== 'all') query = query.eq('kind', kind);
  const result = await query.range((page - 1) * 20, page * 20 - 1);
  if (result.error) throw new ContentDataError();
  const rows = result.data || [];
  const ids = rows.map((row) => row.latest_revision_id).filter(Boolean);
  const localized = ids.length
    ? await client.from('revision_localizations').select('revision_id,locale,title,review_state').in('revision_id', ids)
    : { data: [], error: null };
  if (localized.error) throw new ContentDataError();
  return { page, pageSize: 20, total: result.count || 0, items: rows.map((row) => {
    const vi = localized.data?.find((l) => l.revision_id === row.latest_revision_id && l.locale === 'vi');
    const en = localized.data?.find((l) => l.revision_id === row.latest_revision_id && l.locale === 'en');
    return { id: row.id, kind: row.kind, revision_id: row.latest_revision_id,
      title_vi: vi?.title || '', title_en: en?.title || '', en_reviewed: en?.review_state === 'reviewed' };
  }) };
}

export async function getContent(client: SupabaseClient, id: string): Promise<ContentDetail> {
  const item = await client.from('content_items').select('id,kind,latest_revision_id').eq('id', id).maybeSingle();
  if (item.error) throw new ContentDataError();
  if (!item.data) throw new ContentDataError('not_found');
  const revision = item.data.latest_revision_id;
  const [info, localized, references] = await Promise.all([
    client.from('content_revisions').select('revision_number').eq('id', revision).single(),
    client.from('revision_localizations').select('locale,title,summary,body_markdown,review_state').eq('revision_id', revision),
    client.from('revision_assets').select('asset_id,position').eq('revision_id', revision).order('position'),
  ]);
  if (info.error || localized.error || references.error) throw new ContentDataError();
  const vi = localized.data?.find((row) => row.locale === 'vi');
  const en = localized.data?.find((row) => row.locale === 'en');
  if (!vi) throw new ContentDataError();
  const ids = references.data.map((row) => row.asset_id);
  const assets = ids.length ? await client.from('external_assets').select('id,kind,url,metadata').in('id', ids) : { data: [], error: null };
  if (assets.error) throw new ContentDataError();
  const mapLocale = (row: typeof vi): LocalizedContent => ({ title: row.title, summary: row.summary, body: row.body_markdown });
  return { id: item.data.id, kind: item.data.kind, revision_id: revision, revision_number: info.data.revision_number,
    vi: mapLocale(vi), en: en ? mapLocale(en) : null, en_reviewed: en?.review_state === 'reviewed',
    assets: ids.map((assetId) => {
      const asset = assets.data?.find((row) => row.id === assetId);
      if (!asset) throw new ContentDataError();
      return { kind: asset.kind, url: asset.url, label_vi: asset.metadata.label_vi, label_en: asset.metadata.label_en,
        alt_vi: asset.metadata.alt_vi, alt_en: asset.metadata.alt_en };
    }),
  };
}

export async function mutateContent(client: SupabaseClient, command: ContentCommand): Promise<RevisionResult> {
  const result = command.action === 'save'
    ? await client.rpc('save_content_revision', {
      p_item_id: command.item_id, p_expected_revision_id: command.expected_revision_id, p_kind: command.kind,
      p_vi: command.vi, p_en: command.en, p_assets: command.assets,
    })
    : await client.rpc('review_english_translation', { p_item_id: command.item_id, p_expected_revision_id: command.expected_revision_id });
  if (result.error) throw new ContentDataError(result.error.code);
  if (!result.data?.item_id || !result.data?.revision_id) throw new ContentDataError();
  return result.data as RevisionResult;
}
