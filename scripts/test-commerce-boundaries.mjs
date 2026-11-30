import assert from 'node:assert/strict';
process.env.OPENAI_API_KEY='synthetic-test-key-not-a-credential';
process.env.VERCEL_ENV='preview';
const {safeReturnPath}=await import('../src/lib/commerce/return-path.ts');
for(const x of ['//evil.test','/\\evil.test','https://evil.test','/\nfoo'])assert.equal(safeReturnPath(x),'/explore/my');
assert.equal(safeReturnPath('/explore/input?item=marriage'),'/explore/input?item=marriage');
const {drawTarotSpread,selectedTarot}=await import('../src/lib/r37/tarot.ts');
const {adoptTarot}=await import('../src/lib/commerce/tarot-owner.ts');
const guest='00000000-0000-4000-8000-000000000001',owner='account:00000000-0000-4000-8000-000000000002';
for(const spread of [1,3,5,10]){
 const d=drawTarotSpread(guest,spread,'합성 시험 질문');
 const r={product:'tarot',question:'합성 시험 질문',tarot:{version:2,spread,drawToken:d.drawToken,selections:Array.from({length:spread},(_,i)=>i)}};
 const before=selectedTarot(r.tarot,guest,r.question),after=adoptTarot(r,owner,guest);
 assert.deepEqual(selectedTarot(after.tarot,owner,r.question),before);
 assert.throws(()=>adoptTarot(r,owner,'other-guest'));
 assert.throws(()=>adoptTarot({...r,question:'다른 질문'},owner,guest));
}
const {POST:live}=await import('../src/app/api/shop/live/route.ts');
const {POST:legacy}=await import('../src/app/api/shop/reading/route.ts');
const req=(origin)=>new Request('https://preview.invalid/api/shop/live',{method:'POST',headers:origin?{origin,'content-type':'application/json'}:{},body:JSON.stringify({product:'life'})});
for(const handler of [live,legacy]){
 assert.equal((await handler(req())).status,403);
 assert.equal((await handler(req('https://attacker.invalid'))).status,403);
 assert.equal((await handler(req('https://preview.invalid'))).status,401);
}
process.env.VERCEL_ENV='production';process.env.NODE_ENV='production';
assert.equal((await live(req('https://preview.invalid'))).status,404);
const {testGrant}=await import('../src/lib/r37/report-access.ts');
assert.throws(()=>testGrant({},owner),/TEST_UNLOCK_DISABLED/);
console.log('COMMERCE_BOUNDARIES_PASS: redirects, tarot login continuity 1/3/5/10, cross-owner/question rejection, both generation routes require authentication, origin and Production test-unlock guards; zero model/payment calls.');
