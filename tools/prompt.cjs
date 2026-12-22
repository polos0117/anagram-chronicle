#!/usr/bin/env node
/* 그림 지시문 짓기 — 외형 설계(data/looks.json) + 화풍(data/style.json)으로.
   node tools/prompt.cjs <인물 열쇠> [fantasy|mecha] [main|ability|ultimate] [--design ours1|ours2] [--edition 26|25]
   대표(main)는 안마다 하나 — ours1(1안 · looks 의 en) · ours2(2안 · looks 의 alt.en) · GPT 설계(tools/pack.cjs 의 주문 틀을 GPT 가 채운 것).
   능력 · 궁극기는 **그 화풍에서 고른 대표의 안**으로 짓는다(data/img.json picked[열쇠][세계][화풍] — lib/picked.js. --edition 이 없으면 기본 화풍) — 고른 대표 그림을 참고 그림으로 넣어 같은 사람으로 그린다(docs/RULES.md 7절). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), R = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const SLOTS = ['person', 'hair', 'costume', 'colours', 'exposure', 'scene', 'pose', 'light', 'expression'];   /* GPT 설계가 채우는 칸 — 종족 표지 · 무기 · 화풍 · 제약은 틀에 박혀 있다 */
const { pickOf } = require('../lib/picked.js');
/* 화풍 열쇠 — 판 이름(26 · 25)이든 열쇠든 */
function styleOf(ed) { const M = R('style.json').models; if (ed == null || ed === '') return M[M.default].style_key; if (M[ed] && M[ed].style_key) return M[ed].style_key; if (Object.values(M).some(m => m && m.style_key === ed)) return ed; throw new Error('모르는 화풍 판: ' + ed); }
function lookOf(id, world, design, style) {
  const X = (R('looks.json').looks[id] || {})[world]; if (!X) throw new Error(id + ' ' + world + ' 외형 설계가 없다');
  if (design == null) { const p = pickOf(R('img.json'), id, world, styleOf(style), styleOf()); design = p ? (p.look ? p : p.design) : 'ours1'; }
  if (design === 'ours1') return { X, L: X.en, design };
  if (design === 'ours2') { if (!X.alt || !X.alt.en) throw new Error(id + ' ' + world + ' 2안(alt)이 없다'); return { X, L: { ...X.en, ...X.alt.en }, design }; }
  if (design && design.look) return { X, L: { ...X.en, ...design.look }, design: design.design };   /* GPT 설계 — 고른 뒤 등록부에 칸이 남는다 */
  throw new Error('모르는 안: ' + JSON.stringify(design));
}
function compose(X, L, cut, world) {
  const ST = R('style.json'), c = cut === 'main' ? null : (X.cuts || {})[cut];
  if (cut !== 'main' && !c) throw new Error('컷 ' + cut + ' 의 장면 글이 없다(looks.json ' + world + '.cuts)');
  const M = world === 'mecha';   /* 메카 — 기계 장갑을 입은 사람(로봇이 아니다). 꼴 셋(A 가벼운 장갑 · B 전신 강화복 · C 슈트 + 외골격)은 costume 글에 들어 있다 */
  const head = `A full-body character image, vertical 2:3 (1024×1536): ${M ? 'an original science-fiction mecha heroine, an adult woman wearing machine armour (a person, not a robot)' : 'an original high-fantasy heroine, an adult woman'} — ${X.who}.${ST.lead ? ' ' + ST.lead : ''}`
    + (c ? '\nThe attached image shows this same woman. Keep her exactly: the same face, hair, ears and other marks of her people, the same ' + (M ? 'machine armour' : 'costume') + ', colours and signature gear. Only the scene, pose, light and expression below are new.' : '');
  return `${head}

1. STYLE
${ST.style}
${ST.face_proportions}

2. CHARACTER
Face — her own: ${L.person}.
Hair: ${L.hair}.
Her people: ${L.race_mark}; her face is fully human.
Expression: ${c ? c.expression : L.expression}.
Anatomy: one head, two arms and two legs, each joined at its natural joint; natural hands with five fingers${ST.anatomy ? '; ' + ST.anatomy : ''}.

3. ${M ? 'MACHINE ARMOUR AND EQUIPMENT — MECHA SCIENCE FICTION' : 'COSTUME AND EQUIPMENT — HIGH FANTASY'}
${M ? 'Armour' : 'Costume'}: ${L.costume}.
${M ? ST.finish_mecha : ST.ornament}
Colours: ${L.colours}.
Signature gear: ${L.weapon}. Full scale: each object whole, drawn once.
Exposure (bold): ${L.exposure}

4. SCENE
Scene: ${c ? c.scene : L.scene}.
Pose: ${c ? c.pose : L.pose}.
Light: ${c ? c.light : L.light}; a clear rim of light along her hair, shoulders and armour.
Composition: her whole figure from the top of her head, ears or headpiece to both feet inside the frame with clear margins, about ${c ? 'two-thirds' : 'four-fifths'} of the image height, the figure sharp and the background softer; camera slightly below chest height with natural perspective.

5. CONSTRAINTS
${M ? (c ? ST.constraints.mecha.replace('One figure only — no second character, no giant robot or creature.', 'One main figure only — any other people are small, distant armoured figures or silhouettes without detail; no giant robot or creature.') : ST.constraints.mecha) : c ? ST.constraints.fantasy.replace('One figure only — no second character or creature.', 'One main figure only — any other people are small, distant background figures or silhouettes without detail; any animal or mount appears only as a shape of light or shadow, never a real creature.') : ST.constraints.fantasy}
Avoid: ${ST.avoid}`;
}
function build(id, world = 'fantasy', cut = 'main', opt = {}) { const { X, L } = lookOf(id, world, opt.design, opt.style); return compose(X, L, cut, world); }
/* GPT 설계 주문의 틀 — 대표 지시문에서 채울 칸만 [칸] 으로 */
function template(id, world = 'fantasy') { const { X } = lookOf(id, world, 'ours1'); return compose(X, { ...X.en, ...Object.fromEntries(SLOTS.map(k => [k, '[' + k.toUpperCase() + ']'])) }, 'main', world).replace('Exposure (bold): [EXPOSURE]', 'Exposure (bold): [EXPOSURE]'); }
/* 채운 글에서 칸을 도로 뽑는다 — 틀 밖 글이 한 글자라도 다르면 null */
function slotsOf(id, world, text) {
  const T = template(id, world), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = T.split(/\[([A-Z]+)\]/), names = []; let rx = '^';
  parts.forEach((p, i) => { if (i % 2) { names.push(p.toLowerCase()); rx += '([\\s\\S]+?)'; } else rx += esc(p); });
  const m = new RegExp(rx + '\\s*$').exec(String(text).replace(/\r/g, '').trim()); if (!m) return null;
  return Object.fromEntries(names.map((n, i) => [n, m[i + 1].trim().replace(/\.$/, n === 'exposure' ? '.' : '')]));
}
module.exports = { build, template, slotsOf, lookOf, styleOf, SLOTS };
if (require.main === module) { const a = process.argv.slice(2), di = a.indexOf('--design'), design = di >= 0 ? a.splice(di, 2)[1] : undefined, ei = a.indexOf('--edition'), style = ei >= 0 ? styleOf(a.splice(ei, 2)[1]) : undefined, [id, world, cut] = a;
  if (!id) { console.error('node tools/prompt.cjs <인물 열쇠> [fantasy|mecha] [main|ability|ultimate] [--design ours1|ours2] [--edition 26|25]'); process.exit(2); }
  process.stdout.write(build(id, world || 'fantasy', cut || 'main', { design, style }) + '\n'); }
