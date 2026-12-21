'use strict';
const {bad,copy,id,iso,validId,normalize,decode,encode,bytes,diff,remap,object,MAX_ARCHIVE,cards}=require('./model');
const {inventory,inspect,references}=require('./health');
const {zip,parseFile}=require('./zip');
const dav=require('./dav');
const {notification}=require('./i18n');
const {planImport}=require('./migration');
const {analyze,searchCards,graph}=require('./analysis');
function methods(type){return type==='advanced'?['getAdvancedFlow','createAdvancedFlow','updateAdvancedFlow','advancedflow']:['getFlow','createFlow','updateFlow','flow'];}
function payload(flow){const {type,...body}=flow;return {...body,enabled:false};}
function scheduledSlot(config,now=new Date()){
 if(config.backupSchedule==='interval')return null;
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:config.backupTimezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 const day=new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day));
 const before=parts.hour+':'+parts.minute<config.backupTime;
 let offset=config.backupSchedule==='weekly'?(day.getUTCDay()-config.backupWeekday+7)%7:0;
 if(offset===0&&before)offset=config.backupSchedule==='weekly'?7:1;
 day.setUTCDate(day.getUTCDate()-offset);return config.backupSchedule+':'+config.backupTimezone+':'+config.backupTime+':'+day.toISOString().slice(0,10);
}
class Manager{
 constructor({store,api,config,saveConfig,flowWrite,notify,flowEvents,logger=console}){Object.assign(this,{store,api,config,saveConfig,flowWrite,notify,flowEvents,logger});this.queue=Promise.resolve();this.status={syncedAt:null,error:null,connected:false};this.known=[];this.handlers=[];this.healthNotified=new Set(store.state.notificationKeys||[]);this.lastHealthAt=0;this.analysisReport=null;}
 async emitFlowEvent(name,...args){try{await this.flowEvents?.[name]?.(...args);}catch(e){this.logger.error?.('Flow card event '+name+' failed:',e.message);}}
 run(fn){const next=this.queue.then(fn);this.queue=next.catch(()=>{});return next;}
 async start(){if(this.api){const events=['flow','advancedflow'];for(const event of events){for(const verb of ['create','update','delete']){const fn=f=>{let snapshot=f;try{if(object(f))snapshot=copy(f);}catch{}this.run(()=>this.event(event,verb,snapshot)).catch(e=>this.fail(e));};this.api.flow.on(event+'.'+verb,fn);this.handlers.push([event+'.'+verb,fn]);}}await this.connectManagers();await this.run(()=>this.sync()).catch(e=>this.fail(e));}}
 async connectManagers(){try{if(!this.api.flow.isConnected?.())await this.api.flow.connect();this.status.connected=true;}catch(e){this.status.connected=false;this.fail(e);}try{if(this.api.flowtoken&&!this.api.flowtoken.isConnected?.())await this.api.flowtoken.connect();}catch(e){this.logger.error?.('Flow token connection:',e.message);}}
 async stop(){for(const [e,f] of this.handlers)this.api?.flow?.removeListener(e,f);this.handlers=[];await this.queue;try{await this.api?.flow?.disconnect();await this.api?.flowtoken?.disconnect();}catch{}}
 fail(e){this.status.error=String(e.message||e);this.logger.error?.('Flow Manager:',this.status.error);}
 async alert(message){if(this.config.notifications)try{await this.notify?.(message);}catch(e){this.logger.error?.('Notification failed:',e.message);}}
 async fetchFlows(){if(!this.api)throw bad('Homey API unavailable',503);const [normal,advanced]=await Promise.all([this.api.flow.getFlows({$cache:false}),this.api.flow.getAdvancedFlows({$cache:false})]);if(!object(normal)||!object(advanced))throw Error('Incomplete Flow inventory');const result=[];for(const [collection,type] of [[normal,'standard'],[advanced,'advanced']])for(const [key,f] of Object.entries(collection)){const fid=f.id||key;if(!validId(fid))throw Error('Invalid Flow ID in Homey inventory');result.push({id:fid,type,flow:normalize(f,type),item:f});}return result;}
 async sync(){const list=await this.fetchFlows();const keys=new Set(list.map(f=>f.type+':'+f.id));const deleted=await this.store.transaction(s=>{const removed=[];for(const item of list){const r=this.store.capture(s,item.id,item.flow,'sync');if(r.changed)this.store.log(s,'capture',item.flow.name);}
 for(const e of Object.values(s.entries))if(!e.deletedAt&&!keys.has(e.key)){e.deletedAt=iso();const name=decode(e.versions[0]).name;removed.push(name);this.store.log(s,'deleted',name,'warning');}
 this.store.prune(s,this.config);return removed;});
 this.known=list;try{const folders=await this.api.flow.getFlowFolders({$cache:false});this.folderNames=Object.fromEntries(Object.entries(folders).map(([k,f])=>[f.id||k,f.name||k]));}catch{}this.status.syncedAt=iso();this.status.error=null;if(deleted.length)await this.alert(notification(this.config.language,'trash',deleted.length));return {count:list.length,deleted:deleted.length};}
 async event(event,verb,f){const type=event==='advancedflow'?'advanced':'standard';const fid=typeof f==='string'?f:f?.id;if(!validId(fid))return this.sync();
 if(verb==='delete'){const name=await this.store.transaction(s=>{let e=s.entries[type+':'+fid];if(!e&&object(f)){try{this.store.capture(s,fid,normalize(f,type),'delete');e=s.entries[type+':'+fid];}catch{}}if(!e||e.deletedAt)return null;e.deletedAt=iso();const name=decode(e.versions[0]).name;this.store.log(s,'deleted',name,'warning');this.store.prune(s,this.config);return name;});if(name)await this.alert(notification(this.config.language,'deleted',name));return;}
 let flow;try{if(!object(f)||typeof f.enabled!=='boolean'||(type==='advanced'?!object(f.cards):!Array.isArray(f.actions)||!Array.isArray(f.conditions)))throw Error('Partial event');flow=normalize(f,type);}catch{const [get]=methods(type);flow=normalize(await this.api.flow[get]({id:fid,$cache:false}),type);}
 await this.store.transaction(s=>{const r=this.store.capture(s,fid,flow,verb);if(r.changed)this.store.log(s,'capture',flow.name);this.store.prune(s,this.config);});}
 overview(){return {...this.store.overview(this.config),status:copy(this.status),folderNames:copy(this.folderNames||{}),analysisSummary:this.analysisReport?{at:this.analysisReport.at,flowCount:this.analysisReport.flowCount,counts:this.analysisReport.counts}:null};}
 revision(key,rev){const {entry,version,flow}=this.store.revision(this.store.state,key,rev);return {key:entry.key,id:entry.flowId,deletedAt:entry.deletedAt,revision:version.id,at:version.at,pinned:version.pinned,flow};}
 async flowView(key,rev){
  const result=this.revision(key,rev),list=await this.fetchFlows(),inv=await inventory(this.api,list),views=[];
  for(const card of cards(result.flow)){
   const value=card.value,role=result.flow.type==='advanced'?value.type:card.key==='trigger'?'trigger':card.key.split('/')[0].replace(/s$/,'');
   const catalog=inv.details?.[role+'s']||[],owner=value.ownerUri||value.uri||'',match=catalog.find(x=>x.keys?.includes(value.id)||x.keys?.includes(owner+':'+value.id));
   const deviceNames=[],raw=JSON.stringify(value);
   for(const d of inv.details.devices||[])if(raw.includes(d.id))deviceNames.push(d.name);
   views.push({key:card.key,type:role,title:match?.name||value.title||value.titleFormatted||value.id||value.type||card.key,ownerUri:owner,deviceNames:[...new Set(deviceNames)]});
  }
  return {...result,cards:views,unknownInventories:inv.errors};
 }
 compare(key,a,b){return diff(this.revision(key,a).flow,this.revision(key,b).flow);}
 async pin(key,revision,pinned){if(typeof pinned!=='boolean')throw bad('Invalid favorite');return this.store.transaction(s=>{const {version}=this.store.revision(s,key,revision);version.pinned=pinned;this.store.log(s,'favorite',key);this.store.prune(s,this.config);return {pinned};});}
 async purge(key){return this.store.transaction(s=>{const e=this.store.entry(s,key);if(!e.deletedAt)throw bad('Only trash entries can be purged');if(e.versions.some(v=>v.pinned))throw bad('Unfavorite protected versions first');delete s.entries[key];this.store.log(s,'purge',key,'warning');return {ok:true};});}
 async inspect(flow,flowId=null){const list=await this.fetchFlows(),inv=await inventory(this.api,list);const inbound=flowId?list.filter(f=>f.id!==flowId&&references(f.flow).some(r=>r.type==='flows'&&r.id===flowId)).map(f=>({id:f.id,name:f.flow.name,type:f.type})):[];return {references:inspect(flow,inv),inbound,unknownInventories:inv.errors};}
 async health(){
  const list=await this.fetchFlows(),inv=await inventory(this.api,list),broken={};
  // Respect Homey SDK isBroken() and report failures as unknown instead of guessing.
  for(const item of list){let result=null;try{if(typeof item.item.isBroken==='function')result=await item.item.isBroken();}catch{}broken[item.type+':'+item.id]=result;}
  const report=analyze(list,inv,broken),badKeys=new Set(report.findings.filter(r=>r.severity!=='suggestion').map(r=>r.key+'|'+r.code+'|'+JSON.stringify(r.detail||{})));
  const newly=[...badKeys].filter(k=>!this.healthNotified.has(k));this.healthNotified=badKeys;
  if(newly.length){await this.store.transaction(s=>{s.notificationKeys=[...badKeys];s.notificationKeys=s.notificationKeys.slice(0,10000);this.store.log(s,'health',newly.length+' new issue(s) detected','warning');});await this.alert(notification(this.config.language,'health',newly.length));await this.emitFlowEvent('newIssues',newly.length);}
  else if(JSON.stringify(this.store.state.notificationKeys||[])!==JSON.stringify([...badKeys]))await this.store.transaction(s=>{s.notificationKeys=[...badKeys];});
  this.analysisReport=report;this.lastHealthAt=Date.now();return report;
 }
 async search(query,includeHistory=false){
  if(typeof query!=='string'||!query.trim()||query.length>256)throw bad('Enter a search term (maximum 256 characters)');
  let inv=null;try{const list=await this.fetchFlows();inv=await inventory(this.api,list);}catch{}
  const entries=Object.values(this.store.state.entries).filter(e=>includeHistory||!e.deletedAt);
  return searchCards(entries,query,inv,includeHistory);
 }
 async restore(flow,options={}){
  if(options.confirm!==true)throw bad('Explicit confirmation required');
  if(!['new','overwrite'].includes(options.mode))throw bad('Invalid restore mode');
  if(!this.api)throw bad('Homey API unavailable',503);
  flow=remap(normalize(flow),options.mapping);
  const check=await this.inspect(flow);const missing=check.references.filter(r=>r.status!=='ok'&&!(options.preserveUnknown===true&&r.type==='unclassified'&&r.status==='unknown'));
  if(check.unknownInventories.includes('devices'))throw bad('Device inventory unavailable; restore blocked',409);
  if(missing.length)throw bad('Missing dependencies or unverified references; restore blocked: '+missing.map(r=>r.type+':'+r.id).join(', '),409);
  if(flow.type==='advanced'&&graph(flow).dangling.length)throw bad('Advanced Flow has missing card connections; restore blocked',409);
  if(options.name!==undefined&&options.name!=='')flow=normalize({...flow,name:options.name});
  const [get,create,update,field]=methods(flow.type);let targetId=options.targetId;
  if(options.mode==='overwrite'){
   if(!validId(targetId))throw bad('Select an existing Flow ID');const current=normalize(await this.api.flow[get]({id:targetId,$cache:false}),flow.type);
   // Commit safety snapshot before any network mutation, even when retention is exhausted.
   await this.store.transaction(s=>{this.store.capture(s,targetId,current,'before-restore',true);this.store.log(s,'pre-restore',current.name,'warning');});
  }else targetId=null;
  let result;try{const body=payload(flow);if(options.mode==='new'&&body.folder===null)delete body.folder;result=this.flowWrite?(options.mode==='overwrite'?await this.flowWrite(flow.type,'update',targetId,body):await this.flowWrite(flow.type,'create',null,body)):(options.mode==='overwrite'?await this.api.flow[update]({id:targetId,[field]:body}):await this.api.flow[create]({[field]:body}));}catch(e){await this.store.transaction(s=>this.store.log(s,'restore-error',flow.name+': '+e.message,'error'));throw e;}
  const actualId=targetId||result?.id;if(!validId(actualId))throw Error('Homey did not return a valid Flow ID; inspect Homey before retrying');
  let actual=await this.api.flow[get]({id:actualId,$cache:false});
  if(actual.enabled!==false){if(this.flowWrite)await this.flowWrite(flow.type,'update',actualId,{enabled:false});else await this.api.flow[update]({id:actualId,[field]:{enabled:false}});actual=await this.api.flow[get]({id:actualId,$cache:false});}
  if(actual.enabled!==false)throw Error('Flow exists, but disabled status could not be verified; inspect Homey immediately');
  await this.store.transaction(s=>{this.store.capture(s,actualId,normalize(actual,flow.type),'restore');this.store.log(s,'restored',actual.name);this.store.prune(s,this.config);});
  return {id:actualId,type:flow.type,name:actual.name,enabled:false,missing,unknownInventories:check.unknownInventories};
 }
 exportArchive(keys){const entries=Object.values(this.store.state.entries).filter(e=>!keys||keys.includes(e.key)).map(e=>({id:e.flowId,type:e.type,deletedAt:e.deletedAt,versions:e.versions.map(v=>({id:v.id,at:v.at,reason:v.reason,pinned:v.pinned,flow:decode(v)}))}));return {format:'flow-manager',version:1,exportedAt:iso(),entries};}
 async fullArchive(includeHistory=false){
  await this.sync();
  const live=this.known,keys=live.map(f=>f.type+':'+f.id);
  const archive=this.exportArchive(includeHistory?undefined:keys);
  if(!includeHistory)for(const e of archive.entries)e.versions=e.versions.slice(0,1);
  // Device metadata deliberately excludes settings and capability values.
  const inv=await inventory(this.api,live);
  return {...archive,scope:includeHistory?'history':'live',sourceDevices:inv.details.devices||[],sourceDeviceInventoryVerified:!!inv.devices};
 }
 importData(value){
  if(object(value)&&value.format==='flow-manager'){
   if(value.version!==1||!Array.isArray(value.entries)||value.entries.length>10000)throw bad('Unsupported archive format');
   const entries=value.entries.map(e=>{if(!validId(e?.id)||!['advanced','standard'].includes(e.type)||!Array.isArray(e.versions)||!e.versions.length||e.versions.length>10000)throw bad('Invalid history entry');return {id:e.id,type:e.type,deletedAt:typeof e.deletedAt==='string'?e.deletedAt:null,versions:e.versions.map(v=>{const flow=normalize(v.flow,e.type);return {flow,at:Number.isFinite(Date.parse(v.at))?new Date(v.at).toISOString():iso(),pinned:v.pinned===true,reason:'imported'};})};});
   if(bytes(entries)>MAX_ARCHIVE)throw bad('Archive too large',413);const sourceDevices=Array.isArray(value.sourceDevices)?value.sourceDevices.slice(0,10000).filter(d=>object(d)&&validId(d.id)).map(d=>({id:d.id,name:String(d.name||d.id).slice(0,512),driverId:String(d.driverId||'').slice(0,256)})):[];return {kind:'archive',scope:value.scope,entries,sourceDevices};
  }
  const arr=Array.isArray(value)?value:[value?.flow||value];if(!arr.length||arr.length>1000)throw bad('Invalid flow list');return {kind:'flows',entries:arr.map(f=>({id:validId(f?.id)?f.id:id(),type:normalize(f).type,versions:[{flow:normalize(f),at:iso(),pinned:false,reason:'imported'}]}))};
 }
 async preflight(value,options={}){
  const src=this.importData(value),list=await this.fetchFlows(),inv=await inventory(this.api,list);
  return planImport(src,list,inv,options);
 }
 async preview(value,options={}){return (await this.preflight(value,options)).result;}
 async merge(value){const src=this.importData(value);return this.store.transaction(s=>{let count=0;for(const imported of src.entries){const key=imported.type+':'+imported.id;const e=s.entries[key]||(s.entries[key]={key,flowId:imported.id,type:imported.type,deletedAt:iso(),versions:[]});const current=e.versions[0],hashes=new Map(e.versions.map(v=>[v.hash,v]));for(const v of imported.versions){const packed=encode(v.flow);if(hashes.has(packed.hash)){if(v.pinned)hashes.get(packed.hash).pinned=true;continue;}const record={id:id(),at:v.at,pinned:v.pinned,reason:v.reason,...packed};hashes.set(record.hash,record);e.versions.push(record);count++;}
 e.versions.sort((a,b)=>b.at.localeCompare(a.at));if(current&&!e.deletedAt){e.versions.splice(e.versions.indexOf(current),1);e.versions.unshift(current);}}
 this.store.log(s,'import-history',count+' revision(s) imported');this.store.prune(s,this.config);return {imported:count};});}
 async importApply(value,options={}){
  if(options.confirm!==true)throw bad('Explicit confirmation required');
  if(options.mode==='history')return this.merge(value);
  // Re-run the entire preflight against fresh inventories; no flow is mutated when any blocker exists.
  const plan=await this.preflight(value,options);
  if(!plan.result.canApply)return {blocked:true,preflight:plan.result,results:[]};
  const byId=new Map(plan.rows.map(r=>[r.id,r])),actual={...plan.knownMap},results=[];
  for(const sourceId of plan.order){
   const row=byId.get(sourceId);
   try{
    const f=remap(row.flow,actual);
    const restored=await this.restore(f,{mode:row.operation,targetId:row.targetId,confirm:true,preserveUnknown:options.preserveUnknown===true});
    actual[sourceId]=restored.id;results.push({source:sourceId,...restored,ok:true});
   }catch(err){
    results.push({source:sourceId,name:row.name,ok:false,error:err.message});
    // Stop so dependent flows cannot be created using stale IDs after a failed mutation.
    for(const id of plan.order.slice(plan.order.indexOf(sourceId)+1))results.push({source:id,name:byId.get(id).name,ok:false,skipped:true,error:'Stopped after previous failure'});
    break;
   }
  }
  return {results,idMapping:actual,partial:results.some(r=>!r.ok)};
 }
 async bulkSource(keys){
  if(!Array.isArray(keys)||!keys.length||keys.length>1000)throw bad('Select flows');
  return {format:'flow-manager',version:1,entries:[...new Set(keys)].map(key=>{const r=this.revision(key);return {id:r.id,type:r.flow.type,deletedAt:null,versions:[{flow:r.flow,at:r.at}]};})};
 }
 async bulkRestore(keys,options){return this.importApply(await this.bulkSource(keys),options);}
 async backupOperation(){const cfg=this.config;const name='flow-manager-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+id().slice(0,8)+'.zip';const data=zip(await this.fullArchive(true));const result={name,at:iso(),bytes:0,destinations:{},archiveBytes:data.length};
 if(cfg.localBackup)try{result.bytes=await this.store.writeBackup(name,data);result.destinations.local='ok';}catch(e){result.destinations.local='error: '+e.message;}
 for(const k of ['nas','webdav'])if(cfg[k].enabled)try{await dav.put(cfg[k],name,data);result.destinations[k]='ok';}catch(e){result.destinations[k]='error: '+e.message;}
 if(!Object.keys(result.destinations).length)throw bad('No backup destination selected');
 const expired=await this.store.transaction(s=>{s.backups.unshift(result);s.lastBackup=result.at;const removed=[];let localBytes=s.backups.reduce((n,b)=>n+b.bytes,0),localCount=s.backups.filter(b=>b.bytes).length;for(let i=s.backups.length-1;i>=1;i--){const b=s.backups[i];if(b.bytes&&(localCount>cfg.backupKeep||localBytes>cfg.backupMaxMiB*1024*1024)){removed.push(b.name);localBytes-=b.bytes;localCount--;b.bytes=0;b.destinations.local='expired';}}s.backups=s.backups.slice(0,500);this.store.log(s,'backup',name,Object.values(result.destinations).every(x=>x==='ok')?'info':'warning');return removed;});
 for(const n of expired)await this.store.deleteBackup(n).catch(e=>this.fail(e));const failed=Object.values(result.destinations).some(x=>x!=='ok');if(failed)await this.alert(notification(this.config.language,'backup'));await this.emitFlowEvent('backupFinished',result,!failed);return result;}
 async backup(){try{return await this.backupOperation();}catch(e){await this.emitFlowEvent('backupFailed',e.message||String(e));throw e;}}
 async listWebDavFolders(location,input={}){if(!['nas','webdav'].includes(location))throw bad('Invalid destination');const saved=this.config[location],dest={...saved,...input};if(!dest.password)dest.password=saved.password;return dav.list(dest);}
 async retrieve(name,location){const b=this.store.state.backups.find(b=>b.name===name);if(!b)throw bad('Backup not found',404);if(location==='local'&&b.bytes)return this.store.readBackup(name);if(['nas','webdav'].includes(location)&&b.destinations[location]==='ok'&&this.config[location].enabled)return dav.get(this.config[location],name);throw bad('Backup unavailable',404);}
 async tick(){if(this.api?.flow?.isConnected&&!this.api.flow.isConnected())await this.connectManagers();await this.sync();if(this.config.backupEnabled){const now=Date.now(),slot=scheduledSlot(this.config),missedKey=slot||'interval:'+Math.floor(now/(this.config.backupIntervalHours*3600000));const due=slot?slot!==this.store.state.lastScheduleKey:(!this.store.state.lastBackup||now-Date.parse(this.store.state.lastBackup)>=this.config.backupIntervalHours*3600000);if(due){try{await this.backup();if(slot)await this.store.transaction(s=>{s.lastScheduleKey=slot;delete s.lastFailedScheduleKey;});else await this.store.transaction(s=>{delete s.lastFailedScheduleKey;});}catch(e){const firstFailure=this.store.state.lastFailedScheduleKey!==missedKey;await this.store.transaction(s=>{s.lastFailedScheduleKey=missedKey;this.store.log(s,'backup-missed',e.message,'error');});if(firstFailure)await this.alert(notification(this.config.language,'backupMissed'));throw e;}}}if(this.config.autoAnalysis&&Date.now()-this.lastHealthAt>=this.config.analysisIntervalMinutes*60000)await this.health();}
}
module.exports={Manager,scheduledSlot};
