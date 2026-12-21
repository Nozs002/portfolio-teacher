import type { APIRoute } from 'astro';
import { publicDatabase } from '../../../../lib/database/public';
import { deliveryResponse, isPortfolioCode } from '../../../../lib/delivery';
export const GET: APIRoute = async ({ params, url }) => {
  const locale = url.searchParams.get('locale');
  if (!isPortfolioCode(params.slug) || !['vi','en'].includes(locale || '')) return deliveryResponse({ error: 'invalid_target_or_locale' },400);
  const db = publicDatabase();
  if (!db) return deliveryResponse({error:'service_unavailable'},503);
  try {
    const {data,error} = await db.rpc('get_public_portfolio',{p_slug:params.slug,p_locale:locale});
    if (error) return deliveryResponse({error:'service_unavailable'},503);
    if (!data) return deliveryResponse({error:'not_published'},404);
    if (data.slug!==params.slug || data.locale!==locale || !Array.isArray(data.entries) || typeof data.release_id!=='string') return deliveryResponse({error:'service_unavailable'},503);
    const response=deliveryResponse({schema_version:1,slug:data.slug,locale:data.locale,release_id:data.release_id,entries:data.entries});
    response.headers.set('Cache-Control','public, max-age=30');
    return response;
  } catch { return deliveryResponse({error:'service_unavailable'},503); }
};
