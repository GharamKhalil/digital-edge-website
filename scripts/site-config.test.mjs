import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveSiteUrl} from '../config/site.ts';

test('site URL is explicit and secure in production',()=>{
  assert.equal(resolveSiteUrl(undefined,false),null);
  assert.equal(resolveSiteUrl(undefined,true),'http://localhost:5173');
  assert.equal(resolveSiteUrl('https://example.test/',false),'https://example.test');
  for(const url of ['http://example.test','https://user:pass@example.test','https://example.test/path','javascript:alert(1)'])assert.equal(resolveSiteUrl(url,false),null);
});
