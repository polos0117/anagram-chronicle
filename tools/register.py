#!/usr/bin/env python3
"""그림 등록 — tools/draw.cjs 가 그린 그림(png + 기록 json)을 그림 저장소에 넣고 등록부(data/img.json)에 적는다.
python3 tools/register.py <그림.png> [<그림.png> …] [--replace]
python3 tools/register.py <그림.png> --id <인물 열쇠> --cut <main|ability|ultimate> --model <그린 모델> [--by gpt-session] [--ref <참고로 붙인 대표 파일 이름>] [--edition 26|25]
  — 기록(json)이 옆에 없는 그림(GPT 세션이 그린 것)은 깃발로. 지시문은 지금 설계표에서 짓는다(그린 글과 같아야 한다 — 묶음을 지은 뒤 설계표가 바뀌었으면 다시 짓고 그 글로 그렸는지 본다).
- 그림 저장소(../anagram-chronicle-img): img/<이름>.webp · img/thumb/<이름>.webp · records/<인물 열쇠>/<세계>-<컷>.<화풍 열쇠>.json
- 이름은 기록에서: <인물 열쇠>_<세계>_<화풍 열쇠>_<컷>(2.6 은 kr_game_gloss, 2.5 는 kr_game_gloss_25 — 두 판이 나란히 등록된다).
- 이미 있는 그림은 덮지 않는다(--replace 일 때만, 앞 그림의 sha256 을 records/replacement.json 에 남긴다).
올리기(커밋 · 푸시)는 따로 한다 — 두 저장소 모두."""
import sys, os, json, hashlib, datetime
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
    if os.path.exists(side): rec = json.load(open(side, encoding='utf-8'))
    else:   # 기록이 없는 그림(GPT 세션 등 손으로 그린 것) — 깃발로 적고 지시문은 지금 설계표에서 짓는다
        for k in ('id', 'cut', 'model'): assert FLAGS.get(k), '기록(json)이 없는 그림은 --id · --cut · --model 이 있어야 한다'
        ed = S['models'][FLAGS.get('edition') or S['models']['default']]; w = FLAGS.get('world', 'fantasy')
        prompt = subprocess.run(['node', os.path.join(ROOT, 'tools', 'prompt.cjs'), FLAGS['id'], w, FLAGS['cut']], capture_output=True, text=True, check=True).stdout
        rec = {'id': FLAGS['id'], 'world': w, 'cut': FLAGS['cut'], 'style': ed['style_key'], 'model': FLAGS['model'], 'by': FLAGS.get('by', 'gpt-session'), 'date': datetime.date.today().isoformat(), 'ref': FLAGS.get('ref'), 'prompt': prompt}
    i, w, c, st = rec['id'], rec['world'], rec['cut'], rec['style']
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
    json.dump(rec, open(os.path.join(rd, f'{w}-{c}.{st}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    R['img'].setdefault(i, {}).setdefault(w, {}).setdefault(st, {})[c] = name
    print('등록', name, os.path.getsize(dst) // 1024, 'KB')
json.dump(R, open(os.path.join(ROOT, 'data', 'img.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(os.path.join(ROOT, 'data', 'img.json'), 'a').write('\n')
