import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const run=(cmd,args)=>execFileSync(cmd,args,{encoding:'utf8',stdio:['inherit','pipe','inherit'],windowsHide:true}).trim();
const git=(...args)=>run('git',args);
if(git('branch','--show-current')!=='develop')throw new Error('Deploy the unified develop branch only');
if(git('status','--porcelain'))throw new Error('Commit changes before Preview deployment');
const sha=git('rev-parse','HEAD');
if(!git('ls-remote','origin','refs/heads/develop').startsWith(sha))throw new Error('Push this commit to origin/develop first');
const project=JSON.parse(fs.readFileSync('.vercel/project.json','utf8'));
if(project.projectId!=='prj_FuqYCB9yIuFbPrZziGHjDw3bDBtB')throw new Error('Wrong Vercel project');
const cli=process.env.VERCEL_CLI_PATH;
if(!cli||!fs.existsSync(cli))throw new Error('Set VERCEL_CLI_PATH to the existing authenticated Vercel CLI JavaScript entry point');
const vercel=(...args)=>run(process.execPath,[cli,...args]);
// Preserve the existing review quota namespace; redeployment must not reset its budget.
const trialEnv=[];for(const k of ['UNDON_EVAL_OWNER_HASH','UNDON_EVAL_TOKEN_HASH']){const v=process.env[k];if(v){if(!/^[a-f0-9]{64}$/.test(v))throw new Error('Invalid fixed synthetic experiment hash');trialEnv.push('--env',k+'='+v);}}
if(trialEnv.length!==0&&trialEnv.length!==4)throw new Error('Both fixed synthetic experiment hashes required');
const output=vercel('deploy','--yes','--target','preview','--scope','anrrlf-6100','--env','SAJU_SOURCE_SET_SHA=knowledge-excerpts-20261130','--meta',`githubCommitSha=${sha}`,'--meta','githubCommitRef=develop',...trialEnv);
const url=output.match(/https:\/\/[a-z0-9-]+\.vercel\.app/g)?.[0];
if(!url)throw new Error('Deployment URL missing; fixed review alias was not changed');
vercel('alias','set',url,'saju-product-preview-anrrlf-6100.vercel.app','--scope','anrrlf-6100');
console.log(JSON.stringify({commit:sha,preview:'https://saju-product-preview-anrrlf-6100.vercel.app',deployment:url}));
