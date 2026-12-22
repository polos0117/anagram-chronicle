# anagram-chronicle 작업 안내

먼저 [AGENTS.md](AGENTS.md)를 읽는다.

그림 생성 · 올리기 · 등록 전에는 [IMAGE_RULES.md](IMAGE_RULES.md)를 반드시 읽는다.

사용자에게 하는 말(답 · 질문 · 요약)은 언제나 **한국어 반말**로 쓴다. 모델이 바뀌어도, 긴 작업 뒤에도 영어로 바꾸지 않는다. 그림 지시문(영어) · 코드는 그대로.

검사는 `python3 tools/build.py && node tools/check.cjs` 하나다 — 일 한 묶음이 끝났을 때 한 번. 도감 화면(`index.html`)을 고쳤거나 화면에 보이는 글(능력 · 관계 · 역사 · 이름)을 고쳤을 때는 `node tests/screen.cjs` 도.
고른 안 · 등록(`lib/picked.js` · `tools/register.py` · `prompt.cjs` · `pack.cjs` · `draw.cjs` · `lib/casual-card.js`)을 고쳤을 때는 `node tests/picked.cjs`.
일상컷을 고쳤을 때만(바꾼 만큼):
- 일상컷 표(`data/anagram-casual.json` characters · `data/casual-own.json`) — `node tests/casual-tables.cjs [열쇠 …]`, 90번 직업컷 글 · 자세 추천을 바꿨으면 `node tests/own-check.cjs` 도.
- 계획기 · 조립기 · 일상컷 글(`tools/casual-plan.cjs` · `lib/prompt-casual.js` · `lib/casual-card.js` · `lib/casual-text.js`) · 트리 표 — `node tests/casual-plan.cjs`(몇 초).
- 코스프레 표(`data/game-cosplay.json` · `data/anime-cosplay.json` — 신수 공방 사본을 새로 받았을 때) — `node tests/cosplay-catalog.cjs` · `node tests/casual-plan.cjs`.
- 상황 노출 · 소품 동작 · 자세 추천에 새 줄 — `node tests/pose-scan.cjs layadrel dachryn tamenda`(대표가 등록된 세계만 본다 — 등록부 사본은 `ANAGRAM_IMG_FILE`).
