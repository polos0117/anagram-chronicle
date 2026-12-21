#!/usr/bin/env node
/* 일상컷 묶음 계획 — 한 인물의 한 세계(fantasy · mecha) 일상컷 열한 장을 서로 겹치지 않게 한 번에 짠다.
   2026-12-21 신수 공방 tools/casual-plan.cjs(도시 공방 계획기를 신수 꼴로 옮긴 것 — 반복 줄이기 다섯 단계 · 뒤 3/4 고정형 · 「시키지 않은 소품은 막지 않는다」 까지 그 공방 main 그대로)를
   이 저장소 꼴로 옮겼다(사용자 「일상컷은 기존 다른 공방처럼 여러장 따로 그리는걸로」 → 「일상컷 진행해줘」). 바꾼 것만:
   - 짤 수 있는 세계 = 사용자가 고른 대표 그림이 등록된 세계(data/img.json img.<열쇠>.<세계>.<화풍>.main) — 그 그림이 참고 그림이다. 고른 안은 picked.
   - 장소는 섞은 풀 — 이 저장소 장소(data/anagram-casual.json: 인물 장소 ow_<열쇠>_<세계>_* · 밤거리 ul_* · 꿈 dr_* · 세계 목록 wd_<세계>_* — lib/prompt-casual.js atelierTree)
     ∪ 일반 장소(버전1 트리 places · 버전2 extra_places — World 줄이 그 세계로 입힌다).
   - 세계마다 열한 장(신수 공방과 같다) — 필수 다섯: 인물 장소 컷(lifeMust — 인물 고유 장소 ow_* 에서) · 란제리풍 · 수영복 · 역할극 · 게임 / 애니 코스프레 / 보통 넷(상황 노출은 늘 이 가운데 한 장) / 자유 설계 둘(옷 자유 · 갈래 자유).
     코스프레 칸(2026-12-21 사용자 「코스프레칸 넣어줘」 — 첫 판엔 표가 없어 뺐었다): 표 data/game-cosplay.json · data/anime-cosplay.json · lib/cosplay-outfits.js 는 신수 공방 사본(원본 game-atelier — 고치지 않는다).
     빼는 목록은 두지 않는다(사용자 「1번은 안빼도 돼. 관리하기 힘들어.」 — 삼국지 바탕 작품 · 동아시아 전통 옷 차림도 표 그대로). 코스프레 칸의 글만 거르는 낱말(banned_filter)에 걸리지 않는다(cosWorldOk — 그 세계 banned 만 본다).
   - 인물 고유 장소(2026-12-21 사용자 「인물 고유 장소가 더 자주 나오게 해줘」): 인물 장소 필수 칸은 고유 장소(ow_<열쇠>_<세계>_*)에서만(맞는 곳이 하나도 없을 때만 세계 목록으로) ·
     다른 칸도 묶음에 고유 장소가 OWN_PLACE_WANT 곳이 찰 때까지 OWN_PLACE_RATE 확률로 고유 장소 먼저(ownPick).
   - 사람 사이에 숨기 · 인물 사건(characters.<열쇠>.events — 세계마다 EVENT_NEED 이상) · 표지(signize — 무기 장신구 자리 · 입는 장비 디테일 worn) · 90번 직업컷(data/casual-own.json) 은 신수 공방 그대로.
     두 세계 모두 종족 표지가 남으니 등 덮는 옷(back_cover)은 꼬리 · 날개가 있는 인물의 두 세계 모두에서 안 쓴다(신수 공방 전승 세계 규칙).
   - 기록 · 이름: 그림 저장소(../anagram-chronicle-img) records/<열쇠>/<세계>-casualN.<화풍>-ui.json · img/<열쇠>_<세계>_<화풍>_casualN.webp(세 컷과 같은 이름 규칙, 등록은 tools/register.py --plan).
   - 첫 일상컷 — 그림 저장소에 일상컷 기록이 아직 하나도 없으면(세 컷 기록만 있으면) 쓴 횟수 0 으로 짠다(신수 공방은 멈춘다 — 그 공방엔 첫 묶음 때 이미 기록이 있었다).

     node tools/casual-plan.cjs <인물> --world <세계>|all [--fresh] [--slots 1,2,3] [--records <그림 저장소>/records/<열쇠>] [--seed N] [--out <폴더>] [--usage <폴더>|none]
     node tools/casual-plan.cjs <인물> --world <세계> --check <기록 폴더> [--from N]   # 올리기 전
     node tools/casual-plan.cjs <인물> --world <세계> --lower 3=moderate[,90=low] --plan <계획 폴더>   # 막힌 칸 노출만 한 단계 낮춰 다시 씀
     node tools/casual-plan.cjs <인물> --world <세계> --rebuild all|3,4 --plan <계획 폴더>   # 장면 그대로 지시문만 지금 조립기로
     node tools/casual-plan.cjs --submit <채운 자유 설계 글> [--out <제출본>]   # 자유 설계 칸 — 그림 모델에 보낼 글(설계 주문 줄을 뺀 것)
   --out 폴더엔 칸마다 <세계>-casualN-prompt.txt · <세계>-casualN.<화풍>-ui.json(기록 바탕) · plan.json · outfit-catalog.md(자유 설계 칸이 가리키는 옷 목록).
   <인물> = 열쇠(layadrel) · 원본 이름(유비) · 판타지 이름(Layadrel).
   검사용: ANAGRAM_IMG_FILE(등록부 사본) · ANAGRAM_CASUAL_FILE · ANAGRAM_OWN_FILE · ANAGRAM_IMG_REPO 환경 변수로 표를 바꿔 읽는다(tests/casual-plan.cjs). */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), os = require('node:os');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const readEnv = (env, f) => JSON.parse(process.env[env] ? fs.readFileSync(process.env[env], 'utf8') : read(f));
const P = require(path.join(ROOT, 'lib', 'prompt-casual.js')), T = require(path.join(ROOT, 'lib', 'casual-text.js'));
const CT = globalThis.AtelierCasualTree, C2 = globalThis.AtelierCasualTreeV2;
const BC = readEnv('ANAGRAM_CASUAL_FILE', 'data/anagram-casual.json');
const IMG_FILE = process.env.ANAGRAM_IMG_FILE || path.join(ROOT, 'data', 'img.json'), IMG = () => JSON.parse(fs.readFileSync(IMG_FILE, 'utf8'));
/* 카드 묶음(lib/casual-card.js) — 인물 · 외형(고른 안) · 이 저장소 표지 칸 */
const D = require(path.join(ROOT, 'lib', 'casual-card.js')).design({ img: IMG(), casual: BC });
/* 작품 코스프레 — 표 · 옷 후보 모듈은 신수 공방 사본(2026-12-21) */
const CO = require(path.join(ROOT, 'lib', 'cosplay-outfits.js'));   /* 신수 공방 사본(원본 game-atelier) */
const tree = JSON.parse(read('data/casual-tree.json')), tree2raw = JSON.parse(read('data/casual-tree-v2.json'));
const PROPS = JSON.parse(read('data/world-props.json'));   /* 세계 소품 사전(city 에서 옮김 — 메카 · 솔라펑크 더함) */
const T2 = C2.make(P.atelierTree(tree2raw, tree, BC, D), tree), STYLE = P.STYLE;
/* tree2 는 신수 장소 · 인물 사건을 붙인 표(T2.v2) — 순간 · 사건 · 소품의 places 에 신수 장소 별칭이 들어 있다. 날 표(tree2raw)를 행으로 넘기면 공용 모듈 memo 가 별칭 없는 장소 목록을 먼저 외워 계획과 --check 가 어긋난다(2026-12-05) */
const tree2 = T2.v2;
/* 일상컷 열한 장(2026-11-30 사용자 「갈래나 의상 등의 늘은거에 비해 일상컷 수가 적으니 최대 생성 이미지수를 한장씩 더」 — 필수 다섯 · 보통 넷 · 자유 설계 둘, 자유 설계는 10 · 11번).
   전엔 열 장(2026-11-20 「포켓몬도 11장 까지 만드니까 그렇게 늘려도 되고」 — 보통 셋), 일곱(2026-11-11), 여섯(11-09), 다섯.
   옛 판 묶음은 열 장 그대로(casualSize — OLD_SIZE_STYLES 의 화풍: 2026-11-30 까지 그린 · 짠 묶음은 모두 이 화풍들이다, 기본 화풍 새 판 kr_drawn_rim_dewy_r2 엔 그날 일상컷 기록 · 계획이 하나도 없었다).
   열 장 묶음을 열한 장으로 채워 넣지 않는다 — 옛 판 칸 갈래는 KINDS_OLD */
const CASUAL_N = 11, CASUAL_N_OLD = 10, RECENT_N = 8;   /* 신수 공방과 같다(2026-12-21 코스프레 칸을 넣어 열 장 → 열한 장) */
const OLD_SIZE_STYLES = [];   /* 옛 판 묶음이 없다(열 장 판으로 그린 일상컷이 없다) — 늘 열한 장 */
const casualSize = style => OLD_SIZE_STYLES.includes(style) ? CASUAL_N_OLD : CASUAL_N;
/* 생활 장면 먼저 고를 비율 — 필수 · 보통 칸이 생활 장면 쪽을 먼저 볼 확률(나머지는 일반 장소 먼저). 생활 장면 컷(lifeMust)은 늘 생활 장면 */
const LIFE_FIRST = 0.5;
/* 인물 고유 장소(data/anagram-casual.json characters.<열쇠>.worlds.<세계>.places → 장소 열쇠 ow_<열쇠>_<세계>_*, 2026-12-21 사용자 「인물 고유 장소가 더 자주 나오게 해줘」):
   - 인물 장소 필수 칸(life)은 고유 장소에서만 고른다 — 그 칸의 다른 규칙(숨기 · 철 · 때 · 자세 추천이 남은 곳)에 맞는 고유 장소가 하나도 없을 때만 세계 목록 · 밤거리 · 꿈으로 물러난다.
     쓴 횟수 무게(lean)는 그 인물의 고유 장소 다섯 사이에서 돈다(다른 인물은 그 장소를 못 쓴다).
   - 그 밖의 칸(노출 갈래 · 코스프레 · 보통 · 숨기)도 묶음에 고유 장소가 OWN_PLACE_WANT 곳 미만이면 OWN_PLACE_RATE 확률로 고유 장소 먼저(전엔 사건 @장소로 올 때만).
     한 묶음에 같은 장소는 두 번 없다(taken) — 고유 장소도 */
const OWN_PLACE_RATE = 0.7, OWN_PLACE_WANT = 2;
const isOwnPlace = (card, p) => String(p || '').startsWith('ow_' + card.key + '_' + (card.world || '') + '_');
/* 도시 사건 장소 먼저(2026-11-29 사용자 「도시쪽 고유사건 비율 높여줘」) — 도시 사건(events[].types)은 그 도시 생활 장면 장소(places)에만 걸려 묶음 넷에 하나꼴로만 붙었다.
   세계 묶음에 아직 그 장소가 없으면 생활 장면 · 보통 칸이 CITY_EVENT_PLACE 확률로 그 장소에서 고른다(사건 고르기 eventize 는 첫 도시 사건을 조금 먼저) */
const CITY_EVENT_PLACE = 0.8;
/* 장소 갈래 무게(2026-12-13 진단 — 시뮬 2,160 장면에 길거리(street) 갈래가 21%, 다음 갈래의 두 배라 배경이 골목 · 거리로 몰렸다). 일반 장소 · 세계 목록 · 전승 장소 모두 base 갈래로 본다 */
const GROUP_WEIGHT = { street: 0.5 };
/* ══ 보이는 꼴 · 보조 축 · 쏠림 상한(2026-12-17 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 — 다섯 단계 가운데 2 · 3단계).
   표 data/anagram-casual.json similar_places(그려 놓으면 같은 곳인 장소 묶음) · variety(판 version · 자세 꼴 열쇠 similar_presets · 쏠림 상한 caps · 보조 축 aux).
   새로 짜는 컷에 판(vary)을 적고, 묶음 규칙(check)은 판이 적힌 컷에만 새 규칙을 본다 — 옛 계획 · 옛 기록은 그대로 통과한다.
   - 한 묶음 안에서 같은 장소 묶음 · 같은 자세 꼴은 두 번 없다(같은 장소 · 같은 추천 두 번 없음을 넓힌 것). 쓴 횟수 무게도 열쇠와 함께 묶음 · 꼴의 다른 식구가 쓴 횟수를 본다.
   - 쏠림 상한 — 묶음 장면 컷에서 서기 · 받침 없음 · 눈높이 카메라 · 카메라 보기 · 머리 = 몸 방향이 상한에 차면 보통 컷이 그 꼴을 고를 무게를 깎는다(caps.weight). 필수 칸(신수 장소 · 노출 갈래 · 코스프레 · 숨기)은 안 깎는다.
   - 보조 축(빛 방향 · 깊이 · 화면 자리 · 시점 · 날씨 · 작은 순간) — 되는 컷엔 늘 고른다(auxize). 막히면(셋째 판까지 다 버림) 넷째 판(loose)이 묶음 규칙만 풀고 짠다(varyLoose) */
const VAR = BC.variety || {}, VARY = Number(VAR.version) || 0;
const SIMILAR = ((BC.similar_places || {}).groups) || {};
const SIBS = new Map();
/* 그 세계에서 그 장소와 그려 놓으면 같은 곳(묶음 worlds 가 있으면 그 세계에서만) */
function placeSibs(place, world) {
  const k = world + '|' + place;
  if (!SIBS.has(k)) { const s = new Set(); for (const g of Object.values(SIMILAR)) { if (!g || !Array.isArray(g.places) || (g.worlds && !g.worlds.includes(world)) || !g.places.includes(place)) continue; g.places.forEach(x => { if (x !== place) s.add(x); }); } SIBS.set(k, s); }
  return SIBS.get(k);
}
const looksSame = (a, b, world) => !!a && !!b && a !== b && placeSibs(a, world).has(b);
/* 자세 꼴 열쇠 — 표 variety.similar_presets: fields 차례로, hands 는 두 손의 자리(zone — 소품은 prop) 짝(좌우 무관), 나머지는 표의 값 묶기(없으면 값 그대로, '*' 는 그 밖 모두) */
const SHAPE_RULE = VAR.similar_presets || null;
const handZone = k => k === 'prop' ? 'prop' : (((tree2.hands || []).find(h => h.key === k) || {}).zone || k || '');
function shapeKey(p) {
  if (!SHAPE_RULE || !p) return '';
  return (SHAPE_RULE.fields || []).map(f => {
    if (f === 'hands') return [handZone(p.right), handZone(p.left)].sort().join('/');
    const v = p[f] || '', m = SHAPE_RULE[f];
    return m && typeof m === 'object' ? (v in m ? m[v] : '*' in m ? (v ? m['*'] : '') : v) : v;
  }).join('|');
}
const SHAPE_OF = new Map(), SHAPE_MEMBERS = new Map();
for (const p of tree2.presets || []) { const s = shapeKey(p); SHAPE_OF.set(p.key, s); if (s) SHAPE_MEMBERS.set(s, [...(SHAPE_MEMBERS.get(s) || []), p.key]); }
const shapeOfCut = c => !c ? '' : c.staging ? shapeKey(c) : (c.preset && SHAPE_OF.get(c.preset)) || '';   /* 방향형 컷(staging)은 다시 뽑은 몸 방향 · 카메라 · 시선으로(2026-12-17 4단계) */
/* 쏠림 — 표 variety.caps 의 열쇠마다 그 컷이 그 꼴인가 */
const postureFam = k => ((tree2.postures || []).find(x => x.key === k) || {}).family || '';
const BIAS = { stand: c => postureFam(c.posture) === 'stand', support_none: c => c.support === 'none', camera_eye: c => c.camera === 'eye', gaze_camera: c => c.gaze === 'camera', head_with_body: c => c.head === 'with_body' };
const CAPS = Object.entries(VAR.caps || {}).filter(([k, n]) => BIAS[k] && Number.isFinite(n)), CAP_W = Number((VAR.caps || {}).weight) || 0.2;
/* 그 묶음 · 그 칸에서 아직 쓸 수 있는 장소 · 자세 추천(판이 있는 새 묶음만) — 비슷한 장소 · 같은 꼴은 후보에서 먼저 거르고,
   쏠림 상한은 무게로(상한이 찬 꼴마다 CAP_W 를 곱한다 — 처음엔 막았더니 필수 칸이 상한 다섯을 다 채운 묶음에서 보통 칸이
   「앉아서 · 받침 · 낮은 카메라 · 딴 데 보기 · 고개 기울임」 을 한꺼번에 찾느라 둘째 판 400 번을 다 버려 계획이 두 배 반 느려졌다). exempt 는 필수 칸 — 무게를 반만(제곱근) 깎는다(막지 않으니 필수 칸이 이긴다) */
function varyRoom(card, done, exempt) {
  const world = card.world || '', sc = done.filter(c => c && !c.sfree), taken = sc.map(c => c.place).filter(Boolean);
  const shapes = new Set(sc.map(shapeOfCut).filter(Boolean)), presets = new Set(sc.map(c => c.preset).filter(Boolean));
  const full = CAPS.filter(([k, most]) => sc.filter(BIAS[k]).length >= most).map(([k]) => BIAS[k]), cw = exempt ? Math.sqrt(CAP_W) : CAP_W;
  return { place: p => !taken.some(q => looksSame(p, q, world)), preset: p => presets.has(p.key) || !shapes.has(SHAPE_OF.get(p.key)),
    weight: p => full.reduce((w, f) => f(p) ? w * cw : w, 1) };
}
/* 쓴 횟수 무게 — 묶음 · 꼴의 다른 식구가 쓴 횟수(열쇠 자기 횟수는 원래 무게가 본다). 식구가 안 썼으면 1, 썼으면 작아진다 */
const sibPlaceW = (U, p, world) => { let n = 0; placeSibs(p, world).forEach(q => { n += (U.place || {})[q] || 0; }); return n ? Math.sqrt(wOf(n) / WEIGHT_UNUSED) : 1; };
const sibShapeW = (U, k) => { let n = 0; for (const q of SHAPE_MEMBERS.get(SHAPE_OF.get(k)) || []) if (q !== k) n += (U.preset || {})[q] || 0; return n ? Math.sqrt(wOf(n) / WEIGHT_UNUSED) : 1; };

const EXPOSE_TYPES = ['lingerie', 'swimwear', 'roleplay'];   /* 노출 갈래 — 셋 다 필수(2026-11-20, 전엔 세계마다 하나씩 돌려 가며) */
/* 묶음 칸 차례 — 생활 장면 컷(먼저) · 노출 갈래 셋 · 게임 코스프레 · 보통 넷(2026-11-30, 전엔 셋 — 옛 판 KINDS_OLD) · 옷 자유 · 갈래 자유 */
const KINDS = ['life', ...EXPOSE_TYPES, 'cosplay', 'plain', 'plain', 'plain', 'plain', 'ofree', 'gfree'], SCENE_N = KINDS.filter(k => k !== 'ofree' && k !== 'gfree').length;
const KINDS_OLD = ['life', ...EXPOSE_TYPES, 'cosplay', 'plain', 'plain', 'plain', 'ofree', 'gfree'];
const kindsOf = size => size === CASUAL_N_OLD ? KINDS_OLD : KINDS;
const FAR = ['full_body', 'environmental'], NEAR = ['waist_up', 'chest_up', 'face_close'];   /* 2026-11-23 허리 위도 가까운 컷(사용자 「클로즈업을 가슴 위 아니면 허리 위까지해서 같이 묶는」) — 얼굴 클로즈업 여섯에 몰려 쉿 · 브이가 자주 나왔다 */
const FRAMES = Object.keys(tree2.frames).filter(k => k !== 'note' && k !== 'detail');
/* 일상컷 표정 후보 — 일상컷에 어색한 것은 계획기가 고르지 않는다(사용자 2026-11-03 「표정 관련 문구가 과하게」 · 「다 해줘」):
   웃는 입에 무표정한 눈 · 지루함 · 졸림 · 지침 · 짜증 · 시큰둥 · 눈을 질끈 감은 웃음. 생성기에서 손으로 고르는 것은 그대로 된다 */
/* 2026-11-03 「일상컷쪽이 더 그래」 — 빼는 목록 대신 고르는 목록으로. GPT 세션의 image_gen 은 결연함을 노려봄으로, 으쓱 · 장난을 한쪽 눈썹 + 비웃음으로,
   크게 웃음을 벌린 입으로, 호기심을 치켜든 눈썹으로, 관능을 반쯤 감은 눈으로 키웠다. 일상컷은 은은한 표정 열일곱에서만 */
const EXPR_CASUAL = ['calm', 'soft_smile', 'gentle', 'amused', 'pensive', 'wistful', 'nostalgic', 'confident', 'proud', 'focused', 'half_smile', 'candid', 'relieved',
  'wink', 'sensual', 'serious', 'curious', 'lip_bite', 'heavy_lidded', 'knowing_smirk', 'pout', 'pout_kiss'];   /* 같은 날 사용자 「윙크, 관능, 진지, 호기심 정도는 일상컷에 넣어줘」 */
/* 입술 내밀기(눈 뜨고 · 눈 감고, 2026-12-09 사용자 「포즈에 입술내밀기(눈뜨고,감고), 볼에 손가락 하나 귀엽게 찌르기, 손하트 …」) — 그 표정을 적은 추천(입술 내밀기 · 볼 콕 · 꽃받침)에서만 고른다.
   기질 반응이 표정 줄을 대신하므로 이 표정인 컷은 반응을 안 붙인다(temperCuts) */
const EXPR_PRESET_ONLY = ['pout', 'pout_kiss'];
/* 입술 깨물기 · 나른한 눈 · 비웃는 미소(2026-11-27 사용자 「도발적이고 뇌쇄적인 포즈나 의상」 → 「1~4다 넣어주고」)는 도발적인 옷(옷 특징 allure — 란제리 · 수영복 · 목욕 · 저녁 · 화보 · 드레이프 · 역할극)에서만 */
const EXPR_ALLURE = ['lip_bite', 'heavy_lidded', 'knowing_smirk'];
/* 사건 컷에서 안 쓰는 표정 — 눈을 질끈 감은 웃음 (2026-11-30 사용자 「소리내어 웃는 · 눈 감김 이 표정 다시 들어갔네? 표정 기괴해서 뺐던거 같은데」 — 눈을 질끈 감은 웃음은 사건 컷에서도 뺀다) */
const EXPR_EVENT_SKIP = ['laughing'];
const EXPR_SKIP = Object.keys(tree2.expressions || {}).filter(k => !EXPR_CASUAL.includes(k));
const EXPRS = EXPR_CASUAL.filter(k => (tree2.expressions || {})[k]);
/* 시대는 하나(now — 그 세계의 하루). 원소의 시대 무게 · 몫(지금 현실 · 현장 · 나라 안 · 무대)은 걷었다 */
const ERA = 'now';
const FIXED_AXES = { overall_intensity: 'strong', skin_exposure: 'bold' };
const DRINKS = ['cup', 'drink_glass', 'water_bottle', 'teapot'];
/* 상황 노출(사용자 2026-11-09 「1번 내용을 필수갈래에 넣어줘. 그러면 필수컷이 3장은 확정」 · 2026-11-20 보통 컷 한 장에 늘) — 보통 컷 한 장, 필수 · 코스프레 · 자유 칸이 아닌 컷에
   젖은 옷 · 바람 · 반쯤 푼 차림 · 흘러내린 어깨끈 중 그 옷에 맞는 것 하나(T.CASUAL.situations). 다른 세계 묶음이 쓴 상황은 뒤로 */
const SITUS = (T.CASUAL.situations || []).map(x => x.key);
const EXPOSE_NO_FRAME = ['face_close'];   /* 노출 갈래(란제리풍 · 수영복 · 역할극) 컷에 안 쓰는 구도 — hair_close 같은 얼굴 클로즈업 자세도 이 구도 */
const SITU_NO_FRAME = ['face_close'];   /* 얼굴 클로즈업엔 옷이 안 보여 상황이 안 산다(손상향 시험 계획 — 젖은 옷이 클로즈업에) */

/* ══ 코스프레(원소 공방 2026-11-15 ~ 11-17 에서 옮김, 도시 2026-11-20 사용자 「게임 코스튬도 필수로 했었는데 그게 없네?」 — 일상컷 필수 다섯 중 하나).
   목록 둘(원본 game-atelier — 고치지 않는다, 같은 꼴): data/game-cosplay.json(게임 — 주인공 하나 many: false · character · outfit / 등장인물 많음 many: true · characters)
     · data/anime-cosplay.json(애니 · 만화 2026-12-01 — 작품 하나가 게임 하나 자리, 칸 이름도 games, 모두 many). 열쇠는 두 목록끼리 겹치지 않는다. 재단 스물넷(cuts — 같은 목록) · 글(text).
   1안(2026-12-01 사용자 「A안으로 해줘」) — 묶음의 코스프레 한 칸을 게임 / 애니 · 만화가 번갈아 맡는다(cosplaySource): 그 카드(도시 사람)의 쓴 코스프레(세 세계 · 묶음 차례 —
     그림 저장소의 그린 기록 · 계획 예약 · 이번에 짠 앞 세계)를 원천마다 세어 덜 쓴 쪽, 같으면 카드 열쇠 해시의 홀짝(카드마다 시작이 다르다). 고른 원천이 다 찼으면 다른 원천.
   쓴 것 · 「이미 쓴 캐릭터」 는 원천마다 따로 센다(cosplayTally(used, 원천)). 장면 칸 cosplay = { source, game(게임 · 작품 열쇠), character, cut, round } — source 가 없는 옛 계획 · 기록은 game.
   재단(2026-12-01 사용자 「성인케릭터는 더 풀어줘」 · 「원작 그대로 재단을 모두에게 … 가끔」) — 캐릭터마다 cutsFor: modest(수위 낮춤) 캐릭터는 덮는 재단 일곱(modest_ok — 원작 그대로 · 일상 · 겨울 ·
     축제 · 예복 · 트레이닝 · 수영복 버전)만, 다른 캐릭터는 스물넷 모두. 무게 — 노출 재단 1 · 원작 그대로 5/3 · 다른 덮는 재단 2/3(성인 캐릭터의 덮는 재단이 넷에 하나꼴, 덮는 재단 가운데 원작 그대로가 가장 많이),
     그 게임 · 작품에서 쓴 횟수 n 이면 1/(1+n)² 을 곱한다. 수영복 버전(swim)은 물가에서만, 물가엔 수영복 재단(비키니 · 원피스 · 마이크로 비키니 · 수영복 버전)만.
   성인 캐릭터 코스프레 컷은 노출 재단에 도발 자세(옷 특징 allure — 트리 gc_* 의 outfit_features)와 상황 노출(묶음에 한 장 그대로 — 보통 컷 · 성인 코스프레 컷 가운데)을 다른 컷처럼 연다.
     modest 캐릭터는 도발 자세 · 상황 노출 · 노출 올리기(skin_exposure low) 없음, 지시문은 text.modest + modest_text.
   고르는 규칙 — 「캐릭터 + 재단」 묶음이 한 단위, 쓴 기록은 이 공방 그림 저장소만(cosplayUsage):
     1. 게임 · 작품은 남은 인원의 제곱근 무게로 무작위(다 찬 것은 빠진다) 2. 주인공 하나 게임 — 그 주인공이 아직 안 입은 재단 → text.fixed
     3. 등장인물 많음 1회차(목록 characters 가운데 아직 안 쓰고 예약도 안 된 캐릭터가 있을 때) — 계획기가 그 가운데 무작위로(여자 2 · 남자 1 — 남자는 크로스플레이), 재단은 위 무게 → text.assigned(modest 는 text.modest)
     4. 2회차(목록의 캐릭터를 모두 쓰거나 예약했을 때) — 쓴 캐릭터 중 덜 입은 하나와 그 캐릭터가 아직 안 입은 재단 → text.again. 다 차면 그 게임 · 작품은 빠진다.
   「쓴 것」 = 그림 저장소의 그린 기록(generation.cosplay) + 아직 안 그린 계획 파일의 예약(cosplay 의 character 가 찬 것, 같은 도시 · 세계 · 번호는 한 번).
   그린 뒤 기록 generation.cosplay = { source, game, character, cut }. 원소의 옛 계획용 pick 칸 · --recosplay 는 옮기지 않았다(도시는 아직 그린 일상컷이 없다) */
const loadCos = f => fs.existsSync(path.join(ROOT, f)) ? JSON.parse(read(f)) : { games: [], cuts: [], text: {} };
const COSPLAY = loadCos('data/game-cosplay.json'), ANIME = loadCos('data/anime-cosplay.json');
const COS_LISTS = { game: COSPLAY, anime: ANIME }, COS_SOURCES = ['game', 'anime'], COS_SOURCE_KO = { game: '게임', anime: '애니 · 만화' };
const cosSrc = x => (x && x.source === 'anime') ? 'anime' : 'game';   /* source 가 없는 옛 계획 · 기록 = 게임 */
const cosList = src => COS_LISTS[src === 'anime' ? 'anime' : 'game'];
/* 사본이 원본(옆 game-atelier)과 다르면 알린다 — 게임 · 작품을 더하고 sync 를 깜빡한 때(원소 2026-11-16) */
if (require.main === module) for (const f of ['game-cosplay.json', 'anime-cosplay.json']) { try { const src = path.join(ROOT, '..', 'game-atelier', 'data', f), mine = path.join(ROOT, 'data', f);
  if (fs.existsSync(src) && fs.existsSync(mine) && fs.readFileSync(src, 'utf8') !== fs.readFileSync(mine, 'utf8')) console.warn(`경고: data/${f} 가 게임공방 원본과 다르다(사본이 옛것) — 게임공방에서 sync 하고 이 저장소에서 커밋한다`); } catch (e) { /* 읽기 실패는 계획을 막지 않는다 */ } }
const normName = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const COS_FAM = (tree.costume_required || {}).outfit || 'game_cosplay', COS_NO_FRAME = (tree.costume_required || {}).not_frames || ['face_close'];
const COS_CUTS = CO.active(COSPLAY).map(c => c.key);
const COS_COVERED = (COSPLAY.cuts || []).filter(c => c.modest_ok === true).map(c => c.key);   /* 덮는 재단 일곱 — modest 캐릭터는 이것만 */
const COS_SWIM = (COSPLAY.cuts || []).filter(c => /\b(?:bikini|swimsuit)\b/i.test(c.en)).map(c => c.key);   /* 수영복 재단 — 물가(수영장 · 해변)도 된다 */
const COS_WATER_ONLY = COS_COVERED.filter(k => COS_SWIM.includes(k));   /* 수영복 버전(swim) — 물가에서만(modest_text 「at the beach or pool」) */
const COS_FAITHFUL = 'faithful', COS_EXPOSE_W = 1, COS_FAITHFUL_W = 5 / 3, COS_COVERED_W = 2 / 3;
const cosCutW = k => !COS_COVERED.includes(k) ? COS_EXPOSE_W : k === COS_FAITHFUL ? COS_FAITHFUL_W : COS_COVERED_W;
/* 게임 · 작품 줄 · 캐릭터 줄(다른 표기 aka 도, 주인공 하나 게임은 그 게임 줄) */
const cosGame = cs => (cosList(cosSrc(cs)).games || []).find(g => g.key === (cs || {}).game) || null;
function cosChar(g, name) { if (!g) return null; if (!g.many) return g; return (g.characters || []).find(c => [c.name].concat(c.aka || []).some(a => normName(a) === normName(name))) || null; }
const cosModest = cs => !!(cosChar(cosGame(cs), (cs || {}).character) || {}).modest;
/* 한 캐릭터가 입을 재단(game-atelier tools/anime-cosplay.cjs cutsFor 와 같다) — modest 는 덮는 재단만 */
const cutsFor = ch => (ch && ch.modest ? COS_COVERED : COS_CUTS).slice();
const isCosplay = c => !!c && c.ofam === COS_FAM;
/* 트리 옷 — gc_<재단>. 덮는 재단 가운데 성인판 글(en_adult — 2026-12-01 사용자 「성인케릭터는 덮는재단 의상쪽의 수위를 기존 성인케릭 재단정도로 높여서도 나오게 해줘.」)이 있는 것은
   성인 캐릭터에게 gc_<재단>_adult(옷 특징 allure 등 — 노출 재단처럼), modest 캐릭터에겐 늘 gc_<재단>(allure 없음). 두 옷 모두 cut 은 같은 재단 */
const COS_ADULT_ITEMS = new Set((((tree.outfits || []).find(o => o.key === COS_FAM) || {}).items || []).filter(i => i.adult).map(i => i.key));
const cosItem = (cut, modest = false) => !modest && COS_ADULT_ITEMS.has('gc_' + cut + '_adult') ? 'gc_' + cut + '_adult' : 'gc_' + cut;
const cutOfItem = item => ((CT.item(tree, COS_FAM, item) || {}).cut) || '';
const isAdultItem = item => COS_ADULT_ITEMS.has(item);
const isWater = place => ((C2.place(T2, place) || {}).group) === 'water';
const cosCutOk = (cut, place) => isWater(place) ? COS_SWIM.includes(cut) : !COS_WATER_ONLY.includes(cut);
/* 코스프레 장소 — 일반 장소는 버전1 표에 그 계열을 적은 곳만(코스프레 행사 · 테마 행사장 · 오락실 · 거실 · 침실 · 댄스 무대 · 물가 — 버전2 표는 계열을 어디서나 받는다), 생활 장면은 장면표 outfits 에 그 계열이 있을 때 */
const cosPlace = place => lifeOf(place) ? famsAt(place).includes(COS_FAM) : ((CT.place(tree, place) || {}).outfits || []).includes(COS_FAM);
/* 쓴 기록을 읽는 그림 저장소 — 이 공방 것만(원소 2026-11-16 「공방별로 따로 두는건?」 → 「응 그렇게 진행해줘」 — 다른 공방과는 같은 캐릭터가 나올 수 있다). 없으면 계획기가 멈춘다 */
const COSPLAY_ROOTS = [process.env.ANAGRAM_IMG_REPO || path.join(ROOT, '..', 'anagram-chronicle-img')];   /* 그림 저장소 하나 */
/* 2026-12-17(일상컷 반복 줄이기 1단계 — 기록 참조 검증, 삼국 readGaps 꼴): 전엔 --cosplay-usage 를 주면 이 검사를 건너뛰어 사본 · 요약 · 색인 폴더를 주고도 0컷 읽고 짰다.
   이제 준 폴더도 readGaps 로 본다 — 없는 폴더 · 일상컷 기록 꼴이 하나도 없는 폴더는 멈춘다. 일부러 비우는 길은 none 하나 */
function cosplayReposOk(opt = {}) {
  const spec = opt['cosplay-usage'];
  if (spec === 'none') return true;
  if (!spec) {
    const miss = COSPLAY_ROOTS.filter(d => !fs.existsSync(path.join(d, 'records')));
    if (miss.length) throw new Error('코스프레 — 이 공방 그림 저장소가 없다: ' + miss.map(d => path.basename(d)).join(' · ') + ' — 옆 폴더에 받은 뒤 다시(쓴 캐릭터를 몰라 겹친다). 일부러 비우려면 --cosplay-usage none');
  }
  const errs = readGaps(spec ? String(spec).split(',').filter(Boolean) : COSPLAY_ROOTS, recordFiles, '게임 코스프레 기록(--cosplay-usage)', '--cosplay-usage');
  if (errs.length) throw new Error(errs.join('\n'));
  return true;
}
/* 받은 기록 폴더 목록이 온전한가(2026-12-17) → 걸림 글 목록(비면 통과). count(폴더) — 그 폴더의 일상컷 기록 파일 수.
   ① 목록이 비었다 ② 없는 폴더 ③ 폴더는 있는데 일상컷 기록 꼴이 하나도 없다(사본 · 요약 · 색인 폴더 — 쓴 횟수를 못 센다). 그림 저장소가 하나라 저장소 이름 일부만은 안 본다(삼국은 다섯) */
function readGaps(dirs, count, label, flag) {
  const list = [].concat(dirs || []).filter(Boolean), fix = `그림 저장소 anagram-chronicle-img 를 코드 저장소 옆에 받고 git pull 한 뒤 ${flag} 없이 기본값으로 다시. 일부러 비우려면 ${flag} none`;
  if (!list.length) return [`${label} — 읽을 폴더가 없다 — ${fix}`];
  const errs = [], miss = list.filter(d => !fs.existsSync(d));
  if (miss.length) errs.push(`${label} — 없는 폴더: ${miss.join(' · ')} — ${fix}`);
  const empty = list.filter(d => fs.existsSync(d) && !count(d));
  if (empty.length) errs.push(`${label} — 이 폴더에는 일상컷 기록(<열쇠>/<세계>-casualN.<화풍>-ui.json)이 없다: ${empty.join(' · ')} — 사본 · 요약 · 색인 폴더는 쓴 횟수를 못 센다. ${fix}`);
  return errs;
}
/* 코스프레가 읽는 꼴(cosplayUsage — 저장소면 records/ 아래, 아니면 그 폴더 아래 깊이 넷)의 일상컷 기록 파일 수 */
function recordFiles(dir) {
  let n = 0;
  const walk = (d, depth) => { let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; } for (const e of es) { if (e.isDirectory()) { if (depth < 3 && e.name !== 'history' && e.name !== '.git') walk(path.join(d, e.name), depth + 1); } else if (SCENE_FILE.test(e.name)) n++; } };
  walk(fs.existsSync(path.join(dir, 'records')) ? path.join(dir, 'records') : dir, 0);
  return n;
}
/* sceneUsage 가 세는 꼴(<폴더>/<신수>/<세계>-casualN.<화풍>-ui.json) 파일 수 — 폴더가 기록 폴더인지 보려고 */
const SCENE_FILE = /-casual\d+\.[a-z0-9_]+-ui\.json$/;
function sceneFiles(dir) {
  let n = 0;
  try { for (const k of fs.readdirSync(dir, { withFileTypes: true })) if (k.isDirectory()) n += fs.readdirSync(path.join(dir, k.name)).filter(x => SCENE_FILE.test(x)).length; } catch (e) { /* 없음 */ }
  return n;
}
/* 한 기록의 코스프레 — generation.cosplay(그린 것), 없으면 scene.cosplay 의 character 가 찬 것. 원천은 어느 쪽에든 적힌 source(없으면 game) */
function cosplayRow(r) {
  const g = ((r || {}).generation || {}).cosplay, s = ((r || {}).scene || {}).cosplay, filled = x => x && x.game && String(x.character || '').trim();
  const x = filled(g) ? g : filled(s) ? s : null;
  return x ? { ...(x.outfit ? { outfit: x.outfit } : (s && s.outfit && s.game === x.game && s.cut === x.cut && String(s.character).trim() === String(x.character).trim() ? { outfit: s.outfit } : {})), source: cosSrc((g && g.source) ? g : s), game: x.game, character: String(x.character).trim(), cut: x.cut || '' } : null;
}
/* 계획 파일 — records/<도시>/<세계>-casual-plan.json(· -replan …). 옛 판을 남겨 둔 것(original · initial · before …)과 history 폴더는 안 센다 */
const PLAN_FILE = /casual\d*[-.](?:re)?plan(?:ned)?\b[^/]*\.json$/, PLAN_OLD = /original|initial|before/;
/* 그림 기록 파일 이름 → 세계 · 번호(<세계>-casualN.<화풍>-ui.json) */
const REC_FILE = /^(?:(.+?)-)?casual(\d+)(?:\.[a-z0-9_]+)?-ui\.json$/;
const cutNo = c => Number(c && (c.n != null ? c.n : c.cut));
/* 쓴 코스프레 — 그림 저장소의 그린 기록 + 아직 안 그린 계획의 예약. 같은 도시 · 세계 · 번호가 기록에 있으면(그렸다) 계획은 안 센다.
   skip — 「<도시>|<세계>」 목록: 지금 다시 짜는 도시 · 세계의 옛 계획은 예약으로 안 센다. plans: false 면 기록만. 줄마다 source · card · world · style · at(파일) · plan(예약이면 true) */
function cosplayUsage(roots = COSPLAY_ROOTS, { skip = [], plans = true } = {}) {
  const out = [], drawn = new Set(), planned = new Map(), skipSet = new Set(skip), rel = f => path.relative(path.join(ROOT, '..'), f);
  const filled = x => x && x.game && String(x.character || '').trim() ? { ...(x.outfit ? { outfit: x.outfit } : {}), source: cosSrc(x), game: x.game, character: String(x.character).trim(), cut: x.cut || '' } : null;
  const walk = (dir, depth, rootTag) => {
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ents) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (depth < 3 && e.name !== 'history') walk(f, depth + 1, rootTag); continue; }
      const card = path.basename(dir), rm = REC_FILE.exec(e.name);
      if (rm) drawn.add(rootTag + '|' + card + '|' + (rm[1] || '') + '|' + Number(rm[2]));   /* 그렸다 — 그 번호의 계획은 끝난 것 */
      if (!/casual.*\.json$/.test(e.name)) continue;
      let txt; try { txt = fs.readFileSync(f, 'utf8'); } catch (er) { continue; }
      if (!txt.includes('"cosplay"')) continue;   /* 먼저 글로 거른다 */
      let r; try { r = JSON.parse(txt); } catch (er) { continue; }
      if (PLAN_FILE.test(e.name)) {
        if (!plans || PLAN_OLD.test(e.name) || !Array.isArray(r.cuts)) continue;
        const world = r.world || (/^([^.-]+)[.-]/.exec(e.name) || [])[1] || '', re = /replan/.test(e.name) ? 1 : 0;
        if (skipSet.has(card + '|' + world)) continue;
        for (const c of r.cuts) {
          const x = filled(c && c.cosplay); if (!x) continue;
          const k = rootTag + '|' + card + '|' + world + '|' + cutNo(c), was = planned.get(k);
          if (!was || re >= was.re) planned.set(k, { ...x, card, world, style: r.style || '', at: rel(f), plan: true, re });
        }
        continue;
      }
      const row = cosplayRow(r); if (row) out.push({ ...row, card, world: (rm && rm[1]) || '', style: r.style || ((/\.([a-z0-9_]+)-ui\.json$/.exec(e.name) || [])[1]) || '', at: rel(f) });
    }
  };
  for (const r of [].concat(roots || [])) walk(fs.existsSync(path.join(r, 'records')) ? path.join(r, 'records') : r, 0, r);
  for (const [k, x] of planned) if (!drawn.has(k)) { const { re, ...row } = x; out.push(row); }
  return out;
}
/* 게임 · 작품마다 쓴 수 · 재단마다 쓴 수 · 캐릭터마다 입은 재단 — 그 원천(src)의 줄만(이름은 글자 크기 · 빈칸을 무시하고 하나로, 다른 표기 aka 는 그 캐릭터로, 주인공 하나 게임은 그 주인공으로) */
function cosplayTally(used, src = 'game') {
  used = CO.history(COSPLAY, used);
  const out = {}, L = cosList(src);
  for (const u of used || []) {
    if (!u || !u.game || cosSrc(u) !== src) continue;
    const g = out[u.game] = out[u.game] || { n: 0, cuts: {}, chars: {} }; g.n++;
    if (u.cut) g.cuts[u.cut] = (g.cuts[u.cut] || 0) + 1;
    const gm = (L.games || []).find(g => g.key === u.game), ak = gm && gm.many ? cosChar(gm, u.character) : null, nm = gm && !gm.many ? normName(gm.character) : normName(ak ? ak.name : u.character);
    if (nm) { const ch = g.chars[nm] = g.chars[nm] || { name: ak ? ak.name : gm && !gm.many ? gm.character : String(u.character).trim(), cuts: new Set() }; if (u.cut) ch.cuts.add(u.cut); }
  }
  return out;
}
const EMPTY_TALLY = () => ({ n: 0, cuts: {}, chars: {} });
/* 등장인물 많음의 1회차 후보 — 목록(characters)에서 아직 안 쓰고 예약도 안 된 캐릭터(charOk — 그 세계에서 쓸 이름) */
function cosplayOpen(g, tg = EMPTY_TALLY(), charOk = () => true) { return g.many ? (g.characters || []).filter(ch => !tg.chars[normName(ch.name)] && charOk(ch)) : null; }
const firstRound = (g, tg = EMPTY_TALLY(), charOk) => (cosplayOpen(g, tg, charOk) || []).length > 0;
/* 캐릭터 무게 — 여자 2 · 남자 1(남자 캐릭터는 크로스플레이, 원소 2026-11-16) */
const COS_FEMALE_W = 2, COS_MALE_W = 1;
const charCuts = (row, cutOk) => cutsFor(row).filter(cutOk);
function cosplayFull(g, tg = EMPTY_TALLY(), cutOk = () => true, charOk = () => true) {
  if (!g.many) { const ch = tg.chars[normName(g.character)]; return !charCuts(g, cutOk).some(k => !(ch && ch.cuts.has(k))); }
  if (firstRound(g, tg, charOk)) return !cosplayOpen(g, tg, charOk).some(ch => charCuts(ch, cutOk).length);
  return !Object.values(tg.chars).some(ch => { const row = cosChar(g, ch.name) || { name: ch.name }; return charOk(row) && charCuts(row, cutOk).some(k => !ch.cuts.has(k)); });
}
/* 재단 하나 — 두 걸음: 덮는 재단 / 노출 재단을 무게 합(노출 1 · 원작 그대로 5/3 · 다른 덮는 재단 2/3)으로 먼저 고르고, 그 안에서 무게 × 1/(1+그 게임 · 작품에서 쓴 횟수)².
   한 걸음으로 하면 옛 재단 열하나를 많이 쓴 게임에서 새 재단(덮는 재단 일곱이 절반)으로 쏠려 덮는 재단이 셋에 하나를 넘었다 */
function pickCut(list, counts, r) {
  const cov = list.filter(k => COS_COVERED.includes(k)), exp = list.filter(k => !COS_COVERED.includes(k)), sum = l => l.reduce((a, k) => a + cosCutW(k), 0);
  const side = !cov.length ? exp : !exp.length ? cov : r() * (sum(cov) + sum(exp)) < sum(cov) ? cov : exp;
  return pickWeighted(side, k => cosCutW(k) / Math.pow(1 + ((counts || {})[k] || 0), 2), r);
}
/* 2회차 — 쓴 캐릭터 중 덜 입은 하나 + 그 캐릭터가 아직 안 입은 재단(g — 그 게임 · 작품 줄: modest 캐릭터는 덮는 재단만) */
function cosplayAgain(tg, r = Math.random, cutOk = () => true, g = null, charOk = () => true) {
  const open = Object.values((tg || EMPTY_TALLY()).chars).map(ch => { const row = cosChar(g, ch.name) || { name: ch.name }; return { ch, ok: charOk(row), cuts: charCuts(row, cutOk).filter(k => !ch.cuts.has(k)) }; })
    .filter(x => x.ok && x.cuts.length).sort((a, b) => a.ch.name.localeCompare(b.ch.name));
  if (!open.length) return null;
  const lo = Math.min(...open.map(x => x.ch.cuts.size)), pool = open.filter(x => x.ch.cuts.size === lo), x = pool[Math.floor(r() * pool.length)];
  return { character: x.ch.name, cut: pickCut(x.cuts, (tg || {}).cuts, r) };
}
const pickWeighted = (list, w, r) => { const ws = list.map(w), sum = ws.reduce((a, b) => a + b, 0); let x = r() * sum; for (let i = 0; i < list.length; i++) { x -= ws[i]; if (x < 0) return list[i]; } return list[list.length - 1]; };
/* 한 칸의 코스프레 — 캐릭터 위주(2026-12-14 사용자 「케릭터 위주로 변경해줘」 — 그 앞은 작품을 남은 인원의 제곱근 무게로 먼저 뽑아 큰 작품 캐릭터는 덜, 주인공 하나 작품은 5~6배 자주 나왔다).
   그 원천(src)의 모든 캐릭터(주인공 하나 작품은 그 주인공)를 한 줄로 두고 바로 뽑는다. 아직 안 입은 캐릭터가 어디든 남아 있으면 그 가운데(1회차 — 여자 2 · 남자 1 무게),
   다 입었으면 입은 캐릭터 가운데 덜 입은 쪽(2회차 — 그 캐릭터가 아직 안 입은 재단이 있는 것). 다 찼으면 null. 재단을 먼저 정하고 장소를 그 재단에 맞춰 고른다(물가는 수영복 재단)
   gameOk — 그 세계에서 쓸 게임 · 작품만(판타지 · 스팀펑크 금지 낱말이 게임 · 주인공 · 의상 글에 든 것은 뺀다 — 다크 소울의 rust 가 스팀펑크 금지 낱말), charOk — 그 세계에서 쓸 캐릭터 이름 */
function pickCosplay(used, r = Math.random, cutOk = () => true, gameOk = () => true, src = 'game', charOk = () => true, outfitOk = () => true) { return CO.choose(COSPLAY, pickCosplayBase(CO.history(COSPLAY, used), r, cutOk, gameOk, src, charOk), used, r, outfitOk); }
/* 캐릭터 한 줄 — { g, tg, name, cuts(아직 안 입은 · 받는 재단), worn(입은 재단 수 — 0 이면 1회차), w(여자 2 · 남자 1) } */
function cosplayPool(L, TL, cutOk = () => true, gameOk = () => true, charOk = () => true) {
  const out = [], wOf = row => row && row.female === false ? COS_MALE_W : row && row.female ? COS_FEMALE_W : COS_MALE_W;
  for (const g of L.games || []) {
    if (!gameOk(g) || (g.many && !(g.characters || []).length)) continue;
    const tg = TL[g.key] || EMPTY_TALLY();
    if (!g.many) { const ch = tg.chars[normName(g.character)], cuts = charCuts(g, cutOk).filter(k => !(ch && ch.cuts.has(k))); if (cuts.length) out.push({ g, tg, name: g.character, cuts, worn: ch ? ch.cuts.size : 0, w: wOf(g) }); continue; }
    for (const row of cosplayOpen(g, tg, charOk)) { const cuts = charCuts(row, cutOk); if (cuts.length) out.push({ g, tg, name: row.name, cuts, worn: 0, w: wOf(row) }); }
    for (const ch of Object.values(tg.chars)) { const row = cosChar(g, ch.name) || { name: ch.name }; if (!charOk(row)) continue; const cuts = charCuts(row, cutOk).filter(k => !ch.cuts.has(k)); if (cuts.length) out.push({ g, tg, name: ch.name, cuts, worn: ch.cuts.size, w: wOf(row) }); }
  }
  return out;
}
function pickCosplayBase(used, r = Math.random, cutOk = () => true, gameOk = () => true, src = 'game', charOk = () => true) {
  const L = cosList(src), TL = cosplayTally(used, src), pool = cosplayPool(L, TL, cutOk, gameOk, charOk), source = src === 'anime' ? 'anime' : 'game';
  if (!pool.length) return null;
  const fresh = pool.filter(x => !x.worn);
  if (fresh.length) { const x = pickWeighted(fresh, c => c.w, r); return { source, game: x.g.key, character: x.name, cut: pickCut(x.cuts, x.tg.cuts, r), round: 1 }; }
  const lo = Math.min(...pool.map(x => x.worn)), low = pool.filter(x => x.worn === lo).sort((a, b) => (a.g.key + '|' + a.name).localeCompare(b.g.key + '|' + b.name)), x = low[Math.floor(r() * low.length)];
  return { source, game: x.g.key, character: x.name, cut: pickCut(x.cuts, x.tg.cuts, r), round: x.g.many ? 2 : 1 };
}
/* 번갈아(1안) — 그 카드(도시 사람)가 쓴 코스프레를 원천마다 세어 덜 쓴 쪽, 같으면 카드 열쇠 해시의 홀짝. mine — 그 카드의 쓴 코스프레 줄(source 가 없으면 game).
   계획기(main)는 기본 화풍 판(STYLE)의 줄만 준다 — 옛 판 묶음(모두 게임)까지 세면 카드마다 애니만 몇 벌 이어졌다. 「이미 쓴 캐릭터」 는 판과 상관없이 다 센다 */
function cosplaySource(card, mine = []) {
  const n = { game: 0, anime: 0 };
  for (const u of mine || []) if (u && u.game) n[cosSrc(u)]++;
  if (n.game !== n.anime) return n.game < n.anime ? 'game' : 'anime';
  const h = [...String((card || {}).key || card || '')].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 7);
  return h % 2 ? 'anime' : 'game';
}
const cosplayKo = cs => { const g = cosGame(cs) || {}, c = (COSPLAY.cuts || []).find(x => x.key === (cs || {}).cut) || {}, ch = g.many ? cosChar(g, (cs || {}).character) : null;
  return `${COS_SOURCE_KO[cosSrc(cs)]} ${g.ko || (cs || {}).game} — ${g.many ? ((ch && ch.ko) || (cs || {}).character) + ((cs || {}).round === 2 ? '(2회차)' : '(1회차)') : (g.character_ko || (cs || {}).character)} · ${c.ko || (cs || {}).cut}${cs && cs.outfit ? ' / ' + cs.outfit.ko : ''}${cosModest(cs) ? ' · 수위 낮춤' : ''}`; };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, list) => list[Math.floor(r() * list.length)];
function weighted(r, weights) { const keys = Object.keys(weights), sum = keys.reduce((s, k) => s + weights[k], 0); let x = r() * sum; for (const k of keys) { x -= weights[k]; if (x < 0) return k; } return keys[0]; }
const by = (list, k) => (list || []).find(r => r.key === k);

/* 카드 — 생성기 지시문이 쓰는 꼴 그대로(prompt-city 의 casualCard). 땅 = 도시(생활 장면은 그 도시 카드에만).
   세계 그림의 손 물건(hold)은 알아볼 거리로 주지 않는다(2026-11-25 — 일상컷에선 들지 않고 SIGNATURE ACCESSORY 줄의 장신구로만). 손 소품은 장소의 소품 동작에서만 */
function cardOf(key) {
  const D0 = JSON.parse(read('data/characters.json')), ch = D0.characters.find(x => x.id === key || x.source === key || x.given === key || String(x.given).toLowerCase() === String(key).toLowerCase());
  const c = ch && P.card(D, ch.id);
  if (!c) throw new Error('인물이 없다: ' + key + ' (열쇠 · 원본 이름 · 판타지 이름 — data/characters.json)');
  const g = P.casualCard(c, ''); g.world = '';
  return { key: c.key, city: c.key, c, g, worlds: P.worldsOf(IMG(), c.key) };   /* city = 인물 열쇠(도시 계획기의 땅 · 전통 의상 칸 이름을 그대로 쓴다) */
}
/* 이 공방 장소 — 트리 장소 열쇠 → 장소 줄(+ group · era · creature) */
const LIFE_OF = new Map(), lifeOf = place => { if (!LIFE_OF.has(place)) { const x = P.placeRow(BC, place); LIFE_OF.set(place, x ? { ...x.row, key: place, group: x.group, era: x.era, city: x.creature || '' } : null); } return LIFE_OF.get(place); };
const BPLACES = Object.keys(P.placeIndex(BC)), lifePlaces = () => BPLACES;
const SEASONS = () => BC.seasons || [], WEATHERS = () => BC.weather || [], TIMES = BC.times || [];
/* 그 세계의 금지 낱말(설계표 banned_en)이 든 옷 · 그 세계에서 어색한 소품 동작(세계 소품 사전 not_uses) */
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* banned_filter — 거르기만 하는 낱말(동아시아 표지 · corset — 이 저장소에서 더함, 지시문 Avoid 엔 안 싣는다) */
const BAN_ALL = Object.fromEntries([...new Set([...Object.keys(BC.banned || {}), ...Object.keys(BC.banned_filter || {})])].filter(k => k !== 'note').map(k => [k, [...((BC.banned || {})[k] || []), ...((BC.banned_filter || {})[k] || [])]]));
const BANNED = Object.fromEntries(Object.entries(BAN_ALL).filter(([k, v]) => Array.isArray(v) && v.length).map(([k, b]) => [k, new RegExp('\\b(?:' + b.map(esc).join('|') + ')s?\\b', 'i')]));
const worldOk = (world, en) => !BANNED[world] || !BANNED[world].test(en || '');
/* 코스프레 칸의 글(작품 · 캐릭터 이름 · 재단 옷 · 옷 후보) — 그 세계 banned 만 본다(banned_filter 는 안 본다, 2026-12-21 사용자 「1번은 안빼도 돼. 관리하기 힘들어.」 —
   코스프레는 표 그대로 쓰니 kimono · Japanese 같은 낱말에 걸려 캐릭터 · 옷이 빠지거나 지시문이 깨지면 안 된다).
   다만 지시문 Avoid 줄(lib/casual-card.js AVOID — 화풍 avoid)에 든 거르는 낱말(corset 등)은 코스프레도 거른다 — 옷 글과 Avoid 가 부딪혀 지시문이 깨진다 */
const AVOID_RE = w => new RegExp('\\b(?:' + String((require(path.join(ROOT, 'lib', 'casual-card.js')).AVOID[w] || '')).split(/,\s*/).filter(Boolean).map(esc).join('|') + ')', 'i');   /* 앞머리만 맞으면(corsetry) */
const COS_BAN_WORDS = Object.fromEntries([...new Set([...Object.keys(BC.banned || {}), ...Object.keys(BC.banned_filter || {})])].filter(k => k !== 'note')
  .map(k => [k, [...((BC.banned || {})[k] || []), ...((BC.banned_filter || {})[k] || []).filter(x => AVOID_RE(k).test(x))]]));
const COS_BANNED = Object.fromEntries(Object.entries(COS_BAN_WORDS).filter(([k, v]) => v.length).map(([k, b]) => [k, new RegExp('\\b(?:' + b.map(esc).join('|') + ')s?\\b', 'i')]));
const cosWorldOk = (world, en) => !COS_BANNED[world] || !COS_BANNED[world].test(en || '');
/* 사건 글에만 쓰는 금지 낱말(2026-12-12 — 옛 장소에 「빠진 인이어 모니터」, data/anagram-casual.json banned_event) — banned 는 옷 · 장소 · 색에도 쓰여 따로 둔다 */
const EV_BANNED = Object.fromEntries(Object.entries(BC.banned_event || {}).filter(([k, v]) => Array.isArray(v) && v.length).map(([k, b]) => [k, new RegExp('\\b(?:' + b.map(esc).join('|') + ')s?\\b', 'i')]));
/* 등 덮는 옷(2026-12-14 — data/anagram-casual.json back_cover): 전승 세계는 날개 · 꼬리가 늘 보이니 그런 신수의 전승 컷엔 망토 · 긴 코트 · 로브 · 배낭을 안 입힌다 */
const BACK = BC.back_cover || null, BACK_RE = BACK && BACK.re ? new RegExp(BACK.re, 'i') : null, BACK_TRAITS = BACK && BACK.traits_re ? new RegExp(BACK.traits_re, 'i') : null;
const backTraits = (key, world) => !!BACK_RE && !!BACK_TRAITS && BACK_TRAITS.test(String(((((P.card(D, key) || {}).worlds || {})[world] || {}).traits) || ''));   /* 두 세계 모두 — 종족 표지가 늘 남는다 */
const backCovered = en => !!BACK_RE && BACK_RE.test(en || '');
const eventWordOk = (world, en) => worldOk(world, en) && (!EV_BANNED[world] || !EV_BANNED[world].test(en || ''));
/* 금지 낱말 열쇠 — 전승 세계의 옛 장소(전승의 땅 · 전승 목록)는 lore_old, 전승의 지금 장소는 없음, 다른 세계는 그 세계 */
const wk = (world, place) => P.banKey(BC, world, place);
const NOT_USES = world => { const w = world === 'lore_old' ? 'fantasy' : world; return Object.values(PROPS.props || {}).flatMap(p => ((p.worlds || {})[w] || {}).not_uses || []); };   /* 옛 장소는 판타지처럼(휴대폰 보기 · 셀카 없음) */
/* 필수 갈래 종류 — 옷 계열이 노출 갈래(란제리풍 · 수영복 · 역할극)면 그 계열. 원소의 「나라 안」 갈래는 없다 */
function requiredType(sc) {
  if (sc.sfree) return '';   /* 자유 설계 칸은 장면을 짜지 않는다 — 갈래 자유 칸의 갈래는 gfree 에 따로 */
  return (tree.required.outfits || []).includes(sc.ofam) ? sc.ofam : '';
}
/* 컷의 칸 갈래(KINDS) — 옷 자유 · 갈래 자유 · 코스프레 · 노출 갈래 · 생활 장면 컷(lifeMust) · 보통 */
const kindOf = c => c.sfree ? (c.gfree ? 'gfree' : 'ofree') : isCosplay(c) ? 'cosplay' : requiredType(c) || (c.lifeMust ? 'life' : 'plain');
/* 상황 노출을 받는 컷 — 보통 컷 · 성인 캐릭터 코스프레 컷(2026-12-01 사용자 「성인케릭터는 더 풀어줘」 — 다른 일상컷처럼, 묶음 한 장 한도는 그대로) */
const situKind = c => kindOf(c) === 'plain' || (kindOf(c) === 'cosplay' && !cosModest(c.cosplay));
/* 장소가 받는 의상 계열 — 트리가 고를 수 있는 것(생활 장면이면 ∩ 장면표 outfits) */
const FAMS_AT = new Map();
function famsAt(place) {
  /* 생활 장면은 장면표 outfits, 일반 장소는 버전1 표의 그 장소 outfits(2026-11-20 — 버전2 표는 계열을 거의 어디서나 받아 라이브하우스에 수영복이 나왔다) */
  if (!FAMS_AT.has(place)) { const s = lifeOf(place), g = (tree.places || []).find(x => x.key === place), all = C2.choices(T2, { era: ERA, place }, 'ofam', null), allow = s && s.outfits ? s.outfits : g && g.outfits ? g.outfits : null; FAMS_AT.set(place, allow ? all.filter(f => allow.includes(f)) : all); }
  return FAMS_AT.get(place);
}
/* 생활 장면 컷 · 보통 칸이 고를 계열 — 노출 갈래 · 코스프레는 정해 둔 칸 한 장씩만 */
const plainFams = place => famsAt(place).filter(f => !EXPOSE_TYPES.includes(f) && f !== COS_FAM);
/* 전통 · 민족 의상 — 그 문화의 도시에서만(data/city-life.json heritage, 2026-11-21 사용자 「1번으로 하고」 — 유카타 · 한복 · 기모노 · 아바야가 아무 도시에나 나왔다).
   표에 적힌 옷은 그 도시 문화 것만, never(종교 옷)는 어디서도 안 고른다. 고를 옷이 하나도 안 남는 계열(자기 전통 옷이 없는 도시의 traditional)은 계열째 안 고른다 */
const HER = BC.heritage || {}, HER_ITEMS = HER.items || {}, HER_NEVER = HER.never || [];
const HER_ALL = new Set([...Object.values(HER_ITEMS).flat(), ...HER_NEVER]);
const herOk = (city, item) => !item || !HER_ALL.has(item) || (!HER_NEVER.includes(item) && ((HER.creatures || {})[city] || []).some(c => (HER_ITEMS[c] || []).includes(item)));
const famHerOk = (city, fam) => { const f = (tree.outfits || []).find(o => o.key === fam); return !f || !(f.items || []).length || f.items.some(it => herOk(city, it.key)); };
/* 일반 장소 — 버전1 트리 장소(data/casual-tree.json places) + 버전2 표의 새 장소(extra_places — 2026-11-26 사용자 「응 24개도 같이 열고 무중력 진행해줘」:
   열람실 · 온실 · 빵집 작업실 · 야간열차 침대칸 · 의상 수선실 … 24곳이 도시 일상컷에만 빠져 있었다). 세계 전용 자리(worlds_only — 궤도 정거장은 사이버펑크만)는 C2.choices 가 거른다 */
const GEN = new Set([...(tree.places || []), ...(tree2raw.extra_places || [])].map(p => p.key));
/* 일반 장소의 그 세계 글(트리 장소 worlds — 2026-11-24 탈 것, 조립기 placeEn 과 같다) — 금지 낱말은 그 세계 글로 본다 */
const placeText = (k, world) => P.placeEn(C2.place(T2, k), world, BC);
/* 그 세계 그 도시의 장소 풀 — 생활 장면(그 도시) · 일반 장소(그 세계 금지 낱말이 글에 없는 곳) */
const POOL = new Map();
function poolOf(card) {
  const k = card.key + '|' + (card.world || '');
  if (!POOL.has(k)) {
    const all = C2.choices(T2, { era: ERA }, 'place', card.g), lp = lifePlaces(card);
    POOL.set(k, { life: all.filter(p => lp.includes(p) && worldOk(wk(card.world || '', p), placeText(p, card.world))), gen: all.filter(p => GEN.has(p) && worldOk(wk(card.world || '', p), placeText(p, card.world))) });
  }
  return POOL.get(k);
}
/* 칸 갈래가 받는 곳 — 생활 장면 컷은 생활 장면만, 노출 갈래는 그 계열을 받는 곳, 코스프레는 그 계열을 받고 재단에 맞는 곳(물가는 수영복 재단), 보통은 고를 계열이 남는 곳 */
function placeCands(card, kind, cut = '') {
  const { life, gen } = poolOf(card);
  const ok = kind === 'life' || kind === 'plain' ? p => plainFams(p).length > 0
    : kind === 'cosplay' ? p => cosPlace(p) && cosCutOk(cut, p) : p => famsAt(p).includes(kind);
  return { life: life.filter(ok), gen: kind === 'life' ? [] : gen.filter(ok) };
}
/* 노출 갈래 · 코스프레 칸이 아직 쓸 수 있는 곳 — 다른 세계 · 다른 묶음이 같은 계열로 쓴 곳을 뺀 것 */
function openPlaces(card, kind, cut, others) {
  const fam = kind === 'cosplay' ? COS_FAM : kind, c = placeCands(card, kind, cut);
  return [...c.life, ...c.gen].filter(p => !others.some(o => o.place === p && o.ofam === fam));
}
/* 장소 하나 — 이 세계 묶음이 쓴 곳(taken)은 빼고, 노출 갈래 · 코스프레 칸은 다른 세계가 같은 계열로 쓴 곳도 뺀다(남는 곳이 없으면 그 필수 칸만 다시 넣는다).
   생활 장면 컷 말고는 반쯤 생활 장면 먼저 · 아니면 일반 장소 먼저 — 고른 쪽이 비면 다른 쪽. 그 안에선 다른 카드가 덜 쓴 곳(lean) */
function pickPlace(r, card, kind, { cut = '', taken = new Set(), others = [], U = {}, hide = false, placeOk = null, sport = null, vary = false } = {}) {
  const c = placeCands(card, kind, cut), free = list => list.filter(p => !taken.has(p) && (!sport || sport(p)) && (!hide || P.hideOk(BC, T2, p)) && (!placeOk || placeOk(p)));   /* 숨기 컷 — 숨기를 받는 곳만 · placeOk — 셋째 판(fill)이 자세 추천이 남은 곳만 준다 */
  let L = free(c.life), G = free(c.gen);
  if (EXPOSE_TYPES.includes(kind) || kind === 'cosplay') {
    const fam = kind === 'cosplay' ? COS_FAM : kind, fresh = list => list.filter(p => !others.some(o => o.place === p && o.ofam === fam));
    if (fresh(L).length + fresh(G).length) { L = fresh(L); G = fresh(G); }
  }
  const lifeFirst = kind === 'life' || r() < LIFE_FIRST;
  let pool = lifeFirst ? (L.length ? L : G) : (G.length ? G : L);
  const own = L.filter(p => isOwnPlace(card, p));   /* 고유 장소(2026-12-21) — 필수 칸은 늘, 다른 칸은 묶음에 OWN_PLACE_WANT 곳이 찰 때까지 OWN_PLACE_RATE 확률로 */
  if (own.length && (kind === 'life' || ([...taken].filter(p => isOwnPlace(card, p)).length < OWN_PLACE_WANT && r() < OWN_PLACE_RATE))) pool = own;
  if ((kind === 'life' || kind === 'plain') && !hide) {
    const EP = freshEventPlaces(card, others), pe = (pool === own ? own : [...L, ...G]).filter(p => EP.has(p));
    if (pe.length && ![...taken].some(p => EP.has(p)) && r() < CITY_EVENT_PLACE) pool = pe;
  }
  const nZ = pool.filter(p => ZG_PLACES.has(p)).length;
  return lean(r, pool, U.place, x => x, p => (ZG_PLACES.has(p) ? ZG_TOTAL / Math.max(1, nZ) : 1) * (GROUP_WEIGHT[(C2.place(T2, p) || {}).group] || 1) * (vary ? sibPlaceW(U, p, card.world || '') : 1));   /* 새 묶음 — 같은 장소 묶음의 다른 곳을 쓴 횟수도(2026-12-17) */
}
const MEMO = new Map();
function presetsAt(sc, g) {
  const k = [sc.era, sc.place, sc.ofam, sc.prop, sc.item || ''].join('|');
  if (!MEMO.has(k)) MEMO.set(k, C2.presets(T2, sc, g));
  return MEMO.get(k);
}
const sigProp = c => { const u = C2.use(T2, c.use); return !!u && u.prop === 'signature'; };

/* 카드 사이 쓴 횟수의 무게 — 한 번도 안 쓴 값이 먼저(12), 쓴 값은 1/(1+횟수)³.
   2026-11-02 사용자 「가중치 올려줘」 — 기록 159장 중 세계 안 · 방 · 홈웨어 · 발목 꼬고 앉기 한 장면이 12장, 길(자세 추천 × 장소) 3583 중 102 만 썼다.
   전엔 4 와 1/(1+횟수)² — 안 쓴 값이 한 번 쓴 값보다 16 배, 이제 96 배. 길(자세 추천 × 장소) · 옷 계열 횟수도 센다 */
const WEIGHT_UNUSED = 12;
/* 카메라용 몸짓 추천(쉿 · 브이 · 엄지 척 · 손 흔들기 · 카메라로 손 뻗기 … — 표의 pose)은 덜 고른다(2026-11-13 검토 — 추천 47 중 카메라 응시 28 · 눈높이 34 라
   장소가 달라도 「사진 찍히는 중」 한 장이 됐다). 없애지는 않는다 */
const POSE_WEIGHT = 0.4, ACT_MOST = 2;
const BACK_WEIGHT = 0.3;   /* 완전 뒷모습(body back) 추천 무게(2026-11-27 사용자 「뒷태구도도 완전 뒤로 나오는 비율을 줄이고, 살짝 틀은 뒷태가 더 많이 나오게」 — 살짝 튼 뒷태 rear_3q 는 그대로) */
/* 어색한 조합(⚠ — 표 awkward: 수영복으로 작업 자리, 휴양지 차림으로 현장 …)인 의상 계열은 덜 고른다(2026-11-13 — 새 장소 · 새 계열이 새 모순이 되지 않게). 묶음마다 한 장까지는 여전히 된다 */
const AWKWARD_WEIGHT = 0.15;
const wOf = n => n ? 1 / Math.pow(1 + n, 3) : WEIGHT_UNUSED;
/* 자세 · 몸 방향 · 카메라 높이 짝(원소 2026-11-18 사용자 C, 도시 2026-11-21) — 셋을 따로 세면 고르게 퍼져도 「서서 · 정면 · 눈높이」 짝이 34% 로 몰렸다. 짝 횟수(전체 기록 + 묶음)로 덜고, 그 짝은 반으로 */
const comboKey = c => [c.posture || '', c.body || '', c.camera || ''].join('|');
const poseKey = c => [c.posture || '', c.body || '', c.head || '', c.camera || '', c.gaze || ''].join('|');
const standFrontEye = c => c.posture === 'stand' && (c.body === 'front' || c.body === 'front_3q') && c.camera === 'eye';
/* 옷 계열 무게 — 목욕 차림(수건 · 페슈테말 · 찜질복 · 가운)이 계획 12.7% · 등록 10.8% 로 계열 가운데 가장 많았다(사용자 2026-11-09 「수건 감는 옷 많이 나오던데 이전부터」).
   목욕 계열 장소 · 세계 안 목욕탕이 많아 그렇다 — 고를 때 무게를 줄이고, 한 카드의 세 세계 통틀어 한 장까지(check) */
const FAM_WEIGHT = { bath: 0.25 };
const famW = sc => FAM_WEIGHT[(sc && sc.ofam) || sc] || 1;
/* 세계 특징 장소(장소 특징 zero_g — 궤도 정거장, 2026-11-26 사용자 「각 세계만의 독특한 특징을 보여줄 수 있는 씬」 → 「무중력은 메카 세계, 사이버펑크도」)에 무게 — 100~200곳 가운데 3곳이라 250컷에 1컷꼴이었다. 메카 · 사이버펑크 묶음에 한 장 안팎 */
/* 세계 특징 장소(wfeat — 궤도 정거장 · 마법 세계 · 증기 세계 · 네온 도시, 2026-11-26): 세계마다 장소 수가 달라(사이버펑크 9 · 판타지 5) 그 풀의 세계 특징 장소 무게 합이 ZG_TOTAL 이 되게 나눈다 */
const ZG_TOTAL = 30, ZG_PLACES = new Set(Object.entries(tree2raw.places || {}).filter(([, f]) => (f || []).includes('wfeat')).map(([k]) => k));
function lean(r, list, count, key = x => x, factor = () => 1) {
  if (!list.length) return undefined;
  const w = list.map(x => wOf((count || {})[key(x)] || 0) * factor(x)), sum = w.reduce((a, b) => a + b, 0);
  let x = r() * sum; for (let i = 0; i < list.length; i++) { x -= w[i]; if (x < 0) return list[i]; }
  return list[list.length - 1];
}
/* 쓴 횟수 꼴 바로잡기 — 옛 꼴(소품 → 횟수)도 받는다 */
const EMPTY_USAGE = () => ({ prop: {}, place: {}, item: {}, preset: {}, posture: {}, expr: {}, ofam: {}, path: {}, time: {}, light: {}, cityWeather: {}, combo: {}, moment: {}, event: {}, evkind: {}, spot: {}, depth: {}, view: {}, shape: {}, aux: {}, pose: {}, parts: {} });   /* pose — 자세 · 몸 · 머리 · 카메라 · 시선 짝(방향형 컷이 덜 쓴 짝부터, 2026-12-17 4단계) */   /* 화면 자리 · 깊이 · 시점 · 자세 꼴 · 보조 축(장소@ · 꼴# — 2026-12-17) */   /* 사건 · 사건 종류(2026-11-29 — 틀 사건은 틀 하나로) */
const usageOf0 = u => (u && (u.place || u.prop || u.preset)) ? { ...EMPTY_USAGE(), ...u } : { ...EMPTY_USAGE(), prop: u || {} };
/* 새로 더한 옷 계열(쓴 횟수 0)은 다른 계열의 가운데 값에서 시작한다 — 안 그러면 「안 쓴 쪽 먼저」 무게로 모든 묶음에 들어갔다(2026-11-03 동탄룩 72묶음 중 72) */
const FAMS = (tree.outfits || []).map(o => o.key);
const FRESH_PLACES = [...(tree.places || []), ...(tree2raw.extra_places || [])].filter(p => p.start_median).map(p => p.key);
/* 새로 더한 옷(표 옷의 start_median — 2026-11-23 장소 보충 옷 열다섯)도 쓴 옷의 가운데 값에서 시작한다 — 시험 계획에서 새 홈웨어 하나가 세계 안 칸마다 뽑혔다 */
const FRESH_ITEMS = (tree.outfits || []).flatMap(o => (o.items || []).filter(i => i.start_median).map(i => i.key));
/* 새로 더한 자세 추천 · 소품(표 start_median — 2026-11-25 몸짓 · 운동 · 게임 · 놀이)도 쓴 횟수의 가운데 값에서 시작 — 안 그러면 안 쓴 값 무게 12 로 묶음마다 뽑혔다 */
const FRESH_PRESETS = (tree2.presets || []).filter(p => p.start_median).map(p => p.key), FRESH_PROPS = (tree2.props || []).filter(p => p.start_median).map(p => p.key);
const usageOf = u => {
  const x = usageOf0(u), used = FAMS.map(k => x.ofam[k] || 0).filter(n => n > 0).sort((a, b) => a - b);
  if (used.length) { const mid = used[Math.floor(used.length / 2)]; x.ofam = { ...x.ofam }; for (const k of FAMS) if (!x.ofam[k]) x.ofam[k] = mid; }
  /* 새로 더한 장소(표 start_median — 2026-11-23 동물 · 돌봄 · 놀이공원)도 쓴 장소의 가운데 값에서 시작한다 — 안 쓴 값 무게 12 라 그대로 두면 한동안 새 장소만 뽑혔다 */
  const pu = Object.values(x.place || {}).filter(n => n > 0).sort((a, b) => a - b);
  if (pu.length) { const mid = pu[Math.floor(pu.length / 2)]; x.place = { ...x.place }; for (const k of FRESH_PLACES) if (!x.place[k]) x.place[k] = mid; }
  const iu = Object.values(x.item || {}).filter(n => n > 0).sort((a, b) => a - b);
  if (iu.length) { const mid = iu[Math.floor(iu.length / 2)]; x.item = { ...x.item }; for (const k of FRESH_ITEMS) if (!x.item[k]) x.item[k] = mid; }
  for (const [f, keys] of [['preset', FRESH_PRESETS], ['prop', FRESH_PROPS]]) { const vu = Object.values(x[f] || {}).filter(n => n > 0).sort((a, b) => a - b); if (vu.length) { const mid = vu[Math.floor(vu.length / 2)]; x[f] = { ...x[f] }; for (const k of keys) if (!x[f][k]) x[f][k] = mid; } }
  return x;
};
/* slot 이 같은 usage 로 여러 번 불린다 — 꼴 바로잡기는 한 번만(읽기만 하므로 같은 답, 2026-11-24 속도) */
const USAGE_OF = new WeakMap(), usageMemo = u => { if (!u || typeof u !== 'object') return usageOf(u); if (!USAGE_OF.has(u)) USAGE_OF.set(u, usageOf(u)); return USAGE_OF.get(u); };
const pathKey = (preset, place) => preset + '@' + place;
/* 화면비(2026-11-23 사용자 「배경이 보이니까 더 시원하네」 → 「다른 공방도 조금씩 해보자」) — 눕는 자세 · 환경 컷 3:2, 허리 위 · 3/4 1:1, 나머지 2:3(표 aspect_rules · 공용 모듈 aspectFor).
   자유 설계 칸 · 게임 코스프레는 2:3. 이미 그린 컷(기록에 aspect 가 없거나 2:3)은 그대로 */
const aspectOf = sc => C2.aspectFor ? C2.aspectFor(T2, sc) : '2:3';

/* 한 칸 — 칸 갈래(kind: life · 노출 갈래 · cosplay · plain)대로 장소 · 의상 · 옷, 그 장소에서 쓸 수 있는 자세 추천 하나(frame 을 주면 그 프레이밍의 추천만).
   wantSig 면 소품 동작을 그 도시의 물건(설계표 hold)으로. 소품 동작은 덜 쓴 소품 쪽으로(무게 1/(1+횟수)², 따로 된 난수 흐름 — game 과 같다).
   장소 · 옷 · 자세 추천(그 자세) · 표정은 다른 카드에서 안 쓴 · 덜 쓴 쪽으로(lean — 2026-11-01). taken — 이 세계 묶음이 벌써 쓴 장소, others — 다른 세계 · 다른 묶음 컷 */
/* 한 묶음 한 장까지(표 once_groups, 2026-11-25 — 몸짓 · 가슴 사이 물건 · 빵 물기 · 게임 · 운동 경기 · 수영 · 공기매트 · 워터파크 · 요가 · 조깅 · 놀이터 · 모래성): 컷이 그 무리의 손 · 소품 동작 · 자세를 쓰면 그 무리 */
const ONCE = tree2.once_groups || {};
const onceOf = c => !c ? [] : Object.keys(ONCE).filter(k => { const o = ONCE[k]; return (o.uses || []).includes(c.use) || (o.postures || []).includes(c.posture) || (o.hands || []).some(h => h === c.right || h === c.left); });
/* 고를 표정 — 소품 동작 · 자세 추천의 exprs(빵 물기 — 입을 벌리지 않는 표정, 몸짓 — 장난 · 당당 · 윙크) */
const exprPool = c => { const u = C2.use(T2, c.use), p = by(tree2.presets, c.preset), base = C2.sceneFeatures(T2, c).includes('allure') ? EXPRS : EXPRS.filter(e => !EXPR_ALLURE.includes(e)); let l = base.filter(e => !EXPR_PRESET_ONLY.includes(e)); for (const x of [u && u.exprs, p && p.exprs]) if (x && x.length) { const k = base.filter(e => x.includes(e) && (l.includes(e) || EXPR_PRESET_ONLY.includes(e))); if (k.length) l = k; } return l; };
/* 아이들이 오는 곳(장소 특징 k_kids — 놀이터, 2026-11-25): 덮인 옷 계열만(표 outfit_rules) · 목선이 열린 옷(cleavage) 안 고름 · 상황 노출 없음 */
const kidsAt = place => C2.placeHas(T2, place).includes('k_kids');
/* 운동 컷(2026-12-09 사용자 「도복(태권도,검도 등), 레슬링복, 싸이클복, 헬스복, 체조복 … 해당 운동 하는 장면과 운동중 일어나는 상황씬 넣어줘(이전에 운동 장면 넣은거 같은데 안나오는듯)」) —
   운동 추천(act sport)은 그 운동 옷(옷 특징 act_* — 자세 outfit)이 정해져야 열리는데 계획기는 추천을 옷보다 먼저 골라 거의 안 나왔다(도시 기록 756컷 중 4컷).
   이제 세계 묶음마다 SPORT_RATE 확률로 보통 칸 하나를 운동 컷으로 — 운동 추천이 되는 곳 · 운동복(active) · 그 추천을 여는 옷을 먼저 고르고 추천은 운동 추천에서만.
   운동 컷은 cut.sport, 칸 갈래는 보통(plain) 그대로 */
const SPORT_RATE = 0.5, SPORT_FAM = 'active', SPORT_VENUE_RATE = 0.75;
const SPORT_PRESETS = (tree2.presets || []).filter(p => p.act === 'sport');
/* 그 운동 옷만 여는 자세(자세 outfit 이 act_*). 운동 컷은 SPORT_VENUE_RATE 만큼 이런 추천이 되는 곳(도장 · 헬스장 …) 먼저 — 아니면 요가 · 조깅처럼 운동복 아무거나 되는 추천도 */
const actPosture = p => /^act_/.test(((tree2.postures || []).find(x => x.key === p.posture) || {}).outfit || '');
/* 운동 장비 옷(도복 · 싱글렛 · 사이클 스킨슈트 · 헬스복 · 체조 레오타드 — 표 outfit_features.venue)은 그 운동 자세가 열리는 곳에서만 입는다 */
const VENUE_ITEMS = new Set(((tree2.outfit_features || {}).venue) || []);
const SPORT_ITEMS = new Map(), SPORT_VENUE = new Map();
function sportItemsAt(place, g) {
  if (!SPORT_ITEMS.has(place)) {
    const sc = { era: ERA, place, ofam: SPORT_FAM, treeV: 2, prop: '' };
    const its = famsAt(place).includes(SPORT_FAM) ? C2.choices(T2, sc, 'item', g) : [];
    const ok = its.map(it => [it, SPORT_PRESETS.filter(p => C2.presetOk(T2, { ...sc, item: it }, p.key, g))]).filter(x => x[1].length);
    SPORT_ITEMS.set(place, ok.map(x => x[0]));
    SPORT_VENUE.set(place, ok.filter(x => x[1].some(actPosture)).map(x => x[0]));
  }
  return SPORT_ITEMS.get(place);
}
const sportVenue = (place, g) => (sportItemsAt(place, g), SPORT_VENUE.get(place));
function slot(r, card, kind = 'plain', { frame = '', wantSig = false, usage = {}, rUse = r, cut = '', cmodest = false, citem = '', taken = new Set(), others = [] , once = false, prune = null, onceUsed = new Set(), hide = false, placeOk = null, sport = false, vr = null } = {}) {
  if ((EXPOSE_TYPES.includes(kind) || kind === 'cosplay') && EXPOSE_NO_FRAME.includes(frame)) return null;   /* 노출 갈래 · 코스프레 컷은 얼굴 클로즈업으로 짜지 않는다 — 옷이 안 보인다 */
  const g = card.g, U = usageMemo(usage), world = card.world || '';
  const venue = sport && r() < SPORT_VENUE_RATE;
  const place = pickPlace(r, card, kind, { cut, taken, others, U, sport: sport ? p => (venue ? sportVenue(p, g) : sportItemsAt(p, g)).length > 0 : null, hide, placeOk: vr ? p => vr.place(p) && (!placeOk || placeOk(p)) : placeOk, vary: !!vr });   /* vr — 새 묶음의 비슷한 장소 · 같은 자세 꼴 · 쏠림 상한(varyRoom) */
  if (!place) return null;
  const bw = wk(world, place), noUse = NOT_USES(bw || world);
  let sc;
  if (kind === 'cosplay') sc = { era: ERA, place, ofam: COS_FAM, item: (citem || cosItem(cut, cmodest)) };   /* 옷을 먼저 — 자세 추천이 그 옷의 특징(성인 재단 allure 등)을 보고 고른다(2026-12-01) */
  else if (EXPOSE_TYPES.includes(kind)) sc = { era: ERA, place, ofam: kind };
  else {
    const fams = plainFams(place).filter(f => famHerOk(card.city, f) && !(prune && others.some(o => o.place === place && o.ofam === f))); if (!fams.length) return null;   /* prune — 다른 세계 · 묶음이 이 곳에 입힌 계열은 처음부터 안 고른다(check 와 같은 규칙) */   /* 노출 갈래 · 코스프레는 정해 둔 칸 한 장씩만 */
    sc = { era: ERA, place, ofam: lean(r, fams, U.ofam, x => x, f => famW(f) * (C2.awkward(T2, f, place).length ? AWKWARD_WEIGHT : 1)) };
    if (sport) {   /* 운동 컷 — 운동복 · 그 곳의 운동 추천을 여는 옷 먼저(덜 쓴 옷 쪽으로) */
      if (!fams.includes(SPORT_FAM)) return null;
      const its = (venue ? sportVenue(place, g) : sportItemsAt(place, g).filter(k => !VENUE_ITEMS.has(k))).filter(k => worldOk(bw, (C2.item(T2, SPORT_FAM, k) || {}).en) && herOk(card.city, k) && !(prune && prune.outfits.has(SPORT_FAM + '/' + k)));
      if (!its.length) return null;
      sc = { era: ERA, place, ofam: SPORT_FAM, item: lean(r, its, U.item) };
    }
  }
  sc.treeV = 2; sc.prop = wantSig ? '0' : '';
  const presets = presetsAt(sc, g).filter(p => (!sport || (p.act === 'sport' && (!venue || actPosture(p)))) && !onceOf(p).some(x => onceUsed.has(x)) && (sport || !frame || p.frame === frame) && (!wantSig || p.prop_kind) && !(once && C2.presetOnce && C2.presetOnce(T2, p.key)) && !(prune && (prune.presets.has(p.key) || !prune.fits(p, kind))) && (!vr || vr.preset(p)));   /* 한 장까지 추천(표 preset_once)은 이미 쓴 캐릭터면 뺀다 — 2026-11-23 */
  if (!presets.length) return null;
  const rp = list => pick(r, list);
  /* 자세 추천 — 그 추천과 그 자세의 횟수를 함께(선 자세가 절반이 넘었다 — 2026-11-01 기록 434장) */
  const pw = presets.map(p => (p.body === 'back' ? BACK_WEIGHT : 1) * Math.pow(2, -(C2.presetBias ? C2.presetBias(T2, p.key) : 0)) * wOf(U.preset[p.key] || 0) * Math.sqrt(wOf(U.posture[p.posture] || 0)) * wOf(U.path[pathKey(p.key, sc.place)] || 0) * (p.pose ? POSE_WEIGHT : 1) * Math.sqrt(wOf((U.combo || {})[comboKey(p)] || 0)) * (standFrontEye(p) ? 0.5 : 1) * (vr ? sibShapeW(U, p.key) * vr.weight(p) : 1));   /* 새 묶음 — 같은 자세 꼴의 다른 추천을 쓴 횟수도(2026-12-17) */
  let px = r() * pw.reduce((a, b) => a + b, 0), chosen = presets[presets.length - 1];
  for (let i = 0; i < presets.length; i++) { px -= pw[i]; if (px < 0) { chosen = presets[i]; break; } }
  sc = C2.repair(T2, C2.applyPreset(T2, sc, chosen.key), g, rp);
  if (wantSig) {
    const sig = C2.choices(T2, sc, 'use', g).filter(k => C2.use(T2, k).prop === 'signature');
    if (!sig.length) return null;
    sc = { ...sc, use: pick(r, sig) };
  }
  const items0 = C2.choices(T2, sc, 'item', g).filter(k => (kind === 'cosplay' ? cosWorldOk : worldOk)(bw, (C2.item(T2, sc.ofam, k) || {}).en) && (kind === 'cosplay' || hide || !backTraits(card.key, world) || !backCovered((C2.item(T2, sc.ofam, k) || {}).en)) && herOk(card.city, k) && (!VENUE_ITEMS.has(k) || sportVenue(sc.place, g).includes(k)));
  const items = prune && kind !== 'cosplay' ? items0.filter(k => !prune.outfits.has(sc.ofam + '/' + k)) : items0;   /* prune — 다른 세계 · 묶음이 입은 옷은 처음부터 안 고른다(check 와 같은 규칙) */
  if (prune && items0.length && !items.length) return null;
  if (!items.length && (!worldOk(bw, (C2.family(T2, sc.ofam) || {}).en) || !famHerOk(card.city, sc.ofam))) return null;
  if (kind === 'cosplay') { if (!items.includes((citem || cosItem(cut, cmodest)))) return null; sc.item = (citem || cosItem(cut, cmodest)); }   /* 재단은 pickCosplay 가 정했다 · 성인 캐릭터는 성인판 옷(있으면) */
  else if (sport && sc.item && items.includes(sc.item)) { /* 운동 컷 — 먼저 고른 운동복 그대로 */ }
  else { const pool = C2.classLean ? C2.classLean(T2, sc.ofam, items, k => (U.item || {})[k] || 0) : items; sc.item = pool.length ? lean(r, pool, U.item) : ''; }   /* 실루엣 갈래 — 덜 쓴 갈래의 옷 먼저(공용 모듈 classLean, 2026-11-23) */
  sc = C2.repair(T2, sc, g, rp);
  if (!wantSig && sc.use && !sigProp(sc)) {
    const alt = C2.choices(T2, sc, 'use', g).filter(k => !onceOf({ use: k }).some(x => onceUsed.has(x)) && C2.use(T2, k).prop !== 'signature' && !noUse.includes(k));
    if (alt.length > 1) {
      const n = p => DRINKS.includes(p) ? DRINKS.reduce((a, d) => a + (U.prop[d] || 0), 0) : (U.prop[p] || 0);
      const u = weighted(rUse, Object.fromEntries(alt.map(k => [k, 1 / Math.pow(1 + n(C2.use(T2, k).prop), 2)])));
      const next = C2.set(T2, sc, 'use', u, g, rp);
      if (next.use === u) sc = next;
    }
  }
  if (wantSig && !sigProp(sc)) return null;
  if (sc.use && noUse.includes(sc.use)) return null;   /* 그 세계에서 어색한 소품 동작(화면을 보는 · 셀카) */
  if (!(kind === 'cosplay' ? cosWorldOk : worldOk)(bw, outfitEn(sc))) return null;
  if (hide && (isGear(sc) || kidsAt(sc.place) || C2.companionAt(T2, sc.place))) return null;   /* 숨기 컷 — 무기 손질 · 놀이터 · 동물 돌봄 없음 */
  const body = by(tree2.body, sc.body), head = by(tree2.head, sc.head);
  if (onceOf(sc).some(x => onceUsed.has(x))) return null;   /* 한 묶음 한 장까지(once_groups) */
  if (kidsAt(sc.place) && (C2.features(T2, sc.ofam, sc.item).includes('cleavage') || sc.situ)) return null;   /* 놀이터 — 목선이 열린 옷 · 상황 노출 없음 */
  sc.expr = body && body.face_hidden && !(head && head.look_back) ? '' : pick(r, exprPool(sc));   /* 표정은 고르게 — 덜 쓴 쪽 무게(lean)를 걸면 덜 쓴 극단 표정으로 쏠렸다(2026-11-03) */
  sc.axes = { ...FIXED_AXES }; sc.aspect = aspectOf(sc); sc.unlocked = [];
  if (hide) sc.hide = true;   /* 화면비 — 자세 · 프레이밍이 정해진 뒤(공용 모듈 aspectFor, 2026-11-23) */
  return sc;
}

/* 같은 옷 열쇠(세계끼리 · 묶음끼리 돌려입지 않는다 — check) */
const outfitKeyOf = c => isCosplay(c) ? 'cosplay/' + ((c.cosplay || {}).game || '') + '/' + normName((c.cosplay || {}).character) + '/' + ((c.cosplay || {}).cut || '')   /* 코스프레는 게임 · 캐릭터 · 재단이 같을 때만 같은 옷 */
  : c.item ? c.ofam + '/' + c.item : (c.ofam && c.ofam !== 'everyday' ? c.ofam : '');
/* 묶음 규칙 — 틀린 것 목록. base 는 이미 있는 컷(그 세계): 그것들이 벌써 넘긴 한도는 그만큼 올려 준다.
   size — 그 묶음의 장수(기본 CASUAL_N 열한 장, 옛 판 묶음은 casualSize(화풍) 열 장 — 열 장 묶음은 「… 컷이 없다」 · 인물 사건 필수를 안 본다).
   noChar — 인물 사건을 받을 칸이 없는 다시 짜기(남은 칸이 자유 설계 · 코스프레뿐)라 인물 사건 필수를 안 본다(plan 이 정한다) */
function check(cuts, card, base = [], others = [], { size = CASUAL_N, noChar = false } = {}) {
  const all = [...base, ...cuts], errs = [];
  /* 장면 규칙은 장면 컷만 — 자유 설계 칸(sfree)은 장소 · 구도 · 시대를 맡은 쪽이 짓는다(2026-11-11) */
  const sc = c => !c.sfree, sAll = all.filter(sc), sBase = base.filter(sc), sCuts = cuts.filter(sc);
  const count = (f, xs) => xs.reduce((m, c) => { const k = f(c); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});
  const over = (name, f, most, xs = sAll, bs = sBase) => {
    const m = count(f, xs), b = count(f, bs);
    Object.entries(m).forEach(([k, n]) => { if (n > Math.max(most, b[k] || 0)) errs.push(`${name} ${k} 가 ${n} 번(${most} 번까지)`); });
  };
  const complete = all.length >= size;   /* 「… 컷이 없다」 는 묶음이 다 찬 때만(있는 컷 위에 몇 장 더 짤 때는 뒤에 올 칸) — 열 장 옛 묶음은 열한 장 묶음으로 보면 덜 찬 묶음이라 그대로 통과 */
  /* 필수 — 노출 갈래 셋 다(2026-11-20) */
  for (const f of EXPOSE_TYPES) if (complete && !sAll.some(c => requiredType(c) === f)) errs.push(`필수 노출 갈래 ${f} 컷이 없다`);
  over('장소', c => c.place, 1);
  over('장소 묶음', c => (C2.place(T2, c.place) || {}).group, 2);
  over('의상 계열', c => c.ofam !== 'everyday' && c.ofam, 1);
  over('평상복', c => c.ofam === 'everyday' && c.ofam, 2);
  for (const f of FRAMES) over('프레이밍', c => c.frame === f && f, C2.frameCap ? C2.frameCap(T2, Math.max(SCENE_N, sAll.length), f) : Math.max(1, Math.ceil(Math.max(SCENE_N, sAll.length) / FRAMES.length)));   /* 구도 몫 한도(2026-12-15) — 몫보다 하나 더까지, 가까운 둘은 몫 무리 수까지 */   /* 장면 컷 여덟 · 프레이밍 여섯 — 한 가지 두 번까지 */
  over('자세 추천', c => c.preset, 1);
  for (const gk of Object.keys(ONCE)) over('한 장까지(' + (ONCE[gk].ko || gk) + ')', c => onceOf(c).includes(gk) && gk, 1);   /* 표 once_groups(2026-11-25) */
  if (backTraits(card.key, card.world || '')) for (const c of cuts) if (!c.sfree && !c.ofree && !c.hide && !isCosplay(c) && backCovered(outfitEn(c))) errs.push(`칸 ${c.n || '?'}: 등 덮는 옷(back_cover) — ${card.key} 는 전승 세계에서 날개 · 꼬리가 보여야 한다`);
  for (const c of cuts) {
    if (c.expr && !c.event && exprPool(c).length < EXPRS.length && !exprPool(c).includes(c.expr)) errs.push(`칸 ${c.n || '?'}: 표정 ${c.expr} 는 이 동작 · 추천에 안 맞는다(exprs)`);
    if (kidsAt(c.place) && (C2.features(T2, c.ofam, c.item).includes('cleavage') || c.situ)) errs.push(`칸 ${c.n || '?'}: 놀이터 — 목선이 열린 옷 · 상황 노출은 안 쓴다`);
  }
  /* 하는 일 갈래(표 presets[].act — 이동 · 야영 · 손보기 · 집안일 · 채비 · 살피기 · 걷기 · 쉬기 · 먹고 마시기 · 카메라용 몸짓)는 묶음에 두 장까지(2026-11-13 — 한 사람의 묶음이 한 갈래로 몰리지 않게) */
  over('하는 일 갈래', c => (by(tree2.presets, c.preset) || {}).act, ACT_MOST);
  /* 몸 방향 — 자세 추천 59 의 몸 방향이 사실상 셋(앞 3/4 · 앞 · 옆 — 뒤 3/4 · 뒤는 하나씩)이라 장면 컷 여덟이면 한 가지 세 번까지(2026-11-20, 다섯 장일 땐 두 번) */
  over('몸 방향', c => c.body, Math.max(2, Math.ceil(Math.max(SCENE_N, sAll.length) / 3)));
  over('머리 어깨 너머', c => (by(tree2.head, c.head) || {}).look_back && 'over_shoulder', 1);
  over('소품', c => { const u = C2.use(T2, c.use); return u && u.prop !== 'signature' && u.prop; }, 1);   /* 그 도시의 물건은 아래 「두 장까지」 가 센다 */
  over('마실 것', c => { const u = C2.use(T2, c.use); return u && DRINKS.includes(u.prop) && 'drink'; }, 1);
  over('그 도시의 물건', c => sigProp(c) && 'signature', 2);
  over('어색한 조합', c => C2.awkward(T2, c.ofam, c.place).length && 'awkward', 1);
  for (const c of cuts) if (EXPOSE_TYPES.includes(requiredType(c)) && EXPOSE_NO_FRAME.includes(c.frame)) errs.push(`칸 ${c.n || '?'}: 노출 갈래 컷은 얼굴 클로즈업에 두지 않는다`);
  over('동탄룩', c => c.ofam === 'dongtan' && 'dongtan', 1);
  /* 필수 — 생활 장면 컷 한 장(lifeMust, 2026-11-20 「서울 장면은 … 또 하나의 필수 컷으로」): 그 도시 생활 장면에서, 노출 갈래 · 코스프레 · 상황 노출이 아닌 컷 */
  over('신수 장소 필수', c => c.lifeMust && 'life', 1);
  for (const c of cuts) {
    if (!c.lifeMust) continue;
    if (!lifeOf(c.place)) errs.push(`칸 ${c.n || '?'}: 신수 장소 필수 컷의 장소 ${c.place} 가 이 공방 장소(전승의 땅 · 도시괴담 · 꿈 · 세계 목록)가 아니다`);
    if (requiredType(c) || isCosplay(c) || c.situ) errs.push(`칸 ${c.n || '?'}: 신수 장소 필수 컷은 노출 갈래 · 코스프레 · 상황 노출이 아닌 컷`);
  }
  if (complete && !sAll.some(c => c.lifeMust)) errs.push(`신수 장소 필수 컷이 없다 — 이 공방 장소에서 한 장`);
  /* 사람 사이에 숨기(2026-12-05 결정 3) — 묶음에 꼭 한 장, 신수 장소 · 보통 컷, 숨기를 받는 곳, 사건 · 상황 노출 · 무기 손질 없음 */
  over('사람 사이에 숨기', c => c.hide && 'hide', 1);
  if (complete && size >= CASUAL_N && !sAll.some(c => c.hide)) errs.push('사람 사이에 숨기 컷이 없다 — 신수 장소 · 보통 칸 한 장');
  for (const c of cuts) {
    if (!c.hide) continue;
    if (!['life', 'plain'].includes(kindOf(c))) errs.push(`칸 ${c.n || '?'}: 숨기 컷은 신수 장소 · 보통 컷(이 컷은 ${kindOf(c)})`);
    if (!P.hideOk(BC, T2, c.place)) errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 숨기를 받지 않는다(장소 줄 hide · hide.general_groups)`);
    if (c.event || c.situ || isGear(c)) errs.push(`칸 ${c.n || '?'}: 숨기 컷엔 사건 · 상황 노출 · 무기 손질이 없다`);
  }
  /* 표지(2026-12-05 결정 6) — signize 가 정한다. 코스프레엔 없다 · 무기 손질 컷은 진짜 무기(장신구 없음) · 장신구 자리는 그 컷이 받는 곳 · 입는 장비는 받는 컷의 반 */
  over('표지 장신구 자리', c => c.charm, Math.ceil(size / P.CHARM_SPOTS.length), all, base);   /* 신수 공방 그대로(열한 장 → 셋). 열 장 판엔 (size + 1) 로 셋을 맞췄었다 */
  for (const c of cuts) {
    if (isCosplay(c) && (c.charm || c.worn)) errs.push(`칸 ${c.n || '?'}: 코스프레 컷엔 표지(charm · worn)가 없다`);
    else if (isGear(c) && c.charm) errs.push(`칸 ${c.n || '?'}: 무기 손질 컷은 진짜 무기 — 장신구 자리(charm) 없음`);
    else if (c.charm && !charmSpots(c).includes(c.charm)) errs.push(`칸 ${c.n || '?'}: 장신구 자리 ${c.charm} 는 이 컷에서 안 쓴다(${charmSpots(c).join(' · ')})`);
    else if (complete && !c.charm && !isCosplay(c) && !isGear(c)) errs.push(`표지 장신구 자리가 없다 — 칸 ${c.n || '?'}`);
    if (c.worn && !wornKind(c, card.world || '')) errs.push(`칸 ${c.n || '?'}: 입는 장비 디테일(worn)은 신수 장소 · 보통 컷만(수영복 · 란제리풍 · 목욕 · 숨기 · 무기 손질 · 전승 세계 빼고)`);
  }
  /* 세계컷 색 · 디테일(2026-12-11) — 코스프레 · 자유 설계 · (색은) 색이 박힌 옷엔 없다 · 색 컷엔 옷 색 묶음 · shade 없음 · 묶음에 넷 · 셋까지 */
  for (const c of cuts) {
    if (c.wcol && !wcolOk(c)) errs.push(`칸 ${c.n || '?'}: 세계컷 색은 코스프레 · 자유 설계 · 색이 박힌 옷엔 없다`);
    if (c.wcol && (c.color || c.shade)) errs.push(`칸 ${c.n || '?'}: 세계컷 색 컷에 옷 색 ${c.color || c.shade} — 색 구성이 둘`);
    if (c.wdet && !wdetOk(c)) errs.push(`칸 ${c.n || '?'}: 세계컷 디테일은 코스프레 · 자유 설계엔 없다`);
  }
  for (const [f, most, ko] of [['wcol', WCOL_N, '세계컷 색'], ['wdet', WDET_N, '세계컷 디테일']]) { const n = all.filter(c => c[f]).length; if (n > most) errs.push(`${ko} 컷이 ${n} 장(${most} 장까지)`); }
  if (complete) {
    const el = all.filter(c => wornKind(c, card.world || '')), n = el.filter(c => c.worn).length;
    if (n < Math.floor(el.length / 2) || n > Math.ceil(el.length / 2)) errs.push(`입는 장비 디테일 컷이 ${n} 장 — 받는 컷 ${el.length} 장의 반`);
  }
  /* 필수 — 코스프레 한 장(원소 2026-11-15 에서 옮김 · 2026-12-01 게임 / 애니 · 만화 번갈아) */
  over('게임 코스프레', c => isCosplay(c) && 'cosplay', 1);
  if (complete && !sAll.some(isCosplay)) errs.push('게임 코스프레 컷이 없다 — 필수');
  for (const c of cuts) {
    if (!isCosplay(c)) continue;
    const cs = c.cosplay || {}, src = cosSrc(cs), sk = COS_SOURCE_KO[src], gm = cosGame(cs), cut = cutOfItem(c.item), ch = cosChar(gm, cs.character), modest = !!(ch && ch.modest);
    if (cs.source && !COS_SOURCES.includes(cs.source)) errs.push(`칸 ${c.n || '?'}: 코스프레 원천 ${cs.source} 는 game · anime 가 아니다`);
    if (COS_NO_FRAME.includes(c.frame)) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레 컷의 프레이밍 ${c.frame} — 코스튬이 안 보인다`);
    if (c.color || c.denier) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레 컷엔 옷 색 · 데니어를 얹지 않는다`);
    if (!gm) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레의 ${src === 'anime' ? '작품' : '게임'} ${cs.game || '없음'} 이 목록에 없다`);
    else if (!cosWorldOk(card.world || '', [gm.en, gm.character, gm.outfit].join(' '))) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레 ${gm.key} 의 글에 ${card.world} 금지 낱말`);
    else if (!gm.many && cs.character !== gm.character) errs.push(`칸 ${c.n || '?'}: ${gm.key} 의 캐릭터는 ${gm.character}`);
    else if (gm.many && !String(cs.character || '').trim()) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레의 캐릭터가 비었다 — 계획기가 정한다`);
    if (!cs.cut || cs.cut !== cut) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레의 재단 ${cs.cut || '없음'} 이 옷 ${c.item || '없음'} 과 다르다`);
    else if (gm && ch && c.item !== (cs.outfit ? cs.outfit.key : cosItem(cut, modest))) errs.push(`칸 ${c.n || '?'}: ${modest ? '수위 낮춤' : '성인'} 캐릭터 ${cs.character} 의 ${cut} 옷은 ${cosItem(cut, modest)} — ${c.item}`);
    if (c.place && !cosPlace(c.place)) errs.push(`칸 ${c.n || '?'}: ${sk} 코스프레 장소 ${c.place} 는 그 계열을 받지 않는다`);
    if (cut && !cosCutOk(cut, c.place)) errs.push(isWater(c.place) ? `칸 ${c.n || '?'}: 물가 ${c.place} 엔 수영복 재단(${COS_SWIM.join(' · ')})만` : `칸 ${c.n || '?'}: 재단 ${cut} 은 물가(수영장 · 해변)에서만 — ${c.place}`);
    /* 수위 낮춤(modest) 캐릭터 — 덮는 재단만 · 도발 자세(옷 특징 allure) · 상황 노출 · 노출 올리기 없음(2026-12-01) */
    if (modest) {
      if (cut && !cutsFor(ch).includes(cut)) errs.push(`칸 ${c.n || '?'}: 수위 낮춤 캐릭터 ${cs.character} 는 덮는 재단(${COS_COVERED.join(' · ')})만 — ${cut}`);
      if (c.situ) errs.push(`칸 ${c.n || '?'}: 수위 낮춤 캐릭터 ${cs.character} 코스프레엔 상황 노출 없음`);
      if (C2.sceneFeatures(T2, c).includes('allure') || (c.expr && EXPR_ALLURE.includes(c.expr))) errs.push(`칸 ${c.n || '?'}: 수위 낮춤 캐릭터 ${cs.character} 코스프레엔 도발 자세 · 표정 없음`);
      if (c.axes && c.axes.skin_exposure && c.axes.skin_exposure !== 'low') errs.push(`칸 ${c.n || '?'}: 수위 낮춤 캐릭터 ${cs.character} 코스프레는 노출 low — ${c.axes.skin_exposure}`);
    }
  }
  /* 화면비 — 새 컷은 계획대로(aspectFor). 이미 그린 컷은 2:3 이라 2:3 도 받는다. 자유 설계 칸은 칸을 정한 뒤 2:3 으로 맞춘다 */
  for (const c of cuts) if (c.aspect && c.aspect !== '2:3' && !c.ofree && !c.sfree && c.aspect !== aspectOf(c)) errs.push(`칸 ${c.n || '?'}: 화면비 ${c.aspect} 가 계획(${aspectOf(c)})과 다르다`);
  /* 상황 노출 — 묶음에 한 장 늘(원소 SITU_RATE = 1 꼴, 2026-11-20 — 보통 컷, 2026-12-01 부터 성인 캐릭터 코스프레 컷도 · 필수 노출 갈래 · 자유 칸 · 수위 낮춤 코스프레엔 없다) */
  over('상황 노출', c => c.situ && 'situ', 1);
  for (const c of cuts) if (c.situ && !situKind(c)) errs.push(`칸 ${c.n || '?'}: 상황 노출은 보통 컷 · 성인 캐릭터 코스프레 컷에만(이 컷은 ${kindOf(c)})`);
  for (const c of cuts) if (c.situ && !P.situFits(c.situ, outfitEn(c))) errs.push(`칸 ${c.n || '?'}: 상황 ${c.situ} 는 이 옷에 안 맞는다`);
  for (const c of cuts) if (c.situ && SITU_NO_FRAME.includes(c.frame)) errs.push(`칸 ${c.n || '?'}: 상황 노출은 얼굴 클로즈업에 두지 않는다`);
  if (complete && !sAll.some(c => c.situ)) errs.push('상황 노출 컷이 없다 — 보통 컷 한 장');
  /* 자유 설계 둘 — 옷 자유 한 장 · 갈래 자유 한 장(노출 갈래 하나 + 열린 상황, 그 갈래 필수 컷의 옷은 gnot 으로 피한다) */
  over('옷 자유', c => c.ofree && 'ofree', 1, all, base);
  over('갈래 자유', c => c.gfree && 'gfree', 1, all, base);
  if (complete && !all.some(c => c.ofree)) errs.push('옷 자유 컷이 없다 — 자유 설계 한 장');
  if (complete && !all.some(c => c.gfree)) errs.push('갈래 자유 컷이 없다 — 노출 갈래 하나를 묶은 자유 설계 한 장');
  const situs = sAll.map(c => c.situ).filter(Boolean);
  for (const c of cuts) {
    if (c.ofree && c.gfree) errs.push(`칸 ${c.n || '?'}: 옷 자유와 갈래 자유는 다른 칸`);
    if (!c.gfree) continue;
    if (!c.sfree) errs.push(`칸 ${c.n || '?'}: 갈래 자유 컷은 자유 설계(sfree) 칸이다`);
    if (!EXPOSE_TYPES.includes(c.gfree)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 갈래 ${c.gfree} 는 필수 노출 갈래(${EXPOSE_TYPES.join(' · ')})가 아니다`);
    const req = sAll.find(x => requiredType(x) === c.gfree);
    if (req && req.item && c.gnot !== req.item) errs.push(`칸 ${c.n || '?'}: 갈래 자유가 피할 옷(gnot)이 ${c.gfree} 필수 컷의 옷 ${req.item} 이 아니다 — ${c.gnot || '없음'}`);
    if (c.gsitu === 'free') { /* 열린 상황(2026-11-11) */ }
    else if (!SITUS.includes(c.gsitu)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 상황(gsitu)이 'free' 도 상황 표에도 없다 — ${c.gsitu || '없음'}`);
    else if (situs.includes(c.gsitu)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 상황 ${c.gsitu} 가 상황 노출 컷과 같다`);
  }
  if (card.g.signature_hold.length && sAll.length >= 3 && !sAll.some(sigProp)) errs.push('그 도시의 물건을 든 컷이 없다(한두 장)');
  if (sAll.length >= 3) {
    if (!sAll.some(c => FAR.includes(c.frame))) errs.push('먼 컷(전신·환경)이 없다');
    if (!sAll.some(c => NEAR.includes(c.frame))) errs.push('가까운 컷(허리 위·가슴 위·클로즈업)이 없다');
  }
  /* 장소 — 그 도시의 생활 장면 또는 일반 장소(버전1 트리 장소 · 그 세계 금지 낱말 없음), 시간 · 계절 · 날씨는 생활 장면표(생활 장면은 받는 것만, 일반 장소는 장소 특징) */
  const world = card.world || '', seasons = SEASONS(card.city), weathers = WEATHERS(card.city);
  for (const c of sCuts) {
    const ls = lifeOf(c.place), pr = placeRules(c.place), where = '장소 ' + c.place, bw = wk(world, c.place), noUse = NOT_USES(bw || world);
    if (ls ? (ls.city && ls.city !== card.key) : !GEN.has(c.place)) { errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 ${card.key} 의 장소(이 공방 장소 · 일반 장소)가 아니다`); continue; }
    { const only = (C2.place(T2, c.place) || {}).worlds_only; if (only && !only.includes(world)) { errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 ${only.join(' · ')} 세계에만 있다(${world})`); continue; } }   /* 궤도 정거장은 사이버펑크만(2026-11-26) */
    if (!worldOk(bw, placeText(c.place, world))) errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 의 글에 ${bw} 금지 낱말`);
    if (c.placeParts && (!(c.placeParts.core || '').trim() || !(c.placeParts.details || []).length)) errs.push(`칸 ${c.n || '?'}: 장소 조각(placeParts)에 core · details 가 없다`);
    else if (c.placeParts && !worldOk(bw, P.partsText(c.placeParts))) errs.push(`칸 ${c.n || '?'}: 장소 조각 글에 ${bw} 금지 낱말`);   /* 2026-12-17 5단계 */
    if (ls && ls.outfits && !ls.outfits.includes(c.ofam)) errs.push(`칸 ${c.n || '?'}: 장면 ${ls.key} 에서 의상 계열 ${c.ofam} 은 안 고른다(장면표 outfits)`);
    if (!(isCosplay(c) ? cosWorldOk : worldOk)(bw, outfitEn(c))) errs.push(`칸 ${c.n || '?'}: 옷 「${outfitEn(c)}」 에 ${world} 금지 낱말`);
    if (c.shade && !((COLOR_ROW(c.color) || {}).shades || []).some(x => x.key === c.shade)) errs.push(`칸 ${c.n || '?'}: shade ${c.shade} 는 옷 색 묶음 ${c.color || '없음'} 의 것이 아니다`);   /* 여러 색 조합(2026-12-07) */
    if (!herOk(card.city, c.item) || (!c.item && !c.outfit && !famHerOk(card.city, c.ofam))) errs.push(`칸 ${c.n || '?'}: 전통 의상 ${c.item || c.ofam} 은 ${card.city} 것이 아니다(data/anagram-casual.json heritage)`);
    if (c.use && noUse.includes(c.use)) errs.push(`칸 ${c.n || '?'}: 소품 동작 ${c.use} 는 ${world} 에서 안 쓴다(세계 소품 사전 not_uses)`);
    if (c.time && !(TIMES.some(x => x.key === c.time) && (!pr.times || pr.times.includes(c.time)))) errs.push(`칸 ${c.n || '?'}: 시간대 ${c.time} 는 생활 장면표 times · ${where} 밖`);
    if (c.season && !(seasons.some(x => x.key === c.season) && (!pr.seasons || pr.seasons.includes(c.season)))) errs.push(`칸 ${c.n || '?'}: 계절 ${c.season} 는 ${card.city} 표 · ${where} 밖`);
    const wx = c.cityWeather && weathers.find(x => x.key === c.cityWeather);
    if (c.cityWeather && !(wx && !pr.indoor && (!pr.weathers || pr.weathers.includes(c.cityWeather)) && (!wx.seasons || wx.seasons.includes(c.season)) && (!wx.times || wx.times.includes(c.time)))) errs.push(`칸 ${c.n || '?'}: 날씨 ${c.cityWeather} 는 ${card.city} 표 · 그 계절 · 시간대 · 실외 밖`);
    if (c.weather) errs.push(`칸 ${c.n || '?'}: 트리 날씨(weather)는 쓰지 않는다 — 생활 장면표 날씨(cityWeather)`);
    if (c.moment && !(momentFits(bw || world, c.moment) && C2.momentOk(T2, c, by(tree2.moments, c.moment)))) errs.push(`칸 ${c.n || '?'}: 순간 ${c.moment} 은 이 장면 · ${world} 에 안 맞는다(표 moments)`);
    if (c.moment && !momentSituOk(c, c.moment)) errs.push(`칸 ${c.n || '?'}: 순간 ${c.moment} 은 상황 노출 ${c.situ} 와 부딪친다(표 moments not_situ)`);
  }
  for (const c of sCuts) {
    const fixed = C2.repair(T2, { ...c }, card.g);
    for (const k of C2.ORDER) if ((fixed[k] || '') !== (c[k] || '')) errs.push(`칸 ${c.n || '?'}: ${k}=${c[k]} 는 트리에서 못 고른다`);
  }
  /* 세계끼리 · 묶음끼리 장면을 돌려쓰지 않는다(2026-11-02 — 세 세계에 같은 장면 한 벌을 쓴 일). 같은 장소(생활 장면 · 일반 장소)는 옷 계열까지 같을 때만 막는다(같은 곳을 세 세계로 —
     일반 장소도 World 줄이 그 세계로 바꾼다, 2026-11-20). 다만 노출 갈래 · 코스프레 칸은 그 계열을 받는 곳이 다 찼으면(남은 곳 0) 같은 계열도 된다(필수 칸만).
     장소 · 옷과 상관없이 같은 자세 추천(= 같은 구도)도 안 된다(사용자 「같은 구도의 장면」) */
  /* 같은 옷도 세계끼리 · 묶음끼리 돌려입지 않는다(사용자 2026-11-08 「무협에서 니트 상의했으면 메카에서도 …」 → 「응 막아줘」) — 옷(item)이 같으면, 옷 없이 계열만이면 그 계열(평상복 계열 자체는 빼고) */
  const outfitKey = outfitKeyOf;
  for (const c of sCuts) {
    if (others.some(o => o.place && o.place === c.place && o.ofam === c.ofam)) {
      const kind = kindOf(c), fixed = EXPOSE_TYPES.includes(kind) || kind === 'cosplay';
      const left = fixed ? openPlaces(card, kind, cutOfItem(c.item), others).filter(p => !sAll.some(x => x !== c && x.place === p)) : [];
      if (!fixed || left.length) errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 다른 세계 · 다른 묶음이 같은 옷 계열(${c.ofam})로 쓴 곳`);
    }
    if (C2.presetOnce && C2.presetOnce(T2, c.preset) && [...sCuts.filter(o => o !== c), ...others].some(o => C2.presetOnce(T2, o.preset))) errs.push(`칸 ${c.n || '?'}: 두 손 모으기 · 무릎 꿇기 · 쉿 자세 추천은 한 캐릭터(세 세계 · 묶음 통틀어) 한 장까지 — ${c.preset}`);
    if (c.preset && others.some(o => o.preset === c.preset)) errs.push(`칸 ${c.n || '?'}: 자세 추천 ${c.preset} 는 다른 세계 · 다른 묶음이 쓴 구도`);
    const ok = outfitKey(c); if (ok && others.some(o => outfitKey(o) === ok)) errs.push(`칸 ${c.n || '?'}: 옷 ${ok} 는 다른 세계 · 다른 묶음이 입은 옷`);
    if (c.ofam === 'bath' && others.some(o => o.ofam === 'bath')) errs.push(`칸 ${c.n || '?'}: 목욕 차림은 한 카드의 세계 셋 통틀어 한 장까지(2026-11-09)`);
  }
  /* 사건(2026-11-29 — eventize): 공통 사건(인물 사건 말고) 장면 컷 EVENT_N 장까지 · 필수 노출 갈래 컷 REQ_EVENT_MAX 장까지 · 인물 사건(도시 사건 types) TYPE_EVENT_MAX 장까지, 한 묶음 안에서 사건 · 종류가 안 겹치고,
     사건은 그 장면 · 세계 · 도시에 되는 것(공용 모듈 eventOk + eventFits) · 넓은 컷, 사건 종류는 자유 설계 칸에만.
     인물 사건 필수(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」): 열한 장 묶음이 다 차면 인물 사건이 꼭 한 장(새 계획만 — 열 장 옛 묶음 · 이미 그린 것은 그대로) */
  const evCnt = (xs, f) => xs.filter(f).length, evMost = (f, most) => Math.max(most, evCnt(base, f));
  if (evCnt(all, c => c.event && !isCharEvent(c)) > evMost(c => c.event && !isCharEvent(c), EVENT_N)) errs.push(`공통 사건 컷이 ${evCnt(all, c => c.event && !isCharEvent(c))} 장(인물 사건 말고 장면 컷 ${EVENT_N} 장까지)`);
  if (evCnt(all, c => c.event && isReq(c)) > evMost(c => c.event && isReq(c), REQ_EVENT_MAX)) errs.push(`필수 갈래 컷(노출 갈래 · 게임 코스프레)의 사건이 ${REQ_EVENT_MAX} 장 넘게`);
  if (evCnt(all, isCloseEvent) > evMost(isCloseEvent, CLOSE_EVENT_MAX)) errs.push(`가까운 사건 컷(${CLOSE_EVENT_FRAMES.join(' · ')})이 ${evCnt(all, isCloseEvent)} 장(${CLOSE_EVENT_MAX} 장까지 — 2026-11-30 거리 섞기)`);
  if (evCnt(all, isCharEvent) > evMost(isCharEvent, TYPE_EVENT_MAX)) errs.push(`인물 사건(신수 사건 types)이 ${TYPE_EVENT_MAX} 장 넘게`);
  if (complete && size >= CASUAL_N && !noChar && !all.some(isCharEvent)) errs.push(`인물 사건 컷이 없다 — 그 신수 전설의 사건(creatures.<신수>.events) 한 장`);
  over('사건', c => c.event && evFamily(c.event), 1, all, base);
  over('사건 종류', eventKind, 1, all, base);
  over('사건 있는 자유 설계 칸', c => c.sfree && c.evkind && 'free', 1, all, base);   /* 2026-12-03 — 자유 설계 칸 둘 가운데 한 칸만. 옛 묶음(둘 다)은 base 로 통과 */
  const evSub = eventSubject(card);
  for (const c of cuts) {
    if (c.evkind && (!c.sfree || c.event || !EVENT_KINDS.includes(c.evkind))) errs.push(`칸 ${c.n || '?'}: 사건 종류 ${c.evkind} 는 자유 설계 칸에만(표 event_kinds)`);
    if (!c.event) continue;
    const r = evRow(c.event);
    if (!r) { errs.push(`칸 ${c.n || '?'}: 사건 ${c.event} 이 표(events · event_templates)에 없다`); continue; }
    if (eventSkip(c)) errs.push(`칸 ${c.n || '?'}: 사건은 자유 설계 · 상황 노출 · 놀이터 · 동물 돌봄 · 캐릭터만의 컷 · 숨기 · 무기 손질 컷엔 얹지 않는다`);
    if (!eventCosOk(c, r)) errs.push(`칸 ${c.n || '?'}: 사건 ${c.event} 은 게임 코스프레 컷에 안 얹는다 — 코스튬을 덮거나 바꾸거나 벗기는 사건(not_cosplay) · 다른 게임 물건으로 읽힐 소품`);
    if (!C2.eventOk(T2, { ...c, weather: '' }, r, evSub) || !eventFits(card, world, r, c.place)) errs.push(`칸 ${c.n || '?'}: 사건 ${c.event} 은 이 장면 · ${world} · ${card.city} 에 안 맞는다(표 events — 장소 · 구도 · 시간대 · 옷 갈래 · 도시 · 세계 낱말)`);
    if (c.moment) errs.push(`칸 ${c.n || '?'}: 사건 컷엔 순간을 얹지 않는다`);
    if (c.expr && !(r.exprs || []).includes(c.expr)) errs.push(`칸 ${c.n || '?'}: 사건 컷의 표정 ${c.expr} 는 사건의 exprs 밖`);
    if (c.cityWeather && (r.cweather ? !new RegExp(r.cweather).test(c.cityWeather) : (r.kind === 'weather' || EV_WEATHER_HEAVY.test(c.cityWeather)))) errs.push(`칸 ${c.n || '?'}: 날씨 ${c.cityWeather} 가 사건 ${c.event} 과 안 맞는다`);
    if (r.cseason && c.season && !new RegExp(r.cseason).test(c.season)) errs.push(`칸 ${c.n || '?'}: 계절 ${c.season} 이 사건 ${c.event} 과 안 맞는다`);
    if ((c.axes || {}).action_level !== 'mostly active') errs.push(`칸 ${c.n || '?'}: 사건 컷의 움직임 축은 mostly active`);
  }
  for (const c of cuts) if (c.cosplay && c.cosplay.outfit && (!CO.valid(COSPLAY, c.cosplay) || c.item !== c.cosplay.outfit.key)) errs.push('코스튬 의상 후보가 재단·의상과 다릅니다: ' + c.item);
  /* 판(vary)이 적힌 새 컷(2026-12-17) — 비슷한 장소 · 같은 자세 꼴 두 번 없음 · 보조 축 부딪힘(쏠림 상한은 고를 때 무게라 검사하지 않는다). 넷째 판(varyLoose)이 짠 묶음은 앞 둘을 안 본다 */
  if (cuts.some(c => c.vary && !c.sfree)) {
    const loose = all.some(c => c.varyLoose);
    for (const c of sCuts) {
      if (!c.vary) continue;
      if (!loose) {
        const x = sAll.find(o => o !== c && looksSame(c.place, o.place, world));
        if (x) errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 칸 ${x.n || '?'} 의 ${x.place} 와 그려 놓으면 같은 곳(similar_places)`);
        const s = shapeOfCut(c), y = s && sAll.find(o => o !== c && o.preset !== c.preset && shapeOfCut(o) === s);
        if (y) errs.push(`칸 ${c.n || '?'}: 자세 추천 ${c.preset} 는 칸 ${y.n || '?'} 의 ${y.preset} 와 보이는 꼴이 같다(variety.similar_presets)`);
      }
      const bad = auxClashFree(c); if (bad) errs.push(`칸 ${c.n || '?'}: 보조 축이 부딪힌다 — ${bad}(variety.aux.avoid)`);
    }
  }
  /* 방향형(staging, 2026-12-17 4단계) — 판이 적힌 장면 컷 가운데 고정형 갈래가 아닌 컷만 */
  for (const c of cuts) if (c.staging && (c.staging !== STAGING || !stageable(c))) errs.push(`칸 ${c.n || '?'}: 방향형(staging ${c.staging}) 은 판이 적힌 장면 컷 가운데 고정형(사건 · 90번 · 무기 손질 · 두 손 소품 동작 · 표 variety.staging 의 갈래)이 아닌 컷만`);
  return errs;
}
/* 옷 색 갈래(2026-11-08 「일상컷 생성 옵션에 의상색 관련 다양성은 없었나?」 → 「응 넣어줘」) — 색이 박히지 않은 옷마다 서로 다른 갈래를 준다.
   이미 있는 컷 · 다른 세계 묶음이 쓴 갈래는 뒤로(다 쓰면 다시 처음부터). 장면 고르기(씨앗 r)와 따로 굴려 옛 씨앗의 장면이 그대로다 */
/* ══ 표지(2026-12-05 사용자 결정 6) — 묶음을 다 정한 뒤 컷마다 무기 장신구 자리(charm)와 입는 장비 디테일(worn)을 적는다. 조립기(lib/prompt-casual.js signLines)가 줄로 싣는다.
   - charm: 코스프레 · 무기 손질 컷 말고 모든 컷(자유 설계 칸 포함) — 목 · 귀 · 손목 · 가방 · 허리 가운데 묶음(이미 있는 컷 포함)이 덜 쓴 자리. 수영복 · 란제리풍 · 목욕 · 자유 칸은 목 · 귀 · 손목만(가방 · 허리가 없다)
   - worn: 신수 장소 · 보통 컷 가운데 수영복 · 란제리풍 · 목욕 · 숨기 · 무기 손질이 아닌 컷(전승 세계는 없음 — 몸 특징이 표지)의 반(반올림) */
const CHARM_SKIN = ['neck', 'ear', 'wrist'], SKIN_FAMS = ['lingerie', 'swimwear', 'bath'];
const charmSpots = c => (c.sfree || SKIN_FAMS.includes(c.ofam)) ? CHARM_SKIN : P.CHARM_SPOTS;
const wornKind = (c, world) => !c.sfree && !c.own && !isCosplay(c) && ['life', 'plain'].includes(kindOf(c)) && !isGear(c) && !c.hide && !SKIN_FAMS.includes(c.ofam);
/* 세계 결 꾸밈(2026-12-05 「같은 수영복이나 일상복이라도 차이가 나게」) — 컷마다 그 세계 꾸밈 둘(종류가 다르게), 그 세계에서 앞서 쓴 것은 덜.
   코스프레 · 90번 · 결이 없는 자리(전승 세계의 지금 · 꿈 장소)는 없다 */
function stylize(cuts, old = [], rr = Math.random, world = '') {
  const seen = {}; for (const c of old) for (const k of c.wtouch || []) seen[k] = (seen[k] || 0) + 1;
  for (const c of cuts) {
    const pr = !c.sfree && c.place ? P.placeRow(BC, c.place) : null, ws = P.styleRow(PROPS, P.styleKey(world, pr));
    if (!ws || isCosplay(c) || c.own) { delete c.wtouch; continue; }
    const pick = [];
    for (let i = 0; i < 2; i++) {
      const pool = (ws.touches || []).filter(t => P.touchOk(t, c) && !pick.some(p => p.kind === t.kind));
      if (!pool.length) break;
      const low = Math.min(...pool.map(t => seen[t.key] || 0)), fresh = pool.filter(t => (seen[t.key] || 0) === low), t = fresh[Math.floor(rr() * fresh.length)];
      pick.push(t); seen[t.key] = (seen[t.key] || 0) + 1;
    }
    if (pick.length) c.wtouch = pick.map(t => t.key); else delete c.wtouch;
  }
  return cuts;
}
function signize(cuts, old = [], rr = Math.random, world = '') {
  const used = {};
  old.forEach(c => { if (c.charm) used[c.charm] = (used[c.charm] || 0) + 1; });
  for (const c of cuts) {
    delete c.charm; delete c.worn;
    if (isCosplay(c) || isGear(c)) continue;
    const spots = charmSpots(c), lo = Math.min(...spots.map(x => used[x] || 0)), pool = spots.filter(x => (used[x] || 0) === lo);
    c.charm = pool[Math.floor(rr() * pool.length)]; used[c.charm] = (used[c.charm] || 0) + 1;
  }
  const el = cuts.filter(c => wornKind(c, world)), oldEl = old.filter(c => wornKind(c, world)), have = oldEl.filter(c => c.worn).length;
  let want = Math.round((el.length + oldEl.length) / 2) - have;
  const order = el.map(c => ({ c, r: rr() })).sort((a, b) => a.r - b.r).map(x => x.c);
  for (const c of order) { if (want <= 0) break; c.worn = true; want--; }
  return cuts;
}
/* 세계컷 색 · 디테일(2026-12-11 사용자 「일상컷에 세계컷 특징 · 색 조합을 더」 → 「1,2,3 다 해줘」) — 묶음 열한 장에 세계컷 색(wcol) 넷 · 세계컷 디테일(wdet) 셋, 둘은 따로 고른다(한 컷에 둘 다 될 수 있다).
   코스프레(캐릭터 색) · 자유 설계 컷엔 없고, 세계컷 색은 색이 박힌 옷(colorFixed)에도 없다. 받는 컷에서 고르게 무작위, 한 갈래(kindOf)는 몫의 반까지, 디테일은 장비 디테일(worn) 없는 컷 먼저.
   세계컷 색 컷은 옷 색 · shade · 무늬를 지운다(옷 줄이 두 색 구성을 말하지 않게) — 디테일 컷은 색 그대로. 이미 있는 컷(old)이 가진 몫은 빼고, 새로 짜는 칸 몫(넷 × 새 칸 비율 올림)까지만.
   90번은 묶음 밖 — ownCut 이 늘 세계컷 색(옷 글에 색이 박혔으면 없음) */
const WCOL_N = 4, WDET_N = 3;
const wcolOk = c => !c.sfree && !c.ofree && !isCosplay(c) && !P.colorFixed(outfitEn(c));
const wdetOk = c => !c.sfree && !c.ofree && !isCosplay(c);
function worldize(cuts, old = [], rr = Math.random) {
  const pick = (flag, ok, n, prefer = () => 0) => {
    for (const c of cuts) delete c[flag];
    const el = cuts.filter(ok), oldEl = old.filter(ok), kinds = {};
    oldEl.filter(c => c[flag]).forEach(c => { kinds[kindOf(c)] = (kinds[kindOf(c)] || 0) + 1; });
    let want = Math.min(el.length, n - oldEl.filter(c => c[flag]).length, Math.ceil(n * el.length / Math.max(1, el.length + oldEl.length)));
    /* 고르게 무작위(앞 기준 prefer 먼저) — 한 갈래는 몫의 반(올림)까지, 그래도 모자라면 넘긴 컷에서 채운다 */
    const cap = Math.ceil(n / 2), order = el.map(c => ({ c, r: rr() })).sort((a, b) => prefer(a.c) - prefer(b.c) || a.r - b.r).map(x => x.c), skip = [];
    for (const c of order) {
      if (want <= 0) break;
      if ((kinds[kindOf(c)] || 0) >= cap) { skip.push(c); continue; }
      c[flag] = true; kinds[kindOf(c)] = (kinds[kindOf(c)] || 0) + 1; want--;
    }
    for (const c of skip) { if (want-- <= 0) break; c[flag] = true; }
  };
  pick('wcol', wcolOk, WCOL_N);
  for (const c of cuts) {
    if (!c.wcol) continue;
    delete c.color; delete c.shade;
    if (c.ostyle && (c.ostyle.pattern || c.ostyle.placement)) { const { pattern, placement, ...rest } = c.ostyle; if (Object.keys(rest).length) c.ostyle = rest; else delete c.ostyle; }   /* 배색 위치(2026-12-14)도 옷 색 줄 몫 */
  }
  pick('wdet', wdetOk, WDET_N, c => c.worn ? 1 : 0);
  return cuts;
}
/* 빠진 표(2026-12-05 — 아홉 신수는 틀만): 묶음을 짜기 전에 무엇이 없는지 모은다. 하나라도 있으면 계획기가 멈춘다 */
const EVENT_NEED = 5, OWN_PLACE_NEED = 4;   /* 세계마다 — 인물 사건 다섯 · 인물 장소 넷 이상(신수 공방은 여섯 세계 합쳐 사건 여덟) */
function missingFor(card, worlds) {
  const B = (BC.characters || {})[card.key] || {}, out = [], here = `data/anagram-casual.json characters.${card.key}`;
  if (!BC.characters || !BC.characters[card.key]) return [`${here} — 칸이 없다(표 없음)`];
  const human = !!(P.card(D, card.key) || {}).human;
  for (const w of worlds) {
    const W = (B.worlds || {})[w] || {}, at = `${here}.worlds.${w}`;
    const ev = (B.events || []).filter(e => (e.worlds || []).includes(w)).length; if (ev < EVENT_NEED) out.push(`${here}.events — ${w} 인물 사건 ${EVENT_NEED} 개 이상(지금 ${ev})`);
    if ((W.places || []).length < OWN_PLACE_NEED) out.push(`${at}.places — 인물 장소 ${OWN_PLACE_NEED} 곳 이상(지금 ${(W.places || []).length})`);
    if (!String(W.head || '').trim()) out.push(`${at}.head — 머리 장식 글(HEAD ORNAMENT 줄)`);
    if (!String(W.worn || '').trim()) out.push(`${at}.worn — 입는 장비 글(WORN SIGN 줄)`);
    if (!String((W.alt || {}).head || '').trim() || !String((W.alt || {}).worn || '').trim()) out.push(`${at}.alt.head · worn — 2안의 머리 장식 · 입는 장비`);
    if (!human && !String(W.traits_label || '').trim()) out.push(`${at}.traits_label — 종족 표지 이름(BODY 줄)`);
    if (!human && !(W.hide && String(W.hide.conceal || '').trim() && String(W.hide.giveaway || '').trim())) out.push(`${at}.hide.conceal · giveaway — 숨기 컷 글`);
    if (!ownRow(card, w)) out.push(`data/casual-own.json cards.${card.key}.worlds.${w} — 90번 컷 줄`);
  }
  return out;
}
const ALL_COLORS = (T.CASUAL.colors || []).map(c => c.key), COLORS = ALL_COLORS;
function outfitEn(c) { const it = C2.item(T2, c.ofam, c.item), fm = C2.family(T2, c.ofam); return (c.outfit || '').trim() || (it && it.en) || (fm && fm.en) || ''; }
/* 여러 색 조합(2026-12-07 사용자 「일상컷에 단색 의상이 많은데 이걸 여러 색상을 조합하는 것도 검토해줘」 → 「응 진행해줘」, 명세 2판):
   갈래 먼저 — 한 묶음의 색 붙는 컷을 차례로 보며 지금까지 여러 색(multi) 컷이 적으면 multi 쪽, 많으면 단색 쪽, 같으면 난수 반반.
   그 쪽 안에서는 옛 규칙 그대로 「이미 쓴 묶음(old · others · 이번 묶음) 뒤로 — 다 쓰면 처음부터」. 그 쪽이 비면(금지 낱말로 다 걸러짐) 다른 쪽.
   (weight 가중은 「이미 쓴 묶음 뒤로」 와 겹쳐 세계별로 쏠렸다 — 도시 62% · 8% · 56%) */
const COLOR_ROW = k => (T.CASUAL.colors || []).find(c => c.key === k), isMulti = k => !!(COLOR_ROW(k) || {}).multi;
function colorize(cuts, old = [], others = [], rc = Math.random, world = '') {
  const COLORS = ALL_COLORS.filter(k => worldOk(world, (COLOR_ROW(k) || {}).en));   /* 그 세계 금지 낱말이 든 색 이름(denim)은 거른다 */
  const used = new Set([...old, ...others].map(c => c.color).filter(Boolean)), mine = new Set(), side = { multi: 0, single: 0 };
  for (const c of cuts) {
    if (isCosplay(c) || P.colorFixed(outfitEn(c))) { delete c.color; continue; }   /* 게임 코스프레는 그 캐릭터 색 */
    let want = side.multi < side.single ? true : side.multi > side.single ? false : rc() < 0.5;
    let SIDE = COLORS.filter(k => isMulti(k) === want);
    if (!SIDE.length) { want = !want; SIDE = COLORS.filter(k => isMulti(k) === want); }
    let pool = SIDE.filter(k => !used.has(k) && !mine.has(k));
    if (!pool.length) pool = SIDE.filter(k => !mine.has(k));
    if (!pool.length) pool = SIDE.slice();
    c.color = pool[Math.floor(rc() * pool.length)]; mine.add(c.color); side[isMulti(c.color) ? 'multi' : 'single']++;
  }
  return cuts;
}
/* shade(2026-12-07) — shade 표가 있는 묶음(투톤 · 톤온톤 · 포인트 · 컬러 블록)의 컷에 구체 색 하나(삼국 shadeize 꼴):
   그 세계 · 장소 금지 낱말이 든 shade 는 빼고 → 한 묶음 안 같은 shade 두 번 없음 → 그 세계 그 사람의 머리 갈래(hues)를 피함 → 앞 기록(old · others)에서 덜 쓴 것 → 난수.
   한 단계에서 남는 게 없으면 그 단계는 건너뛴다. shade 표가 없는 묶음 컷엔 shade 를 지운다 */
function shadeize(cuts, card, world, old = [], others = [], rs = Math.random) {
  const hair = P.hairHues(D, card.key, world, IMG()), cnt = {}, mine = new Set();
  for (const c of [...old, ...others]) if (c && c.shade) cnt[c.shade] = (cnt[c.shade] || 0) + 1;
  const step = (pool, f) => { const x = pool.filter(f); return x.length ? x : pool; };
  for (const c of cuts) {
    const col = c.color && COLOR_ROW(c.color);
    if (!col || !(col.shades || []).length) { delete c.shade; continue; }
    let pool = col.shades.filter(x => worldOk(world, x.en) && worldOk(wk(world, c.place), x.en));
    if (!pool.length) pool = col.shades.slice();
    pool = step(pool, x => !mine.has(x.key));
    pool = step(pool, x => P.shadeOk(x, hair));
    const least = Math.min(...pool.map(x => cnt[x.key] || 0)); pool = pool.filter(x => (cnt[x.key] || 0) === least);
    c.shade = pool[Math.floor(rs() * pool.length)].key; mine.add(c.shade);
  }
  return cuts;
}
/* 데니어(2026-11-08 「데니어 설정값 넣어서 랜덤하게 설정될 수 있게 해줘. 기존 노출설정값 과는 별개로」) — 데니어가 닿는 옷(P.denierFits)마다
   열에 여섯은 갈래 하나(40 · 60 · 80), 묶음 안에선 갈래를 돌려 가며. 노출 단계(skin_exposure)는 건드리지 않는다. 장면 · 색과 따로 된 난수 */
const DENIERS = (T.CASUAL.deniers || []).map(d => d.key), DENIER_RATE = 0.6;
function denierize(cuts, rd = Math.random) {
  const mine = [];
  for (const c of cuts) {
    if (isCosplay(c) || !P.denierFits(outfitEn(c)) || rd() >= DENIER_RATE) { delete c.denier; continue; }
    let pool = DENIERS.filter(k => !mine.includes(k)); if (!pool.length) pool = DENIERS.slice();
    c.denier = pool[Math.floor(rd() * pool.length)]; mine.push(c.denier);
  }
  return cuts;
}
/* 바람에 날림은 실내가 아닌 곳만(2026-11-13 — 장소 특징 indoor). 젖은 옷은 실내면 지시문이 비 대신 물 튐 글(enIn)을 싣는다 */
const situAtPlace = (k, c) => C2.situOk(T2, c, by(T.CASUAL.situations, k));   /* 상황 표의 조건(장소 특징 · 묶음 · 자세 · 프레이밍 — 바람은 실내가 아닌 곳, 땀은 더운 곳, 역광 실루엣은 창 · 하늘, 트임은 걷거나 앉은 전신 컷) */
/* 빛 · 날씨 · 머리 매무새 · 빛의 방향 · 화면 안 자리 · 배경 깊이 · 전경 · 카메라 높이(2026-11-13) — 전엔 계획기가 이 칸들을 한 번도 안 채워 묶음의 빛이 한 가지였다.
   조건은 표 ambience(시간대는 하늘 · 창이 있는 곳, 등불은 실내, 밤 고정 장소는 밤 시간대만, 날씨는 하늘 · 창이 있는 곳 …)와 모듈 C2.ambience 가 쥔다.
   묶음 안에서 덜 쓴 값부터. 장면 고르기와 따로 된 난수라 옛 씨앗의 장면(장소 · 옷 · 자세)은 그대로다 */
const AMBIENT = ['time', 'weather', 'hair', 'light', 'spot', 'depth', 'view'];
const NIGHT_TIMES = ['night_out', 'past_midnight'];
/* 장소가 받는 시간대 · 계절 · 실내 — 생활 장면은 장면표 times · seasons · indoor, 일반 장소는 장소 특징(timed 면 시간대 없음 · night 면 밤 시간대 · indoor/timed 면 날씨 없음). null 은 다 받는다 */
/* 장소 글에 박힌 시간(표 place_times — sunny · sunset · morning …) — 장소 en 과 세계별 en 을 다 본다. 맞는 줄이 없으면 null(2026-12-06 밤 컷에 「a sunny beach」 가 나오던 것) */
const PLACE_TIMES = ((BC.place_times || {}).rows || []).map(r => ({ re: new RegExp(r.re, 'i'), times: r.times }));
const TEXT_TIMES = new Map();
function textTimes(place) {
  if (TEXT_TIMES.has(place)) return TEXT_TIMES.get(place);
  const ls = lifeOf(place), g = [...(tree.places || []), ...(tree2raw.extra_places || [])].find(x => x.key === place);
  const texts = ls ? [ls.en] : g ? [g.en, ...Object.values(g.worlds || {}).map(w => w && w.en)] : [];
  let out = null;
  PLACE_TIMES.forEach(r => { if (texts.some(t => t && r.re.test(t))) { const x = out ? out.filter(k => r.times.includes(k)) : r.times.slice(); out = x.length ? x : out; } });   /* 겹치는 시간대가 없으면 앞 것을 둔다(2026-12-15 밤 줄) */
  TEXT_TIMES.set(place, out); return out;
}
const andTimes = (a, b) => { if (!a) return b; if (!b) return a; const x = a.filter(k => b.includes(k)); return x.length ? x : a; };
function placeRules(place) {
  const ls = lifeOf(place); if (ls) return { times: ls.times || textTimes(place), seasons: ls.seasons || null, indoor: !!ls.indoor, weathers: ls.weathers || null };   /* weathers — 빈 목록이면 날씨 없음(꿈) */
  const hs = ((T2.v2.places || {})[place]) || [];
  return { times: hs.includes('timed') ? [] : andTimes(hs.includes('night') ? NIGHT_TIMES : null, textTimes(place)), seasons: null, indoor: hs.includes('indoor') || hs.includes('timed') };
}
/* 생활 장면표의 시간대 · 계절 · 날씨 — 장소가 받는 것(placeRules), 묶음 안에서 덜 쓴 것부터. 날씨는 실외 · 열에 넷, 그 계절 · 시간대에 되는 것만.
   덜 쓴 값은 묶음 횟수(used) + 전체 기록 비율(global — 0 ~ 1, 가장 많이 쓴 값이 1). 묶음 횟수가 먼저, 같으면 전체에서 덜 쓴 쪽(원소 2026-11-18 A, 도시 2026-11-21) */
const leastOf = (used, global, ra) => (kind, list) => {
  if (!list.length) return '';
  const u = used[kind] || {}, g = (global || {})[kind] || {}, sc = k => (u[k] || 0) + (g[k] || 0), min = Math.min(...list.map(sc)), pool = list.filter(k => sc(k) - min < 0.35);
  return pool[Math.floor(ra() * pool.length)];
};
const timesAt = place => { const pr = placeRules(place); return TIMES.map(x => x.key).filter(k => !pr.times || pr.times.includes(k)); };
function lifeAmbience(c, city, ra, used, global = {}) {
  const pr = placeRules(c.place), least = leastOf(used, global, ra);
  const time = least('time', timesAt(c.place));
  const season = least('season', SEASONS(city).map(x => x.key).filter(k => !pr.seasons || pr.seasons.includes(k)));
  const ws = pr.indoor ? [] : WEATHERS(city).filter(x => (!pr.weathers || pr.weathers.includes(x.key)) && (!x.seasons || x.seasons.includes(season)) && (!x.times || x.times.includes(time))).map(x => x.key);
  const cityWeather = ws.length && ra() < 0.4 ? least('cityWeather', ws) : '';
  return { time, season, cityWeather };
}
/* 순간(원소 2026-11-18 사용자 D, 도시 2026-11-21) — 노출과 상관없는 작은 사건 하나(표 moments). 일반 컷 가운데 몇 장에(자유 설계 · 게임 코스프레 컷은 빼고 — 한 컷에 작은 사건은 하나, 상황 노출 컷은 2026-11-30 부터 받는다 — 아래 SITU_MOMENT_RATE),
   전체 기록 + 묶음에서 덜 쓴 것. 장면(장소 · 프레이밍 · 시간대)이 다 정해진 뒤. 도시: 그 세계 금지 낱말이 든 순간은 거르고, 시대 열쇠(eras — now 만)가 붙은 순간(반짝이 스티커 · 풍선 · 선크림)은
   금지 낱말이 없는 세계(사이버펑크)에서만 — 도시 컷은 시대가 늘 now 라 표의 eras 가 판타지 · 스팀펑크를 거르지 못한다. 날씨가 붙은 순간(눈송이 · 입김 · 꽃잎 · 낙엽 · 빗방울)은
   트리 날씨(weather)를 안 쓰는 도시에선 안 맞는다 */
const MOMENT_RATE = 0.4, MOMENT_MAX = 2;
/* 상황 노출 컷의 순간(2026-11-30 사용자 「상황 노출 컷에도 작은 사건 넣어줘」) — 사건(event)은 여전히 없고 순간만, 묶음 MOMENT_MAX 를 같이 나눈다. 상황 컷은 조금 더 자주(SITU_MOMENT_RATE).
   상황이 이미 말하는 것(젖음 · 바람 · 옷 매무새 · 뒤 빛 · 땀 · 눈보라)을 겹치거나 거스르는 순간은 안 얹는다(표 moments 의 not_situ — 맨살에 붙는 순간은 어느 상황과도) */
const SITU_MOMENT_RATE = 0.6;
const momentSituOk = (c, k) => !c.situ || !((by(tree2.moments || [], k) || {}).not_situ || []).includes(c.situ);
const momentFits = (world, k) => { const r = by(tree2.moments || [], k); return !!r && worldOk(world, r.en) && (!r.eras || !BANNED[world]); };
function momentize(cuts, old = [], ra = Math.random, usage = null, world = '') {
  const U0 = usage ? usageOf(usage) : null, g = (U0 && U0.moment) || {}, here = {};
  [...old, ...cuts].forEach(c => { if (c.moment) here[c.moment] = (here[c.moment] || 0) + 1; });
  let n = cuts.filter(c => c.moment).length;
  for (const c of cuts) {
    if (n >= MOMENT_MAX || c.moment || c.event || c.ofree || c.sfree || isCosplay(c) || ra() >= (c.situ ? SITU_MOMENT_RATE : MOMENT_RATE)) continue;   /* 사건 컷(2026-11-29)엔 순간을 겹치지 않는다 · 상황 노출 컷은 2026-11-30 부터 받는다 */
    const list = C2.moments(T2, c).filter(k => momentFits(wk(world, c.place) || world, k) && momentSituOk(c, k)); if (!list.length) continue;
    const sc = k => 3 * (here[k] || 0) + (g[k] || 0), min = Math.min(...list.map(sc)), pool = list.filter(k => sc(k) - min < 1);
    c.moment = pool[Math.floor(ra() * pool.length)]; here[c.moment] = (here[c.moment] || 0) + 1; n++;
  }
  return cuts;
}
/* ══ 보조 축 늘 고르기(2026-12-17 — 3단계). 전엔 빛 60% · 깊이 50% · 화면 자리 35% · 시점 20% · 날씨 40%(실외) · 순간 40%(묶음 둘까지) 확률로만 붙어 「포즈 컷」 이 같아 보였다.
   판(vary)이 적힌 새 컷마다 축(표 variety.aux.axes 차례)을 그 컷에서 되는 값(표 light · spot · depth · view 의 조건 — C2.aux, 날씨는 placeRules · 계절 · 시간대, 순간은 C2.moments) 가운데
   덜 쓴 것부터 늘 고른다: 이 묶음에서 쓴 수(넷 곱) → 그 장소에서 쓴 수 → 그 자세 꼴에서 쓴 수 → 공방 전체 비율. none 축(시점 · 날씨)은 「없음」 도 한 값으로 돈다 — 날씨는 모든 값이 비 · 눈 · 안개 같은 사건이고,
   시점은 유리 · 문틀 너머라 늘 붙이면 그 구도가 되레 반복이 된다. 부딪히는 조합(표 variety.aux.avoid — 뒤 3/4 · 등에 역광, 유리 · 문틀 너머에 얕은 벽 · 한 겹 더 …)은 안 고른다.
   사건 컷은 날씨 · 순간을 안 바꾸고(사건이 정했다 — eventAmbience), 순간은 코스프레 · 자유 설계 컷엔 없다(momentize 그대로). 따로 된 난수라 장면(장소 · 옷 · 자세)은 그대로 */
const AUX = VAR.aux || {}, AUX_AXES = AUX.axes || {}, AUX_AVOID = AUX.avoid || [];
const capExempt = c => !!(c.lifeMust || c.hide || isReq(c) || isCharEvent(c));
/* 부딪히는 조합 — 줄의 칸(why · note 말고)이 모두 그 컷 값과 맞으면 그 줄의 why. 칸 값은 목록(그 가운데 하나, '*' 는 비지 않은 아무 값). ax 를 주면 그 칸이 든 줄만 */
function auxClash(c, ax = '') {
  for (const r of AUX_AVOID) {
    const ks = Object.keys(r).filter(k => k !== 'why' && k !== 'note');
    if (ks.length && (!ax || ks.includes(ax)) && ks.every(k => { const l = [].concat(r[k]); return l.includes(c[k] || '') || (l.includes('*') && !!c[k]); })) return r.why || ks.map(k => k + '=' + c[k]).join(' · ');
  }
  return '';
}
/* 그대로 두는 축 — 사건이 정한 날씨 · 순간, 역광 실루엣 상황의 빛, 구도를 못박은 추천(유리 너머)의 시점. 부딪힘 검사도 이 축은 안 본다(상황 · 추천이 정한 값) */
const auxKept = (c, ax) => ((ax === 'cityWeather' || ax === 'moment') && !!c.event) || (ax === 'light' && c.situ === 'sheer_light') || (ax === 'view' && !!(by(tree2.presets, c.preset) || {}).view);
const auxClashFree = c => { for (const ax of Object.keys(AUX_AXES)) { if (auxKept(c, ax) || !c[ax]) continue; const w = auxClash(c, ax); if (w) return w; } return ''; };   /* 계획기가 고른 축에서만 */
const AUX_NONE = '-';   /* 「없음」 을 고른 것(none 축) — 쓴 횟수 칸 이름 */
function auxCands(c, axis, card) {
  if (axis === 'light') { const night = NIGHT_TIMES.includes(c.time); return C2.aux(T2, c, 'light').filter(k => { const r = by(tree2.light, k); return !(night && r.day) && !(!night && c.time && r.night_only); }); }
  if (axis === 'spot' || axis === 'depth' || axis === 'view') return C2.aux(T2, c, axis);
  if (axis === 'cityWeather') {
    const pr = placeRules(c.place); if (pr.indoor) return [];
    return WEATHERS(card.city).filter(x => (!pr.weathers || pr.weathers.includes(x.key)) && (!x.seasons || x.seasons.includes(c.season)) && (!x.times || x.times.includes(c.time))).map(x => x.key);
  }
  if (axis === 'moment') return C2.moments(T2, c).filter(k => momentFits(wk(card.world || '', c.place) || card.world || '', k) && momentSituOk(c, k));
  return [];
}
function auxize(cuts, old = [], ra = Math.random, usage = null, card = { world: '', city: '' }) {
  const U0 = usage ? usageMemo(usage) : null, here = {}, A = U0 ? (U0.aux || {}) : {};
  const global = {}; for (const ax of Object.keys(AUX_AXES)) { const m = (U0 && U0[ax]) || {}, top = Math.max(1, ...Object.values(m)); global[ax] = k => (m[k] || 0) / top; }
  const note = c => { for (const ax of Object.keys(AUX_AXES)) { const v = c[ax] || (c.vary && AUX_AXES[ax].none ? AUX_NONE : ''); if (v) { here[ax] = here[ax] || {}; here[ax][v] = (here[ax][v] || 0) + 1; } } };
  old.filter(c => !c.sfree).forEach(note);
  for (const c of cuts) {
    if (!c.vary || c.sfree) continue;
    const pv = by(tree2.presets, c.preset), shape = shapeOfCut(c), keep = ax => auxKept(c, ax);
    for (const ax of Object.keys(AUX_AXES)) if (!keep(ax)) delete c[ax];   /* 앞(ambient · momentize)이 확률로 고른 값은 비우고 다시 — 남은 값이 새 값과 부딪히지 않게 */
    for (const [ax, rule] of Object.entries(AUX_AXES)) {
      if (keep(ax)) continue;
      if (ax === 'moment' && (c.ofree || isCosplay(c))) continue;
      if (ax === 'depth' && pv && pv.view_depth === false) continue;
      const vals = auxCands(c, ax, card).concat(rule.none ? [''] : []).filter(v => !auxClash({ ...c, [ax]: v }, ax));
      if (!vals.length) { delete c[ax]; continue; }
      const key = v => v || AUX_NONE, h = here[ax] || {};
      const sc = v => 4 * (h[key(v)] || 0) + (A[ax + '@' + c.place + '=' + key(v)] || 0) + (shape ? (A[ax + '#' + shape + '=' + key(v)] || 0) : 0) + global[ax](key(v));
      const lo = Math.min(...vals.map(sc)), pool = vals.filter(v => sc(v) - lo < 0.5), v = pool[Math.floor(ra() * pool.length)];
      if (v) c[ax] = v; else delete c[ax];
    }
    note(c);
  }
  return cuts;
}
/* ══ 방향형 컷(staging 'free', 2026-12-17 — 사용자 「캐릭터 외형과 화풍은 엄격하게 고정하고, 장면 연출은 생성 모델에 좀 더 자유를 주는 방향」 → 같은 장면을 두 판으로 그려 본 뒤 「응 4단계도 진행해줘」).
   그려 본 결과 — 손 · 다리 · 기대는 곳을 맡기면 동작이 순간처럼 자연스럽고 손 오류가 없었지만, 방향을 안 정하면 다섯 장 중 넷이 앞 3/4 · 카메라 쪽으로 모였다.
   그래서 「묶음 안의 다양성은 계획기가, 한 장 안의 자연스러움은 모델이」: 방향형 컷은 지시문에서 두 손 · 다리 · 받침 세부 줄을 빼고 STAGING 한 줄(조립기),
   계획기는 그 컷의 몸 방향 · 머리 · 카메라 높이 · 시선을 자세 추천 값에 묶지 않고 다시 뽑는다(자세 · 받침 · 구도 · 손 · 소품은 추천 그대로 — 손 줄은 안 싣지만 순간 글 · 소품 줄의 뜻이 된다).
   표 variety.staging — 고정형으로 남는 갈래(fixed_acts · fixed_view · fixed_situ)와 다시 뽑기 규칙(cap_keys · not_bodies · front_situ). 코드가 정하는 고정형: 사건 · 90번 · 무기 손질 · 자유 설계 · 두 손 소품 동작.
   판(vary)이 적힌 새 컷만 — 옛 계획 · 옛 기록엔 staging 이 없어 지시문이 글자까지 그대로다 */
const STG = VAR.staging || null, STAGING = 'free';
const stgCaps = () => CAPS.filter(([k]) => ((STG && STG.cap_keys) || []).includes(k));
function stageable(c) {
  if (!STG || !c || !c.vary || c.sfree || c.own || c.event || isGear(c)) return false;
  const p = by(tree2.presets, c.preset); if (!p) return false;
  if ((STG.fixed_acts || []).includes(p.act) || (STG.fixed_view && p.view)) return false;   /* 운동 · 놀이(몸 방향 · 쥐는 법이 동작) · 구도를 못박는 추천(유리 너머) */
  if (c.situ && (STG.fixed_situ || []).includes(c.situ)) return false;   /* 자세가 상황의 일부(트임 — 걷거나 앉은 다리 · 역광 실루엣 — 빛을 등진 몸) */
  const u = C2.use(T2, c.use); if (u && u.hands === 'both') return false;   /* 두 손 소품 동작 — 쥐는 법이 뜻 */
  if (STG.fixed_rear && BODY_FAR.has(c.body)) return false;   /* 뒤쪽 몸(뒤 3/4 · 뒷모습)은 고정형 — 손 · 다리를 맡기면 모델이 몸을 앞으로 돌린다(2026-12-19 그려 보고) */
  return true;
}
const BODY_FAR = new Set((tree2.body || []).filter(b => b.far).map(b => b.key)), LOOK_BACK = new Set((tree2.head || []).filter(h => h.look_back).map(h => h.key));
const TO_CAM = /\b(?:toward|towards|at|to) the (?:camera|lens)\b/i;
/* 한 컷이 받을 수 있는 몸 · 머리 · 카메라 · 시선 — 엔진 검사(why — 자세 · 구도 · 받침 · 소품 동작 · 장소)가 받고, 손 · 다리 값이 그대로 남는 것만 */
function stageCombos(c, g = null) {
  const p = by(tree2.presets, c.preset) || {}, si = c.situ ? by(T.CASUAL.situations, c.situ) : null, u = C2.use(T2, c.use);
  const notB = (STG.not_bodies || {})[c.frame] || [], out = [];
  const keepDir = STG.keep_rear !== false && (BODY_FAR.has(p.body) || LOOK_BACK.has(p.head));   /* 뒷모습 · 돌아보기 추천은 그 방향이 뜻 — 몸 · 머리는 추천 그대로, 카메라 · 시선만 다시(2026-12-17) */
  for (const b of (tree2.body || []).map(x => x.key)) {
    if (keepDir && b !== p.body) continue;
    if (STG.fixed_rear && BODY_FAR.has(b)) continue;   /* 방향형 컷은 뒤쪽 몸을 다시 뽑지 않는다 */
    if (notB.includes(b) || C2.why(T2, c, 'body', b, g)) continue;
    if (BODY_FAR.has(b) && si && si.front && STG.front_situ !== false) continue;   /* 앞에서만 보이는 상황(풀어 헤친 윗옷 · 묶은 밑단 …)은 뒤쪽 몸 없이 */
    if (b === 'side' && u && TO_CAM.test(String(u.en || ''))) continue;   /* 옆모습에 카메라로 내미는 동작 없음(엔진 useFits 와 같은 말) */
    for (const h of (tree2.head || []).map(x => x.key)) {
      if (keepDir && h !== p.head) continue;
      const s1 = { ...c, body: b, head: h };
      if (C2.why(T2, s1, 'head', h, g)) continue;
      if (['right', 'left'].some(sd => s1[sd] && C2.why(T2, s1, sd, s1[sd], g)) || (s1.legs && C2.why(T2, s1, 'legs', s1.legs, g))) continue;
      for (const k of (tree2.camera || []).map(x => x.key)) {
        if (C2.why(T2, s1, 'camera', k, g)) continue;
        const gz = STG.keep_pose_gaze && p.pose ? [c.gaze || ''] : (tree2.gaze || []).map(x => x.key);   /* 카메라용 몸짓(쉿 · 브이 …)은 시선 그대로 */
        for (const z of gz) { const s2 = { ...s1, camera: k, gaze: z }; if (z && C2.why(T2, s2, 'gaze', z, g)) continue; out.push({ body: b, head: h, camera: k, gaze: z }); }
      }
    }
  }
  return out;
}
/* 묶음 안에서 고르게 — 판이 적힌 방향형 컷마다(따로 된 난수 ra): 이미 정해진 컷(옛 컷 · 고정형 컷 · 앞서 다시 뽑은 컷)의 몸 · 머리 · 카메라 · 시선 수를 보고
   ① 걸러 내기 — 묶음 규칙(몸 방향 한도 · 어깨 너머 한 장 · 같은 자세 꼴) · 쏠림 상한(cap_keys — 눈높이 카메라 · 카메라 보기 · 머리 = 몸 방향이 상한에 찬 값은 뺀다, 다 빠지면 상한만 푼다)
   ② 무게 — 묶음 안에서 덜 쓴 값(값마다 1/(1+수)²) × 공방 전체에서 덜 쓴 자세 짝(usage pose · combo) × 완전 뒷모습 BACK_WEIGHT × 표 weights 를 곱해 한 번에 뽑고(표 most 는 묶음 한도 — 거르기), 엔진 repair 가 그대로 두는지 본다.
   표정 — 얼굴이 가려지면 비우고 새로 보이면 고른다. 좌우(turn)는 다시 나눈다 */
function stagize(cuts, old = [], ra = Math.random, usage = null, g = null) {
  if (!STG) return cuts;
  const U = usageMemo(usage || {}), stage = cuts.filter(stageable);
  if (!stage.length) return cuts;
  const pending = new Set(stage), scAll = [...old, ...cuts].filter(c => !c.sfree), n = Math.max(SCENE_N, scAll.length), bodyMost = Math.max(2, Math.ceil(n / 3));
  for (const c of stage) {
    pending.delete(c);
    const fixed = scAll.filter(o => o !== c && !pending.has(o)), others = scAll.filter(o => o !== c);
    const cnt = (k, v) => fixed.filter(o => (o[k] || '') === v).length;
    const shapes = new Set(others.map(shapeOfCut).filter(Boolean)), lookBack = fixed.some(o => LOOK_BACK.has(o.head)), most = STG.most || {};
    let cands = stageCombos(c, g).filter(x => cnt('body', x.body) < bodyMost && !(lookBack && LOOK_BACK.has(x.head)) && !shapes.has(shapeKey({ ...c, ...x }))
      && !['body', 'camera', 'head', 'gaze'].some(k => most[k] && most[k][x[k]] != null && cnt(k, x[k]) >= most[k][x[k]]));   /* 표 most — 묶음에 그 값 몇 장까지(완전 뒷모습 하나) */
    const capped = stgCaps().filter(([k, most]) => fixed.filter(BIAS[k]).length >= most).map(([k]) => BIAS[k]);
    const under = cands.filter(x => !capped.some(f => f({ ...c, ...x })));
    if (under.length) cands = under;
    const orig = { body: c.body, head: c.head, camera: c.camera, gaze: c.gaze || '' };
    const w = x => 1 / Math.pow(1 + cnt('body', x.body), 2) / Math.pow(1 + cnt('head', x.head), 2) / Math.pow(1 + cnt('camera', x.camera), 2) / Math.pow(1 + cnt('gaze', x.gaze), 2)
      * wOf((U.pose || {})[poseKey({ ...c, ...x })] || 0) * Math.sqrt(wOf((U.combo || {})[comboKey({ ...c, ...x })] || 0)) * (x.body === 'back' ? BACK_WEIGHT : 1)
      * ['body', 'head', 'camera', 'gaze'].reduce((a, k) => a * (((STG.weights || {})[k] || {})[x[k]] ?? 1), 1);   /* 표 weights — 드물게 둘 값(바닥 · 벌레 눈 · 정수리 카메라) */
    let got = null;
    for (let tries = 0; tries < 12 && cands.length && !got; tries++) {
      const x = pickWeighted(cands, w, ra), next = { ...c, ...x }, fx = C2.repair(T2, { ...next }, g);
      if (fx && C2.ORDER.every(k => (fx[k] || '') === (next[k] || ''))) got = x; else cands = cands.filter(y => y !== x);
    }
    Object.assign(c, got || orig);
    if (!c.gaze) delete c.gaze;
    c.staging = STAGING;
    const bd = by(tree2.body, c.body), hd = by(tree2.head, c.head);
    if (bd && bd.face_hidden && !(hd && hd.look_back)) c.expr = '';
    else if (!c.expr) c.expr = pick(ra, exprPool(c));
    delete c.turn;
  }
  if (C2.spreadTurns) C2.spreadTurns(T2, stage, ra, [...old, ...cuts.filter(c => !c.sfree && !stage.includes(c))]);
  /* 시선이 화면 왼쪽 · 오른쪽이면 고개 좌우도 그쪽(코는 왼쪽, 눈은 오른쪽으로 엇갈리지 않게 — 다시 뽑은 시선이 추천 글과 달라져 생겼다) */
  for (const c of stage) { const side = c.gaze === 'screen_left' ? 'left' : c.gaze === 'screen_right' ? 'right' : ''; if (side && c.turn && c.turn !== side && C2.turns(T2, c).includes(side)) c.turn = side; }
  return cuts;
}
/* ══ 장소 세부 조각(2026-12-17 5단계 — 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「5단계 진행해줘」).
   같은 장소가 뽑히면 Place 줄이 늘 같은 한 문장이라 기송관 · 카운터 · 편지함 · 큰 시계가 매번 한 화면에 다 나왔다. 조각이 있는 장소(조립기 P.placeParts — 표 variety.place_parts)는
   필수(core) + 공간 구조 하나(layouts) + 선택 요소 둘이나 셋(details)으로 Place 줄을 짓는다. 판 PARTS_FROM 이상이 적힌 새 장면 컷만, 따로 된 난수(옛 씨앗의 장면은 그대로).
   - 꼭 싣는 것: 그 컷의 자세 · 받침 · 손 · 다리 · 소품 동작 · 추천 · 순간 · 깊이 · 시점 · 빛이 기대는 장소 특징(needs — 난간 · 카운터 · 탁자 · 창 · 문간 …)이 core 에 없으면
     그 특징 낱말(표 feature_words)이 든 공간 구조 · 선택 요소를, 사건 · 순간 · 소품 동작 · 숨기 · 상황 · 자세 · 손 · 시선 글이 가리키는 물건(선택 요소의 이름 낱말이 그 글에 있으면)도.
   - 나머지는 덜 쓴 것부터 — 이 묶음(같은 장소 · 그려 놓으면 같은 곳 similar_places 은 같은 이름 낱말도 피함) × 4 + 공방 기록(usage parts — 장소|조각 글).
   - 글 길이 — 조립한 줄이 지금 문장 낱말 수의 표 len 몫 안에 들게 선택 요소 수를 맞춘다. 고른 조각은 장면 칸 placeParts { core, layout, details } 에 글 그대로 */
const PARTS = VAR.place_parts || null, PARTS_FROM = Number((PARTS || {}).from) || Infinity;
const PART_STOP = new Set(((PARTS || {}).stop_words) || []);
const partStem = w => { w = w.toLowerCase(); return w.length > 4 ? w.replace(/(?:es|s)$/, '') : w; };
const partWords = text => [...new Set((String(text || '').toLowerCase().match(/[a-z][a-z-]{3,}/g) || []).filter(w => !PART_STOP.has(w)).map(partStem))];
const FEAT_RE = Object.fromEntries(Object.entries(((PARTS || {}).feature_words) || {}).map(([k, re]) => [k, new RegExp('\\b(?:' + re + ')\\b', 'i')]));
const wordCount = s => (String(s || '').match(/[A-Za-z0-9'’-]+/g) || []).length;
/* 그 컷이 기대는 장소 특징 — [모두 있어야 하는 것 …, [하나면 되는 것 …] …] */
function partNeeds(c) {
  const all = [], any = [];
  const take = r => { if (!r) return; (r.needs || []).forEach(x => all.push(x)); if ((r.needs_any || []).length) any.push(r.needs_any); };
  take(by(tree2.postures, c.posture)); take(by(tree2.supports, c.support)); take(by(tree2.legs, c.legs)); take(by(tree2.presets, c.preset));
  for (const sd of ['right', 'left']) if (c[sd] && c[sd] !== 'prop') take(by(tree2.hands, c[sd]));
  take(C2.use(T2, c.use)); take(by(tree2.moments, c.moment)); take(by(tree2.depth, c.depth)); take(by(tree2.view, c.view)); take(by(tree2.light, c.light));
  return { all: [...new Set(all)].filter(k => FEAT_RE[k]), any: any.map(a => a.filter(k => FEAT_RE[k])).filter(a => a.length) };
}
/* 그 컷의 글(사건 · 순간 · 소품 동작 · 숨기 · 상황 · 자세 · 받침 · 손 · 다리 · 시선) — 여기 이름이 나오는 선택 요소는 싣는다 */
function partBag(c) {
  const ev = evRow(c.event), u = C2.use(T2, c.use), pr = u && C2.prop(T2, u.prop), si = c.situ ? by(T.CASUAL.situations, c.situ) : null;
  const x = [ev && ev.en, ev && ev.world, (by(tree2.moments, c.moment) || {}).en, u && u.en, pr && pr.en, si && si.en, (by(tree2.postures, c.posture) || {}).en, (by(tree2.supports, c.support) || {}).en,
    (by(tree2.legs, c.legs) || {}).en, (by(tree2.gaze, c.gaze) || {}).en, ...['right', 'left'].map(sd => (by(tree2.hands, c[sd]) || {}).en), c.hide ? [(BC.hide || {}).world, (BC.hide || {}).lore].join(' ') : ''];
  return new Set(partWords(x.filter(Boolean).join(' ')));
}
function partize(cuts, old = [], ra = Math.random, usage = null, card = { world: '' }) {
  if (!PARTS) return cuts;
  const world = card.world || '', U = (usage ? usageMemo(usage) : {}).parts || {}, band = PARTS.len || [0.75, 1.25], nd = PARTS.details || [2, 3];
  const done = [...old, ...cuts].filter(c => c.placeParts && !c.sfree);
  for (const c of cuts) {
    if (!(Number(c.vary) >= PARTS_FROM) || c.sfree || c.own || (c.placeText || '').trim()) { continue; }
    delete c.placeParts;
    const pp = P.placeParts(C2.place(T2, c.place), world, BC);
    if (!pp || !pp.core || !(pp.details || []).length) continue;
    const bw = wk(world, c.place), ok = t => worldOk(bw, t);
    const layouts = (pp.layouts || []).filter(ok), details = pp.details.filter(ok);
    if (!details.length) continue;
    /* 이 묶음에서 같은 곳 · 그려 놓으면 같은 곳이 쓴 조각(글 · 이름 낱말) */
    const near = done.filter(o => o !== c && (o.place === c.place || looksSame(c.place, o.place, world)));
    const nearText = new Set(near.flatMap(o => [o.placeParts.layout, ...(o.placeParts.details || [])])), nearWords = new Set(near.flatMap(o => (o.placeParts.details || []).flatMap(partWords)));
    const score = t => 4 * (nearText.has(t) ? 1 : 0) + 2 * (partWords(t).some(w => nearWords.has(w)) ? 1 : 0) + (U[c.place + '|' + t] || 0);
    const lowest = list => { if (!list.length) return null; const lo = Math.min(...list.map(score)), pool = list.filter(t => score(t) - lo < 0.5); return pool[Math.floor(ra() * pool.length)]; };
    /* 꼭 싣는 것 — 특징 낱말 · 컷 글 낱말 */
    const need = partNeeds(c), bag = partBag(c), has = (t, k) => FEAT_RE[k].test(t);
    const coreHas = k => has(pp.core, k);
    const wantFeat = [...need.all.filter(k => !coreHas(k)).map(k => [k]), ...need.any.filter(a => !a.some(coreHas))];
    let layout = '';
    if (layouts.length) {
      const fit = layouts.filter(t => wantFeat.some(a => a.some(k => has(t, k))) || partWords(t).some(w => bag.has(w)));
      layout = lowest(fit.length ? fit : layouts);
    }
    const covered = a => a.some(k => has(pp.core, k) || has(layout, k));   /* 공간 구조를 뺄 땐(아래 길이) 그 구조가 덮던 특징이 없을 때만 */
    const forced = [];
    for (const a of wantFeat) { if (covered(a) || forced.some(t => a.some(k => has(t, k)))) continue; const d = lowest(details.filter(t => a.some(k => has(t, k)) && !forced.includes(t))); if (d) forced.push(d); }
    for (const t of details) if (!forced.includes(t) && partWords(t).some(w => bag.has(w))) forced.push(t);
    /* 선택 요소 수 — nd 가운데 하나(따로 된 난수), 지금 문장 낱말 수의 band 몫 안으로 */
    const orig = wordCount(P.placeEn(C2.place(T2, c.place), world, BC)), lenOf = ds => wordCount(P.partsText({ core: pp.core, layout, details: ds }));
    let want = nd[Math.floor(ra() * nd.length)];
    const chosen = forced.slice(0, Math.max(want, forced.length));
    const echo = t => { const lw = new Set(partWords(layout)); return partWords(t).some(w => lw.has(w)); };   /* 공간 구조와 같은 이름(「by the jukebox — … a jukebox」)은 골라 넣지 않는다 */
    while (chosen.length < want) { const d = lowest(details.filter(t => !chosen.includes(t) && !echo(t))); if (!d) break; chosen.push(d); }
    /* 길면 — 선택 요소를 nd 의 가장 작은 수까지 → 공간 구조 빼기(꼭 싣는 것이 없을 때) → 선택 요소 하나까지, 짧으면 더한다 */
    const drop = floor => { while (chosen.length > Math.max(floor, forced.length) && lenOf(chosen) > orig * band[1]) { const free = chosen.filter(t => !forced.includes(t)), worst = free.reduce((a, t) => score(t) >= score(a) ? t : a); chosen.splice(chosen.lastIndexOf(worst), 1); } };   /* 가장 많이 쓴 것부터(같으면 나중에 더한 것) */
    drop(Math.min(...nd));
    if (layout && lenOf(chosen) > orig * band[1] && !wantFeat.some(a => !a.some(k => has(pp.core, k)) && a.some(k => has(layout, k)))) layout = '';
    drop(1);
    while (lenOf(chosen) < orig * band[0]) { const d = lowest(details.filter(t => !chosen.includes(t) && !echo(t))); if (!d) break; chosen.push(d); }
    c.placeParts = { core: pp.core, ...(layout ? { layout } : {}), details: details.filter(t => chosen.includes(t)) };   /* 표 차례로 */
    done.push(c);
  }
  return cuts;
}
/* ══ 사건(2026-11-29 포켓몬공방 4e → 사용자 「다른 공방에도 적용해줘」) — 장소 · 옷 · 자세는 잘게 나뉘었는데 「무슨 일이 일어나고 있나」 가 비어 있었다(늘 「그 장소 앞에서 포즈 잡은 한 사람」).
   세계 묶음 열한 장이 다 찰 때만: 인물 사건(도시 사건 types) 꼭 한 장 + 공통 사건 장면 컷 EVENT_MIN ~ EVENT_N 장(씨앗으로)에 하나씩(cut.event — 표 events · 틀 사건 「<틀>.<소품>」), 자유 설계 두 칸에 사건 종류 하나씩(cut.evkind — 표 event_kinds) = 열한 장 중 5 ~ 7장
   (2026-11-30 — 전엔 열 장 중 장면 컷 2 ~ 4장 · 도시 사건은 그 가운데 한 장까지 · 4 ~ 6장. 공통 사건 수는 그대로 두고 인물 사건을 늘 한 장 더한 것).
     - 풀이 · 조건 · 넓은 구도는 공용 모듈(C2.eventRowOf · eventOk · EVENT_FRAMES). 이 공방 칸: 그 세계 금지 낱말이 든 사건(글은 세계 소품 낱말로 채운 것 — P.eventOf)은 안 고르고, eras 가 붙은 사건은
       순간처럼 금지 낱말이 없는 세계에서만, worlds 는 그 세계에서만, 틀 사건은 세계 소품 사전에 그 세계 글이 있는 소품만. cweather · cseason(정규식)은 그 도시 생활 장면표에 그런 날씨 · 계절이 있을 때만.
     - 도시 사건(types — 이 공방의 인물 사건)은 그 도시 카드에게만(subject.types = [도시 열쇠, 나라] — 랜드마크 카드는 부모 도시) · 묶음에 꼭 한 장(2026-11-30 오전 「한 묶음에 한 컷까지」 → 오후 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」).
       공통 사건보다 먼저 — 받을 수 있는 컷(사건 칸 차례 rank: 도시 사건 장소 → 필수 노출 갈래 → 넓은 컷) 가운데 처음 맞는 컷에, 좁은 컷은 넓혀 본다. 어느 컷도 못 받으면 묶음 규칙(check 「인물 사건 컷이 없다」)이 그 묶음을 버려 plan 이 다시 짠다.
       짤 사람에게 고를 인물 사건이 하나도 없으면(charEventCands) plan 이 그 사람을 적고 멈춘다 — 2026-11-30 294명 모두 넷 이상.
       도시마다 여덟 이상(2026-11-30 다섯 → 저녁 「개인 사건부터 더 늘려줘」 여덟 — 생활 장면에서 보이는 그 도시의 먹거리 · 탈것 · 축제 · 풍습 순간), 같은 카드 다른 세계 · 묶음이 쓴 것은 다른 후보가 있으면 안 고른다(seen) — 세 세계가 서로 다른 도시 사건.
     - 필수 노출 갈래 컷 먼저(REQ_EVENT_MAX 장까지), 그다음 이미 넓은 컷. 좁은 컷은 프레이밍을 넓혀 본다(공용 모듈 repair · 화면비 다시) — 묶음 규칙(check)에 새 걸림이 생기면 그 프레이밍은 안 쓴다.
     - 한 묶음 안에서 종류 · 사건(틀은 틀 하나로)이 안 겹치고, 그림 저장소 기록(usage)이 덜 쓴 사건 · 종류부터, 같은 카드 다른 세계 · 묶음이 쓴 사건은 다른 후보가 있으면 안 고른다.
     - 상황 노출 · 자유 설계 · 놀이터 · 동물 돌봄 · 캐릭터만의 컷엔 안 얹는다. 게임 코스프레 컷은 2026-11-30 부터 다른 필수 컷처럼 받는다(필수 갈래 차례 · REQ_EVENT_MAX 에 같이 센다 — 코스튬을 덮는 사건은 빼고, eventCosOk).
     - 거리(2026-11-30): 사건 줄의 frames 가 가까운 컷을 받으면 가슴 위 · 허리 위(· 얼굴 클로즈업) 컷이 넓히지 않고 받는다 — 묶음에 한 장까지(CLOSE_EVENT_MAX), 가까운 한 장 · 넓은 한 장이 섞이게 먼저. 표정은 사건의 exprs 가운데 묶음이 안 쓴 것(없으면 빈 칸), 움직임 축 mostly active.
     - 시간대 · 계절 · 날씨(lifeAmbience)가 사건과 안 맞으면 뒤에 맞춘다(eventAmbience): 사건의 times 안으로, cseason 이면 그 계절, cweather 면 바깥에선 그 날씨, 그 밖엔 날씨 사건 · 센 날씨(EV_WEATHER_HEAVY)는 비운다 */
const EVENT_N = 4, EVENT_MIN = 2, REQ_EVENT_MAX = 2, TYPE_EVENT_MAX = 1, EVENT_FRAMES = C2.EVENT_FRAMES || ['environmental', 'full_body', 'three_quarter'];   /* EVENT_MIN ~ EVENT_N 은 공통 사건(인물 사건 말고 — 2026-11-30) */
/* 사건 컷 거리 섞기(2026-11-30 사용자 「액션이라고 해서 몸 전체가 나오는 구도만 쓰는것도 좀 심심할거 같기한게」 → 「1~3번 추천대로 해줘」) — 사건 줄마다 제 거리(frames):
   가까이도 되는 줄(표정 · 손 · 얼굴 · 가슴 가까운 작은 소품으로 읽히는 것 — 원인과 반응이 다 한 장에)은 가슴 위 · 허리 위(얼굴만으로 읽히면 얼굴 클로즈업)에도, 나머지(frames 없음)는 넓은 컷만(EVENT_FRAMES).
   가까운 컷(CLOSE_EVENT_FRAMES)은 프레이밍을 넓히지 않고 가까이도 되는 사건을 받고, 넓은 컷만 되는 사건은 예전처럼 넓혀 본다. 가까운 사건은 묶음에 CLOSE_EVENT_MAX 장까지,
   사건 컷이 둘 이상이면 가까운 한 장 · 넓은 한 장이 섞이게 먼저 찾는다(못 찾으면 그대로 — 묶음을 버리지 않는다) */
const CLOSE_EVENT_FRAMES = ['face_close', 'chest_up', 'waist_up'], CLOSE_EVENT_MAX = 1;
const isCloseEvent = c => !!(c && c.event && CLOSE_EVENT_FRAMES.includes(c.frame));
/* 게임 코스프레 컷의 사건(2026-11-30 사용자 「코스프레컷도 다른 필수컷처럼 전신 장면까지같이 포함시켜주고」) — 다른 필수 컷처럼 받되(넓은 · 가까운 사건 다), 옷을 덮거나 바꾸거나 벗기는 사건(표 not_cosplay —
   겉옷 걸쳐 주기 · 레이 · 숄 · 모자 · 왕관 · 분장 · 신발 벗어 듦 · 밀가루 · 가루 설탕 · 물에 들어감 …)과 다른 게임의 물건으로 읽힐 소품의 틀 사건(COS_EVENT_PROP_SKIP — 활 · 가면 · 지팡이 · 게임기 · 물총 …)은 안 고른다 */
const COS_EVENT_PROP_SKIP = /\b(?:bow|mask|masquerade|glasses|game|console|controller|gun|spellbook|wand|helmet|cap|bat|sword|staff|shield)\b/i;
const eventCosOk = (c, r) => !isCosplay(c) || !(r.not_cosplay || (r.prop && COS_EVENT_PROP_SKIP.test(((C2.prop(T2, r.prop) || {}).en) || r.prop)));
const EVENT_KINDS = (tree2.event_kinds || []).map(k => k.key);
const EV_WEATHER_HEAVY = /storm|typhoon|thunder|downpour|monsoon|jangma|tsuyu|hail|gale|noreaster|buster|bora|pampero|sudestada|shamal|khamsin|dust|east_coast_low|southeaster|high_water|flooded|long_rain|steady_rain/;
const evRow = k => (k && C2.eventRowOf ? C2.eventRowOf(T2, k) : null);
const evFamily = k => { const s = String(k || ''), i = s.indexOf('.'); return i < 0 ? s : s.slice(0, i); };   /* 틀 사건은 틀 하나로 센다 */
const eventKind = c => !c ? null : c.evkind || ((evRow(c.event) || {}).kind) || null;
const eventSubject = card => ({ ...card.g, types: [card.key] });   /* 인물 사건 = 그 신수 전설의 사건(types: [신수]) */
const EV_GEAR = new Set(((ONCE.gear_care || {}).uses) || []), isGear = c => !!c && EV_GEAR.has(c.use);
const eventSkip = c => !c || !!c.sfree || !!c.own || !!c.situ || !!c.hide || isGear(c) || kidsAt(c.place) || !!C2.companionAt(T2, c.place);   /* 숨기 · 무기 손질 컷엔 사건이 없다(2026-12-05) */   /* 게임 코스프레 컷은 2026-11-30 부터 받는다(eventCosOk) */
/* 필수 갈래 컷(REQ_EVENT_MAX 를 센다 · 사건 칸 차례 먼저) — 노출 갈래 셋 + 게임 코스프레(2026-11-30). 생활 장면 필수 컷은 예전처럼 보통 컷 차례 */
const isReq = c => EXPOSE_TYPES.includes(requiredType(c)) || isCosplay(c);
/* 인물 사건 — 이 공방은 도시 사건(types, 그 도시 카드에게만). 다른 공방은 장수 · 원소 · 타입 */
const isCharEvent = c => !!(c && c.event && (evRow(c.event) || {}).types);
/* 그 사람(card.world)에게 고를 수 있는 인물 사건 — 그 도시(랜드마크는 부모 도시) 사건 가운데 그 세계 · 도시에 되고(eventFits), 그 사람 장소 풀의 생활 장면 하나에서 넓은 컷 · 받는 옷 갈래 하나로 되는 것 */
const CHAR_CANDS = new Map();
function charEventCands(card) {
  const world = card.world || '', k = card.key + '|' + world;
  if (!CHAR_CANDS.has(k)) {
    const sub = eventSubject(card), pool = new Set([...placeCands(card, 'life').life, ...placeCands(card, 'plain').life]);
    CHAR_CANDS.set(k, (tree2.events || []).filter(r => r.types && r.types.some(t => sub.types.includes(t)) && eventFits(card, world, r)
      && C2.expand(T2, r.places || []).some(p => pool.has(p) && eventFits(card, world, r, p) && EVENT_FRAMES.some(f => famsAt(p).some(of => evOkUntimed({ era: ERA, place: p, frame: f, ofam: of, weather: '', time: '' }, r, sub))))).map(r => r.key));
  }
  return CHAR_CANDS.get(k);
}
/* 그 세계 · 그 도시 · 그 장소에 되는 사건인가(공용 모듈 eventOk 밖의 이 공방 조건) */
function eventFits(card, world0, r, place = '') {
  if (!r) return false;
  const world = place ? (wk(world0, place) || world0) : world0;   /* 금지 낱말은 장소 열쇠로(전승 옛 장소) — worlds 는 세계로 */
  if (r.worlds && !r.worlds.includes(world0)) return false;
  if (r.eras && BANNED[world]) return false;
  if (r.template && !P.propWorld(PROPS, r.prop, world0)) return false;
  const x = (P.eventOf && P.eventOf(T2, { event: r.key }, PROPS, world0)) || r;
  if (!eventWordOk(world, [x.en, x.world].join(' '))) return false;   /* 사건 전용 금지 낱말도(banned_event) */
  const pr = place ? placeRules(place) : { seasons: null }, seasonOk = k => (!pr.seasons || pr.seasons.includes(k)) && (!r.cseason || new RegExp(r.cseason).test(k));
  if (r.cseason && !SEASONS(card.city).some(s => seasonOk(s.key))) return false;
  if (r.cweather && !WEATHERS(card.city).some(w => new RegExp(r.cweather).test(w.key) && (pr.indoor || (w.seasons || SEASONS(card.city).map(s => s.key)).some(seasonOk)))) return false;
  return true;
}
/* 그 도시 · 그 세계에서 도시 사건(types)이 걸린 장소들(pickPlace 가 먼저 고른다) — 장소 → 그 곳의 도시 사건 열쇠 */
const EVENT_PLACES = new Map();
function cityEventMap(card) {
  const world = card.world || '', k = card.key + '|' + world;
  if (!EVENT_PLACES.has(k)) {
    const mine = [card.key], out = new Map();
    for (const r of tree2.events || []) if (r.types && r.types.some(t => mine.includes(t)) && r.places && eventFits(card, world, r)) for (const p of C2.expand(T2, r.places)) out.set(p, [...(out.get(p) || []), r.key]);
    EVENT_PLACES.set(k, out);
  }
  return EVENT_PLACES.get(k);
}
const cityEventPlaces = card => new Set(cityEventMap(card).keys());
/* 같은 카드 다른 세계 · 묶음(others)이 아직 안 쓴 도시 사건이 걸린 장소(2026-11-30 — 도시 사건이 장소 하나에 하나씩이라, 쓴 사건의 장소를 고르면 세 세계가 같은 사건이 됐다). 다 썼으면 전부 */
function freshEventPlaces(card, others = []) {
  const m = cityEventMap(card), used = new Set(others.filter(isCharEvent).map(c => evFamily(c.event))), out = new Set([...m].filter(([, ks]) => ks.some(k => !used.has(k))).map(([p]) => p));
  return out.size ? out : new Set(m.keys());
}
/* 시간대를 아직 안 맞춘 칸에서 사건이 되나 — 사건의 times 는 그 장소가 받는 시간대와 겹치기만 하면 된다(eventAmbience 가 뒤에 맞춘다).
   2026-12-05 — 공용 eventOk 는 time '' 이면 times 가 붙은 사건을 늘 떨어뜨려 구미호 「달」 · 「여우불」 사건이 한 번도 안 뽑혔다 */
function evOkUntimed(at, r, sub) {
  if (!r) return false;
  if (r.times && !r.times.some(k => timesAt(at.place).includes(k))) return false;
  return C2.eventOk(T2, { ...at, time: '' }, r.times ? { ...r, times: undefined } : r, sub);
}
/* 그 컷에 되는 사건 후보 — 손으로 쓴 사건 전부 + 틀마다 하나(그 세계 글이 있는 소품 가운데 ra 로). 시간대 · 날씨는 아직 안 맞춘다(eventAmbience) */
function eventsAt(c, card, world, ra, sub) {
  const at = { ...c, weather: '', time: '' }, ok = r => r && evOkUntimed(at, r, sub) && eventFits(card, world, r, c.place) && eventCosOk(c, r);
  const out = (tree2.events || []).filter(ok);
  for (const tp of tree2.event_templates || []) {
    const ps = (tree2.props || []).map(p => p.key).filter(k => P.propWorld(PROPS, k, world));
    for (let k = ps.length; k > 0; k--) { const j = Math.floor(ra() * k), r = evRow(tp.key + '.' + ps[j]); if (ok(r)) { out.push(r); break; } ps.splice(j, 1); }
  }
  return out;
}
/* 장면 컷에 사건 — 고른 것 [{ n, event, kind }]. cuts 는 이 묶음의 장면 컷(자유 설계 칸은 아직 없다), 넓힌 컷은 제자리에서 바뀐다.
   needChar(2026-11-30 — 열한 장 묶음): 인물 사건(도시 사건)이 묶음(old 포함)에 없으면 먼저 한 장, 공통 사건은 인물 사건 말고 EVENT_MIN ~ EVENT_N 장.
   needChar 가 아니면(열 장 옛 묶음) 예전 그대로 — 사건 EVENT_MIN ~ EVENT_N 장 가운데 도시 사건은 TYPE_EVENT_MAX 장까지 */
/* 옷 활동 특징 사건 먼저(2026-12-01 사용자 「농구저지나 비치발리(수영복,유니폼 등)을 입었을 땐 공 돌리기, 남이 던진 공을 잡기위해 뛰었는데 손이 안닿거나 바닥에 엎어지는 등」 —
   표에 넣었더니 사건 컷 145장 중 1장) — 컷의 옷이 활동 특징(act_*)을 가졌고 그 옷에 맞는 사건이 있으면: 옷마다 사건(outfit_features.add 의 act_*)은 열에 일곱(OUTFIT_EVENT_RATE),
   그 밖엔 의상 계열 사건(outfit_features.defaults 의 act_*)을 열에 다섯(FAM_EVENT_RATE) 그 사건들 가운데서 고른다(못 고르면 예전 풀). 묶음 규칙(종류 · 사건 안 겹침 · 가까운 사건 한도 · 필수 갈래 한도)은 그대로.
   공통 사건을 얹을 컷을 고를 때도 맞는 옷 사건이 있는 컷을 조금 먼저(OUTFIT_CUT_LEAN). 인물 사건(도시 사건) 고르기는 그대로 */
const OUTFIT_EVENT_RATE = 0.7, FAM_EVENT_RATE = 0.5, OUTFIT_CUT_LEAN = 4;
/* 운동 컷(cut.sport)은 공통 사건을 얹을 컷 차례에서 맨 앞 쪽 — 운동 중 상황(띠 풀림 · 체인 빠짐 · 평균대 휘청 …)이 붙게(2026-12-09 사용자 「운동중 일어나는 상황씬」) */
const SPORT_EVENT_LEAN = 30, SPORT_SPEC_RATE = 0.75;
const OF_TAGS = (() => { const of = tree2.outfit_features || {}, act = o => Object.values(o || {}).flat().filter(x => /^act_/.test(x)); return { item: new Set(act(of.add)), fam: new Set(act(of.defaults)) }; })();
const isItemEvent = r => !!(r && r.outfit && [].concat(r.outfit).some(x => OF_TAGS.item.has(x)));
const isFamEvent = r => !!(r && r.outfit && !isItemEvent(r) && [].concat(r.outfit).some(x => OF_TAGS.fam.has(x)));
const isTagEvent = r => isItemEvent(r) || isFamEvent(r);
/* 그 컷(옷 · 장소)에 맞는 옷 특징 사건이 있나 — 지금 프레이밍이나 넓은 컷 하나에서 */
function tagEventsFit(c, card, world, sub) {
  return (tree2.events || []).some(r => isTagEvent(r) && eventFits(card, world, r, c.place) && eventCosOk(c, r)
    && [c.frame, ...EVENT_FRAMES].some(f => evOkUntimed({ ...c, frame: f, weather: '', time: '' }, r, sub)));
}
function eventize(cuts, card, old = [], others = [], ra = Math.random, usage = null, { needChar = false, freshOnly = false, seenAnyFrame = false } = {}) {
  for (const c of cuts) delete c.event;
  if (!(tree2.events || []).length) return [];
  const world = card.world || '', sub = eventSubject(card), U = usageMemo(usage || {}), evU = U.event || {}, kindU = U.evkind || {};
  const hereKinds = old.map(eventKind).filter(Boolean), hereEv = old.filter(c => c.event).map(c => evFamily(c.event)), picked = [];
  const seen = new Set(others.filter(c => c.event).map(c => evFamily(c.event))), otherKind = {};
  others.forEach(c => { const k = eventKind(c); if (k) otherKind[k] = (otherKind[k] || 0) + 1; });   /* 같은 카드 다른 세계 · 묶음의 종류도 덜 */
  let need = EVENT_MIN + Math.floor(ra() * (EVENT_N - EVENT_MIN + 1)) - old.filter(c => c.event && (!needChar || !isCharEvent(c))).length;
  let reqEv = old.filter(c => c.event && isReq(c)).length, typeEv = old.filter(isCharEvent).length, closeEv = old.filter(isCloseEvent).length;
  const EP = typeEv ? new Set() : cityEventPlaces(card), EPf = typeEv ? new Set() : freshEventPlaces(card, others);   /* 도시 사건 장소 컷부터(아직 도시 사건이 없을 때 — 다른 세계가 안 쓴 사건의 장소 먼저) */
  const rank = c => (EPf.has(c.place) ? -25 : EP.has(c.place) ? -20 : 0) + (isReq(c) ? 0 : 10) + (EVENT_FRAMES.includes(c.frame) ? EVENT_FRAMES.indexOf(c.frame) : EVENT_FRAMES.length);
  const elig = cuts.filter(c => !eventSkip(c)).map(c => ({ c, r: ra() })).sort((a, b) => rank(a.c) - rank(b.c) || a.r - b.r).map(x => x.c);
  /* 공통 사건 차례 — 맞는 옷 특징 사건이 있는 컷을 조금 먼저(인물 사건 차례 elig 는 그대로) */
  const tagFit = new Map(elig.map(c => [c, tagEventsFit(c, card, world, sub)]));
  const eligCommon = elig.map((c, i) => ({ c, i })).sort((a, b) => (rank(a.c) - (tagFit.get(a.c) ? OUTFIT_CUT_LEAN + (a.c.sport ? SPORT_EVENT_LEAN : 0) : 0)) - (rank(b.c) - (tagFit.get(b.c) ? OUTFIT_CUT_LEAN + (b.c.sport ? SPORT_EVENT_LEAN : 0) : 0)) || a.i - b.i).map(x => x.c);
  const errsOf = list => check(list, card, old, others), base = new Set(errsOf(cuts));
  /* 한 컷에 사건 하나 — want(r) 가 받는 사건만. 지금 프레이밍부터, 안 되면 넓은 컷으로 넓혀 본다. 얹었으면 true.
     allowSeen — 같은 카드 다른 세계 · 묶음이 쓴 사건도 마지막 프레이밍에선 받는다(false 면 안 받는다 — 인물 사건은 모든 컷에서 새것을 먼저 찾는다) */
  /* closeOnly — 가까운 컷을 제 프레이밍 그대로만(거리 섞기 — 넓히지 않는다). 가까운 컷은 가까운 사건이 CLOSE_EVENT_MAX 장 차기 전엔 제 프레이밍부터(가까이도 되는 사건), 그 뒤엔 넓혀만 본다 */
  const r0char = list => list.every(r => r.types);   /* 인물 사건만 고르는 차례는 그대로 */
  const put = (c, want, allowSeen = true, closeOnly = false, anyFrame = false) => {
    if (c.event || (isReq(c) && reqEv >= REQ_EVENT_MAX)) return false;
    const closeHere = CLOSE_EVENT_FRAMES.includes(c.frame) && closeEv < CLOSE_EVENT_MAX;
    const frames = closeOnly ? (closeHere ? [c.frame] : []) : [...(EVENT_FRAMES.includes(c.frame) || closeHere ? [c.frame] : []), ...EVENT_FRAMES.filter(f => f !== c.frame)];
    for (let q = 0; q < frames.length; q++) {
      const f = frames[q];
      let cand = c;
      if (f !== c.frame) {
        cand = C2.repair(T2, { ...c, frame: f }, card.g, l => l[Math.floor(ra() * l.length)]);
        if (cand.frame !== f || cand.place !== c.place || cand.ofam !== c.ofam || cand.item !== c.item) continue;
        cand = { ...cand, aspect: aspectOf(cand) };
        if (errsOf(cuts.map(x => (x === c ? cand : x))).some(e => !base.has(e))) continue;   /* 프레이밍 한도 · 먼 컷 가까운 컷 · 몸 방향 · 그 도시의 물건 … 새 걸림이 생기면 안 넓힌다 */
      }
      let list = eventsAt(cand, card, world, ra, sub).filter(r => want(r) && !hereKinds.includes(r.kind) && !hereEv.includes(evFamily(r.key)) && !(r.types && typeEv >= TYPE_EVENT_MAX));
      if (!list.length) continue;
      const fresh = list.filter(r => !seen.has(evFamily(r.key)));
      if (!fresh.length && (!allowSeen || (q < frames.length - 1 && !anyFrame))) continue;   /* 다른 세계 · 묶음이 쓴 사건뿐이면 다른 프레이밍부터(anyFrame — 새것이 어느 컷에도 없다고 이미 본 인물 사건 둘째 걸음은 제 프레이밍부터) */
      if (fresh.length) list = fresh;
      if (!r0char(list)) {   /* 옷 특징 사건 먼저 — 옷마다 사건, 아니면 의상 계열 사건 */
        const it = list.filter(isItemEvent), fm = list.filter(isFamEvent);
        const own = c.sport ? (((tree2.outfit_features || {}).add || {})[cand.item] || []).filter(x => /^act_/.test(x) && !(((tree2.outfit_features || {}).defaults || {})[cand.ofam] || []).includes(x)) : [], spec = it.filter(r => [].concat(r.outfit).some(x => own.includes(x)));
        if (spec.length && ra() < SPORT_SPEC_RATE) list = spec;   /* 운동 컷 — 그 운동만의 상황 먼저 */
        else if (it.length && (c.sport || ra() < OUTFIT_EVENT_RATE)) list = it;   /* 운동 컷은 운동 중 상황(옷 사건)이 있으면 늘 그것 */
        else if (fm.length && ra() < FAM_EVENT_RATE) list = fm;
      }
      const sc = r => (evU[evFamily(r.key)] || 0) + 0.5 * ((kindU[r.kind] || 0) + (otherKind[r.kind] || 0)) - (r.ofams ? 0.5 : 0) - (r.types && !typeEv ? 1 : 0);   /* 그 옷 갈래 사건 · 첫 도시 사건은 조금 먼저 */
      const lo = Math.min(...list.map(sc)), pool = list.filter(r => sc(r) - lo < 0.5), r = pool[Math.floor(ra() * pool.length)];
      if (cand !== c) { for (const k of Object.keys(c)) if (!(k in cand)) delete c[k]; Object.assign(c, cand); }
      c.event = r.key; hereKinds.push(r.kind); hereEv.push(evFamily(r.key)); if (isReq(c)) reqEv++; if (r.types) typeEv++; if (CLOSE_EVENT_FRAMES.includes(c.frame)) closeEv++;
      /* 표정 — 사건의 exprs 가운데 이 묶음이 아직 안 쓴 것(다 썼으면 비운다 — 사건 글이 표정을 정한다) */
      const usedEx = [...old, ...cuts].filter(x => x !== c).map(x => x.expr).filter(Boolean), ex = (r.exprs || []).filter(v => (tree2.expressions || {})[v] && !EXPR_EVENT_SKIP.includes(v) && !usedEx.includes(v));
      c.expr = ex.length ? ex[Math.floor(ra() * ex.length)] : '';
      c.axes = { ...(c.axes || FIXED_AXES), action_level: 'mostly active' };
      picked.push({ n: c.n, event: r.key, kind: r.kind, ...(r.types ? { char: true } : {}) });
      return true;
    }
    return false;
  };
  /* 인물 사건 먼저 — 받을 수 있는 첫 컷(rank 차례)에 한 장. 같은 카드 다른 세계가 안 쓴 것을 모든 컷에서 먼저 찾고, 없으면 쓴 것도(세 세계가 서로 다른 도시 사건 — 2026-11-30).
     freshOnly — 그 사람에게 안 쓴 인물 사건이 남았는데 이 묶음의 컷이 못 받으면 쓴 것으로 때우지 않고 비워 둔다(plan 이 다시 짠다 — 앞 시도들만).
     seenAnyFrame(plan 셋째 판, 2026-12-07) — 쓴 것 걸음에서 쓴 사건을 넓힌 마지막 프레이밍에서만 받던 것을 그 컷의 프레이밍부터 받는다. 그 신수 사건을 다른 세계가 다 쓴 뒤(넷째 · 다섯째 세계)엔
     마지막 프레이밍으로 넓히기가 한도에 걸려 인물 사건이 한 장도 안 얹혀 묶음째 버렸다. 새것 걸음(allowSeen false)은 그대로 먼저 다 본다 */
  if (needChar && !typeEv) {
    const unseenLeft = charEventCands(card).some(k => !seen.has(evFamily(k)));
    for (const allowSeen of freshOnly && unseenLeft ? [false] : [false, true]) { if (elig.some(c => put(c, r => !!r.types, allowSeen, false, allowSeen && seenAnyFrame))) break; }
  }
  /* 거리 섞기 — 아직 가까운 사건이 없으면 공통 사건 첫 장은 가까운 컷(제 프레이밍 그대로)에서 먼저 찾는다. 인물 사건이 넓은 컷이면 이것으로 가까운 한 장 · 넓은 한 장,
     인물 사건이 가까운 컷이면 공통 사건은 다 넓은 컷(CLOSE_EVENT_MAX) */
  if (need > 0 && !closeEv) for (const c of eligCommon) { if (CLOSE_EVENT_FRAMES.includes(c.frame) && put(c, r => !needChar || !r.types, true, true)) { need--; break; } }
  /* 공통 사건 — 열한 장 묶음은 인물 사건 말고, 옛 묶음은 도시 사건도(한 장까지) */
  for (const c of eligCommon) {
    if (need <= 0) break;
    if (put(c, r => !needChar || !r.types)) need--;
  }
  return picked;
}
/* 사건 컷의 시간대 · 계절 · 날씨를 사건에 맞춘다(lifeAmbience 뒤) — 사건이 정한다: 불꽃놀이에 한낮, 첫눈에 여름, 우산 사건에 맑은 날 … */
function eventAmbience(cuts, card, ra = Math.random) {
  const pickOf = l => l[Math.floor(ra() * l.length)];
  for (const c of cuts) {
    const r = evRow(c.event); if (!r) continue;
    const pr = placeRules(c.place), times = timesAt(c.place), ws = WEATHERS(card.city), seasonOk = k => (!pr.seasons || pr.seasons.includes(k)) && (!r.cseason || new RegExp(r.cseason).test(k));
    const timeOk = k => !r.times || r.times.includes(k);
    if (c.time && !timeOk(c.time)) { const ok = times.filter(timeOk); if (ok.length) c.time = pickOf(ok); else delete c.time; }
    if (r.cseason && !seasonOk(c.season || '')) { const ok = SEASONS(card.city).map(s => s.key).filter(seasonOk); if (ok.length) c.season = pickOf(ok); }
    if (r.cweather && !pr.indoor) {
      const re = new RegExp(r.cweather), fit = w => re.test(w.key) && (w.seasons || [c.season]).some(seasonOk) && (!w.times || w.times.some(k => times.includes(k) && timeOk(k)));
      if (!(c.cityWeather && fit(by(ws, c.cityWeather) || {}))) { const ok = ws.filter(fit); if (ok.length) c.cityWeather = pickOf(ok).key; else delete c.cityWeather; }
      const w = by(ws, c.cityWeather);
      if (w && w.seasons && !w.seasons.includes(c.season)) c.season = pickOf(w.seasons.filter(seasonOk));
      if (w && w.times && !w.times.includes(c.time)) c.time = pickOf(w.times.filter(k => times.includes(k) && timeOk(k)));
    } else if (c.cityWeather && (r.cweather || r.kind === 'weather' || EV_WEATHER_HEAVY.test(c.cityWeather))) delete c.cityWeather;
    { const w = c.cityWeather && by(ws, c.cityWeather); if (w && ((w.seasons && !w.seasons.includes(c.season)) || (w.times && !w.times.includes(c.time)))) delete c.cityWeather; }
    /* 빛 — 밤 시간대에 낮 빛, 낮에 밤 빛이 남지 않게(ambient 와 같다) */
    const lr = c.light && by(tree2.light, c.light), night = NIGHT_TIMES.includes(c.time);
    if (lr && ((night && lr.day) || (!night && lr.night_only))) delete c.light;
  }
  return cuts;
}
/* 자유 설계 칸의 사건 종류 — 이 묶음이 안 쓴 종류 가운데 그림 저장소 기록 · 같은 카드 다른 세계가 덜 쓴 것 */
function eventKinds(free, all, ra = Math.random, usage = null, others = []) {
  const kindU = { ...(usageMemo(usage || {}).evkind || {}) }, here = all.filter(c => !free.includes(c)).map(eventKind).filter(Boolean), out = [];
  others.forEach(c => { const k = eventKind(c); if (k) kindU[k] = (kindU[k] || 0) + 1; });   /* 같은 카드 다른 세계 · 묶음이 쓴 종류는 덜 */
  /* 2026-12-03 사용자 「응 1장은 일상순간으로 해주고, 1장은 사건인데…」 — 자유 설계 칸 둘 가운데 한 칸만(씨앗으로 옷 자유 · 갈래 자유 반반), 다른 칸은 사건 없이 일상의 한 순간. 이미 그린 자유 설계 칸에 사건 종류가 있으면 새 칸엔 안 준다 */
  const one = all.some(c => c.sfree && c.evkind && !free.includes(c)) || !free.length ? null : free[Math.floor(ra() * free.length)];
  for (const c of free) {
    delete c.evkind;
    if (c !== one) continue;
    const ks = EVENT_KINDS.filter(k => !here.includes(k)); if (!ks.length) continue;
    const lo = Math.min(...ks.map(k => kindU[k] || 0)), pool = ks.filter(k => (kindU[k] || 0) - lo < 0.5);
    c.evkind = pool[Math.floor(ra() * pool.length)]; here.push(c.evkind); out.push({ n: c.n, kind: c.evkind, free: true });
  }
  return out;
}
function ambient(cuts, old = [], ra = Math.random, city = '', usage = null, hairKey = '') {
  /* 전체 기록 비율(원소 2026-11-18 사용자 A) — 그림 저장소의 다른 카드 컷에서 센 시간대 · 빛 · 날씨 횟수를 0 ~ 1 로(가장 많이 쓴 값이 1). 묶음 안 횟수 다음으로 본다 */
  const U0 = usage ? usageOf(usage) : null, global = {};
  if (U0) for (const k of ['time', 'light', 'cityWeather']) { const m = U0[k] || {}, top = Math.max(1, ...Object.values(m)); global[k] = Object.fromEntries(Object.entries(m).map(([x, n]) => [x, n / top])); }
  const used = {}, note = c => [...AMBIENT, 'season', 'cityWeather', 'camera'].forEach(k => { if (c[k]) { used[k] = used[k] || {}; used[k][c[k]] = (used[k][c[k]] || 0) + 1; } });
  old.filter(c => !c.sfree).forEach(note);
  const opts = { times: [], hairs: (T.CASUAL.hairs || []).map(x => x.key), used, global, hairKey };   /* 시간대는 생활 장면표(lifeAmbience) — 트리 시간대 · 날씨는 안 쓴다 */
  for (const c of cuts) {
    /* 장면 자유 칸은 맡은 쪽이 짓는다 — 시간대만 준다(원소 2026-11-18 사용자 B — 비면 늘 따뜻한 밤 실내로 그렸다). 장소가 없어 생활 장면표 시간대 모두에서 */
    if (c.sfree) { const t = leastOf(used, global, ra)('time', timesAt(c.place)); if (t) { c.time = t; note({ time: t }); } else delete c.time; continue; }
    Object.assign(c, C2.ambience(T2, c, ra, opts), lifeAmbience(c, city, ra, used, global));
    delete c.weather;
    if (isCosplay(c)) delete c.hair;   /* 코스튬엔 제 머리 장식이 있다 — 머리 매무새 줄을 얹지 않는다(원소 2026-11-15) */
    /* 빛 — 밤 시간대에 낮 빛, 낮에 밤 빛이 남지 않게 */
    const lr = c.light && by(tree2.light, c.light), night = NIGHT_TIMES.includes(c.time);
    if (lr && ((night && lr.day) || (!night && lr.night_only))) delete c.light;
    /* 역광 실루엣 상황은 빛이 뒤에서 — 밤 시간대는 뗀다 */
    if (c.situ === 'sheer_light') { c.light = 'back'; if (NIGHT_TIMES.includes(c.time)) { const pr = placeRules(c.place), day = TIMES.map(x => x.key).filter(k => !NIGHT_TIMES.includes(k) && (!pr.times || pr.times.includes(k))); c.time = day[0] || c.time; } }
    for (const k of [...AMBIENT, 'season', 'cityWeather']) if (!c[k]) delete c[k];
    note(c);
  }
  /* 고개 · 몸 좌우(2026-11-20 — 공용 모듈 spreadTurns): 한 묶음 안에서 정면 · 왼쪽 · 오른쪽을 덜 쓴 쪽으로. 자유 설계 칸은 맡은 쪽이 짓는다 */
  if (C2.spreadTurns) C2.spreadTurns(T2, cuts.filter(c => !(c.sfree)), ra, old);
  return cuts;
}
/* 상황 — 상황 칸(situAt)에 그 옷에 맞는 것 하나. 이미 있는 컷 · 다른 세계 묶음이 쓴 상황은 뒤로. 장면과 따로 된 난수 */
function situate(cuts, at, old = [], others = [], rs = Math.random) {
  const used = new Set([...old, ...others].map(c => c.situ).filter(Boolean));
  cuts.forEach((c, i) => {
    if (i !== at) { delete c.situ; return; }
    const fit = P.situsFor(outfitEn(c)).filter(k => situAtPlace(k, c)); let pool = fit.filter(k => !used.has(k)); if (!pool.length) pool = fit;
    /* 젖은 옷은 거의 모든 옷에 맞아 늘 후보에 들었다(기록에서 가장 많은 상황) — 다른 후보가 있으면 열에 넷만 남긴다(2026-11-13) */
    if (pool.length > 1 && pool.includes('wet') && rs() >= 0.4) pool = pool.filter(k => k !== 'wet');
    if (pool.length) c.situ = pool[Math.floor(rs() * pool.length)]; else delete c.situ;
  });
  return cuts;
}
/* 자유 설계 칸(2026-11-11) — 옷 자유 칸(ofree, 사용자 2026-11-09 「일상컷도 1장은 gpt에게 노출의상 자유롭게 만들어달라고 해줘」)과 갈래 자유 칸(gfree).
   둘 다 장면 줄을 짜지 않는다(sfree — 장소 · 활동 · 자세 · 구도 · 의상을 맡은 쪽이 T.FREE_DESIGN 덩어리에 채운다), 옷 색 · 데니어는 없다.
   갈래 자유 칸은 노출 갈래 셋 가운데 다른 세계 묶음이 덜 쓴 것(같으면 무작위 — 세계 셋이면 돌아간다) + 열린 상황(gsitu 'free'). 노출 갈래가 다 필수라(2026-11-20) 그 갈래 필수 컷과 같은 갈래다 —
   그 컷의 옷(gnot)은 안 쓰게 지시문에 적는다. recent 는 최근 장면 — 그림 저장소 기록의 최근 장면(recentScenes)에 같은 묶음의 장면 컷을 더한 것 */
function makeFree(cardKey, nums, kinds, cuts, old = [], others = [], recentList = [], rf = Math.random, world = '') {
  const all = [...old, ...cuts], bundle = all.filter(c => !c.sfree).sort((a, b) => a.n - b.n).map(c => sceneText(c, holdOfKey(cardKey), world)).filter(Boolean);
  const recent = [...new Set([...recentList, ...bundle])], out = [];
  for (let i = 0; i < kinds.length; i++) {
    const c = { n: nums[i], treeV: 2, sfree: true };
    if (kinds[i] === 'ofree') c.ofree = true;
    else {
      const n = f => others.filter(o => o.gfree === f).length, lo = Math.min(...EXPOSE_TYPES.map(n)), pool = EXPOSE_TYPES.filter(f => n(f) === lo);
      c.gfree = pool[Math.floor(rf() * pool.length)];
      const req = all.find(x => requiredType(x) === c.gfree);
      if (req && req.item) c.gnot = req.item;
      c.gsitu = 'free';   /* 상황은 GPT 가 짓는다 — 우리 넷이 아닌 것 먼저(사용자 2026-11-11 「상황도 열어주자」) */
    }
    Object.assign(c, { recent, axes: { ...FIXED_AXES }, aspect: '2:3', unlocked: [] });
    out.push(c);
  }
  return out;
}
/* 장면 한 줄(영어, 트리 표 이름) — 장소 + 하는 일(소품 동작, 없으면 자세). 최근 장면 · 같은 묶음 장면을 자유 설계 칸에 적을 때 */
const HOLD = new Map();
function holdOfKey() { return ''; }   /* 신수 공방엔 손 물건(그 도시의 물건) 소품이 없다 — 무기는 장신구로만 */
function sceneText(sc, hold = '', world = '') {
  const p = C2.place(T2, sc.place); if (!p) return '';
  const u = C2.use(T2, sc.use), pr = u && C2.prop(T2, u.prop), po = C2.posture(T2, sc.posture);
  /* 소품은 그 세계 글(세계 소품 사전 — 「a bright plastic water gun」 같은 일반 글이 스팀펑크 자유 설계 칸에 금지 낱말로 실렸다, 2026-11-25) */
  const act = u && pr ? u.en.replace('{prop}', pr.signature ? (String(hold).split(/ with |, /)[0] || 'her own object') : (P.propWorld(PROPS, pr.key, world) || pr.en)) : (po && po.en) || '';
  const short = t => String(t).split(/ — |, /)[0].replace(/\s+/g, ' ').trim();   /* 짧게 — 첫 덩어리만(「a mine gallery of rough rock walls, timber props, …」 → 앞 말) */
  return short(P.placeEn(p, world, BC)) + (act ? ' — ' + short(act) : '');   /* 장소는 그 세계 글(트리 장소 worlds, 2026-11-24) */
}
/* 자유 설계 기록의 장면 — 채운 덩어리의 Place · Activity 줄(「…」 그대로면 없음) */
function freeText(text) {
  const g = re => ((re.exec(String(text || '')) || [])[1] || '').trim();
  const place = g(/^Place: (.+)$/m), act = g(/^Activity: (.+)$/m);
  if (!place || /…/.test(place)) return '';
  return place.replace(/\.$/, '') + (act && !/…/.test(act) ? ' — ' + act.replace(/\.$/, '') : '');
}
/* 최근 장면 — 그림 저장소의 모든 카드 일상컷 기록을 올린 날(imported, 없으면 date) 늦은 차례로, 같은 글은 한 번, n 개까지 */
function recentScenes(dir, n = RECENT_N) {
  if (!dir || !fs.existsSync(dir)) return [];
  const rows = [];
  for (const k of fs.readdirSync(dir)) {
    if (!fs.statSync(path.join(dir, k)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(dir, k)).filter(x => /-casual\d+\.[a-z0-9_]+-ui\.json$/.test(x))) {
      let r; try { r = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')); } catch (e) { continue; }
      if (!r || !r.scene) continue;
      const gen = r.generation || {}, text = r.scene.sfree ? freeText(gen.free_design || gen.free_prompt) : sceneText(r.scene, holdOfKey(r.card || k), r.world || '');
      if (text) rows.push({ when: String(r.imported || r.date || ''), at: k + '/' + f, text });
    }
  }
  rows.sort((a, b) => b.when.localeCompare(a.when) || b.at.localeCompare(a.at));
  const out = [];
  for (const r of rows) { if (!out.includes(r.text)) out.push(r.text); if (out.length >= n) break; }
  return out;
}
/* 공방 안 자주 쓴 소품 · 놀이(2026-12-03 — 사용자 「겹치는 소품 피하기는 그 공방내에서만 피하게 하면 되지 않나?」) — 이 공방 그림 저장소 기록 가운데 채운 자유 설계 컷의
   Place · Activity 를 늦은 차례로 OFTEN_N 개 모아 표(T.FREE_DESIGN.oftenMotifs)의 소품 · 놀이를 컷마다 한 번씩 센다. OFTEN_MIN 번 넘게 나온 것을 많은 차례(같으면 표 차례)로 OFTEN_MAX 까지 — 열쇠 목록.
   자유 설계 칸의 often 에 적고 조립부가 「Used often lately in this atelier …」 한 줄로 싣는다. 다른 공방 기록은 안 읽는다 */
const OFTEN_N = 30, OFTEN_MIN = 3, OFTEN_MAX = 5;
function freeScenes(dir, n = OFTEN_N) {
  if (!dir || !fs.existsSync(dir)) return [];
  const rows = [];
  for (const k of fs.readdirSync(dir)) {
    if (!fs.statSync(path.join(dir, k)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(dir, k)).filter(x => /-casual\d+\.[a-z0-9_]+-ui\.json$/.test(x))) {
      let r; try { r = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')); } catch (e) { continue; }
      if (!r || !r.scene || !r.scene.sfree) continue;
      const gen = r.generation || {}, text = freeText(gen.free_design || gen.free_prompt);
      if (text) rows.push({ when: String(r.imported || r.date || ''), at: k + '/' + f, text });
    }
  }
  rows.sort((a, b) => b.when.localeCompare(a.when) || b.at.localeCompare(a.at));
  return rows.slice(0, n).map(r => r.text);
}
function oftenMotifs(texts, motifs = T.FREE_DESIGN.oftenMotifs || []) {
  const got = new Map();
  for (const t of texts) for (const m of motifs) if (new RegExp(m.rx, 'i').test(t)) got.set(m.key, (got.get(m.key) || 0) + 1);
  return motifs.map((m, i) => ({ key: m.key, n: got.get(m.key) || 0, i })).filter(x => x.n >= OFTEN_MIN).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, OFTEN_MAX).map(x => x.key);
}
const freeOften = dir => oftenMotifs(freeScenes(dir));
/* ══ 캐릭터만의 컷(2026-11-13) — 표 data/casual-own.json. 세계마다 한 장을 일상 묶음에 더해(번호 OWN_N — 묶음 장수 · 묶음 규칙에는 안 센다) 필수로.
   장면 글은 하나, 의상 줄만 노출 단계(bold → moderate → low)로 바뀐다. 손 · 구도는 표의 자세 추천을 트리로 풀어 쓴다(팔 규칙 그대로). 내용이 없는 카드 · 세계는 건너뛴다 */
const OWN = process.env.ANAGRAM_OWN_FILE ? JSON.parse(fs.readFileSync(process.env.ANAGRAM_OWN_FILE, 'utf8')) : fs.existsSync(path.join(ROOT, 'data', 'casual-own.json')) ? JSON.parse(read('data/casual-own.json')) : { cards: {} };
const OWN_N = OWN.number || 90, OWN_LEVELS = OWN.levels || ['bold', 'moderate', 'low'];
const ownRow = (card, world) => (((OWN.cards || {})[card.key] || {}).worlds || {})[world] || null;
function ownCut(card, world, level = OWN_LEVELS[0], rr = Math.random) {
  const row = ownRow(card, world); if (!row) return null;
  if (!OWN_LEVELS.includes(level)) throw new Error('노출 단계는 ' + OWN_LEVELS.join(' · ') + ' — ' + level);
  const g = { ...card.g, world, land: '' };   /* 바탕 장소는 받침만 빌린다 — 땅은 안 본다 */
  const era = ERA;
  /* 직업의 도구(row.prop)는 「그 물건」 소품 자리로 든다(sig_hold · sig_raise · sig_both · sig_low — 어느 장소에서나, 손 글은 트리 것) */
  let sc = { treeV: 2, era, place: row.base, ofam: row.ofam || 'everyday', prop: row.prop ? '0' : '', ...(row.prop ? { ownProp: row.prop } : {}) };
  if (!C2.presetOk(T2, sc, row.preset, g) && !row.use) throw new Error(`${card.key} ${world} 캐릭터만의 컷: 자세 추천 ${row.preset} 가 바탕 장소 ${row.base} 에서 안 된다 — 표의 base · preset 을 고친다`);
  sc = C2.repair(T2, C2.applyPreset(T2, sc, row.preset), g, l => l[0]);
  if (row.use) { const next = C2.set(T2, sc, 'use', row.use, g, l => l[0]); if (next.use !== row.use) throw new Error(`${card.key} ${world} 캐릭터만의 컷: 소품 동작 ${row.use} 가 ${row.preset} @ ${row.base} 에서 안 된다`); sc = next; }
  if (sc.posture !== (C2.preset(T2, row.preset) || {}).posture) throw new Error(`${card.key} ${world} 캐릭터만의 컷: ${row.preset} 의 자세가 ${row.base} 에서 안 된다`);
  Object.assign(sc, C2.ambience(T2, sc, rr, { times: [], hairs: [] }), lifeOf(row.base) ? lifeAmbience({ place: row.base }, card.city, rr, {}) : {});
  delete sc.weather;
  for (const k of [...AMBIENT, 'season', 'cityWeather']) if (!sc[k]) delete sc[k];
  const body = by(tree2.body, sc.body), head = by(tree2.head, sc.head), outfit = row.outfit[level] || row.outfit[OWN_LEVELS[0]];
  return { ...sc, n: OWN_N, own: world, ...(row.prop ? { prop: '0', ownProp: row.prop } : {}), placeText: row.place, scene: row.activity, outfit, preset: row.preset,
    ...(P.colorFixed(outfit) ? {} : { wcol: true }),   /* 90번은 늘 세계컷 색 — 옷 글에 색이 박혔으면 그 색(2026-12-11) */
    expr: body && body.face_hidden && !(head && head.look_back) ? '' : (l => l[Math.floor(rr() * l.length)])(EXPRS.filter(e => !EXPR_ALLURE.includes(e) && !EXPR_PRESET_ONLY.includes(e))), axes: { ...FIXED_AXES, skin_exposure: level }, aspect: aspectOf(sc), unlocked: [],   /* 입술 내밀기 표정(EXPR_PRESET_ONLY)은 자세 추천 몫 — 직업컷 자세의 시선 줄과 「눈 감고 입술」 이 부딪혔다(2026-12-15 지시문 검토 S202 · E024) */
    charm: P.CHARM_SPOTS[Math.floor(rr() * 3)] };   /* 90번 — 머리 장식 · 장비 일부(OWN EQUIPMENT 줄) · 무기 장신구 하나(목 · 귀 · 손목) */
}
const MUST = /^(필수 노출 갈래|먼 컷|가까운 컷|그 도시의 물건을 든 컷이 없다|신수 장소 필수 컷이 없다|게임 코스프레 컷이 없다|상황 노출 컷이 없다|옷 자유 컷이 없다|갈래 자유 컷이 없다|인물 사건 컷이 없다|사람 사이에 숨기 컷이 없다|표지 장신구 자리가 없다|입는 장비 디테일 컷이)/;
/* 아직 짤 칸 갈래 — KINDS(옛 열 장 묶음은 KINDS_OLD)에서 이미 있는 컷(old)의 갈래를 하나씩 뺀 것(차례 그대로 — 생활 장면 컷이 맨 앞, 자유 설계 둘이 맨 뒤) */
function kindsLeft(old, size = CASUAL_N) {
  const left = kindsOf(size).slice();
  for (const c of old) { const i = left.indexOf(kindOf(c)); if (i >= 0) left.splice(i, 1); }
  return left;
}
/* 둘째 판(prune)의 자세 추천 한도 — 묶음 규칙(check)의 프레이밍 · 몸 방향 · 하는 일 갈래 · 어깨 너머 한도를 이 추천이 넘기면 처음부터 빼고,
   노출 갈래 · 코스프레 칸엔 얼굴 클로즈업 추천을 안 준다. base(이미 있는 컷)가 벌써 넘긴 한도는 check 처럼 그만큼 올려 준다 */
function capFits(old, cuts) {
  const base = old.filter(c => !c.sfree), all = [...base, ...cuts.filter(c => !c.sfree)], n = Math.max(SCENE_N, all.length + 1);
  const cnt = (xs, f, v) => xs.filter(c => f(c) === v).length, roomFor = (f, v, most) => !v || cnt(all, f, v) + 1 <= Math.max(most, cnt(base, f, v));
  const actOf = c => (by(tree2.presets, c.preset) || {}).act, lookBack = c => !!(by(tree2.head, c.head) || {}).look_back;
  return (p, kind) => {
    if ((EXPOSE_TYPES.includes(kind) || kind === 'cosplay') && (EXPOSE_NO_FRAME.includes(p.frame) || (kind === 'cosplay' && COS_NO_FRAME.includes(p.frame)))) return false;
    return roomFor(c => c.frame, p.frame, C2.frameCap ? C2.frameCap(T2, n, p.frame) : Math.max(1, Math.ceil(n / FRAMES.length))) && roomFor(c => c.body, p.body, Math.max(2, Math.ceil(n / 3)))
      && roomFor(actOf, p.act, ACT_MOST) && (!(by(tree2.head, p.head) || {}).look_back || roomFor(lookBack, true, 1));
  };
}
/* 묶음의 코스프레 한 칸(2026-12-01 1안) — 원천은 번갈아(cosplaySource — 그 카드의 쓴 것 mine), 그 원천이 다 찼으면 다른 원천.
   그 세계에서 쓸 것만: 게임 · 작품 · 캐릭터 이름 · 재단 옷 글(일반 · 성인판 둘 다)에 그 세계 금지 낱말이 없고, 그 재단을 받을 장소가 그 세계 그 도시에 있다 */
function planCosplay(card, used, mine, r) {
  const w = card.world || '', first = cosplaySource(card, mine);
  const gameOk = g => cosWorldOk(w, [g.en, g.character, g.outfit].join(' ')), charOk = ch => cosWorldOk(w, ch.name);   /* banned_filter 는 안 본다(cosWorldOk) */
  const itemOk = it => !C2.item(T2, COS_FAM, it) || cosWorldOk(w, (C2.item(T2, COS_FAM, it) || {}).en);
  const outfitOk = o => cosWorldOk(w, o.en);
  // 같은 카드와 세계에서 재단별 장소·의상 검사는 한 번만 한다. 인물별 허용 여부는 따로 본다.
  const allowedCuts = new Map();
  const cutOk = k => {
    if (!allowedCuts.has(k)) {
      const cut = COSPLAY.cuts.find(c => c.key === k);
      const ok = cut && cut.outfits ? cut.outfits.some(outfitOk) : itemOk(cosItem(k, true)) && itemOk(cosItem(k, false));
      const places = ok && placeCands(card, 'cosplay', k);
      allowedCuts.set(k, ok && places.life.length + places.gen.length > 0);
    }
    return allowedCuts.get(k);
  };
  for (const src of [first, first === 'game' ? 'anime' : 'game']) { const x = pickCosplay(used, r, cutOk, gameOk, src, charOk, outfitOk); if (x) return x; }
  return null;
}
/* cosplayUsed — 이 공방 그림 저장소의 쓴 코스프레(cosplayUsage)에 이번에 짠 다른 세계의 것을 더한 목록. 비우면 아무도 안 쓴 것으로 본다(검사는 그렇게 돈다) */
/* size — 묶음 장수(기본 casualSize(STYLE) — 기본 화풍 새 판은 열한 장). 열 장(옛 판 묶음 다시 짜기)이면 옛 칸 갈래 · 인물 사건은 예전처럼 골라도 그만 */
/* cosMine — 그 카드의 쓴 코스프레 줄(번갈아 — cosplaySource). 안 주면 이미 있는 컷 · 다른 세계 컷(old · others)의 코스프레로. cosPick — 코스프레를 정해 준다(검사 · 손으로 다시 짜기) */
const DBG = {};   /* CASUAL_DEBUG=1 — 끝 검사에서 버린 까닭(첫 줄) 세기 */
function plan(card, slots, old, { seed = Date.now(), usage = {}, others = [], recent = [], cosplayUsed = [], cosMine = null, cosPick = null, size = casualSize(STYLE), often = [], startPhase = 0 } = {}) {
  /* 씨앗에 카드 · 세계를 섞는다 — 같은 씨앗이면 카드마다 같은 묶음이 나왔다 */
  card.g.world = card.world || '';   /* 그 세계에만 있는 자리(worlds_only) */
  const mix = [...(card.key + '|' + (card.world || ''))].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const rUse0 = rng((seed ^ mix ^ 0x5bd1e995) >>> 0), r0 = rng((seed ^ mix) >>> 0);
  const wantSport = !old.some(c => c.sport) && rng((seed ^ mix ^ 0x51ed270b) >>> 0)() < SPORT_RATE;   /* 운동 컷(2026-12-09) — 세계 묶음에 한 장, 따로 된 난수 */
  /* 칸 갈래 — 남은 갈래를 앞에서부터 칸 수만큼(자유 설계 둘은 맨 뒤 번호에) */
  const want = kindsLeft(old, size).slice(0, slots.length), kinds = want.filter(k => k !== 'ofree' && k !== 'gfree'), freeKinds = want.filter(k => k === 'ofree' || k === 'gfree');
  const freeNums = slots.slice(kinds.length, kinds.length + freeKinds.length);
  slots = slots.slice(0, kinds.length);   /* 여기부터 slots 는 장면을 짜는 칸만 */
  const cos = !kinds.includes('cosplay') ? null : cosPick ? { ...cosPick } : planCosplay(card, cosplayUsed, cosMine || [...old, ...others].filter(c => isCosplay(c) && c.cosplay).map(c => c.cosplay), rng((seed ^ mix ^ 0x2545f491) >>> 0));
  if (cosPick && !cosGame(cosPick)) throw new Error('코스프레 — 정해 준 ' + COS_SOURCE_KO[cosSrc(cosPick)] + ' ' + cosPick.game + ' 이 목록에 없다');
  if (kinds.includes('cosplay') && !cos) throw new Error('코스프레 — 두 목록(게임 · 애니 · 만화)의 캐릭터 · 재단을 다 썼다(game-atelier 목록에 더하고 sync)');
  const oldScene = old.filter(c => !c.sfree), oldFrames = new Set(oldScene.map(c => c.frame));
  const sigOk = k => k === 'life' || k === 'plain', noClose = k => EXPOSE_TYPES.includes(k) || k === 'cosplay';
  const needSig = card.g.signature_hold.length > 0 && !old.some(sigProp) && slots.length + oldScene.length >= 3;
  const U0 = usageOf(usage);   /* 쓴 횟수 꼴은 한 번만(칸마다 다시 셌다 — 2026-11-24 속도) */
  /* 인물 사건 필수(2026-11-30) — 열한 장 묶음이 다 차고 이미 있는 컷에 인물 사건이 없으면 이번 칸 가운데 한 장. 받을 칸 갈래(생활 장면 · 노출 갈래 · 보통)가 하나도 안 남은 다시 짜기면 안 본다(noChar).
     그 사람에게 고를 인물 사건이 아예 없으면 여기서 멈춘다 — 표(data/casual-tree-v2.json events 의 types)에 그 도시 사건을 더한다 */
  const complete = old.length + want.length >= size, needChar = complete && size >= CASUAL_N && !old.some(isCharEvent);
  const noChar = needChar && !kinds.some(k => k !== 'cosplay'), opts = { size, noChar };
  if (needChar && !noChar && !charEventCands(card).length) throw new Error(`인물 사건 — ${card.key} ${card.world} 에게 고를 인물 사건이 없다 — data/anagram-casual.json characters.<열쇠>.events · creatures.${card.key}.events 에 더한다(이 공방 장소 · 그 세계 금지 낱말 없이)`);
  const needHide = complete && size >= CASUAL_N && !old.some(c => c.hide);   /* 사람 사이에 숨기 — 묶음에 꼭 한 장(2026-12-05) */
  /* 막히는 씨앗(2026-11-24) — 한 카드에 묶음이 쌓이면 다른 세계 · 묶음이 쓴 자세 추천 · 옷이 늘어, 미리 나눈 프레이밍(얼굴 클로즈업 — 추천 몇 개뿐)이나
     덜 쓴 실루엣 갈래의 옷 하나가 「다른 세계가 쓴 것」 만 남아 400 번을 다 버렸다. 그러면 둘째 판(prune)에서 그 규칙(check)이 어차피 막을 고를 거리를 처음부터 빼고
     (다른 세계 · 묶음 · 이 묶음이 쓴 자세 추천 · 다른 세계 · 묶음이 입은 옷 · 이 곳에 입힌 계열 · 남은 추천이 없는 프레이밍) 따로 된 난수로 다시 400 번. 규칙은 그대로, 첫 판은 옛 씨앗 그대로.
     셋째 판(fill, 2026-12-07 — 세계 여섯에 묶음이 쌓인 구미호 · 메두사 · 청룡 · 세이렌의 넷째 ~ 여섯째 세계가 둘째 판 400 번도 다 버렸다):
     둘째 판은 칸을 차례로 하나씩 고르는데, 무작위로 고른 장소에 남은 자세 추천이 없으면(쓴 구도 · 프레이밍 · 몸 방향 · 하는 일 갈래 한도) 그 칸이 60 번을 다 버렸고,
     앞 칸들이 한도를 먼저 채우면 뒤 보통 칸 · 숨기 칸에 맞는 추천이 아예 안 남아 묶음째 버렸다. 셋째 판은 같은 규칙(prune · check)으로
     ① 막히는 칸 먼저(인물 사건 칸 → 숨기 → 신수 장소 → 코스프레 → 노출 갈래 → 보통 — FILL_ORDER) ② 장소는 그 칸에 쓸 자세 추천이 남은 곳에서만(openFor).
       인물 사건 칸(evAt — 숨기가 아닌 신수 장소 칸, 없으면 보통 칸)은 그 신수 사건(charEventCands)이 걸린 장소 가운데 그 사건이 받는 거리 · 옷 갈래의 추천이 남은 곳에서만 —
       칸을 다 채우고도 인물 사건을 얹을 컷이 없어 끝 검사가 묶음을 버렸다(사건 장소 · 숨기 장소가 다 「street」 장소 묶음이라 앞 칸이 한도를 먼저 채웠다). 상황 노출은 다른 컷이 받을 수 있으면 그 칸에 안 준다
     ③ 한 칸이 막히면 앞서 고른 칸 하나를 비우고 막힌 칸부터 다시(묶음마다 FILL_UNDO 번까지). 첫 판 · 둘째 판은 옛 그대로라 거기서 짜지던 씨앗은 묶음이 안 바뀐다 */
  const FILL_TRIES = 200, FILL_UNDO = 40, FILL_ORDER = ['life', 'cosplay', ...EXPOSE_TYPES, 'plain'];
  /* 넷째 판(loose, 2026-12-17 — 표 variety 가 있을 때만): 셋째 판까지 다 버리면 셋째 판 그대로 짜되 새 묶음 규칙(비슷한 장소 · 같은 자세 꼴)만 푼다 — 컷에 varyLoose.
     보조 축은 그대로 고른다. 새 규칙이 묶음을 못 짜게 막지는 않는다(필수 칸이 이긴다) */
  for (let phase = startPhase; phase < (VARY ? 4 : 3); phase++) {   /* startPhase — 검사용(tests/casual-plan.cjs 가 셋째 판만 본다) */
  const prune = phase >= 1, fill = phase >= 2, loose = phase === 3, vary = !!VARY && !loose;
  const r = loose ? rng((seed ^ mix ^ 0x1f83d9ab) >>> 0) : fill ? rng((seed ^ mix ^ 0x3b9ac9ff) >>> 0) : prune ? rng((seed ^ mix ^ 0x0b4f3a1d) >>> 0) : r0, rUse = loose ? rng((seed ^ mix ^ 0x5be0cd19) >>> 0) : fill ? rng((seed ^ mix ^ 0x6a09e667) >>> 0) : prune ? rng((seed ^ mix ^ 0x7c1e9d55) >>> 0) : rUse0;
  const usedPresets = new Set([...old, ...others].map(c => c.preset).filter(Boolean)), worn = new Set(others.map(outfitKeyOf).filter(Boolean));
  const framePool = prune ? FRAMES.filter(f => (tree2.presets || []).some(p => p.frame === f && !usedPresets.has(p.key))) : FRAMES;
  if (!framePool.length) continue;
  for (let attempt = 1; attempt <= (fill ? FILL_TRIES : 400); attempt++) {
    /* 구도 몫(2026-12-15 사용자 구도 제안 — 하반신이 보이는 구도 75%): 공용 frameQuota 가 묶음 크기에 맞춰 나눈다(여덟 장 가까이 1 · 허리 1 · 무릎 2 · 전신 3 · 배경 1, 열한 장 1 · 1 · 3 · 4 · 2). 옛 꼴(프레이밍 여섯을 고루)은 모듈이 없을 때만 */
    let frames = C2.frameQuota ? C2.frameQuota(T2, slots.length, oldScene, framePool, r) : framePool.filter(f => !oldFrames.has(f)).sort(() => r() - 0.5);
    if (!C2.frameQuota) {
      while (frames.length < slots.length) frames = frames.concat(framePool.slice().sort(() => r() - 0.5));
      frames = frames.slice(0, slots.length);
    }
    /* 노출 갈래 · 코스프레 칸엔 얼굴 클로즈업을 두지 않는다 — 걸리면 생활 장면 · 보통 칸과 바꾼다 */
    let stuck = false;
    kinds.forEach((k, i) => {
      if (!noClose(k) || !EXPOSE_NO_FRAME.includes(frames[i])) return;
      const j = kinds.findIndex((x, jj) => !noClose(x) && !EXPOSE_NO_FRAME.includes(frames[jj]));
      if (j < 0) stuck = true; else [frames[i], frames[j]] = [frames[j], frames[i]];
    });
    if (stuck) continue;
    const seen = [...oldScene, ...frames.map(frame => ({ frame }))];
    if (slots.length + oldScene.length >= 3 && (!seen.some(c => FAR.includes(c.frame)) || !seen.some(c => NEAR.includes(c.frame)))) continue;
    const sigPool = kinds.map((k, i) => i).filter(i => sigOk(kinds[i])), sigAt = needSig && sigPool.length ? sigPool[Math.floor(r() * sigPool.length)] : -1, cuts = [];
    const hidePool = kinds.map((k, i) => i).filter(i => kinds[i] === 'plain' || kinds[i] === 'life'), hideAt = needHide && hidePool.length ? hidePool[Math.floor(r() * hidePool.length)] : -1;
    const sportAt = wantSport ? kinds.findIndex((k, i) => k === 'plain' && i !== sigAt && i !== hideAt) : -1;   /* 운동 컷 칸 */
    const citem = cos && cos.outfit ? cos.outfit.key : '', cmodest = !!cos && cosModest(cos);
    const evAt = !fill || !needChar || noChar ? -1 : [...kinds.keys()].find(i => kinds[i] === 'life' && i !== hideAt) ?? [...kinds.keys()].find(i => kinds[i] === 'plain' && i !== hideAt) ?? -1;
    const evRows = evAt < 0 ? [] : charEventCands(card).map(evRow).filter(Boolean), evSub = eventSubject(card), evPlaces = new Set(evRows.flatMap(r => C2.expand(T2, r.places || [])));
    const evOk = (p, f, q) => evRows.some(r => eventFits(card, card.world || '', r, p) && evOkUntimed({ era: ERA, place: p, frame: q.frame, ofam: f, weather: '', time: '' }, r, evSub));
    /* 셋째 판 ② — 칸 i 에 쓸 자세 추천이 남은 곳(slot 의 추천 거르기와 같은 조건): framed 는 미리 나눈 프레이밍 추천이 남은 곳, any 는 한도가 남은 아무 프레이밍 */
    const openFor = (i, done, taken, pr, vr = null) => {
      const kind = kinds[i], hide = i === hideAt, wantSig = i === sigAt, ev = i === evAt, framed = new Set(), any = new Set();
      const onceUsed = new Set([...old, ...done].filter(Boolean).flatMap(onceOf)), once = [...old, ...done, ...others].some(x => x && C2.presetOnce && C2.presetOnce(T2, x.preset));
      const { life, gen } = placeCands(card, kind, cos ? cos.cut : '');
      for (const p of [...life, ...gen]) {
        if (taken.has(p) || (vr && !vr.place(p)) || (hide && !P.hideOk(BC, T2, p)) || (ev && (!evPlaces.has(p) || kidsAt(p) || C2.companionAt(T2, p)))) continue;   /* 인물 사건 칸 — 사건이 안 얹히는 놀이터 · 동물 돌봄 없이 */
        const fams = kind === 'cosplay' ? [COS_FAM] : EXPOSE_TYPES.includes(kind) ? [kind] : plainFams(p).filter(f => famHerOk(card.city, f) && !others.some(o => o.place === p && o.ofam === f));
        for (const f of fams) {
          const sc = kind === 'cosplay' ? { era: ERA, place: p, ofam: COS_FAM, item: (citem || cosItem(cos.cut, cmodest)) } : { era: ERA, place: p, ofam: f };   /* slot 과 같은 꼴 — presetsAt memo 가 같은 값을 갖게 */
          sc.treeV = 2; sc.prop = wantSig ? '0' : '';
          const ps = presetsAt(sc, card.g).filter(q => !onceOf(q).some(x => onceUsed.has(x)) && (!wantSig || q.prop_kind) && !(once && C2.presetOnce && C2.presetOnce(T2, q.key)) && !pr.presets.has(q.key) && pr.fits(q, kind) && (!vr || vr.preset(q)) && (!ev || evOk(p, f, q)));
          if (ps.length) any.add(p);
          if (ps.some(q => q.frame === frames[i])) { framed.add(p); break; }
        }
      }
      return { framed, any };
    };
    /* 칸 i 하나 — 이미 고른 컷(done) 위에 60 번까지(첫 판 · 둘째 판은 옛 그대로 칸 차례로 부른다) */
    const fillSlot = (i, done) => {
      let got = null;
      const taken = new Set([...old, ...done].map(c => c.place).filter(Boolean));
      const here = { ...U0, prop: { ...U0.prop }, ofam: { ...U0.ofam }, combo: { ...(U0.combo || {}) } }; done.forEach(c => { if (c.posture) here.combo[comboKey(c)] = (here.combo[comboKey(c)] || 0) + 2; const u = C2.use(T2, c.use); if (u) here.prop[u.prop] = (here.prop[u.prop] || 0) + 10; here.ofam[c.ofam] = (here.ofam[c.ofam] || 0) + 10; });   /* 묶음 안에서 이미 고른 옷 계열은 다시 덜 고른다(동탄룩 한 장까지) */   /* 칸마다 한 번(시도마다 같은 값이었다 — 2026-11-24 속도) */
      const pr = prune ? { presets: new Set([...usedPresets, ...done.map(c => c.preset)]), outfits: worn, fits: capFits(old, done) } : null;
      const vr = vary ? varyRoom(card, [...old, ...done], kinds[i] !== 'plain' || i === hideAt) : null;   /* 새 묶음 — 비슷한 장소 · 같은 자세 꼴 · 쏠림 상한(필수 칸 · 숨기는 상한 없음) */
      const open = fill ? openFor(i, done, taken, pr, vr) : null;
      if (open && !open.any.size) return null;   /* 이 칸에 쓸 추천이 남은 곳이 없다 — 앞 칸을 비워야 한다 */
      for (let k = open && !open.framed.size ? 20 : 0; k < 60 && !got; k++) {
        /* 둘째 판은 미리 나눈 프레이밍으로 스무 번 — 안 되면 한도가 남은 아무 프레이밍(먼 컷 · 가까운 컷 하나씩은 끝 검사가 본다) */
        const sc = slot(r, card, kinds[i], { onceUsed: new Set([...old, ...done].filter(Boolean).flatMap(onceOf)), once: [...old, ...done, ...others].some(x => x && C2.presetOnce && C2.presetOnce(T2, x.preset)), frame: prune && k >= 20 ? '' : frames[i], wantSig: i === sigAt, sport: i === sportAt && k < 40, hide: i === hideAt, usage: here, rUse, cut: cos ? cos.cut : '', cmodest, citem, taken, others, prune: pr,
          placeOk: open ? (k >= 20 ? p => open.any.has(p) : p => open.framed.has(p)) : null, vr });
        if (!sc) continue;
        const cand = { n: slots[i], ...sc };
        if (VARY) { cand.vary = VARY; if (loose) cand.varyLoose = true; }   /* 새 묶음 판(2026-12-17) — 묶음 규칙 · 보조 축이 이 컷을 본다 */
        if (kinds[i] === 'life') cand.lifeMust = true;
        if (i === sportAt && k < 40) cand.sport = true;
        if (kinds[i] === 'cosplay') { cand.cosplay = { ...cos }; if (cosModest(cos)) cand.axes = { ...cand.axes, skin_exposure: 'low' }; }   /* 수위 낮춤 — 노출 올리기 없음 */
        if (!check([...done, cand], card, old, others, opts).filter(e => !MUST.test(e)).length) got = cand;
      }
      return got;
    };
    if (!fill) {
      for (let i = 0; i < slots.length; i++) { const got = fillSlot(i, cuts); if (!got) break; cuts.push(got); }
    } else {
      /* 셋째 판 ① ③ — 숨기 칸 · 막히는 갈래 먼저, 막히면 고른 칸 하나를 비우고 막힌 칸부터 다시 */
      const rank = i => i === evAt ? -2 : i === hideAt ? -1 : FILL_ORDER.indexOf(kinds[i]);
      const placed = slots.map(() => null), done = [], queue = slots.map((s, i) => i).sort((a, b) => rank(a) - rank(b) || a - b);
      let undo = FILL_UNDO, stuckAt = -1;
      while (queue.length) {
        const i = queue.shift(), got = fillSlot(i, done);
        if (got) { placed[i] = got; done.push(got); continue; }
        if (!done.length || undo-- <= 0) { stuckAt = i; break; }
        const gone = done.splice(Math.floor(r() * done.length), 1)[0], j = placed.indexOf(gone);
        placed[j] = null; queue.unshift(i, j);
      }
      if (stuckAt >= 0) continue;
      cuts.push(...placed);   /* 칸 차례 그대로 */
    }
    if (cuts.length !== slots.length || check(cuts, card, old, others, opts).filter(e => !MUST.test(e)).length) continue;
    colorize(cuts, old, others, rng((seed ^ mix ^ 0x27d4eb2f) >>> 0), card.world || ''); shadeize(cuts, card, card.world || '', old, others, rng((seed ^ mix ^ 0x2545f491) >>> 0)); denierize(cuts, rng((seed ^ mix ^ 0x165667b1) >>> 0));
    /* 옷 꾸밈(2026-11-23 — 공용 모듈 spreadStyles, 사용자 「1,3,4,5,6번까지해서 공통으로 해줘」): 소재 · 입은 모양 · 핏 · 겹쳐 입기 · 장신구를 묶음 안에서 덜 쓴 것부터. 코스프레 · 자유 설계 · 직접 쓴 옷 글은 모듈이 뺀다. 두꺼운 겉옷 · 장갑은 눈 · 겨울일 때만 */
    /* 세계 원단(2026-12-14 사용자 「재질은 100% 다 그 세계쪽으로 몰기보다는 일정 비로 적용하는게 나을거 같아」): 소재 축의 그 세계 값(worlds)이 world_rate 몫으로 — 이 공방 컷은 다 그 세계 안 */
    if (C2.spreadStyles) C2.spreadStyles(T2, cuts.filter(c => !c.sfree), rng((seed ^ mix ^ 0x5bd1e995) >>> 0), old, { ok: en => worldOk(card.world || '', en) && !(backTraits(card.key, card.world || '') && backCovered(en)), world: card.world || '', cold: sc => /snow|winter|cold|frost|freez/.test([sc.season, sc.weather, sc.cityWeather].join(' ')) });
    /* 상황 노출 — 보통 컷 한 장(얼굴 클로즈업이 아닌, 맞는 상황이 있는 컷)에 늘. 그 세계에 이미 상황 컷이 있으면 없음, 보통 칸이 있는데 맞는 컷이 없으면 다른 묶음으로 */
    const rs = rng((seed ^ mix ^ 0x3c6ef372) >>> 0), plainAt = cuts.map((c, i) => i).filter(i => situKind(cuts[i]) && !cuts[i].hide && !isGear(cuts[i]));   /* 숨기 · 무기 손질 컷엔 상황 노출 없음 */   /* 성인 캐릭터 코스프레 컷도(2026-12-01) */
    let sPool = old.some(c => c.situ) ? [] : plainAt.filter(i => !SITU_NO_FRAME.includes(cuts[i].frame) && P.situsFor(outfitEn(cuts[i])).some(k => situAtPlace(k, cuts[i])));
    if (fill && evAt >= 0 && sPool.some(i => i !== evAt)) sPool = sPool.filter(i => i !== evAt);   /* 셋째 판 — 인물 사건 칸엔 상황 노출을 안 준다(상황 컷엔 사건이 없다) */
    if (!old.some(c => c.situ) && plainAt.length && !sPool.length) continue;
    situate(cuts, sPool.length ? sPool[Math.floor(rs() * sPool.length)] : -1, old, others, rs);
    if (sPool.length && !cuts.some(c => c.situ)) continue;
    /* 사건(2026-11-29) — 묶음이 다 차는 계획만. 따로 된 난수라 사건이 없는 컷의 장면은 옛 씨앗 그대로(넓힌 컷만 프레이밍 · 몸 칸이 바뀐다).
       인물 사건(2026-11-30 필수)은 시도마다 같은 난수 흐름이라 못 얹은 묶음은 아래 끝 검사(「인물 사건 컷이 없다」)가 버리고 다음 시도(다른 장소 · 프레이밍)로 */
    const evPicked = complete ? eventize(cuts, card, old, others, rng((seed ^ mix ^ 0x4e3a7c21 ^ (phase * 400 + attempt)) >>> 0), usage, { needChar: needChar && !noChar, freshOnly: phase === 0 && attempt <= 120, seenAnyFrame: fill }) : (cuts.forEach(c => { delete c.event; }), []);
    ambient(cuts, old, rng((seed ^ mix ^ 0x7f4a7c15) >>> 0), card.city, usage, '');
    eventAmbience(cuts, card, rng((seed ^ mix ^ 0x2f6b8c33) >>> 0));
    if (VARY) stagize(cuts, old, rng((seed ^ mix ^ 0x0d1b2c3f) >>> 0), usage, card.g);   /* 방향형 컷 — 몸 · 머리 · 카메라 · 시선을 다시 뽑는다(2026-12-17 4단계, 따로 된 난수 · 판이 적힌 컷만) */
    momentize(cuts, old, rng((seed ^ mix ^ 0x61c88647) >>> 0), usage, card.world || '');
    if (VARY) auxize(cuts, old, rng((seed ^ mix ^ 0x2c1b3c6d) >>> 0), usage, card);   /* 보조 축 늘 고르기(2026-12-17 — 따로 된 난수, 판이 적힌 컷만) */
    if (VARY >= PARTS_FROM) partize(cuts, old, rng((seed ^ mix ^ 0x6a09e667) >>> 0), usage, card);   /* 장소 세부 조각(2026-12-17 5단계 — 따로 된 난수, 판 PARTS_FROM 이상이 적힌 컷만) */
    const free = makeFree(card.key, freeNums, freeKinds, cuts, old, others, recent, rng((seed ^ mix ^ 0x1b873593) >>> 0), card.world || '');
    if (often.length) for (const c of free) c.often = [...often];   /* 공방 안 자주 쓴 것(2026-12-03) */
    ambient(free, [...old, ...cuts], rng((seed ^ mix ^ 0x68e31da4) >>> 0), card.city, usage, '');   /* 자유 설계 칸의 시간대(원소 B) — 자유 칸은 ambient 뒤에 생겨 원소 계획기에선 시간대가 안 붙었다. 장면 컷과 덜 겹치는 시간대 */
    const kindPicked = complete ? eventKinds(free, [...old, ...cuts, ...free], rng((seed ^ mix ^ 0x3a9d1e57) >>> 0), usage, others) : [];
    signize([...cuts, ...free], old, rng((seed ^ mix ^ 0x9e3779b9) >>> 0), card.world || '');   /* 표지 — 장신구 자리 · 입는 장비 디테일(따로 된 난수라 장면은 그대로) */
    stylize([...cuts, ...free], old, rng((seed ^ mix ^ 0x85ebca6b) >>> 0), card.world || '');   /* 세계 결 꾸밈 둘(따로 된 난수) */
    worldize([...cuts, ...free], old, rng((seed ^ mix ^ 0x3b9aca07) >>> 0));   /* 세계컷 색 넷 · 디테일 셋(따로 된 난수 — 장면 · 표지는 그대로) */
    { const ce = check([...cuts, ...free], card, old, others, opts); if (ce.length) { if (process.env.CASUAL_DEBUG) { DBG[ce[0]] = (DBG[ce[0]] || 0) + 1; } continue; } }
    const all = [...old, ...cuts, ...free];
    return { cuts: [...cuts, ...free], events: [...evPicked, ...kindPicked], attempt: phase * 400 + attempt, prune, fill, loose, required: [...all.filter(c => c.lifeMust).map(c => 'life:' + c.place), ...all.filter(c => c.hide).map(c => 'hide:' + c.place), ...all.filter(isGear).map(c => 'gear:' + c.use), ...all.map(requiredType).filter(Boolean), ...all.filter(isCosplay).map(c => 'cosplay:' + (c.cosplay || {}).game + '/' + (c.cosplay || {}).character + '/' + (c.cosplay || {}).cut),
      ...all.filter(c => c.situ).map(c => 'situ:' + c.situ), ...all.filter(c => c.ofree && c.sfree).map(() => 'ofree'), ...all.filter(c => c.gfree).map(c => 'gfree:' + c.gfree + '+' + c.gsitu)].join(' · ') };
  }
  }
  if (process.env.CASUAL_DEBUG) console.error(JSON.stringify(Object.entries(DBG).sort((x, y) => y[1] - x[1]).slice(0, 12), null, 1));
  throw new Error('규칙을 다 지키는 묶음을 못 찾았다 — 이미 있는 컷이 칸을 너무 많이 차지했는지 본다');
}

/* 기록 — 생성기 「기록 내보내기」 와 같은 꼴(P.casualRecord) + 그 기록이 놓일 자리 */
const recordRel = (key, world, n, style = STYLE) => `records/${key}/${world}-casual${n}.${style}-ui.json`;
/* 참고 그림(사용자가 고른 세계 그림 — images/edits 로 넘긴다)의 sha256 — 그림 저장소 img/ 에 있으면 적고, 없으면 null(그릴 때 채운다). 2026-12-05 사용자 결정 1 */
const IMG_REPO = process.env.ANAGRAM_IMG_REPO || path.join(ROOT, '..', 'anagram-chronicle-img');   /* 그림 저장소 하나 */
const refSha = ref => { const f = ref && [IMG_REPO].map(d => path.join(d, 'img', ref)).find(x => fs.existsSync(x)); return f ? crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') : null; };
function record(card, world, cut) {
  const { n, ...scene } = cut;
  const r = P.casualRecord(D, card.key, scene, { world, tree, tree2: tree2raw, bc: BC, props: PROPS, cosplay: COSPLAY, anime: ANIME, img: IMG() }, n);
  const out = {};
  for (const [k, v] of Object.entries(r)) { out[k] = v; if (k === 'ref') out.ref_sha256 = refSha(v); }
  return { ...out, record: recordRel(card.key, world, n) };
}
/* 이미 있는 컷 — 그 세계의 기록(<세계>-casualN.<화풍>-ui.json) */
function oldCuts(dir, card, world, style = STYLE) {   /* style — --check --style 로 옛 판 기록도(2026-11-30) */
  if (!dir || !fs.existsSync(dir)) return [];
  const re = new RegExp('^' + world + '-casual(\\d+)\\.' + style + '-ui\\.json$');
  return fs.readdirSync(dir).filter(f => re.test(f) && Number(re.exec(f)[1]) !== OWN_N).map(f => {   /* 캐릭터만의 컷(OWN_N)은 묶음 밖 */
    const rec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    return { n: Number(re.exec(f)[1]), ...(rec.scene.sfree ? { ...rec.scene } : C2.repair(T2, { ...rec.scene }, card.g)), old: true };   /* 자유 설계 칸은 트리로 채우지 않는다 */
  });
}
/* 등록된 그 세계의 일상컷 번호 */
function casualOf(card, world) { return Object.keys(((((IMG().img || {})[card.key] || {})[world] || {})[STYLE]) || {}).map(k => Number((/^casual(\d+)$/.exec(k) || [])[1])).filter(Boolean); }   /* 등록부 img.<열쇠>.<세계>.<화풍>.casualN */
function registered(card, world) { return casualOf(card, world).filter(n => n !== OWN_N); }
/* 그 세계의 캐릭터만의 컷이 벌써 있나 — 등록부 또는 기록 */
function ownDone(card, world, recDir) {
  return casualOf(card, world).includes(OWN_N) || [].concat(recDir || []).some(d => fs.existsSync(path.join(d, `${world}-casual${OWN_N}.${STYLE}-ui.json`)));
}
/* 캐릭터만의 컷 한 걸음 — 표에 내용이 있고 아직 없으면(등록 · 기록) 한 장. 일상 묶음이 다 찬 카드도 이 한 장은 짠다.
   --own-level 로 단계를 내려 다시 짓는다(막혔을 때 — IMAGE_RULES) */
function ownStep(card, world, seed, opt, recDir, worlds, before = []) {
  if (ownRow(card, world) && (opt['own-level'] || !(ownDone(card, world, recDir)))) {
    /* 같은 카드의 다른 세계와 자세 추천(= 구도)이 같으면 짓지 않는다 — 표를 고친다(2026-11-13 사용자 「세 세계가 같은 구도인 직업컷은 세계마다 다른 자세로」) */
    const same = Object.entries((OWN.cards[card.key] || {}).worlds || {}).filter(([w, r]) => w !== world && r.preset === ownRow(card, world).preset).map(([w]) => w);
    if (same.length) { console.log(`  ${OWN_N} ✗ 캐릭터만의 컷 — ${same.join(' · ')} 세계와 같은 구도(${ownRow(card, world).preset}) · data/casual-own.json 을 고친다 · 건너뜀`); return; }
    const oc = ownCut(card, world, opt['own-level'] || OWN_LEVELS[0], rng((seed ^ 0x51ed270b) >>> 0));
    console.log(`  ${OWN_N} ◆ 캐릭터만의 컷 — ${ownRow(card, world).job_ko} · 노출 ${oc.axes.skin_exposure} · ${oc.preset}`);
    if (opt.out) { const out = worlds.length > 1 ? path.join(opt.out, 'plan-' + world) : opt.out; fs.mkdirSync(out, { recursive: true }); const rec = record(card, world, oc);
      rec.own = { job_ko: ownRow(card, world).job_ko, level: oc.axes.skin_exposure, example: !!((OWN.cards[card.key] || {}).example) };
      fs.writeFileSync(path.join(out, `${world}-casual${OWN_N}.${STYLE}-ui.json`), JSON.stringify(rec, null, 1) + '\n'); fs.writeFileSync(path.join(out, `${world}-casual${OWN_N}-prompt.txt`), rec.prompt); }
  } else if (!ownRow(card, world)) console.log(`  ${OWN_N} ◇ 캐릭터만의 컷 — 아직 없음(data/casual-own.json 에 내용이 없다) · 건너뜀`);
}
/* 빈 번호 — 묶음 장수(기본 화풍 새 판 열한 장 · 옛 판 열 장, casualSize)가 찰 때까지. 열 장으로 다 찬 옛 판 묶음은 채워 넣지 않는다(옛 판은 계획기가 안 짠다 — STYLE 은 기본 화풍) */
function freeSlots(card, world, want = casualSize(STYLE)) {
  const taken = new Set(registered(card, world)), out = [];
  for (let n = 1; taken.size + out.length < want; n++) if (!taken.has(n)) out.push(n);
  return out;
}
/* 쓴 횟수 — 그림 저장소의 모든 카드 기록에서(그 카드는 빼고): 소품(그 도시의 물건은 빼고) · 장소 · 옷 · 자세 추천 · 자세 · 표정 */
function sceneUsage(dir, skip, extra = []) {
  const out = EMPTY_USAGE();
  let n = 0;
  Object.defineProperty(out, 'cuts', { get: () => n, enumerable: false });   /* 센 컷 수 — 계획 파일 read 에 남긴다(2026-12-09) */
  if (!dir || !fs.existsSync(dir)) return out;   /* 기록 없이(--usage none) — 안 그린 계획도 세지 않는다 */
  const add = (m, k) => { if (k) m[k] = (m[k] || 0) + 1; };
  const tally = sc => {
    const u = C2.use(T2, sc.use);
    if (u && u.prop !== 'signature') add(out.prop, u.prop);
    add(out.place, sc.place); add(out.item, sc.item); add(out.preset, sc.preset); add(out.posture, sc.posture); add(out.expr, sc.expr); add(out.ofam, sc.ofam);
    add(out.time, sc.time); add(out.light, sc.light); add(out.cityWeather, sc.cityWeather); if (sc.posture) { add(out.combo, comboKey(sc)); add(out.pose, poseKey(sc)); } add(out.moment, sc.moment); add(out.event, sc.event && evFamily(sc.event)); add(out.evkind, eventKind(sc));   /* 시간대 · 빛 · 날씨(원소 2026-11-18 A — 전체 기록 비율) · 자세 짝(C) · 순간(D) */
    if (sc.preset && sc.place) add(out.path, pathKey(sc.preset, sc.place));
    /* 보조 축(2026-12-17) — 축마다 값 · 그 장소에서 · 그 자세 꼴에서. 판이 적힌 컷의 none 축 「없음」 도 센다 */
    if (sc.placeParts && sc.place) { if (sc.placeParts.layout) add(out.parts, sc.place + '|' + sc.placeParts.layout); (sc.placeParts.details || []).forEach(d => add(out.parts, sc.place + '|' + d)); }   /* 장소 세부 조각(2026-12-17 5단계) — 장소|조각 글 */
    add(out.spot, sc.spot); add(out.depth, sc.depth); add(out.view, sc.view); const shape = shapeOfCut(sc); add(out.shape, shape);
    if (!sc.sfree) for (const [ax, rule] of Object.entries(AUX_AXES)) { const v = sc[ax] || (sc.vary && rule.none ? AUX_NONE : ''); if (!v) continue; add(out.aux, ax + '@' + sc.place + '=' + v); if (shape) add(out.aux, ax + '#' + shape + '=' + v); }
  };
  const city = String(skip || '').split('-')[0];   /* 같은 도시 카드(<도시> · <도시>-*) — 안 그린 계획 파일도 센다 */
  for (const k of fs.readdirSync(dir)) {
    if (k === skip || !fs.statSync(path.join(dir, k)).isDirectory()) continue;
    const files = fs.readdirSync(path.join(dir, k)), drawn = new Set();
    /* 화풍 이름에 숫자가 든 판(bestiary_cine_gloss_r2 · bestiary_api25)도 센다 — 전엔 [a-z_] 라 그 기록이 하나도 안 세졌다(2026-12-09 사용자 「중복 조사」) */
    for (const f of files.filter(x => /-casual\d+\.[a-z0-9_]+-ui\.json$/.test(x))) {
      const m = REC_FILE.exec(f); if (m) drawn.add((m[1] || '') + '|' + Number(m[2]));
      let sc; try { sc = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')).scene; } catch (e) { continue; }
      if (sc) { tally(sc); n++; }
    }
    if (!city || k.split('-')[0] !== city) continue;
    const planned = new Map();   /* 세계 · 번호마다 가장 나중(replan) 계획 한 칸 — 그린 번호는 기록이 센다 */
    for (const f of files.filter(x => PLAN_FILE.test(x) && !PLAN_OLD.test(x))) {
      let r; try { r = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')); } catch (e) { continue; }
      if (!Array.isArray(r.cuts)) continue;
      const world = r.world || (/^([^.-]+)[.-]/.exec(f) || [])[1] || '', re = /replan/.test(f) ? 1 : 0;
      for (const c of r.cuts) { const pk = world + '|' + cutNo(c), was = planned.get(pk); if (c && !c.sfree && (!was || re >= was.re)) planned.set(pk, { c, re }); }
    }
    for (const [pk, { c }] of planned) if (!drawn.has(pk)) { tally(c); n++; }
  }
  for (const sc of extra) { tally(sc); n++; }   /* 아직 안 그린 다른 신수 계획 · 이번에 짠 앞 세계(pendingPlans) */
  return out;
}
const propUsage = (dir, skip) => sceneUsage(dir, skip).prop;
/* 기질 한 마디(2026-12-03) — 반응이 있으면 「기질 <자리> · 기본/둘째 — 한글」, 자유 설계 칸은 「기질 쌍」 */
const temperText = () => '';   /* 기질은 이 공방에 없다 */
/* 보조 축 한 마디(2026-12-17) — 빛 · 깊이 · 화면 자리 · 시점 · 순간(날씨는 앞 칸에) */
const auxText = c => { const ko = (kind, k) => k ? ((by(tree2[kind] || [], k) || {}).ko || k) : ''; const x = [['light', '빛'], ['depth', '깊이'], ['spot', '자리'], ['view', '시점'], ['moments', '순간', 'moment']].map(([kind, nm, f]) => { const v = ko(kind, c[f || kind]); return v ? nm + ' ' + v : ''; }).filter(Boolean); return x.length ? ' · ' + x.join(' · ') : ''; };
function line(c) {
  if (c.sfree) {
    const fam = c.gfree ? (CT.family(tree, c.gfree) || {}).ko || c.gfree : '', si = c.gsitu === 'free' ? '상황 자유' : c.gsitu ? (by(T.CASUAL.situations, c.gsitu) || {}).ko || c.gsitu : '';
    return `${c.old ? '  (있음)' : '  '} ${c.n} ✦  ${c.gfree ? '갈래 자유 — ' + fam + ' · 상황 ' + si + (c.gnot ? ' · ' + ((CT.item(tree, c.gfree, c.gnot) || {}).ko || c.gnot) + ' 말고' : '') : '옷 자유'} │ 장면 통째 자유 설계(장소 · 활동 · 자세 · 구도 · 의상을 GPT · Claude 가 — 최근 장면 ${(c.recent || []).length} 개 피하기)${c.charm ? ' · 장신구 ' + c.charm : ''}${c.evkind ? ' · 사건 종류 ' + ((by(tree2.event_kinds, c.evkind) || {}).ko || c.evkind) : ''}${temperText(c)}`;
  }
  const p = C2.place(T2, c.place) || {}, f = CT.family(tree, c.ofam) || {}, it = CT.item(tree, c.ofam, c.item), u = C2.use(T2, c.use), pr = by(tree2.presets, c.preset);
  const ko = (list, k) => (by(list, k) || {}).ko || k || '—', hand = k => k === 'prop' ? '소품' : ko(tree2.hands, k);
  const tko = (by(TIMES, c.time) || {}).ko, sko = (by(SEASONS(), c.season) || {}).ko, wko = (by(WEATHERS(), c.cityWeather) || {}).ko, gko = lifeOf(c.place) ? ((BC.groups || {})[lifeOf(c.place).group] || {}).ko : '일반';
  return `${c.old ? '  (있음)' : '  '} ${c.n} ${requiredType(c) || isCosplay(c) || c.lifeMust ? '★' : ' '}${C2.awkward(T2, c.ofam, c.place).length ? '⚠' : ' '} [${gko}] ${p.ko} · ${[sko, wko, tko].filter(Boolean).join(' · ') || '—'} · ${f.ko}${it ? '(' + it.ko + ')' : ''} │ ${pr ? pr.ko : '—'}${c.event ? ' (사건 컷 — 몸짓은 사건 글이 정한다, 이 자세 줄은 지시문에 안 실린다)' : ''} │ ` +
    `${ko(tree2.postures, c.posture)} · ${c.frame} ${c.aspect || '2:3'} · ${ko(tree2.body, c.body)} · ${ko(tree2.head, c.head)} · 오른손 ${hand(c.right)} · 왼손 ${hand(c.left)}${u ? ' · ' + ko(tree2.props, u.prop) + ' ' + u.ko : ''}${c.legs ? ' · ' + ko(tree2.legs, c.legs) : ''}${c.gaze ? ' · 시선 ' + ko(tree2.gaze, c.gaze) : ''}${c.situ ? ' · 상황 ' + ko(T.CASUAL.situations, c.situ) : ''}${c.event ? ' · ' + (isCharEvent(c) ? '인물 사건 ' : '사건 ') + ((evRow(c.event) || {}).ko || c.event) : ''}${c.ofree ? ' · 옷 자유(노출 의상을 GPT · Claude 가)' : ''}${isCosplay(c) ? ' · 코스프레 ' + cosplayKo(c.cosplay) : ''}${c.lifeMust ? ' · 신수 장소 필수' : ''}${c.hide ? ' · 사람 사이에 숨기' : ''}${isGear(c) ? ' · 무기 손질' : ''}${c.charm ? ' · 장신구 ' + c.charm : ''}${c.worn ? ' · 장비 디테일' : ''}${c.wcol ? ' · 세계컷 색' : ''}${c.wdet ? ' · 세계컷 디테일' : ''}${auxText(c)}${c.staging ? ' · 방향형(손 · 다리는 모델)' : ''}${temperText(c)}`;
}

const FLAGS = new Set(['fresh']);
/* 다른 세계 목록(2026-12-17 — 일상컷 반복 줄이기 1단계 검증: 다른 세계를 등록부 card.worlds 로만 정해, 세션의 등록부가 오래됐으면 같은 신수의 앞 세계를 통째로 못 보고 짰다 —
   12-09 뒤로 GPT 세션 56묶음 · 130컷이 앞 세계와 같은 자세 추천을 다시 골랐다). 등록된 세계 ∪ 기록 폴더들(dirs — 그 신수 records 폴더)에 그 화풍 일상컷 기록(90번 말고)이 있는 세계, 세계 차례(P.WORLDS) 대로.
   --check 는 판 VARY_READ 이상이 적힌 묶음에만 넓힌다 — 옛 묶음이 새로 걸리지 않게 */
const VARY_READ = 2;
function otherWorldList(card, dirs, style = STYLE) {
  const re = new RegExp('^(' + P.WORLDS.join('|') + ')-casual(\\d+)\\.' + style + '-ui\\.json$'), got = new Set(card.worlds);
  for (const d of [].concat(dirs || [])) { if (!d || !fs.existsSync(d)) continue; for (const f of fs.readdirSync(d)) { const m = re.exec(f); if (m && Number(m[2]) !== OWN_N) got.add(m[1]); } }
  return P.WORLDS.filter(w => got.has(w));
}
/* 다른 세계의 컷 — --records 를 어디로 주든(GPT 세션이 계획 폴더를 주던 것, 2026-12-09 사용자 「중복 조사」 — 구미호 판타지 r2 가 전승 r2 의 턱 괴기 · 기대 눕기를 다시 골랐다)
   그림 저장소의 그 신수 기록 · 계획 폴더(--out, --world all 이면 plan-<세계>)의 계획까지 합친다. 같은 번호는 앞 폴더 것 */
function otherWorldCuts(dirs, card, w) {
  const seen = new Map();
  for (const d of dirs) for (const c of oldCuts(d, { ...card, world: w }, w)) if (!seen.has(c.n)) seen.set(c.n, c);
  return [...seen.values()];
}
/* 아직 안 그린 다른 신수 계획(2026-12-09 — 여러 신수를 이어 짜면 다 같은 사용 횟수를 보고 「가장 덜 쓴」 추천 · 옷으로 몰렸다: 2.5 판 걸어가는 뒷모습 17명 · 보석 바디체인 16명).
   계획 폴더 뿌리(기본 pack/ · --out 의 두 칸 위, --pending 으로 바꾼다)를 네 칸까지 훑어 이 화풍 계획 기록 가운데 그림 저장소에 아직 없는 것을 사용 횟수에 더한다. 지금 짜는 신수는 뺀다 */
const PEND_RE = /^(.+)-casual(\d+)\.([a-z0-9_]+)-ui\.json$/;
function pendingRoots(opt) {
  if (opt.pending === 'none' || opt.usage === 'none') return [];
  if (opt.pending) return String(opt.pending).split(',').filter(Boolean).map(d => path.resolve(d));
  const bad = new Set(['/', path.resolve(os.homedir()), path.resolve(ROOT, '..')]), out = [path.join(ROOT, 'pack')];
  if (opt.out) out.push(path.dirname(path.dirname(path.resolve(opt.out))));
  return [...new Set(out)].filter(d => !bad.has(d) && !path.resolve(ROOT).startsWith(d + path.sep) && fs.existsSync(d));
}
function pendingPlans(roots, key, imgRecords) {
  const got = new Map();
  const walk = (d, depth) => {
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    for (const e of es) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (depth < 4 && !['.git', 'node_modules', 'img', 'history'].includes(e.name)) walk(f, depth + 1); continue; }
      const m = PEND_RE.exec(e.name); if (!m || m[3] !== STYLE) continue;
      let r; try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (err) { continue; }
      if (!r || !r.scene || !r.card || r.card === key) continue;
      const drawnF = path.join(imgRecords, r.card, e.name);   /* 그렸다(같은 번호에 같은 장면) — 기록이 센다. 번호만 같고 장면이 다르면 다시 짠 계획이라 센다 */
      if (fs.existsSync(drawnF)) { let sc0 = null; try { sc0 = JSON.parse(fs.readFileSync(drawnF, 'utf8')).scene; } catch (err) {}
        if (sc0 && ['place', 'preset', 'item', 'posture'].every(k => (sc0[k] || '') === (r.scene[k] || ''))) continue; }
      const pk = r.card + '|' + m[1] + '|' + Number(m[2]), t = fs.statSync(f).mtimeMs, was = got.get(pk);
      if (!was || t > was.t) got.set(pk, { t, sc: r.scene });
    }
  };
  for (const r of roots) walk(r, 0);
  return [...got.values()].map(x => x.sc);
}

/* 옷 목록(도시 공방 prompt-pack 의 outfit-catalog.md — 자유 설계 칸 글이 「outfit-catalog.md in this pack」 을 가리킨다. 신수 공방은 이 파일을 안 썼다).
   그 세계에서 거르는 옷(금지 · 거르는 낱말)과 코스프레 갈래는 싣지 않는다 */
function outfitCatalog(world) {
  const ok = en => worldOk(world, en);
  return '# Our outfit catalog — every outfit type we already use for casual cuts\n\nFor a free-design cut, design an outfit that is NOT on this list.\n\n'
    + (tree.outfits || []).filter(f => f.key !== COS_FAM && ok(f.en)).map(f => '## ' + f.key + ' — ' + f.en + '\n' + (f.items || []).filter(i => ok(i.en)).map(i => '- ' + i.en).join('\n')).join('\n\n') + '\n';
}
/* 자유 설계 제출본(신수 · 도시 공방 prompt-pack submit 을 옮김) — 「…」 를 채운 지시문 → 그림 모델에 보낼 글(설계 주문 줄을 뺀 것, 공용 freeSubmit). 채운 줄이 빠졌거나 Framing 이 다른 비율이면 1 */
function submit(file, out) {
  const text = fs.readFileSync(file, 'utf8').replace(/\s+$/, '');
  if (!/^FREE DESIGN: /m.test(text)) { console.error('FREE DESIGN 덩어리가 없다 — 자유 설계 칸만 제출본을 만든다: ' + file); return 1; }
  const errs = C2.freeCheck(text);
  if (errs.length) { console.error('틀림\n  ' + errs.join('\n  ')); return 1; }
  const sub = C2.freeSubmit(text), dst = out || file.replace(/(\.txt)?$/, '-submit.txt'), w = x => x.split(/\s+/).filter(Boolean).length;
  fs.writeFileSync(dst, sub + '\n');
  console.log('→ ' + dst + ' — ' + w(sub) + ' 낱말(채운 지시문 ' + w(text) + ')');
  return 0;
}
function main(argv) {
  if (argv[0] === '--submit') return submit(argv[1], argv[2] === '--out' ? argv[3] : '');   /* node tools/casual-plan.cjs --submit <채운 글> [--out <제출본>] */
  let key = argv[0]; const opt = {};
  for (let i = 1; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); opt[k] = FLAGS.has(k) ? true : argv[++i]; }   /* --fresh 는 값 없이 */
  let card;
  try { card = cardOf(key); } catch (e) { console.error(e.message + '\n' + fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 20).join('\n')); return 2; }
  key = card.key;
  const recDir = opt.records || path.join(IMG_REPO, 'records', key);
  /* 다른 세계의 컷(그리고 --fresh 면 같은 세계의 옛 묶음까지) — 장면을 돌려쓰지 않게 겹침만 본다 */
  const allOld = w => oldCuts(recDir, { ...card, world: w }, w);
  if (opt.check) {
    const world = opt.world; card.world = world;
    if (!P.WORLDS.includes(world)) { console.error(`세계는 ${P.WORLDS.join(' · ')} 가운데 하나 — --world`); return 2; }
    /* --from N: 옛 묶음 뒤에 더한 새 묶음(N 번부터)만 묶음으로 보고, 옛 묶음은 겹침에만 넣는다 */
    /* --style <화풍>: 그 화풍 기록(기본은 기본 화풍) — 옛 판(OLD_SIZE_STYLES)은 열 장 묶음으로 본다(2026-11-30) */
    const style = opt.style || STYLE, size = casualSize(style);
    const from = Number(opt.from || 0), all = oldCuts(opt.check, card, world, style);
    /* 다른 세계 — 판 VARY_READ 이상이 적힌 새 묶음만 기록이 있는 세계까지(otherWorldList, 2026-12-17). 옛 묶음은 등록된 세계만(새로 걸리지 않게) */
    const cuts0 = all.filter(c => c.n >= from), checkWs = cuts0.some(c => Number(c.vary) >= VARY_READ) ? otherWorldList(card, [opt.check], style) : card.worlds;
    const cuts = cuts0, others = [...all.filter(c => c.n < from), ...checkWs.filter(w => w !== world).flatMap(w => oldCuts(opt.check, { ...card, world: w }, w, style))];
    for (const c of cuts.sort((a, b) => a.n - b.n)) console.log(line(c));
    const errs = cuts.length ? check(cuts.map(c => ({ ...c, old: false })), card, [], others, { size }) : [`${world} 일상컷 기록이 없다 — 폴더 · --from 을 확인`];
    /* 자유 설계 칸은 채운 글이 기록에 남아야 한다(2026-11-11 사용자 「어떤 설계 했는지 다 남지?」) — generation.free_prompt 에 「…」 를 채운 지시문 통째 */
    for (const c of cuts.filter(x => x.sfree)) {
      const g = JSON.parse(fs.readFileSync(path.join(opt.check, `${world}-casual${c.n}.${style}-ui.json`), 'utf8')).generation || {}, t = String(g.free_prompt || '');
      if (!/^FREE DESIGN: /m.test(t) || /^(?:Place|Activity|Pose|Framing|Outfit): …/m.test(t)) errs.push(`칸 ${c.n}: 자유 설계 칸인데 채운 설계가 기록에 없다 — generation.free_prompt(실제로 넘긴 지시문 통째, 「…」 를 채운 것) · free_design(채운 덩어리)`);
    }
    /* 게임 코스프레 칸은 그린 코스프레가 기록에 남아야 한다(원소 2026-11-15) — generation.cosplay = { game, character, cut }, 계획이 정한 캐릭터 · 재단 그대로 */
    for (const c of cuts.filter(isCosplay)) {
      const g = (JSON.parse(fs.readFileSync(path.join(opt.check, `${world}-casual${c.n}.${style}-ui.json`), 'utf8')).generation || {}).cosplay || {}, cs = c.cosplay || {};
      const name = String(g.character || '').trim();
      if (g.game !== cs.game || !name || !COSPLAY.cuts.some(c => c.key === g.cut)) errs.push(`칸 ${c.n}: 게임 코스프레 칸인데 그린 코스프레가 기록에 없다 — generation.cosplay = { source: "${cosSrc(cs)}", game: "${cs.game}", character: "${cs.character || '<그린 캐릭터>'}", cut: "${cs.cut || '<재단>'}" }`);
      else if (cs.character && (normName(name) !== normName(cs.character) || g.cut !== cs.cut)) errs.push(`칸 ${c.n}: 정해 둔 코스프레는 ${cs.character} · ${cs.cut} — 기록은 ${name} · ${g.cut}`);
    }
    for (const e of errs) console.log('  X ' + e);
    console.log(errs.length ? `일상컷 묶음 ${errs.length} 가지 걸림` : `일상컷 묶음 통과 — ${cuts.length} 장(${size} 장 묶음 · ${style})`);
    return errs.length ? 1 : 0;
  }
  /* --lower N=moderate|low[,…] --plan <계획 폴더> — 막힌 칸의 노출만 한 단계 낮춰 그 칸 지시문 · 기록을 다시 쓴다(장면 · 옷 · 자세 · 사건은 그대로).
     사용자 2026-12-05 「일상컷 다른공방처럼 수위 낮춰가며 그리게 바꿔줘」 — 원소 · 도시 IMAGE_RULES 꼴. 90번은 의상 줄이 표의 그 단계 글로 바뀐다. 기록에 lowered: [{ from, to }] */
  /* --rebuild --plan <계획 폴더> — 짠 장면은 그대로 두고 지시문만 지금 조립기로 다시 쓴다(조립기 글이 바뀐 뒤 아직 안 그린 칸, 2026-12-05 꼬리 장비 줄) */
  if (opt.rebuild) {
    const world = opt.world, dir = opt.plan; card.world = world;
    if (!P.WORLDS.includes(world) || !dir) { console.error('--rebuild 는 --world <세계> --plan <계획 폴더> 와 함께'); return 2; }
    const re = new RegExp('^' + world + '-casual(\\d+)\\.' + STYLE + '-ui\\.json$'), want = String(opt.rebuild) === 'all' ? null : String(opt.rebuild).split(',').map(Number);
    let k = 0;
    for (const f of fs.readdirSync(dir).filter(f => re.test(f))) {
      const n = Number(re.exec(f)[1]); if (want && !want.includes(n)) continue;
      const rec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), out = { ...rec, ...record(card, world, { n, ...rec.scene }) };
      fs.writeFileSync(path.join(dir, f), JSON.stringify(out, null, 1) + '\n'); fs.writeFileSync(path.join(dir, `${world}-casual${n}-prompt.txt`), out.prompt); k++;
    }
    console.log(`${key} ${world} — 지시문 ${k} 장 다시 씀(장면 그대로)`); return 0;
  }
  if (opt.lower) {
    const world = opt.world, dir = opt.plan; card.world = world;
    if (!P.WORLDS.includes(world) || !dir) { console.error('--lower 는 --world <세계> --plan <계획 폴더> 와 함께'); return 2; }
    for (const part of String(opt.lower).split(',')) {
      const [ns, level] = part.split('='), n = Number(ns), f = path.join(dir, `${world}-casual${n}.${STYLE}-ui.json`);
      if (!n || !OWN_LEVELS.includes(level)) { console.error(`--lower 는 칸=단계(${OWN_LEVELS.slice(1).join(' · ')}) — ${part}`); return 2; }
      if (!fs.existsSync(f)) { console.error(`계획 기록이 없다 — ${f}`); return 2; }
      const rec = JSON.parse(fs.readFileSync(f, 'utf8')), from = ((rec.scene || {}).axes || {}).skin_exposure || OWN_LEVELS[0];
      if (OWN_LEVELS.indexOf(level) <= OWN_LEVELS.indexOf(from)) { console.error(`칸 ${n}: 지금 ${from} — 낮추기만 한다(${from} → ${level} 안 됨)`); return 2; }
      const scene = { ...rec.scene, axes: { ...rec.scene.axes, skin_exposure: level } };
      if (n === OWN_N) { const row = ownRow(card, world); if (row) scene.outfit = row.outfit[level] || scene.outfit; if (scene.wcol && P.colorFixed(scene.outfit)) delete scene.wcol; }
      const out = { ...rec, ...record(card, world, { n, ...scene }), lowered: [...(rec.lowered || []), { from, to: level }] };
      if (rec.own) out.own = { ...rec.own, level };
      fs.writeFileSync(f, JSON.stringify(out, null, 1) + '\n');
      fs.writeFileSync(path.join(dir, `${world}-casual${n}-prompt.txt`), out.prompt);
      console.log(`${key} ${world} 칸 ${n} — 노출 ${from} → ${level}(지시문 · 기록 다시 씀)`);
    }
    return 0;
  }
  const worlds = opt.world === 'all' ? card.worlds : [opt.world];
  if (!worlds.length || !worlds.every(w => card.worlds.includes(w))) { console.error(`${key} — 세계 그림이 등록된 세계만 일상컷을 짠다(지금 ${card.worlds.join(' · ') || '없음'}) — 사용자가 고른 세계 그림을 올리고 등록한 뒤(data/img.json) --world 로 하나 또는 all`); return 2; }
  const miss = missingFor(card, worlds);
  if (miss.length) { console.error(`${key} 일상컷 — 표가 비었다(${miss.length} 가지). 채운 뒤 다시:\n` + miss.map(x => '  - ' + x).join('\n')); return 3; }
  const fresh = 'fresh' in opt, seed0 = Number(opt.seed || Date.now() % 1e9);
  const usageDir = opt.usage === 'none' ? '' : (opt.usage || path.join(IMG_REPO, 'records'));
  /* 그림 저장소 기록이 없으면 멈춘다(2026-12-09) — 전엔 알리고 빈 기록으로 짰다. 일부러 비우려면 --usage none */
  if (usageDir && !fs.existsSync(usageDir)) { console.error(`그림 저장소 기록이 없다(${usageDir}) — 옆에 anagram-chronicle-img 를 받고 git pull 한 뒤 다시. 일부러 비우려면 --usage none`); return 2; }
  /* 준 폴더에 일상컷 기록이 하나도 없으면 멈춘다(2026-12-17 — 사본 · 요약 · 색인 폴더로 0컷 읽고 짜던 구멍). 일부러 비우는 길은 none 하나 */
  /* 첫 일상컷 — 기본 그림 저장소에 세 컷 기록은 있는데 일상컷 기록이 아직 하나도 없으면 쓴 횟수 0 으로 짠다(이 저장소에서 더한 것). 준 폴더(--usage)는 신수 공방처럼 멈춘다 */
  const firstCasual = usageDir && !opt.usage && fs.existsSync(usageDir) && !sceneFiles(usageDir) && fs.readdirSync(usageDir).some(k => { try { return fs.readdirSync(path.join(usageDir, k)).some(f => /-main\.[a-z0-9_]+\.json$/.test(f)); } catch (e) { return false; } });
  if (firstCasual) console.error('알림 — 그림 저장소에 일상컷 기록이 아직 없다(첫 일상컷) — 쓴 횟수 0 으로 짠다');
  if (usageDir && !firstCasual) { const errs = readGaps(usageDir, sceneFiles, '쓴 횟수 기록(--usage)', '--usage'); if (errs.length) { for (const e of errs) console.error(e); return 2; } }
  const imgRecords = usageDir || path.join(IMG_REPO, 'records'), roots = pendingRoots(opt), pend = usageDir ? pendingPlans(roots, key, imgRecords) : [];
  const readDirs = w => [...new Set([recDir, path.join(imgRecords, key), ...(opt.out ? [path.resolve(opt.out), path.join(path.resolve(opt.out), 'plan-' + w)] : [])])];
  const extra = (opt.others || '').split(',').filter(Boolean).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).cuts || []);
  /* 게임 코스프레의 쓴 것 — 이 공방 그림 저장소의 그린 기록 + 아직 안 그린 계획의 예약(원소 2026-11-16). 저장소가 없으면 멈춘다. 지금 짜는 도시 · 세계의 옛 계획은 빼고, --cosplay-usage none 이면 비운다 */
  /* 코스프레 쓴 것 — 그림 저장소 기록 + 계획 예약(신수 공방 그대로). 그림 저장소에 일상컷 기록이 아직 하나도 없으면(cosFirst) 0 으로 */
  const cosFirst = !opt['cosplay-usage'] && COSPLAY_ROOTS.every(d => fs.existsSync(path.join(d, 'records')) && !recordFiles(d));
  if (cosFirst) console.error('알림 — 그림 저장소에 일상컷 기록이 아직 없다 — 코스프레 쓴 것 0 으로 짠다');
  else { try { cosplayReposOk(opt); } catch (e) { console.error(e.message); return 2; } }
  const cosUsed = opt['cosplay-usage'] === 'none' || cosFirst ? [] : cosplayUsage(opt['cosplay-usage'] ? opt['cosplay-usage'].split(',') : COSPLAY_ROOTS, { skip: worlds.map(w => key + '|' + w) });
  const planned = [];
  /* 다른 세계 = 등록된 세계 ∪ 그림 저장소에 이 화풍 일상컷 기록이 있는 세계(2026-12-17 — 세션의 등록부가 오래되면 앞 세계를 통째로 못 보고 짰다) */
  const seenWorlds = otherWorldList(card, [recDir, path.join(imgRecords, key)]), unreg = seenWorlds.filter(w => !card.worlds.includes(w));
  if (unreg.length) console.error(`알림 — ${key}: 일상컷 기록은 있는데 등록부(data/img.json)에 세계 그림이 없는 세계 ${unreg.join(' · ')} — 다른 세계로 같이 본다(git pull 로 등록부를 받는다)`);
  for (const world of worlds) {
    card.world = world;
    const mine = allOld(world), taken = Math.max(0, ...mine.map(c => c.n), ...registered(card, world));
    /* --fresh: 옛 묶음은 그대로 두고 그 뒤 번호로 새 묶음 한 벌(열한 장 — 사용자 2026-11-02 「대체하는건 아니고, 추가로」) */
    const size = casualSize(STYLE);
    const slots = opt.slots ? opt.slots.split(',').map(Number) : fresh ? Array.from({ length: size }, (_, i) => taken + 1 + i) : freeSlots(card, world);
    if (!slots.length) { console.log(`${key} ${world} — 일상컷이 벌써 ${size} 장이다`); ownStep(card, world, seed0 + worlds.indexOf(world), opt, recDir, worlds, mine); continue; }
    const old = fresh ? [] : mine.filter(c => !slots.includes(c.n));
    const otherWs = seenWorlds.filter(w => w !== world), otherCuts = Object.fromEntries(otherWs.map(w => [w, otherWorldCuts(readDirs(w), card, w)]));
    const others = [...otherWs.flatMap(w => otherCuts[w]), ...(fresh ? mine : []), ...extra, ...planned];
    const seed = seed0 + worlds.indexOf(world);
    const runCos = [...extra, ...planned].filter(c => isCosplay(c) && c.cosplay).map(c => ({ source: cosSrc(c.cosplay), game: c.cosplay.game, character: c.cosplay.character || '', cut: c.cosplay.cut, outfit: c.cosplay.outfit, card: planned.includes(c) ? key : '', style: STYLE }));
    const usage = sceneUsage(usageDir, key, [...pend, ...planned]);
    const res = plan(card, slots, old, { seed, size, usage, others, recent: recentScenes(usageDir), often: freeOften(usageDir),
      cosplayUsed: [...cosUsed, ...runCos],   /* 이번에 짠 앞 세계 것도 센다 */
      cosMine: [...cosUsed, ...runCos].filter(u => u.card === key && u.style === STYLE) });   /* 번갈아 — 이 카드의 기본 화풍(새 판) 그린 기록 · 계획 예약 · 이번에 짠 앞 세계(옛 판 묶음은 모두 게임이라 세면 애니만 몇 벌 이어졌다) */
    planned.push(...res.cuts);
    console.log(`${key} ${world} 일상컷 묶음 — 칸 ${slots.join(',')} · 정해 둔 갈래 ${res.required} · 시도 ${res.attempt}${res.loose ? '(막힘 풀기 넷째 판 — 비슷한 장소 · 같은 자세 꼴 · 쏠림 상한을 풀고)' : res.fill ? '(막힘 풀기 — 쓴 고를 거리를 빼고 막히는 칸 먼저 · 막히면 그 칸만 다시)' : res.prune ? '(막힘 풀기 — 쓴 고를 거리를 처음부터 빼고)' : ''} · seed ${seed}${fresh ? ' · 새 묶음(옛 묶음과 겹치지 않게)' : ''}`);
    for (const c of [...old, ...res.cuts].sort((a, b) => a.n - b.n)) console.log(line(c));
    if (opt.out) {
      const out = worlds.length > 1 ? path.join(opt.out, 'plan-' + world) : opt.out;
      fs.mkdirSync(out, { recursive: true });
      /* 무엇을 읽고 짰나 — 일상컷 장면 기록에도 작게(2026-12-17 — 계획 파일은 그림 저장소에 안 올라가 사후에 알 수 없었다. stage-casual 이 기록을 그대로 옮긴다) */
      const readNote = { usage: usageDir ? usage.cuts : 'none', otherWorlds: Object.fromEntries(otherWs.map(w => [w, otherCuts[w].length])) };
      for (const c of res.cuts) {
        const rec = { ...record(card, world, c), read: readNote };
        fs.writeFileSync(path.join(out, `${world}-casual${c.n}.${STYLE}-ui.json`), JSON.stringify(rec, null, 1) + '\n');
        fs.writeFileSync(path.join(out, `${world}-casual${c.n}-prompt.txt`), rec.prompt);
      }
      fs.writeFileSync(path.join(out, 'plan.json'), JSON.stringify({ card: key, world, seed, tree: 2, style: STYLE, size, ...(VARY ? { vary: VARY } : {}), required: res.required, slots, fresh, cosplayRead: opt['cosplay-usage'] || COSPLAY_ROOTS.map(d => path.basename(d)).join(','),
        /* 무엇을 읽고 짰나(2026-12-09) — 다른 세계 컷 · 사용 횟수에 센 컷 · 안 그린 다른 신수 계획 */
        read: { otherWorlds: readNote.otherWorlds, ...(unreg.length ? { unregistered: unreg } : {}), usage: usageDir ? { dir: path.relative(path.join(ROOT, '..'), usageDir), cuts: usage.cuts } : 'none', pending: { roots: roots.map(d => path.relative(path.join(ROOT, '..'), d) || '.'), cuts: pend.length } },
        cuts: res.cuts }, null, 1) + '\n');
      fs.writeFileSync(path.join(out, 'outfit-catalog.md'), outfitCatalog(world));
      console.log('→ ' + out);
    }
    ownStep(card, world, seed, opt, recDir, worlds, [...old, ...res.cuts]);
  }
  return 0;
}
module.exports = { isOwnPlace, OWN_PLACE_RATE, OWN_PLACE_WANT, cosWorldOk, COS_BANNED, PARTS, PARTS_FROM, partize, partNeeds, partBag, partWords, FEAT_RE, wordCount, STG, STAGING, stageable, stageCombos, stagize, poseKey, readGaps, recordFiles, sceneFiles, otherWorldList, VARY_READ, auxKept, auxClashFree, VARY, VAR, SIMILAR, placeSibs, looksSame, shapeKey, shapeOfCut, SHAPE_OF, SHAPE_MEMBERS, BIAS, CAPS, varyRoom, capExempt, auxize, auxClash, auxCands, AUX_AXES, AUX_AVOID, sibPlaceW, sibShapeW, eventWordOk, EV_BANNED, stylize, worldize, wcolOk, wdetOk, WCOL_N, WDET_N, isCosplay, refSha, IMG_REPO, tree2raw, signize, charmSpots, wornKind, missingFor, EVENT_NEED, isGear, EV_GEAR, BC, T2, IMG_FILE, temperText, freeScenes, oftenMotifs, freeOften, OFTEN_N, OFTEN_MIN, OFTEN_MAX, OUTFIT_EVENT_RATE, FAM_EVENT_RATE, OUTFIT_CUT_LEAN, OF_TAGS, isItemEvent, isFamEvent, isTagEvent, tagEventsFit, CLOSE_EVENT_FRAMES, CLOSE_EVENT_MAX, isCloseEvent, eventCosOk, COS_EVENT_PROP_SKIP, momentSituOk, SITU_MOMENT_RATE, MOMENT_RATE, MOMENT_MAX, momentize, isReq, CASUAL_N_OLD, OLD_SIZE_STYLES, casualSize, KINDS_OLD, kindsOf, kindsLeft, isCharEvent, charEventCands, EVENT_N, EVENT_MIN, REQ_EVENT_MAX, TYPE_EVENT_MAX, EVENT_FRAMES, EVENT_KINDS, EV_WEATHER_HEAVY, evRow, evFamily, eventKind, eventSubject, eventFits, eventsAt, eventize, eventAmbience, eventKinds, aspectOf, BPLACES, PROPS, lifeOf, lifePlaces, lifeAmbience, placeRules, BANNED, worldOk, NOT_USES, famsAt, plainFams, placeCands, openPlaces, GEN, KINDS, kindOf, LIFE_FIRST, ownCut, ownRow, OWN_N, OWN_LEVELS, ambient, POSE_WEIGHT, cardOf, plan, colorize, denierize, situate, makeFree, sceneText, freeText, recentScenes, SITUS, DENIERS, outfitEn, COLORS, isMulti, shadeize, check, record, recordRel, oldCuts, freeSlots, registered, requiredType, propUsage, sceneUsage, CASUAL_N, STYLE, WEIGHT_UNUSED, EXPOSE_TYPES,
  COSPLAY, ANIME, COS_LISTS, COS_SOURCES, COS_FAM, COS_SWIM, COS_COVERED, COS_WATER_ONLY, COS_ADULT_ITEMS, cosCutW, cosSrc, cosList, cosGame, cosChar, cosModest, cutsFor, isAdultItem, isWater, cosPlace, situKind,
  COSPLAY_ROOTS, cosplayReposOk, isCosplay, cosItem, cutOfItem, cosCutOk, cosplayRow, cosplayUsage, cosplayTally, cosplayOpen, cosplayFull, cosplayAgain, cosplayPool, pickCosplay, cosplaySource, planCosplay, cosplayKo, normName };
if (require.main === module) process.exit(main(process.argv.slice(2)));
