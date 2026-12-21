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
module.exports={put:(dest,name,data)=>request(dest,name,'PUT',data),get:(dest,name)=>request(dest,name,'GET')};
