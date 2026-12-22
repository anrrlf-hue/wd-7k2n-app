'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const baseRevision = 'ad06b825c50958d37dbb681225e90904b803957c';
const baseScript = 'scripts/undon-live-payment-release.cjs';
const appFile = 'public/undon-v2/app.js';
const cssFile = 'public/undon-v2/app.css';
const writerFile = 'src/lib/r37/c36-engine/v11-final/adapter.mjs';
const storyFile = 'src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json';
const appHash = '69e4a10d97c0baa6b2f1d3f14996479e1f55fe320558ad39943cb094d71ec120';
const sha = data => createHash('sha256').update(data).digest('hex');

function replaceOne(source, from, to) {
  assert.equal(source.split(from).length, 2, 'Missing or repeated source anchor: ' + from.slice(0, 100));
  return source.replace(from, () => to);
}

function yearWording(text) {
  const particles = {에는: '에는', 는: '에는', 에: '에', 의: '의', 가: '이', 를: '을', 을: '을'};
  return String(text).replace(/올해(?:인)?\s+2027년/g, '2027년')
    .replace(/(?<![\p{L}\p{N}])(?:2027년(?:\s*,\s*|\s+))?올해(에는|는|에|의|가|를|을)?(?!\s*\d{4}년)/gu,
      (_, particle) => '2027년' + (particles[particle] ?? ''));
}

function bookAddress(text, product) {
  const copy = readingAddress(text);
  return product === 'year' ? yearWording(copy) : copy;
}

function dailyReadingPresentation(manuscript) {
  const chapterStarts = new Set(reportHeadings(manuscript).map(heading => heading.index));
  const stories = [];
  let currentStory = null;
  const paragraphs = manuscript.paragraphs.map((paragraph, index) => {
    const raw = paraText(paragraph);
    if (chapterStarts.has(index) || /^#{1,2}\s+/m.test(raw.split('\n')[0])) currentStory = null;

    const marker = signatureHeading.exec(raw);
    if (marker) {
      currentStory = [];
      stories.push(currentStory);
      const storyOpening = raw.slice(marker.index + marker[0].length).trim();
      if (storyOpening) currentStory.push(storyOpening);
      return raw.slice(0, marker.index);
    }
    if (!currentStory) return paragraph;

    currentStory.push(raw);
    return '';
  });

  return {
    manuscript: {...manuscript, paragraphs},
    stories: stories.map(paragraphs => paragraphs.join('\n\n').trim()).filter(Boolean)
  };
}

function dailySignatureCard(stories) {
  if (!stories.length) return '';
  const [first, ...following] = stories;
  const disclosures = following.map(story => {
    const sentence = typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter('ko', {granularity: 'sentence'}).segment(story).containing(0)?.segment
      : story.match(/^.*?[.!?。？！](?:[”’"'」』)]*)?(?:\s|$)/u)?.[0];
    const preview = sentence ?? (story.includes('\n') ? story.split('\n')[0] : story);
    const remainder = story.slice(preview.length).trimStart();
    if (!remainder) return '<div class="ud2-daily-signature-following">' + md(story) + '</div>';
    return '<details class="ud2-daily-signature-following"><summary>' +
      '<span class="ud2-daily-signature-preview">' + inline(cleanDisplay(preview).trim()) + '</span>' +
      '<span class="ud2-daily-signature-open">이야기 이어 읽기</span>' +
      '<span class="ud2-daily-signature-close">이야기 접기</span>' +
      '</summary><div class="ud2-daily-signature-continuation">' + md(remainder) + '</div></details>';
  });
  return '<aside class="ud2-daily-signature" aria-labelledby="ud2-daily-signature-title">' +
    '<h2 id="ud2-daily-signature-title">점괘 밖 이야기</h2>' +
    '<div class="ud2-daily-signature-first">' + md(first) + '</div>' +
    disclosures.join('') + '</aside>';
}

function changeBodyCopy(source) {
  source = replaceOne(source, 'function chapterContent(chapter){', [
    yearWording.toString(), bookAddress.toString(), dailyReadingPresentation.toString(),
    dailySignatureCard.toString(), 'function chapterContent(chapter,product=screen.item){'
  ].join('\n'));
  source = replaceOne(source, '+chapterContent(chapter);', '+chapterContent(chapter,product);');
  source = replaceOne(source,
    "const end=text.search(signatureHeading);\n return md(end<0?readingAddress(text):readingAddress(text.slice(0,end))+text.slice(end));",
    "const end=text.search(signatureHeading);\n return md(end<0?bookAddress(text,product):bookAddress(text.slice(0,end),product)+text.slice(end));");
  source = replaceOne(source, "return readingAddress(title||String(chapter?.title||'제 '+(index+1)+'장'));",
    "return bookAddress(title||String(chapter?.title||'제 '+(index+1)+'장'),screen.item);");
  source = replaceOne(source, "return readingAddress((title||record?.title||'운명책의 첫 대목').replace(/\\*\\*|__/g,'').trim());",
    "return bookAddress((title||record?.title||'운명책의 첫 대목').replace(/\\*\\*|__/g,'').trim(),screen.item);");

  const bodyBefore = "const allMode=designBookAll(r.product);const body=unlocked&&c&&!allMode?renderManuscriptScenes(m,c.start,c.end,c.title):renderManuscriptScenes(m,0,Infinity,'',r.product,'full');";
  const bodyAfter = [
    'const allMode=designBookAll(r.product);',
    "const daily=p.daily?dailyReadingPresentation(m):null;",
    "const body=unlocked&&c&&!allMode?renderManuscriptScenes(m,c.start,c.end,c.title):renderManuscriptScenes(daily?.manuscript||m,0,Infinity,'',r.product,'full');"
  ].join('\n ');
  source = replaceOne(source, bodyBefore, bodyAfter);
  source = replaceOne(source, '${body}${nav}${allMode||', '${body}${daily?dailySignatureCard(daily.stories):\'\'}${nav}${allMode||');
  source = replaceOne(source, '${enc(readingAddress(x.title))}', '${enc(bookAddress(x.title,r.product))}');
  source = replaceOne(source, '${enc(readingAddress(c?.title||m.title))}', '${enc(bookAddress(c?.title||m.title,r.product))}');

  const start = source.indexOf('function renderManuscriptScenes(');
  const end = source.indexOf('\nfunction ', start + 1);
  assert(start >= 0 && end > start);
  let render = source.slice(start, end);
  render = replaceOne(render, 'md(readingAddress(raw))', 'md(bookAddress(raw,hanjiProduct||screen.item))');
  render = replaceOne(render, 'md(readingAddress(raw.slice(0,end))+raw.slice(end))',
    'md(bookAddress(raw.slice(0,end),hanjiProduct||screen.item)+raw.slice(end))');
  render = replaceOne(render, 'inline(readingAddress(cleanDisplay(h.title)))',
    'inline(bookAddress(cleanDisplay(h.title),hanjiProduct||screen.item))');
  source = source.slice(0, start) + render + source.slice(end);
  return source;
}

function changeYearCopy(source) {
  const names = new Set([
    'HANJI_CHAPTERS','designCopy','designOfferCopy','readerOfferStories','designPromises',
    'productStorySections','readerStoryCopy','commercialFreeValue','detailChapterGuide','purchaseOffers'
  ]);
  const changed = new Set();
  const result = source.split('\n').map(line => {
    const match = line.match(/^const (\w+)=(\{.*\});$/);
    if (!match || !names.has(match[1])) return line;
    const data = JSON.parse(match[2]);
    const previous = JSON.stringify(data.year);
    const rewrite = value => typeof value === 'string' ? yearWording(value) :
      Array.isArray(value) ? value.map(rewrite) :
      value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key,text]) => [key,rewrite(text)])) : value;
    data.year = rewrite(data.year);
    if (previous !== JSON.stringify(data.year)) changed.add(match[1]);
    return 'const ' + match[1] + '=' + JSON.stringify(data) + ';';
  }).join('\n');
  assert.equal(changed.size, names.size);
  return result;
}

const css = `
.ud2-paper .ud2-daily-signature{margin-block:2.5rem 1.75rem;padding:clamp(1.2rem,4vw,2rem);border:1px solid #c7ad88;border-radius:1rem;background:#f7eedf;color:#352733;overflow-wrap:anywhere}
.ud2-paper .ud2-daily-signature h2{margin:0 0 1rem;color:#523749}
.ud2-paper .ud2-daily-signature p{color:inherit}
.ud2-paper .ud2-daily-signature-first>:last-child,.ud2-paper .ud2-daily-signature-continuation>:last-child{margin-bottom:0}
.ud2-paper .ud2-daily-signature-following{margin-top:1.15rem;padding-top:1.15rem;border-top:1px solid #d9c6a9}
.ud2-paper .ud2-daily-signature summary{display:block;cursor:pointer;list-style:none}
.ud2-paper .ud2-daily-signature summary::-webkit-details-marker{display:none}
.ud2-paper .ud2-daily-signature summary:focus-visible{outline:2px solid #76576a;outline-offset:5px;border-radius:.25rem}
.ud2-paper .ud2-daily-signature-preview{display:block;line-height:1.75}
.ud2-paper .ud2-daily-signature-open,.ud2-paper .ud2-daily-signature-close{display:inline-block;margin-top:.5rem;color:#654359;font-weight:700;text-decoration:underline;text-underline-offset:.2em}
.ud2-paper .ud2-daily-signature-close,.ud2-paper .ud2-daily-signature-following[open] .ud2-daily-signature-open{display:none}
.ud2-paper .ud2-daily-signature-following[open] .ud2-daily-signature-close{display:inline-block}
.ud2-paper .ud2-daily-signature-continuation{margin-top:.8rem}
`;

function changeWriter(source) {
  const from = 'response=await call(key,system,input,schema,max,...rest);';
  const to = [
    "const yearSystem=m.product==='newyear'?system+'\\n신년운세의 대상 연도는 2027년이다. 그 해를 가리키는 본문과 소제목에서는 올해 대신 2027년을 쓴다. 이미 명시한 연·월, 다른 해를 가리키는 내용, 인용 속 발화는 유지한다.':system;",
    '   response=await call(key,yearSystem,input,schema,max,...rest);'
  ].join('\n');
  return replaceOne(source, from, to);
}

function patch(root) {
  const read = name => fs.readFileSync(path.join(root,name),'utf8');
  const write = (name,data) => fs.writeFileSync(path.join(root,name),data);
  const stories = read(storyFile);
  assert.equal(Object.values(JSON.parse(stories)).flatMap(Object.values).length,26);
  const app = read(appFile);
  assert.equal(sha(app), appHash, 'Only apply after the current operating UI has been composed');
  const updatedApp = changeYearCopy(changeBodyCopy(app));
  const writer = changeWriter(read(writerFile));
  write(appFile,updatedApp);
  write(cssFile,read(cssFile)+css);
  write(writerFile,writer);
  assert.equal(read(storyFile),stories);
  console.log('UNDON_STORY_CARD_YEAR_READY '+JSON.stringify({app:sha(updatedApp),stories:sha(stories),count:26,files:[appFile,cssFile,writerFile]}));
}

function main() {
  const args=process.argv.slice(2);
  if(args[0]==='--patch-only'){patch(args[1]||process.cwd());return;}
  assert.equal(process.env.VERCEL_ENV,'preview','Use a protected Preview for review');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'undon-story-card-'));
  const script=path.join(temp,'base.cjs');
  execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/'+baseRevision+'/'+baseScript,'-o',script],{timeout:30000,stdio:'inherit'});
  execFileSync(process.execPath,[script],{timeout:450000,stdio:'inherit',env:{...process.env,UNDON_PAYAPP_LIVE:'0'}});
  patch(process.cwd());
}
module.exports={changeBodyCopy,changeYearCopy,changeWriter,dailyReadingPresentation,dailySignatureCard,yearWording};
if(require.main===module) main();
