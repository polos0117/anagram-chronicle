#!/usr/bin/env node
/* 그림 지시문 짓기 — 외형 설계(data/looks.json) + 화풍(data/style.json)으로.
   node tools/prompt.cjs <인물 열쇠> [fantasy] [main|ability|ultimate]
   main(대표)은 참고 그림 없이, ability · ultimate 는 대표 그림을 참고 그림으로 넣어 같은 사람으로 그린다(docs/RULES.md 7절). */
'use strict';
const path = require('node:path'), R = f => require(path.join(__dirname, '..', 'data', f));
function build(id, world = 'fantasy', cut = 'main') {
  const LK = R('looks.json'), ST = R('style.json'), X = (LK.looks[id] || {})[world];
  if (!X) throw new Error(id + ' ' + world + ' 외형 설계가 없다');
  const L = X.en, c = cut === 'main' ? null : (X.cuts || {})[cut];
  if (cut !== 'main' && !c) throw new Error(id + ' ' + world + ' ' + cut + ' 컷의 장면 글이 없다(looks.json fantasy.cuts)');
  const head = `A full-body character image, vertical 2:3 (1024×1536): an original high-fantasy heroine, an adult woman — ${X.who}.${ST.lead ? ' ' + ST.lead : ''}`
    + (c ? '\nThe attached image shows this same woman. Keep her exactly: the same face, hair, ears and other marks of her people, the same costume, colours and signature gear. Only the scene, pose, light and expression below are new.' : '');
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

3. COSTUME AND EQUIPMENT — HIGH FANTASY
Costume: ${L.costume}.
${ST.ornament}
Colours: ${L.colours}.
Signature gear: ${L.weapon}. Full scale: each object whole, drawn once.
Exposure (bold): ${L.exposure}

4. SCENE
Scene: ${c ? c.scene : L.scene}.
Pose: ${c ? c.pose : L.pose}.
Light: ${c ? c.light : L.light}; a clear rim of light along her hair, shoulders and armour.
Composition: her whole figure from the top of her head, ears or headpiece to both feet inside the frame with clear margins, about ${c ? 'two-thirds' : 'four-fifths'} of the image height, the figure sharp and the background softer; camera slightly below chest height with natural perspective.

5. CONSTRAINTS
${c ? ST.constraints.fantasy.replace('One figure only — no second character or creature.', 'One main figure only — any other people are small, distant background figures or silhouettes without detail; any animal or mount appears only as a shape of light or shadow, never a real creature.') : ST.constraints.fantasy}
Avoid: ${ST.avoid}`;
}
module.exports = { build };
if (require.main === module) { const [id, world, cut] = process.argv.slice(2); if (!id) { console.error('node tools/prompt.cjs <인물 열쇠> [fantasy] [main|ability|ultimate]'); process.exit(2); } process.stdout.write(build(id, world || 'fantasy', cut || 'main') + '\n'); }
