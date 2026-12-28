// Measures the built site on a real Android phone: how long a first visit takes to open the hall, and how smoothly it walks.
//   npm run build
//   node tools/phone-test.mjs [visits]        (3 visits unless you give a number)
// Needs: USB debugging allowed on the phone, Chrome open on it, and adb (set ADB if it is not in the Android SDK folder).
// It opens one tab of its own, and closes it at the end. The site comes over USB, so internet time is not included.
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const visits = +process.argv[2] || 3, SITE = 4480, CHROME = 9480;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => execFileSync(process.env.ADB || path.join(process.env.LOCALAPPDATA || '', 'Android/Sdk/platform-tools/adb.exe'), a).toString();
const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
if (!/\tdevice\b/.test(adb('devices'))) { console.log('No phone found. Connect it by USB and tap Allow.'); process.exit(1); }

// Serves dist, zipped as the real site is. No sw.js, so nothing is kept between visits.
const types = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const p = q.url.split('?')[0], file = path.join(dist, p === '/' ? 'index.html' : path.normalize(p));
  fs.readFile(file, (e, body) => {
    if (e || p === '/sw.js' || !file.startsWith(path.normalize(dist))) { r.writeHead(404); return r.end(); }
    const ext = path.extname(file), head = { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'no-store' };
    if (ext === '.js' || ext === '.html') { head['content-encoding'] = 'gzip'; body = zlib.gzipSync(body); }
    r.writeHead(200, head); r.end(body);
  });
});
await new Promise((r) => server.listen(SITE, '127.0.0.1', r));

let ws;
try {
  adb('reverse', `tcp:${SITE}`, `tcp:${SITE}`);
  adb('forward', `tcp:${CHROME}`, 'localabstract:chrome_devtools_remote');
  adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP');
  const mark = 'test' + Date.now();
  adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `http://localhost:${SITE}/${mark}`, 'com.android.chrome');
  let tab;
  for (let i = 0; i < 40 && !tab; i++) {
    await wait(500);
    tab = await fetch(`http://127.0.0.1:${CHROME}/json`).then((r) => r.json()).then((l) => l.find((x) => x.url.includes(mark))).catch(() => 0);
  }
  if (!tab) throw Error('The test tab did not open. Unlock the phone, open Chrome and try again.');
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const open = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('ERROR', m.params.exceptionDetails.exception?.description); open[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise((r) => { open[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  // Chrome keeps finished shaders. A useless, different first line in each makes every visit a true first visit.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const P=WebGL2RenderingContext.prototype,f=P.shaderSource,n=(Math.random()*9+1).toFixed(6);P.shaderSource=function(h,x){return f.call(this,h,x.replace(/void\\s+main\\s*\\(\\s*\\)\\s*\\{/,m=>m+(/pc_fragColor/.test(x)?'pc_fragColor':'gl_Position')+'=vec4('+n+');'))}})()` });
  const steps = ['hall-start', 'hall-built', 'hall-shaders', 'hall-open'], opened = [];
  for (let v = 1; v <= visits; v++) {
    await send('Page.navigate', { url: `http://localhost:${SITE}/?hall&visit=${v}` });
    let t;
    for (let i = 0; i < 100 && !t; i++) { await wait(300); t = await run(`performance.getEntriesByName('hall-open').length?${JSON.stringify(steps)}.map(n=>Math.round(performance.getEntriesByName(n)[0].startTime)):0`); }
    if (!t) throw Error('The hall did not open within 30 seconds.');
    opened.push(t[3]);
    console.log(`visit ${v}: code ready ${t[0]}, hall built ${t[1]}, shaders ready ${t[2]}, open ${t[3]} ms`);
  }
  console.log(`First visit, middle of ${visits}: ${middle(opened)} ms`);
  for (let i = 0; i < 60 && !(await run("performance.getEntriesByName('hall-complete').length")); i++) await wait(250);
  await wait(1500);
  const fps = [];
  for (let i = 0; i < 6; i++) {
    fps.push(await run(`new Promise(done=>{document.getElementById('next').click();const t0=performance.now();let n=0;const f=t=>{n++;t-t0<4000?requestAnimationFrame(f):done(+(n/(t-t0)*1000).toFixed(1))};requestAnimationFrame(f)})`));
    await wait(1800);
  }
  console.log(`Walks between the seven stops: ${fps.join(', ')} frames a second`);
  await fetch(`http://127.0.0.1:${CHROME}/json/close/${tab.id}`).catch(() => {});
} catch (error) {
  console.log(error.message);
  process.exitCode = 1;
} finally {
  ws?.close();
  for (const a of [['reverse', '--remove', `tcp:${SITE}`], ['forward', '--remove', `tcp:${CHROME}`]]) try { adb(...a); } catch {}
  server.closeAllConnections(); server.close();
}
