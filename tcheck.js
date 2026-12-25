const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const port = 9393;
  const chrome = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/cdp-chk-'+Date.now(),'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i=0;i<40;i++){ await sleep(250); try { const l=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ws=p.webSocketDebuggerUrl;break;} } catch(e){} }
  const sock=new WebSocket(ws); let id=0; const pend=new Map();
  await new Promise(r=>sock.onopen=r);
  sock.onmessage=m=>{const o=JSON.parse(m.data); if(o.id&&pend.has(o.id)){const{res,rej}=pend.get(o.id);pend.delete(o.id);o.error?rej(new Error(JSON.stringify(o.error))):res(o.result);}};
  const send=(m,p)=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});sock.send(JSON.stringify({id:i,method:m,params:p||{}}));});
  await send('Runtime.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:8090/'}); await sleep(4000);
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true}); return r.exceptionDetails? 'ERR '+(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||''):r.result.value;};
  console.log('typeof srvPoll', await ev('typeof srvPoll'));
  console.log('timer', await ev('SRV && SRV.timer'));
  console.log('manual', JSON.stringify(await ev('(function(){ return fetch("/api/state?ver="+SRV.ver).then(function(r){return r.json();}).then(function(j){ return {unchanged:!!j.unchanged, ver:j.version}; }); })()')));
  await sleep(6000);
  console.log('later', JSON.stringify(await ev('(function(){ return {ver:SRV.ver, timer:!!SRV.timer, storage:S.storage}; })()')));
  chrome.kill(); process.exit(0);
})();
