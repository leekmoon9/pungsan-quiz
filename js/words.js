// ===== 단어 탭: 외우기 → 시험 → 틀린 것 다시 (지금은 중국어) =====
// app.js 뒤, boot() 앞에서 불러온다. 앱의 전역 함수를 감싸서 연결한다.
// 처음에는 관리자에게만 보인다. 전체 공개할 때는 WD_ON을 ()=>true 로.
const WD_ON=()=>true;
(()=>{
// 로직 파일을 못 받았으면 아무것도 연결하지 않는다 (기록 합치기가 깨지지 않게)
if(!window.WDC)return;
const C=window.WDC,rng=Math.random;
const zh=()=>window.WDZH;
const ZHC={c:'#93d3d8',d:'#5fa9af'},JAC={c:'#c9b6ec',d:'#9b84c9'},ENC={c:'#ee9a9a',d:'#c56d6d'};
let LES=+ls('wdles')||1,S=null,SND=ls('wdsnd')!=='0';
const vars=k=>`--wc:${k.c};--wd:${k.d}`;
const head=(t,sub,c)=>`<div class="shd"><h2 style="--hlc:${c}">${t}</h2><p class="tag">${sub}</p></div>`;

// ---- 도장 ----
const seal=(t,cls='')=>`<span class="wd-seal${t=='未'||t=='加油'?' no':''} ${cls}" aria-hidden="true">${[...t].length>1&&t!='对!'?[...t].join('<br>'):t}</span>`;
const hana=`<svg width="50" height="50" viewBox="0 0 60 60" fill="none" stroke="#d9453a" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M30 8a9.500 9.500 0 0 1 15.600 6.400A9.500 9.500 0 0 1 52 30a9.500 9.500 0 0 1-6.400 15.600A9.500 9.500 0 0 1 30 52a9.500 9.500 0 0 1-15.600-6.400A9.500 9.500 0 0 1 8 30a9.500 9.500 0 0 1 6.400-15.600A9.500 9.500 0 0 1 30 8z"/><path d="M30 30c2-1 4 1 3 3-2 3-8 2-8-3 0-6 7-9 12-6 6 4 5 14-2 17-8 3-17-2-17-11"/></svg>`;
const grade=`<svg width="50" height="50" viewBox="0 0 60 60" fill="none" stroke="#d9453a" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M40 8C22 2 6 14 7 31c1 16 15 24 29 21 13-3 20-15 17-27-2-9-10-16-20-17"/><text x="30" y="39" text-anchor="middle" font-size="24" font-weight="700" fill="#d9453a" stroke="none">A</text></svg>`;
const SPK='<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" fill="none"/></svg>';

// ---- 소리 ----
let AU=null;
function say(w,slow){const f=zh().aud[w.hz+'|'+w.py];if(!f)return;try{if(AU)AU.pause();AU=new Audio('audio/zh/'+f+'.mp3');AU.preservesPitch=true;const r=slow?.7:zh().speed();AU.defaultPlaybackRate=r;AU.playbackRate=r;AU.play().catch(()=>{})}catch(e){}}
let AC=null;
function beep(ok){if(!SND)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();const t=AC.currentTime;(ok?[[660,0],[990,.09]]:[[220,0],[180,.12]]).forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ok?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.12,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.16);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.17)})}catch(e){}}

// ---- 탭 첫 화면 ----
function wordsHTML(){const all=C.list(zh().voc).length,n=C.count(R._wd,'zh');
 const lang=(k,mark,name,sub,pct,on)=>`<button class="wd-card wd-lang" style="${vars(k)}"${on?` onclick="wdList()"`:' disabled'}><span class="wd-mk">${mark}</span><span class="wd-tx"><b>${name}</b><small>${sub}</small><span class="wd-bar"><i style="width:${pct}%"></i></span></span></button>`;
 return kPage('word',kHead('<h2>단어</h2>',[],'word'),
  `<div class="wd"><p class="wd-sub">외우고 시험 보면 도장이 쌓여요</p>${lang(ZHC,seal('中','big'),'중국어 회화',`${all}단어 중 ${n}개 외움`,Math.round(n/all*100),true)}${lang(JAC,hana,'일본어 회화','다음에 열려요',0)}${lang(ENC,grade,'영어','다음에 열려요',0)}</div>`)}
window.wordsPage=function(){setR('words');S=null;show(wordsHTML(),'k:word:0')};

// ---- 단원 선택 ----
window.wdList=function(l){setR('wd/zh');S=null;if(l){LES=l;ls('wdles',String(l))}
 const Z=zh(),L=Z.voc.find(x=>x.l==LES)||Z.voc[0],rec=(R._wd&&R._wd.zh)||{},tot=C.list(Z.voc,L.l).length;
 show(`${head(`${L.l}과 <span lang="zh-CN">${esc(L.t[0])}</span>`,`${esc(L.t[2])} · ${tot}단어 중 ${C.count(R._wd,'zh',L.l+'-')}개 외움`,ZHC.c)}<div class="wd" style="${vars(ZHC)}">
 <div class="wd-tabs" role="tablist">${Z.voc.map(x=>`<button role="tab" aria-selected="${x.l==L.l}" class="${x.l==L.l?'on':''}" onclick="wdList(${x.l})">${x.l}과</button>`).join('')}</div>
 ${L.secs.map((s,si)=>{const r=rec[L.l+'-'+si],t=C.stamp(r),name=Z.names[s.s]||s.s;
  return `<div class="wd-card wd-sec">${seal(t)}<span class="wd-tx"><b>${name}</b><small>${s.w.length}단어 · ${r?`최고 ${r.b}점 · ${C.bits(r.m)}개 외움`:'아직 안 함'}</small></span><span class="wd-acts"><button class="wd-mini" onclick="wdLearn(${si})" aria-label="${name} 외우기">외우기</button><button class="wd-mini fill" onclick="wdTest(${si})" aria-label="${name} 시험">시험</button></span></div>`}).join('')}
 <button class="wd-btn" onclick="wdTest()">${L.l}과 전체 시험</button>
 <button class="wd-snd" onclick="wdSnd()" aria-pressed="${SND}">효과음 ${SND?'켜짐':'꺼짐'}</button></div>`,'wd:'+L.l)};
window.wdSnd=()=>{SND=!SND;ls('wdsnd',SND?'1':'0');wdList()};

// ---- 학습 화면 공통 ----
const pick=si=>{const Z=zh(),words=C.list(Z.voc,LES,si),name=si==null?'전체':(Z.names[Z.voc.find(x=>x.l==LES).secs[si].s]||'');return {words,pool:C.list(Z.voc,LES),title:`${LES}과 ${name}`,si}};
const top=(pct,right)=>`<div class="wd-top"><button class="wd-x" onclick="wdQuit()" aria-label="그만하기">✕</button><span class="wd-bar"><i style="width:${pct}%"></i></span><span class="wd-cnt">${right}</span></div>`;
function draw(h,key){setR('wds');document.body.classList.add('wdses');show(`<div class="wd wd-run" style="${vars(ZHC)}">${h}</div>`,'wds:'+key)}
const busy=()=>!!(S&&S.mode=='test'&&S.done&&!S.leave);
let ASKING=false;
// 그만할지 묻는 동안에는 자동으로 넘어가지 않게 멈춘다
async function confirmQuit(){if(ASKING)return false;ASKING=true;const me=S;clearTimeout(me.tm);const yes=await askBox('시험을 그만둘까요?','지금까지 푼 것은 저장되지 않아요.','그만두기');ASKING=false;
 if(S!==me)return false;if(yes)me.leave=true;else if(me.ans!==null)wdGo();return yes}
window.wdQuit=async()=>{if(busy()&&!(await confirmQuit()))return;if(S)clearTimeout(S.tm);goUp()};

// ---- 외우기 ----
window.wdLearn=si=>{const p=pick(si);S={mode:'learn',...p,queue:p.words.slice(),n:0};learn();};
function learn(auto=true){const w=S.queue[0],tot=S.words.length;
 if(!w){draw(`${top(100,tot+'/'+tot)}<div class="wd-card wd-end">${seal('好','big slam')}<h3>${tot}단어를 다 넘겼어요</h3><p>이제 시험으로 확인해 볼까요?</p></div><button class="wd-btn" onclick="wdTest(${S.si==null?'':S.si})">시험 보기</button><button class="wd-btn plain" onclick="wdLearn(${S.si==null?'':S.si})">한 번 더 외우기</button>`,'lend');return}
 const k=w.id,st=zh().starred(k);
 draw(`${top(Math.round((tot-S.queue.length)/tot*100),(tot-S.queue.length+1)+'/'+tot)}
 <div class="wd-card wd-flash"><button class="wd-star${st?' on':''}" aria-pressed="${st}" aria-label="별표" onclick="wdStar('${k}',this)">★</button>
  <div class="wd-tz n${Math.min([...w.hz].length,5)}" lang="zh-CN">${[...w.hz].map(c=>`<span>${esc(c)}</span>`).join('')}</div>
  <div class="wd-py">${zh().py(w.py)}</div><div class="wd-ko">${esc(w.ko)}</div>
  <div class="wd-spks"><button class="wd-spk" onclick="wdSay()" aria-label="발음 듣기">${SPK}</button><button class="wd-slow" onclick="wdSay(1)">천천히</button></div></div>
 <div class="wd-two"><button class="wd-btn plain" onclick="wdNext(0)">또 볼래</button><button class="wd-btn" onclick="wdNext(1)">외웠어</button></div>`,'l'+k+':'+S.n);
 if(auto)say(w)}
window.wdSay=slow=>{const w=S&&(S.mode=='learn'?S.queue[0]:S.qs[S.i]&&S.qs[S.i].word);if(w)say(w,slow)};
window.wdNext=ok=>{if(!S||S.mode!='learn'||!S.queue.length)return;const w=S.queue.shift();if(!ok)S.queue.push(w);S.n++;learn()};
window.wdStar=(k,b)=>{zh().star(k);const on=zh().starred(k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};

// ---- 시험 ----
function start(words,pool,title,si,partial){const qs=C.test(words,pool,rng,zh().split);S={mode:'test',words,pool,title,si,partial,qs,i:0,done:0,combo:0,first:{},ans:null};quizQ()}
window.wdTest=si=>{const p=pick(si);start(p.words,p.pool,p.title,si)};
const ASK={hz2ko:'이 단어의 뜻은?',py2ko:'이 병음의 뜻은?',ko2hz:'이 뜻의 한자는?',au2hz:'들리는 단어의 한자는?',au2ko:'들리는 단어의 뜻은?',tone:'성조가 맞는 병음은?',build:'병음 조각을 순서대로 눌러요',match:'한자와 뜻을 짝지어요'};
function quizQ(){const q=S.qs[S.i];if(!q)return result();S.ans=null;
 const w=q.word,hz=w&&`<div class="wd-big" lang="zh-CN">${esc(w.hz)}</div>`;let show_='',body='';
 const opts=(zhCls)=>q.options.map((o,i)=>`<button class="wd-opt${zhCls}" onclick="wdAns(${i})"${zhCls==' zh'?' lang="zh-CN"':''}>${esc(o.t)}</button>`).join('');
 if(q.type=='hz2ko'){show_=hz;body=opts('')}
 else if(q.type=='py2ko'){show_=`<div class="wd-big py">${zh().py(w.py)}</div>`;body=opts('')}
 else if(q.type=='ko2hz'){show_=`<div class="wd-big ko">${esc(w.ko)}</div>`;body=opts(' zh')}
 else if(q.type=='au2hz'||q.type=='au2ko'){show_=`<div class="wd-spks"><button class="wd-spk" onclick="wdSay()" aria-label="다시 듣기">${SPK}</button><button class="wd-slow" onclick="wdSay(1)">천천히</button></div>`;body=opts(q.type=='au2hz'?' zh':'')}
 else if(q.type=='tone'){show_=hz+`<div class="wd-bare">${esc(q.bare)}</div>`;body=opts(' py')}
 else if(q.type=='build'){S.build=[];show_=hz+`<div class="wd-ko">${esc(w.ko)}</div>`;body=`<div class="wd-slots">${q.answer.map(()=>'<span></span>').join('')}</div><div class="wd-tiles">${q.tiles.map((t,i)=>`<button class="wd-tile" onclick="wdTile(${i},this)">${esc(t)}</button>`).join('')}</div>`}
 else{S.sel=null;S.left=q.pairs.length;const L=C.shuffle(q.pairs.map(p=>({id:p.id,t:p.hz,z:1})),rng),M=C.shuffle(q.pairs.map(p=>({id:p.id,t:p.ko,z:0})),rng);
  body=`<div class="wd-match">${L.flatMap((a,i)=>[a,M[i]]).map(c=>`<button class="wd-opt${c.z?' zh':''}" data-id="${c.id}" data-z="${c.z}" onclick="wdPair(this)"${c.z?' lang="zh-CN"':''}>${esc(c.t)}</button>`).join('')}</div>`}
 draw(`${top(Math.round(S.i/S.qs.length*100),S.combo>1?'연속 '+S.combo:(S.i+1)+'/'+S.qs.length)}<p class="wd-q">${ASK[q.type]}</p>${show_}${body}<div class="wd-fb" aria-live="polite"></div>`,'q'+S.i);
 if(q.type=='au2hz'||q.type=='au2ko')say(w)}
// 채점: 처음 풀 때 맞혔는지만 기록, 틀리면 같은 단어를 뒤에 다시 낸다
function settle(ok){const q=S.qs[S.i],w=q.word;S.ans=ok;S.done++;if(!(w.id in S.first))S.first[w.id]=ok;S.combo=ok?S.combo+1:0;
 if(!ok){const again=C.question(w,q.type,S.pool,rng,zh().split);if(again)S.qs.push(again)}
 beep(ok);if(q.type!='au2hz'&&q.type!='au2ko')say(w);
 const fb=document.querySelector('.wd-fb');fb.className='wd-fb '+(ok?'ok':'no');
 fb.innerHTML=`${ok?seal('对!','slam'):'<span class="wd-xm" aria-hidden="true">✕</span>'}<span class="wd-tx"><b>${ok?'정답':'다시 만날 거예요'}</b><small><span lang="zh-CN">${esc(w.hz)}</span> ${esc(w.py)} · ${esc(w.ko)}</small></span><button class="wd-mini fill" onclick="wdGo()">다음</button>`;
 fb.scrollIntoView({block:'nearest',behavior:RDM()?'auto':'smooth'});
 if(ok){const at=S.i,me=S;S.tm=setTimeout(()=>{if(S===me&&S.i===at&&CURR=='wds')wdGo()},1300)}}
window.wdGo=()=>{if(!S||S.mode!='test'||S.ans===null)return;clearTimeout(S.tm);S.i++;quizQ()};
window.wdAns=i=>{if(!S||S.ans!==null)return;const q=S.qs[S.i],B=[...document.querySelectorAll('.wd-run .wd-opt')],ok=q.options[i].ok;
 B.forEach((b,j)=>{b.disabled=true;if(q.options[j].ok)b.classList.add('ok');else if(j==i)b.classList.add('no')});settle(ok)};
window.wdTile=(i,btn)=>{if(!S||S.ans!==null)return;const q=S.qs[S.i];btn.disabled=true;S.build.push(q.tiles[i]);const sl=document.querySelectorAll('.wd-slots span');sl[S.build.length-1].textContent=q.tiles[i];
 if(S.build.length<q.answer.length)return;const ok=S.build.join('|')===q.answer.join('|');sl.forEach((s,j)=>s.classList.add(S.build[j]===q.answer[j]?'ok':'no'));document.querySelectorAll('.wd-tile').forEach(b=>b.disabled=true);settle(ok)};
window.wdPair=btn=>{if(!S||S.ans!==null||btn.disabled)return;const a=S.sel;
 if(!a||a.dataset.z==btn.dataset.z){if(a)a.classList.remove('sel');S.sel=btn;btn.classList.add('sel');if(btn.dataset.z=='1'){const w=S.words.find(x=>x.id==btn.dataset.id);if(w)say(w)}return}
 S.sel=null;a.classList.remove('sel');
 if(a.dataset.id!=btn.dataset.id){beep(false);[a,btn].forEach(b=>{b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450)});return}
 [a,btn].forEach(b=>{b.classList.add('ok');b.disabled=true});beep(true);
 if(--S.left)return;S.ans=true;S.done++;const at=S.i,me=S;S.tm=setTimeout(()=>{if(S===me&&S.i===at&&CURR=='wds')wdGo()},800)};

// ---- 결과 ----
function result(){const res=S.words.map(w=>({word:w,first:!!S.first[w.id]})),good=res.filter(r=>r.first).length,pct=Math.round(good/res.length*100),miss=res.filter(r=>!r.first).map(r=>r.word);
 R._wd=C.apply(R._wd,'zh',res,{partial:S.partial});save();S.mode='result';S.miss=miss;
 const t=C.stamp({b:pct});
 draw(`${top(100,'끝')}<div class="wd-card wd-end">${seal(t,'big slam')}<h3>${pct}점</h3><p>${S.title} · ${res.length}개 중 ${good}개를 처음에 맞혔어요</p></div>
 ${miss.length?`<h3 class="wd-h">틀린 단어 ${miss.length}개</h3>${miss.map(w=>{const st=zh().starred(w.id);return `<div class="wd-card wd-miss"><span class="wd-hz" lang="zh-CN">${esc(w.hz)}</span><span class="wd-tx"><b>${zh().py(w.py)}</b><small>${esc(w.ko)}</small></span><button class="wd-star${st?' on':''}" aria-pressed="${st}" aria-label="별표" onclick="wdStar('${w.id}',this)">★</button></div>`}).join('')}<button class="wd-btn" onclick="wdRetry()">틀린 것만 다시</button>`:''}
 <button class="wd-btn${miss.length?' plain':''}" onclick="goUp()">목록으로</button>`,'res')}
window.wdRetry=()=>{if(S&&S.miss&&S.miss.length)start(S.miss,S.pool,S.title,S.si,true)};

// 화면 검사(tools/words_ui.js)용
window.wdDebug={state:()=>S,render:()=>quizQ(),learn:()=>learn(false)};

// ===== 앱에 연결 =====
KCH.word=0;TBL.word='단어';
// 눌린 모양은 통계 아이콘처럼: 진한 면 + 흰 선
TBI.word=['<rect x="3.5" y="7" width="13" height="14" rx="2.5"/><path d="M8 3.5h10A2.5 2.5 0 0 1 20.5 6v11M7 12.5h6M7 16.5h4"/>',
 '<rect x="2.8" y="6.4" width="14.4" height="15.2" rx="3.6" fill="currentColor" stroke="none"/><path d="M8 3.2h10a2.800 2.800 0 0 1 2.800 2.800v11" stroke-width="2.200"/><path d="M6.8 11.800h6.4M6.8 16.200h4.2" stroke="#fffdf8" stroke-width="2.2"/>'];
TABF.word=()=>wordsPage();KHTML.word=()=>wordsHTML();
{const f=kChips;kChips=t=>t=='word'?['단어']:f(t)}
// 관리자에게만: 소식 탭 자리를 단어 탭으로 바꾼다 (TBK와 TBR은 같은 순서)
let APPLIED=false;
function sync_(){const on=WD_ON();if(on===APPLIED)return;APPLIED=on;if(on&&!document.getElementById('wdfont')){const l=document.createElement('link');l.id='wdfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600;700&display=swap';document.head.appendChild(l)}TBK[1]=on?'word':'noti';TBR[1]=on?'words':'board';const t=document.getElementById('tbr');if(t)t.remove()}
// 가로 화면(태블릿·PC)에서는 소식에서도 옆 메뉴를 그대로 둔다. 메뉴를 그릴 때만 탭으로 쳐서 밀어넘기기에는 영향이 없다
const WIDE=matchMedia('(min-width:900px) and (min-height:600px) and (min-aspect-ratio:1/1)');
const onNews=()=>/^(board|inbox)$/.test(CURR||'');
{const f=updBk;updBk=function(){sync_();if(CURR!='wds')document.body.classList.remove('wdses');
 const side=WD_ON()&&WIDE.matches&&onNews();if(side)TBR.push(CURR);try{f()}finally{if(side)TBR.pop()}}}
WIDE.addEventListener('change',()=>{if(WD_ON()&&NICK&&onNews())updBk()});
{const f=tbKey;tbKey=()=>/^(words$|wd)/.test(CURR||'')?'word':f()}
{const f=parentOf;parentOf=r=>r=='words'?'subjects':r=='wd/zh'?'words':r=='wds'?'wd/zh':f(r)}
{const f=go2;go2=r=>{if(WD_ON()&&NICK&&selOK()){if(r=='words')return wordsPage();
  // 학습 중 새로고침: 바로 앞 기록이 단원 선택이면 그리로 돌아가 뒤로가기가 헛돌지 않게 한다
  if(r=='wds'&&!S&&HI>1&&HST[HI-1]=='wd/zh'){history.back();return}
  if(r=='wd/zh'||r=='wds')return wdList()}return f(r)}}
// 휴대폰 뒤로 가기로 시험을 벗어나려 해도 먼저 묻는다
{const f=goR;goR=r=>{if(CURR=='wds'&&r!='wds'&&busy()){if(!CWM){IGN++;window._igt=setTimeout(()=>IGN=0,700);history.forward()}confirmQuit().then(y=>{if(y)goUp()});return}f(r)}}
// 소식은 홈 위쪽 종 아이콘으로
// 홈을 다시 그려도 안 읽은 숫자가 사라지지 않게 처음부터 넣는다
function bellCount(){let n=0;try{n=unread()+(POSTS||[]).filter(pNew).length}catch(e){}return `<span class="mlc"${n?'':' hidden'}>${n>9?'9+':n}</span>`}
{const f=homeHTML;homeHTML=()=>{const h=f();return WD_ON()?h.replace('<div class="ki">',`<div class="ki wd-ki"><button class="mlb wd-bell" aria-label="소식" onclick="board()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${TBI.noti[0]}</svg>${bellCount()}</button>`):h}}
// 소식이 탭에서 빠졌어도 옆으로 밀면 다음 칩으로 넘어간다 (당겨서 새로고침은 app.js)
let SW=null;
document.addEventListener('touchstart',e=>{SW=null;if(!WD_ON()||!NICK||!onNews()||e.touches.length!==1||document.querySelector('.mdw,.bsw,.msx'))return;const t=e.touches[0];SW={x:t.clientX,y:t.clientY}},{passive:true});
document.addEventListener('touchend',e=>{if(!SW)return;const t=e.changedTouches[0],dx=t.clientX-SW.x,dy=t.clientY-SW.y;SW=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*2)return;
 const c=KCH.noti+(dx<0?1:-1);if(c<0||c>=kChips('noti').length)return;KCH.noti=c;TABF.noti()},{passive:true});
// 두 기기 기록 합치기
{const f=mergeR;mergeR=(a,b)=>{const o=f(a,b),w=C.merge(a&&a._wd,b&&b._wd);if(w)o._wd=w;return o}}
})();
