'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const {bad,bytes,copy,id,iso,encode,decode,validId}=require('./model');
const EMPTY=()=>({format:1,entries:{},log:[],lastBackup:null,backups:[],notificationKeys:[]});
function seal(key,b){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv),data=Buffer.concat([c.update(b),c.final()]);return Buffer.concat([Buffer.from('FM01'),iv,c.getAuthTag(),data]);}
function open(key,b){if(b.length<32||b.subarray(0,4).toString()!=='FM01')throw Error('Invalid encrypted file');const d=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(4,16));d.setAuthTag(b.subarray(16,32));return Buffer.concat([d.update(b.subarray(32)),d.final()]);}
async function atomic(filename,data){const tmp=filename+'.'+id()+'.tmp';try{await fs.writeFile(tmp,data,{mode:0o600,flag:'wx'});await fs.rename(tmp,filename);}finally{await fs.unlink(tmp).catch(()=>{});}}
class Store{
 constructor(dir,key){this.dir=dir;this.key=key;this.file=path.join(dir,'archive.enc');this.state=EMPTY();}
 async init(){await fs.mkdir(this.dir,{recursive:true,mode:0o700});let raw;try{raw=await fs.readFile(this.file);}catch(e){if(e.code!=='ENOENT')throw e;return;}const s=JSON.parse(open(this.key,raw));if(s.format!==1||!s.entries||!Array.isArray(s.log)||!Array.isArray(s.backups))throw Error('Invalid archive schema');if(!Array.isArray(s.notificationKeys))s.notificationKeys=[];this.state=s;}
 async transaction(fn){const next=copy(this.state);const result=await fn(next);if(JSON.stringify(next)!==JSON.stringify(this.state)){await atomic(this.file,seal(this.key,Buffer.from(JSON.stringify(next))));this.state=next;}return result;}
 entry(s,key){if(typeof key!=='string'||!Object.hasOwn(s.entries,key))throw bad('Flow history not found',404);return s.entries[key];}
 revision(s,key,revision){const e=this.entry(s,key);const v=e.versions.find(v=>v.id===revision)||(!revision?e.versions[0]:null);if(!v)throw bad('Revision not found',404);return {entry:e,version:v,flow:decode(v)};}
 capture(s,flowId,flow,reason,pin=false){if(!validId(flowId))throw bad('Invalid Flow ID');const key=flow.type+':'+flowId;const e=s.entries[key]||(s.entries[key]={key,flowId,type:flow.type,deletedAt:null,versions:[]});const encoded=encode(flow);const last=e.versions[0];e.deletedAt=null;if(last?.hash===encoded.hash){if(pin)last.pinned=true;return {key,revision:last.id,changed:false};}const version={id:id(),at:iso(),reason,pinned:pin,...encoded};e.versions.unshift(version);return {key,revision:version.id,changed:true};}
 log(s,event,message,level='info'){s.log.unshift({at:iso(),event,message,level});s.log=s.log.slice(0,500);}
 prune(s,settings,now=Date.now()){
  const removed=[];for(const [key,e] of Object.entries(s.entries)){
   if(e.deletedAt&&settings.trashDays>0&&now-Date.parse(e.deletedAt)>settings.trashDays*86400000&&!e.versions.some(v=>v.pinned)){delete s.entries[key];removed.push(key);continue;}
   if(settings.maxVersions>0){for(let i=e.versions.length-1;i>=1&&e.versions.length>settings.maxVersions;i--)if(!e.versions[i].pinned)e.versions.splice(i,1);}
  }
  const cap=settings.maxMiB*1024*1024;if(cap>0){const candidates=Object.values(s.entries).flatMap(e=>e.versions.slice(1).filter(v=>!v.pinned).map(v=>({e,v}))).sort((a,b)=>a.v.at.localeCompare(b.v.at));let size=bytes(s)+32;for(const {e,v} of candidates){if(size<=cap)break;const i=e.versions.indexOf(v);size-=bytes(v)+1;e.versions.splice(i,1);}}
  return removed;
 }
 overview(settings){const s=this.state;const entries=Object.values(s.entries).map(e=>{const current=decode(e.versions[0]);return {key:e.key,id:e.flowId,name:current.name,type:e.type,folder:current.folder,enabled:current.enabled,deletedAt:e.deletedAt,storageBytes:bytes(e),rawBytes:e.versions.reduce((n,v)=>n+v.rawBytes,0),versions:e.versions.map(v=>({id:v.id,at:v.at,reason:v.reason,pinned:v.pinned,bytes:bytes(v),rawBytes:v.rawBytes,compressedBytes:Buffer.from(v.data,'base64').length}))};}).sort((a,b)=>a.name.localeCompare(b.name));const archiveBytes=bytes(s)+32;return {entries,archiveBytes,overLimit:settings.maxMiB>0&&archiveBytes>settings.maxMiB*1024*1024,localBackupBytes:s.backups.reduce((n,b)=>n+b.bytes,0),backups:copy(s.backups),lastBackup:s.lastBackup,log:copy(s.log)};}
 async writeBackup(name,data){if(!/^flow-manager-[a-zA-Z0-9-]+\.zip$/.test(name))throw bad('Invalid backup filename');const b=seal(this.key,data);await atomic(path.join(this.dir,name+'.enc'),b);return b.length;}
 async readBackup(name){if(!/^flow-manager-[a-zA-Z0-9-]+\.zip$/.test(name))throw bad('Invalid backup filename');return open(this.key,await fs.readFile(path.join(this.dir,name+'.enc')));}
 async deleteBackup(name){if(/^flow-manager-[a-zA-Z0-9-]+\.zip$/.test(name))await fs.unlink(path.join(this.dir,name+'.enc')).catch(e=>{if(e.code!=='ENOENT')throw e;});}
}
module.exports={Store,seal,open,atomic};
