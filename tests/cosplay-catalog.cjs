// 실제 목록 전체 검사. 옛 기록 호환 테스트의 가상 modest 자료와 구분한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
let count = 0;
for (const name of ['game-cosplay.json', 'anime-cosplay.json']) {
  const raw = fs.readFileSync(path.join(root, 'data', name), 'utf8');
  const d = JSON.parse(raw);
  for (const g of d.games) for (const c of [g, ...(g.characters || [])]) {
    assert(!Object.hasOwn(c, 'modest'), `${g.key}/${c.name || g.character || ''}: 캐릭터 제한 재도입`);
    if (c.name || g.character && c === g) count++;
  }
  const source = path.join(root, '..', 'game-atelier', 'data', name);
  if (fs.existsSync(source)) assert.equal(raw, fs.readFileSync(source, 'utf8'), name + ' 원본과 사본 불일치');
}
console.log(`PASS 코스튬 목록 ${count}명: 캐릭터 제한 없음 · 원본 동기화`);
