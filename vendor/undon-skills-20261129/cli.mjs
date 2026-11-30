import fs from 'node:fs/promises';
import {produce,makeResponsesCaller} from './runtime.mjs';
const args=process.argv.slice(2);const arg=k=>args[args.indexOf(k)+1];
if(!args.includes('--live')||!args.includes('--input')||!args.includes('--output')||!args.includes('--max-calls')){console.error('Usage (paid API, only with approved budget): node cli.mjs --live --input calculated.json --output result.json --max-calls 2 [--long]');process.exit(2);}
const out=arg('--output');try{await fs.access(out);throw Error('Refusing to overwrite existing result');}catch(e){if(e.code!=='ENOENT')throw e;}
const caller=makeResponsesCaller();const result=await produce({data:JSON.parse(await fs.readFile(arg('--input'),'utf8')),caller,maxCalls:Number(arg('--max-calls')),longForm:args.includes('--long'),onStage:e=>console.error(JSON.stringify(e))});await fs.writeFile(out,JSON.stringify(result,null,2),{flag:'wx'});console.log(JSON.stringify({characters:result.characters,minimumMet:result.minimumMet,calls:result.calls,output:out}));
