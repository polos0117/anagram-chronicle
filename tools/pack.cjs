#!/usr/bin/env node
/* 그림 묶음 짓기 — GPT 세션(또는 손으로 그리는 쪽)이 쓸 지시문을 한 폴더에(docs/GPT_IMAGE.md).
   node tools/pack.cjs <인물 열쇠 | 원본 이름> [--world fantasy] [--out pack/<열쇠>]
   묶음: <세계>-main-prompt.txt · <세계>-ability-prompt.txt · <세계>-ultimate-prompt.txt · INDEX.md
   pack/ 은 커밋하지 않는다(.gitignore). 지시문은 고치지 않고 그대로 붙인다. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), P = require('./prompt.cjs');
const ROOT = path.join(__dirname, '..'), R = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const [who, ...rest] = process.argv.slice(2), opt = {}; for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];
if (!who) { console.error(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 5).join('\n')); process.exit(2); }
const D = R('characters.json'), ST = R('style.json'), IM = R('img.json'), LK = R('looks.json');
const c = D.characters.find(x => x.id === who || x.source === who || x.given === who);
if (!c) { console.error('모르는 인물: ' + who + ' — 열쇠는 data/characters.json 의 id'); process.exit(2); }
const world = opt.world || 'fantasy', out = path.resolve(opt.out || path.join(ROOT, 'pack', c.id)), key = ST.models[ST.models.default].style_key;
fs.mkdirSync(out, { recursive: true });
const X = (LK.looks[c.id] || {})[world]; if (!X) { console.error(c.id + ' ' + world + ' 외형 설계가 없다(data/looks.json)'); process.exit(2); }
const done = (((IM.img[c.id] || {})[world] || {})[key]) || {}, rows = [];
for (const cut of ['main', 'ability', 'ultimate']) {
  let text = null, why = '';
  try { text = P.build(c.id, world, cut); } catch (e) { why = e.message; }
  if (text) fs.writeFileSync(path.join(out, `${world}-${cut}-prompt.txt`), text + '\n');
  rows.push(`| ${cut} | ${text ? '`' + world + '-' + cut + '-prompt.txt`' : '없음 — ' + why} | ${done[cut] ? '등록됨 `' + done[cut] + '`' : '아직'} |`);
}
const KO = { main: '대표', ability: '능력', ultimate: '궁극기' }, cuts = X.cuts || {};
fs.writeFileSync(path.join(out, 'INDEX.md'), `# ${c.fantasy} · ${c.fantasy_ko} — ${world}

- 인물 열쇠 \`${c.id}\` · 화풍 열쇠 \`${key}\` · 세로 2:3, 1024×1536
- ${X.ko['한 줄']}
- 능력: ${cuts.ability ? cuts.ability.ko : c.ability.name}
- 궁극기: ${cuts.ultimate ? cuts.ultimate.ko : c.ultimate.name}

| 컷 | 지시문 | 등록 |
|---|---|---|
${rows.join('\n')}

차례 · 올리는 법은 docs/GPT_IMAGE.md. 대표(main)를 먼저 그려 사람이 고르고, 능력 · 궁극기는 **고른 대표 그림을 참고 그림으로 붙여서** 그린다.
`);
console.log('→ ' + out + '\n' + rows.join('\n'));
