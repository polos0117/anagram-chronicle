#!/usr/bin/env node
/* 일상컷 계획 · 지시문 검사 — tools/casual-plan.cjs · lib/prompt-casual.js.
   표가 찬 인물(data/anagram-casual.json characters · data/casual-own.json cards)마다 두 세계 묶음 열 장 + 90번을 씨앗을 박아 짓고:
   ① 같은 씨앗이면 같은 계획 · 같은 지시문(결정적) ② 묶음 규칙(check) 통과 · 필수 칸(인물 장소 · 노출 갈래 셋 · 숨기 · 인물 사건 · 자유 둘) ③ 지시문에 쓰지 않는 낱말이 없다
   (가드 줄 · Avoid 줄은 빼고 본다 — 그 줄은 막는 말이다) ④ 몸 표지 줄(수인 · 엘프 · 해인 …)과 인간의 「몸은 사람」 줄 ⑤ 표가 빈 인물은 계획기가 「표가 비었다」(끝 코드 3)로 멈춘다.
   등록부는 사본(대표 그림이 두 세계 모두 등록된 것으로)을 쓴다 — 실제 data/img.json 은 그대로. 그림 저장소 쓴 횟수는 읽지 않는다(usage 없음).
   node tests/casual-plan.cjs [열쇠 …] [--seed N] */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert'), cp = require('node:child_process');
const ROOT = path.join(__dirname, '..'), R = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const D = R('characters.json'), BC = R('anagram-casual.json'), OWN = R('casual-own.json'), ST = R('style.json'), KEY = ST.models[ST.models.default].style_key;
const argv = process.argv.slice(2), si = argv.indexOf('--seed'), seed = si >= 0 ? Number(argv[si + 1]) : 11;
const filled = D.characters.map(c => c.id).filter(id => (BC.characters || {})[id] && (OWN.cards || {})[id]);
const keys = argv.filter((x, i) => !x.startsWith('--') && (si < 0 || i !== si + 1)).concat([]);
const want = keys.length ? keys : filled;
/* 등록부 사본 — 모든 인물 두 세계에 대표를 등록한 것으로(고른 안 picked 는 실제 것, 없으면 1안) */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anagram-casual-')), IMGF = path.join(tmp, 'img.json'), real = R('img.json');
const img = { ...real, img: JSON.parse(JSON.stringify(real.img || {})), picked: JSON.parse(JSON.stringify(real.picked || {})) };
for (const c of D.characters) for (const w of ['fantasy', 'mecha']) { const x = ((img.img[c.id] = img.img[c.id] || {})[w] = img.img[c.id][w] || {}); (x[KEY] = x[KEY] || {}).main = `${c.id}_${w}_${KEY}_main.webp`; }
fs.writeFileSync(IMGF, JSON.stringify(img));
process.env.ANAGRAM_IMG_FILE = IMGF;
const C = require(path.join(ROOT, 'tools', 'casual-plan.cjs'));
const BAD = /\b(girls?|child|children|teens?|teenage|kids?|young|muscular|japanese|korean|asian|pagoda|kimono|hanfu|blood|wounds?|scars?|scales)\b/i;
const QUIET = [...new Set([...((BC.banned_filter || {}).fantasy || []), ...((BC.banned_filter || {}).mecha || [])])];
const QUIET_RE = new RegExp('\\b(?:' + QUIET.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')s?\\b', 'i');
const body = p => p.split('\n').filter(l => !/^Avoid: |^Let the place itself carry this world|^Style: /.test(l)).join('\n');   /* Style 줄은 화풍 글(style.json — 「Korean mobile-game」 은 화풍 이름) */
let n = 0;
for (const id of want) {
  const card = C.cardOf(id); assert.deepStrictEqual(card.worlds, ['fantasy', 'mecha'], id + ' 두 세계');
  const human = card.c.human, others = [];
  for (const w of card.worlds) {
    card.world = w;
    const miss = C.missingFor(card, [w]); assert.deepStrictEqual(miss, [], id + ' ' + w + ' 표: ' + miss.join(' / '));
    const slots = Array.from({ length: C.CASUAL_N }, (_, i) => i + 1);
    const a = C.plan(card, slots, [], { seed, usage: {}, others: [...others] }), b = C.plan(card, slots, [], { seed, usage: {}, others: [...others] });
    assert.deepStrictEqual(JSON.stringify(a.cuts), JSON.stringify(b.cuts), id + ' ' + w + ' 같은 씨앗 같은 계획');
    assert.deepStrictEqual(C.check(a.cuts, card, [], others, { size: C.CASUAL_N }), [], id + ' ' + w + ' 묶음 규칙');
    const req = a.required;
    for (const must of ['life:', 'hide:', 'lingerie', 'swimwear', 'roleplay', 'ofree', 'gfree:']) assert(req.includes(must), id + ' ' + w + ' 필수 ' + must + ' — ' + req);
    assert(a.cuts.some(C.isCharEvent), id + ' ' + w + ' 인물 사건');
    assert(!a.cuts.some(C.isCosplay), id + ' ' + w + ' 코스프레 칸은 없다');
    const oc = C.ownCut(card, w, 'bold', (() => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; })());
    assert(oc, id + ' ' + w + ' 90번');
    for (const c of [...a.cuts, oc]) {
      const r1 = C.record(card, w, c), r2 = C.record(card, w, c), p = r1.prompt; n++;
      assert.strictEqual(p, r2.prompt, id + ' ' + w + '#' + c.n + ' 같은 장면 같은 지시문');
      assert.strictEqual(r1.file, `${id}_${w}_${KEY}_casual${c.n}.webp`, '그림 이름');
      assert.strictEqual(r1.ref, `${id}_${w}_${KEY}_main.webp`, '참고 그림');
      const m = BAD.exec(body(p)) || QUIET_RE.exec(body(p)); assert(!m, `${id} ${w}#${c.n} 쓰지 않는 낱말 「${m && m[0]}」`);
      if (human) { assert(/fully human/.test(p), id + ' 인간 — 몸은 사람 줄'); assert(!/^BODY: /m.test(p), id + ' 인간 — BODY 줄 없음'); }
      else { assert(/^(?:BODY: |HIDING AMONG PEOPLE: )/m.test(p), id + ' ' + w + '#' + c.n + ' 몸 표지 줄'); assert(!/fully human/.test(p), id + ' 종족 — 몸은 사람 줄 없음'); }
      if (!c.sfree) assert(/^SIGNATURE ACCESSORY: |^OFF-DUTY GEAR CARE: /m.test(p), id + '#' + c.n + ' 무기 표지');
    }
    others.push(...a.cuts);
  }
}
/* 표가 빈 인물 — 계획기가 멈추고 무엇이 빠졌는지 적는다(끝 코드 3) */
const empty = D.characters.map(c => c.id).find(id => !filled.includes(id));
if (empty) {
  const r = cp.spawnSync('node', [path.join(ROOT, 'tools', 'casual-plan.cjs'), empty, '--world', 'fantasy', '--usage', 'none'], { encoding: 'utf8', env: { ...process.env, ANAGRAM_IMG_FILE: IMGF } });
  assert.strictEqual(r.status, 3, '표 없는 인물은 끝 코드 3 — ' + r.stderr); assert(/표가 비었다/.test(r.stderr), '표 없음 알림');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`PASS 일상컷 계획 · 지시문: ${want.length}명 × 두 세계 · 지시문 ${n}장(씨앗 ${seed}) — 결정적 · 묶음 규칙 · 필수 칸 · 낱말 · 몸 표지` + (filled.length < D.characters.length ? ` · 표 없음 ${D.characters.length - filled.length}명은 멈춤(끝 코드 3)` : ''));
