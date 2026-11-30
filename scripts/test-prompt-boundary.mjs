import './register-test-typescript.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {promptForLuna}=await import('../src/lib/r37/luna-input.ts');
const root='../luna-products-evidence/actual';
const preserved=[];
for(const name of fs.readdirSync(root)){
 const file=`${root}/${name}/report.json`;if(!fs.existsSync(file))continue;
 const report=JSON.parse(fs.readFileSync(file,'utf8'));
 assert.equal(promptForLuna(report.evidence),report.generation.request.input);
 preserved.push(name);
}
const base={edition:'test',productName:'정통 손금',customerQuestion:'양손의 차이',referenceDate:'2026-11-24',palm:{dominantHand:'right',consentVersion:'private-consent-marker',images:[{side:'left',sha256:'private-hash-marker',width:800,height:1200}],source:'customer-images',observationStatus:'requires-independent-photo-review'}};
for(const product of ['palm','fusion']){
 const prompt=promptForLuna({...base,product});
 assert.ok(prompt.includes('right'));
 for(const metadata of ['private-consent-marker','private-hash-marker','observationStatus','width','height','requires-independent-photo-review'])assert.ok(!prompt.includes(metadata));
}
const result={preservedActualInputs:preserved,palmInternalMetadataExcluded:true,realProviderCalls:0};
fs.writeFileSync('../luna-products-evidence/prompt-boundary-results.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
