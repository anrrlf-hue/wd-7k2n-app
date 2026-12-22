'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const scenesFile = 'src/lib/r37/c36-engine/v11-final/products/extra-scenes.mjs';
const oldStyle = "export const sceneStyle='신내림 받은 예언가가 장면을 보고 말하듯 인물·대화·사건·반전을 자유롭게 펼친다. 본편을 다시 설명하거나 조언으로 끝내지 않는다.';";
const newStyle = "export const sceneStyle='예언가가 점괘 너머에서 다른 삶을 살아가는 고객의 모습을 본 듯 들려준다. 고객이 그 인물의 말과 행동에서 자신을 알아보게 한다.';";
const oldGuide = [
  " '고객과 별개의 허구 인물이 등장하는 독립된 이야기를 창작한다. 이야기의 사건과 결말은 새로 정한다.',",
  " '예언가가 남들보다 먼저 알아차린 사연은, 가장 재미있게 드러나는 순간까지 아껴두어도 좋다.',",
].join('\n');
const newGuide = [
  " '해당 장의 풀이에서 고객이 가장 보고 싶어 할 마음이나 선택 하나를 고른다. 그 사람이 무슨 말을 하고, 상대가 어떻게 반응하며, 그 순간 무엇이 달라지는지 보여준다.',",
  " '다른 삶을 기본으로 삼고, 풀이에 어울리는 편에서는 전생의 다른 이름과 삶을 펼쳐도 좋다. 예언가는 인물을 처음에 알아봐도 되고, 고객이 마지막 행동에서 눈치채게 해도 좋다.',",
  " '상품별 정서는 장면의 분위기에 참고하고, 사건과 결말은 해당 장에서 고른 순간에 맞춘다. 본편의 해답과 확정된 시기, 고객의 실제 정보는 그대로 둔다. 이야기의 사건을 고객의 실제 과거나 새로 확정된 미래처럼 단정하지 않는다. 풀이를 다시 설명하거나 교훈·조언으로 끝내지 않는다.',",
].join('\n');

function replaceOnce(source, current, revised) {
  assert.equal(source.split(current).length, 2, 'Expected one approved writing guideline anchor');
  return source.replace(current, () => revised);
}

function reviseSceneGuidance(source) {
  return replaceOnce(replaceOnce(source, oldStyle, newStyle), oldGuide, newGuide);
}

if (require.main === module) {
  const file = path.resolve(process.argv[2] || '.', scenesFile);
  const source = fs.readFileSync(file, 'utf8');
  const revised = reviseSceneGuidance(source);
  fs.writeFileSync(file, revised);
  console.log(JSON.stringify({changed: scenesFile, sha256: createHash('sha256').update(revised).digest('hex')}));
}

module.exports = {reviseSceneGuidance};
