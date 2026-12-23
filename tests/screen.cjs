#!/usr/bin/env node
/* 도감 화면 검사 — 카드 수 · 원래 인물이 처음엔 어디에도 안 보이나 · 인물 장 · 이름의 비밀 네 겹 · 세계 보기 · 메카 전환. Run: node tests/screen.cjs */
'use strict';
const { shows } = require('../tools/source-name.cjs');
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
  const hidden = async where => { const t = await p.evaluate(() => document.body.innerText + ' ' + document.body.innerHTML); for (const c of D.characters) assert.strictEqual(shows(t, c), '', where + ': 원본 이름이 보인다'); for (const w of ['장판', '정군산', '소요진', '번성', '유수구', '적벽', '봉의정', '적토', '성도', '서천', '한중', '이릉', '형주', '하비', '강동', '관도', '동관', '오장원', '와룡', '봉추', '도원', '사수관', '함진영', '광종', '마속']) assert(!t.includes(w), where + ': 원작의 고유명사가 보인다 — ' + w); };
  await hidden('첫 화면');
  /* 모습 — 보고 있는 화풍에서 고른 안의 글(설계표 · 등록부 그대로 견준다) */
  { const LKJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'looks.json'), 'utf8')).looks; let two = 0;
    for (const id in IMJ.picked) for (const w in IMJ.picked[id]) { await p.locator(`#world [data-w="${w}"]`).click(); await p.locator(`.card[data-id="${id}"]`).click(); await p.waitForSelector('dialog#dlg[open]');
      const eds = Object.keys(IMJ.picked[id][w]), X = LKJ[id][w];
      for (const st of eds) { if (eds.length > 1) await p.locator(`.tabs [data-ed="${st}"]`).click(); const k = IMJ.picked[id][w][st], want = k.design === 'ours1' ? X.ko['한 줄'] : k.design === 'ours2' ? X.alt.ko['한 줄'] : k.ko || null;
        const got = await p.evaluate(() => { const t = [...document.querySelectorAll('#dlg dt')].find(e => e.textContent === '모습'); return t ? t.nextElementSibling.textContent : null; }); assert.strictEqual(got, want, id + ' ' + w + ' ' + st + ' 모습 줄'); two++; }
      await p.locator('#dlg [data-act="close"]').click(); }
    assert(two > 0); await p.locator('#world [data-w="fantasy"]').click(); }
  /* 판 나눠 보기(2026-12-23 사용자 「2.5api 와 gpt 세션 작업 이미지를 나눠서 볼 수 있게」) — 그 판의 대표가 있는 인물만 · 그 판의 그림으로 · 인물 장도 그 판부터 */
  { const MD = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'style.json'), 'utf8')).models;
    for (const w of ['fantasy', 'mecha']) { await p.locator(`#world [data-w="${w}"]`).click();
      for (const f of ['26', '25']) { const k = MD[f].style_key, want = D.characters.filter(c => (((IMJ.img[c.id] || {})[w] || {})[k] || {}).main).map(c => c.id).sort(); await p.locator(`#ed [data-f="${f}"]`).click();
        assert.deepStrictEqual((await p.locator('.card').evaluateAll(b => b.map(x => x.dataset.id))).sort(), want, w + ' ' + f + ' 판 목록'); assert.strictEqual(await p.locator(`#ed [data-f="${f}"] small`).innerText(), String(want.length), '판 수');
        await p.locator('.card[data-id="layadrel"]').click(); assert.strictEqual(await p.locator('#dlg').getAttribute('data-ed'), k, '인물 장도 고른 판부터'); await p.locator('#dlg [data-act="close"]').click(); } }
    await p.locator('#world [data-w="fantasy"]').click(); await p.locator('#ed [data-f=""]').click(); assert.strictEqual(await p.locator('.card').count(), D.characters.length, '모두'); }
  /* 거쳐 온 길(2026-12-23 사용자 「대표소속 + 거쳐온 길로」) — 카드는 대표 소속에 한 장, 거쳐 온 세력 끝에는 이름만, 인물 장에 차례로 */
  { const F = Object.fromEntries(D.factions.map(f => [f.key, f.name])), secs = await p.locator('section.faction').evaluateAll(L => L.map(s => ({ name: s.querySelector('h2').firstChild.textContent, cards: [...s.querySelectorAll('.card')].map(x => x.dataset.id), passed: [...s.querySelectorAll('.passed button')].map(x => x.dataset.id) })));
    for (const f of D.factions) { const s = secs.find(x => x.name === f.name); assert(s, '세력 ' + f.name); assert.deepStrictEqual(s.cards, D.characters.filter(c => c.faction === f.key).map(c => c.id), f.name + ' 카드'); assert.deepStrictEqual(s.passed, D.characters.filter(c => c.faction !== f.key && c.path.includes(f.key)).map(c => c.id), f.name + ' 를 거쳐 간 이'); }
    const c = D.characters.find(x => x.source === '장합'); await p.locator('.passed [data-id="' + c.id + '"]').click(); assert.strictEqual(await p.locator('#dlg .way').innerText().then(t => t.replace(/\s+/g, '')), c.path.map(k => F[k]).join('→'), '거쳐 온 깃발'); await hidden('거쳐 온 깃발'); await p.locator('#dlg [data-act="close"]').click(); }
  await p.locator('.card[data-id="layadrel"]').click(); await p.waitForSelector('dialog[open] .strip');
  assert.deepStrictEqual(await p.locator('.strip button').evaluateAll(b => b.map(x => x.dataset.cut)), Object.keys(slot).filter(k => /^casual\d+$/.test(k)).sort((x, y) => x.slice(6) - y.slice(6)), '일상컷 줄 — 번호 순 · 90 번이 끝');
  await p.locator('.strip [data-cut="casual90"]').click(); assert.strictEqual(await p.locator('dialog#dlg').getAttribute('data-cut'), 'casual90', '일상컷 고르기');
  assert.strictEqual(await p.locator('.strip [data-cut="casual90"]').getAttribute('aria-pressed'), 'true'); assert.strictEqual(await p.locator('.strip [data-cut="casual90"]').getAttribute('title'), '직업컷');
  /* 크게 보기 — 그림 · 컷 정보 · 즐겨찾기 · 양옆 넘기기(와 닫기)만 */
  await p.locator('.zoom').click(); await p.waitForSelector('#big[open]');
  assert.deepStrictEqual(await p.locator('#big button').evaluateAll(b => b.map(x => x.dataset.act || 'nav' + x.dataset.vnav)), ['vclose', 'nav-1', 'nav1', 'fav'], '크게 보기 단추');
  assert.strictEqual(await p.locator('#big h2, #big .facts, #big .tabs, #big .strip').count(), 0, '크게 보기엔 설정 · 단추 줄이 없다');
  assert((await p.locator('#big .info b').innerText()).includes('직업컷'), '컷 정보'); assert.strictEqual(await p.locator('#big .nav.n').isDisabled(), true, '마지막 그림에선 다음 단추가 없다');
  await p.locator('#big .nav.p').click(); assert.notStrictEqual(await p.locator('#big').getAttribute('data-cut'), 'casual90', '앞 그림으로');
  const cutNow = await p.locator('#big').getAttribute('data-cut');
  await p.locator('#big [data-act="fav"]').click(); assert.strictEqual(await p.locator('#big [data-act="fav"]').getAttribute('aria-pressed'), 'true', '즐겨찾기 담기');
  const favs = await p.evaluate(() => JSON.parse(localStorage.getItem('atelier_favorites_v1') || '[]')); assert.strictEqual(favs.length, 1); assert.strictEqual(favs[0].a, 'anagram'); assert(favs[0].link.endsWith('#layadrel/fantasy/' + cutNow + '/' + KEY), '즐겨찾기 주소');
  await p.locator('#big [data-act="fav"]').click(); assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('atelier_favorites_v1') || '[]').length), 0, '즐겨찾기 빼기'); await hidden('크게 보기');
  await p.locator('#big [data-act="vclose"]').click(); assert.strictEqual(await p.locator('dialog#dlg').getAttribute('data-cut'), cutNow, '닫으면 인물 장이 보던 그림으로');
  await p.locator('.tabs [data-cut="main"]').click(); assert.strictEqual(await p.locator('dialog#dlg').getAttribute('data-cut'), 'main', '대표로 돌아오기'); await hidden('일상컷 줄');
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
  /* 덮은 화면(폴드5 커버 344폭 — 사용자 2026-12-22) — 옆으로 안 넘침 · 누르는 것 44px 이상 · 닫기와 세계 바꾸기가 아래 막대에 · 긴 글이 안 깨짐 */
  const q = await b.newPage({ viewport: { width: 344, height: 882 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }); q.on('pageerror', e => errs.push(String(e)));
  await q.route(/githubusercontent|github\.io/, r => r.abort()); await q.route(/data\/img\.json/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(IMJ) }));
  await q.route(/data\/characters\.json/, r => { const J = JSON.parse(JSON.stringify(D)), c = J.characters.find(x => x.id === 'gwin'); c.fantasy = 'Gwinandriellemarguerite Dorwierwintersteinhausen'; c.class = (c.class + ' ').repeat(4); c.ability.fantasy = 'x'.repeat(120) + c.ability.fantasy; r.fulfill({ contentType: 'application/json', body: JSON.stringify(J) }); });
  const fits = async at => { const v = await q.evaluate(() => { const d = document.querySelector('dialog[open]'), box = d || document.documentElement; return { over: box.scrollWidth - innerWidth, small: [...(d || document).querySelectorAll('button,a')].filter(e => e.offsetParent).map(e => [e.innerText || e.getAttribute('aria-label'), e.getBoundingClientRect()]).filter(([, r]) => r.width < 44 || r.height < 44).map(x => x[0]) }; });
    assert(v.over <= 0, '덮은 화면 ' + at + ': 옆으로 넘친다 ' + v.over); assert.deepStrictEqual(v.small, [], '덮은 화면 ' + at + ': 44px 보다 작은 단추'); };
  await q.goto(url); await q.waitForSelector('.card'); await fits('목록');
  await q.locator('.card[data-id="gwin"]').click(); await q.waitForSelector('#dlg[open]'); await fits('인물 장(긴 글)');
  const low = await q.evaluate(() => ['[data-act="close"]', '.wsw [data-w="mecha"]'].map(s => document.querySelector('#dlg ' + s).getBoundingClientRect().top)); assert(low.every(y => y > 882 * .8), '닫기 · 세계 바꾸기는 아래 막대에');
  await q.locator('#dlg .wsw [data-w="mecha"]').click(); assert.strictEqual(await q.locator('#dlg h2').innerText(), 'AETHER-F', '인물 장에서 메카로');
  await q.locator('.rel button').first().click(); assert.strictEqual(await q.evaluate(() => document.querySelector('#dlg').scrollTop), 0, '다른 인물로 가면 맨 위부터');
  await q.locator('#dlg [data-act="close"]').click(); await q.locator('#view [data-v="world"]').click(); await q.waitForSelector('.world'); await fits('세계');
  assert.deepStrictEqual(errs, [], '덮은 화면 오류');
  /* 작은 그림 깜빡임(2026-12-23 사용자) — 배포 주소로 열어: 죽은 주소(그림 저장소 Pages)를 두드리지 않고, 다시 그려도 이미 뜬 그림은 같은 요소로 남는다 */
  { const g = await b.newPage({ viewport: { width: 1400, height: 900 } }), dead = [], SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="3"/>'; g.on('pageerror', e => errs.push(String(e)));
    await g.route(/^https:/, r => { const u = new URL(r.request().url()); if (u.host === 'raw.githubusercontent.com') return r.fulfill({ contentType: 'image/svg+xml', body: SVG }); if (u.pathname.startsWith('/anagram-chronicle-img/')) { dead.push(u.pathname); return r.fulfill({ status: 404, body: '' }); }
      const f = path.join(ROOT, u.pathname.replace('/anagram-chronicle/', '') || 'index.html'); return fs.existsSync(f) ? r.fulfill({ contentType: TYPES[path.extname(f)] || 'text/javascript', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
    await g.goto('https://polos0117.github.io/anagram-chronicle/'); await g.locator('.card[data-id="layadrel"]').click(); await g.waitForSelector('#dlg .strip img');
    await g.evaluate(() => document.querySelectorAll('#dlg .strip img').forEach(i => { i.keep = 1; }));
    for (const sel of ['.strip [data-cut="casual2"]', '.tabs [data-cut="ability"]', '[data-act="next"]']) { await g.locator('#dlg ' + sel).click(); assert(await g.evaluate(() => { const L = [...document.querySelectorAll('#dlg .strip img')]; return L.length > 1 && L.every(i => i.keep); }), '작은 그림이 새로 만들어진다(깜빡임) — ' + sel); }
    assert.deepStrictEqual(dead, [], '죽은 그림 주소를 두드린다'); assert.deepStrictEqual(errs, [], '배포 주소 화면 오류'); }
  await b.close(); srv.close(); console.log('PASS 도감 화면: 카드 ' + D.characters.length + ' · 숨김 · 일상컷 줄 · 크게 보기 · 인물 장 · 이름의 비밀 네 겹 · 세계 · 메카 · 덮은 화면 · 판 나눠 보기 · 거쳐 온 길 · 작은 그림 안 깜빡임');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
