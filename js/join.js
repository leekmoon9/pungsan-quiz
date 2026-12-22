// 새 가입 절차(환영 → 짧은 소개 → 한 화면에 질문이 하나씩 쌓이는 입력 → 앱 색·필기 방식 고르기 → 가입 완료)
// 앱 색·필기 방식을 고른 적 없는 기존 회원은 처음 한 번 그 두 가지만 고른다(mode 'look').
// 기존 회원 중 학교·학년이 없는 사람은 같은 화면으로 학교·학년만 고른다(건너뛰기 없음).
// 저장: R._school(학교 이름), R._grade(1|2|3), R._gy(학년을 정한 해, 새해에 학년을 올릴 때 씀), R._sel(2·3학년 선택과목), R._th(앱 색), R._nm(필기 방식)
(function(){
const SCHOOLS=['풍산고등학교','미사강변고등학교','하남고등학교','미사고등학교','남한고등학교','신장고등학교','하남경영고등학교','위례고등학교','감일고등학교'];
const IC={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
};
// 소개·고르기에 쓰는 실제 화면 그림: img/jn/<p|l>-<이름>.webp (세로 p, 가로 l)
// 처음 안내: 한 장에 [그림, 제목, 줄(아이콘, 이름, 설명)]. 앱 설치 안내는 브라우저로 열었을 때만 나온다
const inApp=()=>typeof isApp==='function'&&isApp();
const LIC={note:'<rect x="5" y="3.500" width="14" height="17" rx="2.500"/><path d="M8.500 8.500h7M8.500 12h7M8.500 15.500h4"/>',mock:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>',again:'<path d="M5 12a7 7 0 1 0 2.300-5.200L5 9M5 4.500V9h4.500"/>',star:'<path d="M12 4l2.400 5 5.400.7-4 3.800 1 5.400L12 16.300 7.200 18.900l1-5.400-4-3.800 5.400-.7z"/>',share:'<path d="M12 15V4M8 8l4-4 4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7"/>',dots:'<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'};
const LI=k=>NI((typeof TBI!=='undefined'&&TBI[k])||NP[k]||LIC[k]||'',24,2);
const INTRO=()=>[
 {im:'subj',t:'필기를 읽고 문제를 풀어요',l:[['note','필기와 문제','단원마다 필기를 읽고 바로 문제를 풀어요'],['mock','모의고사',`문제를 ${typeof MK_PCT!=='undefined'?MK_PCT:60}% 이상 풀면 열려요`],['again','오답노트','틀린 문제가 모여요. 다시 맞히면 빠져요'],['star','별표','헷갈리는 문제에 눌러 두고 나중에 다시 봐요']]},
 {im:'th-beige',cls:' bt',t:wide()?'왼쪽 탭으로 옮겨 다녀요':'아래 탭으로 옮겨 다녀요',l:[['home','학습','과목을 골라 공부해요'],['word','단어','외우고 바로 시험을 봐요'],['lb','리더보드','같은 학년 친구들과 순위를 겨뤄요'],['st','통계','오늘의 목표와 공부 기록을 봐요'],['pf','프로필','앱 색, 필기 방식, 알림을 바꿔요'],['bell','소식','홈 위쪽 종에서 공지와 답장을 봐요'],['chat','피드백','홈 위쪽 말풍선으로 보내면 답장이 와요']]},
 ...(inApp()?[]:[{icon:1,t:'홈 화면에 추가해 주세요',l:[['share','아이폰 · 사파리','<b>공유</b>를 누르고 <b>홈 화면에 추가</b>'],['dots','안드로이드 · 크롬','오른쪽 위 <b>메뉴</b>를 누르고 <b>앱 설치</b>'],['st','통계와 목표','앱으로 열어야 볼 수 있어요'],['bell','공부 알림','공부를 안 한 날 저녁에 알려 줘요. 앱에서만 와요']]}])];
const wide=()=>typeof LS==='function'&&LS();
const pic=n=>`<div class="jn-ph${wide()?' w':''}"><img src="img/jn/${wide()?'l':'p'}-${n}.webp" alt=""></div>`;
const NMI=['<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M6 9h3M6 12h3M15 9h3M15 12h3"/>','<rect x="3" y="5" width="8" height="14" rx="1.500" fill="currentColor" fill-opacity=".25"/><rect x="13" y="5" width="8" height="14" rx="1.500"/><path d="M15.500 9H19M15.500 12H19M15.500 15H18"/>'];
const LOOK=['th','nm'];
let J=null; // 진행 상태
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const elec=()=>(typeof SUBJ!=='undefined'?SUBJ:[]).map((row,i)=>({sec:(typeof SECN!=='undefined'?SECN[i]:''),list:row.map(x=>x[0]).filter(n=>!(typeof COMMON!=='undefined'&&COMMON.includes(n)))})).filter(g=>g.list.length);
const nm=n=>n.split('|').join(' ');
// 질문 순서. mode: 'new'(새 가입) | 'grade'(기존 회원: 학교·학년만) | 'login'(이미 계정이 있어요)
function steps(){
 if(J.mode==='login')return ['nick','pin'];
 if(J.mode==='look')return LOOK;
 const a=['school','grade'];
 if(J.v.grade===2&&J.mode==='new')a.push('sel'); // 선택과목은 2학년만(3학년은 준비 중)
 if(J.mode==='new'||(J.mode==='grade'&&!J.cancel&&!(typeof R!=='undefined'&&R._th)))a.push(...LOOK);
 if(J.mode==='new')a.push('nick','pin');
 return a;
}
const Q={
 school:{q:'어느 학교에 다니시나요?',l:'학교'},
 grade:{q:'학년이 어떻게 되시나요?',l:'학년'},
 sel:{q:'어떤 과목을 듣나요?',l:'선택과목',h:'독서와 작문, 영어, 미적분은 자동으로 들어가요.'},
 nick:{q:'풍산학습에서 쓸 닉네임을 정해 주세요',l:'닉네임',h:'12자까지 쓸 수 있고, 리더보드에 이 이름으로 보여요.'},
 pin:{q:'숫자 비밀번호 4자리를 입력해 주세요',l:'비밀번호',h:'다른 기기에서 들어올 때도 써요. 잊으면 기록을 찾을 수 없으니 꼭 기억해 주세요.'},
 th:{q:'앱 색을 골라 주세요'},
 nm:{q:'필기를 어떻게 볼까요?'}
};
function root(){let w=document.getElementById('join');if(!w){w=document.createElement('div');w.id='join';document.body.appendChild(w)}document.body.classList.add('jnon');return w}
window.joinOpen=function(mode='new',opt={}){
 J={mode,scr:mode==='new'&&!opt.skipIntro?'hi':'ask',ii:0,at:0,v:{school:SCHOOLS[0],grade:0,sel:[],nick:'',pin:'',th:typeof thNow==='function'?thNow():'navy',nm:typeof nmNow==='function'?nmNow():1},err:'',busy:false,onDone:opt.onDone||null};
 if(mode==='grade'&&typeof R!=='undefined'){if(R._school)J.v.school=R._school}
 J.cancel=!!opt.cancel; // 프로필에서 바꿀 때: 뒤로 눌러 그만둘 수 있음
 draw();
};
window.joinClose=function(){const w=document.getElementById('join');if(w)w.remove();document.body.classList.remove('jnon');J=null};
function draw(){
 const w=root();
 if(J.scr==='hi')w.innerHTML=hiHTML();
 else if(J.scr==='intro')w.innerHTML=introHTML();
 else if(J.scr==='ask')w.innerHTML=askHTML();
 else w.innerHTML=doneHTML();
 w.className='jn jn-'+J.scr;
 const f=w.querySelector('.jn-f.cur input');if(f&&!J.noFocus)setTimeout(()=>f.focus({preventScroll:true}),J.scr==='ask'?280:0);
}
function hiHTML(){
 return `<div class="jn-hi"><img class="jn-logo" src="logo-192.png" alt="풍산고등학교">
 <h1>풍산학습에 오신 걸<br>환영해요</h1></div>
 <div class="jn-cta"><button class="jn-btn" onclick="joinGo('intro')">시작하기</button><button class="jn-link" onclick="joinGo('login')">이미 계정이 있어요</button></div>`;
}
function introHTML(){
 const P=INTRO(),p=P[J.ii=Math.min(J.ii,P.length-1)],last=J.ii===P.length-1;
 return `<header class="jn-top"><button class="jn-bk" aria-label="뒤로" onclick="joinBack()">${IC.back}</button><div class="jn-dots">${P.map((_,i)=>`<i class="${i===J.ii?'on':''}"></i>`).join('')}</div><button class="jn-skip" onclick="joinGo('ask')">건너뛰기</button></header>
 <div class="jn-intro"><h2>${p.t}</h2>${p.icon?'<div class="jn-app"><img src="logo-192.png" alt=""><span>풍산 학습</span></div>':`<div class="jn-pk${p.cls||''}">${pic(p.im)}</div>`}</div>
 <section class="jn-ex"><ul class="jn-li">${p.l.map(([k,b,t])=>`<li>${LI(k)}<div><b>${b}</b><span>${t}</span></div></li>`).join('')}</ul>
 <div class="jn-cta"><button class="jn-btn" onclick="${last?"joinGo('ask')":'joinNextIntro()'}">${last?'가입 시작하기':'다음'}</button></div></section>`;
}
function fieldHTML(k,cur){
 const v=J.v,L=Q[k].l;let body='';
 if(!cur){ // 이미 답한 질문은 한 줄 요약. 누르면 그 질문으로 돌아감
  const sv=k==='school'?v.school:k==='grade'?v.grade+'학년':k==='sel'?v.sel.map(nm).join(' · '):k==='nick'?v.nick:'••••';
  return `<button class="jn-f jn-sum f-${k}" onclick="joinJump('${k}')"><span class="jn-l">${L}</span><span class="jn-sv">${esc(sv)}</span></button>`}
 if(k==='school')body=`<button class="jn-pick" onclick="joinSchool()"><span>${esc(v.school)}</span>${IC.down}</button>`;
 else if(k==='grade')body=`<div class="jn-seg">${[1,2,3].map(g=>`<button class="${v.grade===g?'on':''}" onclick="joinGrade(${g})">${g}학년</button>`).join('')}</div>`;
 else if(k==='sel')body=`<div class="jn-sel">${elec().map(g=>`<div class="jn-sg"><b>${esc(g.sec)}</b><div>${g.list.map(n=>`<button class="${v.sel.includes(n)?'on':''}" aria-pressed="${v.sel.includes(n)}" onclick="joinSel('${n}',this)">${typeof cvI==='function'?cvI(n):''}<i>${IC.check}</i><span>${esc(typeof SHN!=='undefined'&&SHN[n]||nm(n))}</span></button>`).join('')}</div></div>`).join('')}</div>`;
 else if(k==='nick')body=`<input class="jn-in" maxlength="12" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="next" value="${esc(v.nick)}" oninput="joinNick(this.value)" onkeydown="if(event.key==='Enter')joinNext()">`;
 else if(k==='pin')body=`<label class="jn-pin"><input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="비밀번호 4자리" value="${esc(v.pin)}" oninput="joinPin(this)">${[0,1,2,3].map(i=>`<i class="${i<v.pin.length?'f':''}${i===v.pin.length&&cur?' c':''}"></i>`).join('')}</label>`;
 return `<div class="jn-f f-${k}${cur?' cur':''}${cur&&J.fresh?' in':''}"><span class="jn-l">${L}</span>${body}${cur&&J.err?`<p class="jn-err">${esc(J.err)}</p>`:cur&&Q[k].h&&J.mode!=='login'?`<p class="jn-h">${Q[k].h}</p>`:''}</div>`;
}
// 앱 색·필기 방식: 실제 화면 그림을 보면서 고른다
function lookHTML(k){const v=J.v;
 if(k==='th')return pic('th-'+v.th)+`<div class="jn-lk">${THS.slice(0,5).map(([t,n])=>`<button class="lk-${t}${v.th===t?' on':''}" aria-pressed="${v.th===t}" onclick="joinLook('th','${t}')"><i>${v.th===t?IC.check:''}</i><span>${n}</span></button>`).join('')}</div>`;
 return pic('nm'+v.nm)+`<div class="jn-lk">${NMS.map(([t,n],i)=>`<button class="lk-n${v.nm===t?' on':''}" aria-pressed="${v.nm===t}" onclick="joinLook('nm',${t})"><i>${NI(NMI[i],38,1.600)}</i><span>${n}</span></button>`).join('')}</div>`;
}
function askHTML(){
 const S=steps(),k=S[J.at],q=Q[k],look=LOOK.includes(k);
 const title=J.mode==='grade'&&J.at===0?'학교와 학년을 알려 주세요':J.mode==='login'&&k==='nick'?'닉네임을 입력해 주세요':J.mode==='login'?'비밀번호 4자리를 입력해 주세요':q.q;
 const shown=S.slice(0,J.at+1).filter(x=>!LOOK.includes(x)).reverse(); // 새 질문이 맨 위, 답한 질문은 아래로
 const can=ok(k),cta=k==='pin'?(J.mode==='login'?'들어가기':'가입하기'):(J.at===S.length-1?'완료':'다음');
 const prog=Math.round((J.at)/S.length*100);
 return `<header class="jn-top"><button class="jn-bk" aria-label="뒤로" onclick="joinBack()"${(J.mode==='grade'||J.mode==='look')&&J.at===0&&!J.cancel?' hidden':''}>${IC.back}</button><div class="jn-prog"><i style="width:${prog}%"></i></div></header>
 <section class="jn-sheet"><h1 class="jn-q${J.fresh?' in':''}">${title}</h1>
 ${look?`<div class="jn-look">${lookHTML(k)}</div>`:`<div class="jn-stack">${shown.map(x=>fieldHTML(x,x===k)).join('')}</div>`}</section>
 <div class="jn-cta jn-cta-ask"><button class="jn-btn" ${can&&!J.busy?'':'disabled'} onclick="joinNext()">${J.busy?'잠시만요…':cta}</button></div>
 ${J.sheet?schoolSheet():''}`;
}
function schoolSheet(){
 return `<div class="jn-dim" onclick="joinSchool(0)"></div><div class="jn-bs" role="dialog" aria-label="학교 선택"><b class="jn-bsh">학교 선택</b>
 ${SCHOOLS.map(s=>`<button class="${s===J.v.school?'on':''}" onclick="joinSetSchool('${s}')"><span>${s}</span>${s===J.v.school?IC.check:''}</button>`).join('')}</div>`;
}
function doneHTML(){
 return `<div class="jn-done"><span class="jn-ok">${IC.check}</span><h1>${J.mode==='new'?'가입 완료':'준비 완료'}</h1><p>${esc(J.v.nick||(typeof NICK!=='undefined'?NICK:''))}님, ${J.v.grade}학년 홈으로 갈게요.</p></div>`;
}
function ok(k){const v=J.v;
 if(k==='school')return !!v.school;
 if(k==='grade')return v.grade>0;
 if(k==='sel')return v.sel.length>0;
 if(k==='nick')return v.nick.trim().length>0&&!J.err;
 if(k==='th'||k==='nm')return true;
 if(k==='pin')return /^\d{4}$/.test(v.pin);
 return false}
window.joinGo=function(s){
 if(s==='login'){J.mode='login';J.scr='ask';J.at=0}
 else if(s==='ask'){J.scr='ask';J.at=0;J.fresh=1}
 else{J.scr=s;J.ii=0}
 J.err='';draw();J.fresh=0;
};
window.joinJump=function(k){const i=steps().indexOf(k);if(i<0||i===J.at)return;J.at=i;J.err='';J.fresh=1;draw();J.fresh=0};
window.joinNextIntro=function(){J.ii++;draw()};
// 돌려주는 값: 한 단계 뒤로 갔으면 true, 더 돌아갈 곳이 없으면 false(휴대폰 뒤로 가기가 '앱을 종료할까요?'를 물음)
window.joinBack=function(){if(!J)return false;if(J.busy||J.scr==='done')return true;
 if(J.sheet){J.sheet=false;draw();return true}
 if(J.scr==='intro'){if(J.ii>0)J.ii--;else J.scr='hi';draw();return true}
 if(J.scr!=='ask')return false;
 J.err='';if(J.at>0){J.at--;draw();return true}
 if(J.mode==='login'){J.mode='new';J.scr='hi';draw();return true}
 if(J.mode==='new'){J.scr='intro';J.ii=INTRO().length-1;draw();return true}
 if(J.cancel){joinClose();return true}return false};
window.joinSchool=function(open=1){J.sheet=!!open;J.noFocus=1;draw();J.noFocus=0};
window.joinSetSchool=function(s){J.v.school=s;J.sheet=false;draw()};
window.joinGrade=function(g){const old=J.v.grade;J.v.grade=g;if(g!==old)J.v.sel=[];const S=steps();if(S[J.at]==='grade'){draw();setTimeout(()=>{if(J&&steps()[J.at]==='grade')joinNext()},220)}else draw()};
window.joinSel=function(n,b){const a=J.v.sel,i=a.indexOf(n);if(i<0)a.push(n);else a.splice(i,1);b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',i<0);const c=document.querySelector('#join .jn-cta-ask .jn-btn');if(c)c.disabled=!ok('sel')};
window.joinLook=function(k,v){J.v[k]=v;if(k==='th'&&typeof thApply==='function')thApply(v);draw()};
// 가로·세로로 돌리면 그 방향의 화면 그림으로 바꿈
if(typeof LSQ!=='undefined')matchMedia(LSQ).addEventListener('change',()=>{if(J&&(J.scr==='intro'||(J.scr==='ask'&&LOOK.includes(steps()[J.at]))))draw()});
window.joinNick=function(x){J.v.nick=x;J.err='';const b=document.querySelector('#join .jn-cta-ask .jn-btn');if(b)b.disabled=!ok('nick')};
window.joinPin=function(el){const x=el.value.replace(/\D/g,'').slice(0,4);el.value=x;J.v.pin=x;J.err='';
 el.parentNode.querySelectorAll('i').forEach((c,i)=>{c.className=(i<x.length?'f':'')+(i===x.length?' c':'')});
 const b=document.querySelector('#join .jn-cta-ask .jn-btn');if(b)b.disabled=!ok('pin');
 if(x.length===4)setTimeout(()=>{if(J&&J.v.pin.length===4&&!J.busy)joinNext()},180)};
// 다음 질문으로. 닉네임은 서버에서 쓸 수 있는지 확인, 비밀번호에서 가입/로그인
window.joinNext=async function(){
 const S=steps(),k=S[J.at];if(!ok(k)||J.busy)return;
 if(k==='nick'){
  const n=J.v.nick.trim();
  if(typeof DB!=='undefined'&&DB){J.busy=true;draw();let av=null;try{const r=await DB.rpc('nick_available',{p_nick:n});av=r&&r.data}catch(e){}J.busy=false;
   if(J.mode==='new'&&av===false){J.err='이미 있는 닉네임이에요. 다른 이름을 써 주세요.';draw();return}
   if(J.mode==='login'&&av!==false){J.err=av===true?'없는 닉네임이에요. 다시 확인해 주세요.':'확인하지 못했어요. 잠시 후 다시 해 주세요.';draw();return}}
  else if(J.mode==='login'){J.err='서버에 연결되지 않아요.';draw();return}
 }
 if(k==='pin')return finish();
 if(J.at<S.length-1){J.at++;J.fresh=1;J.err='';draw();J.fresh=0}else finish();
};
async function finish(){
 const v=J.v;
 if(J.mode==='grade'||J.mode==='look'){const c=J.mode==='look';apply();if(!c)return done();const cb=J.onDone;joinClose();if(cb)cb();return}
 if(typeof joinAuth!=='function'){return done()}
 J.busy=true;draw();
 const r=await joinAuth(v.nick.trim(),v.pin,J.mode,J.mode==='new'?{_school:v.school,_grade:v.grade,_gy:new Date().getFullYear(),_sel:v.grade===2?v.sel.slice():[],_th:v.th,_bg:1,_nm:v.nm}:null);
 J.busy=false;
 if(!r||!r.ok){J.err=(r&&r.msg)||'잠시 후 다시 시도해 주세요.';J.v.pin='';if(r&&r.step){const i=steps().indexOf(r.step);if(i>=0)J.at=i}draw();return}
 if(J.mode==='login'){
  if(typeof R!=='undefined'&&R._grade){joinClose();if(J&&J.onDone)J.onDone();else if(typeof subjects==='function')subjects();return}
  J.mode='grade';J.at=0;J.fresh=1;if(R._school)J.v.school=R._school;draw();J.fresh=0;return}
 apply();done();
}
function apply(){if(typeof R==='undefined')return;const v=J.v;if(J.mode!=='look'){R._school=v.school;R._grade=v.grade;R._gy=new Date().getFullYear()}
 if(steps().includes('th')){R._nm=v.nm;if(typeof thSet==='function')thSet(v.th);else R._th=v.th}
 if(J.mode==='new')R._sel=v.grade===2?v.sel.slice():[];
 if(typeof save==='function')save()}
function done(){J.scr='done';draw();const cb=J.onDone;setTimeout(()=>{joinClose();if(cb)cb();else if(typeof subjects==='function')subjects()},1000)}
})();
