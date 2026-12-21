'use strict';
const crypto=require('node:crypto');
const {bad,object}=require('./model');
const DEFAULTS={webEnabled:false,port:8088,auth:'password',username:'admin',passwordHash:null,language:'nl',maxVersions:50,maxMiB:50,trashDays:90,pollSeconds:60,notifications:true,autoAnalysis:true,analysisIntervalMinutes:60,backupEnabled:false,backupSchedule:'interval',backupTime:'03:00',backupWeekday:0,backupTimezone:'Europe/Amsterdam',backupIntervalHours:24,backupKeep:7,backupMaxMiB:100,localBackup:true,nas:{enabled:false,url:'',username:'',password:'',allowHttp:false},webdav:{enabled:false,url:'',username:'',password:'',allowHttp:false}};
const int=(v,lo,hi,k)=>{if(!Number.isInteger(v)||v<lo||v>hi)throw bad('Invalid '+k);return v;};
const str=(v,max,k)=>{if(typeof v!=='string'||v.length>max||/[\r\n\0]/.test(v))throw bad('Invalid '+k);return v;};
function secret(password){const salt=crypto.randomBytes(16).toString('hex');return salt+':'+crypto.scryptSync(password,salt,32).toString('hex');}
function verify(password,stored){if(!stored||typeof password!=='string'||password.length>256)return false;const [salt,digest]=stored.split(':');if(!salt||!digest)return false;const actual=crypto.scryptSync(password,salt,32),expected=Buffer.from(digest,'hex');return expected.length===actual.length&&crypto.timingSafeEqual(actual,expected);}
function publicConfig(s){const {passwordHash,...rest}=s;return {...rest,hasPassword:!!passwordHash,nas:{...s.nas,password:undefined,hasPassword:!!s.nas.password},webdav:{...s.webdav,password:undefined,hasPassword:!!s.webdav.password}};}
function setConfig(old,input){
 if(!object(input))throw bad('Invalid settings');const s={...old};
 for(const k of ['webEnabled','notifications','backupEnabled','localBackup','autoAnalysis'])if(Object.hasOwn(input,k)){if(typeof input[k]!=='boolean')throw bad('Invalid '+k);s[k]=input[k];}
 for(const [k,lo,hi] of [['port',1024,65535],['maxVersions',0,10000],['maxMiB',0,512],['trashDays',0,3650],['pollSeconds',15,3600],['analysisIntervalMinutes',5,1440],['backupIntervalHours',1,720],['backupWeekday',0,6],['backupKeep',1,100],['backupMaxMiB',1,1024]])if(Object.hasOwn(input,k))s[k]=int(input[k],lo,hi,k);
 for(const [k,list] of [['auth',['password','lan']],['language',['en','nl','de','fr']],['backupSchedule',['interval','daily','weekly']]])if(Object.hasOwn(input,k)){if(!list.includes(input[k]))throw bad('Invalid '+k);s[k]=input[k];}
 if(Object.hasOwn(input,'backupTime')){if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(input.backupTime))throw bad('Invalid backup time');s.backupTime=input.backupTime;}
 if(Object.hasOwn(input,'backupTimezone')){s.backupTimezone=str(input.backupTimezone,128,'timezone');try{new Intl.DateTimeFormat('en',{timeZone:s.backupTimezone});}catch{throw bad('Invalid timezone');}}
 if(Object.hasOwn(input,'username')){s.username=str(input.username,64,'username');if(!/^[a-zA-Z0-9._@-]+$/.test(s.username))throw bad('Invalid username');}
 if(input.password){const p=str(input.password,256,'password');if(p.length<12)throw bad('Password must contain at least 12 characters');s.passwordHash=secret(p);}
 if(s.webEnabled&&s.auth==='password'&&!s.passwordHash)throw bad('Configure a password first');
 for(const k of ['nas','webdav'])if(Object.hasOwn(input,k)){const d=input[k];if(!object(d))throw bad('Invalid destination');const next={...s[k]};
  for(const key of ['enabled','allowHttp'])if(Object.hasOwn(d,key)){if(typeof d[key]!=='boolean')throw bad('Invalid '+key);next[key]=d[key];}
  for(const key of ['url','username','password'])if(Object.hasOwn(d,key)&&!(key==='password'&&d[key]===''))next[key]=str(d[key],key==='url'?2048:256,key);
  if(d.clearPassword===true)next.password='';
  if(next.url){let u;try{u=new URL(next.url);}catch{throw bad('Invalid WebDAV URL');}if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash)throw bad('Use a WebDAV folder URL without credentials or query');if(u.protocol==='http:'&&!next.allowHttp)throw bad('WebDAV HTTPS required unless HTTP explicitly allowed');next.url=u.href.endsWith('/')?u.href:u.href+'/';}
  if(next.enabled&&!next.url)throw bad('WebDAV folder URL required');s[k]=next;
 }
 if(s.backupEnabled&&!s.localBackup&&!s.nas.enabled&&!s.webdav.enabled)throw bad('Choose at least one backup destination');
 return s;
}
function loadConfig(raw){return {...DEFAULTS,...(object(raw)?raw:{}),nas:{...DEFAULTS.nas,...raw?.nas},webdav:{...DEFAULTS.webdav,...raw?.webdav}};}
module.exports={DEFAULTS,loadConfig,publicConfig,setConfig,verify};
