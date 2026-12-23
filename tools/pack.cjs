#!/usr/bin/env node
/* 그림 묶음 — GPT 세션이 쓸 지시문을 한 폴더에(docs/GPT_IMAGE.md). 다른 공방과 같은 여섯 장 방식: 우리 1안 둘 · 우리 2안 둘 · GPT 설계 둘 → 사람이 고른다.
   node tools/pack.cjs build <인물> [--world fantasy|mecha] [--edition 26|25] [--out pack/<열쇠>]    묶음 짓기(<인물> = 원본 이름 · 판타지 이름 · 열쇠)
   node tools/pack.cjs check <인물> <gpt 글> [--other <다른 gpt 글>]        GPT 설계 글 검사 — 「맞음」 일 때만 그린다
   node tools/pack.cjs slots <인물> <gpt 글>                                채운 칸을 JSON 으로(등록 도구가 쓴다)
   묶음: <세계>-prompt.txt(1안) · <세계>-prompt2.txt(2안) · <세계>-free.txt(GPT 설계 주문) · <세계>-ability-prompt.txt · <세계>-ultimate-prompt.txt · INDEX.md
   능력 · 궁극기 글은 **고른 대표의 안**으로 지어진다 — 대표를 올린 뒤 build 를 다시 돌린다. pack/ 은 커밋하지 않는다. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), P = require('./prompt.cjs');
const ROOT = path.join(__dirname, '..'), R = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const BANNED = /\b(girl|child|children|teen|teenage|kid|loli|nude|naked|muscular|chinese|japanese|korean|asian|pagoda|kimono|hanfu|hanzi|kanji|blood|wound|scar|scales)\b/i;
const [cmd, who, ...rest] = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[++i]; else pos.push(rest[i]); }
if (!['build', 'check', 'slots'].includes(cmd) || !who) { console.error(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 7).join('\n')); process.exit(2); }
const D = R('characters.json'), ST = R('style.json'), IM = R('img.json'), LK = R('looks.json');
const c = D.characters.find(x => x.id === who || x.source === who || x.given === who || x.given.toLowerCase() === String(who).toLowerCase());
const way = ((c || {}).path || []).filter(k => k !== c.faction);   /* 거쳐 온 길 — 대표 소속이 주색, 나머지는 점색(사용자 2026-12-23) */
if (!c) { console.error('모르는 인물: ' + who + ' — 열쇠는 data/characters.json 의 id'); process.exit(2); }
const world = opt.world || 'fantasy', X = (LK.looks[c.id] || {})[world];
if (!X) { console.error(c.id + ' ' + world + ' 외형 설계가 없다(data/looks.json)'); process.exit(2); }
const body = f => { const t = fs.readFileSync(f, 'utf8').replace(/\r/g, ''), m = /^SUMMARY:[^\n]*\n\s*\n([\s\S]+)$/.exec(t.trim()); return m ? m[1].trim() : null; };
function checkFree(file, other) {
  const errs = [], b = body(file); if (!b) return ['맨 앞 줄이 `SUMMARY: <한 문장>` 과 빈 줄이 아니다'];
  const s = P.slotsOf(c.id, world, b); if (!s) return ['틀 밖 글이 바뀌었다 — <세계>-free.txt 의 틀을 그대로 두고 [칸] 만 채운다'];
  for (const k of P.SLOTS) { if (!s[k] || /\[[A-Z]+\]/.test(s[k])) errs.push(k + ' 칸이 비었다'); else if (BANNED.test(s[k])) errs.push(k + ' 칸에 쓰지 않는 낱말: ' + BANNED.exec(s[k])[0]); }
  if (s.exposure && !/Intimate areas covered; no corset\.$/.test(s.exposure)) errs.push('exposure 칸은 「Intimate areas covered; no corset.」 로 끝난다');
  const words = t => String(t).split(/\s+/).length; if (words(b) > 900) errs.push('글이 너무 길다(' + words(b) + ' 낱말 — 900 까지)');
  const same = (a, b2) => a && b2 && a.trim().toLowerCase() === b2.trim().toLowerCase(), ours = [X.en, (X.alt || {}).en].filter(Boolean);
  for (const k of ['person', 'hair', 'costume', 'scene', 'pose']) if (ours.some(o => same(o[k], s[k]))) errs.push(k + ' 칸이 우리 안과 같다 — 새로 쓴다');
  if (other) { const o = P.slotsOf(c.id, world, body(other) || ''); if (o) for (const k of ['person', 'hair', 'costume', 'scene', 'pose']) if (same(o[k], s[k])) errs.push(k + ' 칸이 다른 GPT 설계와 같다'); }
  return errs;
}
if (cmd === 'slots') { const s = P.slotsOf(c.id, world, body(pos[0]) || ''); if (!s) { console.error('칸을 못 뽑았다 — check 로 먼저 본다'); process.exit(1); } process.stdout.write(JSON.stringify(s)); process.exit(0); }
if (cmd === 'check') { const e = checkFree(pos[0], opt.other); for (const x of e) console.log('X ' + x); console.log(e.length ? '안 맞음 ' + e.length : '맞음'); process.exit(e.length ? 1 : 0); }
/* build */
const out = path.resolve(opt.out || path.join(ROOT, 'pack', c.id)), key = P.styleOf(opt.edition);   /* 화풍마다 고른 안이 따로다 */
fs.mkdirSync(out, { recursive: true });
const done = (((IM.img[c.id] || {})[world] || {})[key]) || {}, picked = require('../lib/picked.js').own(IM, c.id, world, key), rows = [];
const put = (name, fn) => { try { fs.writeFileSync(path.join(out, name), fn() + '\n'); return '`' + name + '`'; } catch (e) { return '없음 — ' + e.message; } };
rows.push(`| 대표 1 · 2 (우리 1안) | ${put(world + '-prompt.txt', () => P.build(c.id, world, 'main', { design: 'ours1' }))} |`);
rows.push(`| 대표 3 · 4 (우리 2안) | ${put(world + '-prompt2.txt', () => P.build(c.id, world, 'main', { design: 'ours2' }))} |`);
const o1 = X.en, o2 = (X.alt || {}).en, k1 = X.ko, k2 = (X.alt || {}).ko || {};
const MW = world === 'mecha', NAME = MW ? c.mecha : c.fantasy, NAME_KO = MW ? c.mecha_ko : c.fantasy_ko, role = (D.roles.find(r => r.key === c.role) || {}).mecha || '';
const FR = { A: 'A 가벼운 장갑(보디슈트 위에 팔 · 다리 · 어깨 · 등 유닛만)', B: 'B 전신 강화복(목부터 발끝까지 두꺼운 외장, 투구는 벗어서)', C: 'C 파일럿 슈트 + 열린 외골격 프레임' };
const G = MW ? {
  costume: `이 인물의 병과(${role} — ${c.class})가 읽히는 기계 장갑을 새 실루엣으로. 꼴은 셋 가운데서 고른다 — ${Object.values(FR).join(' / ')}. 우리 1안은 ${X.frame || '?'} · 2안은 ${(X.alt || {}).frame || '?'} 꼴이다 — gpt1 · gpt2 는 서로 다른 꼴로, 우리 두 안과 유닛의 모양 · 자리를 다르게. 글자 · 숫자 없는 문장과 표지`,
  exposure: `과감하게(깊은 목선 · 맨 어깨 · 맨 허리 · 슈트와 다리 유닛 사이의 맨 허벅지 가운데 둘 ~ 셋; 전신 강화복이면 가슴 유닛의 깊은 V 로 보이는 안쪽 슈트 · 장갑 사이 허리 옆), 장갑 유닛은 제자리에`,
  scene: '움직이는 자세, 배경은 softly out of focus. SF 메카로만(격납고 · 갑판 · 공장 지대 · 이동 기지 …) — 중세 · 판타지 옷 없음',
  ban: '어린 티를 내는 말 · 알몸 · 근육을 강조하는 말 · 동아시아풍 건물 · 옷 · 글자 · 피와 상처 · 「scales」(저울로 그려진다 — scale-plates · flakes 로) · 거대 로봇 · 실존 캐릭터와 작품 이름',
} : {
  costume: `이 인물의 갈래(${c.class})가 읽히는 옷을 새 실루엣으로: 층 많은 게임 의상(가슴 갑 · 보디스, 비대칭 어깨 갑, 떼어 단 소매, 보석 허리띠와 사슬, 갈라진 치맛자락, 장식 장화, 망토 …). 우리 두 안과 다르게, gpt1 · gpt2 끼리도 다르게`,
  exposure: '과감하게(깊은 목선 · 맨 어깨 · 맨 허리 · 갈라진 치맛자락 가운데 둘 ~ 셋), 갑옷은 제자리에',
  scene: '움직이는 자세, 배경은 softly out of focus. 서양 중세 하이 판타지로만',
  ban: '어린 티를 내는 말 · 알몸 · 근육을 강조하는 말 · 동아시아풍 건물 · 옷 · 글자 · 피와 상처 · 「scales」(저울로 그려진다 — 비늘은 scale-mail · flakes 로) · 실존 캐릭터와 작품 이름',
};
rows.push(`| 대표 5 · 6 (GPT 설계) | ${put(world + '-free.txt', () => `# GPT 설계 주문 — ${NAME} · ${world} · 시트 5 · 6

아래 「틀」 을 그대로 두고 **[칸] 아홉만** 영어로 채운 글 둘(gpt1 · gpt2)을 쓴다 — \`${world}-gpt1.txt\` · \`${world}-gpt2.txt\`. 맨 앞은 \`SUMMARY: <한 문장>\` 과 빈 줄, 그다음 채운 틀.
다 쓰면 그리기 전에 \`node tools/pack.cjs check ${c.id} <gpt1 글> --other <gpt2 글>\`(gpt2 도 같은 식으로) — 「맞음」 일 때만 그린다.

## 지킬 것
- **같은 인물이다** — 누구인지(첫 줄) · 종족 표지 · 무기 · 화풍 · 구도 · 금지는 틀에 박혀 있다. 고치지 않는다.
- **새 사람으로** — [PERSON](나이대 · 얼굴형 · 눈매와 눈색 · 눈썹 · 코 · 입술 · 인상; 몸) · [HAIR](머리 모양 · 머리색 · 머리 장식)는 우리 두 안과 다르게. 눈색 · 머리색은 우리 두 안의 색 갈래를 피하고 gpt1 · gpt2 끼리도 다르게.
- [COSTUME] — ${G.costume}.
- [COLOURS] — 세력 색(${(LK.faction_colours || {})[c.faction] || ''}) 안에서 주색 · 덧색을 새로${way.length ? `, 거쳐 온 세력의 색(${way.map(k => LK.faction_colours[k]).join(' / ')})은 **점색**으로만 — 안감 · 끈 · 보석 · 자수 같은 작은 곳 한두 군데, 주색을 넘지 않게` : ''}. 눈색 · 머리색도 같이 적는다.
- [EXPOSURE] — ${G.exposure}. **「Intimate areas covered; no corset.」 로 끝낸다.**
- [SCENE] · [POSE] · [LIGHT] · [EXPRESSION] — 우리 두 안과 다른 곳 · 다른 순간. ${G.scene}.
- 쓰지 않는 것: ${G.ban}. 글 전체 900 낱말 안.

## 우리 두 안(피한다)
- 1안: ${k1['한 줄'] || ''}
  - 얼굴 ${k1['얼굴'] || ''} / 머리 ${k1['머리'] || ''} / 옷 ${k1['옷'] || ''} / 자세 ${k1['자세'] || ''} / 장면 ${k1['장면'] || ''}
- 2안: ${o2 ? (k2['한 줄'] || '') : '아직 없음'}${o2 ? `
  - 얼굴 ${k2['얼굴'] || ''} / 머리 ${k2['머리'] || ''} / 옷 ${k2['옷'] || ''} / 자세 ${k2['자세'] || ''} / 장면 ${k2['장면'] || ''}` : ''}

## 틀
${P.template(c.id, world)}`)} |`);
const cutRow = cut => `| ${cut === 'ability' ? '능력' : '궁극기'}${picked ? '' : ' (대표를 고른 뒤 build 를 다시 — 지금은 1안 기준)'} | ${put(world + '-' + cut + '-prompt.txt', () => P.build(c.id, world, cut, { style: key }))} |`;
rows.push(cutRow('ability'), cutRow('ultimate'));
const cuts = X.cuts || {};
fs.writeFileSync(path.join(out, 'INDEX.md'), `# ${NAME} · ${NAME_KO} — ${world}

- 인물 열쇠 \`${c.id}\` · 화풍 열쇠 \`${key}\` · 세로 2:3, 1024×1536
- 1안${MW && X.frame ? '(' + FR[X.frame] + ')' : ''}: ${k1['한 줄'] || ''}
- 2안${MW && (X.alt || {}).frame ? '(' + FR[X.alt.frame] + ')' : ''}: ${k2['한 줄'] || '아직 없음'}
- 능력: ${cuts.ability ? cuts.ability.ko : c.ability.name}
- 궁극기: ${cuts.ultimate ? cuts.ultimate.ko : c.ultimate.name}
- 고른 대표: ${picked ? picked.design + (done.main ? ' — `' + done.main + '`' : '') : '아직'}${['ability', 'ultimate'].filter(k => done[k]).map(k => ' · ' + k + ' 등록됨').join('')}

| 무엇 | 지시문 |
|---|---|
${rows.join('\n')}

차례 · 올리는 법은 docs/GPT_IMAGE.md.
`);
console.log('→ ' + out + '\n' + rows.join('\n'));
