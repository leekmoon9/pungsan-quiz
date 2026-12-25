// 필기 화면의 칸별 확대 검사 (가짜 서버라 실제 DB에 닿지 않음)
// node tools/zoom_ui.js [캡처 폴더]  (파일은 검사가 직접 읽어 주므로 서버가 필요 없음)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const URL_='http://app.test/',ROOT=path.join(__dirname,'..'),TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'},OUT=process.argv[2]||'';
if(OUT)fs.mkdirSync(OUT,{recursive:true});
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('✖',m)}else console.log('✔',m)};
const SEL={_dv:'v3',_e2:1,_s2:1,_g2:1,_sel:['경제|'],_tour:2,_sidx:1};
const mock=nm=>{const d=JSON.stringify({...SEL,_nm:nm});return `window.supabase={createClient:()=>({rpc:async f=>{if(f=='admin_me')return {data:{data:${d}}};if(f=='player_login')return {data:{status:'ok',data:${d}}};if(/_save$/.test(f))return {data:true};return {data:null}}})}`};
const PHONE={width:390,height:844},PAD={width:1194,height:834};
async function open(b,nm,vp){const c=await b.newContext({viewport:vp,serviceWorkers:'block',hasTouch:true,isMobile:vp.width<600});const p=await c.newPage(),errs=[];
 p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
 await p.route(URL_+'**',r=>{let f=decodeURIComponent(new URL(r.request().url()).pathname);f=path.join(ROOT,f.endsWith('/')?f+'index.html':f);return fs.existsSync(f)?r.fulfill({path:f,contentType:TYPE[path.extname(f)]||'application/octet-stream'}):r.fulfill({status:404,body:''})});
 await p.route('**/supabase-js**',r=>r.fulfill({contentType:'text/javascript',body:mock(nm)}));
 await p.addInitScript(()=>{const K='pungsan-web2:';sessionStorage.setItem(K+'webok','1');localStorage.setItem(K+'ak','TESTONLYADMINKEY0000');localStorage.setItem('nohint2','1')});
 await p.goto(URL_);await p.waitForTimeout(2600);
 await p.addStyleTag({content:'.mdw,.bsw,#inst,#tour,.msx,#toast{display:none!important}'});
 await p.evaluate(nm=>{R._nm=nm;noteView('경제',0,0)},nm);await p.waitForTimeout(1500);
 const cdp=await c.newCDPSession(p);return {c,p,cdp,errs}}
const box=(p,s)=>p.$eval(s,e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2}});
// 두 손가락: 가운데 (x,y)에서 벌어진 거리 d0 → d1, 가운데는 (mx,my)만큼 이동
async function pinch(cdp,x,y,d0,d1,mx=0,my=0){const P=(t)=>{const d=(d0+(d1-d0)*t)/2;return [{x:x-d+mx*t,y:y+my*t,id:1},{x:x+d+mx*t,y:y+my*t,id:2}]};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[P(0)[0]]});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:P(0)});
 for(let i=1;i<=12;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:P(i/12)});await new Promise(r=>setTimeout(r,16))}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await new Promise(r=>setTimeout(r,350))}
async function drag(cdp,x0,y0,x1,y1){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0,id:1}]});
 for(let i=1;i<=12;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/12,y:y0+(y1-y0)*i/12,id:1}]});await new Promise(r=>setTimeout(r,16))}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await new Promise(r=>setTimeout(r,500))}
const st=p=>p.evaluate(()=>{const a=document.querySelector('.no article.nb'),f=document.querySelector('.no .no-pgi'),m=a&&getComputedStyle(a).transform,z=a&&m!='none'?new DOMMatrix(m).a:1;
 const zw=a&&a.parentElement;return {z,fig:f?f.getBoundingClientRect().width/f.closest(".no-ts").clientWidth:0,vv:visualViewport.scale,page:document.documentElement.scrollWidth-innerWidth,sl:zw?zw.scrollLeft:0,
  btn:[...document.querySelectorAll('.no .zmb')].filter(e=>e.getBoundingClientRect().width).map(e=>e.textContent)}});
// 손가락 아래의 글자(본문 기준 비율)
const at=(p,x,y)=>p.evaluate(([x,y])=>{const r=document.querySelector('.no article.nb').getBoundingClientRect();return [(x-r.left)/r.width,(y-r.top)/r.height]},[x,y]);
const shot=async(p,n)=>{if(OUT)await p.screenshot({path:path.join(OUT,n+'.png')})};

(async()=>{const b=await chromium.launch();
// ---- 폰 세로, 교과서와 나란히 ----
{const {c,p,cdp,errs}=await open(b,3,PHONE);console.log('--- 폰 세로 · 나란히');await shot(p,'phone3-1');
 const s0=await st(p),tb=await box(p,'.no-ts'),sh=await box(p,'.no3 .n-sh');
 await pinch(cdp,tb.cx,tb.cy+30,80,160);const s1=await st(p);
 ok(s1.fig>s0.fig*1.5&&s1.z==1,`교과서만 커짐 (${s0.fig.toFixed(2)} → ${s1.fig.toFixed(2)}, 필기 ${s1.z})`);ok(Math.abs(s1.vv-1)<.01,'화면 전체는 안 커짐');
 const m=[sh.cx-20,sh.y+120],u0=await at(p,...m);await pinch(cdp,...m,80,160);const s2=await st(p),u1=await at(p,...m),a=await box(p,'.no article.nb');
 ok(s2.z>1.5&&Math.abs(s2.fig-s1.fig)<.01,`필기만 커짐 (${s2.z.toFixed(2)})`);ok(Math.abs(u0[0]-u1[0])*a.w<14&&Math.abs(u0[1]-u1[1])*a.h<14,`손가락 아래 글자가 그대로 (${((u1[0]-u0[0])*a.w).toFixed(0)}, ${((u1[1]-u0[1])*a.h).toFixed(0)}px)`);
 ok(s2.page<=1,'쪽 가로 넘침 없음');ok(s2.btn.length==2,'원래 크기 단추 두 개: '+s2.btn.join(' / '));await shot(p,'phone3-2');
 await drag(cdp,300,sh.y+150,80,sh.y+150);ok((await st(p)).sl>s2.sl+80,'한 손가락으로 옆으로 밀어 보기');
 await p.click('.no-pane .zmb');await p.waitForTimeout(200);const s3=await st(p);ok(s3.z==1&&s3.sl==0&&Math.abs(s3.fig-s1.fig)<.01,'원래 크기 단추는 그 칸만 되돌림');
 await pinch(cdp,tb.cx,tb.cy+30,200,60);const s4=await st(p);ok(Math.abs(s4.fig-s0.fig)<.01&&!s4.btn.length,'오므리면 처음 크기 아래로는 안 작아짐');
 await pinch(cdp,sh.cx,sh.y+120,40,300);ok(Math.abs((await st(p)).z-2.5)<.01,'최대 2.5배');
 await pinch(cdp,sh.cx,sh.y+150,120,124,0,-80);ok(Math.abs((await st(p)).z-2.5)<.01,'두 손가락 밀기만 하면 배율 그대로');
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(600);ok((await st(p)).z==1,'돌리면 원래 크기');
 ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}

// ---- 폰 세로, 쭉 내려 읽기 ----
{const {c,p,cdp,errs}=await open(b,1,PHONE);console.log('--- 폰 세로 · 쭉 내려 읽기');
 const h0=await p.evaluate(()=>document.documentElement.scrollHeight),f0=await box(p,'.no .ntf');
 await pinch(cdp,190,500,80,170);const s=await st(p),f1=await box(p,'.no .ntf'),h1=await p.evaluate(()=>document.documentElement.scrollHeight);
 ok(s.z>1.5&&Math.abs(s.vv-1)<.01,`필기만 커짐 (${s.z.toFixed(2)})`);ok(s.page<=1,'쪽 가로 넘침 없음');ok(h1>h0*1.4,'늘어난 만큼 아래로 내릴 수 있음');ok(Math.abs(f1.w-f0.w)<2,'끝 버튼은 안 커짐');ok(s.btn.length==1,'원래 크기 단추');await shot(p,'phone1-2');
 const y0=await p.evaluate(()=>scrollY);await drag(cdp,200,600,200,300);ok(await p.evaluate(()=>scrollY)>y0+150,'한 손가락 위아래 스크롤');
 await p.evaluate(()=>scrollTo(0,9e9));await p.waitForTimeout(1500);ok(await p.evaluate(()=>!!(R._nv&&R._nv['경제']&&R._nv['경제']['0-0'])),'확대한 채 끝까지 읽어도 본 필기로 셈');
 ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}

// ---- 패드 가로, 나란히 + 펜 ----
{const {c,p,cdp,errs}=await open(b,3,PAD);console.log('--- 패드 가로 · 나란히');await shot(p,'pad3-1');
 const tb=await box(p,'.no-ts'),sh=await box(p,'.no3 .n-sh');
 await pinch(cdp,sh.cx,sh.y+250,100,190);const s=await st(p);ok(s.z>1.5&&Math.abs(s.vv-1)<.01,`필기만 커짐 (${s.z.toFixed(2)})`);
 await pinch(cdp,tb.cx,tb.cy,100,180);ok((await st(p)).fig>1.4,'교과서만 커짐');await shot(p,'pad3-2');
 await p.evaluate(()=>noPen(1));await p.evaluate(()=>noTool('r'));await p.waitForTimeout(200);
 const n0=await p.evaluate(()=>NO.d.i.length+Object.values(NO.d.g).flat().length),z0=(await st(p)).z;
 await pinch(cdp,sh.cx,sh.y+250,100,140);const n1=await p.evaluate(()=>NO.d.i.length+Object.values(NO.d.g).flat().length);
 ok((await st(p)).z>z0*1.2,'펜 모드에서도 두 손가락 확대');ok(n1==n0,'두 손가락은 획을 남기지 않음');
 // 확대한 채 쓴 획이 손가락이 지난 글자 위에 남는가
 const y=sh.y+250,x=sh.cx-60;await drag(cdp,x,y,x+120,y);
 const r=()=>p.evaluate(()=>{const q=[...document.querySelectorAll('.no article .no-ik path.r')].pop();if(!q)return null;const b=q.getBoundingClientRect(),a=q.closest('article').getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,u:(b.left-a.left)/a.width}});
 const r0=await r();ok(!!r0&&Math.abs(r0.x-x)<14&&Math.abs(r0.y-y)<14&&Math.abs(r0.w-120)<18,'확대한 채 쓴 획이 손가락 자리에 남음 '+JSON.stringify(r0));await shot(p,'pad3-pen');
 await p.click('.no-pane .zmb');await p.waitForTimeout(200);const r1=await r();ok(Math.abs(r0.u-r1.u)<.01,'원래 크기로 돌려도 획이 같은 글자에 붙어 있음');
 await p.evaluate(()=>noPen(0));ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}

// ---- 형광펜 위에서 지우개를 든 채 확대, 단추가 다른 버튼을 가리지 않는지 ----
const hits=p=>p.evaluate(()=>{const bad=[];document.querySelectorAll('.no .zmb').forEach(z=>{const a=z.getBoundingClientRect();document.querySelectorAll('.no button:not(.zmb)').forEach(o=>{const r=o.getBoundingClientRect(),v=getComputedStyle(o).visibility;if(!r.width||v=='hidden'||o.closest('.no-c'))return;if(Math.min(a.right,r.right)-Math.max(a.left,r.left)>1&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>1)bad.push(z.className+' × '+(o.textContent.trim()||o.getAttribute('aria-label')))});const c=document.querySelector('.no-c');if(c){const r=c.getBoundingClientRect();if(Math.min(a.right,r.right)>Math.max(a.left,r.left)&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>1&&z.classList.contains('zm-n'))bad.push('단락 탭')}});return bad.join(', ')});
for(const [nm,vp] of [[3,PHONE],[3,{width:900,height:600}],[1,{width:900,height:600}],[3,PAD],[1,PAD]]){const {c,p,cdp,errs}=await open(b,nm,vp);console.log('--- 겹침 '+nm+' · '+vp.width+'x'+vp.height);
 const sh=await box(p,'.no .n-sh'),y=nm==1&&vp.width<600?500:Math.min(sh.y+220,vp.height-150);
 await pinch(cdp,sh.cx,y,80,160);if(nm==3){const t=await box(p,'.no-ts');await pinch(cdp,t.cx,t.cy,80,160)}
 ok(!(await hits(p)),'원래대로 단추가 다른 버튼을 안 가림 '+await hits(p));await p.evaluate(()=>noPen(1));await p.waitForTimeout(300);ok(!(await hits(p)),'펜 모드에서도 '+await hits(p));
 ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}
{const {c,p,cdp,errs}=await open(b,3,PAD);console.log('--- 지우개 든 채 확대');await p.evaluate(()=>{noPen(1);noTool('h')});await p.waitForTimeout(200);
 const m=await box(p,'.no .nb mark');await drag(cdp,m.x+2,m.cy,m.x+m.w-2,m.cy);await p.evaluate(()=>noTool('e'));
 const h=await box(p,'.no .nb .no-hl');await pinch(cdp,h.cx+50,h.cy,100,200);ok((await st(p)).z>1.4,'형광펜 위에 손가락을 대고 확대 '+(await st(p)).z);ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}

// ---- 원문 크게 ----
{const {c,p,cdp,errs}=await open(b,3,PHONE);console.log('--- 원문 크게');await p.evaluate(()=>tbOpen('경제',0,0));await p.waitForTimeout(800);
 const w=()=>p.$eval('.tbv .tbs img',e=>e.getBoundingClientRect().width),w0=await w(),t=await box(p,'.tbv .tbs');await pinch(cdp,t.cx,t.cy,80,160);
 ok(await w()>w0*1.6,'원문 크게 화면에서도 확대');ok(await p.evaluate(()=>visualViewport.scale)<1.01,'화면 전체는 안 커짐');await shot(p,'tbv');
 await p.click('.tbv .tbz');await p.waitForTimeout(300);ok(await w()>w0,'크게 보기 단추도 그대로 동작');
 ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}

// ---- 한 장씩 넘기기는 예전 그대로 ----
for(const vp of [PHONE,PAD]){const {c,p,errs}=await open(b,2,vp);console.log('--- 한 장씩 '+vp.width);
 ok(await p.evaluate(()=>/user-scalable=yes/.test(document.querySelector('meta[name=viewport]').content)),'화면 전체 확대 그대로');
 ok(await p.evaluate(()=>!document.querySelector('.zmw,.zmb')&&getComputedStyle(document.body).touchAction!='pan-x pan-y'),'칸 확대 없음');
 ok(!errs.length,'오류 없음 '+errs.join('|'));await c.close()}
await b.close();console.log(fails?`실패 ${fails}`:'모두 통과');process.exit(fails?1:0)})();
