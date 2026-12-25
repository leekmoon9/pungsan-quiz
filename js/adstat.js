// 관리자 「통계」: 날짜별 이용, 과목별, 많이 틀린 문제를 한 화면에. 자료는 admLoad가 받아 둔 ADM을 그대로 쓴다
const AS={p:0,sk:'p',sd:-1,qk:'r',qd:-1,sub:'',op:'',D:null,src:null},AS_MIN=5,AS_P=[['전체',0],['30일',30],['7일',7]];
const asN=v=>Math.round(v).toLocaleString('ko-KR'),asSb=()=>SUBJ.flat().map(x=>x[0]).concat(CUR[HNG]?[HNG]:[]);
// 지금 앱에 있는 문제만 센다(없어진 문제의 기록은 뺀다)
function asIdx(){const m=new Map(),add=(q,n,at)=>{if(!m.has(q.id))m.set(q.id,{q,n,at,t:0,w:0})};
 asSb().forEach(n=>{CUR[n].forEach(U=>U.m.forEach(M=>{let b=0,x=0;M.q.forEach(q=>add(q,n,`${M.n} ${q.lv?`실전 ${++x}`:`기본 ${++b}`}번`))}));(MOCK[n]||[]).forEach((M,r)=>M.q.forEach((q,i)=>add(q,n,`모의고사 ${M.hd?M.n:mkLb(n,r)} ${i+1}번`)))});
 if(CUR[HNG])gcAll().forEach(q=>add(q,HNG,`기출 제${q.gc}회 ${+q.id.slice(-2)}번`));return m}
// 한능검은 처음 열 때만 받으므로, 푼 사람이 있을 때만 받아 둔다
async function asLoad(){if(AS.D&&AS.src===ADM)return;const g=new Set();let h=0;adPeople().forEach(r=>{for(const k in r.R||{})if(/^hg/.test(k)){h=1;const m=/^hgg(\d\d)-/.exec(k);if(m&&GCL.includes(+m[1]))g.add(+m[1])}});
 if(h)try{await hngLoad();await gcLoad([...g])}catch(e){soonMsg('한능검 기록은 불러오지 못해서 빼고 보여 드려요.')}
 AS.D=asCalc();AS.src=ADM;AS.op=''}
function asCalc(){const ix=asIdx(),P=adPeople(),S={},days={},G={};let solv=0,recs=0,wr=0;asSb().forEach(n=>S[n]={n,p:0,c:0,w:0});
 P.forEach(r=>{const X=r.R||{},T=X._t||{},hit=new Set(),gh=new Set();for(const k in T)if(T[k]>=60){const d=days[k]=days[k]||[0,0];d[0]++;d[1]+=T[k]}
  for(const id in X){if(id[0]=='_')continue;const x=X[id],o=ix.get(id);if(!o||!x||typeof x!='object')continue;const s=S[o.n],w=x.ok?0:1;o.t++;o.w+=w;s.c++;s.w+=w;recs++;wr+=w;hit.add(o.n);if(o.q.g){const a=G[o.n+'|'+o.q.g]=G[o.n+'|'+o.q.g]||{n:o.n,g:o.q.g,p:0,t:0,w:0};a.t++;a.w+=w;gh.add(a)}}
  if(hit.size)solv++;hit.forEach(n=>S[n].p++);gh.forEach(a=>a.p++)});
 return {join:P.length,solv,recs,wr,days,subs:Object.values(S),qs:[...ix.values()].filter(o=>o.t>=AS_MIN),ar:Object.values(G).filter(a=>a.p>=AS_MIN)}}
const asWr=(a,b)=>b.w/b.t-a.w/a.t||b.t-a.t;
const asRate=s=>s.c?Math.round((1-s.w/s.c)*100):-1;
function asDays(D){const ks=Object.keys(D.days).sort(),end=dkey();if(!ks.length)return [];let k=AS.p?dAdd(end,1-AS.p):ks[0];const o=[];for(let i=0;i<400&&k<=end;i++,k=dAdd(k,1))o.push([k,...(D.days[k]||[0,0])]);return o}
const asDt=k=>`${+k.slice(5,7)}월 ${+k.slice(8)}일`,asTm=s=>s>=36e3?asN(s/3600)+'시간':fmtT(s);
const asNice=v=>{const p=Math.pow(10,Math.floor(Math.log10(Math.max(1,v))));return [1,2,3,4,5,6,8,10].map(x=>x*p).find(x=>x>=v)};
function asChart(L,i,t,f,u){const V=L.map(x=>i==2?x[2]/3600:x[1]),mx=asNice(Math.max(1,...V)),pk=V.indexOf(Math.max(...V)),st=Math.max(1,Math.ceil(L.length/5));
 return `<figure class="as-ch"><figcaption><h4>${t}</h4><p data-r="${i}">${L.length?asRd(L[pk],i):''}</p></figcaption><div class="as-pl"><span class="as-y" style="bottom:100%">${mx}${u}</span><span class="as-y" style="bottom:50%">${mx/2}</span><div class="as-bs" role="img" aria-label="${t}, 가장 많은 날 ${L.length?asDt(L[pk][0])+' '+f(L[pk]):'없음'}">${V.map((v,k)=>`<i class="${k==pk?'on':''}" data-k="${k}"><b style="height:${v?Math.max(1.5,v/mx*100):0}%"></b></i>`).join('')}</div></div><div class="as-x">${L.map((x,k)=>k%st==0&&k<=L.length-st*.6?`<span style="left:${(k+.5)/L.length*100}%">${+x[0].slice(5,7)}/${+x[0].slice(8)}</span>`:'').join('')}</div></figure>`}
const asRd=(x,i)=>`${asDt(x[0])} <b>${i==2?asTm(x[2]):x[1]+'명'}</b>`;
const asTh=(t,k,w)=>{const c=AS[w+'k']==k;return `<th scope="col" aria-sort="${c?(AS[w+'d']<0?'descending':'ascending'):'none'}"><button class="${c?'on':''}" onclick="asSort('${w}','${k}')">${t}${NI(c&&AS[w+'d']>0?'<path d="M7 14.500l5-5 5 5"/>':'<path d="M7 9.500l5 5 5-5"/>',14,2.6)}</button></th>`};
const asBar=(v,r)=>`<span class="as-rt"><u${r?' class="r"':''}><i style="width:${v}%"></i></u><b>${v}%</b></span>`;
function asSubs(){const D=AS.D,f={n:s=>asSb().indexOf(s.n),p:s=>s.p,c:s=>s.c,r:asRate}[AS.sk];
 return `<table class="as-t as-ts"><thead><tr>${asTh('과목','n','s')}${asTh('푼 사람','p','s')}${asTh('푼 문제','c','s')}${asTh('정답률','r','s')}</tr></thead><tbody>${D.subs.slice().sort((a,b)=>(!a.c-!b.c)||(f(a)-f(b))*AS.sd||b.c-a.c).map(s=>`<tr class="${AS.sub==s.n?'on':''}${s.c?'':' no'}"><th scope="row">${s.c?`<button aria-pressed="${AS.sub==s.n}" onclick="asPick('${s.n}')"><span>${sNm(s.n)}</span>${NI(NP.ch,14,2.4)}</button>`:sNm(s.n)}</th><td>${s.c?s.p:'-'}</td><td>${s.c?asN(s.c):'-'}</td><td>${s.c?asBar(asRate(s)):'-'}</td></tr>`).join('')}</tbody></table>`}
function asQs(){const f={t:o=>o.t,w:o=>o.w,r:o=>o.w/o.t}[AS.qk],L=AS.D.qs.filter(o=>!AS.sub||o.n==AS.sub),n=L.length;
 return `<div class="as-qh"><h3>많이 틀린 문제</h3>${AS.sub?`<button class="as-fx" onclick="asPick('')">${sNm(AS.sub)}${NI('<path d="M7 7l10 10M17 7 7 17"/>',15,2.6)}</button>`:''}<small>${AS_MIN}명 이상 푼 ${asN(n)}문제 중</small></div>${L.length?`<table class="as-t as-tq"><thead><tr><th scope="col"><span>문제</span></th>${asTh('푼 사람','t','q')}${asTh('틀린 사람','w','q')}${asTh('오답률','r','q')}</tr></thead><tbody>${L.sort((a,b)=>(f(a)-f(b))*AS.qd||b.t-a.t).slice(0,50).map(o=>{const on=AS.op==o.q.id;return `<tr${on?' class="on"':''}><th scope="row"><button data-q="${o.q.id}" aria-expanded="${on}" onclick="asOpen('${o.q.id}')">${NI(NP.ch,16,2.4)}<span class="as-qp">${on?esc(o.at):esc(o.q.q.replace(/\s+/g,' ').slice(0,120))}</span><small>${AS.sub?'':sNm(o.n)+' · '}${esc(o.q.g||'')}</small></button></th><td>${o.t}</td><td>${o.w}</td><td>${asBar(Math.round(o.w/o.t*100),1)}</td></tr>${on?`<tr class="as-or"><td colspan="4">${asCard(o.q)}</td></tr>`:''}`}).join('')}</tbody></table>`:adNone(`${AS_MIN}명 이상 푼 문제가 아직 없어요.`)}`}
// 해설 화면과 같은 문제 카드. 보기는 섞지 않은 원래 순서로 보여 준다
function asCard(q){const S=SOL;SOL={qs:[q],get:()=>({}),pm:{[q.id]:(q.o||[]).map((_,i)=>i)}};try{return solCard(q,1)}finally{SOL=S}}
function asOpen(id){AS.op=AS.op==id?'':id;const e=document.getElementById('as-q');if(!e)return;const w=getComputedStyle(e).overflowY=='visible'?e.closest('.n-sh'):e,y=w.scrollTop;asPut('as-q',asQs());w.scrollTop=y;const b=document.querySelector(`#as-q [data-q="${id}"]`);if(!b)return;b.focus({preventScroll:true});
 // 위쪽 문제가 닫히면서 누른 문제가 화면 밖으로 밀려나면 다시 보이게 한다
 const top=LS()?w.getBoundingClientRect().top+74:80,d=b.getBoundingClientRect().top-top;if(d<0){if(LS())w.scrollTop+=d;else scTo(scY()+d)}}
function asTop(){const D=AS.D,L=AS.L=asDays(D),T=Object.values(D.days).reduce((a,x)=>a+x[1],0);
 return `<dl class="as-nm">${[['가입한 친구',asN(D.join),'명'],['문제 푼 친구',asN(D.solv),'명'],['공부한 시간',asN(T/3600),'시간'],['푼 문제',asN(D.recs),'개'],['1명당 푼 문제',D.solv?asN(D.recs/D.solv):0,'개'],['정답률',D.recs?Math.round((1-D.wr/D.recs)*100):0,'%']].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}<i>${x[2]}</i></dd></div>`).join('')}</dl><section class="as-dd"><header><h3>날짜별 이용</h3>${asSeg()}</header><div>${asChart(L,1,'이용한 사람',x=>x[1]+'명','명')}${asChart(L,2,'공부 시간',x=>asTm(x[2]),'시간')}</div></section>`}
const asSeg=()=>`<div class="ad-sort as-sg">${AS_P.map((x,i)=>`<button class="${AS.p==x[1]?'on':''}" aria-pressed="${AS.p==x[1]}" onclick="asPer(${x[1]},${i})">${x[0]}</button>`).join('')}</div>`;
function asPut(id,h){const e=document.getElementById(id);if(e)e.innerHTML=h}
function asPer(v,i){AS.p=v;asPut('as-top',asTop());asBind();const b=document.querySelectorAll('.as-sg button')[i];if(b)b.focus({preventScroll:true})}
function asSort(w,k){if(AS[w+'k']==k)AS[w+'d']*=-1;else{AS[w+'k']=k;AS[w+'d']=k=='n'?1:-1}asPut(w=='s'?'as-s':'as-q',w=='s'?asSubs():asQs())}
function asPick(n){AS.sub=AS.sub==n?'':n;AS.op='';asPut('as-s',asSubs());asPut('as-q',asQs());const q=document.getElementById('as-q');if(!q)return;q.scrollTop=0;if(n&&!LS())q.scrollIntoView({behavior:'smooth',block:'start'})}
// 막대를 가리키면(누르면) 두 그래프가 같은 날을 함께 보여 준다
function asBind(){document.querySelectorAll('.as-bs').forEach(e=>{const go=v=>{const r=e.getBoundingClientRect(),k=Math.max(0,Math.min(AS.L.length-1,Math.floor((v.clientX-r.left)/r.width*AS.L.length)));document.querySelectorAll('.as-bs i').forEach(b=>b.classList.toggle('on',b.dataset.k==k));document.querySelectorAll('.as-ch [data-r]').forEach(p=>p.innerHTML=asRd(AS.L[k],+p.dataset.r))};e.onpointermove=go;e.onpointerdown=go})}
let statPage=async function(){if(!OWNER)return admin();if(!(await adWait('통계','statPage()')))return;const r=CURR;await asLoad();if(CURR!==r)return;
 show(nSub('통계',`<div class="as-top" id="as-top">${asTop()}</div><div class="as-s" id="as-s">${asSubs()}</div><div class="as-q" id="as-q">${asQs()}</div>`,{cls:'ad-sub as-pg'}));asBind()};
statPage=H(statPage,()=>'admin/s');
