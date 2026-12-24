// 夸克扫描王：只删开屏充值弹窗与首页会员年卡横幅，其他不动
let body = $response.body;
try {
  let obj = JSON.parse(body);
  let r = obj && obj.result;
  if (r) {
    // 1) 充值弹窗：清空弹窗活动条目
    ["cms_camera_asset_popup_activity_new", "cms_camera_asset_popup_activity"].forEach(function (k) {
      let node = r[k];
      if (node && node.res_data && Array.isArray(node.res_data.data)) {
        node.res_data.data.forEach(function (d) { if (d) d.items = []; });
      }
    });
    // Lottie 会员弹窗开关置 0
    let lottie = r["camera_vip_lottie_universal_popup"];
    if (lottie && lottie.res_data && Array.isArray(lottie.res_data.data)) {
      lottie.res_data.data.forEach(function (d) {
        (d.items || []).forEach(function (it) {
          if (it && typeof it.value === "string" && it.value.indexOf("vip") >= 0) it.value = "0";
        });
      });
    }
    // 2) 首页横幅：只删会员年卡条目，保留证件照/抽奖等其他横幅
    let banner = r["cms_sK_home_top_banner"];
    if (banner && banner.res_data && Array.isArray(banner.res_data.data)) {
      banner.res_data.data.forEach(function (d) {
        (d.items || []).forEach(function (group) {
          if (group && Array.isArray(group.items)) {
            group.items = group.items.filter(function (it) {
              let link = (it && it.deeplink) || "";
              return link.indexOf("vip-center") < 0 &&
                     link.indexOf("year_card_act") < 0 &&
                     link.indexOf("christmas_top_banner") < 0 &&
                     link.indexOf("scank-member") < 0;
            });
          }
        });
      });
    }
    body = JSON.stringify(obj);
  }
} catch (e) {}
$done({ body: body });
