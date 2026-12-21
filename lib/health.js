'use strict';
const {walk,cards,validId}=require('./model');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const types={device:'devices',app:'apps',flow:'flows',advancedflow:'flows',variable:'variables',folder:'folders'};
function records(x){if(!x||typeof x!=='object')return null;return Object.entries(x).map(([key,v])=>({key,v,id:typeof v?.id==='string'?v.id:key}));}
function keyset(list){return new Set(list.flatMap(({key,v,id})=>[key,id,...[v?.ownerUri,v?.uri].filter(u=>typeof u==='string'&&typeof id==='string'&&!id.startsWith('homey:')).map(u=>u+':'+id)]));}
function readableTitle(value){if(typeof value==='string')return value;if(value&&typeof value==='object')for(const key of ['nl','en','de','fr',...Object.keys(value)])if(typeof value[key]==='string')return value[key];return null;}
function safeDetail({key,v,id},type){
 const d={id,name:String(v?.name||readableTitle(v?.titleFormatted)||readableTitle(v?.title)||id).slice(0,512)};
 if(type==='devices'){d.driverId=String(v?.driverId||v?.driverUri||'').slice(0,256);d.class=String(v?.class||'').slice(0,128);d.zone=String(v?.zone||'').slice(0,128);d.available=typeof v?.available==='boolean'?v.available:null;}
 if(['triggers','conditions','actions'].includes(type)){const specs=Array.isArray(v?.args)?v.args.filter(a=>a&&typeof a.name==='string'):[];d.deviceArgs=specs.filter(a=>a.type==='device').map(a=>({name:a.name,optional:a.required===false||a.optional===true}));d.argTypes=Object.fromEntries(specs.map(a=>[a.name,a.type||'unknown']));d.keys=[key,id,...[v?.ownerUri,v?.uri].filter(u=>typeof u==='string'&&!id.startsWith('homey:')).map(u=>u+':'+id)];}
 return d;
}
async function inventory(api,flows){
 const specs={devices:[api.devices,'getDevices'],apps:[api.apps,'getApps'],variables:[api.logic,'getVariables'],folders:[api.flow,'getFlowFolders'],tokens:[api.flowtoken,'getFlowTokens'],triggers:[api.flow,'getFlowCardTriggers'],conditions:[api.flow,'getFlowCardConditions'],actions:[api.flow,'getFlowCardActions']};
 const out={flows:new Set(flows.map(f=>f.id)),errors:[],details:{flows:flows.map(f=>({id:f.id,name:f.flow.name,type:f.type}))}};
 await Promise.all(Object.entries(specs).map(async([k,[manager,method]])=>{try{if(typeof manager?.[method]!=='function')throw Error('Not available');const list=records(await manager[method]({$cache:false}));if(!list)throw Error('Unavailable inventory');out[k]=keyset(list);out.details[k]=list.map(r=>safeDetail(r,k));}catch{out[k]=null;out.details[k]=[];out.errors.push(k);}}));return out;
}
function typedPath(path){
 const keys=path.map(x=>typeof x==='number'?'':String(x).toLowerCase().replace(/[_-]/g,''));
 const last=keys.at(-1),parent=keys.at(-2),grand=keys.at(-3);
 const classify=k=>{if(!k)return null;for(const [prefix,type] of Object.entries(types))if([prefix,prefix+'id',prefix+'ids',prefix+'uuid',prefix+'uuids',prefix+'s',prefix+'uri'].includes(k))return type;return null;};
 return classify(last)||((last==='id'||last==='uuid'||last==='value'||last==='uri'||!last)&&(classify(parent)||(!parent&&classify(grand))))||null;
}
function references(flow){
 const out=new Map();const add=(type,id,path)=>{if(typeof id==='string'&&id&&!out.has(type+':'+id))out.set(type+':'+id,{type,id,path:path.join('.')});};
 walk(flow,(value,path)=>{
  if(path[0]==='name'||path[0]==='type')return;
  let explicit=false;
  for(const m of value.matchAll(/homey:(device|app|flow|advancedflow):([a-zA-Z0-9_.-]+)/g)){add(types[m[1]],m[2],path);explicit=true;}
  for(const m of value.matchAll(/homey:manager:logic[|:]([a-fA-F0-9-]{36})/g)){add('variables',m[1],path);explicit=true;}
  for(const m of value.matchAll(/\[\[(homey:[^|\]]+\|[^\]]+)\]\]/g)){add('tokens',m[1].replace('|',':'),path);explicit=true;}
  if(String(path.at(-1)).toLowerCase()==='droptoken'&&value.startsWith('homey:')&&value.includes('|')){add('tokens',value.replace('|',':'),path);explicit=true;}
  const typed=typedPath(path);
  // A name, label, owner or capability is not a device ID. Explicitly typed arguments are.
  if(!explicit&&typed&&(validId(value)||(typed==='apps'&&/^[\w.-]+$/.test(value))))add(typed,value,path);
  else if(!explicit&&typed==='devices'&&value.trim())add('devices',value,path);
  else if(!explicit&&path.includes('args')&&UUID.test(value))add('unclassified',value,path);
 });
 for(const card of cards(flow)){
  const c=card.value,kind=flow.type==='advanced'?c.type:card.key==='trigger'?'trigger':card.key.split('/')[0].replace(/s$/,'');
  if(['trigger','action','condition'].includes(kind)&&typeof c.id==='string'&&c.id.startsWith('homey:'))add(kind+'s',c.id,[card.key]);
 }
 if(flow.folder)add('folders',flow.folder,['folder']);return [...out.values()];
}
function inspect(flow,inv){
 const refs=references(flow),found=new Set(refs.map(r=>r.type+':'+r.id));
 const ignoredAppArguments=new Set();
 // Device argument names can be app-defined; use Homey's Flow-card schema when available.
 for(const c of cards(flow)){
  const role=flow.type==='advanced'?c.value.type:c.key==='trigger'?'trigger':c.key.split('/')[0].replace(/s$/,'');
  const owner=c.value.ownerUri||c.value.uri||'',id=c.value.id;
  const catalog=inv.details?.[role+'s']||[];
  const card=catalog.find(d=>d.keys?.includes(id)||d.keys?.includes(owner+':'+id));
  const cardPath=flow.type==='advanced'?'cards.'+c.key:c.key;
  for(const [name,type] of Object.entries(card?.argTypes||{}))if(type!=='device'&&type!=='unknown'){
   ignoredAppArguments.add(cardPath+'.args.'+name);
  }
  for(const arg of card?.deviceArgs||[]){
   const value=c.value.args?.[arg.name];
   const raw=typeof value==='string'?value:value?.id||value?.uri||value?.deviceId;
   const deviceId=typeof raw==='string'?(raw.match(/^homey:device:([a-zA-Z0-9_-]+)/)?.[1]||raw):null;
   if(!deviceId&&arg.optional)continue;
   const key=deviceId||'(missing '+arg.name+')';
   if(!found.has('devices:'+key)){refs.push({type:'devices',id:key,path:c.key+'.args.'+arg.name});found.add('devices:'+key);}
  }
 }
 return refs.filter(r=>!([...ignoredAppArguments].some(path=>r.path===path||r.path?.startsWith(path+'.')))).map(r=>{
  if(r.type==='unclassified'){
   const matches=['devices','flows','variables','folders'].filter(k=>inv[k]?.has(r.id));
   if(matches.length===1)return {...r,type:matches[0],status:'ok',inferred:true};
   return {...r,status:'unknown'};
  }
  return {...r,status:inv[r.type]===null||inv[r.type]===undefined?'unknown':inv[r.type].has(r.id)?'ok':'missing'};
 });
}
module.exports={inventory,references,inspect,typedPath,UUID};
