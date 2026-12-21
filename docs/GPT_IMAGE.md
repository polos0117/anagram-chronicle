# GPT 세션 — 대표 여섯 장 → 사람이 고른다 → 능력 · 궁극기

사용자 2026-12-21 「이미지는 다른 공방처럼 gpt 세션에서 작업할 수 있게 해줘」 → 「대표컷 규칙이 다른데랑 다른데. 대표 고르는것부터 맞춰줘」. 다른 공방(신수 · 도시 …)의 세계 그림 차례와 같다: **우리 1안 둘 · 우리 2안 둘 · GPT 설계 둘**을 그려 사람이 번호를 고르고, 고른 한 장만 올린다.
그리기 전에 [IMAGE_RULES.md](../IMAGE_RULES.md) 와 [AGENTS.md](../AGENTS.md) 를 읽는다. **사람이 말한 인물만** 그린다.

## 0. 받기
```bash
git clone https://github.com/polos0117/anagram-chronicle.git
git clone https://github.com/polos0117/anagram-chronicle-img.git   # 옆에(../anagram-chronicle-img) — 그림 · 기록
cd anagram-chronicle
node tools/pack.cjs build <인물>          # 원본 이름(관우) · 판타지 이름(Gwin) · 열쇠(gwin) 어느 것이든
```
**메카 세계**는 모든 명령에 `--world mecha` 를 붙이고(`pack.cjs build · check` · `register.py`), 아래 파일 이름의 `fantasy` 자리가 `mecha` 가 된다. 메카 GPT 설계 둘은 꼴(A · B · C — 주문 글에 적혀 있다)을 서로 다르게 고른다.

`pack/<열쇠>/` (커밋하지 않는다): `fantasy-prompt.txt`(우리 1안) · `fantasy-prompt2.txt`(우리 2안) · `fantasy-free.txt`(GPT 설계 주문) · `fantasy-ability-prompt.txt` · `fantasy-ultimate-prompt.txt` · `INDEX.md`.
INDEX 의 「고른 대표」 가 이미 있으면 대표는 다시 그리지 않는다(사람이 바꾸라고 한 것만) — 4로 간다.

## 1. GPT 설계 둘 쓰기
`fantasy-free.txt` 를 읽고 「틀」 의 **[칸] 아홉만** 채운 글 둘 — `pack/<열쇠>/fantasy-gpt1.txt` · `-gpt2.txt`. 맨 앞 줄 `SUMMARY: <한 문장>`, 빈 줄, 그다음 채운 틀. 틀 밖 글은 한 글자도 고치지 않는다.
```bash
node tools/pack.cjs check <열쇠> pack/<열쇠>/fantasy-gpt1.txt --other pack/<열쇠>/fantasy-gpt2.txt
node tools/pack.cjs check <열쇠> pack/<열쇠>/fantasy-gpt2.txt --other pack/<열쇠>/fantasy-gpt1.txt
```
「맞음」 이 아니면 그리지 않는다 — 고쳐 쓰고 다시 본다.

## 2. 여섯 장 그리기
| 번호 | 지시문 |
|---|---|
| 1 · 2 | `fantasy-prompt.txt` 를 두 번(우리 1안) |
| 3 · 4 | `fantasy-prompt2.txt` 를 두 번(우리 2안) |
| 5 · 6 | `fantasy-gpt1.txt` · `fantasy-gpt2.txt` 의 SUMMARY 줄 아래 글 |

- 세로 2:3, **1024×1536**. 참고 그림 없이 글만. 지시문은 고치지 않고 그대로 붙인다.
- 막히면 같은 글로 한 번 더. 또 막히면 그 자리는 비우고 끝에 알린다(노출을 스스로 낮추지 않는다 — 사람이 정한다).
- 원본 PNG 는 `pack/<열쇠>/fantasy-1.png` … `-6.png`.
- 2안이 「없음」 이면 3 · 4 는 비우고 알린다.

## 3. 보이고 멈춘다
```bash
python3 tools/sheet.py pack/<열쇠>/fantasy-sheet.jpg pack/<열쇠>/fantasy-{1,2,3,4,5,6}.png
```
시트를 보이고 **멈춘다.** 사람이 번호 하나를 말한다(「3번」). 마음에 드는 게 없다고 하면 올리지 않는다.
시트와 같이 알린다: 종족 표지(귀 · 꼬리 · 뿔 · 비늘)가 설계대로인가 · 무기가 온전히 하나인가 · 시키지 않은 소품이나 글자가 끼어들지 않았나 · 서양 중세로 나왔나.

## 4. 고른 한 장 올리기
| 번호 | `--design` |
|---|---|
| 1 · 2 | `ours1` |
| 3 · 4 | `ours2` |
| 5 | `gpt1 --free pack/<열쇠>/fantasy-gpt1.txt` |
| 6 | `gpt2 --free pack/<열쇠>/fantasy-gpt2.txt` |

```bash
python3 tools/register.py pack/<열쇠>/fantasy-<번호>.png --id <열쇠> --cut main --design <위 표> --model <그린 모델 이름> --by gpt-session
```
- 그림 저장소에 `img/<열쇠>_fantasy_kr_game_gloss_main.webp` · 작은 그림 · `records/<열쇠>/fantasy-main.kr_game_gloss.json`(지시문 · 고른 안), 이 저장소의 `data/img.json` 에 등록과 **고른 안(`picked`)** 이 적힌다. **같은 이름이 있으면 멈춘다 — 덮지 않는다**(사람이 바꾸라고 했을 때만 `--replace`).
- 우리 안은 묶음을 지은 뒤 `git pull` 로 설계표가 바뀌었는지 본다 — 바뀌었으면 build 를 다시 돌리고 그 글로 그렸는지 확인한다.

## 5. 능력 · 궁극기 — 고른 대표를 참고 그림으로
```bash
node tools/pack.cjs build <인물>     # 다시 — 능력 · 궁극기 글이 고른 안의 옷 · 얼굴로 지어진다
```
- `fantasy-ability-prompt.txt` · `fantasy-ultimate-prompt.txt` 를 그대로 붙이고, **4에서 올린 대표 그림(PNG)을 참고 그림으로 붙여서** 한 장씩 그린다. 1024×1536.
- 같은 사람인지 본다(얼굴 · 머리 · 종족 표지 · 옷 · 무기). 다르면 한 번 더. 얼굴이 또렷한 둘째 인물이나 진짜 짐승이 나오면 한 번 더.
- 고르지 않고 바로 올린다:
```bash
python3 tools/register.py pack/<열쇠>/fantasy-ability-1.png  --id <열쇠> --cut ability  --model <그린 모델> --by gpt-session --ref <열쇠>_fantasy_kr_game_gloss_main.webp
python3 tools/register.py pack/<열쇠>/fantasy-ultimate-1.png --id <열쇠> --cut ultimate --model <그린 모델> --by gpt-session --ref <열쇠>_fantasy_kr_game_gloss_main.webp
```

## 6. 커밋 · 올리기
- **그림 저장소**: 인물 하나에 한 커밋(「관우(gwin) 판타지 — 대표(3번 · ours2) · 능력 · 궁극기」), `git pull --rebase` 뒤 일반 push.
- **이 저장소**: `data/img.json` **한 파일만** 커밋한다(「등록 — 관우 판타지 세 장」). 다른 파일은 고치지 않는다(AGENTS.md). push 전에 `node tools/check.cjs` 가 PASS 인지 본다.
- 끝에 알린다: 고른 번호와 안 · 올린 그림 이름 · 비운 컷과 까닭 · 사람이 봐야 할 것.

## 여러 명을 한 번에
사람이 여러 명을 말하면 인물마다 0 ~ 3 을 먼저 다 하고(시트를 한꺼번에 보인다) 사람이 인물마다 번호를 말한 뒤 4 ~ 6 으로 간다.
