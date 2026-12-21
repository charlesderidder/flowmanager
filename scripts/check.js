'use strict';
const fs=require('node:fs');const path=require('node:path');const cp=require('node:child_process');
const root=path.join(__dirname,'..');let n=0;
function run(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){if(['node_modules','.git','.homeybuild'].includes(x.name))continue;const p=path.join(dir,x.name);if(x.isDirectory())run(p);else if(/\.(?:js|cjs)$/.test(p)){cp.execFileSync(process.execPath,['--check',p],{stdio:'inherit'});n++;}else if(p.endsWith('.json'))JSON.parse(fs.readFileSync(p));}}
run(root);for(const f of ['app.js','style.css','favicon.svg'])if(!fs.readFileSync(path.join(root,'web',f)).equals(fs.readFileSync(path.join(root,'settings',f))))throw Error('Settings UI out of sync: '+f);
const manifest=require('../app.json'),compose=require('../.homeycompose/app.json');const {_comment,...generated}=manifest;if(JSON.stringify(generated)!==JSON.stringify(compose))throw Error('Manifest mismatch');
for(const route of Object.keys(manifest.api))if(manifest.api[route].public===true||typeof require('../api')[route]!=='function')throw Error('Unsafe or missing route '+route);
console.log('Validated '+n+' JavaScript files, JSON and native UI mirrors.');
