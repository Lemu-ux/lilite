function b64e(s){const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';s=unescape(encodeURIComponent(s));let o='';for(let i=0;i<s.length;i+=3){const a=s.charCodeAt(i),b=s.charCodeAt(i+1),d=s.charCodeAt(i+2);o+=c[a>>2]+c[((a&3)<<4)|(b>>4)]+(isNaN(b)?'=':c[((b&15)<<2)|(d>>6)])+(isNaN(d)?'=':c[d&63]);}return o;}
try{
  const obj=JSON.parse($response.body);
  const dd=obj.data&&obj.data.data;
  if(dd){dd.floor_list=[];dd.otdProductList=[];dd.eventList=[];dd.feedsParams=[];delete dd.load_more_token;delete dd.load_more_method;}
  $done({body:b64e(JSON.stringify(obj)),headers:{...$response.headers,'Cache-Control':'no-store'}});
}catch(e){$done({});}
