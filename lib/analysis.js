'use strict';
const {cards,canonical,hash,walk,decode}=require('./model');
const {inspect,references}=require('./health');
const connectionFields=/^(?:input|inputs|output|outputs|outputSuccess|outputTrue|outputFalse|outputError)$/i;
const cardUuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function connectionTargets(value){
 if(typeof value==='string')return [value];
 if(Array.isArray(value))return value.flatMap(connectionTargets);
 if(value&&typeof value==='object')return Object.values(value).flatMap(connectionTargets);
 return [];
}
function graph(flow){
 const nodes=flow.cards||{},keys=new Set(Object.keys(nodes)),edges=new Map([...keys].map(k=>[k,[]])),dangling=[];
 for(const [key,c] of Object.entries(nodes))for(const [field,value] of Object.entries(c)){
  if(!connectionFields.test(field))continue;
  for(const target of connectionTargets(value)){
   if(!keys.has(target)){if(cardUuid.test(target))dangling.push({card:key,target,field});continue;}
   edges.get(key).push(target);edges.get(target).push(key);
  }
 }
 const starts=Object.entries(nodes).filter(([,c])=>['trigger','start'].includes(c.type)).map(([k])=>k);
 const seen=new Set(),pending=[...starts];while(pending.length){const k=pending.pop();if(seen.has(k))continue;seen.add(k);pending.push(...edges.get(k));}
 return {dangling,unreachable:starts.length?Object.entries(nodes).filter(([k,c])=>!seen.has(k)&&!['note','comment'].includes(c.type)).map(([k])=>k):[]};
}
function signature(flow){const {name,folder,enabled,...body}=flow;if(body.type==='advanced')body.cards=Object.fromEntries(Object.entries(body.cards).map(([k,c])=>{const {x,y,...rest}=c;return [k,rest];}));return hash(JSON.stringify(canonical(body)));}
function analyze(list,inv,brokenByKey={}){
 const findings=[],rows=[],groups=new Map(),edges=new Map();
 const push=(item,code,severity,detail={},suggestion=code)=>findings.push({key:item.type+':'+item.id,flowId:item.id,name:item.flow.name,code,severity,detail,suggestion});
 for(const item of list){const f=item.flow,key=item.type+':'+item.id,refs=inspect(f,inv),broken=brokenByKey[key]??null;
  rows.push({key,name:f.name,broken,references:refs});
  if(broken===true)push(item,'homeyBroken','error');
  for(const r of refs)if(r.status!=='ok')push(item,r.status==='missing'?(r.type==='devices'?'missingDevice':'missingDependency'):'unverifiedReference',r.status==='missing'?'error':'warning',{type:r.type,id:r.id,path:r.path});
  if(f.type==='standard'){
   if(!f.actions.length)push(item,'noActions','warning');
   for(const role of ['actions','conditions']){const seen=new Map();f[role].forEach((c,i)=>{const h=hash(JSON.stringify(canonical(c)));if(seen.has(h))push(item,role==='actions'?'duplicateAction':'duplicateCondition','suggestion',{card:role+'/'+i,first:role+'/'+seen.get(h)});else seen.set(h,i);});}
  }else{
   const g=graph(f);for(const d of g.dangling)push(item,'danglingCard','error',d);for(const k of g.unreachable)push(item,'unreachableCard','suggestion',{card:k});
   if(!Object.values(f.cards).some(c=>c.type==='action'))push(item,'noActions','warning');
  }
  const sig=signature(f);if(!groups.has(sig))groups.set(sig,[]);groups.get(sig).push(item);
  edges.set(item.id,refs.filter(r=>r.type==='flows'&&r.status==='ok').map(r=>r.id));
 }
 for(const group of groups.values())if(group.length>1)for(const item of group)push(item,'duplicateFlow','suggestion',{other:group.filter(f=>f.id!==item.id).map(f=>f.flow.name)});
 // DFS colors identify back edges without flagging every unrelated flow.
 const colors=new Map(),stack=[],cyclic=new Set();
 // Homey archives are bounded but use an iterative stack for long chains.
 for(const k of edges.keys())if(!colors.has(k)){const frames=[{k,i:0}];colors.set(k,1);stack.push(k);while(frames.length){const frame=frames.at(-1),next=(edges.get(frame.k)||[])[frame.i++];if(next===undefined){colors.set(frame.k,2);frames.pop();stack.pop();continue;}if(!edges.has(next))continue;if(colors.get(next)===1){for(const member of stack.slice(stack.indexOf(next)))cyclic.add(member);}else if(!colors.has(next)){colors.set(next,1);stack.push(next);frames.push({k:next,i:0});}}}
 for(const item of list)if(cyclic.has(item.id))push(item,'flowCycle','warning');
 return {at:new Date().toISOString(),flowCount:list.length,rows,findings,unknownInventories:inv.errors,counts:{error:findings.filter(x=>x.severity==='error').length,warning:findings.filter(x=>x.severity==='warning').length,suggestion:findings.filter(x=>x.severity==='suggestion').length}};
}
function searchCards(entries,query,inv,includeHistory=false){
 const q=query.toLocaleLowerCase().trim(),results=[];let total=0,scanned=0,resultBytes=0;
 const names=new Map();for(const type of ['devices','apps','variables','triggers','conditions','actions'])for(const d of inv?.details?.[type]||[])for(const k of d.keys||[d.id])names.set(k,d.name);
 for(const entry of entries){if(entry.deletedAt&&!includeHistory)continue;for(const rev of (includeHistory?entry.versions:entry.versions.slice(0,1))){
  const f=rev.flow||decode(rev);scanned++;
  for(const c of cards(f)){
   const labels=new Set();walk(c.value,(v)=>{if(names.has(v))labels.add(names.get(v));for(const m of v.matchAll(/homey:(?:device|app|flow|advancedflow):([a-zA-Z0-9_.-]+)/g))if(names.has(m[1]))labels.add(names.get(m[1]));});
   const cardName=names.get(c.value.id)||names.get((c.value.ownerUri||c.value.uri||'')+':'+c.value.id)||c.label;
   if([f.name,c.key,cardName,...labels,JSON.stringify(c.value)].join(' ').toLocaleLowerCase().includes(q)){
    total++;const json=JSON.stringify(c.value);const record={key:entry.key,flowId:entry.flowId,name:f.name,type:f.type,revision:rev.id,at:rev.at,cardKey:c.key,label:cardName,related:[...labels],card:json.length>32000?{preview:json.slice(0,32000),truncated:true}:c.value};const size=Buffer.byteLength(JSON.stringify(record));if(results.length<500&&resultBytes+size<=5*1024*1024){results.push(record);resultBytes+=size;}
   }
  }
 }}
 return {query,total,truncated:total>results.length,scanned,results};
}
module.exports={analyze,searchCards,graph};
