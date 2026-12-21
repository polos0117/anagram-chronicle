#!/usr/bin/env node
/* 컷 정보 — 도감 크게 보기가 보일 일상컷 한 줄(장소 · 옷 · 사건)을 그림 저장소 기록에서 뽑아 data/cut-info.json 에 적는다.
   node tools/cut-info.cjs          (등록 도구 tools/register.py 가 일상컷을 올린 뒤 스스로 돌린다)
   2026-12-21 사용자 「크게보기 할때는 이미지랑 컷정보, 즐겨찾기, 양옆으로 넘기기버튼만 보이게 해줘」.
   자유 설계 칸은 기록 generation.free_ko(한국어 한 줄)를 쓴다 — 없으면 「자유 설계」. 원래 인물의 이름 · 원작 지명은 싣지 않는다(표의 ko 만 쓴다, from 은 안 쓴다). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..'), R = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const IMG = process.env.ANAGRAM_IMG_REPO || path.join(ROOT, '..', 'anagram-chronicle-img'), IM = R('img.json'), A = R('anagram-casual.json'), T = R('casual-tree.json'), T2 = R('casual-tree-v2.json'), OWN = R('casual-own.json'), TX = require(path.join(ROOT, 'lib', 'casual-text.js'));
const ko = {}; const put = (kind, list) => { for (const x of list || []) if (x && x.key && x.ko && !ko[kind + ':' + x.key]) ko[kind + ':' + x.key] = x.ko; };
const walk = (kind, o) => { if (Array.isArray(o)) { put(kind, o); o.forEach(x => walk(kind, x)); } else if (o && typeof o === 'object') for (const k in o) if (typeof o[k] === 'object') walk(kind, o[k]); };
for (const x of A.places.urban_legend || []) ko['place:ul_' + x.key] = x.ko; for (const x of A.places.dream || []) ko['place:dr_' + x.key] = x.ko; for (const w in A.places.world || {}) for (const x of A.places.world[w]) ko['place:wd_' + w + '_' + x.key] = x.ko;
walk('place', T.places); walk('place', T2.places); walk('place', T2.extra_places); put('time', A.times); put('season', A.seasons);
const fam = {}, item = {}; for (const f of T.outfits || []) { fam[f.key] = f.ko; for (const it of f.items || []) item[f.key + ':' + it.key] = it.ko; }
const ev = {}; walk('ev', (TX.CASUAL || {}).events); put('ev', T2.events); for (const id in A.characters) for (const e of A.characters[id].events || []) ev[e.key] = e.ko;
const own = (id, w, key) => { const p = (((A.characters[id] || {}).worlds || {})[w] || {}).places || []; const m = new RegExp('^ow_' + id + '_' + w + '_(.+)$').exec(key || ''); return m ? (p.find(x => x.key === m[1]) || {}).ko : null; };
const out = {};
for (const id in IM.img) for (const w in IM.img[id]) for (const st in IM.img[id][w]) for (const cut in IM.img[id][w][st]) { if (!/^casual\d+$/.test(cut)) continue;
  const f = path.join(IMG, 'records', id, `${w}-${cut}.${st}-ui.json`); if (!fs.existsSync(f)) continue;
  const r = JSON.parse(fs.readFileSync(f, 'utf8')), s = r.scene || {}, g = r.generation || {}, parts = [];
  if (cut === 'casual90') parts.push((((OWN.cards[id] || {}).worlds || {})[w] || {}).job_ko || '직업컷');
  else if (s.sfree) parts.push(g.free_ko || '자유 설계');
  else { parts.push(own(id, w, s.place) || ko['place:' + s.place] || '');
    parts.push(s.cosplay ? '코스프레 — ' + String(s.cosplay.character || '').replace(/\s*\(.*$/, '') + (item[s.ofam + ':' + s.item] ? ' · ' + item[s.ofam + ':' + s.item] : '') : [fam[s.ofam], item[s.ofam + ':' + s.item]].filter(Boolean).join(' — '));
    if (s.event) parts.push(ev[s.event] || ko['ev:' + s.event] || ''); if (s.hide) parts.push('사람 사이에 숨기'); }
  out[IM.img[id][w][st][cut]] = parts.filter(Boolean).join(' · '); }
fs.writeFileSync(path.join(ROOT, 'data', 'cut-info.json'), JSON.stringify({ note: '도감 크게 보기의 일상컷 한 줄 — tools/cut-info.cjs 가 그림 저장소 기록에서 뽑는다(손으로 고치지 않는다)', info: out }, null, 1) + '\n');
console.log('컷 정보 ' + Object.keys(out).length + '장');
if (require.main === module && process.argv.includes('--show')) for (const k in out) console.log(k.replace(/^.*_(casual\d+)\.webp$/, (m, c) => k.split('_')[1] + ' ' + c), '—', out[k]);
