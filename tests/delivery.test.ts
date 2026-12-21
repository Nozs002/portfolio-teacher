import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeSiteUrl,isPortfolioCode,deliveryResponse} from '../src/lib/delivery';

test('website configuration accepts HTTPS and clears empty settings',()=>{
  assert.equal(safeSiteUrl('  https://portfolio.example/preview/  '),'https://portfolio.example/preview/');
  assert.equal(safeSiteUrl(''),null);assert.equal(safeSiteUrl(null),null);
  for(const url of ['http://example.com','javascript:alert(1)','https://user:password@example.com','https://example.com/#token','not a URL','https://example.com/'+ 'a'.repeat(2048)]) assert.throws(()=>safeSiteUrl(url));
});
test('only registered website codes are accepted and private delivery never caches',async()=>{
  assert.ok(isPortfolioCode('overview'));assert.ok(isPortfolioCode('teaching'));
  assert.equal(isPortfolioCode('../admin'),false);assert.equal(isPortfolioCode('other'),false);
  const response=deliveryResponse({error:'invalid_or_expired_token'},404);
  assert.equal(response.status,404);assert.equal(response.headers.get('Cache-Control'),'no-store');
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),'*');
  assert.equal(response.headers.get('Access-Control-Allow-Credentials'),null);
  assert.deepEqual(await response.json(),{error:'invalid_or_expired_token'});
});
