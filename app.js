'use strict';
const Homey=require('homey');
const {HomeyAPI}=require('homey-api');
const crypto=require('node:crypto');
const path=require('node:path');
const os=require('node:os');
const {Store}=require('./lib/store');
const {Manager}=require('./lib/manager');
const {WebServer,isLocal}=require('./lib/server');
const {loadConfig,publicConfig,setConfig}=require('./lib/config');
const {dispatch}=require('./lib/service');
module.exports=class FlowManagerApp extends Homey.App{
 registerFlowCards(){
  const failed=this.homey.flow.getTriggerCard('backup_failed'),finished=this.homey.flow.getTriggerCard('backup_finished'),issues=this.homey.flow.getTriggerCard('new_health_issues');
  this.flowEvents={backupFinished:async(result,success)=>{const tokens={name:result.name,size:result.archiveBytes||0,success};await finished.trigger(tokens);if(!success)await failed.trigger({message:Object.values(result.destinations).filter(x=>x!=='ok').join(', ')||'Backup destination failed'});},backupFailed:async message=>failed.trigger({message}),newIssues:async count=>issues.trigger({count})};
  this.homey.flow.getConditionCard('backup_is_recent').registerRunListener(async args=>{const last=this.manager?.store.state.lastBackup;return !!last&&Date.now()-Date.parse(last)<=Number(args.hours)*3600000&&Object.values(this.manager.store.state.backups[0]?.destinations||{}).every(x=>x==='ok');});
  this.homey.flow.getConditionCard('has_health_issues').registerRunListener(async()=>!!this.manager?.analysisReport?.counts&&(this.manager.analysisReport.counts.error>0||this.manager.analysisReport.counts.warning>0));
  this.homey.flow.getActionCard('create_backup').registerRunListener(async()=>this.manager.run(()=>this.manager.backup()));
  this.homey.flow.getActionCard('sync_flows').registerRunListener(async()=>this.manager.run(()=>this.manager.sync()));
  this.homey.flow.getActionCard('run_health_check').registerRunListener(async()=>this.manager.run(()=>this.manager.health()));
 }
 async onInit(){
  this.registerFlowCards();
  this.config=loadConfig(this.homey.settings.get('fm_config'));
  let key=this.homey.settings.get('fm_key');if(!key){key=crypto.randomBytes(32).toString('hex');await this.homey.settings.set('fm_key',key);}
  const enc=Buffer.from(key,'hex');if(enc.length!==32)throw Error('Storage key is invalid; refusing to overwrite the archive');
  const store=new Store('/userdata/flow-manager',enc);await store.init();
  const flowApi=this.homey.api.getApi('homey:manager:flow');
  this.manager=new Manager({store,api:null,config:this.config,flowWrite:async(type,operation,id,body)=>{const endpoint='/'+(type==='advanced'?'advancedflow':'flow')+(id?'/'+encodeURIComponent(id):'');if(operation==='create')return flowApi.post(endpoint,body);if(operation==='update')return flowApi.put(endpoint,body);throw Error('Invalid Flow operation');},notify:excerpt=>this.homey.notifications.createNotification({excerpt}),flowEvents:this.flowEvents,logger:{error:(...a)=>this.error(...a)}});
  this.web=new WebServer(this,path.join(__dirname,'web'));
  try{await this.web.start(this.config);}catch(e){this.error('Web server:',e.message);}
  this.stopped=false;this.nextPoll=0;this.busy=false;
  this.poller=this.homey.setInterval(()=>this.poll().catch(e=>this.manager.fail(e)),5000);
  this.poll().catch(e=>this.manager.fail(e));this.log('Flow Manager initialized');
 }
 async poll(){if(this.stopped||this.busy||Date.now()<this.nextPoll)return;this.busy=true;try{
  if(!this.manager.api){this.manager.api=await HomeyAPI.createAppAPI({homey:this.homey,debug:false});await this.manager.start();}
  await this.manager.run(()=>this.manager.tick());
 }finally{this.nextPoll=Date.now()+this.manager.config.pollSeconds*1000;this.busy=false;}}
 webStatus(){const addresses=Object.values(os.networkInterfaces()).flat().filter(a=>a&&!a.internal&&a.family==='IPv4'&&isLocal(a.address)).map(a=>a.address);return {enabled:this.config?.webEnabled||false,listening:!!this.web?.server,port:this.web?.port||this.config?.port||8088,error:this.web?.error||null,addresses:[...new Set(addresses)]};}
 getStatus(){return {settings:publicConfig(this.config),web:this.webStatus(),sync:this.manager?.status};}
 async configure(input){return this.manager.run(async()=>{const old=this.config,next=setConfig(old,input);
  // Start/select listener before persisting new config; retain old settings if bind fails.
  await this.web.start(next);try{await this.homey.settings.set('fm_config',next);}catch(e){await this.web.start(old).catch(()=>{});throw e;}
  this.config=next;this.manager.config=next;await this.manager.store.transaction(s=>{this.manager.store.log(s,'settings','Settings updated');this.manager.store.prune(s,next);});this.nextPoll=0;return this.getStatus();});}
 async manage(body){return dispatch(this,body);}
 async onUninit(){this.stopped=true;this.homey.clearInterval(this.poller);await this.web?.stop();await this.manager?.stop();}
};
