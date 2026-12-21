'use strict';
const $=s=>document.querySelector(s);
const D=(tag,attrs={},...children)=>{const node=document.createElement(tag);for(const [key,value] of Object.entries(attrs)){if(key==='class')node.className=value;else if(key==='on')for(const [event,fn] of Object.entries(value))node.addEventListener(event,fn);else if(key==='value')node.value=value??'';else if(key==='checked'||key==='disabled')node[key]=!!value;else if(value!=null)node.setAttribute(key,String(value));}for(const child of children.flat(Infinity))if(child!=null)node.append(child instanceof Node?child:document.createTextNode(String(child)));return node;};
const copy={
 nl:{title:'Webdashboard',subtitle:'Alle instellingen en beheerfuncties bevinden zich in de ingebouwde webserver.',starting:'Webserver starten',open:'Webdashboard openen',running:'Actief',stopped:'Nog niet actief',port:'Poort',auth:'Toegang',passwordMode:'Gebruikersnaam en wachtwoord',lanMode:'LAN zonder login',username:'Gebruikersnaam',password:'Wachtwoord',passwordHint:'Minimaal 12 tekens. Laat leeg om het bestaande wachtwoord te behouden.',note:'Open de webserver uitsluitend op een vertrouwd LAN. Na het starten beheer je ook de webserver via het webdashboard.',waiting:'Verbinding maken…',retry:'Opnieuw proberen',requestFailed:'De app reageert niet. Probeer het opnieuw.',passwordRequired:'Vul een wachtwoord van minimaal 12 tekens in.',openFailed:'Er is geen bereikbaar lokaal adres voor de webserver.',error:'De webserver kan niet starten'},
 en:{title:'Web dashboard',subtitle:'All settings and management features are in the built-in web server.',starting:'Start web server',open:'Open web dashboard',running:'Running',stopped:'Not running',port:'Port',auth:'Access',passwordMode:'Username and password',lanMode:'LAN without login',username:'Username',password:'Password',passwordHint:'At least 12 characters. Leave blank to keep the existing password.',note:'Only open the web server on a trusted LAN. Once started, manage the web server itself from the web dashboard.',waiting:'Connecting…',retry:'Try again',requestFailed:'The app is not responding. Please try again.',passwordRequired:'Enter a password of at least 12 characters.',openFailed:'There is no reachable local address for the web server.',error:'The web server could not be started'},
 de:{title:'Web-Dashboard',subtitle:'Alle Einstellungen und Verwaltungsfunktionen befinden sich im integrierten Webserver.',starting:'Webserver starten',open:'Web-Dashboard öffnen',running:'Aktiv',stopped:'Inaktiv',port:'Port',auth:'Zugriff',passwordMode:'Benutzername und Passwort',lanMode:'LAN ohne Anmeldung',username:'Benutzername',password:'Passwort',passwordHint:'Mindestens 12 Zeichen. Leer lassen, um das vorhandene Passwort beizubehalten.',note:'Öffne den Webserver nur in einem vertrauenswürdigen LAN. Danach kannst du auch den Webserver im Web-Dashboard verwalten.',waiting:'Verbindung wird hergestellt…',retry:'Erneut versuchen',requestFailed:'Die App antwortet nicht. Bitte erneut versuchen.',passwordRequired:'Gib ein Passwort mit mindestens 12 Zeichen ein.',openFailed:'Es gibt keine erreichbare lokale Adresse für den Webserver.',error:'Der Webserver konnte nicht gestartet werden'},
 fr:{title:'Tableau de bord web',subtitle:'Tous les paramètres et outils de gestion se trouvent dans le serveur web intégré.',starting:'Démarrer le serveur web',open:'Ouvrir le tableau de bord web',running:'Actif',stopped:'Inactif',port:'Port',auth:'Accès',passwordMode:'Nom d’utilisateur et mot de passe',lanMode:'LAN sans connexion',username:'Nom d’utilisateur',password:'Mot de passe',passwordHint:'Au moins 12 caractères. Laissez vide pour conserver le mot de passe existant.',note:'Ouvrez le serveur web uniquement sur un LAN de confiance. Une fois démarré, gérez le serveur depuis le tableau de bord web.',waiting:'Connexion…',retry:'Réessayer',requestFailed:'L’application ne répond pas. Veuillez réessayer.',passwordRequired:'Saisissez un mot de passe d’au moins 12 caractères.',openFailed:'Aucune adresse locale accessible n’est disponible pour le serveur web.',error:'Le serveur web n’a pas pu démarrer'}
};
let native=null,state=null,locale='nl',busy=false;
const t=key=>copy[locale]?.[key]||copy.en[key]||key;
function errorText(error){return error?.message||error?.toString?.()||t('requestFailed');}
async function api(method,path,body){
 return new Promise((resolve,reject)=>{
  let done=false;
  const finish=(error,result)=>{if(done)return;done=true;clearTimeout(timer);error?reject(Error(errorText(error))):resolve(result);};
  const timer=setTimeout(()=>finish(new Error(t('requestFailed'))),20000);
  try{const result=native.api(method,path,body,finish);if(result&&typeof result.then==='function')result.then(value=>finish(null,value),finish);}catch(error){finish(error);}
 });
}
function field(label,input,hint){return D('label',{class:'field'},label,input,hint?D('small',{},hint):null);}
function notice(message,kind=''){return D('div',{class:'notice '+kind},message);}
function button(label,handler,kind=''){return D('button',{type:'button',class:kind,on:{click:async()=>{if(busy)return;busy=true;try{await handler();}catch(error){showError(error);}finally{busy=false;}}}},label);}
function showError(error){const area=$('#content');area.replaceChildren(notice(errorText(error),'error'),button(t('retry'),load,'secondary'));}
function openDashboard(){const address=state.web.addresses?.[0];if(!address)throw Error(t('openFailed'));const url='http://'+address+':'+state.web.port;if(typeof native.openURL==='function')native.openURL(url);else if(typeof native.popup==='function')native.popup(url);else window.open(url,'_blank','noopener');}
function setupCard(){
 const settings=state.settings||{},port=D('input',{type:'number',min:1024,max:65535,value:settings.port||8088}),auth=D('select',{},D('option',{value:'password'},t('passwordMode')),D('option',{value:'lan'},t('lanMode'))),username=D('input',{value:settings.username||'admin',maxlength:64,autocomplete:'username'}),password=D('input',{type:'password',maxlength:256,autocomplete:'new-password'}),passwordField=field(t('password'),password,t('passwordHint'));
 auth.value=settings.auth||'password';auth.addEventListener('change',()=>{passwordField.hidden=auth.value==='lan';});
 passwordField.hidden=auth.value==='lan';
 const start=button(t('starting'),async()=>{
  const value=password.value;
  if(auth.value==='password'&&!settings.hasPassword&&value.length<12)throw Error(t('passwordRequired'));
  const next={webEnabled:true,port:Number(port.value),auth:auth.value,username:username.value};
  if(value)next.password=value;
  state=await api('POST','/configure',next);await load(false);
 });
 return D('section',{class:'card stack'},D('h2',{},t('stopped')),state.web.error?notice(t('error')+': '+state.web.error,'error'):null,D('div',{class:'form-grid'},field(t('port'),port),field(t('auth'),auth),field(t('username'),username),passwordField),notice(t('note'),'warn'),start);
}
function draw(){
 locale=state.settings?.language&&copy[state.settings.language]?state.settings.language:'nl';document.documentElement.lang=locale;
 $('#title').textContent=t('title');$('#subtitle').textContent=t('subtitle');
 const content=$('#content');content.replaceChildren();
 if(state.web?.listening){
  const links=(state.web.addresses||[]).map(address=>'http://'+address+':'+state.web.port);
  content.append(D('section',{class:'card stack'},D('div',{class:'row between'},D('h2',{},t('running')),D('span',{class:'tag'},state.web.port)),D('p',{},t('subtitle')),links.length?D('div',{class:'stack'},...links.map(url=>D('small',{},url))):null,notice(t('note')),button(t('open'),openDashboard)));
 }else content.append(setupCard());
}
async function load(render=true){if(render)$('#content').replaceChildren(D('p',{class:'muted'},t('waiting')));state=await api('GET','/status',null);draw();}
window.__startFlowManager=function(Homey){if(native)return;native=Homey;load().catch(showError);};
if(window.__flowManagerHomey)window.__startFlowManager(window.__flowManagerHomey);
