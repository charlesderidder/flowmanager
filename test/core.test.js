'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{EventEmitter}=require('node:events');
const {Store}=require('../lib/store'),{Manager}=require('../lib/manager'),{loadConfig,setConfig,publicConfig,verify}=require('../lib/config'),{normalize,diff,encode,decode,remap}=require('../lib/model'),{zip,unzip,parseFile}=require('../lib/zip'),{WebServer,isLocal,hostAllowed}=require('../lib/server'),{dispatch}=require('../lib/service');
const standard=(id='one',name='Kitchen',args={})=>({id,name,enabled:true,folder:null,trigger:{id:'test-trigger',uri:'homey:app:example.app'},conditions:[],actions:[{id:'action',uri:'homey:app:example.app',args}]});
const advanced=(id='adv',name='Advanced')=>({id,name,enabled:true,folder:null,cards:{a:{id:'test-advanced',type:'action',uri:'homey:app:example.app',args:{}}}});
async function setup(t){const dir=await fs.mkdtemp(path.join(os.tmpdir(),'flow-manager-test-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));const key=crypto.randomBytes(32),store=new Store(dir,key);await store.init();const normal={one:standard()},ad={adv:advanced()},flow=new EventEmitter();
 let sequence=1;const calls=[];Object.assign(flow,{connect:async()=>{},disconnect:async()=>{},getFlows:async()=>structuredClone(normal),getAdvancedFlows:async()=>structuredClone(ad),getFlowFolders:async()=>({}),getFlow:async({id})=>{if(!normal[id])throw Error('Missing standard flow');return structuredClone(normal[id]);},getAdvancedFlow:async({id})=>{if(!ad[id])throw Error('Missing advanced flow');return structuredClone(ad[id]);},createFlow:async({flow})=>{const id='new-'+sequence++;calls.push(['create',flow]);return normal[id]={...flow,id};},createAdvancedFlow:async({advancedflow})=>{const id='new-'+sequence++;calls.push(['createAdvanced',advancedflow]);return ad[id]={...advancedflow,id};},updateFlow:async({id,flow})=>{calls.push(['update',id,flow]);return normal[id]={...normal[id],...flow,id};},updateAdvancedFlow:async({id,advancedflow})=>{calls.push(['updateAdvanced',id,advancedflow]);return ad[id]={...ad[id],...advancedflow,id};}});
 const api={flow,devices:{getDevices:async()=>({})},apps:{getApps:async()=>({'example.app':{id:'example.app'}})},logic:{getVariables:async()=>({})}};const alerts=[];const m=new Manager({store,api,config:loadConfig({}),notify:async x=>alerts.push(x),logger:{error:()=>{}}});
 await m.sync();return {m,store,dir,key,normal,ad,calls,alerts,api};
}
test('automatic discovery and deduplication, metadata, encrypted persistence',async t=>{const {m,store,dir,key,normal}=await setup(t);assert.equal(m.overview().entries.length,2);await m.sync();assert.equal(m.overview().entries[0].versions.length,1);normal.one.name='Kitchen changed';normal.one.enabled=false;await m.sync();const r=m.revision('standard:one');assert.equal(r.flow.enabled,false);assert.equal(m.overview().entries.find(e=>e.id==='one').versions.length,2);const raw=await fs.readFile(path.join(dir,'archive.enc'));assert.equal(raw.includes(Buffer.from('Kitchen changed')),false);assert.equal(raw.length,m.overview().archiveBytes);const s2=new Store(dir,key);await s2.init();assert.deepEqual(s2.state,store.state);await assert.rejects(new Store(dir,crypto.randomBytes(32)).init());});
test('trash preserves all history and favorite survives retention',async t=>{const {m,normal}=await setup(t);normal.one.name='V2';await m.sync();const old=m.overview().entries.find(e=>e.id==='one').versions[1].id;await m.pin('standard:one',old,true);m.config.maxVersions=1;normal.one.name='V3';await m.sync();assert.equal(m.overview().entries.find(e=>e.id==='one').versions.length,2);delete normal.one;await m.sync();const e=m.overview().entries.find(e=>e.id==='one');assert.ok(e.deletedAt);assert.equal(e.versions.length,2);await assert.rejects(m.purge(e.key),/Unfavorite/);});
test('partial enumeration failure does not mark flows deleted',async t=>{const {api,m}=await setup(t);api.flow.getAdvancedFlows=async()=>{throw Error('Offline');};await assert.rejects(m.sync(),/Offline/);assert.ok(m.overview().entries.every(e=>!e.deletedAt));});
test('overwrite commits protected current snapshot before API mutation and disables',async t=>{const {m,normal,store,api}=await setup(t);normal.one.name='New live version';const update=api.flow.updateFlow;api.flow.updateFlow=async args=>{assert.equal(store.state.entries['standard:one'].versions[0].pinned,true);assert.equal(decode(store.state.entries['standard:one'].versions[0]).name,'New live version');return update(args);};const result=await m.restore(m.revision('standard:one').flow,{mode:'overwrite',targetId:'one',confirm:true});assert.equal(result.enabled,false);assert.equal(normal.one.name,'Kitchen');assert.equal(normal.one.enabled,false);});
test('advanced import / restore as new and reference checks',async t=>{const {m,ad}=await setup(t);const f=normalize(advanced());const r=await m.restore(f,{mode:'new',confirm:true});assert.equal(ad[r.id].enabled,false);const missing=normalize(standard('one','Missing',{device:{id:'12345678-1234-1234-1234-123456789012'}}));await assert.rejects(m.restore(missing,{mode:'new',confirm:true}),/Missing dependencies/);await assert.rejects(m.restore(f,{mode:'new'}),/confirmation/);});
test('legacy JSON, archive ZIP and archive merge with live version preserved',async t=>{const {m,normal}=await setup(t);const legacy={type:'standard',name:'Old',trigger:{id:'x'},conditions:[],actions:[]};assert.equal((await m.preview(legacy)).kind,'flows');const archive=m.exportArchive(),buf=zip(archive);assert.deepEqual(unzip(buf),archive);assert.deepEqual(parseFile(Buffer.from(JSON.stringify(legacy))),legacy);const broken=Buffer.from(buf);broken[50]^=255;assert.throws(()=>unzip(broken));normal.one.name='Different';await m.sync();await m.merge(archive);assert.equal(m.revision('standard:one').flow.name,'Different');const history=await m.importApply(legacy,{mode:'history',confirm:true});assert.equal(history.imported,1);assert.ok(m.overview().entries.some(e=>e.name==='Old'&&e.deletedAt));});
test('local backup encryption and download',async t=>{const {m,dir}=await setup(t);const result=await m.backup();assert.equal(result.destinations.local,'ok');const disk=await fs.readFile(path.join(dir,result.name+'.enc'));assert.equal(disk.subarray(0,4).toString(),'FM01');const b=await m.retrieve(result.name,'local');assert.equal(unzip(b).entries.length,2);});
test('WebDAV backup upload and retrieval plus independent failure',async t=>{const {m}=await setup(t);const http=require('node:http');let saved;const server=http.createServer(async(req,res)=>{if(req.url.startsWith('/bad/')){res.writeHead(503).end();return;}if(req.method==='PUT'){const chunks=[];for await(const c of req)chunks.push(c);saved=Buffer.concat(chunks);res.writeHead(201).end();}else if(req.method==='GET'){res.writeHead(200).end(saved);}else res.writeHead(405).end();});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());const base='http://127.0.0.1:'+server.address().port;m.config=setConfig(m.config,{nas:{enabled:true,url:base+'/good/',allowHttp:true},webdav:{enabled:true,url:base+'/bad/',allowHttp:true}});const backup=await m.backup();assert.equal(backup.destinations.nas,'ok');assert.match(backup.destinations.webdav,/503/);assert.equal(unzip(await m.retrieve(backup.name,'nas')).entries.length,2);});
test('password redaction and local addresses',()=>{let s=loadConfig({});assert.throws(()=>setConfig(s,{webEnabled:true}),/password/);s=setConfig(s,{webEnabled:true,password:'longpassword12'});assert.equal(verify('longpassword12',s.passwordHash),true);assert.equal(verify('bad',s.passwordHash),false);assert.equal(publicConfig(s).passwordHash,undefined);assert.equal(isLocal('::ffff:192.168.1.1'),true);assert.equal(isLocal('8.8.8.8'),false);assert.equal(hostAllowed('evil.example:8088'),false);});
test('web authentication, CSRF, traversal, real dispatcher',async t=>{const {m}=await setup(t);m.config=setConfig(m.config,{webEnabled:true,password:'longpassword12',port:8088});const app={manager:m,webStatus:()=>({}),configure:()=>({})};const w=new WebServer(app,path.join(__dirname,'../web'));await w.start({...m.config,port:0});t.after(()=>w.stop());const port=w.server.address().port,base='http://127.0.0.1:'+port,headers={Authorization:'Basic '+Buffer.from('admin:longpassword12').toString('base64')};assert.equal((await fetch(base)).status,401);assert.equal((await fetch(base,{headers})).status,200);assert.equal((await fetch(base+'/api/overview',{headers})).status,200);assert.equal((await fetch(base+'/api/manage',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:'{"action":"sync"}'})).status,403);assert.equal((await fetch(base+'/api/manage',{method:'POST',headers:{...headers,'X-Flow-Manager':'1','Content-Type':'application/json',Origin:'https://evil.example'},body:'{"action":"sync"}'})).status,403);const r=await fetch(base+'/api/manage',{method:'POST',headers:{...headers,'X-Flow-Manager':'1','Content-Type':'application/json'},body:'{"action":"sync"}'});assert.equal(r.status,200);assert.equal((await r.json()).count,2);assert.equal((await fetch(base+'/../app.json',{headers})).status,404);});
test('card diff and canonical hash',()=>{const a=normalize(standard()),b=normalize(standard('one','Kitchen',{x:1}));assert.equal(diff(a,b).filter(x=>x.status==='changed').length,1);assert.equal(encode({a:1,b:2}).hash,encode({b:2,a:1}).hash);assert.equal(remap(b,{'one':'two'}).name,'Kitchen');});

test('daily and weekly schedule uses selected timezone and catch-up slot',()=>{const {scheduledSlot}=require('../lib/manager');const c={backupSchedule:'daily',backupTimezone:'Europe/Amsterdam',backupTime:'03:00',backupWeekday:1};assert.match(scheduledSlot(c,new Date('2026-12-21T01:00:00Z')),/2026-12-20$/);assert.match(scheduledSlot(c,new Date('2026-12-21T03:00:00Z')),/2026-12-21$/);c.backupSchedule='weekly';assert.match(scheduledSlot(c,new Date('2026-12-21T01:00:00Z')),/2026-12-14$/);});

test('strict import blocks all mutations when device absent, including legacy allowMissing',async t=>{
 const {m,calls,api}=await setup(t);
 const f=standard('source','Device flow',{device:{id:'missing-device'}});
 let result=await m.importApply(f,{mode:'new',confirm:true,allowMissing:true});
 assert.equal(result.blocked,true);assert.equal(calls.length,0);assert.ok(result.preflight.blockers.some(b=>b.code==='deviceBlocked'));
 api.devices.getDevices=async()=>{throw Error('offline');};
 result=await m.importApply(standard('source','No device reference'),{mode:'new',confirm:true});
 assert.equal(result.blocked,true);assert.ok(result.preflight.blockers.some(b=>b.code==='deviceInventoryUnavailable'));assert.equal(calls.length,0);
});
test('migration maps old device ID to verified target, no automatic mapping acceptance',async t=>{
 const {m,calls,api,normal}=await setup(t);
 api.devices.getDevices=async()=>({'new-device':{id:'new-device',name:'Lamp',driverId:'lamp',class:'light',settings:{password:'secret'}}});
 const f=standard('source','Lamp control',{device:{id:'old-device',name:'Lamp'}});
 f.actions[0].ownerUri='homey:device:old-device';
 const src={format:'flow-manager',version:1,scope:'live',sourceDevices:[{id:'old-device',name:'Lamp',driverId:'lamp'}],entries:[{id:'source',type:'standard',versions:[{flow:f}]}]};
 const before=await m.preview(src,{mode:'new'});assert.equal(before.canApply,false);assert.equal(before.mappings.find(x=>x.id==='old-device').suggestion,'new-device');assert.equal(calls.length,0);
 const preview=await m.preview(src,{mode:'new',mapping:{'old-device':'new-device'}});assert.equal(preview.canApply,true);
 const result=await m.importApply(src,{mode:'new',mapping:{'old-device':'new-device'},confirm:true});
 assert.equal(result.results[0].ok,true);const created=normal[result.results[0].id];assert.equal(created.enabled,false);assert.equal(created.actions[0].args.device.id,'new-device');assert.equal(created.actions[0].ownerUri,'homey:device:new-device');
 api.devices.getDevices=async()=>({});const again=await m.importApply(src,{mode:'new',mapping:{'old-device':'new-device'},confirm:true});assert.equal(again.blocked,true);assert.equal(calls.length,1);
});
test('batch preflight creates dependencies first and remaps calls to actual new flow IDs',async t=>{
 const {m,normal,calls}=await setup(t);
 const a=standard('source-a','Calls B',{flow:{id:'source-b'}}),b=standard('source-b','B');
 const archive={format:'flow-manager',version:1,entries:[a,b].map(f=>({id:f.id,type:'standard',versions:[{flow:f}]}))};
 const p=await m.preview(archive,{mode:'new'});assert.equal(p.canApply,true);assert.deepEqual(p.order,['source-b','source-a']);assert.equal(calls.length,0);
 const r=await m.importApply(archive,{mode:'new',confirm:true});assert.ok(r.results.every(x=>x.ok));assert.equal(normal[r.idMapping['source-a']].actions[0].args.flow.id,r.idMapping['source-b']);
});
test('new-flow cycles and missing target block the entire batch',async t=>{
 const {m,calls}=await setup(t);const a=standard('source-a','A',{flow:{id:'source-b'}}),b=standard('source-b','B',{flow:{id:'source-a'}});
 const archive={format:'flow-manager',version:1,entries:[a,b].map(f=>({id:f.id,type:'standard',versions:[{flow:f}]}))};
 const r=await m.importApply(archive,{mode:'new',confirm:true});assert.equal(r.blocked,true);assert.ok(r.preflight.blockers.some(b=>b.code==='migrationCycle'));assert.equal(calls.length,0);
 const overwrite=await m.importApply(archive,{mode:'overwrite',confirm:true});assert.equal(overwrite.blocked,true);assert.equal(calls.length,0);
});
test('full current backup refreshes live data, omits deleted, includes safe device metadata',async t=>{
 const {m,normal,ad,api}=await setup(t);api.devices.getDevices=async()=>({'id-1':{id:'id-1',name:'Lamp',driverId:'driver',settings:{token:'secret'}}});delete ad.adv;normal.one.name='Latest live name';
 const arc=await m.fullArchive(false);assert.equal(arc.scope,'live');assert.equal(arc.entries.length,1);assert.equal(arc.entries[0].versions.length,1);assert.equal(arc.entries[0].versions[0].flow.name,'Latest live name');assert.equal(arc.sourceDevices[0].name,'Lamp');assert.equal(JSON.stringify(arc).includes('secret'),false);
 const historical=await m.fullArchive(true);assert.equal(historical.entries.length,2);assert.ok(historical.entries.find(e=>e.id==='adv').deletedAt);
 const plan=await m.preview(historical,{mode:'restoreAll'});assert.equal(plan.excludedDeleted,1);assert.equal(plan.entries.length,1);assert.equal(plan.entries[0].operation,'overwrite');
});
test('analysis and optimization identify missing device, duplicate action, dangling and unreachable cards',async t=>{
 const {m,normal,ad}=await setup(t);normal.one.actions[0].args={device:'missing'};normal.one.actions.push(structuredClone(normal.one.actions[0]));normal.two=structuredClone(normal.one);normal.two.id='two';normal.two.name='Duplicate';
 ad.adv.cards={start:{type:'trigger',id:'trigger',outputSuccess:['a','does-not-exist']},a:{type:'action',id:'action'},b:{type:'action',id:'unreachable'}};
 const a=await m.health();for(const code of ['missingDevice','duplicateAction','duplicateFlow','danglingCard','unreachableCard'])assert.ok(a.findings.some(f=>f.code===code),code);assert.ok(a.counts.error>0);assert.ok(a.counts.suggestion>0);assert.ok(m.overview().analysisSummary.at);
});
test('search card arguments and named devices across versions',async t=>{
 const {m,normal,api}=await setup(t);
 api.devices.getDevices=async()=>({'device-1':{id:'device-1',name:'Woonkamerlamp'}});
 normal.one.actions[0].args={device:'device-1',message:'old message'};await m.sync();
 normal.one.actions[0].args.message='new message';await m.sync();
 assert.ok((await m.search('Woonkamerlamp')).results.some(r=>r.cardKey==='actions/0'));
 assert.equal((await m.search('old message')).total,0);
 assert.ok((await m.search('old message',true)).total>0);
});
test('catalog-declared device arguments with arbitrary names are checked',async t=>{
 const {m,api,calls}=await setup(t);
 api.flow.getFlowCardActions=async()=>({'homey:app:example.app:action':{id:'action',ownerUri:'homey:app:example.app',args:[{name:'selectedLamp',type:'device'}]}});
 const f=standard('custom','Catalog check',{selectedLamp:{id:'not-on-homey'}});
 const p=await m.preview(f,{mode:'new'});assert.equal(p.canApply,false);assert.ok(p.blockers.some(b=>b.id==='not-on-homey'&&b.type==='devices'));assert.equal(calls.length,0);
});
