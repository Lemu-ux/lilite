try {
  const body = $response.body;
  let text = "";
  if (typeof body === "string") text = body;
  else if (body instanceof Uint8Array) text = new TextDecoder("utf-8", {fatal:false}).decode(body);
  const hit = /advert|banner|polite/i.test(text);
  console.log("[机票页诊断] " + $request.url.split("?")[0] + " len=" + (body?body.length:0) + " advert=" + hit);
} catch (e) { console.log("[机票页诊断] err " + e); }
$done({});
