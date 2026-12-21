/* 아나그램 크로니클 일상컷 조립기(2026-12-21 — 신수 공방 lib/prompt-casual-bestiary.js 를 이 저장소 꼴로 옮김. 사용자 「일상컷은 기존 다른 공방처럼 여러장 따로 그리는걸로」 → 「일상컷 진행해줘」).
   한 인물 × 한 세계(fantasy · mecha — 사용자가 고른 대표 그림이 등록된 세계만)의 일상컷 장면 칸 → 영어 지시문 한 편.
   - 트리: 공용 모듈(lib/casual-tree.js · lib/casual-tree-v2.js — 화풍공방 shared 사본)에 이 저장소 장소를 붙인 것(atelierTree) — data/anagram-casual.json 의
     인물 장소 ow_<열쇠>_<세계>_<k>(그 인물 · 그 세계만 — 본적 땅 · 세력 도읍 · 가문의 곳) · 밤거리 ul_<k> · 꿈 dr_<k> · 세계 목록 wd_<세계>_<k>(그 세계만).
     장소마다 base(트리 장소)의 특징 · 자세 추천 · 소품을 빌리고(별칭), 특징 b_hide(사람 사이에 숨기) · b_gear(무기 손질)를 더한다. 인물 사건은 types: [열쇠] 로 붙인다
     (사건 places 의 「@k」 는 그 사건 세계의 그 인물 장소 ow_<열쇠>_<세계>_<k>).
   - 지시문 줄 차례(신수 공방 그대로): 참고 그림 줄(고른 대표 그림) · Output · Face · Style · beauty · World(+guard) · 장면 줄 · Framing · 장비 내려놓기 ·
     표지 줄(lib/casual-text.js SIGN — 몸 특징 · 머리 장식 · 무기 장신구 · 입는 장비 · 숨기 · 무기 손질) · Light · 끝 줄 · Avoid.
   - 표지 규칙: 두 세계 모두 종족 표지(BODY 줄)가 늘 남는다(숨기 컷만 가리고 작은 티 하나 — 신수 공방 전승 세계와 같다). 인간은 BODY 줄 대신 「몸은 사람」 줄.
     그 위에 신수 공방 다섯 세계처럼 머리 장식은 작은 머리 소품 하나, 무기는 장신구 하나(자리 scene.charm), 입는 장비는 scene.worn 인 컷만,
     무기 손질 컷(once_groups.gear_care)은 진짜 무기 · 90번 컷(scene.own)은 장비 일부.
   node 전용(표는 lib/casual-card.js 가 읽는다) — 도감 화면에 일상컷을 보이는 것은 다음 일. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    require('./casual-tree.js'); require('./casual-tree-v2.js');
    module.exports = factory(require('./casual-card.js'), require('./casual-text.js'), globalThis.AtelierCasualTree, globalThis.AtelierCasualTreeV2);
  } else root.PromptCasualAnagram = factory(root.CasualCardAnagram, root.AtelierCasualText, root.AtelierCasualTree, root.AtelierCasualTreeV2);
})(typeof self !== 'undefined' ? self : this, function (PB, T, C1, C) {
  'use strict';
  /* 화풍 — 기본은 지금 판(style.json models 기본 — kr_game_gloss). ANAGRAM_STYLE=kr_game_gloss_25 면 2.5 판 대표 그림 · 이름으로 짠다(lib/casual-card.js) */
  var STYLE = PB.STYLE, WORLDS = PB.WORLDS, CL = T.CASUAL, SIGN = T.SIGN;
  var CHARM_SPOTS = ['neck', 'ear', 'wrist', 'bag', 'belt'];

  function fitO(t, sc, en) { var M = C; return M && M.fitOutfit && sc && !sc.own && !/^gcm?_/.test(String(sc.item || '')) ? M.fitOutfit(t, sc.frame, en) : en; }   /* 직업컷 · 코스프레 옷 글은 원문 그대로 */   /* 발이 안 보이는 구도면 신발 조각을 뺀다(2026-12-15 지시문 검토 — 공용 fitOutfit) */
  function fill(t, m) { return String(t).replace(/\{(\w+)\}/g, function (_, k) { return m[k] != null ? m[k] : ''; }); }
  function trim(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function noDot(s) { return trim(s).replace(/[.;:]+$/, ''); }
  function end(s) { s = trim(s); return !s || /[.!?]$/.test(s) ? s : s + '.'; }
  function byKey(list, k) { return (list || []).filter(function (r) { return r.key === k; })[0] || null; }
  function escRe(x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  /* 표지 글의 앞 덩이 — 「 — 」 · 「;」 에서 자르고, 그래도 스물넷 낱말이 넘으면 여섯째 낱말 뒤 첫 쉼표에서(2026-12-05 — 쉼표에서 바로 자르니 「a crown of tall」 처럼 끊겼다) */
  function firstChunk(s) {
    var t = String(s || '').split(/\s[—–]\s|;\s/)[0], w = t.split(/\s+/);
    if (w.length > 24) { var i = t.indexOf(', ', w.slice(0, 6).join(' ').length); if (i > 0) t = t.slice(0, i); }
    return noDot(t);
  }
  function quoted(v) { return trim(v).replace(/"/g, "'"); }

  /* ── 장소 줄 색인 — 트리 열쇠 → { key, group, era, world?, creature?, row } ── */
  var IDX = typeof WeakMap === 'function' ? new WeakMap() : null;
  function placeIndex(BC) {
    if (IDX && IDX.has(BC)) return IDX.get(BC);
    var out = {}, P = (BC && BC.places) || {};
    function add(k, group, era, row, extra) { out[k] = Object.assign({ key: k, group: group, era: era, row: row }, extra || {}); }
    Object.keys((BC && BC.characters) || {}).forEach(function (ck) { var ws = (BC.characters[ck] || {}).worlds || {};
      Object.keys(ws).forEach(function (w) { ((ws[w] || {}).places || []).forEach(function (r) { add(ownKey(ck, w, r.key), 'own', 'world', r, { creature: ck, world: w }); }); }); });
    (P.urban_legend || []).forEach(function (r) { add('ul_' + r.key, 'urban_legend', 'now', r); });
    (P.dream || []).forEach(function (r) { add('dr_' + r.key, 'dream', 'dream', r); });
    Object.keys(P.world || {}).forEach(function (w) { (P.world[w] || []).forEach(function (r) { add('wd_' + w + '_' + r.key, 'world', 'world', r, { world: w }); }); });
    if (IDX) IDX.set(BC, out);
    return out;
  }
  function ownKey(ck, w, k) { return 'ow_' + ck + '_' + w + '_' + k; }
  function placeRow(BC, key) { return placeIndex(BC)[key] || null; }
  /* 숨기 컷을 받는 곳 — 장소 줄 hide, 또는 hide.general_groups 갈래의 일반 장소 */
  function hideOk(BC, t, key) {
    var pr = placeRow(BC, key); if (pr) return !!pr.row.hide;
    var p = C.place(t, key), H = BC.hide || {}; return !!p && (H.general_groups || []).indexOf(p.group) >= 0 && (H.never || []).indexOf(key) < 0;
  }

  /* ── 트리 — 공용 트리 + 이 공방 장소 · 인물 사건(같은 입력이면 한 번만) ── */
  var MEMO = typeof WeakMap === 'function' ? new WeakMap() : null;
  function atelierTree(tree2, tree, BC, D) {
    if (!tree2 || !BC) return tree2;
    var hit = MEMO && MEMO.get(tree2);
    if (hit && hit.BC === BC && hit.tree === tree && hit.D === D) return hit.t;
    var t = JSON.parse(JSON.stringify(tree2)), alias = {}, idx = placeIndex(BC);
    var base = function (k) { return ((tree && tree.places) || []).concat(t.extra_places || []).filter(function (p) { return p.key === k; })[0]; };
    t.extra_places = t.extra_places || []; t.place_lands = t.place_lands || {}; t.events = t.events || [];
    Object.keys(idx).forEach(function (k) {
      var x = idx[k], r = x.row, b = base(r.base);
      if (!b) throw new Error('anagram-casual ' + k + ': base ' + r.base + ' is not a tree place');
      var row = { key: k, group: b.group, ko: r.ko, en: r.en, eras: ['now'], anagram: { group: x.group, era: x.era } };
      if (x.world) row.worlds_only = [x.world];
      t.extra_places.push(row);
      var f = (t.places[r.base] || []).filter(function (z) { return z !== 'wfeat'; });   /* 세계 특징 장소 무게(계획기 ZG)는 원래 자리만 */
      if (r.hide) f.push('b_hide'); if (r.gear) f.push('b_gear');
      t.places[k] = f;
      if (x.creature) t.place_lands[k] = [x.creature];
      else if (r.characters) t.place_lands[k] = r.characters.slice();   /* 세계 목록 · 밤거리 장소를 몇 인물에게만 줄 때 */
      (alias[r.base] = alias[r.base] || []).push(k);
    });
    (function walk(o) {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (!o || typeof o !== 'object') return;
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (k === 'places' && Array.isArray(v)) v.slice().forEach(function (x) { (alias[x] || []).forEach(function (a) { if (v.indexOf(a) < 0) v.push(a); }); });
        else walk(v);
      });
    })(Object.assign({}, t, { places: null, extra_places: null }));
    Object.keys(BC.characters || {}).forEach(function (ck) {
      /* 인물 사건 — types: [열쇠]. places 의 「@k」 는 사건 세계(worlds — 하나)의 그 인물 장소 */
      ((BC.characters[ck] || {}).events || []).forEach(function (e) {
        var ws = e.worlds || [], ps = (e.places || []).map(function (p) { return p.charAt(0) === '@' ? ownKey(ck, ws[0], p.slice(1)) : p; });
        t.events.push(Object.assign({}, e, { types: [ck], places: ps }));
      });
    });
    if (MEMO) MEMO.set(tree2, { BC: BC, tree: tree, D: D, t: t });
    return t;
  }

  /* 일반 장소의 그 세계 글 — 트리 장소 worlds, 없으면 이 공방 표 general_worlds(2026-12-13 사용자 「일상 컷 분배가 신수공방은 부족한 느낌이야. 배경이나 의상 등이 비슷한 장면이 많이」 —
     메카 · 솔라펑크엔 일반 장소 세계 글이 하나도 없어 World 줄 하나가 모든 배경을 같은 벽 · 빛으로 만들었다. 도시와 같이 쓰는 트리 표는 그대로 두고 여기에만) */
  function placeEn(p, world, BC) {
    var w = p && p.worlds && world && p.worlds[world], g = !w && p && world && BC && BC.general_worlds && BC.general_worlds[p.key];
    w = w || (g && g[world]);
    return w && w.en ? w.en : (p ? p.en : '');
  }
  /* 장소 세부 조각(2026-12-17 5단계 — 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」): 같은 장소가 뽑혀도 Place 줄이 늘 같은 한 문장이던 것을
     필수(core — 그 공간이 무엇인지) · 공간 구조(layouts — 하나) · 선택 요소(details — 둘이나 셋)로. 표 — 장소 줄 parts(세계 목록 · 도시괴담 · 꿈) · general_worlds.<장소>.<세계>.parts ·
     tree_parts.<장소>.<세계|*>(트리 글 — from 이 지금 글과 같을 때만). 고르기는 계획기(partize), 고른 조각은 장면 칸 placeParts 에 글 그대로 남아 지시문이 늘 같다. 조각이 없는 장소 · 칸이 없는 옛 컷은 지금 문장 그대로 */
  function placeParts(p, world, BC) {
    if (!p || !BC) return null;
    var pr = placeRow(BC, p.key); if (pr) return pr.row.parts || null;
    var w = p.worlds && world && p.worlds[world], g = !w && world && BC.general_worlds && BC.general_worlds[p.key] && BC.general_worlds[p.key][world];
    if (g) return g.parts || null;
    var tp = BC.tree_parts && BC.tree_parts[p.key], x = tp && tp[w ? world : '*'];
    return x && x.from === placeEn(p, world, BC) ? x : null;
  }
  function partsText(pp) {
    pp = pp || {};
    var d = [].concat((pp && pp.details) || []).map(trim).filter(Boolean), list = d.length > 1 ? d.slice(0, -1).join(', ') + ' and ' + d[d.length - 1] : d.join('');
    return trim(pp.core) + (trim(pp.layout) ? ', ' + trim(pp.layout) : '') + (list ? ' — ' + list : '');
  }
  function propWorld(props, key, world, own) { if (own && own[key]) return trim(own[key]); var p = ((props && props.props) || {})[key]; return p && p.worlds && p.worlds[world] ? trim(p.worlds[world].en) : ''; }
  /* 세계 결(신수 공방 2026-12-05 사용자 「같은 수영복이나 일상복이라도 차이가 나게」) — data/world-props.json clothes: 세계(fantasy · mecha)마다
     바탕 글 · 옷 갈래 묶음별 그 세계판 · 꾸밈(컷마다 둘, 계획의 wtouch) · 무늬 · 데니어 줄 nylon 자리. 옷 모양 · 가림 · 노출은 Outfit 줄 그대로 */
  var FULL_FRAMES = ['full_body', 'three_quarter', 'environmental'];
  function styleKey(world) { return world; }
  function styleRow(props, key) { var r = key && (((props || {}).clothes) || {})[key]; return r && r.en ? r : null; }
  function famGroup(props, fam) { var g = (((props || {}).clothes) || {}).family_groups || {}; for (var k in g) if ((g[k] || []).indexOf(fam) >= 0) return k; return ''; }
  function touchOk(tc, sc) { return !(tc.kind === 'hair' && trim(sc.hair)) && !(tc.kind === 'shoes' && !sc.sfree && FULL_FRAMES.indexOf(trim(sc.frame)) < 0) && !(tc.not_times && sc.time && tc.not_times.indexOf(sc.time) >= 0); }   /* not_times — 밤에 해 가리개 모자 같은 것 */
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  /* 꾸밈 둘 — 계획이 정한 wtouch, 없으면(옛 계획) 장면에서 정해지는 고정 고르기. 종류(장신구 · 머리 · 화장 · 신발 · 가방)가 겹치지 않게 */
  function touchesOf(ws, sc) {
    var all = (ws && ws.touches) || [], ok = all.filter(function (tc) { return touchOk(tc, sc); });
    if (Array.isArray(sc.wtouch) && sc.wtouch.length) return sc.wtouch.map(function (k) { return byKey(all, k); }).filter(Boolean);
    var h = hashStr([sc.place, sc.item, sc.ofam, sc.frame, sc.placeText, sc.gfree].join('|')), out = [], kinds = [];
    for (var i = 0; i < ok.length && out.length < 2; i++) { var tc = ok[(h + i * 7) % ok.length]; if (kinds.indexOf(tc.kind) < 0 && out.indexOf(tc) < 0) { out.push(tc); kinds.push(tc.kind); } }
    return out;
  }
  function worldStyleLine(SH, ws, group, touches, free) {
    var g = group && (ws.groups || {})[group], tx = touches.map(function (x) { return x.en; }).join(' and ') || 'one small accessory of her world';
    if (free) return fill(SH.worldStyleFree, { base: ws.en, group: g ? fill(SH.worldStyleFreeGroup, { group: noDot(g.en) }) : '', touches: tx, prints: noDot(ws.prints) });
    return fill(SH.worldStyle, { base: ws.en, group: g ? fill(SH.worldStyleGroup, { group: noDot(g.en) }) : '', touches: tx, prints: noDot(ws.prints) });
  }
  var EV_CLOSED = /\beyes (?:half |gently |softly )?(?:closed|shut)\b|\beyes squeezed shut\b|\bcloses? her eyes\b|\basleep\b|\bdozing\b|\bdozes\b/i;   /* 사건 글이 눈을 감게 하면 사건 시선 줄도 감은 눈(2026-12-15 지시문 검토 I245 · I432) */
  function eventOf(t, sc, props, world, own) {
    if (!sc || !sc.event || sc.sfree || !C || !C.eventRowOf) return null;
    var r = C.eventRowOf(t, sc.event); if (!r) return null;
    if (r.template && r.prop) {
      var tp = byKey(((t && t.v2) || t || {}).event_templates, r.template), pw = noDot(String(propWorld(props, r.prop, world, own) || '').split(' — ')[0].split(/,\s/)[0]);   /* 첫 쉼표 앞까지(2026-12-15 검토 C433 — 「…, its brim edge glowing faintly with both hands」) */
      if (tp && pw) {
        var noun = pw.replace(/^(a|an|the)\s+/i, ''), f = function (x) { return String(x).replace(/\{her\}/g, 'her ' + noun).replace(/\{her_gift\}/g, pw); };
        r = Object.assign({}, r, { en: f(tp.en), world: tp.world ? f(tp.world) : '' });
      }
    }
    return r;
  }
  function colorFixed(en) { return !!(CL.colorFixed && new RegExp(CL.colorFixed, 'i').test(en || '')); }
  function denierFits(en) { return !!(CL.denierFit && new RegExp(CL.denierFit, 'i').test(en || '') && !(CL.denierSkip && new RegExp(CL.denierSkip, 'i').test(en || ''))); }
  function situsFor(en) { return (CL.situations || []).filter(function (s) { return new RegExp(s.fit || '.', 'i').test(en || '') && !(s.skip && new RegExp(s.skip, 'i').test(en || '')); }).map(function (s) { return s.key; }); }
  function situFits(key, en) { return situsFor(en).indexOf(key) >= 0; }
  /* 옷 색 줄(2026-12-07 여러 색 조합) — 묶음에 line 이 있으면 그 글, 없으면 colorLine. {color} 는 옛 묶음 · 무늬 = 묶음 en(그대로),
     shade 표가 있는 새 묶음(투톤 · 톤온톤 · 포인트 · 컬러 블록) = shade en — 묶음 en 을 넣으면 line 과 말이 겹친다(「in two clearly contrasting colours, two clearly contrasting colours such as …」).
     shade 는 계획(sc.shade, 계획기 shadeize)이 정한 것, 없으면 hash(신수|세계|번호) 로 하나 — 머리 갈래 · 그 세계 금지 낱말을 피하고(다 피하면 안 피함) 같은 입력이면 늘 같은 글 */
  var HUE_RE = { white: 'white|ivory|cream|pearl|foam|bone|snow|bleached|alabaster|platinum', black: 'black|graphite|charcoal|jet|ink|onyx|obsidian|raven|ebony',
    grey: 'grey|gray|ash|slate|soot|smoke|smoky|silver|gunmetal|steel', red: 'red|vermilion|crimson|scarlet|garnet|carnelian|oxblood|wine|burgundy|cinnabar|ruby|maroon|claret|auburn',
    orange: 'orange|flame|amber|terracotta|rust|persimmon|coral|apricot|tangerine|copper|sunset', yellow: 'yellow|saffron|honey|ochre|mustard|lemon|citrine|blonde|gold|golden',
    brown: 'brown|tan|khaki|beige|sand|tawny|umber|chestnut|sepia|camel|taupe|bronze', green: 'green|jade|emerald|sage|spruce|moss|leaf|olive|pine|verdant|forest|malachite|celadon|mint',
    teal: 'teal|aqua|aquamarine|turquoise|cyan|seafoam', blue: 'blue|azure|sapphire|lapis|midnight|navy|cobalt|indigo|cerulean|ultramarine',
    purple: 'violet|lilac|lavender|plum|purple|amethyst|orchid|mauve', pink: 'pink|rose|magenta|blush|fuchsia|peony' };
  function huesOf(text) { var out = []; for (var h in HUE_RE) if (new RegExp('\\b(?:' + HUE_RE[h] + ')\\b', 'i').test(text || '')) out.push(h); return out; }
  /* 고른 대표 그림의 사람 — 등록부 picked 의 안(lib/casual-card.js 가 카드에 지어 둔 hair · colours · design). 등록부가 없으면 1안 */
  function lookOf(D, key, world) {
    var c = card(D, key), W = c && (c.worlds || {})[world];
    return W ? { design: W.design, makeup: '', hair: W.hair || '' } : { design: 'ours1', makeup: '', hair: '' };
  }
  /* 세계컷 색 — 고른 대표 그림의 색 글(우리 1안 · 2안 · GPT 설계 모두 색 글이 있다), 옷 · 빛 낱말을 덜어 색만 */
  function worldPalette(D, key, world) {
    var c = card(D, key), W = c && (c.worlds || {})[world];
    return W && W.colours ? colourOnly(noDot(W.colours)) : '';
  }
  /* 색 글에서 세계 옷 · 빛 낱말을 덜어 색만(「white and vermilion armour, black undersuit, with small gold sensor lights」 → 「white and vermilion, black, with small gold」) —
     일상옷에 갑옷 · 속슈트 · 빛이 따라오지 않게. 「light blue」 같은 색 이름의 light 는 둔다 */
  var COLOUR_NOUN = /\s+(?:(?:magic|holy|sensor|neon|LED|status|running|hard)\s+)?(?:armou?r|undersuit|bodysuit|plates?|cloth|leather|linen|silk|lacquer|enamel|shadows?|glow|lights?(?!\s+(?:blue|grey|gray|green|pink|brown|gold|purple|lilac|teal|cyan|yellow|tan|beige|coral|rose)))(?=[\s,.;]|$)/gi;
  function colourOnly(s) {
    return String(s || '').replace(/\s+[a-z]+-(?:magic|light)\b(?!-)/gi, '').replace(/\bglowing\s+/gi, '').replace(/\s+(?:runes?|fur|rime)\b/gi, '').replace(COLOUR_NOUN, '')
      .replace(/\s+(?:and\s+)?(?:warm|cool|soft|hot|small|faint|bright|pale)(?=\s*(?:[,;]|$))/gi, '')   /* 덜고 남은 꾸밈말(「and warm」) */
      .replace(/,?\s+with\s*(?=[,;]|$)/gi, '').replace(/\b(with|and) an? (?=[a-z-]+(?:[,;]|$))/gi, '$1 ').replace(/\s+accents? accents?/g, ' accents').replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').trim();
  }
  /* 그 세계 그 사람의 머리 갈래(고른 안의 머리 주색 글에서 — 「silver-lilac」 → grey · purple) */
  function hairHues(D, key, world) { return huesOf(lookOf(D, key, world).hair); }
  function shadeHues(x) { return x.hues || [x.hue]; }
  function shadeOk(x, hair) { return !shadeHues(x).some(function (h) { return (hair || []).indexOf(h) >= 0; }); }
  function shadesFor(col, hair, banRe) {
    var all = ((col && col.shades) || []).filter(function (x) { return !banRe || !banRe.test(x.en); }), ok = all.filter(function (x) { return shadeOk(x, hair); });
    return ok.length ? ok : all;
  }
  function autoShade(col, key, world, n, hair, banRe) { var pool = shadesFor(col, hair, banRe); return pool.length ? pool[hashStr(key + '|' + world + '|' + n) % pool.length] : null; }
  function colorText(col, sc, m) {
    if (!col.shades || !col.shades.length) return col.en;
    var sh = byKey(col.shades, sc.shade) || autoShade(col, m.key, m.world, m.n, m.hair, m.banRe);
    return sh ? sh.en : col.en;
  }
  function patWith(t, sc, color) { var p = C && C.patternText ? C.patternText(t, sc, sc.color || sc.ocolor) : ''; return p ? (/ with /.test(color || '') ? ' and ' : ' with ') + p : ''; }

  /* ── 카드 · 세계 ── */
  function card(D, key) { return PB.find(D, key); }
  function casualCard(c, world) { return { key: c.key, signature: [], signature_hold: [], land: c.key, world: world || '' }; }
  /* 일상컷을 짤 세계 — 사용자가 고른 대표 그림이 등록된 세계만(data/img.json img.<열쇠>.<세계>.<화풍>.main) */
  function refOf(img, key, world) { return (((((img && img.img) || {})[key] || {})[world] || {})[STYLE] || {}).main || ''; }
  function worldsOf(img, key) { return WORLDS.filter(function (w) { return !!refOf(img, key, w); }); }
  /* 그림 이름 — 세 컷과 같은 규칙(<열쇠>_<세계>_<화풍>_<컷>), 컷 = casual<N> */
  function casualFile(key, world, n) { return key + '_' + world + '_' + STYLE + '_casual' + n + '.webp'; }
  /* 금지 낱말 열쇠 — 그 세계(두 세계 모두 동아시아 표지 낱말을 막는다 — data/anagram-casual.json banned) */
  function banKey(BC, world) { return world; }
  function bannedList(BC, key) { return key ? (((BC || {}).banned || {})[key] || []) : []; }
  /* 거르는 낱말 — banned(Avoid 에 싣는다) + banned_filter(거르기만 — 동아시아 표지 · corset) */
  function bannedRe(BC, key) { var b = bannedList(BC, key).concat(key ? (((BC || {}).banned_filter || {})[key] || []) : []); return b.length ? new RegExp('\\b(?:' + b.map(escRe).join('|') + ')s?\\b', 'i') : null; }

  /* World 줄 — 장소 era · 세계 */
  /* 밤 시간대(times 의 night) — 세계 guard 다음에 night_en, 계절 · 날씨는 en_night(2026-12-06 솔라펑크 밤 컷에 「sunlit」 · 「strong sunlight」 이 붙던 것) */
  function isNight(BC, time) { var r = time && byKey((BC || {}).times, time); return !!(r && r.night); }
  function worldLine(BC, D, c, world, placeKey, time) {
    var L = (BC || {}).world_lines || {}, pr = placeKey ? placeRow(BC, placeKey) : null, era = pr ? pr.era : 'now';
    var w = (L.worlds || {})[world] || {};
    return fill(era === 'dream' ? L.dream : L.line, { world: noDot(w.en) }) + (w.guard_en ? '\n' + trim(w.guard_en) : '') + (w.night_en && era !== 'dream' && isNight(BC, time) ? ' ' + trim(w.night_en) : '');
  }

  /* ── 표지 줄 ── */
  function isCosplay(t, sc) { var f = C && sc && C.family(t, sc.ofam); return !!(f && f.cosplay); }
  function gearCare(t, sc) { var g = ((t && t.v2 && t.v2.once_groups) || {}).gear_care; return !!(g && sc && (g.uses || []).indexOf(sc.use) >= 0); }
  function charmForm(sc) { return SIGN.forms[sc && sc.charm] || SIGN.forms.neck; }
  function signLines(BC, c, world, t, sc) {
    var W = (c.worlds || {})[world] || {}, B = (((BC.characters || {})[c.key] || {}).worlds || {})[world] || {}, out = [], cos = isCosplay(t, sc), H = BC.hide || {};
    /* 몸 특징 — 두 세계 모두(신수 공방 전승 세계 규칙). 숨기 컷은 가리고 작은 티 하나. 인간은 없음(「몸은 사람」 줄이 따로) */
    if (!c.human && W.traits) {
      var hd = B.hide || {};
      if (sc.hide && !cos) out.push(fill(H.traits, { conceal: noDot(hd.conceal), label: noDot(W.traits_label).toLowerCase(), giveaway: noDot(hd.giveaway) }));
      else out.push(end(fill(SIGN.traits, { label: noDot(W.traits_label).toLowerCase(), traits: noDot(W.traits) })));
    }
    if (cos) { out.push(SIGN.cosplay); return out; }
    out.push(W.head ? fill(SIGN.head, { head: firstChunk(W.head) }) : SIGN.headAny);   /* 이름이 없는 안(GPT 설계 — picked.signs 없음)은 참고 그림의 것으로만(2026-12-21 검수) */
    if (gearCare(t, sc)) out.push(fill(SIGN.gear, { weapon: noDot(W.weapon) }));
    /* 인물 사건이 무기를 쓰면(events[].weapon) — own: 제 무기 하나를 그 사건대로(장신구 없음) · item: 사건 속 물건만 예외(2026-12-21 검수 — 「무기 없음」 줄과 부딪혔다) */
    else {
      var evw = sc.event && !sc.sfree ? (((BC.characters || {})[c.key] || {}).events || []).filter(function (e) { return e.key === sc.event; })[0] : null, wk = (evw && evw.weapon) || '';
      if (wk === 'own') out.push(fill(SIGN.weaponOwn, { weapon: noDot(W.weapon) }));
      else out.push(fill(SIGN.charm, { weapon: firstChunk(W.weapon), form: charmForm(sc) }) + (wk === 'item' ? SIGN.weaponItem : ''));
    }
    if (sc.worn) out.push(W.worn ? fill(SIGN.worn, { worn: firstChunk(W.worn) }) : SIGN.wornAny);
    if (sc.own) out.push(SIGN.own);
    if (sc.hide && (c.human || !W.traits)) out.push(H.world);
    return out;
  }

  /* ── 장면 줄(도시 casualDetailsV2 를 옮김 — 기질 · 생활 장면표 대신 이 공방 장소 줄 · 계절 · 날씨) ── */
  var EVENT_CLOSE = ['face_close', 'chest_up', 'waist_up'];
  var KIDS_TEXT = /\b(kindergarten|daycare|day-care|nursery room|playground|toy (?:shop|store)|children's|school ?yard|kids'? (?:zone|corner|room|club|area))\b/i;
  function kidsPlace(t, sc) { return !!(sc && sc.place && C.placeHas(t, sc.place).indexOf('k_kids') >= 0); }
  function kidsEvent(t, sc) { var r = sc && sc.event && !sc.sfree && C.eventRowOf ? C.eventRowOf(t, sc.event) : null; return !!(r && r.kids); }
  function kidsLines(t, sc) { var K = (t.v2 && t.v2.kids_place) || {}, ev = kidsEvent(t, sc), own = !!(sc && sc.placeText && KIDS_TEXT.test(sc.placeText)); return ev ? [K.cover].filter(Boolean) : kidsPlace(t, sc) ? [K.people, K.cover].filter(Boolean) : own ? [K.people_own || K.people].filter(Boolean) : []; }
  function kidsScene(t, sc) { return kidsPlace(t, sc) || kidsEvent(t, sc) ? Object.assign({}, sc, { axes: Object.assign({}, sc.axes || {}, { skin_exposure: 'low' }), situ: '', denier: '' }) : sc; }
  var EXPR_GAZE = [[/,?\s*gaze slightly to the side/, ''], [/\bdirect (\w+) gaze\b/, '$1 eyes'], [/\bhard forward gaze\b/, 'hard eyes'],
    [/\bsoft distant gaze past the camera\b/, 'soft distant eyes'], [/\bsoft distant eyes looking just beside the camera at her own eye level\b/, 'soft distant eyes'], [/\bgaze softened and directed slightly upward or away\b/, 'softened eyes'],
    [/\bgaze direct and unwarm\b/, 'eyes unwarm'], [/ fixed on one point/, ''], [/ looking away/, ''], [/,?\s*eyes off camera/, ''], [/\bgaze angled down and away,\s*/, '']];
  function exprNoGaze(text) { return EXPR_GAZE.reduce(function (s, r) { return s.replace(r[0], r[1]); }, String(text || '')); }
  function oftenLine(F, keys) {
    var M = F.often && F.oftenMotifs || [], names = [].concat(keys || []).map(function (k) { var m = byKey(M, k); return m && m.en; }).filter(Boolean);
    while (names.length) { var l = fill(F.often, { often: names.join(', ') }); if (l.split(/\s+/).length <= 25) return l; names.pop(); }
    return '';
  }
  function freeDesignLines(sc, t, m) {
    var F = T.FREE_DESIGN, recent = (sc.recent || []).map(trim).filter(Boolean);
    var out = [F.head, fill(F.recent, { recent: recent.join('; ') || F.recentNone })], often = oftenLine(F, sc.often);
    if (often) out.push(often);
    var kd = sc.evkind && F.event ? byKey(((t && t.v2) || {}).event_kinds, sc.evkind) : null; if (kd) out.push(fill(F.event, { kind: kd.en }));
    if (kd && F.eventDistance) out.push(F.eventDistance);
    out = out.concat(F.lines);
    if (sc.gfree) {
      var fam = C.family(t, sc.gfree), si = byKey(CL.situations, sc.gsitu);
      out.push(fill(F.family, { family: (F.familyNames || {})[sc.gfree] || trim(fam && fam.en) || sc.gfree }));
      var gn = sc.gnot && C.item(t, sc.gfree, sc.gnot); if (gn && F.familyNot) out.push(fill(F.familyNot, { item: noDot(gn.en) }));
      if (sc.gsitu === 'free' && F.situFree) out.push(F.situFree); else if (si) out.push(fill(F.situ, { situ: si.en }));
    }
    var tm = byKey((m || {}).times, sc.time); if (tm) out.push('Time of day (fixed): ' + noDot(tm.en) + ' — set your scene at this time.');
    if (m && m.ws) out.push(worldStyleLine(CL.short, m.ws, sc.gfree ? famGroup(m.props, sc.gfree) : '', touchesOf(m.ws, sc), true));
    out.push(sc.gfree ? F.outfit : F.outfitFree);
    return out;
  }
  function cosplayData(m, cos) { return cos && cos.source === 'anime' ? ((m || {}).anime || null) : ((m || {}).cosplay || null); }
  function cosplayChar(g, name) {
    if (!g) return null; if (!g.many) return g;
    var n = String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
    return (g.characters || []).filter(function (c) { return [c.name].concat(c.aka || []).some(function (a) { return String(a).trim().toLowerCase().replace(/\s+/g, ' ') === n; }); })[0] || null;
  }
  function cosplayModest(data, cos) { var g = data && cos && byKey(data.games, cos.game), ch = cosplayChar(g, cos && cos.character); return !!(ch && ch.modest); }
  function cosplayText(data, cos, itemRow) {
    cos = cos || {};
    var g = data && byKey(data.games, cos.game), cut = data && byKey(data.cuts, (itemRow && itemRow.cut) || cos.cut), X = (data && data.text) || {};
    if (!g || !cut) return itemRow ? trim(itemRow.en) : '';
    var chosen = cos.outfit && (!itemRow || cos.outfit.key === itemRow.key) ? cos.outfit : itemRow && itemRow.outfit;
    if (chosen && g.many && !trim(cos.character)) return fill(X.pick, { game: g.en, used: (cos.used || []).join(', ') || X.none, cut: 'cut as ' + chosen.en });
    if (chosen) return fill(X.variant, { character: g.many ? trim(cos.character) : g.character, game: g.en, outfit: chosen.en });
    var name = g.many ? trim(cos.character) : g.character, modest = cosplayModest(data, cos), cutEn = !modest && trim(cut.en_adult) ? cut.en_adult : cut.en;
    if (g.many && !name) return itemRow ? trim(itemRow.en) : '';
    if (modest && X.modest) return fill(X.modest, { character: name, game: g.en, outfit: g.outfit || '', cut: cutEn, modest: noDot(data.modest_text || '') });
    if (!g.many) return fill(X.fixed, { character: g.character, game: g.en, outfit: g.outfit, cut: cutEn });
    return fill(cos.round === 2 || !X.assigned ? X.again : X.assigned, { character: name, game: g.en, cut: cutEn });
  }
  function cosplaySignature(data, cos) {
    var g = data && cos && byKey(data.games, cos.game), name = g ? (g.many ? trim(cos.character) : g.character) : '';
    return fill(CL.cosplay.signature, { character: name || 'the character' });
  }

  /* 방향형 컷의 순간 글(2026-12-17 4단계) — 추천의 손 값 가운데 뜻이 있는 것(표 variety.staging.no_moment_hands 말고)을 어느 손인지 말하지 않는 글로.
     한 손 글은 「her own {side} 손 …」 → 「one 손 …」(둘째는 「her other 손 …」), 두 손 값(both)은 글 그대로, 좌우가 박힌 두 손 값은 표 moment_en. 소품(prop)은 PROP 줄 몫 */
  var ONE_PART = { fingertips: ['the fingertips of one hand', 'the fingertips of her other hand'], fingertip: ['one fingertip', 'a fingertip of her other hand'], 'index finger': ['one index finger', 'the index finger of her other hand'],
    finger: ['one finger', 'a finger of her other hand'], thumb: ['one thumb', 'the thumb of her other hand'], 'thumb and index finger': ['the thumb and index finger of one hand', 'the thumb and index finger of her other hand'] };
  function oneHand(en, second) {
    var x = /^her own \{side\} (thumb and index finger|index finger|fingertips|fingertip|finger|thumb|hand|arm|palm|forearm|elbow|wrist)\b/.exec(en);
    if (!x) return String(en).replace(/\s*\{side\}\s*/g, ' ');
    return (ONE_PART[x[1]] ? ONE_PART[x[1]][second ? 1 : 0] : (second ? 'her other ' : 'one ') + x[1]) + en.slice(x[0].length);
  }
  function stagingMoment(t, sc, bc) {
    var ST = ((bc || {}).variety || {}).staging || {}, no = ST.no_moment_hands || [], over = ST.moment_en || {}, out = [];
    (sc.right && sc.right === sc.left ? [sc.right] : [sc.right, sc.left]).forEach(function (k) {
      if (!k || k === 'prop' || no.indexOf(k) >= 0) return;
      var h = C.hand(t, k); if (!h) return;
      out.push(over[k] || (h.both ? h.en : oneHand(h.en, out.length > 0)));
    });
    return out;
  }
  function casualDetails(sc, t, m, ex) {
    if (sc.sfree) return freeDesignLines(sc, t, m);
    var out = [], f = C.frame(t, sc.frame), p = C.place(t, sc.place), fam = C.family(t, sc.ofam), it = C.item(t, sc.ofam, sc.item);
    var po = C.posture(t, sc.posture), su = C.support(t, sc.support), u = C.use(t, sc.use), pr = u && C.prop(t, u.prop);
    var body = byKey(t.v2.body, sc.body), head = byKey(t.v2.head, sc.head), cam = byKey(t.v2.camera, sc.camera), bl = C.backLook(t, sc);
    var gaze = byKey(t.v2.gaze, sc.gaze || (u && u.gaze) || ''), prow = p ? placeRow(m.bc, p.key) : null;
    if (trim(sc.placeText)) out.push('Place: ' + end(sc.placeText)); else if (p && sc.placeParts && trim(sc.placeParts.core)) out.push('Place: ' + end(partsText(sc.placeParts))); else if (p) out.push('Place: ' + end(placeEn(p, m.world, m.bc)));
    kidsLines(t, sc).forEach(function (l) { out.push(l); });
    if (prow && prow.row.around) out.push(fill(CL.life.around, { props: noDot(prow.row.around) }));
    var ev = eventOf(t, sc, m.props, m.world, m.ownProps);
    if (ev) out.push(fill(CL.event.line, { event: ev.en }));
    var hs = p ? (C.placeHas(t, p.key) || []) : [], indoor = prow ? !!prow.row.indoor : (hs.indexOf('indoor') >= 0 || hs.indexOf('timed') >= 0);
    var night = isNight(m.bc, sc.time), sn = byKey(m.seasons, sc.season), snEn = sn && (night && sn.en_night || sn.en);
    if (sn) out.push(indoor && CL.life.seasonIn ? fill(CL.life.seasonIn, { en: noDot(snEn.split(' — ')[0]) }) : fill(CL.life.season, { en: noDot(snEn) }));
    var cw = byKey(m.weathers, sc.cityWeather); if (cw) out.push(fill(CL.life.weather, { en: noDot(night && cw.en_night || cw.en) }));
    var X = C.extras(t, sc);
    var tm = byKey(m.times, sc.time); if (tm) out.push('Time of day: ' + noDot(tm.en) + (X.look ? '; ' + X.look : '') + '.');
    var hr = byKey(CL.hairs, sc.hair); if (hr) out.push('Hair: ' + hr.en + '.');
    if (X.light) out.push('Light direction: ' + X.light + '.');
    if (X.moment && !ev) out.push('Small moment: ' + X.moment + '.');
    var specs = (sc.ofeat || []).indexOf('glasses') >= 0 ? CL.glasses : '';
    var cos = fam && fam.cosplay, cdata = cos ? cosplayData(m, sc.cosplay) : null, cmodest = cos && cosplayModest(cdata, sc.cosplay);
    var oen = (cos && !trim(sc.outfit) ? cosplayText(cdata, sc.cosplay, it) : '') || trim(sc.outfit) || (it && it.en) || (fam && fam.en) || '';
    /* 세계컷 색 컷(sc.wcol) — 옷 색 묶음 · shade · 무늬 대신 세계 그림의 색 구성 한 줄(코스프레 · 옷 자유 · 색이 박힌 옷엔 없다) */
    var wcol = !!(sc.wcol && !cos && !sc.ofree && oen && !colorFixed(oen)), col = cos || wcol || colorFixed(oen) ? null : byKey(CL.colors, sc.color);
    var cen, dn = !cos && denierFits(oen) ? byKey(CL.deniers, sc.denier) : null, si = cos ? (!cmodest && it && situFits(sc.situ, it.en) ? byKey(CL.situations, sc.situ) : null) : situFits(sc.situ, oen) ? byKey(CL.situations, sc.situ) : null;
    if (sc.ofree && T.OUTFIT_FREE) out.push(T.OUTFIT_FREE + specs + '.');
    else if (oen) out.push('Outfit: ' + fitO(t, sc, oen) + (col ? fill(col.line || CL.colorLine, { color: (cen = colorText(col, sc, m)) + patWith(t, sc, cen) }) : '') + (dn ? fill(CL.denierLine, dn).replace(', denim and ', ' and ').replace(/-denier nylon\b/, m.ws && !cos && !sc.own && m.ws.hosiery ? '-denier ' + m.ws.hosiery : '$&') : '') + (C.styleText && C.styleText(t, sc) ? '; ' + C.styleText(t, sc) : '') + (si ? fill(CL.situLine, { en: (X.indoor && si.enIn) || si.en }) : '') + specs);
    if (wcol) out.push(m.palette ? fill(CL.short.worldColours, { palette: m.palette }) : CL.short.worldColoursImage);
    if (cos && !sc.ofree) out.push(cosplaySignature(cdata, sc.cosplay) + (C && C.farSignTail ? C.farSignTail(t, sc) : ''));   /* 뒤쪽 몸은 뒤에서 보이는 상징만(2026-12-15) */
    if (m.ws && !cos && !sc.own) out.push(worldStyleLine(CL.short, m.ws, sc.ofree ? '' : famGroup(m.props, sc.ofam), touchesOf(m.ws, sc), false));
    if (ev) { out.push(EVENT_CLOSE.indexOf(sc.frame) >= 0 && CL.event.actionClose ? CL.event.actionClose : CL.event.action); out.push(CL.event.gazeClosed && EV_CLOSED.test([ev.en, ev.world].join(' ')) ? CL.event.gazeClosed : CL.event.gaze); }
    /* 방향형 컷(sc.staging 'free', 2026-12-17 4단계) — 두 손 · 다리 · 받침 세부 줄 대신 MOMENT(손동작이 뜻인 추천 — 어느 손인지 말하지 않는다) · STAGING 한 줄.
       소품은 「무엇을 든다」 만(어느 손 · 「그것만 든다」 없음 — 사용자 「시키지 않은 소품 방지는 빼줘봐」). 사건 컷은 늘 고정형(ACTION 줄) */
    var stg = sc.staging === 'free' && !ev && CL.staging;
    if (po && !ev) out.push('POSTURE: ' + po.en + '.');
    if (su && su.en && !ev && !stg) out.push('SUPPORT: ' + su.en + '.');
    var bodyText = body && !(cam && cam.no_body && !body.far) && body.en + (body.profile_face && head && head.key === 'with_body' ? (gaze && gaze.key === 'camera' ? ', her face in profile too — only her eyes turn toward the camera' : ', her face in profile too, not turned toward the camera') : '')
      + (body.turned_face && head && head.key === 'with_body' ? ', ' + body.turned_face : '') + (X.side ? ', ' + X.side.body : '');
    var TT = C.turnText ? C.turnText(t, sc) : null;
    if (ev) { var lockText = C.backLock ? C.backLock(t, sc) : '';
      out.push('COMPOSITION: ' + [(f && f.en) || sc.frame, cam && cam.en].concat(X.comp.filter(function (x) { return x !== lockText; }), sc.frame === 'environmental' ? [CL.event.wide] : []).filter(Boolean).join('; ') + '.'); }
    else out.push('COMPOSITION: ' + [(f && f.en) || sc.frame, (TT && TT.body) || bodyText, TT ? TT.head : head && head.key !== 'with_body' && (bl ? bl.head : head.en), cam && cam.en].concat(X.comp, TT ? [TT.lock] : []).filter(Boolean).join('; ') + '.');
    var lens = C.lens(t, sc.frame);
    if (lens) out.push('Lens / perspective: ' + ((T.LENS_GUIDES[lens] || [])[1] || lens));
    var r = C.hand(t, sc.right), both = r && r.both && sc.right === sc.left;
    if (stg) { var mo = stagingMoment(t, sc, m.bc); if (mo.length) out.push('MOMENT: ' + mo.join('; ') + '.'); }
    if (ev || stg) { /* 사건 컷 — 손 · 소품 · 다리 · 시선은 사건이 정한다 · 방향형 컷 — 손 · 다리는 STAGING 줄이 모델에 맡긴다 */ }
    else if (both) out.push('BOTH HANDS: ' + r.en + '.');
    else ['right', 'left'].forEach(function (side) {
      var k = sc[side], h = C.hand(t, k), text;
      if (k === 'prop') text = fill(CL.handBusy, { side: side });
      else if (h) text = h.en.replace('{side}', side) + (h.elbow && sc.frame !== 'face_close' ? ', her elbow ' + h.elbow : '');
      if (text) out.push(side.toUpperCase() + ' HAND: ' + text + X.where(side) + '.');
    });
    if (bl && bl.arm && !both && !ev && !stg) out.push(bl.arm);
    if (u && pr && !ev) {
      var thing = pr.signature ? (trim(sc.ownProp) || 'her own object') : (propWorld(m.props, pr.key, m.world, m.ownProps) || pr.en), action = (C && C.propAction ? C.propAction(u.en, thing) : u.en.replace('{prop}', thing));   /* 꾸밈은 문장 끝으로(2026-12-15 검토 C433) */
      var side = sc.right === 'prop' ? 'right' : 'left';
      out.push('PROP: ' + (u.hands === 'both' ? fill(CL.propBoth, { action: action, right: (u.grip || {}).right, left: (u.grip || {}).left }) : fill(stg ? CL.propStage : CL.propOne, { side: side, action: action })) + '.');
    }
    if (stg) out.push(CL.staging);
    var lgt = C.legText ? C.legText(t, sc) : ((C.leg(t, sc.legs) || {}).en || '');
    if (lgt && f && f.legs && !ev && !stg) out.push('LEGS: ' + lgt + '.');
    if (gaze && !ev) out.push('GAZE: ' + gaze.en + '.');
    var faceHidden = !ev && body && body.face_hidden && !(head && head.look_back);
    if (trim(sc.expr) && !faceHidden) out.push('EXPRESSION: ' + ((ex || {})[sc.expr] || (t.v2.expressions || {})[sc.expr] || exprNoGaze(T.EXPRESSION_DETAIL[sc.expr] || sc.expr)) + '.');
    if (trim(sc.scene)) out.push('Scene note: ' + quoted(sc.scene));
    return out;
  }
  function creatureKind(t, sc) { var k = sc && !sc.sfree && sc.place; if (!k) return 'none'; return C.companionAt(t, k) ? 'companion' : C.animalsAt && C.animalsAt(t, k) ? 'background' : 'none'; }
  function creatureEnd(t, sc, ev) {
    var SH = CL.short, k = creatureKind(t, sc);
    return k === 'companion' ? SH.endCompanion : (ev && trim(ev.world) ? fill(SH.endEvent, { world: noDot(ev.world) }) : SH.end) + ' ' + CL.creatures[k];
  }
  function casualFixed(scene) {
    var F = T.CASUAL_FIXED, axes = Object.assign({}, scene.axes || {});
    Object.keys(F.axes).forEach(function (k) { if (!axes[k] || axes[k] === 'AUTO') axes[k] = F.axes[k]; });
    return { axes: axes, aspect: !scene.sfree && T.ASPECT_FRAME[trim(scene.aspect)] ? trim(scene.aspect) : F.aspect };
  }
  /* 장면 칸 — 도시 SCENE_V2(기질 칸 뺌) + 이 공방 표지 칸(charm · worn · hide) */
  var SCENE_KEYS = ['treeV', 'ostyle', 'era', 'place', 'ofam', 'item', 'posture', 'support', 'frame', 'body', 'head', 'camera', 'right', 'left', 'use', 'kind', 'legs', 'gaze', 'turn',
    'weather', 'time', 'moment', 'event', 'evkind', 'season', 'cityWeather', 'hair', 'own', 'placeText', 'ownProp', 'light', 'spot', 'depth', 'view', 'color', 'shade', 'denier', 'situ', 'ofree', 'sfree', 'gfree', 'gsitu', 'gnot', 'recent', 'often', 'cosplay', 'lifeMust', 'expr', 'preset', 'prop', 'outfit', 'ofeat', 'scene', 'custom', 'axes', 'aspect', 'unlocked', 'unlockedAuto',
    'charm', 'worn', 'hide', 'wtouch', 'wcol', 'wdet', 'vary', 'varyLoose', 'staging', 'placeParts'];   /* placeParts — 장소 세부 조각(2026-12-17 5단계) */   /* staging — 방향형 컷(2026-12-17 4단계) */   /* vary · varyLoose — 새 묶음 판(2026-12-17, 계획기 묶음 규칙 · 보조 축이 본다) */
  function sceneOf(st) { var o = {}; SCENE_KEYS.forEach(function (k) { if (st && st[k] !== undefined) o[k] = st[k]; }); return o; }

  /* opts — { world, tree, tree2, bc(data/bestiary-casual.json), props(data/world-props.json), cosplay, anime, img(data/img.json) } */
  function buildCasual(D, key, scene, opts) {
    opts = opts || {}; scene = scene || {};
    if (!opts.tree || !opts.tree2 || !opts.bc) throw new Error('casual: tree, tree2 and bc (data/anagram-casual.json) are needed');
    var c = card(D, key); if (!c) throw new Error('없는 인물: ' + key);
    var world = opts.world; if (WORLDS.indexOf(world) < 0) throw new Error('없는 세계: ' + world);
    var BC = opts.bc, t = C.make(atelierTree(opts.tree2, opts.tree, BC, D), opts.tree), g = casualCard(c, world), fx = casualFixed(scene);
    var sc = scene.sfree ? Object.assign(sceneOf(scene), { treeV: 2, axes: fx.axes }) : kidsScene(t, Object.assign(C.repair(t, Object.assign(sceneOf(scene), { axes: fx.axes }), g),
      { charm: scene.charm, worn: scene.worn, hide: scene.hide, own: scene.own, wtouch: scene.wtouch, wcol: scene.wcol, wdet: scene.wdet }));
    var W = (c.worlds || {})[world] || {}; if (!W.intro) throw new Error(key + ' ' + world + ' 외형 설계가 없다'); var Gw = (D.worlds || {})[world] || {}, pr = !sc.sfree && sc.place ? placeRow(BC, sc.place) : null;
    var bk = banKey(BC, world, sc.place);
    var m = { bc: BC, world: world, key: key, n: opts.n || 1, hair: hairHues(D, key, world), banRe: bannedRe(BC, bk), props: opts.props || null, ownProps: W.weapon ? { own_weapon: noDot(W.weapon) } : null,
      ws: styleRow(opts.props, styleKey(world)), palette: sc.wcol ? worldPalette(D, key, world) : '',
      times: BC.times || [], seasons: BC.seasons || [], weathers: BC.weather || [], cosplay: opts.cosplay || null, anime: opts.anime || null };
    var SH = CL.short, ex = SH.expose[(sc.axes || {}).skin_exposure || 'bold'] || SH.expose.bold, ev = eventOf(t, sc, m.props, world, m.ownProps);
    var det = casualDetails(sc, t, m).filter(function (l) { return !/^(?:overall_intensity|skin_exposure|action_level|source_influence|separates_preference):/.test(l); }).map(function (l) {
      if (/^Outfit: /.test(l)) return l.replace(/\.?\s*$/, '') + ', ' + ex + ', ' + SH.body + '.';
      if (/^EXPRESSION: /.test(l)) { var i = l.indexOf('. '), e1 = i > 0 ? l.slice(0, i + 1) : l; return ev ? e1 + ' ' + SH.exprEvent : e1; }
      return l;
    });
    var close = !sc.sfree && T.CLOSE_FRAMES.indexOf(trim(sc.frame)) >= 0, cos = isCosplay(t, sc), wdet = !!(sc.wdet && !sc.sfree && !sc.ofree && !cos);
    var lines = [fill(SH.input, { world_en: Gw.en || world, who: fill(SH.who, { intro: noDot(W.intro) }) }), (SH.outputs || {})[fx.aspect] || SH.output, SH.face,
      'Style: ' + PB.STYLE_CASUAL + ' ' + SH.keep, SH.beauty];
    lines.push(worldLine(BC, D, c, world, sc.sfree ? '' : sc.place, sc.time));
    lines.push(det.join('\n'));
    if (close) lines.push('Framing: ' + T.CROP_EDGE[trim(sc.frame)] + '.');
    if (cos) lines.push(cosplayModest(cosplayData(m, sc.cosplay), sc.cosplay) && CL.cosplay.shortModest ? CL.cosplay.shortModest : CL.cosplay.short);
    /* 세계컷 디테일 컷(sc.wdet) — 내려놓는 줄은 물건 그대로 두고 무늬 하나만 빌린다고 덧붙여 WORLD DETAIL 줄과 엇갈리지 않게 */
    else lines.push((!sc.own && W.worn && SH.headwearWorn ? fill(SH.headwearWorn, { worn: firstChunk(W.worn) }) : SH.headwear) + (wdet ? SH.leaveMotif : ''));
    /* 인간(표지 없음)은 몸이 사람 — 참고 그림의 꼬리 · 날개 꼴 장비가 일상컷에 따라오지 않게(신수 공방 다섯 세계 줄). 다른 종족은 BODY 줄(signLines)이 표지를 지킨다 */
    if (c.human && SH.human) lines.push(SH.human + (sc.own ? '' : SH.humanTrail || ''));
    /* 화장 · 피부 표시 칸은 이 저장소 외형 설계에 없다(신수 공방 worldLook 줄 — 빈 칸이면 안 싣는다) */
    if (wdet) lines.push(SH.worldDetail);
    lines.push(signLines(BC, c, world, t, sc).join('\n'));
    var ban = bannedList(BC, bk), avoid = [noDot(PB.AVOID[world]), c.human ? SH.avoidBody : ''].filter(Boolean).join(', ');
    lines.push(SH.light, creatureEnd(t, sc, ev), fill(CL.life.avoid, { list: avoid + (ban.length ? '. ' + noDot(fill(CL.life.avoidWorld, { list: ban.join(', ') })) : '') }));
    return lines.filter(Boolean).join('\n\n');
  }
  /* 기록 — records/<열쇠>/<세계>-casual<N>.<화풍>-ui.json 꼴(그림 저장소 — 세 컷 기록 <세계>-<컷>.<화풍>.json 옆에). ref 는 참고 그림(사용자가 고른 세계 그림), file 은 올릴 이름 */
  function casualRecord(D, key, scene, opts, n) {
    opts = opts || {}; n = n || 1;
    var c = card(D, key), world = opts.world, fx = casualFixed(scene || {}), sc = sceneOf(scene);
    sc.axes = fx.axes; sc.aspect = fx.aspect;
    if (opts.tree && opts.tree2 && opts.bc && !sc.sfree && c) {
      var keep = { shade: sc.shade, charm: sc.charm, worn: sc.worn, hide: sc.hide, own: sc.own, wtouch: sc.wtouch, wcol: sc.wcol, wdet: sc.wdet, lifeMust: sc.lifeMust, cosplay: sc.cosplay, situ: sc.situ, event: sc.event, outfit: sc.outfit, placeText: sc.placeText, placeParts: sc.placeParts, scene: sc.scene, ownProp: sc.ownProp };
      sc = Object.assign(C.repair(C.make(atelierTree(opts.tree2, opts.tree, opts.bc, D), opts.tree), sc, casualCard(c, world)), { aspect: fx.aspect });
      Object.keys(keep).forEach(function (k) { if (keep[k] !== undefined) sc[k] = keep[k]; });
    } else if (sc.sfree) sc.treeV = 2;
    return { atelier: 'anagram', card: key, id: key, cut: 'casual' + n, slot: 'casual' + n, treeV: 2, world: world, style: STYLE, ref: opts.ref || refOf(opts.img, key, world) || (key + '_' + world + '_' + STYLE + '_main.webp'),
      scene: sc, file: casualFile(key, world, n), prompt: buildCasual(D, key, scene, Object.assign({}, opts, { n: n })), date: new Date().toISOString().slice(0, 10) };
  }

  return { STYLE: STYLE, WORLDS: WORLDS, CHARM_SPOTS: CHARM_SPOTS, placeIndex: placeIndex, placeRow: placeRow, hideOk: hideOk, atelierTree: atelierTree, placeEn: placeEn, placeParts: placeParts, partsText: partsText, propWorld: propWorld,
    eventOf: eventOf, colorFixed: colorFixed, huesOf: huesOf, hairHues: hairHues, lookOf: lookOf, worldPalette: worldPalette, colourOnly: colourOnly, shadeOk: shadeOk, shadesFor: shadesFor, autoShade: autoShade, colorText: colorText, denierFits: denierFits, situsFor: situsFor, situFits: situFits, card: card, casualCard: casualCard, worldsOf: worldsOf, refOf: refOf,
    casualFile: casualFile, banKey: banKey, bannedList: bannedList, bannedRe: bannedRe, worldLine: worldLine, isCosplay: isCosplay, gearCare: gearCare, signLines: signLines,
    casualDetails: casualDetails, stagingMoment: stagingMoment, styleKey: styleKey, styleRow: styleRow, famGroup: famGroup, touchOk: touchOk, touchesOf: touchesOf, buildCasual: buildCasual, casualRecord: casualRecord, sceneOf: sceneOf };
});
