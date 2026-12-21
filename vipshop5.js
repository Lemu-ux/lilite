function b64d(s){const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let o='';s=s.replace(/[^A-Za-z0-9+/=]/g,'');for(let i=0;i<s.length;i+=4){const a=c.indexOf(s[i]),b=c.indexOf(s[i+1]),d=c.indexOf(s[i+2]),e=c.indexOf(s[i+3]);o+=String.fromCharCode((a<<2)|(b>>4));if(d!==64&&s[i+2]!=='=')o+=String.fromCharCode(((b&15)<<4)|(d>>2));if(e!==64&&s[i+3]!=='=')o+=String.fromCharCode(((d&3)<<6)|e);}return decodeURIComponent(escape(o));}
function b64e(s){const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';s=unescape(encodeURIComponent(s));let o='';for(let i=0;i<s.length;i+=3){const a=s.charCodeAt(i),b=s.charCodeAt(i+1),d=s.charCodeAt(i+2);o+=c[a>>2]+c[((a&3)<<4)|(b>>4)]+(isNaN(b)?'=':c[((b&15)<<2)|(d>>6)])+(isNaN(d)?'=':c[d&63]);}return o;}
try{
  let raw=$response.body, obj, wasB64=false;
  try{obj=JSON.parse(raw);}catch(e){obj=JSON.parse(b64d(raw));wasB64=true;}
  const dd=obj.data&&obj.data.data;
  $notification.post('唯品会诊断v5','', 'b64='+wasB64+' floor='+(dd?dd.floor_list.length:'no-dd'));
  if(dd){dd.floor_list=[];dd.otdProductList=[];dd.eventList=[];dd.feedsParams=[];delete dd.load_more_token;delete dd.load_more_method;}
  const out=JSON.stringify(obj);
  $done({body:wasB64?b64e(out):out});
}catch(e){$notification.post('唯品会诊断v5','','err '+e);$done({});}
