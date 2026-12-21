'use strict';
const http=require('node:http'),net=require('node:net'),crypto=require('node:crypto'),fs=require('node:fs/promises'),path=require('node:path');
const {verify}=require('./config');
const {dispatch,EXPORT_LIMIT}=require('./service');
const {bad}=require('./model');
const files={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','application/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/favicon.svg':['favicon.svg','image/svg+xml']};
function isLocal(ip=''){ip=ip.toLowerCase().replace(/^::ffff:/,'').split('%')[0];if(net.isIP(ip)===4){const [a,b]=ip.split('.').map(Number);return a===10||a===127||a===192&&b===168||a===172&&b>=16&&b<=31||a===169&&b===254;}return ip==='::1'||net.isIP(ip)===6&&(/^(fc|fd|fe[89ab])/.test(ip));}
function hostAllowed(host){try{const u=new URL('http://'+host);const h=u.hostname.replace(/^\[|\]$/g,'');return h==='localhost'||(net.isIP(h)>0&&isLocal(h));}catch{return false;}}
function send(res,code,body){if(res.headersSent)return;res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body));}
async function bodyJSON(req){if(!String(req.headers['content-type']||'').startsWith('application/json'))throw bad('Expected application/json',415);let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>EXPORT_LIMIT){req.destroy();throw bad('Request too large',413);}chunks.push(chunk);}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw bad('Invalid JSON');}}
class WebServer{
 constructor(app,dir){this.app=app;this.dir=dir;this.server=null;this.port=null;this.error=null;this.attempts=new Map();this.cache=new Map();this.cacheKey=crypto.randomBytes(32);}
 async start(config){if(!config.webEnabled){await this.stop();this.error=null;return;}if(this.server&&this.port===config.port){this.cache.clear();return;}const previous=this.server;
 const candidate=http.createServer({requestTimeout:120000,headersTimeout:10000,maxHeaderSize:8192},(req,res)=>this.handle(req,res).catch(e=>{if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:'Request failed: '+e.message});else res.destroy();}));candidate.maxConnections=24;candidate.keepAliveTimeout=5000;
 try{await new Promise((resolve,reject)=>{candidate.once('error',reject);candidate.listen(config.port,'0.0.0.0',()=>{candidate.removeListener('error',reject);resolve();});});candidate.on('error',e=>{this.error=e.message;});this.server=candidate;this.port=config.port;this.error=null;this.cache.clear();if(previous){previous.close();previous.closeIdleConnections?.();}}catch(e){this.error=e.message;candidate.close();throw e;}}
 async stop(){if(this.server){this.server.close();this.server.closeIdleConnections?.();this.server=null;this.port=null;}this.cache.clear();}
 auth(req,res){const c=this.app.manager.config;const remote=req.socket.remoteAddress||'';if(!isLocal(remote)||!hostAllowed(req.headers.host||'')){send(res,403,{error:'Use the local Homey IP address on a trusted LAN.'});return false;}if(c.auth==='lan')return true;
 const header=req.headers.authorization||'';const token=crypto.createHmac('sha256',this.cacheKey).update(header+':'+c.passwordHash+':'+c.username).digest('hex');if((this.cache.get(token)||0)>Date.now())return true;
 const key=remote,rate=this.attempts.get(key);if(rate&&rate.until>Date.now()&&rate.count>=8){send(res,429,{error:'Too many login attempts; try again in one minute.'});return false;}
 let ok=false;if(header.startsWith('Basic ')&&header.length<1024){const decoded=Buffer.from(header.slice(6),'base64').toString('utf8'),i=decoded.indexOf(':');if(i>0&&decoded.slice(0,i)===c.username)ok=verify(decoded.slice(i+1),c.passwordHash);}
 if(ok){this.attempts.delete(key);if(this.cache.size>100)this.cache.clear();this.cache.set(token,Date.now()+60000);return true;}
 if(this.attempts.size>500)this.attempts.clear();this.attempts.set(key,{count:rate&&rate.until>Date.now()?rate.count+1:1,until:rate&&rate.until>Date.now()?rate.until:Date.now()+60000});res.setHeader('WWW-Authenticate','Basic realm="Flow Manager", charset="UTF-8"');send(res,401,{error:'Authentication required'});return false;}
 async handle(req,res){
  for(const [k,v] of Object.entries({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"}))res.setHeader(k,v);
  if(!this.auth(req,res))return;
  const u=new URL(req.url,'http://localhost');if(u.origin!=='http://localhost'){send(res,400,{error:'Invalid URL'});return;}
  if(req.method==='GET'&&Object.hasOwn(files,u.pathname)){const [name,type]=files[u.pathname];res.writeHead(200,{'Content-Type':type});res.end(await fs.readFile(path.join(this.dir,name)));return;}
  if(req.method==='GET'&&u.pathname==='/api/overview'){send(res,200,await dispatch(this.app,{action:'overview'}));return;}
  if(req.method==='POST'&&u.pathname==='/api/manage'){
   if(req.headers['x-flow-manager']!=='1'||(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host&&req.headers.origin!=='https://'+req.headers.host)){send(res,403,{error:'CSRF protection: missing header or wrong origin'});return;}
   send(res,200,await dispatch(this.app,await bodyJSON(req)));return;
  }
  send(res,404,{error:'Not found'});
 }
}
module.exports={WebServer,isLocal,hostAllowed};
