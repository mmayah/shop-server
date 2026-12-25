const { spawn } = require('child_process');
const PORT = 9447; const BASE = 'http://127.0.0.1:8090/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const prompts = ['G1-pass','G1-pass'];
const STUB = require('fs').readFileSync('/workspace/shop-server/stub.js','utf8');
(async () => {
  const c = spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+PORT,'--user-data-dir=/tmp/cdp109c-'+Date.now(),'--window-size=1400,950','about:blank'],{stdio:'ignore'});
  let ws; for(let i=0;i<40;i++){ await sleep(250); try{ const l=await (await fetch('http://127.0.0.1:'+PORT+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ws=p.webSocketDebuggerUrl;break;} }catch(e){} }
  const sock=new WebSocket(ws); let id=0; const pend=new Map();
  await new Promise((res,rej)=>{ sock.onopen=res; sock.onerror=rej; setTimeout(rej,8000); });
  const send=(m,p)=>new Promise((res,rej)=>{ const i=++id; pend.set(i,{res,rej}); sock.send(JSON.stringify({id:i,method:m,params:p||{}})); });
  sock.onmessage=m=>{ const o=JSON.parse(m.data);
    if(o.method==='Page.javascriptDialogOpening'){ const t=prompts.shift()||''; sock.send(JSON.stringify({id:++id,method:'Page.handleJavaScriptDialog',params:{accept:true,promptText:t}})); return; }
    if(o.id&&pend.has(o.id)){ const {res,rej}=pend.get(o.id); pend.delete(o.id); o.error?rej(new Error(JSON.stringify(o.error))):res(o.result); } };
  await send('Page.enable'); await send('Runtime.enable');
  const ev=async e=>{ const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:false}); if(r.exceptionDetails) return {ERR:(r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text}; return r.result.value; };
  await send('Page.addScriptToEvaluateOnNewDocument',{source:STUB});
  await send('Page.navigate',{url:BASE}); await sleep(3500);
  await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); f.elements.user.value='gama'; f.elements.pass.value='mm'; FORMS.login(f); return 1; })()`);
  await sleep(5000);
  console.log('A user:', JSON.stringify(await ev(`(S.user&&S.user.username)||''`)));
  console.log('A tabs:', JSON.stringify(await ev(`Array.from(document.querySelectorAll('.awgt')).map(function(x){return x.textContent.trim();}).join('|')`)));
  console.log('set cashier:', JSON.stringify(await ev(`(function(){ window.__u=S.user; S.user={username:'cashier9',perms:{}}; return [can('users'), can('shopData'), srvPageOK()]; })()`)));
  console.log('render:', JSON.stringify(await ev(`(function(){ try{ render(); return 'ok'; }catch(e){ return 'THROW '+e.message; } })()`)));
  await sleep(800);
  console.log('B tabs:', JSON.stringify(await ev(`Array.from(document.querySelectorAll('.awgt')).map(function(x){return x.textContent.trim();}).join('|')`)));
  console.log('B route:', JSON.stringify(await ev(`S.route`)));
  console.log('B srvPageOK:', JSON.stringify(await ev(`srvPageOK()`)));
  c.kill(); process.exit(0);
})();
