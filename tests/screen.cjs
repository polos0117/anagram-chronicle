#!/usr/bin/env node
/* 도감 화면 검사 — 카드 서른넷 · 원래 인물이 처음엔 어디에도 안 보이나 · 인물 장 · 이름의 비밀 네 겹 · 세계 보기 · 메카 전환. Run: node tests/screen.cjs */
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert');
const ROOT = path.join(__dirname, '..'), D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'characters.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.route(/githubusercontent|github\.io/, r => r.abort());   /* 그림은 바깥에서 안 받는다 */
  /* 일상컷 — 등록부에 아직 없어도 볼 수 있게, 유비 판타지에 일상컷 셋(2 · 10 · 90)을 얹은 등록부를 화면에 준다 */
  const IMJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'img.json'), 'utf8')), KEY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'style.json'), 'utf8')).models['26'].style_key;
  const slot = (((IMJ.img.layadrel = IMJ.img.layadrel || {}).fantasy = IMJ.img.layadrel.fantasy || {})[KEY] = IMJ.img.layadrel.fantasy[KEY] || {}); slot.main = slot.main || 'x_main.webp';
  for (const n of [10, 90, 2]) slot['casual' + n] = slot['casual' + n] || `layadrel_fantasy_${KEY}_casual${n}.webp`;
  await p.route(/data\/img\.json/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(IMJ) }));
  await p.goto(url); await p.waitForSelector('.card');
  assert.strictEqual(await p.locator('.card').count(), D.characters.length, '카드 수');
  const hidden = async where => { const t = await p.evaluate(() => document.body.innerText + ' ' + document.body.innerHTML); for (const c of D.characters) { assert(!t.includes(c.source), where + ': 원본 이름이 보인다 — ' + c.source); assert(!t.includes(c.hanzi), where + ': 한자 이름이 보인다 — ' + c.hanzi); } for (const w of ['장판', '정군산', '소요진', '번성', '유수구', '적벽', '봉의정', '적토', '성도', '서천', '한중', '이릉', '형주', '하비', '강동', '관도', '동관', '오장원', '와룡', '봉추', '도원']) assert(!t.includes(w), where + ': 원작의 고유명사가 보인다 — ' + w); };
  await hidden('첫 화면');
  await p.locator('.card[data-id="layadrel"]').click(); await p.waitForSelector('dialog[open] .strip');
  assert.deepStrictEqual(await p.locator('.strip button').evaluateAll(b => b.map(x => x.dataset.cut)), Object.keys(slot).filter(k => /^casual\d+$/.test(k)).sort((x, y) => x.slice(6) - y.slice(6)), '일상컷 줄 — 번호 순 · 90 번이 끝');
  await p.locator('.strip [data-cut="casual90"]').click(); assert.strictEqual(await p.locator('dialog').getAttribute('data-cut'), 'casual90', '일상컷 고르기');
  assert.strictEqual(await p.locator('.strip [data-cut="casual90"]').getAttribute('aria-pressed'), 'true'); assert.strictEqual(await p.locator('.strip [data-cut="casual90"]').getAttribute('title'), '직업컷');
  await p.locator('.tabs [data-cut="main"]').click(); assert.strictEqual(await p.locator('dialog').getAttribute('data-cut'), 'main', '대표로 돌아오기'); await hidden('일상컷 줄');
  await p.locator('[data-act="close"]').click();
  await p.locator('.card[data-id="gwin"]').click(); await p.waitForSelector('dialog[open] h2');
  assert.strictEqual(await p.locator('dialog h2').innerText(), 'Gwin Dorwier'); await hidden('인물 장');
  for (let i = 1; i <= 4; i++) { await p.locator('[data-act="next"]').click(); assert.strictEqual(await p.locator('.secret li').count(), i, '비밀 ' + i + ' 겹'); if (i < 4) await hidden('비밀 ' + i + ' 겹'); }
  assert((await p.locator('.secret').innerText()).includes('관우'), '넷째 겹에서 원래 인물'); assert.strictEqual(await p.locator('[data-act="next"]').count(), 0);
  await p.locator('[data-act="lock"]').click(); assert.strictEqual(await p.locator('.secret li').count(), 0, '다시 잠그기'); await hidden('잠근 뒤');
  await p.locator('.rel button').first().click(); assert.notStrictEqual(await p.locator('dialog h2').innerText(), 'Gwin Dorwier', '인연에서 다른 인물로');
  await p.locator('[data-act="close"]').click();
  await p.locator('#world [data-w="mecha"]').click(); assert((await p.locator('.card[data-id="gwin"] .nm').innerText()).includes('AETHER-F'), '메카 호출명'); await hidden('메카');
  await p.locator('#view [data-v="world"]').click(); await p.waitForSelector('.world table'); await hidden('세계 보기');
  assert.strictEqual(await p.locator('.world tr').count() > 40, true, '세계 표');
  await p.locator('[data-act="wsecret"]').click(); assert((await p.locator('.world').innerText()).includes('TOWERING'), '세계 이름의 비밀');
  assert.deepStrictEqual(errs, [], '화면 오류');
  await b.close(); srv.close(); console.log('PASS 도감 화면: 카드 ' + D.characters.length + ' · 숨김 · 일상컷 줄 · 인물 장 · 이름의 비밀 네 겹 · 세계 · 메카');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
