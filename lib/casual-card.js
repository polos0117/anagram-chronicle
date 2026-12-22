/* 일상컷 카드 — 이 저장소의 표(data/characters.json · looks.json · style.json · img.json · anagram-casual.json)를
   일상컷 조립기(lib/prompt-casual.js)가 읽는 꼴 하나로 묶는다. 신수 공방 lib/prompt-bestiary.js 가 조립기에 주던 것(STYLE_KEY · STYLES · WORLDS · find ·
   STYLE_CASUAL · AVOID_TAIL · 고른 안의 머리 · 색)을 이 저장소 표에서 짓는다(2026-12-21 — 다른 공방의 일상컷 장치를 옮기며).
   - 세계는 둘(fantasy · mecha). 두 세계 모두 종족 표지가 그대로다(수인의 귀 · 꼬리, 엘프 귀, 가시 일족의 잎, 해인의 지느러미 귀, 용인의 뿔) —
     신수 공방의 전승(lore) 세계처럼 BODY 줄이 늘 붙고, 동시에 다른 다섯 세계처럼 머리 장식 · 무기 장신구 · 입는 장비 표지 줄도 붙는다. 인간(Almort)은 표지가 없다.
   - 고른 안: data/img.json picked[열쇠][세계][화풍 열쇠](lib/picked.js — 화풍마다 따로) — ours1(looks en) · ours2(alt.en 덮어쓰기) · gpt1 · gpt2(등록부 look 칸). 없으면 1안.
   - 화풍 열쇠: style.json models — 기본(26) kr_game_gloss, 2.5 는 kr_game_gloss_25. ANAGRAM_STYLE=<열쇠> 로 2.5 판 세계 그림 · 이름으로 짠다. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), { pickOf } = require('./picked.js');
const ROOT = path.join(__dirname, '..');
const readData = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const env = k => (typeof process !== 'undefined' && process.env && process.env[k]) || '';
const ST = readData('style.json'), MODELS = ST.models || {};
const STYLES = Object.keys(MODELS).filter(k => MODELS[k] && MODELS[k].style_key).map(k => MODELS[k].style_key);
const STYLE_KEY = MODELS[MODELS.default].style_key;
const ENV_STYLE = env('ANAGRAM_STYLE');
if (ENV_STYLE && !STYLES.includes(ENV_STYLE)) throw new Error('ANAGRAM_STYLE 이 화풍 열쇠가 아니다: ' + ENV_STYLE);
const STYLE = ENV_STYLE || STYLE_KEY;
const WORLDS = ['fantasy', 'mecha'];
const bare = s => String(s || '').trim().replace(/[.;,\s]+$/, '');
/* 일상컷 Style 줄 — 세계 그림과 같은 화풍 글(style.json style). 얼굴 줄은 참고 그림이 정하므로 넣지 않는다 */
const STYLE_CASUAL = String(ST.style || '').replace(/\s*\n\s*/g, ' ').trim();
/* Avoid 끝 — 화풍 글의 avoid. 「modern material, machinery」 는 판타지 세계 그림의 말이라 메카에서는 뺀다 */
const AVOID = {
  fantasy: bare(ST.avoid),
  mecha: bare(String(ST.avoid || '').replace(/,?\s*modern material,?\s*machinery\.?/, '')),
};
const WORLD_EN = { fantasy: 'high-fantasy', mecha: 'science-fiction mecha' };

function designOf(world) { return { en: WORLD_EN[world] || world }; }
/* 고른 안의 외형 글(prompt.cjs lookOf 와 같은 규칙 — 등록부 picked) */
function chosen(looks, img, id, world) {
  const X = ((looks.looks || {})[id] || {})[world]; if (!X) return null;
  const p = pickOf(img, id, world, STYLE, STYLE_KEY), design = p ? p.design : 'ours1';
  let L = X.en;
  if (design === 'ours2' && X.alt && X.alt.en) L = { ...X.en, ...X.alt.en };
  else if (p && p.look) L = { ...X.en, ...p.look };
  /* 머리 장식 · 입는 장비의 이름 — 안마다 다르다(2026-12-21 검수: 1안 이름이 2안 · GPT 설계에도 실렸다). ours1 = 표의 head · worn, ours2 = 표의 alt, GPT 설계 = 등록부 picked.signs(없으면 이름 없이) */
  return { X, L, design, signs: (p && p.signs) || null };
}
/* 한 인물 카드(조립기 card) — key · intro · race · worlds.<세계>.{head, weapon, worn, traits, traits_label, colours, hair, design} */
function makeCard(D, looks, casual, img, id) {
  const c = (D.characters || []).find(x => x.id === id); if (!c) return null;
  const own = ((casual || {}).characters || {})[id] || {}, worlds = {};
  for (const w of WORLDS) {
    const ch = chosen(looks, img, id, w); if (!ch) continue;
    const O = (own.worlds || {})[w] || {}, human = c.race === 'human', S = ch.design === 'ours1' ? O : ch.design === 'ours2' ? O.alt || {} : ch.signs || {};
    worlds[w] = {
      intro: bare(ch.X.who), design: ch.design, hair: bare(ch.L.hair), colours: bare(ch.L.colours),
      weapon: bare(ch.L.weapon || ch.X.en.weapon), head: bare(S.head), worn: bare(S.worn),
      traits: human ? '' : bare(String(ch.L.race_mark || ch.X.en.race_mark).replace(/\bscales\b/g, 'scale-flakes')),   /* 홑 scales 는 저울로 그려진다 — 일상컷 글에선 scale-flakes */
      traits_label: human ? '' : bare(O.traits_label),
    };
  }
  return { key: id, source: c.source, race: c.race, human: c.race === 'human', faction: c.faction, home: c.home, role: c.role, worlds };
}
/* 조립기 · 계획기가 같이 쓰는 묶음 — 표를 한 번 읽어 카드 목록을 짓는다. img · casual 은 검사가 바꿔 넣을 수 있다 */
function design({ img, casual } = {}) {
  const D = readData('characters.json'), looks = readData('looks.json');
  img = img || readData('img.json'); casual = casual || readData('anagram-casual.json');
  return { worlds: { fantasy: designOf('fantasy'), mecha: designOf('mecha') }, characters: D.characters.map(c => makeCard(D, looks, casual, img, c.id)).filter(Boolean) };
}
function find(Dz, key) { return ((Dz && Dz.characters) || []).find(c => c.key === key) || null; }
module.exports = { STYLE_KEY, STYLE, STYLES, WORLDS, STYLE_CASUAL, AVOID, design, find, chosen, bare };
