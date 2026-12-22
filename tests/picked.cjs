#!/usr/bin/env node
/* 고른 안 검사 — 화풍마다 따로 저장되고, 그 화풍의 지시문 · 일상컷 카드 · 묶음이 제 안을 읽나(2026-12-22 사용자 「화풍별로 고른 안을 따로 저장하게」).
   저장소를 임시 폴더에 옮겨 놓고 빈 그림 저장소에 대표를 올려 본다 — 실제 등록부 · 그림 저장소는 건드리지 않는다. Run: node tests/picked.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process'), assert = require('node:assert');
const ROOT = path.join(__dirname, '..'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'anagram-picked-')), A = path.join(T, 'anagram-chronicle'), G = path.join(T, 'anagram-chronicle-img');
for (const d of ['data', 'lib', 'tools']) fs.cpSync(path.join(ROOT, d), path.join(A, d), { recursive: true });
fs.mkdirSync(path.join(G, 'img', 'thumb'), { recursive: true }); fs.mkdirSync(path.join(G, 'records'));
const F = path.join(A, 'data', 'img.json'), J = f => JSON.parse(fs.readFileSync(f, 'utf8')), ID = 'dachryn', W = 'fantasy', K = 'kr_game_gloss', K25 = 'kr_game_gloss_25';
const reg0 = J(F); delete reg0.img[ID]; delete reg0.picked[ID]; fs.writeFileSync(F, JSON.stringify(reg0));   /* 이 인물은 아직 아무것도 안 고른 것으로 */
const run = (cmd, a, o = {}) => cp.spawnSync(cmd, a, { cwd: A, encoding: 'utf8', ...o, env: { ...process.env, ...(o.env || {}) } });
const png = path.join(T, 'x.png'); assert.strictEqual(run('python3', ['-c', `from PIL import Image; Image.new('RGB',(64,96),(90,60,40)).save(${JSON.stringify(png)})`]).status, 0);
const reg = a => run('python3', ['tools/register.py', png, '--id', ID, '--world', W, '--model', 'test', ...a]);
const prompt = (cut, ed) => { const r = run('node', ['tools/prompt.cjs', ID, W, cut, ...(ed ? ['--edition', ed] : [])]); assert.strictEqual(r.status, 0, r.stderr); return r.stdout; };
const X = J(path.join(A, 'data', 'looks.json')).looks[ID][W], hair = { ours1: X.en.hair, ours2: X.alt.en.hair };
/* GPT 설계 — 틀의 칸을 채운 글 */
const P = require(path.join(A, 'tools', 'prompt.cjs')), look = Object.fromEntries(P.SLOTS.map(k => [k, X.en[k]])); Object.assign(look, { person: 'an adult woman in her late twenties with a calm square face and grey eyes', hair: 'cropped copper hair under a plain silver band', costume: 'a layered silver coat with a high collar', scene: 'a windy stone bridge at noon', pose: 'walking toward the viewer with one hand raised' });
const free = path.join(T, 'gpt2.txt'); fs.writeFileSync(free, 'SUMMARY: test\n\n' + P.template(ID, W).replace(/\[([A-Z]+)\]/g, (m, k) => look[k.toLowerCase()]) + '\n');
let r;
/* 2.6 은 2안, 2.5 는 GPT 설계 — 서로 덮지 않는다 */
r = reg(['--cut', 'ability', '--edition', '25']); assert.notStrictEqual(r.status, 0, '대표 없이 2.5 능력 컷이 올라갔다');
r = reg(['--cut', 'main', '--design', 'ours2']); assert.strictEqual(r.status, 0, r.stderr);
assert.deepStrictEqual(Object.keys(J(F).picked[ID][W]), [K]); assert.strictEqual(J(F).picked[ID][W][K].design, 'ours2');
assert(prompt('ability', '25').includes(hair.ours2), '2.5 에서 아직 안 골랐으면 2.6 의 안으로');
r = reg(['--cut', 'ability', '--edition', '25']); assert(r.status !== 0 && /2.5 판이면/.test(r.stderr), '2.5 대표 없이 2.5 능력 컷이 올라갔다');
r = reg(['--cut', 'main', '--design', 'gpt2', '--free', free, '--edition', '25', '--head', 'a plain silver band', '--worn', 'a layered silver coat', '--ko', '구릿빛 짧은 머리의 여제']); assert.strictEqual(r.status, 0, r.stderr);
const pk = J(F).picked[ID][W]; assert.strictEqual(pk[K].design, 'ours2', '2.5 를 고르자 2.6 의 안이 바뀌었다'); assert.strictEqual(pk[K25].design, 'gpt2'); assert.strictEqual(pk[K25].look.hair, look.hair); assert.strictEqual(pk[K25].signs.head, 'a plain silver band'); assert.strictEqual(pk[K25].ko, '구릿빛 짧은 머리의 여제');
/* 읽는 쪽 — 지시문 · 등록 기록 · 묶음 · 일상컷 카드 */
assert(prompt('ultimate').includes(hair.ours2) && !prompt('ultimate').includes(look.hair), '2.6 궁극기 지시문'); assert(prompt('ultimate', '25').includes(look.hair) && prompt('ultimate', K25).includes(look.hair), '2.5 궁극기 지시문');
r = reg(['--cut', 'ability', '--edition', '25']); assert.strictEqual(r.status, 0, r.stderr); const rec = J(path.join(G, 'records', ID, `${W}-ability.${K25}.json`)); assert.strictEqual(rec.design, 'gpt2'); assert(rec.prompt.includes(look.hair), '2.5 능력 기록의 지시문');
for (const [ed, want] of [['26', hair.ours2], ['25', look.hair]]) { const o = path.join(T, 'pack' + ed); r = run('node', ['tools/pack.cjs', 'build', ID, '--world', W, '--edition', ed, '--out', o]); assert.strictEqual(r.status, 0, r.stderr); assert(fs.readFileSync(path.join(o, W + '-ability-prompt.txt'), 'utf8').includes(want), ed + ' 묶음의 능력 글'); assert(fs.readFileSync(path.join(o, 'INDEX.md'), 'utf8').includes('고른 대표: ' + (ed === '25' ? 'gpt2' : 'ours2'))); }
const card = st => JSON.parse(run('node', ['-e', `const C=require('./lib/casual-card.js'),w=C.find(C.design({}),'${ID}').worlds.${W};console.log(JSON.stringify([w.design,w.hair,w.head]))`], { env: st ? { ANAGRAM_STYLE: st } : {} }).stdout);
assert.strictEqual(card()[0], 'ours2'); assert.deepStrictEqual(card(K25), ['gpt2', look.hair, 'a plain silver band'], '2.5 일상컷 카드');
/* draw.cjs 가 남긴 기록 — 안이 적혀 있으면 그대로, 없으면 멈춘다 */
const side = { id: ID, world: 'mecha', cut: 'main', style: K25, model: 'test', prompt: 'x' }, sp = png.replace(/\.png$/, '.json');
fs.writeFileSync(sp, JSON.stringify(side)); r = run('python3', ['tools/register.py', png]); assert(r.status !== 0 && /어느 안인지/.test(r.stderr), '안을 모르는 대표가 올라갔다');
fs.writeFileSync(sp, JSON.stringify({ ...side, design: 'ours2' })); r = run('python3', ['tools/register.py', png]); assert.strictEqual(r.status, 0, r.stderr); assert.deepStrictEqual(J(F).picked[ID].mecha, { [K25]: { design: 'ours2' } });
/* 다른 인물의 고른 안은 그대로 */
for (const i in reg0.picked) assert.deepStrictEqual(J(F).picked[i], reg0.picked[i], i + ' 고른 안이 바뀌었다');
fs.rmSync(T, { recursive: true, force: true });
console.log('PASS 고른 안: 화풍마다 따로 저장 · 2.6 과 2.5 가 서로 안 덮음 · 지시문 · 묶음 · 등록 기록 · 일상컷 카드가 제 안을 읽음 · 안 모르는 대표는 멈춤');
