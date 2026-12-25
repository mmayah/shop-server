const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const port = 9394;
  const chrome = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/cdp-chk2-'+Date.now(),'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i=0;i<40;i++){ await sleep(250); try { const l=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(); const p=l.find(t=>t.type==='page'); if(p){ws=p.webSocketDebuggerUrl;break;} } catch(e){} }
  const sock=new WebSocket(ws); let id=0; const pend=new Map(); const logs=[];
  await new Promise(r=>sock.onopen=r);
  sock.onmessage=m=>{const o=JSON.parse(m.data);
    if(o.id&&pend.has(o.id)){const{res,rej}=pend.get(o.id);pend.delete(o.id);o.error?rej(new Error(JSON.stringify(o.error))):res(o.result);}
    else if(o.method==='Runtime.consoleAPICalled'){logs.push((o.params.args||[]).map(a=>String(a.value||a.description||'')).join(' ').slice(0,200));}
    else if(o.method==='Runtime.exceptionThrown'){logs.push('EXC ' + String((o.params.exceptionDetails.exception&&o.params.exceptionDetails.exception.description)||o.params.exceptionDetails.text).slice(0,300));}
  };
  const send=(m,p)=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});sock.send(JSON.stringify({id:i,method:m,params:p||{}}));});
  await send('Runtime.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:8090/'}); await sleep(4000);
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true}); return r.exceptionDetails? 'ERR '+(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||''):r.result.value;};
  console.log('manual call', await ev('(function(){ try { srvPoll(); return "timer=" + SRV.timer; } catch(e){ return "THREW " + e.message; } })()'));
  await sleep(5000);
  console.log('after 5s', JSON.stringify(await ev('(function(){ return {ver:SRV.ver, timer:String(SRV.timer), fails:SRV.fails}; })()')));
  console.log('logs', JSON.stringify(logs.slice(0,10)));
  chrome.kill(); process.exit(0);
})();
