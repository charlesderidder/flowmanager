'use strict';
const http=require('node:http'),https=require('node:https');
const {MAX_ARCHIVE}=require('./model');
function request(dest,name,method,data){
 if(!/^flow-manager-[a-zA-Z0-9-]+\.zip$/.test(name))throw Error('Invalid backup name');
 const url=new URL(encodeURIComponent(name),dest.url);
 if(url.protocol!=='https:'&&!(url.protocol==='http:'&&dest.allowHttp))throw Error('HTTPS required');
 return new Promise((resolve,reject)=>{
  const headers={Accept:'application/zip'};if(dest.username||dest.password)headers.Authorization='Basic '+Buffer.from(dest.username+':'+dest.password).toString('base64');
  if(data){headers['Content-Type']='application/zip';headers['Content-Length']=data.length;headers['If-None-Match']='*';}
  const req=(url.protocol==='https:'?https:http).request(url,{method,headers,timeout:30000},res=>{if(res.statusCode<200||res.statusCode>=300){res.resume();reject(Error('WebDAV HTTP '+res.statusCode));return;}if(method!=='GET'){res.resume();resolve();return;}const chunks=[];let n=0;res.on('data',c=>{n+=c.length;if(n>MAX_ARCHIVE){req.destroy(Error('Remote backup too large'));return;}chunks.push(c);});res.on('error',reject);res.on('end',()=>resolve(Buffer.concat(chunks)));});
  const timer=setTimeout(()=>req.destroy(Error('WebDAV deadline exceeded')),60000);timer.unref?.();req.on('close',()=>clearTimeout(timer));req.on('timeout',()=>req.destroy(Error('WebDAV timeout')));req.on('error',reject);req.end(data);
 });
}
function list(dest){
 let base;
 try{base=new URL(dest.url);}catch{throw Error('Invalid WebDAV URL');}
 if(base.protocol!=='https:'&&!(base.protocol==='http:'&&dest.allowHttp))throw Error('HTTPS required');
 return new Promise((resolve,reject)=>{
  const headers={Depth:'1'};if(dest.username||dest.password)headers.Authorization='Basic '+Buffer.from(dest.username+':'+dest.password).toString('base64');
  const req=(base.protocol==='https:'?https:http).request(base,{method:'PROPFIND',headers,timeout:30000},res=>{
   if(res.statusCode!==207&&!(res.statusCode>=200&&res.statusCode<300)){res.resume();reject(Error('WebDAV HTTP '+res.statusCode));return;}
   const chunks=[];let n=0;res.on('data',c=>{n+=c.length;if(n>2*1024*1024){req.destroy(Error('WebDAV folder listing too large'));return;}chunks.push(c);});res.on('error',reject);res.on('end',()=>{
    try{
     const xml=Buffer.concat(chunks).toString('utf8'),folders=[];
     for(const match of xml.matchAll(/<(?:[\w.-]+:)?response\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?response>/gi)){
      const body=match[1],href=body.match(/<(?:[\w.-]+:)?href\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?href>/i)?.[1];
      if(!href||!/<(?:[\w.-]+:)?collection\b[^>]*(?:\/>|>)/i.test(body))continue;
      const url=new URL(decodeURIComponent(href.replace(/&amp;/g,'&')),base);
      if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))continue;
      folders.push({name:decodeURIComponent(url.pathname.replace(/\/+$/,'').split('/').pop()||'/'),url:url.href.endsWith('/')?url.href:url.href+'/'});
     }
     resolve([...new Map(folders.map(x=>[x.url,x])).values()]);
    }catch(error){reject(error);}
   });
  });
  req.on('timeout',()=>req.destroy(Error('WebDAV timeout')));req.on('error',reject);req.end();
 });
}
module.exports={put:(dest,name,data)=>request(dest,name,'PUT',data),get:(dest,name)=>request(dest,name,'GET'),list};
