const { spawn } = require('child_process');
const PORT = 9445; const BASE = 'http://127.0.0.1:8090/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = s => console.log('.. ' + s);
const prompts = ['G1-pass', 'G1-pass'];
const STUB = require('fs').readFileSync('/workspace/shop-server/stub.js', 'utf8');
(async () => {
  const c = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+PORT,'--user-data-dir=/tmp/cdpdbg-'+Date.now(),'--window-size=1400,950','about:blank'], { stdio:'ignore' });
  let ws; for (let i=0;i<40;i++){ await sleep(250); try{ const l=await (await fetch('http://127.0.0.1:'+PORT+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ws=p.webSocketDebuggerUrl;break;} }catch(e){} }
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
  P('nav');
  console.log('login form:', JSON.stringify(await ev(`!!document.querySelector('#app form[data-form="login"]')`)));
  await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); if(!f) return 0; f.elements.user.value='gama'; f.elements.pass.value='mm'; FORMS.login(f); return 1; })()`);
  await sleep(5000);
  P('logged');
  console.log('srv bridge:', JSON.stringify(await ev(`!!window.shopServer`)));
  console.log('srvPageOK:', JSON.stringify(await ev(`(typeof srvPageOK==='function')? srvPageOK() : 'nofn'`)));
  console.log('screen fn:', JSON.stringify(await ev(`typeof SCREENS.srvpage`)));
  console.log('tabs:', JSON.stringify(await ev(`Array.from(document.querySelectorAll('.awgt')).map(function(x){return x.textContent.trim();}).join('|')`)));
  P('render route directly');
  console.log('set route:', JSON.stringify(await ev(`(function(){ S.route='srvpage'; try{ render(); return 'rendered'; }catch(e){ return 'THROW '+e.message; } })()`)));
  await sleep(1500);
  console.log('route now:', JSON.stringify(await ev(`S.route`)));
  console.log('main text len:', JSON.stringify(await ev(`(document.getElementById('main')||{}).innerText ? document.getElementById('main').innerText.length : -1`)));
  console.log('text head:', JSON.stringify(String(await ev(`(document.getElementById('main')||{}).innerText||''`)).slice(0,220)));
  P('done');
  c.kill(); process.exit(0);
})();
