// 새 가입 절차(환영 → 짧은 설명 → 한 화면에 질문이 하나씩 쌓이는 입력 → 가입 완료)
// 기존 회원 중 학교·학년이 없는 사람은 같은 화면으로 학교·학년만 고른다(건너뛰기 없음).
// 저장: R._school(학교 이름), R._grade(1|2|3), R._sel(2·3학년 선택과목)
(function(){
const SCHOOLS=['풍산고등학교','미사강변고등학교','하남고등학교','미사고등학교','남한고등학교','신장고등학교','하남경영고등학교','위례고등학교','감일고등학교'];
const IC={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/></svg>',
 redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/><path d="M9.5 12.5l2 2 3.5-4"/></svg>',
 cup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/></svg>'
};
const INTRO=[
 {ic:'note',t:'필기로 정리하고, 문제로 확인해요',p:'과목마다 시험 범위 필기와 단원별 문제가 있어요.'},
 {ic:'redo',t:'틀린 문제는 다시 풀어요',p:'틀린 문제와 별표한 문제는 오답노트에 모여요.'},
 {ic:'cup',t:'같은 학년 친구들과 함께',p:'공부 시간과 푼 문제 수로 랭킹이 매겨져요.'}
];
let J=null; // 진행 상태
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const elec=()=>(typeof SUBJ!=='undefined'?SUBJ:[]).map((row,i)=>({sec:(typeof SECN!=='undefined'?SECN[i]:''),list:row.map(x=>x[0]).filter(n=>!(typeof COMMON!=='undefined'&&COMMON.includes(n)))})).filter(g=>g.list.length);
const nm=n=>n.split('|').join(' ');
// 질문 순서. mode: 'new'(새 가입) | 'grade'(기존 회원: 학교·학년만) | 'login'(이미 계정이 있어요)
function steps(){
 if(J.mode==='login')return ['nick','pin'];
 const a=['school','grade'];
 if(J.v.grade===2&&J.mode==='new')a.push('sel'); // 선택과목은 2학년만(3학년은 준비 중)
 if(J.mode==='new')a.push('nick','pin');
 return a;
}
const Q={
 school:{q:'어느 학교에 다니시나요?',l:'학교'},
 grade:{q:'학년이 어떻게 되시나요?',l:'학년'},
 sel:{q:'어떤 과목을 듣나요?',l:'선택과목',h:'공통과목(독서와 작문·영어·미적분)은 자동으로 들어가요.'},
 nick:{q:'풍산학습에서 쓸 닉네임을 정해 주세요',l:'닉네임',h:'랭킹에 이 이름으로 보여요. 12자까지.'},
 pin:{q:'숫자 비밀번호 4자리를 입력해 주세요',l:'비밀번호',h:'다른 기기에서 들어올 때 닉네임과 함께 써요.'}
};
function root(){let w=document.getElementById('join');if(!w){w=document.createElement('div');w.id='join';document.body.appendChild(w)}document.body.classList.add('jnon');return w}
window.joinOpen=function(mode='new',opt={}){
 J={mode,scr:mode==='new'&&!opt.skipIntro?'hi':'ask',ii:0,at:0,v:{school:SCHOOLS[0],grade:0,sel:[],nick:'',pin:''},err:'',busy:false,onDone:opt.onDone||null};
 if(mode==='grade'&&typeof R!=='undefined'){if(R._school)J.v.school=R._school}
 J.cancel=!!opt.cancel; // 프로필에서 바꿀 때: 뒤로 눌러 그만둘 수 있음
 draw();if(J.cancel)root().dataset.x=1;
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
 <h1>풍산학습에 오신 걸<br>환영해요</h1><p>시험 범위 필기와 문제를 한곳에서 공부해요.</p></div>
 <div class="jn-cta"><button class="jn-btn" onclick="joinGo('intro')">시작하기</button><button class="jn-link" onclick="joinGo('login')">이미 계정이 있어요</button></div>`;
}
function introHTML(){
 const s=INTRO[J.ii],last=J.ii===INTRO.length-1;
 return `<header class="jn-top"><button class="jn-bk" aria-label="뒤로" onclick="joinBack()">${IC.back}</button><div class="jn-dots">${INTRO.map((_,i)=>`<i class="${i===J.ii?'on':''}"></i>`).join('')}</div><button class="jn-skip" onclick="joinGo('ask')">건너뛰기</button></header>
 <div class="jn-intro" key="${J.ii}"><span class="jn-ic">${IC[s.ic]}</span><h2>${s.t}</h2><p>${s.p}</p></div>
 <div class="jn-cta"><button class="jn-btn" onclick="${last?"joinGo('ask')":'joinNextIntro()'}">${last?'가입 시작하기':'다음'}</button></div>`;
}
function fieldHTML(k,cur){
 const v=J.v,L=Q[k].l;let body='';
 if(!cur){ // 이미 답한 질문은 한 줄 요약. 누르면 그 질문으로 돌아감
  const sv=k==='school'?v.school:k==='grade'?v.grade+'학년':k==='sel'?v.sel.map(nm).join(' · '):k==='nick'?v.nick:'••••';
  return `<button class="jn-f jn-sum f-${k}" onclick="joinJump('${k}')"><span class="jn-l">${L}</span><span class="jn-sv">${esc(sv)}</span></button>`}
 if(k==='school')body=`<button class="jn-pick" onclick="joinSchool()"><span>${esc(v.school)}</span>${IC.down}</button>`;
 else if(k==='grade')body=`<div class="jn-seg">${[1,2,3].map(g=>`<button class="${v.grade===g?'on':''}" onclick="joinGrade(${g})">${g}학년</button>`).join('')}</div>`;
 else if(k==='sel')body=`<div class="jn-sel">${elec().map(g=>`<div class="jn-sg"><b>${esc(g.sec)}</b><div>${g.list.map(n=>`<button class="${v.sel.includes(n)?'on':''}" onclick="joinSel('${n}')">${esc(nm(n))}</button>`).join('')}</div></div>`).join('')}</div>`;
 else if(k==='nick')body=`<input class="jn-in" maxlength="12" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="next" value="${esc(v.nick)}" oninput="joinNick(this.value)" onkeydown="if(event.key==='Enter')joinNext()">`;
 else if(k==='pin')body=`<label class="jn-pin"><input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="비밀번호 4자리" value="${esc(v.pin)}" oninput="joinPin(this)">${[0,1,2,3].map(i=>`<i class="${i<v.pin.length?'f':''}${i===v.pin.length&&cur?' c':''}"></i>`).join('')}</label>`;
 return `<div class="jn-f f-${k}${cur?' cur':''}${cur&&J.fresh?' in':''}"><span class="jn-l">${L}</span>${body}${cur&&J.err?`<p class="jn-err">${esc(J.err)}</p>`:''}</div>`;
}
function askHTML(){
 const S=steps(),k=S[J.at],q=Q[k];
 const title=J.mode==='grade'&&J.at===0?'학교와 학년을 알려 주세요':J.mode==='login'&&k==='nick'?'닉네임을 입력해 주세요':J.mode==='login'?'비밀번호 4자리를 입력해 주세요':q.q;
 const hint=J.mode==='grade'&&J.at===0?'학년별 홈과 랭킹에 쓰여요.':J.mode==='login'?'':(q.h||'');
 const shown=S.slice(0,J.at+1).reverse(); // 새 질문이 맨 위, 답한 질문은 아래로
 const can=ok(k),cta=k==='pin'?(J.mode==='login'?'들어가기':'가입하기'):(J.at===S.length-1?'완료':'다음');
 const prog=Math.round((J.at)/S.length*100);
 return `<header class="jn-top"><button class="jn-bk" aria-label="뒤로" onclick="joinBack()"${J.mode==='grade'&&J.at===0&&!J.cancel?' hidden':''}>${IC.back}</button><div class="jn-prog"><i style="width:${prog}%"></i></div></header>
 <section class="jn-sheet"><h1 class="jn-q${J.fresh?' in':''}">${title}</h1>${hint?`<p class="jn-h">${hint}</p>`:''}
 <div class="jn-stack">${shown.map(x=>fieldHTML(x,x===k)).join('')}</div></section>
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
window.joinBack=function(){
 if(J.scr==='intro'){if(J.ii>0){J.ii--;draw()}else{J.scr='hi';draw()}return}
 if(J.scr==='ask'){J.err='';if(J.at>0){J.at--;draw()}else if(J.mode==='login'){J.mode='new';J.scr='hi';draw()}else if(J.mode==='new'){J.scr='intro';J.ii=INTRO.length-1;draw()}else if(J.cancel)joinClose()}
};
window.joinSchool=function(open=1){J.sheet=!!open;J.noFocus=1;draw();J.noFocus=0};
window.joinSetSchool=function(s){J.v.school=s;J.sheet=false;draw()};
window.joinGrade=function(g){const old=J.v.grade;J.v.grade=g;if(g!==old)J.v.sel=[];const S=steps();if(S[J.at]==='grade'){draw();setTimeout(()=>{if(J&&steps()[J.at]==='grade')joinNext()},220)}else draw()};
window.joinSel=function(n){const a=J.v.sel,i=a.indexOf(n);if(i<0)a.push(n);else a.splice(i,1);J.noFocus=1;draw();J.noFocus=0};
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
 if(J.mode==='grade'){apply();return done()}
 if(typeof joinAuth!=='function'){return done()}
 J.busy=true;draw();
 const r=await joinAuth(v.nick.trim(),v.pin,J.mode,J.mode==='new'?{_school:v.school,_grade:v.grade,_sel:v.grade===2?v.sel.slice():[]}:null);
 J.busy=false;
 if(!r||!r.ok){J.err=(r&&r.msg)||'잠시 후 다시 시도해 주세요.';J.v.pin='';if(r&&r.step){const i=steps().indexOf(r.step);if(i>=0)J.at=i}draw();return}
 if(J.mode==='login'){
  if(typeof R!=='undefined'&&R._grade){joinClose();if(J&&J.onDone)J.onDone();else if(typeof subjects==='function')subjects();return}
  J.mode='grade';J.at=0;J.fresh=1;if(R._school)J.v.school=R._school;draw();J.fresh=0;return}
 apply();done();
}
function apply(){if(typeof R==='undefined')return;const v=J.v;R._school=v.school;R._grade=v.grade;
 if(J.mode==='new')R._sel=v.grade===2?v.sel.slice():[];
 if(typeof save==='function')save()}
function done(){J.scr='done';draw();const cb=J.onDone;setTimeout(()=>{joinClose();if(cb)cb();else if(typeof subjects==='function')subjects()},1000)}
})();
