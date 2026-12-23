#!/usr/bin/env node
/* 인물 표 검사 — 이름 · 가문명 · 메카 이름이 영어 조각의 글자를 하나도 더하거나 빼지 않고 재배열했나 · 메카는 통칭-형식 기호(기호 세 글자까지) ·
   조각 낱말이 그대로 보이지 않나 · 한글 읽는 법 · 닮은 이름 · 겹치는 이름 · 이미 있는 작품의 이름. Run: node tools/check.cjs */
'use strict';
const { shows: showsName } = require('./source-name.cjs');
const fs = require('node:fs'), path = require('node:path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'characters.json'), 'utf8'));
const sort = s => s.toLowerCase().replace(/[^a-z]/g, '').split('').sort().join('');
const KNOWN = ['gwindor', 'alarielle', 'veyron', 'legolas', 'galadriel', 'elrond', 'aragorn', 'sauron', 'arthas', 'sylvanas', 'geralt', 'daenerys', 'gandalf', 'saruman', 'thrall', 'illidan'];
const dist = (a, b) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
const shows = (name, parts) => parts.some(p => p.length > 3 && name.toLowerCase().replace(/[^a-z]/g, '').includes(p.toLowerCase()));
/* 사용자가 알고 굳힌 이름은 알리지 않는다 — 닮은 이름 한 쌍 · 네 곳이 쓰는 조각(2026-12-23 장보 Aurester · 화웅의 성 Pheniastel) */
const NEAR_OK = [['aurester', 'aurelmer']], PART_OK = { SHINE: 4 };
const err = [], warn = [], seen = {}, FAM = {};
for (const f of D.families) {
  FAM[f.key] = f; const at = '가문 ' + f.hanzi + '(' + f.key + ')';
  if (sort(f.name) !== sort(f.parts.join(''))) err.push(at + ' ' + f.name + ' ≠ ' + f.parts.join(' + '));
  if (shows(f.name, f.parts)) warn.push(at + ' ' + f.name + ' 에 조각 낱말이 그대로 보인다');
  if (!/^[가-힣]+$/.test(f.ko || '')) err.push(at + ' 한글 읽는 법이 없다');
  const k = f.name.toLowerCase(); if (seen[k]) err.push(at + ' 이름 ' + f.name + ' 이 ' + seen[k] + ' 와 겹친다'); seen[k] = at;
}
for (const c of D.characters) {
  const at = c.source + '(' + c.hanzi + ')';
  if (!FAM[c.family]) err.push(at + ' 가문 열쇠 ' + c.family + ' 가 없다');
  if (sort(c.given) !== sort(c.parts.join(''))) err.push(at + ' 이름 ' + c.given + ' ≠ ' + c.parts.join(' + ') + ' — 글자가 안 맞는다');
  if (sort(c.mecha) !== sort(c.mecha_parts.join(''))) err.push(at + ' 메카 이름 ' + c.mecha + ' ≠ ' + c.mecha_parts.join(' + '));
  const m = /^([A-Z]{3,})-([A-Z]{1,3})$/.exec(c.mecha);
  if (!m) err.push(at + ' 메카 이름은 통칭-형식 기호(기호 한~세 글자): ' + c.mecha);
  else if (c.mecha_parts.some(p => p === m[1])) err.push(at + ' 메카 통칭이 조각 낱말 그대로다: ' + m[1]);
  if (shows(c.given, c.parts)) warn.push(at + ' 이름 ' + c.given + ' 에 조각 낱말이 그대로 보인다');
  if (m && shows(m[1], c.mecha_parts)) warn.push(at + ' 메카 통칭 ' + m[1] + ' 에 조각 낱말이 그대로 보인다');
  for (const f of ['given_ko', 'fantasy_ko', 'mecha_ko']) if (!/^[가-힣A-Z ]+$/.test(c[f] || '')) err.push(at + ' ' + f + ' — 한글로 읽는 법이 없다');
  for (const n of [c.given, c.mecha]) { const k = n.toLowerCase(); if (seen[k]) err.push(at + ' 이름 ' + n + ' 이 ' + seen[k] + ' 와 겹친다'); seen[k] = at; if (KNOWN.includes(k)) err.push(at + ' 이름 ' + n + ' 은 이미 있는 작품의 이름'); }
}
const ini = {};
for (const c of D.characters) { (ini[c.initials] = ini[c.initials] || []).push(c.source); if (!c.class) err.push(c.source + ' 클래스가 없다'); if (c.weapon && !D.weapons.some(w => w.key === c.weapon)) err.push(c.source + ' 무기 열쇠 ' + c.weapon + ' 가 무기 표에 없다'); }
/* 인장은 겹쳐도 된다(사용자 2026-12-18 「인장은 그냥 겹쳐도 무시하게」) */
for (const f of D.families) if (!f.motto || !f.motto_ko) err.push('가문 ' + f.hanzi + '(' + f.key + ') 모토가 없다');
for (const [what, list] of [['세력', D.factions], ['무기', D.weapons], ['땅', D.regions.filter(r => !D.factions.some(f => f.name === r.name))]]) for (const x of list) {
  const at = what + ' ' + (x.hanzi || x.source);
  if (sort(x.name) !== sort(x.parts.join(''))) err.push(at + ' ' + x.name + ' ≠ ' + x.parts.join(' + '));
  if (shows(x.name, x.parts)) warn.push(at + ' ' + x.name + ' 에 조각 낱말이 그대로 보인다');
  if (!/^[가-힣]+$/.test(x.ko || '')) err.push(at + ' 한글 읽는 법이 없다');
  const k = x.name.toLowerCase(); if (seen[k]) err.push(at + ' 이름 ' + x.name + ' 이 ' + seen[k] + ' 와 겹친다'); seen[k] = at;
}
const names = [...D.factions.filter(f => f.capital).map(f => ['도읍 ' + f.hanzi, f.capital.name]), ...D.races.filter(r => r.name).map(r => ['종족 ' + r.ko, r.name]), ...D.characters.filter(c => c.epithet).map(c => [c.source + ' 이명', c.epithet.name]), ...D.factions.map(f => ['세력 ' + f.hanzi, f.name]), ...D.weapons.map(w => ['무기 ' + w.source, w.name]), ...D.characters.map(c => [c.source, c.given]), ...D.families.map(f => ['가문 ' + f.hanzi, f.name])];
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
  const d = dist(names[i][1].toLowerCase(), names[j][1].toLowerCase());
  if (d <= 2 && Math.min(names[i][1].length, names[j][1].length) > 4 && !NEAR_OK.some(p => p.includes(names[i][1].toLowerCase()) && p.includes(names[j][1].toLowerCase()))) warn.push(names[i].join(' ') + ' · ' + names[j].join(' ') + ' — 닮았다(글자 ' + d + '개 차이)');
}
const by = {}; for (const c of D.characters) for (const p of c.parts) (by[p] = by[p] || []).push(c.source);
for (const f of D.families) for (const p of f.parts) (by[p] = by[p] || []).push('가문 ' + f.hanzi);
for (const c of D.characters) if (c.epithet) for (const p of c.epithet.parts) (by[p] = by[p] || []).push(c.source + ' 이명');
for (const f of D.factions) for (const p of f.parts) (by[p] = by[p] || []).push('세력 ' + f.hanzi);
for (const f of D.factions) if (f.capital) for (const p of f.capital.parts) (by[p] = by[p] || []).push('도읍 ' + f.capital.hanzi);
for (const r of D.races) if (r.parts) for (const p of r.parts) (by[p] = by[p] || []).push('종족 ' + r.ko);
for (const w of D.weapons) for (const p of w.parts) (by[p] = by[p] || []).push('무기 ' + w.source);
for (const p in by) by[p] = [...new Set(by[p])];   /* 같은 성씨의 갈래는 조각을 나눠 쓴다 */
for (const p in by) if (by[p].length > (PART_OK[p] || 3))   /* 세 곳까지(docs/RULES.md 「세 곳 넘게 쓰면 알린다」 — 2026-12-21 문서와 맞춤) */ warn.push('조각 ' + p + ' 를 ' + by[p].length + '곳이 쓴다(' + by[p].join(' · ') + ')');
/* 이명(자) · 무기 설명 */
for (const c of D.characters) { const e = c.epithet; if (!e) { if (c.courtesy) err.push(c.source + ' 자가 있는데 이명이 없다'); continue; }
  const at = c.source + ' 이명';
  if (sort(e.name) !== sort(e.parts.join(''))) err.push(at + ' ' + e.name + ' ≠ ' + e.parts.join(' + '));
  if (shows(e.name, e.parts)) warn.push(at + ' ' + e.name + ' 에 조각 낱말이 그대로 보인다');
  if (!/^[가-힣]+$/.test(e.ko || '')) err.push(at + ' 한글 읽는 법이 없다');
  const k = e.name.toLowerCase(); if (seen[k]) err.push(at + ' ' + e.name + ' 이 ' + seen[k] + ' 와 겹친다'); seen[k] = at;
}
for (const c of D.characters) if (!c.weapon) err.push(c.source + ' 무기가 없다');
for (const w of D.weapons) if (!w.fantasy || !w.mecha) err.push('무기 ' + w.name + ' 설명이 없다');
/* 도읍 · 종족 이름 · 역사 */
for (const [what, x] of [...D.factions.map(f => ['도읍 ' + f.hanzi, f.capital]), ...D.races.map(r => ['종족 ' + r.ko, r])]) {
  if (!x || !x.name) { err.push(what + ' 이름이 없다'); continue; }
  if (sort(x.name) !== sort(x.parts.join(''))) err.push(what + ' ' + x.name + ' ≠ ' + x.parts.join(' + '));
  if (shows(x.name, x.parts)) warn.push(what + ' ' + x.name + ' 에 조각 낱말이 그대로 보인다');
  const k = x.name.toLowerCase(); if (seen[k]) err.push(what + ' ' + x.name + ' 이 ' + seen[k] + ' 와 겹친다'); seen[k] = what;
}
{ const src = new Set(D.characters.map(c => c.source)); for (const h of D.history) for (const w of h.who) if (!src.has(w)) err.push('역사 ' + h.n + ' ' + h.name + ': ' + w + ' 가 인물 표에 없다'); }
/* 능력 · 궁극기 · 관계 */
{ const src = new Set(D.characters.map(c => c.source)), ult = {}, deg = {};
  for (const c of D.characters) { for (const k of ['ability', 'ultimate']) for (const f of ['name', 'fantasy', 'mecha']) if (!(c[k] || {})[f]) err.push(c.source + ' ' + k + '.' + f + ' 가 없다');
    const u = (c.ultimate || {}).source; if (u) { if (ult[u]) err.push(c.source + ' 궁극기 일화 ' + u + ' 가 ' + ult[u] + ' 와 겹친다'); ult[u] = c.source; } }
  for (const r of D.relations) { for (const x of [r.a, r.b]) { if (!src.has(x)) err.push('관계 ' + r.a + ' — ' + r.b + ': ' + x + ' 가 인물 표에 없다'); deg[x] = (deg[x] || 0) + 1; } if (!D.relation_kinds[r.kind]) err.push('관계 갈래 ' + r.kind + ' 가 없다'); }
  for (const x of src) if (!deg[x]) warn.push(x + ' 관계가 하나도 없다'); }
/* 거쳐 온 길 — 있으면 두 곳 이상 · 세력 표에 있는 곳만 · 겹침 없이 · 대표 소속이 들어 있어야(2026-12-23) */
for (const c of D.characters) { if (!D.factions.some(f => f.key === c.faction)) err.push(c.source + ' 세력 ' + c.faction + ' 가 없다'); const p = c.path || []; if (!p.length) continue;
  if (p.length < 2 || new Set(p).size !== p.length || !p.includes(c.faction) || p.some(k => !D.factions.some(f => f.key === k))) err.push(c.source + ' 거쳐 온 길이 어긋났다: ' + p.join(' > ')); }
/* 세계 편 — 땅 · 종족 · 결 · 갈래 */
for (const r of D.regions) { if (sort(r.name) !== sort(r.parts.join(''))) err.push('땅 ' + r.hanzi + ' ' + r.name + ' ≠ ' + r.parts.join(' + ')); if (!D.races.some(x => x.key === r.race)) err.push('땅 ' + r.hanzi + ' 종족 ' + r.race + ' 가 없다'); }
for (const c of D.characters) {
  if (!D.regions.some(r => r.key === c.home)) err.push(c.source + ' 본적 ' + c.home + ' 가 땅 표에 없다');
  if (!D.roles.some(r => r.key === c.role)) err.push(c.source + ' 갈래 ' + c.role + ' 가 없다');
  for (const p of c.parts) if (!D.part_element[p]) err.push(c.source + ' 조각 ' + p + ' 의 결이 없다(PART_ELEMENT)');
  if (!c.elements.length) err.push(c.source + ' 결이 없다');
}
/* 외형 설계(data/looks.json) — 있는 인물만: 열쇠가 인물 표에 있나 · 글 칸이 다 있나 */
{ let LK = null; try { LK = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'looks.json'), 'utf8')); } catch (e) {}
  /* 외형 설계를 아직 안 쓴 인물 — looks.json 의 pending 에 열쇠를 적은 이만 봐준다. 설계를 쓰면 pending 에서 빼고, 그림은 설계가 있어야 등록된다 */
  const PEND = (LK || {}).pending || [], DC = D.characters.filter(c => !PEND.includes(c.id));
  { const IMP = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'img.json'), 'utf8')).img || {}; for (const id of PEND) { if (!D.characters.some(c => c.id === id)) err.push('설계 대기 ' + id + ' 가 인물 표에 없다'); if ((LK.looks || {})[id]) err.push('설계 대기 ' + id + ' 의 외형 설계가 있다 — pending 에서 뺀다'); if (IMP[id]) err.push('설계 대기 ' + id + ' 의 그림이 등록돼 있다'); } }
  if (LK) { for (const f of D.factions) if (!(LK.faction_colours || {})[f.key]) err.push('세력 ' + f.name + ' 의 색(faction_colours)이 없다');
    for (const c of DC) if (!LK.looks[c.id] || !LK.looks[c.id].fantasy) err.push(c.source + ' 판타지 외형 설계가 없다'); for (const c of DC) if (c.race === 'beastkin' && !(LK.beast || {})[c.id]) err.push(c.source + ' 수인인데 짐승이 안 정해졌다'); for (const c of DC) { const al = (((LK.looks[c.id] || {}).fantasy || {}).alt || {}).en; if (!al) err.push(c.source + ' 판타지 2안(alt)이 없다'); else for (const k of ['person', 'hair', 'costume', 'colours', 'exposure', 'scene', 'pose', 'light', 'expression']) if (!al[k]) err.push(c.source + ' 2안 en.' + k + ' 가 없다'); }
    for (const c of DC) for (const k of ['ability', 'ultimate']) if (!(((LK.looks[c.id] || {}).fantasy || {}).cuts || {})[k]) err.push(c.source + ' 판타지 ' + k + ' 컷의 장면 글이 없다');
    /* 메카 — 있으면 본다(2026-12-21): 칸 · 2안 · 장면 글 · 꼴 셋(A · B · C)이 1안 · 2안에 고르게, 한 인물의 두 안은 다른 꼴 */
    const MK = DC.filter(c => (LK.looks[c.id] || {}).mecha), fr = { 1: {}, 2: {} };
    for (const c of MK) { const X = LK.looks[c.id].mecha, al = X.alt || {};
      for (const k of ['person', 'hair', 'race_mark', 'costume', 'colours', 'weapon', 'pose', 'scene', 'light', 'expression', 'exposure']) if (!(X.en || {})[k]) err.push(c.source + ' 메카 en.' + k + ' 가 없다');
      for (const k of ['person', 'hair', 'costume', 'colours', 'exposure', 'scene', 'pose', 'light', 'expression']) if (!(al.en || {})[k]) err.push(c.source + ' 메카 2안 en.' + k + ' 가 없다');
      if (!X.who || !X.ko || !al.ko) err.push(c.source + ' 메카 who · ko 가 없다');
      for (const k of ['ability', 'ultimate']) for (const f of ['ko', 'scene', 'pose', 'light', 'expression']) if (!((X.cuts || {})[k] || {})[f]) err.push(c.source + ' 메카 ' + k + ' 컷 ' + f + ' 가 없다');
      if (!/^[ABC]$/.test(X.frame || '') || !/^[ABC]$/.test(al.frame || '') || X.frame === al.frame) err.push(c.source + ' 메카 꼴(frame)이 없거나 두 안이 같다');
      fr[1][X.frame] = (fr[1][X.frame] || 0) + 1; fr[2][al.frame] = (fr[2][al.frame] || 0) + 1;
      for (const e of [X.en, al.en]) for (const k in (e || {})) { const m = /\b(girl|child|children|teen|teenage|kid|young|muscular|chinese|japanese|korean|asian|pagoda|kimono|hanfu|blood|wound|scar|scales)\b/i.exec(e[k]); if (m) err.push(c.source + ' 메카 ' + k + ' 에 쓰지 않는 낱말: ' + m[0]); } }
    if (MK.length && MK.length !== DC.length) warn.push('메카 외형 설계가 ' + MK.length + '명만 있다');
    if (MK.length === DC.length) for (const n of [1, 2]) { const v = 'ABC'.split('').map(k => fr[n][k] || 0); if (Math.max(...v) - Math.min(...v) > 2) err.push('메카 ' + n + '안의 꼴이 고르지 않다: A ' + v[0] + ' · B ' + v[1] + ' · C ' + v[2]); } }
  if (LK) for (const id in LK.looks) { if (!D.characters.some(c => c.id === id)) err.push('외형 ' + id + ' 가 인물 표에 없다');
    for (const w in LK.looks[id]) for (const k of ['person', 'hair', 'race_mark', 'costume', 'colours', 'weapon', 'pose', 'scene', 'light', 'expression']) if (!((LK.looks[id][w].en || {})[k])) err.push('외형 ' + id + ' ' + w + ' en.' + k + ' 가 없다'); } }
/* 그림 등록부(data/img.json) — 열쇠가 인물 표 · 화풍 표에 있나 */
{ let IM = null, ST = null; try { IM = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'img.json'), 'utf8')); ST = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'style.json'), 'utf8')); } catch (e) {}
  if (IM && ST) { const keys = Object.values(ST.models).filter(v => v && v.style_key).map(v => v.style_key);
    for (const id in IM.img) { if (!D.characters.some(c => c.id === id)) err.push('등록부 ' + id + ' 가 인물 표에 없다');
      for (const w in IM.img[id]) for (const st in IM.img[id][w]) if (IM.img[id][w][st].main) { const p = ((((IM.picked || {})[id] || {})[w]) || {})[st];   /* 고른 안은 화풍마다 따로(2026-12-22) */
        if (!p) err.push('등록부 ' + id + ' ' + w + ' ' + st + ' 대표가 있는데 고른 안(picked)이 없다'); else if (!/^(ours[12]|gpt[12])$/.test(p.design || '') || (/^gpt/.test(p.design) && !p.look)) err.push('등록부 ' + id + ' ' + w + ' ' + st + ' 고른 안이 온전하지 않다(design · GPT 설계는 look)'); else if (/^gpt/.test(p.design) && !p.ko) warn.push('등록부 ' + id + ' ' + w + ' ' + st + ' GPT 설계인데 도감 「모습」 한 줄(ko)이 없다 — 그 줄이 비어 보인다'); else if (p.ko && D.characters.some(x => showsName(p.ko, x))) err.push('등록부 ' + id + ' ' + w + ' ' + st + ' 모습 한 줄에 원래 인물 이름이 보인다'); }
      for (const w in IM.img[id]) for (const st in IM.img[id][w]) { if (!keys.includes(st)) err.push('등록부 ' + id + ' ' + w + ' 화풍 열쇠 ' + st + ' 가 화풍 표에 없다'); for (const c in IM.img[id][w][st]) if (IM.img[id][w][st][c] !== `${id}_${w}_${st}_${c}.webp`) err.push('등록부 ' + id + ' ' + c + ' 파일 이름이 규칙과 다르다'); } } } }
/* 능력 · 궁극기 글 — 고를 수 있는 안(고른 뒤면 그 안) 모두에 있는 옷 · 머리만 말한다(2026-12-21 검수: 1안의 긴 옷자락 · 망토가 박혀 2안과 어긋났다) */
{ const LKJ = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'looks.json'), 'utf8')).looks, PK = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'img.json'), 'utf8')).picked || {};
  for (const id in LKJ) for (const w in LKJ[id]) { const X = LKJ[id][w], ps = Object.values((PK[id] || {})[w] || {}), two = [X.en, { ...X.en, ...((X.alt || {}).en || {}) }];
    const looks = (!ps.length ? two : ps.map(p => p.look ? { ...X.en, ...p.look } : two[p.design === 'ours2' ? 1 : 0])).map(l => [l.hair, l.costume, l.race_mark].join(' ').toLowerCase());
    for (const c in X.cuts || {}) for (const m of X.cuts[c].pose.toLowerCase().matchAll(/\bher (?:[\w-]+,? (?:and )?){0,4}?(half-cape|cape|cloak|mantle|train|gown|coat|sleeves|skirts?|skirt panels|ponytail|topknot|braid|veil)\b/g)) if (looks.some(l => !l.includes(m[1]))) err.push(id + ' ' + w + ' ' + c + ' 자세 글의 「' + m[1] + '」 가 고를 수 있는 안에 없다'); } }
/* 컷 정보 — 등록된 일상컷마다 도감 크게 보기의 한 줄이 있나(node tools/cut-info.cjs 가 쓴다) */
{ let CI = {}; try { CI = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'cut-info.json'), 'utf8')).info || {}; } catch (e) {}
  let IMJ = {}; try { IMJ = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'img.json'), 'utf8')).img || {}; } catch (e) {}
  for (const id in IMJ) for (const w in IMJ[id]) for (const st in IMJ[id][w]) for (const c in IMJ[id][w][st]) if (/^casual\d+$/.test(c) && !CI[IMJ[id][w][st][c]]) err.push(id + ' ' + w + ' ' + c + ' 컷 정보가 없다 — node tools/cut-info.cjs');
  for (const k in CI) for (const ch of D.characters) { const nm = showsName(CI[k], ch); if (nm) err.push('컷 정보 ' + k + ' 에 원래 인물 이름 「' + nm + '」 이 보인다 — ' + CI[k]); } }
/* 이름 규칙이 제대로 가리나 — 보통 낱말은 놔두고 진짜 이름은 잡는다 */
{ const at = (t, n) => !!showsName(t, D.characters.find(c => c.source === n));
  for (const [t, n, w] of [['수영 클럽 장비실 · 동탄룩', '장비', 0], ['음향 장비를 손보는 개조 차고', '장비', 0], ['사수 장비 정비실', '장비', 0], ['스케이트 끈을 조인다', '조인', 0], ['방금 조인 이음매', '조인', 0], ['장비실에서 만난 장비', '장비', 1], ['장비의 복숭아밭', '장비', 1], ['관우 · 장비 · 마초', '장비', 1], ['장소에게 묻는다', '장소', 1], ['조조네 다락', '조조', 1], ['張飛', '장비', 1]])
    if (at(t, n) !== !!w) err.push('이름 규칙(tools/source-name.cjs) — 「' + t + '」 에서 ' + n + (w ? ' 을 못 잡는다' : ' 을 이름으로 잘못 잡는다')); }
const PENDN = (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'looks.json'), 'utf8')).pending || []).length;
/* 알림 · 오류는 모두 모은 뒤 요약 바로 앞에 한꺼번에 — 위에서 찍으면 그 뒤에 쌓인 오류가 안 보인다(2026-12-22) */
for (const w of warn) console.log('알림 ' + w);
for (const e of err) console.log('오류 ' + e);
console.log((err.length ? 'FAIL' : 'PASS') + ' 세력 ' + D.factions.length + ' · 무기 ' + D.weapons.length + ' · 가문 ' + D.families.length + ' · 인물 ' + D.characters.length + (PENDN ? ' (외형 설계 대기 ' + PENDN + ')' : '') + ' · 오류 ' + err.length + ' · 알림 ' + warn.length);
process.exit(err.length ? 1 : 0);
