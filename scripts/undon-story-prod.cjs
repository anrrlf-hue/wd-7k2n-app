'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');

const root='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'undon-story-prod-'));
const steps=[
 ['1094776758c44d5b76217616ef9c0f4b6a4af59f','undon-refund-inline-confirm.cjs',[]],
 ['0919557c4ad284e855904c96a662384d8d92acb7','undon-story-card-year-release.cjs',['--patch-only']]
];
for(const [revision,file,args] of steps){
 const local=path.join(dir,file);
 execFileSync('curl',['-fsSL',root+revision+'/scripts/'+file,'-o',local],{stdio:'inherit',timeout:30000});
 execFileSync(process.execPath,[local,...args],{stdio:'inherit',timeout:500000});
}
