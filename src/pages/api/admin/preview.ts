import type { APIRoute } from 'astro';
import { readLoginForm } from '../../../lib/auth/server';
import { isPortfolioCode, safeSiteUrl } from '../../../lib/delivery';
export const POST: APIRoute = async ({request,locals}) => {
  if(!locals.ownerId||!locals.supabase)return new Response(null,{status:403});
  const form=await readLoginForm(request);
  const version=Number(form?.get('version'));
  if(!form||!isPortfolioCode(form.get('slug'))||!Number.isSafeInteger(version)||version<1)return new Response(null,{status:400});
  const locale=form.get('locale')==='en'?'en':'vi';
  try {
    const {data,error}=await locals.supabase.rpc('issue_portfolio_preview',{p_slug:form.get('slug'),p_expected_version:version,p_locale:locale});
    if(error||!data)return new Response('Preview unavailable. Check saved draft and website preview URL.',{status:409});
    const target=safeSiteUrl(data.preview_url);
    if(!target)return new Response(null,{status:409});
    const url=new URL(target);url.searchParams.set('locale',locale);url.hash=new URLSearchParams({previewToken:data.token}).toString();
    return new Response(null,{status:303,headers:{Location:url.href,'Referrer-Policy':'no-referrer'}});
  } catch {return new Response(null,{status:503});}
};
