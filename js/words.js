// ===== 단어 탭: 외우기(카드 더미·단어장) → 시험 → 틀린 것 다시 (지금은 중국어) =====
// app.js 뒤, boot() 앞에서 불러온다. 앱의 전역 함수를 감싸서 연결한다.
// 처음에는 관리자에게만 보인다. 전체 공개할 때는 WD_ON을 ()=>true 로.
const WD_ON=()=>true;
(()=>{
// 로직 파일을 못 받았으면 아무것도 연결하지 않는다 (기록 합치기가 깨지지 않게)
if(!window.WDC)return;
const C=window.WDC,rng=Math.random;
const zh=()=>window.WDZH;
let LES=+ls('wdles')||1,S=null,SND=ls('wdsnd')!=='0';
const modeNow=()=>ls('wdmode')=='book'?'book':'card';
const rec=()=>(R._wd&&R._wd.zh)||{};
const len=s=>[...s].length;

// ---- 도장 ----
const seal=(t,cls='')=>`<span class="wo-seal${t=='未'||t=='加油'?' no':''} ${cls}" aria-hidden="true">${len(t)>1&&t!='对!'?[...t].join('<br>'):t}</span>`;
const hana=`<svg width="44" height="44" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M30 8a9.500 9.500 0 0 1 15.600 6.400A9.500 9.500 0 0 1 52 30a9.500 9.500 0 0 1-6.400 15.600A9.500 9.500 0 0 1 30 52a9.500 9.500 0 0 1-15.600-6.400A9.500 9.500 0 0 1 8 30a9.500 9.500 0 0 1 6.400-15.600A9.500 9.500 0 0 1 30 8z"/><path d="M30 30c2-1 4 1 3 3-2 3-8 2-8-3 0-6 7-9 12-6 6 4 5 14-2 17-8 3-17-2-17-11"/></svg>`;
const grade=`<svg width="44" height="44" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M40 8C22 2 6 14 7 31c1 16 15 24 29 21 13-3 20-15 17-27-2-9-10-16-20-17"/><text x="30" y="39" text-anchor="middle" font-size="24" font-weight="700" fill="currentColor" stroke="none">A</text></svg>`;
const SPK='<path fill="currentColor" d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>';
const STAR='<path d="m12 3.600 2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z"/>';

// ---- 소리 ----
let AU=null;
function say(w,slow){const f=zh().aud[w.hz+'|'+w.py];if(!f)return;try{if(AU)AU.pause();AU=new Audio('audio/zh/'+f+'.mp3');AU.preservesPitch=true;const r=slow?.7:zh().speed();AU.defaultPlaybackRate=r;AU.playbackRate=r;AU.play().catch(()=>{})}catch(e){}}
let AC=null;
function beep(ok){if(!SND)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();const t=AC.currentTime;(ok?[[660,0],[990,.09]]:[[220,0],[180,.12]]).forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ok?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.12,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.16);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.17)})}catch(e){}}
const spks=(a='발음 듣기')=>`<div class="wo-spks"><button class="wo-spk" onclick="wdSay()" aria-label="${a}">${NI(SPK,30,2)}</button><button class="wo-slow" onclick="wdSay(1)">천천히</button></div>`;
const starBtn=id=>{const on=zh().starred(id);return `<button class="wo-star${on?' on':''}" aria-pressed="${on}" aria-label="별표" onclick="wdStar('${id}',this)">${NI(STAR,26,1.8)}</button>`};

// ---- 탭 첫 화면 ----
function wordsHTML(){const all=C.list(zh().voc).length,n=C.count(R._wd,'zh'),pct=all?Math.round(n/all*100):0;
 const lang=(mark,name,sub,p,on)=>`<button class="wo-lang"${on?' onclick="wdList()"':' disabled'}><span class="wo-mk">${mark}</span><span class="wo-tx"><b>${name}</b><small>${sub}</small>${on?`<span class="n-bar"><i data-w="${p}"></i></span>`:''}</span>${on?NI(NP.ch,20,2.3):''}</button>`;
 return kPage('word',kHead('단어','','word'),
  `<div class="n-l wo-sum">${seal('中','huge')}<p><b>${n}</b><span>/${all}</span></p><small>외운 단어</small><span class="n-bar"><i data-w="${pct}"></i></span></div>
  <section class="n-sh wo-langs">${lang(seal('中'),'중국어 회화',`${all}단어 중 ${n}개 외움`,pct,true)}${lang(hana,'일본어 회화','다음에 열려요',0)}${lang(grade,'영어','다음에 열려요',0)}</section>`)}
window.wordsPage=function(){setR('words');S=null;show(wordsHTML(),'k:word:0');animBars()};

// ---- 단원 선택 ----
window.wdList=function(l){setR('wd/zh');S=null;if(l){LES=l;ls('wdles',String(l))}
 const Z=zh(),L=Z.voc.find(x=>x.l==LES)||Z.voc[0];
 if(!L){show(nSub('중국어 회화','<p class="wo-empty">단어가 아직 없어요.</p>'),'wd:0');return}
 LES=L.l;
 const R_=rec(),tot=C.list(Z.voc,L.l).length,n=C.count(R._wd,'zh',L.l+'-'),mode=modeNow(),
  all=c=>`<button class="n-go ${c}" onclick="wdTest()"${tot?'':' disabled'}>${L.l}과 전체 시험</button>`;
 const seg=`<div class="n-seg" role="tablist" style="--n:${Z.voc.length}">${Z.voc.map(x=>`<button role="tab" aria-selected="${x.l==L.l}" class="${x.l==L.l?'on':''}" onclick="wdList(${x.l})">${x.l}과</button>`).join('')}</div>`;
 const left=`<div class="n-l wo-les"><h2 lang="zh-CN">${esc(L.t[0])}</h2><p>${esc(L.t[2])}</p><div class="wo-prog"><span class="n-bar"><i data-w="${tot?Math.round(n/tot*100):0}"></i></span><em>${n}/${tot} 외움</em></div>
  <div class="wo-mode" role="radiogroup" aria-label="외우는 방식">${[['card','카드 더미'],['book','단어장']].map(([k,t])=>`<button role="radio" aria-checked="${mode==k}" class="${mode==k?'on':''}" onclick="wdMode('${k}',this)">${t}</button>`).join('')}</div>${all('wo-wide')}</div>`;
 const rows=L.secs.map((s,si)=>{const r=R_[L.l+'-'+si],t=C.stamp(r&&(r.b||!r.m)?r:null),name=Z.names[s.s]||s.s,no=s.w.length?'':' disabled';
  return `<div class="wo-sec">${seal(t)}<span class="wo-tx"><b>${esc(name)}</b><small>${s.w.length}단어 · ${!r?'아직 안 함':r.b||!r.m?`최고 ${r.b}점 · ${C.bits(r.m)}개 외움`:`${C.bits(r.m)}개 외움`}</small></span><span class="wo-acts"><button class="n-bt" onclick="wdLearn(${si})" aria-label="${esc(name)} 외우기"${no}>외우기</button><button class="wo-fill" onclick="wdTest(${si})" aria-label="${esc(name)} 시험"${no}>시험</button></span></div>`}).join('');
 show(nSub('중국어 회화',rows+all('wo-narrow'),{cls:'wo-list',seg,left,right:`<button class="n-bt wo-snd" onclick="wdSnd()" aria-pressed="${SND}">효과음 ${SND?'켜짐':'꺼짐'}</button>`}),'wd:'+L.l);animBars()};
window.wdSnd=()=>{SND=!SND;ls('wdsnd',SND?'1':'0');const b=document.querySelector('.wo-snd');if(b){b.textContent='효과음 '+(SND?'켜짐':'꺼짐');b.setAttribute('aria-pressed',SND)}};
window.wdMode=(k,b)=>{ls('wdmode',k);b.parentNode.querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})};

// ---- 학습 화면 공통 ----
const pick=si=>{const Z=zh(),words=C.list(Z.voc,LES,si),name=si==null?'전체':(Z.names[Z.voc.find(x=>x.l==LES).secs[si].s]||Z.voc.find(x=>x.l==LES).secs[si].s);return {words,pool:C.list(Z.voc,LES),title:`${LES}과 ${name}`,si}};
const top=(pct,cnt,tot)=>`<header class="wo-top"><button class="wo-x" onclick="wdQuit()" aria-label="그만하기">${NI(NP.x,22,2.2)}</button><span class="wo-track"><i style="width:${pct}%"></i></span><b class="wo-cnt">${cnt}<i>/${tot}</i></b></header>`;
function paint(html,key){setR('wds');document.body.classList.add('wdses');show(html,'wds:'+key)}
const draw=(cls,h,key)=>paint(`<div class="n-pg wo-run ${cls}">${h}</div>`,key);
const busy=()=>!!(S&&S.mode=='test'&&S.done&&!S.leave);
let ASKING=false;
// 그만할지 묻는 동안에는 자동으로 넘어가지 않게 멈춘다
async function confirmQuit(){if(ASKING)return false;ASKING=true;const me=S;clearTimeout(me.tm);const yes=await askBox('시험을 그만둘까요?','지금까지 푼 것은 저장되지 않아요.','그만두기');ASKING=false;
 if(S!==me)return false;if(yes)me.leave=true;else if(me.ans!==null)resume(me);return yes}
// 뒤로 가기로 연 확인창을 닫으면 앱이 기록을 앞으로 되돌리는 중이다. 그 전에 다음 문제를 그리면 앞 화면의 기록을 덮어써서 다음 뒤로 가기에 묻지 않고 시험이 끝난다
const resume=me=>{if(S!==me)return;if(IGN)setTimeout(()=>resume(me),50);else wdGo()};
window.wdQuit=async()=>{if(busy()&&!(await confirmQuit()))return;if(S)clearTimeout(S.tm);goUp()};

// ---- 외우기 ----
window.wdLearn=si=>{const p=pick(si);if(!p.words.length){soonMsg('단어가 아직 없어요.');return}
 if(modeNow()=='book'){S={mode:'book',...p};book()}else{S={mode:'learn',...p,queue:p.words.slice(),n:0,prev:null};learn()}};
const gz=w=>`<div class="wo-gz" style="--n:${Math.min(len(w.hz),10)}" lang="zh-CN">${[...w.hz].map(c=>`<span>${esc(c)}</span>`).join('')}</div>`;
const face=(w,cls,extra='')=>w?`<div class="wo-card wo-flash ${cls}"${cls?' aria-hidden="true"':''}>${extra}${gz(w)}<b class="wo-py">${esc(w.py)}</b><p class="wo-ko">${esc(w.ko)}</p>${cls?'':spks()}</div>`:`<div class="wo-card wo-flash ${cls} none" aria-hidden="true"></div>`;
function learn(auto=true){const w=S.queue[0],tot=S.words.length;
 if(!w){const si=S.si==null?'':S.si;draw('wo-done',`${top(100,tot,tot)}<div class="wo-stage"><div class="wo-card wo-end">${seal('好','huge slam')}<h2>${tot}단어를 다 넘겼어요</h2><p>이제 시험으로 확인해 볼까요?</p></div></div><div class="wo-two"><button class="wo-sub" onclick="wdLearn(${si})">한 번 더 외우기</button><button class="n-go" onclick="wdTest(${si})">시험 보기</button></div>`,'lend');return}
 const at=tot-S.queue.length;
 draw('wo-learn',`${top(Math.round(at/tot*100),at+1,tot)}<div class="wo-stage">${face(S.prev,'side l')}${face(w,'',starBtn(w.id))}${face(S.queue[1],'side r')}</div>
 <div class="wo-two"><button class="wo-sub" onclick="wdNext(0)">또 볼래</button><button class="n-go" onclick="wdNext(1)">외웠어</button></div>`,'l'+w.id+':'+S.n);
 if(auto)say(w)}
window.wdSay=slow=>{const w=S&&(S.mode=='learn'?S.queue[0]:S.qs&&S.qs[S.i]&&S.qs[S.i].word);if(w)say(w,slow)};
window.wdNext=ok=>{if(!S||S.mode!='learn'||!S.queue.length)return;const w=S.queue.shift();if(!ok)S.queue.push(w);S.prev=w;S.n++;learn()};
window.wdStar=(k,b)=>{zh().star(k);const on=zh().starred(k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};

// ---- 단어장 ----
const HIDE=[['','다 보기'],['ko','뜻 가리기'],['hz','한자 가리기']];
const marked=(w,R_=rec())=>!!((R_[w.l+'-'+w.si]||{}).m&(1<<w.wi));
const learned=()=>S.words.filter(w=>marked(w)).length;
function book(){const h=ls('wdhide')||'',n=learned(),tot=S.words.length,test=`<button class="n-go" onclick="wdTest(${S.si==null?'':S.si})">시험 보기</button>`;
 const seg=`<div class="n-seg" role="tablist" style="--n:3">${HIDE.map(([k,t])=>`<button role="tab" data-h="${k}" aria-selected="${h==k}" class="${h==k?'on':''}" onclick="wdHide('${k}')">${t}</button>`).join('')}</div>`;
 const rows=S.words.map((w,i)=>{const on=marked(w);return `<div class="wo-row"><button class="wo-play" onclick="wdSayAt(${i})" aria-label="발음 듣기">${NI(SPK,22,1.9)}</button><span class="wo-word"><button class="wo-hz wo-peek" data-p="hz" onclick="wdPeek(this)" lang="zh-CN">${esc(w.hz)}</button><span class="wo-rpy">${esc(w.py)}</span></span><button class="wo-mean wo-peek" data-p="ko" onclick="wdPeek(this)">${esc(w.ko)}</button><button class="wo-ck${on?' on':''}" aria-pressed="${on}" aria-label="외웠어" onclick="wdMark(${i},this)"><i>${NI(NP.ck,18,3)}</i></button></div>`}).join('');
 paint(nSub(esc(S.title),`<div class="wo-rows${tot<=16?' few':''}" data-hide="${h}" style="--half:${Math.ceil(tot/2)}">${rows}</div><div class="wo-btm">${test}</div>`,{cls:'wo-book',seg,back:'wdQuit()',right:`<b class="wo-cnt"><span class="wo-got">${n}</span><i>/${tot}</i></b>${test}`}),'book');peekLabels()}
// 가려진 칸은 눌러서 잠깐 본다. 안 가려진 칸은 버튼이 아닌 것처럼 둔다
function peekLabels(){const box=document.querySelector('.wo-rows');if(!box)return;const h=box.dataset.hide;box.querySelectorAll('.wo-peek').forEach(b=>{const cover=b.dataset.p==h&&!b.classList.contains('peek');b.tabIndex=b.dataset.p==h?0:-1;if(cover)b.setAttribute('aria-label',h=='ko'?'뜻 보기':'한자 보기');else b.removeAttribute('aria-label')})}
window.wdHide=k=>{const box=document.querySelector('.wo-rows');if(!box)return;ls('wdhide',k);box.dataset.hide=k;box.querySelectorAll('.peek').forEach(b=>b.classList.remove('peek'));
 document.querySelectorAll('.wo-book .n-seg button').forEach(b=>{const on=b.dataset.h==k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});peekLabels()};
window.wdPeek=b=>{if(b.closest('.wo-rows').dataset.hide!=b.dataset.p)return;b.classList.toggle('peek');peekLabels()};
window.wdSayAt=i=>{const w=S&&S.words[i];if(w)say(w)};
// 외움 표시: 시험 기록과 같은 자리({b,m}의 비트)에 켜고 끈다
window.wdMark=async(i,btn)=>{if(!S||S.mode!='book'||btn.dataset.wait)return;const me=S,w=S.words[i],on=!marked(w);
 const paintCk=()=>{btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on)};paintCk();
 // 서버를 한동안 못 읽었으면 먼저 받아 합친다. 안 그러면 저장 직전의 합치기가 방금 끈 표시를 되살린다
 if(PULLWHO!==NICK||Date.now()-PULLAT>PULLTTL){btn.dataset.wait=1;try{await pull()}catch(e){}delete btn.dataset.wait}
 const wd=C.merge({},R._wd||{}),L=wd.zh||(wd.zh={}),k=w.l+'-'+w.si,cur=L[k]||{b:0,m:0},m=on?cur.m|(1<<w.wi):cur.m&~(1<<w.wi);
 if(m||cur.b)L[k]={b:cur.b,m};else delete L[k];R._wd=wd;save();
 if(S===me){const e=document.querySelector('.wo-got');if(e)e.textContent=learned()}};

// ---- 시험 ----
function start(words,pool,title,si,partial){const qs=C.test(words,pool,rng,zh().split);S={mode:'test',words,pool,title,si,partial,qs,i:0,done:0,combo:0,first:{},ans:null};quizQ()}
window.wdTest=si=>{const p=pick(si);if(!p.words.length){soonMsg('단어가 아직 없어요.');return}start(p.words,p.pool,p.title,si)};
const ASK={hz2ko:'이 단어의 뜻은?',py2ko:'이 병음의 뜻은?',ko2hz:'이 뜻의 한자는?',au2hz:'들리는 단어의 한자는?',au2ko:'들리는 단어의 뜻은?',tone:'성조가 맞는 병음은?',build:'병음 조각을 순서대로 눌러요',match:'짝을 맞춰 보세요'};
function quizQ(){const q=S.qs[S.i];if(!q)return result();S.ans=null;
 const w=q.word,bar=top(Math.round(S.i/S.qs.length*100),S.i+1,S.qs.length);
 if(q.type=='match'){S.sel=null;S.left=q.pairs.length;const L=C.shuffle(q.pairs.map(p=>({id:p.id,t:p.hz,z:1})),rng),M=C.shuffle(q.pairs.map(p=>({id:p.id,t:p.ko,z:0})),rng);
  draw('wo-mt',`${bar}<section class="wo-sheet"><h2>${ASK.match}</h2><div class="wo-match">${L.flatMap((a,i)=>[a,M[i]]).map(c=>`<button class="wo-pair${c.z?' zh':''}${len(c.t)>(c.z?3:12)?' long':''}" data-id="${c.id}" data-z="${c.z}" onclick="wdPair(this)"${c.z?' lang="zh-CN"':''}>${esc(c.t)}</button>`).join('')}</div></section>`,'q'+S.i);return}
 const hz=w&&`<div class="wo-big zh${len(w.hz)>3?' long':''}" lang="zh-CN">${esc(w.hz)}</div>`;let show_='',body='';
 const opts=cls=>`<div class="wo-opts">${q.options.map((o,i)=>`<button class="wo-opt ${cls}${cls=='zh'?' n'+Math.min(len(o.t),5):len(o.t)>11?' long':''}" onclick="wdAns(${i})"${cls=='zh'?' lang="zh-CN"':''}>${esc(o.t)}</button>`).join('')}</div>`;
 if(q.type=='hz2ko'){show_=hz;body=opts('')}
 else if(q.type=='py2ko'){show_=`<div class="wo-big py">${esc(w.py)}</div>`;body=opts('')}
 else if(q.type=='ko2hz'){show_=`<div class="wo-big${len(w.ko)>9?' long':''}">${esc(w.ko)}</div>`;body=opts('zh')}
 else if(q.type=='au2hz'||q.type=='au2ko'){show_=spks('다시 듣기');body=opts(q.type=='au2hz'?'zh':'')}
 else if(q.type=='tone'){show_=hz+`<div class="wo-bare">${esc(q.bare)}</div>`;body=opts('py')}
 else{S.build=[];show_=hz+`<div class="wo-bare">${esc(w.ko)}</div>`;body=`<div class="wo-build"><div class="wo-slots">${q.answer.map(()=>'<span></span>').join('')}</div><div class="wo-tiles">${q.tiles.map((t,i)=>`<button class="wo-tile" onclick="wdTile(${i},this)">${esc(t)}</button>`).join('')}</div></div>`}
 draw('wo-test',`${bar}<div class="wo-arena"><div class="wo-deck"><div class="wo-card wo-qc">${S.combo>1?`<em class="wo-combo">연속 ${S.combo}</em>`:''}<p class="wo-q">${ASK[q.type]}</p>${show_}<div class="wo-fb" aria-live="polite"></div></div></div>${body}</div>`,'q'+S.i);
 if(q.type=='au2hz'||q.type=='au2ko')say(w)}
// 채점: 처음 풀 때 맞혔는지만 기록, 틀리면 같은 단어를 뒤에 다시 낸다
function settle(ok){const q=S.qs[S.i],w=q.word;S.ans=ok;S.done++;if(!(w.id in S.first))S.first[w.id]=ok;S.combo=ok?S.combo+1:0;
 if(!ok){const again=C.question(w,q.type,S.pool,rng,zh().split);if(again)S.qs.push(again)}
 beep(ok);if(q.type!='au2hz'&&q.type!='au2ko')say(w);
 const fb=document.querySelector('.wo-fb');fb.className='wo-fb '+(ok?'ok':'no');
 fb.innerHTML=`<div class="wo-verdict">${ok?seal('对!','slam'):`<span class="wo-xm">${NI(NP.x,26,3)}</span>`}<b>${ok?'정답':'다시 만날 거예요'}</b></div><strong lang="zh-CN">${esc(w.hz)}</strong><p><span>${esc(w.py)}</span>${esc(w.ko)}</p><button class="n-go" onclick="wdGo()">다음</button>`;
 fb.scrollIntoView({block:'nearest',behavior:RDM()?'auto':'smooth'});
 if(ok){const at=S.i,me=S;S.tm=setTimeout(()=>{if(S===me&&S.i===at&&CURR=='wds')wdGo()},1300)}}
window.wdGo=()=>{if(!S||S.mode!='test'||S.ans===null)return;clearTimeout(S.tm);S.i++;quizQ()};
window.wdAns=i=>{if(!S||S.ans!==null)return;const q=S.qs[S.i],B=[...document.querySelectorAll('.wo-run .wo-opt')],ok=q.options[i].ok;
 B.forEach((b,j)=>{b.disabled=true;if(q.options[j].ok)b.classList.add('wo-ok');else if(j==i)b.classList.add('wo-no')});settle(ok)};
window.wdTile=(i,btn)=>{if(!S||S.ans!==null)return;const q=S.qs[S.i];btn.disabled=true;S.build.push(q.tiles[i]);const sl=document.querySelectorAll('.wo-slots span');sl[S.build.length-1].textContent=q.tiles[i];
 if(S.build.length<q.answer.length)return;const ok=S.build.join('|')===q.answer.join('|');sl.forEach((s,j)=>s.classList.add(S.build[j]===q.answer[j]?'wo-ok':'wo-no'));document.querySelectorAll('.wo-tile').forEach(b=>b.disabled=true);settle(ok)};
window.wdPair=btn=>{if(!S||S.ans!==null||btn.disabled)return;const a=S.sel;
 if(!a||a.dataset.z==btn.dataset.z){if(a)a.classList.remove('wo-sel');S.sel=btn;btn.classList.add('wo-sel');if(btn.dataset.z=='1'){const w=S.words.find(x=>x.id==btn.dataset.id);if(w)say(w)}return}
 S.sel=null;a.classList.remove('wo-sel');
 if(a.dataset.id!=btn.dataset.id){beep(false);[a,btn].forEach(b=>{b.classList.add('wo-no');setTimeout(()=>b.classList.remove('wo-no'),450)});return}
 [a,btn].forEach(b=>{b.classList.add('wo-ok');b.disabled=true});beep(true);
 if(--S.left)return;S.ans=true;S.done++;const at=S.i,me=S;S.tm=setTimeout(()=>{if(S===me&&S.i===at&&CURR=='wds')wdGo()},800)};

// ---- 결과 ----
function result(){const res=S.words.map(w=>({word:w,first:!!S.first[w.id]})),good=res.filter(r=>r.first).length,pct=res.length?Math.round(good/res.length*100):0,miss=res.filter(r=>!r.first).map(r=>r.word);
 R._wd=C.apply(R._wd,'zh',res,{partial:S.partial});save();S.mode='result';S.miss=miss;
 const sum=`<div class="wo-score">${seal(C.stamp({b:pct}),'huge slam')}<h2>${pct}점</h2><p>${esc(S.title)} · ${res.length}개 중 ${good}개를 처음에 맞혔어요</p></div>`,
  back=`<button class="${miss.length?'wo-sub':'n-go'}" onclick="goUp()">목록으로</button>`,acts=`<div class="wo-two">${back}${miss.length?'<button class="n-go" onclick="wdRetry()">틀린 것만 다시</button>':''}</div>`;
 const list=miss.length?`<h3>틀린 단어 ${miss.length}개</h3>${miss.map((w,i)=>`<div class="wo-miss"><button class="wo-play" onclick="wdSayMiss(${i})" aria-label="발음 듣기">${NI(SPK,22,1.9)}</button><span class="wo-word"><strong class="wo-hz" lang="zh-CN">${esc(w.hz)}</strong><span class="wo-rpy">${esc(w.py)}</span><small>${esc(w.ko)}</small></span>${starBtn(w.id)}</div>`).join('')}`:'';
 paint(nSub('시험 결과',(miss.length?`<div class="wo-narrow">${sum}</div>${list}`:sum)+acts,{cls:'wo-res'+(miss.length?'':' all'),back:'wdQuit()',left:miss.length?`<div class="n-l wo-wide">${sum}</div>`:''}),'res')}
window.wdSayMiss=i=>{const w=S&&S.miss&&S.miss[i];if(w)say(w)};
window.wdRetry=()=>{if(S&&S.miss&&S.miss.length)start(S.miss,S.pool,S.title,S.si,true)};

// 화면 검사(tools/words_ui.js)용
window.wdDebug={state:()=>S,render:()=>quizQ(),learn:()=>learn(false)};

// ===== 앱에 연결 =====
KCH.word=0;TBL.word='단어';
TBI.word='<rect x="4" y="6.500" width="12.500" height="14" rx="2.500"/><path d="M8.500 3.500H17a3 3 0 0 1 3 3V17M7.500 11.500h5.500M7.500 15.500h3.500"/>';
TABF.word=()=>wordsPage();KHTML.word=()=>wordsHTML();
{const f=kChips;kChips=t=>t=='word'?['단어']:f(t)}
// 관리자에게만: 소식 탭 자리를 단어 탭으로 바꾼다 (TBK와 TBR은 같은 순서)
let APPLIED=false;
function sync_(){const on=WD_ON();if(on===APPLIED)return;APPLIED=on;if(on&&!document.getElementById('wdfont')){const l=document.createElement('link');l.id='wdfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600;700&display=swap';document.head.appendChild(l)}TBK[1]=on?'word':'noti';TBR[1]=on?'words':'board';const t=document.getElementById('tbr');if(t)t.remove()}
// 가로 화면(태블릿·PC)에서는 소식에서도 옆 메뉴를 그대로 둔다. 메뉴를 그릴 때만 탭으로 쳐서 밀어넘기기에는 영향이 없다
const WIDE=matchMedia(LSQ);
const onNews=()=>/^(board|inbox)$/.test(CURR||'');
const onNewsW=()=>/^(board|inbox)(\/\d+)?$/.test(CURR||'');
{const f=updBk;updBk=function(){sync_();if(CURR!='wds')document.body.classList.remove('wdses');
 const side=WD_ON()&&WIDE.matches&&!!NICK&&onNewsW();if(side)TBR.push(CURR);try{f()}finally{if(side)TBR.pop()}}}
WIDE.addEventListener('change',()=>{if(WD_ON()&&NICK&&onNewsW())updBk()});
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
// 소식이 탭에서 빠졌어도 옆으로 밀면 다음 칩으로 넘어간다 (당겨서 새로고침은 app.js)
let SW=null;
document.addEventListener('touchstart',e=>{SW=null;if(!WD_ON()||!NICK||!onNews()||e.touches.length!==1||document.querySelector('.mdw,.bsw,.msx'))return;const t=e.touches[0];SW={x:t.clientX,y:t.clientY}},{passive:true});
document.addEventListener('touchend',e=>{if(!SW)return;const t=e.changedTouches[0],dx=t.clientX-SW.x,dy=t.clientY-SW.y;SW=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*2)return;
 const c=KCH.noti+(dx<0?1:-1);if(c<0||c>=kChips('noti').length)return;KCH.noti=c;TABF.noti()},{passive:true});
// 두 기기 기록 합치기
{const f=mergeR;mergeR=(a,b)=>{const o=f(a,b),w=C.merge(a&&a._wd,b&&b._wd);if(w)o._wd=w;return o}}
})();
