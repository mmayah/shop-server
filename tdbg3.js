const { spawn } = require('child_process');
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';
(async () => {
  const port = 9433;
  const chrome = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/cdp-dbg3-'+Date.now(),'about:blank'], { stdio: 'ignore' });
  let ws; for (let i=0;i<40;i++){ await sleep(250); try { const l=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ws=p.webSocketDebuggerUrl;break;} } catch(e){} }
  const sock=new WebSocket(ws); let id=0; const pend=new Map();
  await new Promise(r=>sock.onopen=r);
  sock.onmessage=m=>{const o=JSON.parse(m.data); if(o.id&&pend.has(o.id)){const{res,rej}=pend.get(o.id);pend.delete(o.id);o.error?rej(new Error(JSON.stringify(o.error))):res(o.result);}};
  const send=(m,p)=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});sock.send(JSON.stringify({id:i,method:m,params:p||{}}));});
  await send('Runtime.enable');
  await send('Page.navigate',{url:BASE}); await sleep(4500);
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true}); return r.exceptionDetails? 'ERR '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||'').slice(0,300):r.result.value;};
  await ev(`(function(){var f=document.querySelector('#app form[data-form="login"]');f.elements.user.value='gama';f.elements.pass.value='mm';FORMS.login(f);})()`);
  await sleep(2500);
  console.log('state1', JSON.stringify(await ev(`({ver:SRV.ver, pending:!!window._savePending, storage:S.storage})`)));
  console.log('push+save', JSON.stringify(await ev(`(function(){
    T('item').push(row('item',{id:uid('item'),name:'DBG',code:'DBG-2',count:'1',itemCost:'1',itemSellPrice:'2',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
    save();
    return { pending: !!_savePending, items: (T('item')||[]).length };
  })()`)));
  await sleep(2500);
  console.log('manual flush', JSON.stringify(await ev(`(function(){ try { flushSave(); return { ok:true, pending: !!_savePending }; } catch(e){ return { err: e.message }; } })()`)));
  await sleep(1500);
  console.log('after 2.5s', JSON.stringify(await ev(`({ver:SRV.ver, items:(T('item')||[]).length, fails:SRV.fails})`)));
  console.log('server file bytes', (await import('fs')).statSync('/tmp/srvdata/shop-data.json').size);
  console.log('server has DBG-2:', JSON.stringify(JSON.parse(fs.readFileSync('/tmp/srvdata/shop-data.json','utf8')).data.dbs[Object.keys(JSON.parse(fs.readFileSync('/tmp/srvdata/shop-data.json','utf8')).data.dbs)[0]].tables.item.filter(x=>x.code==='DBG-2').length));
  chrome.kill(); process.exit(0);
})();
