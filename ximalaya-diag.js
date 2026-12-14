// 诊断：找出含底栏 tab 数据的接口
try {
  const body = $response.body || "";
  if (body.indexOf("刷剧") !== -1 || body.indexOf("底价") !== -1) {
    console.log("[喜马拉雅底栏诊断] 命中: " + $request.url.split("?")[0] + " len=" + body.length);
    $notification.post("喜马拉雅底栏诊断", "找到接口", $request.url.split("?")[0]);
  }
} catch (e) {}
$done({});
