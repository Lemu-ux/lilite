// 同花顺去开屏 v3（精细版）：只删 kaiping，其他广告位保留
// 双保险：请求侧把 adtype 里的 kaiping 摘掉，响应侧再删 data.kaiping
function b64decode(s){try{return decodeURIComponent(escape(atob(s)))}catch(e){try{return atob(s)}catch(e2){return null}}}
function b64encode(s){try{return btoa(unescape(encodeURIComponent(s)))}catch(e){return btoa(s)}}

if (typeof $response === "undefined" || !$response) {
  // http-request：body 是 base64 的表单，adtype=kaiping,xxx,...
  try {
    var raw = $request.body || "";
    var plain = raw.indexOf("adtype=") >= 0;
    var form = plain ? raw : b64decode(raw);
    if (form && form.indexOf("adtype=") >= 0) {
      var parts = form.split("&").map(function (kv) {
        if (kv.indexOf("adtype=") === 0) {
          var types = decodeURIComponent(kv.slice(7)).split(",").filter(function (t) {
            return t && t.toLowerCase().indexOf("kaiping") < 0;
          });
          return "adtype=" + encodeURIComponent(types.join(","));
        }
        return kv;
      });
      console.log("[同花顺去开屏v3] 请求侧已摘除 kaiping");
      $done({ body: plain ? parts.join("&") : b64encode(parts.join("&")) });
    } else { $done({}); }
  } catch (e) { console.log("[同花顺去开屏v3] 请求侧异常 " + e); $done({}); }
} else {
  // http-response：删 data.kaiping（兼容纯 JSON / base64 包 JSON）
  try {
    var body = $response.body || "";
    var obj = null, wasB64 = false;
    try { obj = JSON.parse(body); } catch (e1) {
      var dec = b64decode(body);
      if (dec && dec.charAt(0) === "{") { try { obj = JSON.parse(dec); wasB64 = true; } catch (e2) {} }
    }
    if (obj && obj.data && typeof obj.data === "object") {
      var hit = false;
      Object.keys(obj.data).forEach(function (k) {
        if (k.toLowerCase().indexOf("kaiping") >= 0) { obj.data[k] = []; hit = true; }
      });
      console.log("[同花顺去开屏v3] 响应侧 " + (hit ? "已删 kaiping" : "无 kaiping 字段"));
      var out = JSON.stringify(obj);
      $done({ body: wasB64 ? b64encode(out) : out });
    } else { console.log("[同花顺去开屏v3] 响应无法解析，原样放行"); $done({}); }
  } catch (e) { console.log("[同花顺去开屏v3] 响应侧异常 " + e); $done({}); }
}
