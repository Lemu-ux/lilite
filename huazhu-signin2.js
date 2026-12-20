// 华住会签到 Loon 适配（原作 wf021325/qx hzh.js）
const KEY = 'HZH_Token';
if (typeof $request !== 'undefined') {
  const t = $request.headers['user-token'] || $request.headers['User-Token'];
  if (t) {
    const old = $persistentStore.read(KEY);
    $persistentStore.write(t, KEY);
    if (old !== t) $notification.post('华住会签到', '', '获取Token成功');
  }
  $done({});
} else {
  const token = $persistentStore.read(KEY);
  if (!token) {
    $notification.post('华住会签到', '', '未获取Token，请打开华住会App');
    $done();
  } else {
    const day = new Date().getDate();
    $httpClient.post({
      url: 'https://hweb-mbf.huazhu.com/api/signIn',
      headers: {'Content-Type':'application/x-www-form-urlencoded','Client-Platform':'APP-IOS','User-Token':token},
      body: 'state=1&day=' + day,
      timeout: 15
    }, (err, resp, data) => {
      let msg = '签到失败';
      try {
        const r = JSON.parse(data);
        if (r.businessCode == '1000') {
          if (r.content && r.content.success) msg = '签到成功，获得积分 ' + r.content.point;
          else if (r.content && r.content.isSign) msg = '今日已签到';
          else msg = r.message || msg;
        } else msg = r.message || msg;
      } catch(e) { msg = '响应异常: ' + String(data).slice(0,120); }
      $notification.post('华住会签到', '', msg);
      $done();
    });
  }
}
