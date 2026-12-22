#!/usr/bin/env python3
"""그림 등록 — tools/draw.cjs 가 그린 그림(png + 기록 json)을 그림 저장소에 넣고 등록부(data/img.json)에 적는다.
python3 tools/register.py <그림.png> [<그림.png> …] [--replace]
python3 tools/register.py <그림.png> --id <인물 열쇠> --cut main --design <ours1|ours2|gpt1|gpt2> [--free <GPT 가 채운 글> --head … --worn … --ko "<도감 모습 한 줄>"] --model <그린 모델> [--by gpt-session]
python3 tools/register.py <그림.png> --id <인물 열쇠> --cut <ability|ultimate> --model <그린 모델> [--by gpt-session] [--ref <참고로 붙인 대표 파일 이름>] [--edition 26|25]
python3 tools/register.py <그림.png> --plan <계획 기록 <세계>-casualN.<화풍>-ui.json> --model <그린 모델> [--by gpt-session] [--generation <json>]
  — 일상컷(2026-12-21): 계획기(tools/casual-plan.cjs --out)가 쓴 그 칸의 기록을 그대로 옮긴다(장면 · 지시문 · 참고 그림 · 이름). 자유 설계 칸은 --generation 에
    {"free_prompt": "<채운 지시문 통째>", "free_design": "<채운 덩어리>"} — 없으면 멈춘다. 기록은 records/<열쇠>/<세계>-casualN.<화풍>-ui.json(계획기가 쓴 횟수 · 겹침을 이 꼴로 읽는다).
  — 기록(json)이 옆에 없는 그림(GPT 세션이 그린 것)은 깃발로. 지시문은 지금 설계표에서 짓는다(그린 글과 같아야 한다 — 묶음을 지은 뒤 설계표가 바뀌었으면 다시 짓고 그 글로 그렸는지 본다).
- 그림 저장소(../anagram-chronicle-img): img/<이름>.webp · img/thumb/<이름>.webp · records/<인물 열쇠>/<세계>-<컷>.<화풍 열쇠>.json
- 이름은 기록에서: <인물 열쇠>_<세계>_<화풍 열쇠>_<컷>(2.6 은 kr_game_gloss, 2.5 는 kr_game_gloss_25 — 두 판이 나란히 등록된다).
- 고른 안은 **화풍마다 따로** 등록부 picked[열쇠][세계][화풍 열쇠] 에 적는다(대표를 올릴 때 — 2.5 판은 --edition 25). 능력 · 궁극기 지시문은 그 화풍의 안으로 짓는다.
- 이미 있는 그림은 덮지 않는다(--replace 일 때만, 앞 그림의 sha256 을 records/replacement.json 에 남긴다).
올리기(커밋 · 푸시)는 따로 한다 — 두 저장소 모두."""
import sys, os, json, hashlib, datetime, re
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IMG = os.path.join(ROOT, '..', 'anagram-chronicle-img')
import subprocess
FLAGS = {}; args = []; replace = False; _a = sys.argv[1:]
while _a:
    x = _a.pop(0)
    if x == '--replace': replace = True
    elif x.startswith('--'): FLAGS[x[2:]] = _a.pop(0)
    else: args.append(x)
if not args or not os.path.isdir(IMG): sys.exit(__doc__ if not args else '그림 저장소가 없다: ' + IMG)
D = json.load(open(os.path.join(ROOT, 'data', 'characters.json'), encoding='utf-8')); ids = {c['id'] for c in D['characters']}
S = json.load(open(os.path.join(ROOT, 'data', 'style.json'), encoding='utf-8')); keys = {v['style_key'] for v in S['models'].values() if isinstance(v, dict)}
R = json.load(open(os.path.join(ROOT, 'data', 'img.json'), encoding='utf-8'))
for png in args:
    side = os.path.splitext(png)[0] + '.json'
    if FLAGS.get('plan'):   # 일상컷 — 계획 기록 그대로 + 그린 모델 · 그린 쪽 · 날짜(지시문은 계획이 지은 글 — 고쳐 그리지 않는다)
        assert FLAGS.get('model'), '일상컷은 --model <그린 모델>'
        rec = json.load(open(FLAGS['plan'], encoding='utf-8'))
        assert rec.get('atelier') == 'anagram' and str(rec.get('cut', '')).startswith('casual'), '계획 기록이 아니다(tools/casual-plan.cjs --out 이 쓴 <세계>-casualN.<화풍>-ui.json)'
        gen = json.load(open(FLAGS['generation'], encoding='utf-8')) if FLAGS.get('generation') else {}
        if (rec.get('scene') or {}).get('sfree'): assert gen.get('free_prompt') and gen.get('free_design'), '자유 설계 칸은 --generation 에 free_prompt(채운 지시문 통째) · free_design(채운 덩어리)'
        cos = (rec.get('scene') or {}).get('cosplay')   # 코스프레 칸 — 계획이 정한 캐릭터 · 재단 그대로 그렸다는 기록(올린 묶음 검사 --check 가 generation.cosplay 를 본다)
        if cos and 'cosplay' not in gen: gen = {**gen, 'cosplay': {k: cos[k] for k in ('source', 'game', 'character', 'cut') if k in cos}}
        rec.update({'id': rec['card'], 'model': FLAGS['model'], 'by': FLAGS.get('by', 'gpt-session'), 'date': datetime.date.today().isoformat(), **({'generation': gen} if gen else {})})
    elif os.path.exists(side): rec = json.load(open(side, encoding='utf-8'))
    else:   # 기록이 없는 그림(GPT 세션 등 손으로 그린 것) — 깃발로 적고 지시문은 지금 설계표에서 짓는다
        for k in ('id', 'cut', 'model'): assert FLAGS.get(k), '기록(json)이 없는 그림은 --id · --cut · --model 이 있어야 한다'
        ed = S['models'][FLAGS.get('edition') or S['models']['default']]; w = FLAGS.get('world', 'fantasy')
        design, look = FLAGS.get('design'), None
        if FLAGS['cut'] == 'main':
            assert design in ('ours1', 'ours2', 'gpt1', 'gpt2'), '대표는 --design ours1 | ours2 | gpt1 | gpt2(시트 1 · 2 = ours1, 3 · 4 = ours2, 5 = gpt1, 6 = gpt2)'
            if design.startswith('gpt'):
                assert FLAGS.get('free'), 'GPT 설계는 --free <채운 글>'
                chk = subprocess.run(['node', os.path.join(ROOT, 'tools', 'pack.cjs'), 'check', FLAGS['id'], FLAGS['free'], '--world', w], capture_output=True, text=True)
                assert chk.returncode == 0, 'GPT 설계 글이 안 맞는다:\n' + chk.stdout
                look = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'pack.cjs'), 'slots', FLAGS['id'], FLAGS['free'], '--world', w], capture_output=True, text=True, check=True).stdout)
                prompt = open(FLAGS['free'], encoding='utf-8').read().split('\n\n', 1)[1].strip() + '\n'
            else: prompt = subprocess.run(['node', os.path.join(ROOT, 'tools', 'prompt.cjs'), FLAGS['id'], w, 'main', '--design', design], capture_output=True, text=True, check=True).stdout
        else:   # 능력 · 궁극기 — 고른 대표의 안으로(등록부 picked)
            pk = R.get('picked', {}).get(FLAGS['id'], {}).get(w, {}).get(ed['style_key']); assert pk, '대표를 먼저 올린다(' + ed['style_key'] + ' 화풍에서 고른 안이 등록부에 없다 — 2.5 판이면 --edition 25)'
            design = pk['design']; prompt = subprocess.run(['node', os.path.join(ROOT, 'tools', 'prompt.cjs'), FLAGS['id'], w, FLAGS['cut'], '--edition', ed['style_key']], capture_output=True, text=True, check=True).stdout
        rec = {'id': FLAGS['id'], 'world': w, 'cut': FLAGS['cut'], 'design': design, **({'look': look} if look else {}), 'style': ed['style_key'], 'model': FLAGS['model'], 'by': FLAGS.get('by', 'gpt-session'), 'date': datetime.date.today().isoformat(), 'ref': FLAGS.get('ref'), 'prompt': prompt}
    i, w, c, st = rec['id'], rec['world'], rec['cut'], rec['style']
    if c == 'main':   # 어느 안인지 모르면 올리지 않는다 — 넘겨짚으면 뒤의 컷이 다른 사람으로 지어진다
        rec['design'] = rec.get('design') or FLAGS.get('design'); assert rec['design'] in ('ours1', 'ours2', 'gpt1', 'gpt2'), '대표가 어느 안인지 기록에 없다 — --design ours1 | ours2 를 준다'
        assert not rec['design'].startswith('gpt') or rec.get('look'), 'GPT 설계인데 채운 칸(look)이 기록에 없다'
    if c.startswith('casual'): assert re.fullmatch(r'casual\d+', c), '일상컷 이름은 casual<번호>'
    assert i in ids, '모르는 인물 열쇠 ' + i; assert st in keys, '모르는 화풍 열쇠 ' + st; assert c in ('main', 'ability', 'ultimate') or c.startswith('casual'), '모르는 컷 ' + c
    name = f'{i}_{w}_{st}_{c}.webp'; dst = os.path.join(IMG, 'img', name)
    if os.path.exists(dst):
        if not replace: sys.exit(name + ' 이미 있다 — 바꾸려면 --replace')
        rp = os.path.join(IMG, 'records', 'replacement.json'); log = json.load(open(rp, encoding='utf-8')) if os.path.exists(rp) else []
        log.append({'file': name, 'old_sha256': hashlib.sha256(open(dst, 'rb').read()).hexdigest(), 'date': datetime.date.today().isoformat()})
        json.dump(log, open(rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    im = Image.open(png).convert('RGB'); os.makedirs(os.path.join(IMG, 'img', 'thumb'), exist_ok=True)
    im.save(dst, 'WEBP', quality=90, method=6); t = im.copy(); t.thumbnail((341, 512)); t.save(os.path.join(IMG, 'img', 'thumb', name), 'WEBP', quality=82, method=6)
    rd = os.path.join(IMG, 'records', i); os.makedirs(rd, exist_ok=True)
    rec.update({'file': name, 'sha256': hashlib.sha256(open(dst, 'rb').read()).hexdigest(), 'registered': datetime.date.today().isoformat()})
    json.dump(rec, open(os.path.join(rd, f'{w}-{c}.{st}-ui.json' if c.startswith('casual') else f'{w}-{c}.{st}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)   # 일상컷 기록은 -ui.json(계획기가 읽는 꼴)
    R['img'].setdefault(i, {}).setdefault(w, {}).setdefault(st, {})[c] = name
    if c == 'main':   # 고른 안 — 화풍마다 따로(2026-12-22). 그 화풍의 능력 · 궁극기 · 일상컷이 이 안으로 지어진다
        R.setdefault('picked', {}).setdefault(i, {}).setdefault(w, {})[st] = {'design': rec['design'], **({'look': rec['look']} if rec.get('look') else {}), **({'signs': {'head': FLAGS['head'], 'worn': FLAGS['worn']}} if FLAGS.get('head') and FLAGS.get('worn') else {}), **({'ko': FLAGS['ko']} if FLAGS.get('ko') and rec['design'].startswith('gpt') else {})}   # ko — 도감 「모습」 에 뜰 한국어 한 줄(GPT 설계만, 우리 안은 설계표에 있다) · signs — GPT 설계의 머리 장식 · 입는 장비 이름(일상컷 표지 줄이 쓴다)
    print('등록', name, os.path.getsize(dst) // 1024, 'KB')
json.dump(R, open(os.path.join(ROOT, 'data', 'img.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(os.path.join(ROOT, 'data', 'img.json'), 'a').write('\n')
subprocess.run(['node', os.path.join(ROOT, 'tools', 'cut-info.cjs')], check=False)   # 도감 크게 보기의 일상컷 한 줄(data/cut-info.json) — 등록부와 같이 커밋한다
