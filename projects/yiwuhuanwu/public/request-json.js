// Retry one interrupted read, never a write or an HTTP business error.
export async function requestJSON(url,data,{fetcher=fetch,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
  for(let attempt=0;;attempt++){
    let response,json;
    try{
      response=await fetcher(url,{method:data===undefined?'GET':'POST',headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
      json=await response.json();
    }catch(error){if(data===undefined&&attempt===0&&error instanceof TypeError){await wait(120);continue;}throw error;}
    if(!response.ok){const error=new Error(json.error||'请求失败');error.status=response.status;throw error;}
    return json;
  }
}
