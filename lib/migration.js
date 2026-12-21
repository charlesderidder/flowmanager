'use strict';
const {bad,object,remap,normalize}=require('./model');
const {inspect}=require('./health');
const {graph}=require('./analysis');
function removeMissingDeviceCards(flow,references){
 const missing=references.filter(r=>r.type==='devices'&&r.status==='missing'),missingIds=missing.map(r=>r.id),removed=[],next=structuredClone(flow);
 if(!missing.length)return {flow,removed,missingTrigger:false};
 if(flow.type==='standard'){
  const actions=new Set(),conditions=new Set();let missingTrigger=false;
  const containsMissing=value=>missingIds.some(id=>JSON.stringify(value).includes(id));
  if(containsMissing(flow.trigger))missingTrigger=true;
  flow.conditions?.forEach((card,index)=>{if(containsMissing(card))conditions.add(index);});
  flow.actions?.forEach((card,index)=>{if(containsMissing(card))actions.add(index);});
  for(const role of ['conditions','actions']){const indexes=role==='actions'?actions:conditions;for(const index of [...indexes].sort((a,b)=>b-a)){removed.push(role+'/'+index);next[role].splice(index,1);}}
  return {flow:next,removed,missingTrigger};
 }
 const affected=new Set(Object.entries(next.cards||{}).filter(([,card])=>missingIds.some(id=>JSON.stringify(card).includes(id))).map(([key])=>key));
 const missingTrigger=[...affected].some(key=>['trigger','start'].includes(flow.cards[key]?.type));
 for(const key of affected){removed.push(key);delete next.cards[key];}
 for(const card of Object.values(next.cards||{}))for(const field of ['outputSuccess','outputTrue','outputFalse','outputError','output','input'])if(Array.isArray(card[field]))card[field]=card[field].filter(target=>!affected.has(target));
 return {flow:next,removed,missingTrigger};
}
function planImport(source,list,inv,options={}){
 const mode=options.mode||'restoreAll';
 if(!['new','overwrite','restoreAll','history'].includes(mode))throw bad('Invalid restore mode');
 const entries=source.entries.filter(e=>mode==='history'||!e.deletedAt||options.includeDeleted===true);
 if(!entries.length)throw bad('No live flows selected');
 if(options.mapping!=null&&!object(options.mapping))throw bad('Invalid reference mapping');
 const mapping=object(options.mapping)?options.mapping:{};
 const byId=new Map(),live=new Map(list.map(f=>[f.id,f])),knownMap={},targets=new Set(),pending=new Set(),blockers=[],rows=[];
 for(const entry of entries){
  if(byId.has(entry.id))throw bad('Duplicate source Flow ID');
  byId.set(entry.id,entry);
 }
 for(const entry of entries){
  const targetId=mode==='new'||mode==='history'?null:(entries.length===1&&options.targetId?options.targetId:entry.id);
  const target=targetId?live.get(targetId):null;
  const row={entry,id:entry.id,type:entry.type,name:entry.versions[0].flow.name,versions:entry.versions.length,existing:!!target,targetId:target?.id||null,operation:mode==='history'?'history':target?'overwrite':'new'};
  if(mode==='overwrite'&&!target)blockers.push({flowId:entry.id,code:'targetMissing',id:targetId});
  if(target&&target.type!==entry.type)blockers.push({flowId:entry.id,code:'targetType',id:target.id});
  if(target&&targets.has(target.id))blockers.push({flowId:entry.id,code:'duplicateTarget',id:target.id});
  if(target){targets.add(target.id);if(target.id!==entry.id)knownMap[entry.id]=target.id;}
  if(row.operation==='new')pending.add(entry.id);
  rows.push(row);
 }
 const protectedMapping=Object.keys(mapping).filter(key=>byId.has(key)&&mode!=='history');
 if(protectedMapping.length)throw bad('Flow-to-flow mappings inside this archive are handled by Flow Manager');
 const virtual={...inv,flows:new Set([...(inv.flows||[]),...pending])};
 if(mode!=='history'&&!inv.devices)blockers.push({code:'deviceInventoryUnavailable'});
 for(const row of rows){
  row.flow=remap(row.entry.versions[0].flow,{...mapping,...knownMap});
  if(entries.length===1&&typeof options.name==='string'&&options.name.trim())row.flow=normalize({...row.flow,name:options.name.trim()});
  let refs=inspect(row.flow,virtual);
  if(options.partialRestore===true&&inv.devices){
   const partial=removeMissingDeviceCards(row.flow,refs);row.flow=partial.flow;row.removedCards=partial.removed;refs=inspect(row.flow,virtual);
   if(partial.missingTrigger)blockers.push({flowId:row.id,code:'missingTrigger',type:'devices'});
  }
  row.references=refs.map(r=>r.type==='flows'&&pending.has(r.id)?{...r,status:'planned'}:options.preserveUnknown===true&&r.type==='unclassified'&&r.status==='unknown'?{...r,status:'preserved'}:r);
  if(row.removedCards?.length)row.partial=true;
  if(mode!=='history'){
   for(const r of row.references)if(!['ok','planned','preserved'].includes(r.status))blockers.push({flowId:row.id,code:r.type==='devices'?'deviceBlocked':'referenceBlocked',...r});
   if(row.flow.type==='advanced')for(const d of graph(row.flow).dangling)blockers.push({flowId:row.id,code:'danglingCard',...d});
  }
 }
 // Dependencies on flows that need a new ID must be created first. Existing targets have stable IDs.
 const dependencies=new Map(rows.map(r=>[r.id,new Set(r.references.filter(x=>x.type==='flows'&&pending.has(x.id)).map(x=>x.id))]));
 const order=[],ready=rows.filter(r=>dependencies.get(r.id).size===0).map(r=>r.id),done=new Set();
 const consumers=new Map();for(const [id,deps] of dependencies)for(const d of deps){if(!consumers.has(d))consumers.set(d,[]);consumers.get(d).push(id);}
 while(ready.length){const id=ready.shift();if(done.has(id))continue;done.add(id);order.push(id);for(const consumer of consumers.get(id)||[]){const d=dependencies.get(consumer);d.delete(id);if(!d.size)ready.push(consumer);}}
 if(mode!=='history'&&done.size!==rows.length)for(const r of rows.filter(r=>!done.has(r.id)))blockers.push({flowId:r.id,code:'migrationCycle',id:r.id});
 // Device IDs and target candidates only, no capabilities, settings or credentials.
 const sourceMeta=new Map((source.sourceDevices||[]).map(d=>[d.id,d]));
 const missing=new Map();for(const r of rows)for(const ref of r.references)if(['devices','unclassified','variables','folders','flows','apps'].includes(ref.type)&&['missing','unknown'].includes(ref.status)){
  const key=ref.type+':'+ref.id;if(missing.has(key))continue;
  const src=sourceMeta.get(ref.id),candidates=ref.type==='unclassified'?['devices','variables','folders','flows'].flatMap(type=>(inv.details[type]||[]).map(d=>({...d,kind:type}))):inv.details[ref.type]||[];
  const matches=src?candidates.filter(d=>d.name===src.name&&src.driverId&&d.driverId===src.driverId):[];
  missing.set(key,{type:ref.type,id:ref.id,sourceName:src?.name||null,sourceDriver:src?.driverId||null,suggestion:matches.length===1?matches[0].id:null});
 }
 const result={mode,kind:source.kind,scope:source.scope||null,entries:rows.map(({flow,entry,...r})=>r),blockers,canApply:mode==='history'||blockers.length===0,unknownInventories:inv.errors,deviceInventoryVerified:!!inv.devices,excludedDeleted:source.entries.length-entries.length,order,mappings:[...missing.values()],targets:{devices:inv.details.devices||[],variables:inv.details.variables||[],folders:inv.details.folders||[],flows:inv.details.flows||[],apps:inv.details.apps||[]}};
 return {result,rows,knownMap,order};
}
module.exports={planImport};
