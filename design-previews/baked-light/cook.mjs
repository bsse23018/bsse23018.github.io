// Works out every fixed shape of the hall once and stores them zipped in src/img/shapes.bin.
// Run "npm run cook" after changing a shape or an ayah's layout. Needs Google Chrome; set CHROME if it is installed elsewhere.
import {createServer} from 'vite';import {spawn} from 'node:child_process';import {gzipSync} from 'node:zlib';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',wait=ms=>new Promise(r=>setTimeout(r,ms));
const site=await createServer({server:{port:4490,host:'127.0.0.1'},logLevel:'error'});await site.listen();
const home=fs.mkdtempSync(path.join(os.tmpdir(),'cook-')),chrome=spawn(exe,['--headless=new','--remote-debugging-port=9490','--user-data-dir='+home,'--no-first-run','--use-angle=d3d11','about:blank'],{stdio:'ignore'});
try{let page;for(let i=0;i<60&&!page;i++){await wait(250);page=await fetch('http://127.0.0.1:9490/json').then(r=>r.json()).then(l=>l.find(x=>x.type==='page')).catch(()=>0)}
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const open={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')console.log(m.params.exceptionDetails.exception?.description);if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type))console.log(m.params.args.map(a=>a.value||a.description).join(' ').slice(0,1500));open[m.id]?.(m.result)};
const send=(method,params={})=>new Promise(r=>{open[++id]=r;ws.send(JSON.stringify({id,method,params}))}),ask=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result.value;
await send('Runtime.enable');await send('Page.enable');await send('Page.navigate',{url:'http://127.0.0.1:4490/?hall&cook'});
let done;for(let i=0;i<120&&!done;i++){await wait(400);done=await ask("performance.getEntriesByName('hall-complete').length")}
if(!done)throw Error('The hall did not finish building.');
const r=await ask('window.__cook()'),raw=Buffer.from(r.bytes,'base64'),zip=gzipSync(raw,{level:9});fs.writeFileSync('src/img/shapes.bin',zip);console.log(r.shapes,'shapes,',raw.length,'bytes, zipped',zip.length);
// Pictures of the hall for the floor's reflection on phones.
await send('Emulation.setDeviceMetricsOverride',{width:412,height:915,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:'http://127.0.0.1:4490/?hall&lite'});await wait(1500);done=0;for(let i=0;i<120&&!done;i++){await wait(400);done=await ask("performance.getEntriesByName('hall-complete').length")}
await wait(2500);const shot=await ask('window.__photograph()');fs.writeFileSync('design-previews/baked-light/mirror.png',Buffer.from(shot,'base64'));console.log('mirror pictures taken; now run mirror.py')}
finally{chrome.kill();await site.close()}
process.exit(0);
