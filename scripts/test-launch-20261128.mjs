import assert from 'node:assert/strict';
import fs from 'node:fs';
import {products} from '../src/lib/r37/catalog.ts';
import {launchProducts,isLaunchProduct} from '../src/lib/r37/launch-policy.ts';
import {brainInput,CREATIVE_SYSTEM} from '../src/lib/r37/brain/input.ts';
import {buildEvidence} from '../src/lib/r37/evidence.ts';
import {proposedPrices} from '../src/lib/commerce/prices.ts';
const expected={life:[34900,20000],year:[29900,15000],love:[19900,9000],reunion:[24900,10000],marriage:[24900,10000],compatibility:[29900,12000],spouse:[29900,12000],wealth:[24900,10000],job:[19900,9000],business:[24900,10000],tarot:[6900,2000],today:[0,500],tomorrow:[0,500]};
assert.equal(Object.keys(products).length,20);assert.equal(Object.keys(launchProducts).length,13);
for(const id of ['friend','family','coworker','partner','palm','fusion','sajuTarot']){assert.ok(products[id]);assert.equal(isLaunchProduct(id),false);}
const birth={date:'1980-07-10',gender:'남',calendar:'solar',leap:false,hour:6,minute:0,timePrecision:'two-hour'};
for(const [id,[price,min]] of Object.entries(expected)){
 assert.equal(launchProducts[id].price,price);assert.equal(proposedPrices[id],price);assert.equal(launchProducts[id].minimumCharacters,min);
 if(id==='tarot')continue;
 const request={product:id,birth,question:'앞으로의 흐름을 알고 싶습니다.',targetDate:'2026-11-28',year:2027,...['compatibility','spouse'].includes(id)?{partner:{...birth,date:'1978-12-22',hour:2}}:{}};
 const data=brainInput(buildEvidence(request,new Date('2026-11-28T03:00:00Z')));
 assert.equal(data.system,CREATIVE_SYSTEM);const input=JSON.parse(data.prompt);assert.equal(Object.hasOwn(input.상품방향,'minimumCharacters'),false);assert.equal(data.prompt.includes('minimumCharacters'),false);assert.equal(input.상품방향.recommendedCharacters,launchProducts[id].recommendedCharacters);assert.ok(input.계산된명식.length);
}
const js=fs.readFileSync('public/undon-v2/app.js','utf8');const browser=JSON.parse(js.match(/const launchProducts=(.*);/)[1]);assert.deepEqual(browser,launchProducts);
assert.ok(fs.readFileSync('src/app/api/shop/live/route.ts','utf8').includes("if(!isLaunchProduct(r.product))"));
console.log('PASS launch policy: 11 paid + 2 free, 7 preserved, prices and writer payload agree. Not customer quality PASS.');
