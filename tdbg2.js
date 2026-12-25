const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';
(async () => {
  const port = 9431;
  const chrome = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/cdp-dbg2-'+Date.now(),'about:blank'], { stdio: 'ignore' });
  let ws; for (let i=0;i<40;i++){ await sleep(250); try { const l=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ws=p.webSocketDebuggerUrl;break;} } catch(e){} }
  const sock=new WebSocket(ws); let id=0; const pend=new Map(); const logs=[];
  await new Promise(r=>sock.onopen=r);
  sock.onmessage=m=>{const o=JSON.parse(m.data); if(o.id&&pend.has(o.id)){const{res,rej}=pend.get(o.id);pend.delete(o.id);o.error?rej(new Error(JSON.stringify(o.error))):res(o.result);} else if(o.method==='Runtime.consoleAPICalled'){logs.push((o.params.args||[]).map(a=>String(a.value||a.description||'')).join(' ').slice(0,160));} else if(o.method==='Runtime.exceptionThrown'){logs.push('EXC '+String((o.params.exceptionDetails.exception&&o.params.exceptionDetails.exception.description)||'').slice(0,160));}};
  const send=(m,p)=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});sock.send(JSON.stringify({id:i,method:m,params:p||{}}));});
  await send('Runtime.enable');
  await send('Page.navigate',{url:BASE}); await sleep(4500);
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true}); return r.exceptionDetails? 'ERR '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||'').slice(0,200):r.result.value;};
  await ev(`(function(){var f=document.querySelector('#app form[data-form="login"]');f.elements.user.value='gama';f.elements.pass.value='mm';FORMS.login(f);})()`);
  await sleep(2500);
  console.log('after login', JSON.stringify(await ev(`({ver:SRV.ver, storage:S.storage, token:!!SRV.token, items:(T('item')||[]).length})`)));
  console.log('manual put', JSON.stringify(await ev(`(function(){
    T('item').push(row('item',{id:uid('item'),name:'DBG',code:'DBG-1',count:'1',itemCost:'1',itemSellPrice:'2',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
    var snap = snapshot();
    return srvPut(snap).then(function(ok){ return { ok: ok, ver: SRV.ver }; });
  })()`)));
  await sleep(1000);
  console.log('raw post', JSON.stringify(await ev(`(function(){
    var snap = snapshot();
    return fetch('/api/state', { method:'POST', cache:'no-store', headers: srvAuthHeaders({'Content-Type':'application/json'}), body: JSON.stringify({ version: SRV.ver, data: snap }) })
      .then(function(r){ return r.text().then(function(t){ return { status: r.status, body: t.slice(0,160) }; }); });
  })()`)));
  console.log('server status', JSON.stringify(await (await fetch(BASE+'api/status')).json().catch(e=>({err:String(e)}))).slice(0,200));
  console.log('logs', JSON.stringify(logs.slice(0,6)));
  chrome.kill(); process.exit(0);
})();
