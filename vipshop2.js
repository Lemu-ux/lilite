function b64decode(s){const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let o='';s=s.replace(/[^A-Za-z0-9+/=]/g,'');for(let i=0;i<s.length;i+=4){const a=c.indexOf(s[i]),b=c.indexOf(s[i+1]),d=c.indexOf(s[i+2]),e=c.indexOf(s[i+3]);o+=String.fromCharCode((a<<2)|(b>>4));if(d!==64&&s[i+2]!=='=')o+=String.fromCharCode(((b&15)<<4)|(d>>2));if(e!==64&&s[i+3]!=='=')o+=String.fromCharCode(((d&3)<<6)|e);}return decodeURIComponent(escape(o));}
function b64encode(s){const c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';s=unescape(encodeURIComponent(s));let o='';for(let i=0;i<s.length;i+=3){const a=s.charCodeAt(i),b=s.charCodeAt(i+1),d=s.charCodeAt(i+2);o+=c[a>>2]+c[((a&3)<<4)|(b>>4)]+(isNaN(b)?'=':c[((b&15)<<2)|(d>>6)])+(isNaN(d)?'=':c[d&63]);}return o;}
try{
  const obj=JSON.parse(b64decode($response.body));
  const url=$request.url;
  if(url.includes('operations/page')||url.includes('operations/multi_page')){
    if(obj.data){obj.data.floor_list=[];}
  }else if(url.includes('scene_data')){
    if(obj.data&&obj.data.data){const dd=obj.data.data;dd.floor_list=[];dd.feedsParams=[];dd.load_more_token='';dd.eventList=[];}
  }else if(url.includes('advertisement/get')||url.includes('operation/popup')||url.includes('operation/startup')){
    if(Array.isArray(obj.data))obj.data=[];else if(obj.data&&obj.data.list)obj.data.list=[];else if(obj.data&&obj.data.startUpConf)obj.data.startUpConf={};else obj.data={};
  }
  $done({body:b64encode(JSON.stringify(obj))});
}catch(e){$done({});}
