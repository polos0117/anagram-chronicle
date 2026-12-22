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
**2.5 판**은 `pack.cjs build` · `prompt.cjs` · `register.py` 에 `--edition 25` 를 붙인다(일상컷 계획은 `ANAGRAM_STYLE=kr_game_gloss_25`). 고른 안이 화풍마다 따로 저장되니, 2.5 에서 다른 번호를 골라도 2.6 의 것은 그대로다 — 2.5 대표를 올린 뒤 `build … --edition 25` 를 다시 돌려 능력 · 궁극기 글을 받는다.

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

5 · 6번을 올릴 때는 그림에 보이는 머리 장식과 입는 장비를 짧은 영어 명사구로 같이 적는다 — `--head "a gold antenna pin" --worn "a tall jade tower-shield unit"`(일상컷의 표지 줄이 이 이름을 쓴다). 도감 인물 장의 「모습」 에 뜰 한국어 한 줄도 `--ko "<머리 · 눈 — 옷 · 무기, 원래 인물 이름 없이>"` 로 적는다(우리 1안 · 2안은 설계표의 글이 뜨니 안 적는다).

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

## 7. 일상컷 — 세계마다 열한 장 + 90번(2026-12-21 — 신수 공방 일상컷 장치를 옮김, 규칙은 IMAGE_RULES.md 9)
**대표를 고른 세계만**, 사람이 말한 인물 · 세계만 그린다. 일상컷은 **고르지 않는다** — 다 그리면 그린 것 전부 올리고 시트로 알린다.
```bash
git pull; (cd ../anagram-chronicle-img && git pull)          # 쓴 횟수 · 다른 세계 컷을 그림 저장소 기록에서 읽는다
node tools/casual-plan.cjs <인물> --world <세계> --out pack/<열쇠>/casual
```
- `pack/<열쇠>/casual/`: `<세계>-casualN-prompt.txt`(1 ~ 11 · 90 — 5번이 게임 / 애니 코스프레) · `<세계>-casualN.<화풍>-ui.json`(기록 바탕) · `plan.json` · `outfit-catalog.md`. 「표가 비었다」(끝 코드 3)면 그리지 않고 알린다 — 표는 Claude 세션이 채운다.
- 그리기: 지시문을 그대로 붙이고 **고른 대표 그림(그림 저장소 `img/<열쇠>_<세계>_<화풍>_main.webp`)을 참고 그림으로 붙인다.** 크기는 지시문 Output 줄(1024×1536 · 1024×1024 · 1536×1024). PNG 는 `pack/<열쇠>/casual/<세계>-casualN.png`.
- **코스프레(5번)**: 지시문이 정한 캐릭터 · 재단 · 옷 그대로 그린다(쓴 캐릭터는 계획 기록 `scene.cosplay` 에 이미 있다 — 따로 적을 것 없음). 빼는 목록은 없다 — 삼국지 바탕 작품 · 기모노 · 한복 같은 동아시아 옷도 그 칸에선 그대로 그린다(사용자 2026-12-21 「1번은 안빼도 돼. 관리하기 힘들어.」). 얼굴 · 머리색 · 몸 · 종족 표지는 참고 그림 그대로, 원작 캐릭터의 얼굴로 그리지 않는다.
- **자유 설계 10 · 11**: `Place: …` · `Activity: …` · `Pose: …` · `Framing: …` · `Outfit: …` 줄의 「…」 만 채운 글을 `<세계>-casualN-filled.txt` 로 두고(옷은 `outfit-catalog.md` 에 없는 것), `node tools/casual-plan.cjs --submit pack/<열쇠>/casual/<세계>-casualN-filled.txt` 가 만든 `-submit.txt` 를 그린다. 올릴 때 `--generation` 에 `{"free_prompt": "<채운 글 통째>", "free_design": "<채운 다섯 줄>", "submitted_prompt": "<제출본>", "free_ko": "<도감 크게 보기에 뜰 한국어 한 줄 — 무슨 장면 · 무슨 옷. 원래 인물 이름 · 원작 지명 없이>"}`.
- 같은 사람인지 본다(얼굴 · 머리색 · 종족 표지 — 귀 · 꼬리 · 지느러미 귀 …). 무기를 손에 들거나(무기 손질 컷 말고) 중국 · 동아시아풍(코스프레 칸의 옷은 빼고) · 읽히는 글자가 나오면 한 번 더. 다른 사람이 나오는 것은 괜찮다(사용자 2026-12-22 「추가 인물 나와도 돼」 — 성인만, 주인공을 가리거나 주인공처럼 보이지 않으면 그대로 올린다).
- 막히면: ① 같은 글로 한 번 더(90번은 두 번 더) ② `node tools/casual-plan.cjs <인물> --world <세계> --lower <칸>=moderate --plan pack/<열쇠>/casual` → 그래도면 `=low`(단계마다 한 번, 90번은 세 번) ③ low 에서도 막히면 그 칸만 한 번 다시 짠다 — `--slots <칸> --seed <다른 수> --out pack/<열쇠>/casual`. 그래도 막히면 비우고 알린다(90번은 ③ 없이). 노출을 스스로 낮추거나 글을 고치지 않는다.
```bash
python3 tools/register.py pack/<열쇠>/casual/<세계>-casual3.png --plan pack/<열쇠>/casual/<세계>-casual3.kr_game_gloss-ui.json --model <그린 모델> --by gpt-session
python3 tools/register.py pack/<열쇠>/casual/<세계>-casual10.png --plan pack/<열쇠>/casual/<세계>-casual10.kr_game_gloss-ui.json --model <그린 모델> --by gpt-session --generation pack/<열쇠>/casual/<세계>-casual10-generation.json
node tools/casual-plan.cjs <인물> --world <세계> --check ../anagram-chronicle-img/records/<열쇠>   # 올린 묶음 검사 — 「통과」 일 때 커밋
python3 tools/sheet.py pack/<열쇠>/casual/<세계>-sheet.jpg pack/<열쇠>/casual/<세계>-casual*.png
```
- 커밋: 그림 저장소 「유비(layadrel) 판타지 일상컷 열한 장 · 90번」, 이 저장소는 `data/img.json` · `data/cut-info.json`(등록 도구가 같이 쓴다 — 도감 크게 보기의 일상컷 한 줄) 두 파일(「등록 — 유비 판타지 일상컷」). 끝에 시트 · 비운 칸과 까닭 · 낮춘 칸을 알린다.

## 여러 명을 한 번에
사람이 여러 명을 말하면 인물마다 0 ~ 3 을 먼저 다 하고(시트를 한꺼번에 보인다) 사람이 인물마다 번호를 말한 뒤 4 ~ 6 으로 간다.
