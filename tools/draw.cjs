#!/usr/bin/env node
/* 그림 그리기(OpenAI 그림 API) — 그리기는 사용자가 인물 · 세계 · 컷 · 장 수를 말했을 때만(크레딧).
   node tools/draw.cjs <인물 열쇠> <fantasy|mecha> <main|ability|ultimate> --out <폴더> [--model 26|25] [--design ours1|ours2] [--ref <대표 그림>] [--n 1]
   안은 그 화풍에서 고른 것(data/img.json picked — 없으면 기본 화풍의 것, 그것도 없으면 1안). 대표는 --design 으로 1안 · 2안을 고를 수 있다. 기록에 안(design · look)이 남아 등록 때 화풍별로 저장된다.
   대표(main)를 다시 그릴 때 --ref 로 앞 대표를 주면 같은 사람으로 그린다.
   기본 모델은 data/style.json models.default(2.6). ability · ultimate 는 대표 그림이 참고 그림 — --ref 가 없으면 --out 폴더의 같은 판 대표(png), 그것도 없으면 그림 저장소에 등록된 대표.
   그림(png)과 기록(json — 지시문 · 모델 · 화풍 열쇠 · 컷)을 --out 에 쓴다. 올리기 · 등록은 tools/register.py.
   열쇠는 환경 변수 OPENAI_API_KEY 로만(찍지 않는다). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), P = require('./prompt.cjs');
const ROOT = path.join(__dirname, '..'), ST = require(path.join(ROOT, 'data', 'style.json'));
const [id, world, cut, ...rest] = process.argv.slice(2), opt = {};
for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];
if (!id || !world || !cut || !opt.out) { console.error(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 7).join('\n')); process.exit(2); }
const M = ST.models[opt.model || ST.models.default]; if (!M || !M.model) { console.error('모르는 모델 판: ' + opt.model); process.exit(2); }
const name = n => `${id}_${world}_${M.style_key}_${cut}` + (n > 1 ? '.' + n : ''), out = path.resolve(opt.out);
function refOf() {
  if (cut === 'main') return opt.ref && fs.existsSync(opt.ref) ? opt.ref : null;   /* 대표를 다시 그릴 때 — 앞 대표를 참고 그림으로 주면 같은 사람으로 */
  const c = [opt.ref, path.join(out, `${id}_${world}_${M.style_key}_main.png`), path.join(ROOT, '..', 'anagram-chronicle-img', 'img', `${id}_${world}_${M.style_key}_main.webp`)].filter(Boolean).find(f => fs.existsSync(f));
  if (!c) { console.error('참고 그림(대표)이 없다 — 먼저 main 을 그리거나 --ref 로 준다'); process.exit(2); }
  return c;
}
(async () => {
  if (!process.env.OPENAI_API_KEY) { console.error('OPENAI_API_KEY 가 없다'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const ref = refOf(), N = Number(opt.n || 1);
  if (opt.design && cut !== 'main') { console.error('--design 은 대표(main)에만 — 능력 · 궁극기는 고른 대표의 안으로 짓는다'); process.exit(2); }
  const want = { design: opt.design, style: M.style_key }, got = P.lookOf(id, world, want.design, want.style), pk = got.design.startsWith('gpt') ? { design: got.design, look: Object.fromEntries(P.SLOTS.map(k => [k, got.L[k]])) } : { design: got.design };
  const prompt = P.build(id, world, cut, want).replace(/\n\n1\. STYLE/, (cut === 'main' && ref ? '\nThe attached image shows this same woman. Keep her exactly: the same face, hair, ears and other marks of her people, the same costume, colours and signature gear; redraw the scene as written below.' : '') + '\n\n1. STYLE');
  for (let n = 1; n <= N; n++) {
    const file = path.join(out, name(n) + '.png'); if (fs.existsSync(file)) { console.log(name(n), '이미 있음'); continue; }
    for (let t = 1; t <= 3; t++) { const t0 = Date.now();
      try { let r;
        if (ref) { const fd = new FormData(); for (const [k, v] of Object.entries({ model: M.model, prompt, size: '1024x1536', quality: 'medium', n: '1' })) fd.append(k, v);
          fd.append('image[]', new Blob([fs.readFileSync(ref)], { type: /\.webp$/.test(ref) ? 'image/webp' : 'image/png' }), path.basename(ref));
          r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY }, body: fd }); }
        else r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: M.model, prompt, size: '1024x1536', quality: 'medium', n: 1 }) });
        const x = await r.text(); let J = null; try { J = JSON.parse(x); } catch (e) {}
        if (!r.ok) throw new Error((J && J.error && J.error.message) || x.slice(0, 300));
        fs.writeFileSync(file, Buffer.from(J.data[0].b64_json, 'base64'));
        fs.writeFileSync(file.replace(/\.png$/, '.json'), JSON.stringify({ id, world, cut, ...pk, style: M.style_key, model: M.model, date: new Date().toISOString().slice(0, 10), tries: t, ref: ref ? path.basename(ref) : null, prompt }, null, 1) + '\n');
        console.log(name(n), M.model, Math.round((Date.now() - t0) / 1000) + '초'); break;
      } catch (e) { console.log(name(n), '실패', t, String(e.message).slice(0, 200)); }
    }
  }
})();
