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
