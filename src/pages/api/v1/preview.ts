import type { APIRoute } from 'astro';
import { publicDatabase } from '../../../lib/database/public';
import { deliveryResponse, deliveryHeaders } from '../../../lib/delivery';
export const OPTIONS: APIRoute = () => new Response(null,{status:204,headers:{...deliveryHeaders,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
export const POST: APIRoute = async ({request}) => {
  // Text form avoids JSON preflight; bounded token body, never a URL parameter.
  if (!request.headers.get('content-type')?.startsWith('text/plain')) return deliveryResponse({error:'unsupported_media_type'},415);
  const reader = request.body?.getReader();
  if (!reader) return deliveryResponse({error:'invalid_token'},400);
  let token='';
  for (;;) {
    const {done,value}=await reader.read(); if(done) break;
    token+=new TextDecoder().decode(value);
    if(token.length>64) {await reader.cancel();return deliveryResponse({error:'invalid_token'},400);}
  }
  if (!/^[a-f0-9]{64}$/.test(token)) return deliveryResponse({error:'invalid_token'},400);
  const db=publicDatabase();
  if(!db) return deliveryResponse({error:'service_unavailable'},503);
  try {
    const {data,error}=await db.rpc('read_portfolio_preview',{p_token:token});
    if(error) return deliveryResponse({error:'service_unavailable'},503);
    return data ? deliveryResponse(data) : deliveryResponse({error:'invalid_or_expired_token'},404);
  } catch {return deliveryResponse({error:'service_unavailable'},503);}
};
