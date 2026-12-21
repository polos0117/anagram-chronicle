#!/usr/bin/env node
/* 일상컷 표 검사 — data/anagram-casual.json characters(인물 장소 · 표지 · 숨기 · 인물 사건) · data/casual-own.json cards(90번 직업컷).
   표가 다 찬 인물만 본다 — 표가 없는 인물은 「표 없음」 으로 이름만 알린다(실패가 아니다, 2026-12-21 본보기 세 명 · 나머지 서른하나는 작업자가 채운다).
   node tests/casual-tables.cjs [열쇠 …]   (안 주면 표가 있는 인물 전부) */
'use strict';
const WEAR = /\bher (?:own |very |long |short |silk |heavy |silver |leather |officer's |racing |flight |field |pilot |rolled |camouflage )*(?:skirts?|sleeves?|jacket|coat|coat tails|cloak|mantle|gown|apron|hood|train|smock|cape(?: panels)?|shawl|boots?|suit|visor|headset|headphones|gauntlets?|pauldron|armou?r|chest plate|circlet|crown|exo\w*|heel jets)\b|\b(?:skirts?|sleeves|jacket) (?:hitched|rolled|flying|gathered|splashed|off)\b|\b(?:black|white|crimson|red|lilac|blonde|silver|blue|green|pink|\w+-red) (?:hair|ponytail|braid)\b|\bponytail\b/i;
const ARMS = /\b(?:her|the) (?:\w+ )?(?:spear|lance|halberd|axe|longbow|bow|rifle|glaive|key-rod|wire-blade|rod of office)\b|\btower shield\b|\b(?:loosed|drawn) (?:\w+ ){0,3}arrow\b|\blongsword\b/i;
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), R = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const D = R('characters.json'), BC = R('anagram-casual.json'), OWN = R('casual-own.json'), T1 = R('casual-tree.json'), T2 = R('casual-tree-v2.json'), LK = R('looks.json');
const WORLDS = ['fantasy', 'mecha'], EVENT_NEED = 5, PLACE_NEED = 4;
/* 쓰지 않는 낱말(AGENTS 「이 공방에서 꼭 지킬 것」) + 그 세계 금지 낱말(표 banned). 홑 scales 는 저울로 그려진다 — scale-flakes · scale-mail 은 된다 */
const BAD = /\b(girls?|child|children|teens?|teenage|kids?|young|muscular|chinese|japanese|korean|asian|pagoda|kimono|hanfu|blood|wounds?|scars?|scales)\b/i;
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BAN = Object.fromEntries(WORLDS.map(w => { const l = [...((BC.banned || {})[w] || []), ...((BC.banned_filter || {})[w] || [])]; return [w, l.length ? new RegExp('\\b(?:' + l.map(esc).join('|') + ')s?\\b', 'i') : /(?!)/]; }));   /* 그 세계 금지 낱말 + 거르는 낱말 */
const TREE = new Set([...(T1.places || []), ...(T2.extra_places || [])].map(p => p.key));
const WD = new Set(Object.entries((BC.places || {}).world || {}).flatMap(([w, l]) => l.map(r => 'wd_' + w + '_' + r.key)));
const UL = new Set([...((BC.places || {}).urban_legend || []).map(r => 'ul_' + r.key), ...((BC.places || {}).dream || []).map(r => 'dr_' + r.key)]);
const KINDS = new Set((T2.event_kinds || []).map(k => k.key)), FRAMES = new Set(Object.keys(T2.frames || {}).filter(k => k !== 'note' && k !== 'detail'));
const EXPRS = new Set(Object.keys(T2.expressions || {})), PRESETS = new Set((T2.presets || []).map(p => p.key)), USES = new Set((T2.prop_uses || []).map(u => u.key));
const argv = process.argv.slice(2), errs = [], ok = [];
const want = argv.length ? argv : D.characters.map(c => c.id).filter(id => (BC.characters || {})[id] || (OWN.cards || {})[id]);
const none = D.characters.map(c => c.id).filter(id => !(BC.characters || {})[id] && !(OWN.cards || {})[id]);
for (const id of want) {
  const c = D.characters.find(x => x.id === id); if (!c) { errs.push(id + ': 인물 표에 없는 열쇠'); continue; }
  const B = (BC.characters || {})[id], O = ((OWN.cards || {})[id] || {}).worlds || {}, at = id + '(' + c.source + ')', human = c.race === 'human', before = errs.length;
  if (!B) { errs.push(at + ': data/anagram-casual.json characters 칸이 없다'); continue; }
  const words = (w, where, s) => { const m = BAD.exec(s || '') || BAN[w].exec(s || ''); if (m) errs.push(`${at} ${where}: 쓰지 않는 낱말 「${m[0]}」`); };
  for (const w of WORLDS) {
    const W = (B.worlds || {})[w] || {}, here = `${at} ${w}`;
    for (const k of ['head', 'worn']) if (!String(W[k] || '').trim()) errs.push(`${here}.${k} 가 없다`); else words(w, w + '.' + k, W[k]);
    for (const k of ['head', 'worn']) if (!String((W.alt || {})[k] || '').trim()) errs.push(`${here}.alt.${k} 가 없다(2안의 것)`); else words(w, w + '.alt.' + k, W.alt[k]);
    if (!human) {
      if (!String(W.traits_label || '').trim()) errs.push(`${here}.traits_label 가 없다(종족 표지 이름)`);
      if (!(W.hide && String(W.hide.conceal || '').trim() && String(W.hide.giveaway || '').trim())) errs.push(`${here}.hide.conceal · giveaway 가 없다`);
      else words(w, w + '.hide', W.hide.conceal + ' ' + W.hide.giveaway);
      if (!((((LK.looks || {})[id] || {})[w] || {}).en || {}).race_mark) errs.push(`${here}: 외형 설계 race_mark 가 없다`);
    }
    const ps = W.places || [], keys = new Set();
    if (ps.length < PLACE_NEED) errs.push(`${here}.places — ${PLACE_NEED} 곳 이상(지금 ${ps.length})`);
    for (const p of ps) {
      if (!/^[a-z][a-z0-9_]*$/.test(p.key || '')) errs.push(`${here} 장소 열쇠 꼴: ${p.key}`);
      if (keys.has(p.key)) errs.push(`${here} 장소 열쇠 겹침: ${p.key}`); keys.add(p.key);
      if (!TREE.has(p.base)) errs.push(`${here} 장소 ${p.key}: base ${p.base} 가 트리 장소가 아니다`);
      if (!/[가-힣]/.test(p.ko || '')) errs.push(`${here} 장소 ${p.key}: ko 가 없다`);
      if (!String(p.en || '').trim() || p.en.split(/\s+/).length > 60) errs.push(`${here} 장소 ${p.key}: en 이 없거나 너무 길다(60 낱말까지)`);
      words(w, '장소 ' + p.key, p.en);
    }
    const ev = (B.events || []).filter(e => (e.worlds || []).includes(w));
    if (ev.length < EVENT_NEED) errs.push(`${here} 인물 사건 ${EVENT_NEED} 개 이상(지금 ${ev.length})`);
    const r = O[w];
    if (!r) errs.push(`${here}: data/casual-own.json 90번 줄이 없다`);
    else {
      for (const k of ['job_ko', 'base', 'place', 'activity', 'preset', 'ofam', 'outfit']) if (!r[k]) errs.push(`${here} 90번 ${k} 가 없다`);
      const okBase = TREE.has(r.base) || WD.has(r.base) || (r.base || '').startsWith('ow_' + id + '_' + w + '_') && keys.has(r.base.slice(('ow_' + id + '_' + w + '_').length));
      if (r.base && !okBase) errs.push(`${here} 90번 base ${r.base} 가 트리 · 세계 목록 · 그 인물 장소가 아니다`);
      if (r.preset && !PRESETS.has(r.preset)) errs.push(`${here} 90번 자세 추천 ${r.preset} 가 없다`);
      if (r.use && !USES.has(r.use)) errs.push(`${here} 90번 소품 동작 ${r.use} 가 없다`);
      for (const l of ['bold', 'moderate', 'low']) if (!((r.outfit || {})[l])) errs.push(`${here} 90번 outfit.${l} 가 없다`);
      for (const k of ['place', 'activity', 'prop']) words(w, '90번 ' + k, r[k]); for (const l in (r.outfit || {})) words(w, '90번 outfit.' + l, r.outfit[l]);
    }
  }
  if (O.fantasy && O.mecha && O.fantasy.preset === O.mecha.preset) errs.push(`${at} 90번 두 세계가 같은 자세 추천(${O.fantasy.preset}) — 세계마다 다르게`);
  const evKeys = new Set();
  for (const e of B.events || []) {
    const here = `${at} 사건 ${e.key}`, ws = e.worlds || [];
    if (!/^[a-z]{2}_[a-z0-9_]+$/.test(e.key || '')) errs.push(`${here}: 열쇠 꼴(두 글자 머리_이름)`);
    if (evKeys.has(e.key)) errs.push(`${here}: 열쇠 겹침`); evKeys.add(e.key);
    if (ws.length !== 1 || !WORLDS.includes(ws[0])) { errs.push(`${here}: worlds 는 세계 하나([fantasy] 또는 [mecha])`); continue; }
    const w = ws[0], own = new Set((((B.worlds || {})[w] || {}).places || []).map(p => p.key));
    if (!KINDS.has(e.kind)) errs.push(`${here}: kind ${e.kind} 가 없다`);
    for (const k of ['ko', 'en', 'from']) if (!String(e[k] || '').trim()) errs.push(`${here}: ${k} 가 없다`);
    if (!(e.exprs || []).length || e.exprs.some(x => !EXPRS.has(x))) errs.push(`${here}: exprs 가 비었거나 없는 표정`);
    if (!(e.frames || []).length || e.frames.some(x => !FRAMES.has(x))) errs.push(`${here}: frames 가 비었거나 없는 구도`);
    if (!(e.places || []).length) errs.push(`${here}: places 가 없다`);
    for (const p of e.places || []) {
      const good = p[0] === '@' ? own.has(p.slice(1)) : (p.startsWith('wd_') ? WD.has(p) && p.startsWith('wd_' + w + '_') : TREE.has(p) || UL.has(p));
      if (!good) errs.push(`${here}: 장소 ${p} 가 없다(@<그 세계 인물 장소> · wd_${w}_* · ul_* · dr_* · 트리 장소)`);
    }
    words(w, '사건 ' + e.key, [e.en, e.world].join(' '));
    /* 옷은 묶음이 따로 고른다 — 사건 글이 그녀의 옷 · 장갑 · 머리색을 못박으면 옷 줄 · 「장갑은 두고 온다」 줄과 부딪힌다(2026-12-21 검수). 사건이 들고 오는 천(a cloak …)은 된다 */
    const g = WEAR.exec(e.en); if (g) errs.push(`${here}: 그녀가 입은 옷 · 장갑 · 머리색을 못박는다 「${g[0]}」`);
    if (e.weapon && !['own', 'item'].includes(e.weapon)) errs.push(`${here}: weapon 은 own | item`);
    const wp = ARMS.exec(e.en); if (wp && !e.weapon) errs.push(`${here}: 무기 「${wp[0]}」 가 나오는데 weapon(own | item) 표시가 없다`);
  }
  if (errs.length === before) ok.push(id);
}
if (none.length && !argv.length) console.log(`알림 표 없음 ${none.length}명 — ${none.join(' · ')}`);
for (const e of errs) console.log('오류 ' + e);
console.log((errs.length ? 'FAIL' : 'PASS') + ` 일상컷 표: ${ok.length}명 통과(${ok.join(' · ') || '-'}) · 오류 ${errs.length}`);
process.exit(errs.length ? 1 : 0);
