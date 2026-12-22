/* 고른 안 — 등록부 data/img.json picked[인물 열쇠][세계][화풍 열쇠] = { design, look?, signs? }(2026-12-22 사용자 「도구가 화풍별로 고른 안을 따로 저장하게 고쳐줘」).
   화풍(2.6 kr_game_gloss · 2.5 kr_game_gloss_25)마다 다른 안을 고를 수 있다 — 관우 판타지는 2.6 이 1안, 2.5 가 GPT 설계 2.
   그 화풍에서 아직 고르지 않았으면 기본 화풍의 안으로(다른 화풍으로 같은 사람을 그려 보는 경우), 그것도 없으면 null(= 1안).
   읽는 쪽은 모두 이것을 쓴다: tools/prompt.cjs · pack.cjs · draw.cjs · lib/casual-card.js. 쓰는 쪽은 tools/register.py. */
'use strict';
const own = (img, id, world, style) => ((((img || {}).picked || {})[id] || {})[world] || {})[style] || null;
module.exports = { own, pickOf: (img, id, world, style, def) => own(img, id, world, style || def) || own(img, id, world, def) };
