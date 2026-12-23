# anagram-chronicle 작업 안내

삼국지 인물 마흔세 명(모두 여성 의인화)을 판타지 · 메카 두 세계의 인물로 옮기는 설정집과 그림. 이름은 전부 **한자 파자 → 영어 조각 → 애너그램**. 규칙은 [docs/RULES.md](docs/RULES.md), 그림은 [IMAGE_RULES.md](IMAGE_RULES.md).

## 저장소
- `tools/build.py` — **설정의 원본.** 인물 · 성씨 · 세력 · 땅 · 무기 · 이명 · 능력 · 관계 · 역사 표가 여기 있고, `python3 tools/build.py` 가 `data/characters.json` · `docs/CODEX.md` · `docs/WORLD.md` 를 짓는다(이 셋은 손으로 고치지 않는다).
- 인물의 세력은 **대표 소속** 하나(가장 이름난 때), 여러 세력을 거친 인물은 `tools/build.py` 의 `PATHS` 에 **거쳐 온 길**을 차례로(docs/RULES.md 2절). 외형 설계를 아직 안 쓴 인물은 `data/looks.json` 의 `pending`(그림은 설계가 있어야 그린다).
- `data/looks.json`(외형 설계) · `data/style.json`(화풍) — 손으로 쓰는 표.
- `data/img.json` — 그림 등록부(`tools/register.py` 가 쓴다).
- `tools/check.cjs` — 검사. 무엇이든 고친 뒤 `python3 tools/build.py && node tools/check.cjs` 가 PASS(오류 0 · 알림 0)여야 한다.
- `index.html` — 도감 화면(표를 읽어 그린다 · 그림은 그림 저장소에서). **원래 인물은 「이름의 비밀」 을 네 겹 다 열기 전까지 화면 어디에도 내보이지 않는다**(사용자 2026-12-21 「원래 인물은 숨기고」) — 원본 이름 · 한자 · 원작의 지명과 고유명사 모두. 능력 · 궁극기 · 무기 · 역사처럼 처음부터 보이는 글에는 원작의 고유명사를 쓰지 않고(이 세계의 말로), 관계 글과 일화 풀이는 비밀을 다 연 뒤에만 보인다. `node tests/screen.cjs` 가 본다.
- 그림 도구: `tools/prompt.cjs`(지시문) · `tools/pack.cjs`(묶음) · `tools/sheet.py`(시트) · `tools/register.py`(등록 — 일상컷은 `--plan`) · `tools/draw.cjs`(API 그리기).
- 일상컷(2026-12-21 — 신수 공방 장치를 옮김, docs/RULES.md 7절 · IMAGE_RULES.md 9 · docs/GPT_IMAGE.md 7): 계획 `tools/casual-plan.cjs` · 조립 `lib/prompt-casual.js`(카드 `lib/casual-card.js`, 글 `lib/casual-text.js`) · 공용 트리 `lib/casual-tree.js` · `lib/casual-tree-v2.js`(화풍공방 `shared/` 사본 — 손으로 고치지 않는다) · 묶음은 세계마다 열한 장 + 90번(코스프레 칸 — 사용자 2026-12-21 「코스프레칸 넣어줘」, 빼는 목록 없음 「1번은 안빼도 돼. 관리하기 힘들어.」 — 코스프레 칸 글만 거르는 낱말 banned_filter 예외 · 인물 장소 필수 칸은 고유 장소 ow_* 에서, 다른 칸도 고유 장소를 더 — 「인물 고유 장소가 더 자주 나오게 해줘」) · 표 `data/anagram-casual.json`(인물 장소 · 표지 · 숨기 · 인물 사건 — 이 저장소 고유) · `data/casual-own.json`(90번 직업컷) · 코스프레 `data/game-cosplay.json` · `data/anime-cosplay.json` · `lib/cosplay-outfits.js`(신수 공방 사본, 원본 game-atelier — 고치지 않는다) · 트리 `data/casual-tree.json` · `data/casual-tree-v2.json` · 세계 옷 결 `data/world-props.json`(트리 두 표 · 세계 옷 결은 신수 공방 사본 — 이 저장소에서 고친 줄은 `casual-tree-v2.json` note 에). 검사 `tests/own-check.cjs` · `tests/pose-scan.cjs`(공용 사본) · `tests/casual-tables.cjs` · `tests/casual-plan.cjs` · `tests/cosplay-catalog.cjs`(코스프레 표 — 신수 공방 사본).
- 그림은 따로 된 저장소 [anagram-chronicle-img](https://github.com/polos0117/anagram-chronicle-img)(옆 폴더 `../anagram-chronicle-img`).

## 지켜야 할 것
1. 사용자에게 하는 말은 언제나 **한국어 반말**. 그림 지시문(영어) · 코드는 그대로.
2. **이름은 사용자가 하나씩 굳힌 것이다 — 함부로 바꾸지 않는다.** 새 이름은 docs/RULES.md 1절의 규칙(정직한 조각 · 온전한 낱말 · 정확한 애너그램 · 유려한 소리)대로, 파이썬으로 철자를 확인하고.
3. 그림은 사용자가 말한 인물 · 컷만. 지시문을 고쳐 그리지 않는다. 이미 올린 그림을 덮지 않는다(IMAGE_RULES.md).
4. 새 저장소라 `main` 에 바로 올린다(PR 없음). 커밋 글은 한국어로 무엇을 왜.

## GPT 세션이 손대면 안 되는 것
GPT 세션의 일은 **그림을 그리고 올리고 등록하는 것**이다([docs/GPT_IMAGE.md](docs/GPT_IMAGE.md)).
- 이 저장소에서 커밋하는 파일은 **`data/img.json` 하나뿐**(등록 도구가 쓴 그대로).
- `tools/build.py` · `data/characters.json` · `data/looks.json` · `data/style.json` · 일상컷 표(`data/anagram-casual.json` · `data/casual-own.json` · `data/casual-tree*.json` · `data/*-cosplay.json`) · `docs/` · 도구 코드는 고치지 않는다. 이름 · 설정 · 외형 설계 · 화풍 글이 어긋나 보이면 고치지 말고 사용자에게 알린다(Claude 세션이 고친다).
- 지시문 묶음(`pack/`)은 커밋하지 않는다.
