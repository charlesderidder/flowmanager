'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {setConfig,loadConfig}=require('../lib/config');
const {notification}=require('../lib/i18n');
const root=path.join(__dirname,'..');
test('NL EN DE FR: every dashboard label translated and settings allow all languages',()=>{
 const js=fs.readFileSync(path.join(root,'web/app.js'),'utf8');
 const g=Function(js.slice(js.indexOf('const glossary='),js.indexOf('let state='))+';return glossary;')();
 for(const [key,labels] of Object.entries(g)){assert.equal(labels.length,4,key);assert.ok(labels.every(x=>typeof x==='string'&&x.trim()),key);}
 for(const lang of ['nl','en','de','fr']){
  assert.equal(setConfig(loadConfig({}),{language:lang}).language,lang);
  assert.ok(require('../app.json').description[lang]);
  assert.ok(require('../locales/'+lang+'.json').description);
  for(const key of ['trash','deleted','health','backup'])assert.match(notification(lang,key,2),/^Flow Manager:/);
 }
 assert.throws(()=>setConfig(loadConfig({}),{language:'invalid'}),/Invalid language/);
 assert.equal(g.settings[2],'Einstellungen');assert.equal(g.settings[3],'Paramètres');
});
test('Homey settings page is only the web server bootstrap',()=>{
 const native=fs.readFileSync(path.join(root,'settings','app.js'),'utf8'),web=fs.readFileSync(path.join(root,'web','app.js'),'utf8'),html=fs.readFileSync(path.join(root,'settings','index.html'),'utf8');
 assert.match(native,/api\('GET','\/status'/);assert.match(native,/api\('POST','\/configure'/);assert.match(native,/openDashboard/);
 assert.doesNotMatch(native,/function settingsPage/);assert.doesNotMatch(native,/const navs=/);assert.match(web,/function settingsPage/);
 assert.match(html,/function onHomeyReady\(Homey\)/);assert.match(html,/Homey\.ready\(\)/);
 const copied=Function(native.slice(native.indexOf('const copy='),native.indexOf('let native='))+';return copy;')();
 for(const value of Object.values(copied))for(const key of Object.keys(copied.en))assert.ok(value[key],key);
 assert.deepEqual(Object.keys(copied).sort(),['de','en','fr','nl']);
});
test('Flow dashboard includes sorting, visual inspection and WebDAV folder selection',()=>{
 const js=fs.readFileSync(path.join(root,'web','app.js'),'utf8'),g=Function(js.slice(js.indexOf('const glossary='),js.indexOf('let state='))+';return glossary;')();
 assert.match(js,/class:'table-sort'/);assert.match(js,/sortDirection/);
 assert.match(js,/e\.versions\.length>1/);assert.ok(g.compareUnavailable.every(Boolean));
 assert.match(js,/function standardFlowView/);assert.match(js,/function advancedFlowView/);assert.match(js,/JSON\.stringify\(r\.flow,null,2\)/);
 assert.match(js,/api\('webdavFolders'/);assert.match(js,/foldersFound/);
 assert.match(js,/targetArea\.hidden=!isSingle\|\|mode\.value!=='overwrite'/);
 assert.match(js,/homey-flow-positioned/);assert.match(js,/flowConnections/);assert.match(js,/flowView/);
 for(const key of ['flowCanvas','cards','connectionSource','connectionTarget','connectionPort'])assert.ok(g[key].every(Boolean),key);
});
test('Flow card titles clearly describe trigger, condition and action behavior',()=>{
 const recent=require('../.homeycompose/flow/conditions/backup_is_recent.json'),finished=require('../.homeycompose/flow/triggers/backup_finished.json'),failed=require('../.homeycompose/flow/triggers/backup_failed.json'),health=require('../.homeycompose/flow/conditions/has_health_issues.json');
 assert.equal(recent.titleFormatted.nl,'De laatste back-up is !{{minder|meer}} dan [[hours]] uur geleden gemaakt');
 assert.match(finished.hint.nl,/Alle doelen geslaagd/);assert.match(failed.title.nl,/Eén of meer doelen/);assert.match(health.title.nl,/fouten of waarschuwingen/);
});
