# GPT 세션 — 인물 그림 그리기(대표 → 능력 · 궁극기)

사용자 2026-12-21 「이미지는 다른 공방처럼 gpt 세션에서 작업할 수 있게 해줘」. GPT 세션이 그리고, 사람이 대표를 고르고, 고른 그림을 그림 저장소에 올리고 등록한다.
그리기 전에 [IMAGE_RULES.md](../IMAGE_RULES.md) 와 [AGENTS.md](../AGENTS.md) 를 읽는다. **사람이 말한 인물만** 그린다(「관우 그려줘」 · 「촉 다섯 명」).

## 0. 받기
```bash
git clone https://github.com/polos0117/anagram-chronicle.git
git clone https://github.com/polos0117/anagram-chronicle-img.git   # 옆에(../anagram-chronicle-img) — 그림 · 기록
cd anagram-chronicle
node tools/pack.cjs <인물>          # 원본 이름(관우) · 판타지 이름(Gwin) · 열쇠(gwin) 어느 것이든
```
`pack/<열쇠>/` 에 `fantasy-main-prompt.txt` · `fantasy-ability-prompt.txt` · `fantasy-ultimate-prompt.txt` · `INDEX.md` 가 생긴다(`pack/` 은 커밋하지 않는다). INDEX 의 「등록」 칸이 「등록됨」 인 컷은 다시 그리지 않는다(사람이 바꾸라고 한 것만).

## 1. 대표 네 장
- `fantasy-main-prompt.txt` 를 **고치지 않고 그대로** 붙여 네 번 그린다. 세로 2:3, **1024×1536**, 참고 그림 없이 글만.
- 막히면 같은 글로 한 번 더. 또 막히면 그 자리는 비우고 알린다(노출 · 글을 스스로 낮추거나 고치지 않는다 — 사람이 정한다).
- 원본 PNG 는 `pack/<열쇠>/fantasy-main-1.png` … `-4.png`.

## 2. 보이고 멈춘다
```bash
python3 tools/sheet.py pack/<열쇠>/fantasy-main-sheet.jpg pack/<열쇠>/fantasy-main-{1,2,3,4}.png
```
시트를 보이고 **멈춘다.** 사람이 번호 하나를 말한다(「2번」). 마음에 드는 게 없다고 하면 올리지 않는다.
볼 것(시트와 같이 알린다): 종족 표지(귀 · 꼬리 · 뿔 · 비늘)가 설계대로인가 · 무기가 온전히 하나인가 · 시키지 않은 소품이나 글자가 끼어들지 않았나 · 서양 중세로 나왔나(중국풍 건물 · 옷이면 알린다).

## 3. 고른 대표 올리기
```bash
python3 tools/register.py pack/<열쇠>/fantasy-main-<번호>.png --id <열쇠> --cut main --model <그린 모델 이름> --by gpt-session
```
- 그림 저장소에 `img/<열쇠>_fantasy_kr_game_gloss_main.webp` · 작은 그림 · `records/<열쇠>/fantasy-main.kr_game_gloss.json` 이 생기고, 이 저장소의 `data/img.json` 에 적힌다. **같은 이름이 있으면 멈춘다 — 덮지 않는다**(사람이 바꾸라고 했을 때만 `--replace`).
- 지시문은 등록할 때 지금 설계표에서 다시 지어 기록에 넣는다 — 묶음을 지은 뒤 `git pull` 로 설계표가 바뀌었으면 묶음을 다시 짓고 그 글로 그렸는지 본다.

## 4. 능력 · 궁극기 — 고른 대표를 참고 그림으로
- `fantasy-ability-prompt.txt` · `fantasy-ultimate-prompt.txt` 를 그대로 붙이고, **3에서 올린 대표 그림(PNG)을 참고 그림으로 붙여서** 한 장씩 그린다. 1024×1536.
- 같은 사람인지 본다(얼굴 · 머리 · 종족 표지 · 옷 · 무기). 다르면 한 번 더. 주인공 말고 얼굴이 또렷한 둘째 인물이 나오면 한 번 더.
- 고르지 않고 바로 올린다:
```bash
python3 tools/register.py pack/<열쇠>/fantasy-ability-1.png  --id <열쇠> --cut ability  --model <그린 모델> --by gpt-session --ref <열쇠>_fantasy_kr_game_gloss_main.webp
python3 tools/register.py pack/<열쇠>/fantasy-ultimate-1.png --id <열쇠> --cut ultimate --model <그린 모델> --by gpt-session --ref <열쇠>_fantasy_kr_game_gloss_main.webp
```
- 지시문이 「없음」 인 컷(장면 글이 아직 없다)은 그리지 않고 알린다.

## 5. 커밋 · 올리기
- **그림 저장소**: 인물 하나에 한 커밋(「관우(gwin) 판타지 — 대표 · 능력 · 궁극기」), `git pull --rebase` 뒤 일반 push.
- **이 저장소**: `data/img.json` **한 파일만** 커밋한다(「등록 — 관우 판타지 세 장」). 다른 파일은 고치지 않는다(AGENTS.md). push 전에 `node tools/check.cjs` 가 PASS 인지 본다.
- 끝에 알린다: 올린 그림 이름 · 비운 컷과 까닭 · 사람이 봐야 할 것(끼어든 소품 · 어긋난 종족 표지).

## 여러 명을 한 번에
사람이 여러 명을 말하면 인물마다 1 ~ 2 를 먼저 다 하고(대표 시트를 한꺼번에 보인다) 사람이 인물마다 번호를 말한 뒤 3 ~ 5 로 간다.
