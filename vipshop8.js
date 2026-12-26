try{
  const obj=JSON.parse($response.body);
  const dd=obj.data&&obj.data.data;
  if(dd){dd.floor_list=[];dd.otdProductList=[];dd.eventList=[];dd.feedsParams=[];delete dd.load_more_token;delete dd.load_more_method;}
  $done({body:JSON.stringify(obj),headers:{...$response.headers,'Cache-Control':'no-store'}});
}catch(e){$done({});}
