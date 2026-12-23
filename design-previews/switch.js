// Preview-only bar for moving between the three directions.
(()=>{const here=location.pathname.split('/').pop();
const n=document.createElement('nav');n.setAttribute('aria-label','Design previews');
n.innerHTML=[['a-rush.html','A Rush'],['b-truck.html','B Truck art'],['c-stripes.html','C Stripes']].map(([f,t])=>`<a href="${f}" ${here===f?'aria-current="page"':''}>${t}</a>`).join('');
const s=document.createElement('style');s.textContent=`nav[aria-label="Design previews"]{position:fixed;z-index:99;bottom:14px;left:50%;transform:translateX(-50%);display:flex;background:#000;padding:4px;border-radius:9px;font:500 14px/1 system-ui;white-space:nowrap}nav[aria-label="Design previews"] a{color:#fff;text-decoration:none;padding:10px 13px;border-radius:6px}nav[aria-label="Design previews"] a[aria-current]{background:#fff;color:#000}body{padding-bottom:70px}`;
document.head.append(s);document.body.append(n)})();
