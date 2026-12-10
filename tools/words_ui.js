// 단어 탭 화면 검사 (가짜 서버라 실제 DB에 닿지 않음)
// 저장소에서 `python -m http.server 8766` 을 띄운 뒤: node tools/words_ui.js [캡처 폴더]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const URL_=process.env.APP||'http://localhost:8766/',OUT=process.argv[2]||'';
if(OUT)fs.mkdirSync(OUT,{recursive:true});
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('✖',m)}else console.log('✔',m)};
const SEL='{_dv:"v3",_e2:1,_s2:1,_g2:1,_sel:["중국어|회화"],_tour:2,_sidx:1}';
const MOCK=`window.supabase={createClient:()=>({rpc:async f=>{if(f=='admin_me')return {data:{data:${SEL}}};if(f=='player_login')return {data:{status:'ok',data:${SEL}}};if(/_save$/.test(f))return {data:true};return {data:[]}}})}`;
async function open(b,who,width=390){const c=await b.newContext({viewport:{width,height:844},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true});const p=await c.newPage(),errs=[];
 p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});p.on('requestfailed',r=>console.log('FAIL',r.url().slice(0,90)));
 await p.route('**/supabase-js**',r=>r.fulfill({contentType:'text/javascript',body:MOCK}));
 await p.addInitScript(who=>{const K='pungsan-web2:';sessionStorage.setItem(K+'webok','1');
  if(who=='admin')localStorage.setItem(K+'ak','TESTONLYADMINKEY0000');else{localStorage.setItem(K+'last','민수');localStorage.setItem(K+'pin','1234');if(!localStorage.getItem(K+'rec:민수'))localStorage.setItem(K+'rec:민수',JSON.stringify({_dv:'v3',_e2:1,_s2:1,_g2:1,_sel:['중국어|회화'],_tour:2,_sidx:1}))}},who);
 await p.goto(URL_);await p.waitForTimeout(2600);return {c,p,errs}}
// 팝업(학번·목표·설치 안내)은 검사에 방해되니 숨긴다
const quiet=p=>p.addStyleTag({content:'.mdw,.bsw,#inst,#tour,.msx{display:none!important}'});
const shot=async(p,n)=>{if(OUT){await p.waitForTimeout(500);await p.screenshot({path:path.join(OUT,n+'.png')})}};
const route=p=>p.evaluate(()=>CURR);
const covered=p=>p.evaluate(()=>{const b=document.getElementById('bk'),h=document.querySelector('#app h2');if(!b||b.hidden||!h)return false;const x=b.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(h);const y=r.getBoundingClientRect();return x.right>y.left+1&&x.left<y.right&&x.bottom>y.top+4&&x.top<y.bottom-4});
const over=p=>p.evaluate(()=>{if(document.documentElement.scrollWidth>innerWidth+1)return 'page';for(const e of document.querySelectorAll('#app .wd *')){const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1))return e.className||e.tagName}return ''});

(async()=>{const b=await chromium.launch();
// ---- 일반 계정: 전체 공개 ----
{const {c,p,errs}=await open(b,'user');await quiet(p);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tbr button')].map(x=>x.dataset.k).join()=='home,word,lb,st,pf'),'일반 계정: 단어 탭');
 ok(!!(await p.$('.wd-bell')),'일반 계정: 홈에 소식 종');
 // 읽지 않은 메시지 숫자가 종에 뜨고, 칩을 바꿔도 남는다
 await p.evaluate(()=>{msgLoad=async()=>{};postLoad=async()=>{}; // 가짜 서버가 빈 목록으로 덮지 않게
  MSGS=[{id:1,read:false,created_at:new Date().toISOString(),title:'새 알림',body:'x'}];POSTS=[];mailBadge()});
 const badge=()=>p.evaluate(()=>{const e=document.querySelector('.wd-bell .mlc');const r=e.getBoundingClientRect();return !e.hidden&&r.width>8?e.textContent:''});
 ok(await badge()=='1','일반 계정: 종에 알림 숫자');await shot(p,'user-home');
 await p.click('#app .kc button:nth-child(2)');await p.waitForTimeout(900);await p.click('#app .kc button:nth-child(1)');await p.waitForTimeout(900);ok(await badge()=='1','일반 계정: 칩을 바꿔도 알림 숫자 유지');
 await p.click('.wd-bell');await p.waitForTimeout(700);ok(await route(p)=='board','일반 계정: 종 → 소식');
 // 옆으로 밀면 다음 칩, 아래로 당기면 새로고침
 const swipe=(x0,y0,x1,y1)=>p.evaluate(([x0,y0,x1,y1])=>{const el=document.getElementById('app'),T=(type,x,y)=>{const t=new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type=='touchend'?[]:[t],changedTouches:[t]}))};
  T('touchstart',x0,y0);for(let i=1;i<=8;i++)T('touchmove',x0+(x1-x0)*i/8,y0+(y1-y0)*i/8);T('touchend',x1,y1)},[x0,y0,x1,y1]);
 await swipe(300,400,80,405);await p.waitForTimeout(600);ok(await p.evaluate(()=>KCH.noti)==1,'소식: 왼쪽으로 밀면 다음 칩');
 await swipe(80,400,300,405);await p.waitForTimeout(600);ok(await p.evaluate(()=>KCH.noti)==0,'소식: 오른쪽으로 밀면 이전 칩');
 await p.evaluate(()=>{window._ref=0;const f=board;board=(...a)=>{window._ref++;return f(...a)};scrollTo(0,0)});
 await swipe(200,160,202,520);await p.waitForTimeout(2000);ok(await p.evaluate(()=>window._ref)>0,'소식: 당겨서 새로고침');
 // 둘러보기와 사용법 안내
 await p.evaluate(()=>{subjects();tourOpen()});await p.addStyleTag({content:'#tour{display:flex!important}'});
 const slide=async t=>{for(let i=0;i<14;i++){const h=await p.textContent('#tour');if(h.includes(t))return h;await p.evaluate(()=>tourGo(1));await p.waitForTimeout(350)}return ''};
 const tab=await slide('아래 탭으로 이동해요');ok(tab.includes('단어를 외우고')&&tab.includes('종'),'둘러보기: 단어 탭과 소식 종 안내');await shot(p,'tour-tab');
 await slide('불편하면 피드백으로');ok(await p.evaluate(()=>{const e=document.querySelector('#tour .tfb .kt.kfb');const r=e.getBoundingClientRect();return Math.abs(r.width-r.height)<=1}),'둘러보기: 피드백도 아이콘 모양');await shot(p,'tour-fb');
 await p.evaluate(()=>{document.getElementById('tour').remove();go2('guide')});await p.waitForTimeout(900);
 const g=await p.textContent('#app');ok(g.includes('단어')&&!/아래 탭바의\s*종/.test(g)&&!g.includes('피드백 글자'),'사용법 안내 문구 갱신');
 ok(!errs.length,'일반 계정: 오류 없음 '+errs.join('|'));await c.close()}

// ---- 관리자 ----
for(const width of process.env.ONLY=='wide'?[]:[390,320]){const {c,p,errs}=await open(b,'admin',width);await quiet(p);console.log('--- 관리자 '+width+'px');
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tbr button')].map(x=>x.dataset.k).join()=='home,word,lb,st,pf'),'단어 탭이 소식 자리에');
 ok(!!(await p.$('.wd-bell')),'홈에 소식 종');
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#app .kh *')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)),'홈 머리글이 넘치지 않음');
 if(width==390)await shot(p,'after-home');
 await p.click('.wd-bell');await p.waitForTimeout(500);ok(await route(p)=='board','종 → 소식');ok(!(await covered(p)),'소식 제목이 뒤로 버튼에 안 가림');if(width==390)await shot(p,'after-news');
 await p.click('#bk');await p.waitForTimeout(500);ok(await route(p)=='subjects','소식 뒤로 → 홈');
 await p.click('#tbr button[data-k="word"]');await p.waitForTimeout(700);ok(await route(p)=='words','단어 탭');ok(!(await over(p)),'단어 탭 넘침 없음');if(width==390)await shot(p,'after-words');
 await p.click('.wd-lang');await p.waitForTimeout(400);ok(await route(p)=='wd/zh','단원 선택');ok(!(await covered(p)),'단원 제목이 뒤로 버튼에 안 가림');ok(!(await over(p)),'단원 선택 넘침 없음');if(width==390)await shot(p,'after-list');
 // 외우기: 또 볼래 한 번, 나머지는 외웠어
 await p.click('.wd-sec .wd-mini:not(.fill)');await p.waitForTimeout(400);ok(await route(p)=='wds','외우기 시작');if(width==390)await shot(p,'after-learn');
 await p.click('.wd-two .wd-btn.plain');for(let i=0;i<12;i++){await p.click('.wd-two .wd-btn:not(.plain)')}
 ok(!!(await p.$('.wd-end')),'12단어를 넘기면 시험 안내 (또 볼래는 뒤에 다시)');
 // 시험: 첫 개별 문제는 일부러 틀리고 나머지는 맞힌다
 await p.click('.wd-end ~ .wd-btn:not(.plain)');await p.waitForTimeout(300);
 let wrongDone=false,steps=0;const seen=new Set();
 while(steps++<60){const st=await p.evaluate(()=>{const s=wdDebug.state();if(!s||s.mode!='test')return null;const q=s.qs[s.i];return {i:s.i,type:q.type,ok:q.options&&q.options.findIndex(o=>o.ok),answer:q.answer,tiles:q.tiles,pairs:q.pairs&&q.pairs.map(x=>x.id)}});
  if(!st)break;seen.add(st.type);const wrong=!wrongDone&&st.type!='match';
  if(st.type=='match'){for(const id of st.pairs){await p.click(`.wd-match [data-id="${id}"][data-z="1"]`);await p.click(`.wd-match [data-id="${id}"][data-z="0"]`)}if(width==390)await shot(p,'after-match')}
  else if(st.type=='build'){const used=new Set();let seq=st.answer;if(wrong)seq=[...st.answer].reverse().join()==st.answer.join()?[st.tiles.find(t=>t!=st.answer[0]),...st.answer.slice(1)]:[...st.answer].reverse();
   for(const a of seq){const k=st.tiles.findIndex((t,j)=>t==a&&!used.has(j));used.add(k);await p.locator('.wd-tile').nth(k).click()}}
  else{if(width==390&&!wrongDone)await shot(p,'after-quiz');await p.locator('.wd-run .wd-opt').nth(wrong?(st.ok+1)%4:st.ok).click()}
  if(wrong){wrongDone=true;if(width==390)await shot(p,'after-wrong')}
  await p.waitForTimeout(400); // 도장 찍는 움직임이 끝난 뒤에 잰다
  const o=await over(p);if(o)ok(false,'시험 화면 넘침 '+st.type+' '+o);
  if(st.type!='match')await p.evaluate(i=>{if(wdDebug.state().i==i)wdGo()},st.i);
  await p.waitForFunction(i=>{const s=wdDebug.state();return !s||s.mode!='test'||s.i>i},st.i,{timeout:5000})}
 ok(!!(await p.$('.wd-end'))&&(await p.textContent('.wd-end h3'))=='92점','결과 92점 (12개 중 11개)');
 ok(await p.$$eval('.wd-miss',x=>x.length)==1,'틀린 단어 1개 표시');if(width==390)await shot(p,'after-result');
 ok(await p.evaluate(()=>R._wd.zh['1-0'].b==92&&WDC.count(R._wd,'zh')==11),'기록 저장');
 await p.click('text=틀린 것만 다시');await p.waitForTimeout(300);ok(await p.evaluate(()=>wdDebug.state().words.length==1&&wdDebug.state().partial),'틀린 것만 다시');
 await p.click('.wd-x');await p.waitForTimeout(500);ok(await route(p)=='wd/zh','✕ → 단원 선택');
 ok((await p.textContent('.wd-sec .wd-seal')).replace(/\s/g,'')=='不错','92점은 不错 도장');
 await p.click('#bk');await p.waitForTimeout(500);ok(await route(p)=='words','뒤로 → 단어 탭');
 ok(await p.evaluate(()=>!document.body.classList.contains('wdses')&&!document.getElementById('tbr').hidden),'탭바 다시 보임');
 // 새로고침: 시험 중이면 단원 선택으로
 await p.click('.wd-lang');await p.click('.wd-sec .wd-mini.fill');await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(3000);await quiet(p);
 ok(['wd/zh','subjects'].includes(await route(p)),'새로고침해도 깨지지 않음: '+await route(p));
 // 새로고침 뒤 뒤로 가기 한 번이면 단어 탭
 if(await route(p)=='wd/zh'){await p.click('#bk');await p.waitForTimeout(600);ok(await route(p)=='words','새로고침 뒤 뒤로 한 번 → 단어 탭: '+await route(p))}
 // 시험 도중 휴대폰 뒤로 가기: 먼저 묻고, 취소하면 이어서 푼다
 await p.addStyleTag({content:'.mdw{display:flex!important}'});
 await quiet(p);await p.click('.wd-lang');await p.waitForTimeout(400);await p.click('.wd-sec .wd-mini.fill');await p.waitForTimeout(300);await p.addStyleTag({content:'.mdw{display:flex!important}'});
 await p.evaluate(()=>{const s=wdDebug.state();s.done=1});await p.mouse.click(5,5);
 await p.goBack();await p.waitForTimeout(700);ok(!!(await p.$('.mdw'))&&await route(p)=='wds','뒤로 가기 → 그만둘지 묻기');
 await p.click('.mdw [data-v="0"]');await p.waitForTimeout(400);ok(await route(p)=='wds'&&await p.evaluate(()=>!!wdDebug.state()),'취소하면 시험 계속');
 // 맞힌 직후 ✕: 대화 상자 뒤에서 넘어가지 않는다
 const at=await p.evaluate(()=>{const s=wdDebug.state();let k=s.qs.findIndex(q=>q.options);s.i=k;s.ans=null;wdDebug.render();wdAns(s.qs[k].options.findIndex(o=>o.ok));wdQuit();return k});
 await p.waitForTimeout(1700);ok(await p.evaluate(()=>wdDebug.state().i)==at,'묻는 동안 자동 넘김 멈춤');
 await p.click('.mdw [data-v="1"]');await p.waitForTimeout(700);ok(await route(p)=='wd/zh','그만두기 → 단원 선택: '+await route(p));
 await quiet(p);
 // 모든 단어 카드와 모든 문제를 그려 넘침 확인
 const bad=await p.evaluate(async()=>{const bad=[],ALL=WDC.list(WDZH.voc);const chk=m=>{if(document.documentElement.scrollWidth>innerWidth+1)bad.push(m);else for(const e of document.querySelectorAll('#app .wd *')){const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1)){bad.push(m+' '+e.className);break}}};
  const A=document.getElementById('app');A.style.animation='none';
  wdList(1);wdLearn(0);let s=wdDebug.state();
  for(const w of ALL){s.queue=[w];s.words=[w];wdDebug.learn();A.classList.remove('in');chk('카드 '+w.hz)}
  wdList(1);wdTest(0);s=wdDebug.state();let n=0;
  for(const type of WDC.TYPES)for(const w of ALL){const q=WDC.question(w,type,ALL,Math.random,WDZH.split);if(!q)continue;s.qs=[q];s.i=0;s.ans=null;wdDebug.render();A.classList.remove('in');chk(type+' '+w.hz);n++}
  for(let l=1;l<=3;l++)for(let k=0;k<12;k++){const q=WDC.test(WDC.list(WDZH.voc,l),WDC.list(WDZH.voc,l),Math.random,WDZH.split).find(x=>x.type=='match');s.qs=[q];s.i=0;s.ans=null;wdDebug.render();A.classList.remove('in');chk('짝 '+l);n++}
  return {n,bad:bad.slice(0,12),count:bad.length}});
 ok(bad.count==0,`카드 137장 + 문제 ${bad.n}개 가로 넘침 0 ${JSON.stringify(bad.bad)}`);
 // 음성 파일이 모두 있는지
 const miss=await p.evaluate(async()=>{const m=[];for(const w of WDC.list(WDZH.voc)){const f=WDZH.aud[w.hz+'|'+w.py];if(!f||!(await fetch('audio/zh/'+f+'.mp3',{method:'HEAD'})).ok)m.push(w.hz)}return m});
 ok(!miss.length,'음성 137개 모두 있음 '+miss.join());
 ok(!errs.length,'오류 없음 '+errs.slice(0,5).join('|'));await c.close()}
// ---- 관리자 가로 화면(태블릿·PC): 옆 메뉴 ----
{const {c,p,errs}=await open(b,'admin',1180);await p.setViewportSize({width:1180,height:820});await p.waitForTimeout(400);await quiet(p);console.log('--- 관리자 가로 1180x820');
 const side=()=>p.evaluate(()=>{const t=document.getElementById('tbr');return !!t&&!t.hidden&&t.getBoundingClientRect().height>300});
 // D-DAY 옆에 동그란 아이콘 두 개가 같은 높이로
 const head=()=>p.evaluate(()=>{const g=s=>{const r=document.querySelector(s).getBoundingClientRect();return {y:r.top+r.height/2,w:r.width,h:r.height,l:r.left,r:r.right}};return {d:g('#app .kt .dd'),bell:g('.wd-bell'),fb:g('#app .kt.kfb'),label:getComputedStyle(document.querySelector('#app .kt.kfb span')).display}});
 for(const [w,h] of [[1920,1080],[1000,650],[1180,820]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);const {d,bell,fb,label}=await head();
  ok(label=='none'&&bell.w==40&&bell.h==40&&fb.w==40&&fb.h==40,`${w}x${h}: 둘 다 40px 아이콘 (${bell.w}x${bell.h}, ${fb.w}x${fb.h})`);
  ok(Math.abs(bell.y-fb.y)<=1&&Math.abs(bell.y-d.y)<=3,`${w}x${h}: D-DAY와 같은 높이 (${d.y}/${bell.y}/${fb.y})`);
  ok(bell.l-d.r>=6&&bell.l-d.r<=28&&fb.l-bell.r>=4&&fb.l-bell.r<=16,`${w}x${h}: D-DAY 옆에 나란히 (간격 ${bell.l-d.r}, ${fb.l-bell.r})`)}
 ok(await p.evaluate(()=>['.wd-bell','#app .kt.kfb'].every(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})),'두 아이콘 모두 눌림');
 await shot(p,'wide-home');
 await p.click('.wd-bell');await p.waitForTimeout(700);ok(await route(p)=='board'&&await side(),'가로 소식: 옆 메뉴 유지');ok(await p.evaluate(()=>document.getElementById('bk')?.hidden!==false),'가로 소식: 뒤로 버튼 대신 옆 메뉴');await shot(p,'wide-news');
 await p.setViewportSize({width:820,height:1180});await p.waitForTimeout(500);ok(!(await side())&&await p.evaluate(()=>!document.getElementById('bk').hidden),'세로로 돌리면 뒤로 버튼');
 await p.setViewportSize({width:1180,height:820});await p.waitForTimeout(500);ok(await side(),'다시 가로: 옆 메뉴');
 await p.click('#tbr button[data-k="home"]');await p.waitForTimeout(700);ok(await route(p)=='subjects','옆 메뉴 학습 → 홈');
 await p.click('.wd-bell');await p.waitForTimeout(500);await p.click('#tbr button[data-k="word"]');await p.waitForTimeout(700);ok(await route(p)=='words'&&await side(),'소식에서 단어 탭으로');
 await p.goBack();await p.waitForTimeout(700);ok(!errs.length,'가로: 오류 없음 '+errs.join('|'));await c.close()}
await b.close();console.log(fails?`실패 ${fails}`:'모두 통과');process.exit(fails?1:0)})();
