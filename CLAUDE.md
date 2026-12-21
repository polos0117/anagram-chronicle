# anagram-chronicle 작업 안내

먼저 [AGENTS.md](AGENTS.md)를 읽는다.

그림 생성 · 올리기 · 등록 전에는 [IMAGE_RULES.md](IMAGE_RULES.md)를 반드시 읽는다.

사용자에게 하는 말(답 · 질문 · 요약)은 언제나 **한국어 반말**로 쓴다. 모델이 바뀌어도, 긴 작업 뒤에도 영어로 바꾸지 않는다. 그림 지시문(영어) · 코드는 그대로.

검사는 `python3 tools/build.py && node tools/check.cjs` 하나다 — 일 한 묶음이 끝났을 때 한 번. 도감 화면(`index.html`)을 고쳤거나 화면에 보이는 글(능력 · 관계 · 역사 · 이름)을 고쳤을 때는 `node tests/screen.cjs` 도.
