'use strict';
const fs=require('node:fs');const path=require('node:path');const cp=require('node:child_process');
const root=path.join(__dirname,'..');let n=0;
function run(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){if(['node_modules','.git','.homeybuild'].includes(x.name))continue;const p=path.join(dir,x.name);if(x.isDirectory())run(p);else if(/\.(?:js|cjs)$/.test(p)){cp.execFileSync(process.execPath,['--check',p],{stdio:'inherit'});n++;}else if(p.endsWith('.json'))JSON.parse(fs.readFileSync(p));}}
run(root);if(!fs.readFileSync(path.join(root,'web','favicon.svg')).equals(fs.readFileSync(path.join(root,'settings','favicon.svg'))))throw Error('Settings favicon out of sync');
const settings=fs.readFileSync(path.join(root,'settings','index.html'),'utf8'),ready=settings.indexOf('function onHomeyReady(Homey)'),homey=settings.indexOf('src="/homey.js"');if(ready<0||ready>homey||!settings.slice(ready,homey).includes('Homey.ready()'))throw Error('Homey settings lifecycle is invalid');
const manifest=require('../app.json'),compose=require('../.homeycompose/app.json');const {_comment,flow,...generated}=manifest;if(JSON.stringify(generated)!==JSON.stringify(compose))throw Error('Manifest mismatch');
const flowFiles=[];function collectFlow(dir){for(const kind of ['triggers','conditions','actions']){const source=path.join(dir,kind);if(!fs.existsSync(source))continue;for(const file of fs.readdirSync(source).filter(x=>x.endsWith('.json')))flowFiles.push([kind,file.slice(0,-5),require(path.join(source,file))]);}}collectFlow(path.join(root,'.homeycompose','flow'));
for(const [kind,id,source] of flowFiles){const card=flow?.[kind]?.find(x=>x.id===id);if(!card){throw Error('Missing generated Flow card '+kind+'/'+id);}const {id:generatedId,...body}=card;if(generatedId!==id||JSON.stringify(body)!==JSON.stringify(source))throw Error('Generated Flow card out of date: '+kind+'/'+id);}
for(const route of Object.keys(manifest.api))if(manifest.api[route].public===true||typeof require('../api')[route]!=='function')throw Error('Unsafe or missing route '+route);
console.log('Validated '+n+' JavaScript files, JSON and native UI mirrors.');
