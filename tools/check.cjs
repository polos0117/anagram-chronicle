#!/usr/bin/env node
/* 인물 표 검사 — 어근 · 메카 이름이 영어 조각의 글자를 하나도 더하거나 빼지 않고 재배열했나 · 어미가 그 세력 표에 있나 ·
   이름끼리 너무 닮지 않았나(편집 거리) · 겹치는 이름 · 이미 있는 작품의 이름. Run: node tools/check.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'characters.json'), 'utf8'));
const sort = s => s.toLowerCase().replace(/[^a-z]/g, '').split('').sort().join('');
const KNOWN = ['gwindor', 'alarielle', 'veyron', 'legolas', 'galadriel', 'elrond', 'aragorn', 'sauron', 'arthas', 'sylvanas', 'geralt', 'daenerys', 'gandalf', 'saruman', 'thrall', 'illidan'];
const dist = (a, b) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
const err = [], warn = [], seen = {};
for (const c of D.characters) {
  const at = c.source + '(' + c.hanzi + ')', want = sort(c.parts.join(''));
  if (sort(c.root) !== want) err.push(at + ' 어근 ' + c.root + ' ≠ ' + c.parts.join(' + ') + ' — 글자가 안 맞는다');
  if (sort(c.mecha) !== want) err.push(at + ' 메카 이름 ' + c.mecha + ' ≠ ' + c.parts.join(' + '));
  if (!(D.suffixes[c.faction] || []).includes(c.suffix)) err.push(at + ' 어미 -' + c.suffix + ' 가 ' + c.faction + ' 어미 표에 없다');
  for (const f of ['fantasy_ko', 'mecha_ko']) if (!/^[가-힣]+$/.test(c[f] || '')) err.push(at + ' ' + f + ' — 한글로 읽는 법이 없다');
  if (c.fantasy !== c.root + c.suffix) err.push(at + ' 판타지 이름은 어근 + 어미');
  if (c.root.toLowerCase() === c.mecha.toLowerCase()) warn.push(at + ' 메카 이름이 어근과 같다');
  if (c.parts.some(p => c.root.toLowerCase().includes(p.toLowerCase()) && p.length > 3)) warn.push(at + ' 어근 ' + c.root + ' 에 조각 낱말이 그대로 보인다');
  if (c.parts.some(p => c.mecha.toLowerCase().includes(p.toLowerCase()) && p.length > 3)) warn.push(at + ' 메카 이름 ' + c.mecha + ' 에 조각 낱말이 그대로 보인다');
  for (const n of [c.fantasy, c.mecha]) { const k = n.toLowerCase(); if (seen[k]) err.push(at + ' 이름 ' + n + ' 이 ' + seen[k] + ' 와 겹친다'); seen[k] = at; if (KNOWN.includes(k)) err.push(at + ' 이름 ' + n + ' 은 이미 있는 작품의 이름'); }
}
const L = D.characters;
for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (const f of ['root', 'mecha']) {
  const a = L[i][f].toLowerCase(), b = L[j][f].toLowerCase(), d = dist(a, b);
  if (d <= 2) warn.push(L[i].source + ' ' + L[i][f] + ' · ' + L[j].source + ' ' + L[j][f] + ' — 닮았다(글자 ' + d + '개 차이)');
}
const by = {}; for (const c of L) for (const p of c.parts) (by[p] = by[p] || []).push(c.source);
for (const p in by) if (by[p].length > 2) warn.push('조각 ' + p + ' 를 ' + by[p].length + '명이 쓴다(' + by[p].join(' · ') + ') — 같은 한자 조각에 다른 영어 낱말을 나눠 준다');
for (const w of warn) console.log('알림 ' + w);
for (const e of err) console.log('오류 ' + e);
console.log((err.length ? 'FAIL' : 'PASS') + ' 인물 ' + L.length + ' · 규칙 1(파자) ' + L.filter(c => c.rule === 1).length + ' · 규칙 2(뜻) ' + L.filter(c => c.rule === 2).length + ' · 오류 ' + err.length + ' · 알림 ' + warn.length);
process.exit(err.length ? 1 : 0);
