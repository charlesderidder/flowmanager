'use strict';
const crypto=require('node:crypto');
const zlib=require('node:zlib');
const MAX_FLOW=2*1024*1024;
const MAX_ARCHIVE=50*1024*1024;
const bad=(message,status=400)=>Object.assign(new Error(message),{status});
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const id=()=>crypto.randomUUID();
const iso=()=>new Date().toISOString();
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(object(x))return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x;}
function normalize(input,type,strict=true){
 if(!object(input))throw bad('Invalid flow object');
 type=type||input.type||(object(input.cards)?'advanced':'standard');
 if(type!=='standard'&&type!=='advanced')throw bad('Unknown flow type');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>512)throw bad('Invalid flow name');
 const f={type,name:input.name,folder:typeof input.folder==='string'?input.folder:null,enabled:typeof input.enabled==='boolean'?input.enabled:false};
 if(type==='advanced'){
  if(!object(input.cards))throw bad('Advanced Flow cards must be an object');
  if(Object.values(input.cards).some(x=>!object(x)))throw bad('Invalid Advanced Flow card');
  f.cards=copy(input.cards);
 }else{
  if(strict&&!Object.hasOwn(input,'trigger')&&!Object.hasOwn(input,'conditions')&&!Object.hasOwn(input,'actions'))throw bad('Standard Flow is missing its cards');
  if(input.trigger!=null&&!object(input.trigger))throw bad('Invalid trigger');
  for(const k of ['conditions','actions'])if(input[k]!=null&&(!Array.isArray(input[k])||input[k].some(x=>!object(x))))throw bad('Invalid '+k);
  f.trigger=input.trigger==null?null:copy(input.trigger);
  f.conditions=copy(input.conditions||[]);f.actions=copy(input.actions||[]);
 }
 if(bytes(f)>MAX_FLOW)throw bad('Flow exceeds 2 MiB',413);
 return f;
}
function encode(flow){const json=JSON.stringify(canonical(flow));return {hash:hash(json),rawBytes:Buffer.byteLength(json),data:zlib.gzipSync(json).toString('base64')};}
function decode(v){const raw=zlib.gunzipSync(Buffer.from(v.data,'base64'),{maxOutputLength:MAX_FLOW});if(hash(raw)!==v.hash)throw Error('Revision integrity check failed');return JSON.parse(raw.toString());}
function cards(f){if(f.type==='advanced')return Object.entries(f.cards||{}).map(([key,value])=>({key,label:value.id||value.type||key,value}));return [...(f.trigger?[{key:'trigger',label:f.trigger.id||'trigger',value:f.trigger}]:[]),...['conditions','actions'].flatMap(group=>(f[group]||[]).map((value,i)=>({key:group+'/'+i,label:value.id||group,value})))];}
function diff(a,b){
 const ma=new Map(cards(a).map(c=>[c.key,c])),mb=new Map(cards(b).map(c=>[c.key,c]));
 const rows=[];for(const k of new Set([...ma.keys(),...mb.keys()])){const prev=ma.get(k),next=mb.get(k);const status=!prev?'added':!next?'removed':JSON.stringify(canonical(prev.value))!==JSON.stringify(canonical(next.value))?'changed':'unchanged';rows.push({key:k,label:next?.label||prev?.label,status,before:prev?.value||null,after:next?.value||null});}
 for(const k of ['name','enabled','folder'])if(a[k]!==b[k])rows.unshift({key:k,label:k,status:'changed',before:a[k],after:b[k]});
 return rows;
}
function walk(x,fn,path=[]){if(Array.isArray(x))x.forEach((v,i)=>walk(v,fn,[...path,i]));else if(object(x))Object.entries(x).forEach(([k,v])=>walk(v,fn,[...path,k]));else if(typeof x==='string')fn(x,path);}
function remap(flow,mapping){
 if(!object(mapping))return flow;
 const map=new Map(Object.entries(mapping));
 const mappingId=x=>typeof x==='string'&&/^[a-zA-Z0-9_.-]{1,128}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
 if(map.size>1000||[...map].some(([a,b])=>!mappingId(a)||!mappingId(b)))throw bad('Invalid reference mapping');
 function change(x,path=[]){
  if(Array.isArray(x))return x.map((v,i)=>change(v,[...path,i]));
  if(object(x))return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,change(v,[...path,k])]));
  if(typeof x!=='string'||path[0]==='name'||path[0]==='type')return x;
  const last=String(path.at(-1)||'').toLowerCase().replace(/[_-]/g,'');
  // Explicit map entries within card arguments may also represent custom app-specific IDs.
  if((path.includes('args')||/^(folder|device|deviceid|deviceuuid|flow|flowid|advancedflow|variable|variableid)$/.test(last))&&map.has(x))return map.get(x);
  return x.replace(/(homey:(?:device|app|flow|advancedflow):)([a-zA-Z0-9_.-]+)/g,(all,prefix,v)=>prefix+(map.get(v)||v))
   .replace(/(homey:manager:logic[|:])([a-fA-F0-9-]{36})/g,(all,prefix,v)=>prefix+(map.get(v)||v));
 }
 return normalize(change(flow));
}
module.exports={MAX_FLOW,MAX_ARCHIVE,bad,object,copy,bytes,id,iso,hash,validId,canonical,normalize,encode,decode,cards,diff,walk,remap};
