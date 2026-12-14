// 诊断 v2：找底栏 tab 配置
try {
  const body = $response.body || "";
  const keys = ["ManjuVideo", "bottomTab", "tabBar", "TabBar", "刷剧"];
  for (const k of keys) {
    if (body.indexOf(k) !== -1) {
      console.log("[底栏诊断v2] " + k + " @ " + $request.url.split("?")[0] + " len=" + body.length);
      break;
    }
  }
} catch (e) {}
$done({});
