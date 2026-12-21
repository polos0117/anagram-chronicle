/* Shared cosplay wardrobe runtime. Source: game-atelier; copied by tools/cosplay-outfits.cjs.
   Candidate IDs are immutable. Add a new ID when changing a published design. */
(function (root) {
  'use strict';
  var ALIASES = { bikini: 'swim', one_piece: 'swim', micro_bikini: 'swim' };
  function canonical(k) { return ALIASES[k] || k; }
  function history(list, rows) {
    return !list || !list.outfit_version ? rows : (rows || []).map(function (x) { return Object.assign({}, x, { cut: canonical(x.cut) }); });
  }
  function active(list) { return ((list || {}).cuts || []).filter(function (c) { return !c.legacy; }); }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function outfit(list, cut, key) {
    var c = ((list || {}).cuts || []).filter(function (c) { return c.key === cut; })[0];
    return c && (c.outfits || []).filter(function (x) { return x.key === key; })[0] || null;
  }
  function valid(list, cos) {
    if (!cos || !cos.outfit) return true; // Legacy records have no candidate.
    var o = cos.outfit, row = outfit(list, cos.cut, o.key);
    return !!(row && typeof o.en === 'string' && o.en && typeof o.ko === 'string' && Array.isArray(o.features) && o.design === row.design);
  }
  function choose(list, cos, used, rand, outfitOk) {
    if (!cos || !cos.character || !list || !list.outfit_version || cos.cut === 'faithful') return cos;
    var c = active(list).filter(function (c) { return c.key === cos.cut; })[0];
    if (!c || !(c.outfits || []).length) throw new Error('No cosplay outfit candidates: ' + cos.cut);
    rand = rand || Math.random;
    var rows = c.outfits.filter(outfitOk || function () { return true; }), count = {}, recent = {};
    if (!rows.length) throw new Error('No compatible cosplay outfits: ' + cos.cut);
    (used || []).forEach(function (u, i) {
      var o = u && u.outfit;
      if (o && o.design) { count[o.design] = (count[o.design] || 0) + 1; recent[o.design] = i; }
    });
    // Swimwear balances garment types before choosing a design. Pool size
    // never changes the frequency of the enclosing cut or of either type.
    var groups = rows.map(function (x) { return x.group; }).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (groups.length) {
      var totals = groups.map(function (g) { return rows.filter(function (x) { return x.group === g; }).reduce(function (n, x) { return n + (count[x.design] || 0); }, 0); });
      var low = Math.min.apply(null, totals), gs = groups.filter(function (g, i) { return totals[i] === low; }), group = gs[Math.floor(rand() * gs.length)];
      rows = rows.filter(function (x) { return x.group === group; });
    }
    var n = Math.min.apply(null, rows.map(function (x) { return count[x.design] || 0; }));
    rows = rows.filter(function (x) { return (count[x.design] || 0) === n; });
    var oldest = Math.min.apply(null, rows.map(function (x) { return recent[x.design] == null ? -1 : recent[x.design]; }));
    rows = rows.filter(function (x) { return (recent[x.design] == null ? -1 : recent[x.design]) === oldest; });
    return Object.assign({}, cos, { outfit: copy(rows[Math.floor(rand() * rows.length)]) });
  }
  var api = { canonical: canonical, history: history, active: active, outfit: outfit, valid: valid, choose: choose };
  root.AtelierCosplayOutfits = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
