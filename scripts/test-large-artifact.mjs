import assert from 'node:assert/strict';
import {sealArtifact,openArtifact} from '../src/lib/r37/report-access.ts';
process.env.OPENAI_API_KEY='synthetic-test-only';
const small={text:'기존 원고'},v1=sealArtifact(small,'A');assert.equal(v1.version,1);assert.deepEqual(openArtifact(v1,'A'),small);
const large={text:'원고 원문.',trace:Array.from({length:15},()=>({input:'공개 원전 자료와 도구 응답. '.repeat(60000)}))};
assert.ok(Buffer.byteLength(JSON.stringify(large))>4_000_000);
const sealed=sealArtifact(large,'A');assert.equal(sealed.version,2);assert.ok(JSON.stringify(sealed).length<2_000_000);assert.deepEqual(openArtifact(sealed,'A'),large);
assert.throws(()=>openArtifact(sealed,'B'));assert.throws(()=>openArtifact({...sealed,version:1},'A'));assert.throws(()=>openArtifact({...sealed,tag:'invalid'},'A'));
console.log(JSON.stringify({passed:true,originalBytes:Buffer.byteLength(JSON.stringify(large)),storedBytes:JSON.stringify(sealed).length,lossless:true,legacyReadable:true,ownerAndTamperProtected:true}));
