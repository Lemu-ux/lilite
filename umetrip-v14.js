// 航旅纵横精简去广告 v13：只删三处，其余原样透传
// 1) 我的页（rpid 1100001）腰部 banner 组
// 2) 首页（rpid 1000002）顶部广告兜底卡 + 里程积分兑换右上角入口
// 3) 开屏（rpid 1000019）开屏广告项
(function () {
  function finish(v) { if (arguments.length) $done(v); else $done(); }
  try {
    var resp = typeof $response === "undefined" ? null : $response;
    if (!resp || resp.bodyBytes == null) { finish(); return; }
    var bytes = new Uint8Array(resp.bodyBytes);

    function readVarint(b, p) {
      var r = 0, n = 0;
      while (p < b.length) {
        var x = b[p++]; r += (x & 127) * Math.pow(2, n);
        if (!(x & 128)) return { value: r, pos: p };
        n += 7; if (n > 56) return null;
      }
      return null;
    }
    function encodeVarint(v) {
      var out = [];
      while (v >= 128) { out.push(v % 128 | 128); v = Math.floor(v / 128); }
      out.push(v); return out;
    }
    // parse into fields keeping raw bytes; returns null if not clean protobuf
    function parse(b) {
      var p = 0, out = [];
      while (p < b.length) {
        var start = p, k = readVarint(b, p);
        if (!k) return null;
        p = k.pos;
        var f = Math.floor(k.value / 8), w = k.value % 8;
        if (f === 0) return null;
        if (w === 0) { var v = readVarint(b, p); if (!v) return null; p = v.pos; out.push({ f: f, w: w, raw: b.slice(start, p) }); }
        else if (w === 2) {
          var l = readVarint(b, p); if (!l) return null; p = l.pos;
          if (p + l.value > b.length) return null;
          out.push({ f: f, w: w, data: b.slice(p, p + l.value), raw: b.slice(start, p + l.value) });
          p += l.value;
        }
        else if (w === 5) { if (p + 4 > b.length) return null; p += 4; out.push({ f: f, w: w, raw: b.slice(start, p) }); }
        else if (w === 1) { if (p + 8 > b.length) return null; p += 8; out.push({ f: f, w: w, raw: b.slice(start, p) }); }
        else return null;
      }
      return p === b.length ? out : null;
    }
    function encode(fields) {
      var parts = [], total = 0;
      fields.forEach(function (x) {
        var raw = x.dirty
          ? new Uint8Array([].concat(encodeVarint(x.f * 8 + 2), encodeVarint(x.data.length), Array.from(x.data)))
          : x.raw;
        parts.push(raw); total += raw.length;
      });
      var out = new Uint8Array(total), o = 0;
      parts.forEach(function (r) { out.set(r, o); o += r.length; });
      return out;
    }
    function utf8(b) {
      try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (e) { return ""; }
    }
    // card names inside a group: group.field8[] -> card.field3
    function groupCardNames(groupBytes) {
      var names = [], gf = parse(groupBytes);
      if (!gf) return names;
      gf.forEach(function (x) {
        if (x.f === 8 && x.w === 2) {
          var cf = parse(x.data);
          if (cf) cf.forEach(function (y) { if (y.f === 3 && y.w === 2) names.push(utf8(y.data)); });
        }
      });
      return names;
    }
    // remove groups (field5 items) under container whose card names match keywords
    function cleanGroups(containerBytes, keywords) {
      var fields = parse(containerBytes);
      if (!fields) return null;
      var removed = 0, kept = [];
      fields.forEach(function (x) {
        if (x.f === 5 && x.w === 2) {
          var names = groupCardNames(x.data);
          var hit = names.some(function (n) {
            return keywords.some(function (k) { return n.indexOf(k) !== -1; });
          });
          if (hit) { removed++; return; }
        }
        kept.push(x);
      });
      return removed ? { bytes: encode(kept), removed: removed } : null;
    }
    // navigate top.field7 -> field1 -> field<innerField>, apply fn to that container
    function process(innerField, fn) {
      var top = parse(bytes);
      if (!top) return null;
      var changed = false;
      top.forEach(function (x) {
        if (x.f !== 7 || x.w !== 2) return;
        var l1 = parse(x.data);
        if (!l1) return;
        l1.forEach(function (y) {
          if (y.f !== 1 || y.w !== 2) return;
          if (innerField === 0) { // apply directly on field1 container
            var r0 = fn(y.data);
            if (r0) { y.data = r0.bytes; y.dirty = true; changed = true; }
            return;
          }
          var l2 = parse(y.data);
          if (!l2) return;
          var innerChanged = false;
          l2.forEach(function (z) {
            if (z.f === innerField && z.w === 2) {
              var r = fn(z.data);
              if (r) { z.data = r.bytes; z.dirty = true; innerChanged = true; }
            }
          });
          if (innerChanged) { y.data = encode(l2); y.dirty = true; changed = true; }
        });
        if (changed) { x.data = encode(l1); x.dirty = true; }
      });
      return changed ? encode(top) : null;
    }

    var topFields = parse(bytes);
    if (!topFields) { finish(); return; }
    var rpid = "";
    topFields.forEach(function (x) { if (x.f === 5 && x.w === 2) rpid = utf8(x.data); });

    var out = null;
    if (rpid === "1100001") {          // 我的页: field7>1>11 groups
      out = process(11, function (c) { return cleanGroups(c, ["腰部banner"]); });
    } else if (rpid === "1000002") {   // 首页: field7>1>2 groups
      out = process(2, function (c) { return cleanGroups(c, ["广告兜底服务", "里程积分兑换_首页右上角入口"]); });
    } else if (rpid === "1000019") {   // 开屏: field7>1, remove field9 items
      out = process(0, function (c) {
        var fields = parse(c);
        if (!fields) return null;
        var kept = fields.filter(function (x) { return x.f !== 9; });
        return kept.length !== fields.length ? { bytes: encode(kept), removed: fields.length - kept.length } : null;
      });
    }
    if (out) {
      console.log("[航旅纵横v13] rpid=" + rpid + " " + bytes.length + " -> " + out.length);
      finish({ bodyBytes: out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength) });
    } else finish();
  } catch (e) {
    console.log("[航旅纵横v13] error: " + e);
    finish();
  }
})();
