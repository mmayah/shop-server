const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';
(async () => {
  const port = 9391;
  const chrome = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/cdp-dbg-'+Date.now(),'--window-size=1200,800','about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i=0;i<40;i++){ await sleep(250); try { const l = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ ws=p.webSocketDebuggerUrl; break; } } catch(e){} }
  const sock = new WebSocket(ws); let id=0; const pend=new Map(); const logs=[];
  await new Promise(r=>sock.onopen=r);
  sock.onmessage = m => { const o=JSON.parse(m.data);
    if(o.id&&pend.has(o.id)){const {res,rej}=pend.get(o.id);pend.delete(o.id);o.error?rej(new Error(JSON.stringify(o.error))):res(o.result);}
    else if(o.method==='Runtime.consoleAPICalled'){ logs.push((o.params.args||[]).map(a=>a.value||a.description||'').join(' ').slice(0,160)); }
    else if(o.method==='Runtime.exceptionThrown'){ logs.push('EXC '+JSON.stringify(o.params.exceptionDetails.exception && o.params.exceptionDetails.exception.description || '').slice(0,200)); }
  };
  const send=(m,p)=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});sock.send(JSON.stringify({id:i,method:m,params:p||{}}));});
  await send('Page.enable'); await send('Runtime.enable');
  const ev = async e => { const r = await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) return 'ERR '+(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||'').slice(0,200); return r.result.value; };
  await send('Page.navigate',{url:BASE}); await sleep(4500);
  await ev(`(function(){var f=document.querySelector('form[data-form="login"]');if(f){f.elements.user.value='gama';f.elements.pass.value='mm';FORMS.login(f);}})()`);
  await sleep(2500);
  console.log('start', JSON.stringify(await ev(`({ver:SRV.ver, items:(T('item')||[]).length, storage:S.storage})`)));
  // device A adds an item directly through the API
  const cur = await (await fetch(BASE + 'api/state')).json();
  const data = cur.data;
  const dbKey = data.cur || Object.keys(data.dbs)[0];
  data.dbs[dbKey].tables.item.push({ id: 'x-dbg-1', name: 'من الجهاز الأول', code: 'DBG-A1', count: '1', itemCost: '1', itemSellPrice: '2', stock: 'المعرض', alert: '0', expire: 'بدون صلاحية', unit: 'قطعة' });
  const post = await fetch(BASE + 'api/state', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ version: cur.version, data: data }) });
  console.log('external save', post.status, JSON.stringify(await post.json()));
  for (let i = 0; i < 8; i++) {
    await sleep(1500);
    const st = await ev(`(function(){ var it=(T('item')||[]).filter(function(x){return x.code==='DBG-A1';}).length; return {ver:SRV.ver, has:it, banner: !!document.getElementById('srv-down')}; })()`);
    console.log('t+' + ((i+1)*1.5) + 's', JSON.stringify(st));
  }
  console.log('logs:', JSON.stringify(logs.slice(0,8)));
  chrome.kill(); process.exit(0);
})();
