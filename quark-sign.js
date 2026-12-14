// 夸克扫描王每日签到：打开 App 时抓取签到请求，cron 时重放
const KEY = "quark_scan_sign_req";
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function b64decode(s){let o="",i=0;s=s.replace(/[^A-Za-z0-9+/=]/g,"");while(i<s.length){const a=B64.indexOf(s[i++]),b=B64.indexOf(s[i++]),c=B64.indexOf(s[i++]),d=B64.indexOf(s[i++]);o+=String.fromCharCode((a<<2)|(b>>4));if(c!==64&&c>=0)o+=String.fromCharCode(((b&15)<<4)|(c>>2));if(d!==64&&d>=0)o+=String.fromCharCode(((c&3)<<6)|d);}return o;}
function b64encode(s){let o="",i=0;while(i<s.length){const a=s.charCodeAt(i++),b=i<s.length?s.charCodeAt(i++):NaN,c=i<s.length?s.charCodeAt(i++):NaN;o+=B64[a>>2]+B64[((a&3)<<4)|(isNaN(b)?0:b>>4)]+(isNaN(b)?"=":B64[((b&15)<<2)|(isNaN(c)?0:c>>6)])+(isNaN(c)?"=":B64[c&63]);}return o;}

if (typeof $request !== "undefined" && $request && $request.url) {
  // 抓取模式：保存请求（仅存本机 Loon 持久化存储）
  const data = { url: $request.url, headers: $request.headers, body: $request.body || "", time: Date.now() };
  const old = $persistentStore.read(KEY);
  $persistentStore.write(JSON.stringify(data), KEY);
  if (!old) $notification.post("夸克扫描王签到", "已抓取登录信息", "之后每天 10:00 自动签到");
  $done({});
} else {
  // cron 模式：重放签到请求
  console.log("[夸克签到] cron 开始");
  const raw = $persistentStore.read(KEY);
  console.log("[夸克签到] 已抓取数据: " + (raw ? "有" : "无"));
  if (!raw) {
    $notification.post("夸克扫描王签到", "还没抓到登录信息", "先打开一次夸克扫描王 App 再等明天 10 点");
    $done();
  } else {
    const data = JSON.parse(raw);
    let body = data.body;
    try {
      const obj = JSON.parse(b64decode(body));
      if (obj.timestamp) { obj.timestamp = String(Date.now()); body = b64encode(JSON.stringify(obj)); }
    } catch (e) {}
    const headers = {};
    for (const k in data.headers) {
      const lk = k.toLowerCase();
      if (lk === "content-length" || lk === "host") continue;
      headers[k] = data.headers[k];
    }
    console.log("[夸克签到] 发送重放请求");
    $httpClient.post({ url: data.url, headers: headers, body: body }, (err, resp, respBody) => {
      console.log("[夸克签到] 返回 err=" + err + " status=" + (resp ? resp.status : "?"));
      if (err) {
        $notification.post("夸克扫描王签到", "请求失败", String(err));
      } else {
        let title = "签到结果", msg = "";
        console.log("[夸克签到] 返回原文前200: " + String(respBody).slice(0, 200));
        try {
          let r;
          try { r = JSON.parse(respBody); } catch (e1) { r = JSON.parse(b64decode(respBody)); }
          if (r.code === 0) {
            const coin = r.data && r.data.currObtainWelfare ? r.data.currObtainWelfare.coin : null;
            title = "签到成功";
            msg = coin ? ("获得 " + coin + " 金币，连续签到 " + (r.data.contNum || "?") + " 天") : "成功";
          } else {
            title = "签到未成功（code " + r.code + "）";
            msg = (r.msg || "") + "；打开一次夸克扫描王刷新登录信息后明天再试";
          }
        } catch (e) {
          msg = "返回无法解析，状态码 " + (resp ? resp.status : "?");
        }
        $notification.post("夸克扫描王签到", title, msg);
      }
      $done();
    });
  }
}
