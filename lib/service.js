'use strict';
const {bad,object}=require('./model');
const {publicConfig}=require('./config');
const {parseFile,zip}=require('./zip');
const EXPORT_LIMIT=70*1024*1024;
function upload(b){if(typeof b.file!=='string'||b.file.length>EXPORT_LIMIT)throw bad('Missing or oversized upload',413);return parseFile(Buffer.from(b.file,'base64'));}
const base64=(data,name,type)=>({filename:name,mime:type,data:Buffer.from(data).toString('base64')});
async function dispatch(app,body){
 if(!object(body)||typeof body.action!=='string')throw bad('Invalid action');
 const m=app.manager;if(!m)throw bad('App is initializing',503);
 const b=body;
 if(b.action==='configure')return app.configure(b.settings);
 if(b.action==='overview')return {...m.overview(),settings:publicConfig(m.config),web:app.webStatus()};
 return m.run(async()=>{
 switch(b.action){
  case 'sync':return m.sync();
  case 'revision':return m.revision(b.key,b.revision);
  case 'flowView':return m.flowView(b.key,b.revision);
  case 'compare':return m.compare(b.key,b.before,b.after);
  case 'favorite':return m.pin(b.key,b.revision,b.pinned);
  case 'purge':if(b.confirm!==true)throw bad('Confirmation required');return m.purge(b.key);
  case 'health':return m.health();
  case 'analysis':return b.refresh===true||!m.analysisReport?m.health():m.analysisReport;
  case 'cardSearch':return m.search(b.query,b.includeHistory===true);
  case 'dependencies':{const r=m.revision(b.key,b.revision);return m.inspect(r.flow,r.id);}
  case 'restorePreview':{const r=m.revision(b.key,b.revision),options={...(b.options||{}),includeDeleted:true,preserveUnknown:!!r.deletedAt};return m.preview({format:'flow-manager',version:1,entries:[{id:r.id,type:r.flow.type,deletedAt:null,versions:[{flow:r.flow,at:r.at}]}]},options);}
  case 'restore':{const r=m.revision(b.key,b.revision),options={...(b.options||{}),includeDeleted:true,preserveUnknown:!!r.deletedAt};return m.importApply({format:'flow-manager',version:1,entries:[{id:r.id,type:r.flow.type,deletedAt:null,versions:[{flow:r.flow,at:r.at}]}]},options);}
  case 'bulkPreview':return m.preview(await m.bulkSource(b.keys),b.options||{});
  case 'bulkRestore':return m.bulkRestore(b.keys,b.options||{});
  case 'exportFlow':{const r=m.revision(b.key,b.revision);return base64(JSON.stringify({...r.flow,id:r.id},null,2),'flow-'+r.id+'.json','application/json');}
  case 'exportArchive':{if(b.keys!=null&&(!Array.isArray(b.keys)||b.keys.some(k=>typeof k!=='string')))throw bad('Invalid selection');const archive=m.exportArchive(b.keys);return b.format==='json'?base64(JSON.stringify(archive,null,2),'flow-manager.json','application/json'):base64(zip(archive),'flow-manager.zip','application/zip');}
  case 'exportFull':{const archive=await m.fullArchive(false);return base64(zip(archive),'flow-manager-all-live.zip','application/zip');}
  case 'importPreview':return m.preview(upload(b),b.options||{});
  case 'importApply':return m.importApply(upload(b),b.options||{});
  case 'backup':return m.backup();
  case 'webdavFolders':return m.listWebDavFolders(b.location,b.destination||{});
  case 'backupDownload':return base64(await m.retrieve(b.name,b.location),b.name,'application/zip');
  case 'backupPreview':return m.preview(parseFile(await m.retrieve(b.name,b.location)),b.options||{});
  case 'backupRestore':return m.importApply(parseFile(await m.retrieve(b.name,b.location)),b.options||{});
  default:throw bad('Unknown action',404);
 }
 });
}
module.exports={dispatch,EXPORT_LIMIT};
