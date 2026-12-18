let body = $response.body;
try {
  let obj = JSON.parse(body);
  const url = $request.url;
  if (url.includes('availablesplashstrategies')) {
    if (obj.data) { obj.data.ctx = {}; obj.data.strategies = []; }
  } else if (url.includes('ai.panel')) {
    if (obj.data) { obj.data.container = {data: []}; obj.data.data = {}; obj.data.channelSceneList = []; }
  }
  $done({body: JSON.stringify(obj)});
} catch (e) { $done({}); }
