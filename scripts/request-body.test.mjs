import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BodyTooLargeError,readLimitedRequest} from '../lib/request-body.ts';

test('body size is enforced without trusting Content-Length',async()=>{
  for(const headers of [{},{'content-length':'1'}]){
    const request=new Request('http://localhost/',{method:'POST',headers,body:'ع'.repeat(6)});
    await assert.rejects(readLimitedRequest(request,10),BodyTooLargeError);
  }
  const request=new Request('http://localhost/',{method:'POST',body:'ع'.repeat(5)});
  assert.equal(await (await readLimitedRequest(request,10)).text(),'ع'.repeat(5));
});
