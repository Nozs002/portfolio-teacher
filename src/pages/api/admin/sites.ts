import type { APIRoute } from 'astro';
import { readLoginForm } from '../../../lib/auth/server';
import { isPortfolioCode, safeSiteUrl } from '../../../lib/delivery';
export const POST: APIRoute = async ({request,locals}) => {
  if(!locals.ownerId || !locals.supabase) return new Response(null,{status:403});
  const form=await readLoginForm(request);
  if(!form || !isPortfolioCode(form.get('slug'))) return new Response(null,{status:400});
  const lang=form.get('lang')==='en'?'en':'vi';
  const back=(status:string)=>new Response(null,{status:303,headers:{Location:`/admin/portfolios/?lang=${lang}&status=${status}`}});
  try {
    const version=Number(form.get('version'));
    if(!Number.isSafeInteger(version)||version<1)return back('invalid');
    const {error}=await locals.supabase.rpc('save_portfolio_site',{
      p_slug:form.get('slug'),p_expected_version:version,
      p_site_url:safeSiteUrl(form.get('site_url')),p_repository_url:safeSiteUrl(form.get('repository_url')),
      p_preview_url:safeSiteUrl(form.get('preview_url')),
    });
    return back(error ? error.code==='40001'?'conflict':'unavailable':'saved');
  } catch {return back('invalid');}
};
