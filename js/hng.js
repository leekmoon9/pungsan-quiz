// ===== 한능검: 학년·선택과목과 상관없이 홈에 따로 있는 칸 =====
// 데이터는 처음 열 때 받는다(앱이 켜지는 속도에 영향이 없게). 과목 화면·필기·문제는 다른 과목과 같은 화면을 쓴다
// 단원 파일: data/hng/{대단원}{중단원}.js, 모의고사: data/hng/m.js. 내용을 고치면 HNG_V를 올린다
const HNG_V=2,HNG_U=['1','21','22','23','24','31','32','33','34','41','42','43','51','52','53','61','62','63','71','72','73','81','82','83','91','92','93'],HNG_FILES=[['data/hng.js'],[...HNG_U,'m'].map(x=>`data/hng/${x}.js`),['data/hng9.js']];
const hngOn=()=>HNG_OPEN||STAFF();
let HNGP=null;
const hngAdd=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s+'?v='+HNG_V;e.onload=ok;e.onerror=()=>{e.remove();no(new Error(s))};document.body.appendChild(e)});
function hngLoad(){if(HNGP)return HNGP;
 HNGP=HNG_FILES.reduce((p,L)=>p.then(()=>Promise.all(L.map(hngAdd))),Promise.resolve()).catch(e=>{HNGP=null;delete CUR[HNG];throw e});return HNGP}
const hngReady=r=>!!(CUR[HNG]&&CUR[HNG].ok)&&(!r||hngNeed(r).every(n=>HNGD.G[n]));
// 주소가 한능검 화면이면 true (예: subj/한능검, note/한능검/0/1, 풀던 문제)
function hngRoute(r){const [k,...x]=r.split('/');if(/^(subj|note|notes|prob|wrong|star|mock|sol|gc)$/.test(k))return x[0]===HNG;
 if(k!='quiz'&&k!='result')return false;if(SS)return !!(SS.meta&&SS.meta.subj===HNG);try{return JSON.parse(sessionStorage.getItem(KEY+'ss')).meta.subj===HNG}catch(e){return false}}
async function hngGo(r){r=r||'subj/'+HNG;if(!hngOn())return subjects();
 if(!hngReady(r)){const from=CURR;try{await hngLoad();await gcLoad(hngNeed(r))}catch(e){soonMsg('한능검을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');if(!CURR||CURR==='subjects')return;return subjects()}
  if(CURR!==from)return}
 r==='subj/'+HNG?subj(HNG):goR(r)}
// 80점 이상 1급, 70점 이상 2급, 60점 이상 3급
const hngLv=p=>p>=80?1:p>=70?2:p>=60?3:0;
const hngLvT=p=>{const v=hngLv(p);return v?`${v}급이에요!`:`3급까지 ${Math.ceil(60-p)}점 남았어요`};
// 홈 칸. 데이터를 받기 전에도 진행도를 보여 주려고 전체 문제 수를 적어 둔다(tools/check_hng.js가 맞는지 검사)
const HNG_N=1540;
function hngSec(){if(!hngOn())return '';let c=0;for(const k in R)if(/^hg\d\d[bx]\d/.test(k))c++;const p=Math.min(100,Math.round(c/HNG_N*100));
 return `<div class="n-hng"><h3>한능검</h3><button onclick="hngGo()" aria-label="한국사능력검정시험 심화 ${p}%">${cvI(HNG)}<span class="hn-t"><b>한국사능력검정시험 심화</b><span class="n-pr"><span class="n-bar"><i data-w="${p}" style="width:0"></i></span><em>${p}%</em></span></span>${NI(NP.ch,20,2.3)}</button></div>`}
// ===== 기출문제: 회차마다 풀기·해설, 문제지와 정답표 PDF 받기 (누구나) =====
// 문제는 data/hng/g{회차}.js, 자료 그림은 img/hng/{회차}/{번호}.webp, PDF는 pdf/hng/{회차}.pdf·a{회차}.pdf
// 회차를 더하려면 파일을 넣고 GCL 맨 앞에 번호를 적는다
const GCL=[81,80,79,78,77,76,75,74,73,72,71,70],GCQN=50,GCMIN=80;
const gcId=(n,i)=>`hgg${n}-${String(i).padStart(2,'0')}`,gcIds=n=>[...Array(GCQN)].map((_,i)=>gcId(n,i+1));
const gcDone=n=>gcIds(n).every(id=>R[id]),gcCnt=()=>GCL.filter(gcDone).length;
// 단원 번호(예: 32)의 첫 자리로 시대를 나눠 결과에 보여 준다
const GCT=['','선사 시대와 여러 나라','삼국과 남북국 시대','고려 시대','조선 전기','조선 후기','개항기','일제 강점기','현대','지역사·문화유산'];
const GCC={};
// 한 줄 = [단원, 배점, 발문, 선지, 정답, 해설, 선지별 해설]
const gcQ=n=>GCC[n]||(HNGD.G[n]?GCC[n]=HNGD.G[n].map(([u,pt,q,o,a,e,oe],i)=>Object.assign({id:gcId(n,i+1),t:'mc',ns:1,gc:n,pt,g:GCT[+u[0]],q:q+'\n\n[지도]',img:`img/hng/${n}/${String(i+1).padStart(2,'0')}.webp`,o,a,e},oe?{oe}:{})):[]);
const gcAll=()=>typeof HNGD=='object'?[].concat(...GCL.map(gcQ)):[];
const gcPts=n=>gcQ(n).reduce((a,q)=>a+(R[q.id]&&R[q.id].ok?q.pt:0),0);
const gcLoad=L=>Promise.all(L.filter(n=>!HNGD.G[n]).map(n=>hngAdd(`data/hng/g${n}.js`)));
const hngQ=id=>(/^hgg/.test(id)?gcQ(+id.slice(3,5)):MOCK[HNG]?mkAll(HNG):[]).find(q=>q.id==id)||null;
// 그 화면에 필요한 회차: 푼 기록이 있는 회차(목록), 별표한 회차, 풀던 문제의 회차
function hngNeed(r){const k=r.split('/')[0],S=new Set(),ad=id=>{const m=/^hgg(\d\d)-/.exec(id);if(m&&GCL.includes(+m[1]))S.add(+m[1])};
 for(const id in R._star||{})if(R._star[id]>0)ad(id);
 if(k=='gc'||k=='sol')Object.keys(R).forEach(ad);
 if((k=='quiz'||k=='result')&&!SS)try{JSON.parse(sessionStorage.getItem(KEY+'ss')).segs.forEach(x=>x.ids.forEach(ad))}catch(e){}
 return [...S]}
const gcSol=n=>GCL.includes(n)&&HNGD.G[n]?{qs:gcQ(n),t:`기출 제${n}회`,mk:1,gc:n}:null;
async function gcGo(n){try{await gcLoad([n])}catch(e){return soonMsg('기출문제를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')}
 const re=gcDone(n),ok=await askBox(re?`제${n}회를 다시 풀까요?`:`기출 제${n}회`,re?'다시 푼 결과는 통계에 반영되지 않아요.':`${GCQN}문항 · ${GCMIN}분 · 100점 만점<small class="mdn">실제로 나온 시험 문제예요. 그림을 누르면 커져요. 끝까지 다 푼 뒤에 한 번에 채점되고, 선지마다 해설이 나와요. 중간에 나가면 기록되지 않아요.</small>`,re?'다시 풀기':'시작');
 if(ok)startRun(HNG,[{label:`제${n}회`,qs:gcQ(n)}],Object.assign({title:HNG+' 기출',mock:1,gc:n,kind:'기출문제',min:GCMIN,t0:Date.now()},re?{practice:true}:{}))}
function gcWrong(n){const L=n?[n]:GCL;startWrong(HNG,L.map(x=>({label:`기출 제${x}회 오답`,qs:gcQ(x).filter(q=>R[q.id]&&!R[q.id].ok)})),{gc:n||1,title:HNG+' 기출 오답'})}
function gcPage(){const need=hngNeed('gc');if(!need.every(n=>HNGD.G[n]))return void gcLoad(need).then(gcPage,()=>soonMsg('기출문제를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'));
 const dn=GCL.filter(gcDone),pts=dn.map(gcPts),c=dn.length,wq=gcAll().filter(q=>R[q.id]&&!R[q.id].ok),uq=wq.filter(isUnf).length,nx=GCL.find(n=>!gcDone(n));
 const left=`<div class="n-l sb-l">${sbMini(HNG)}<div class="sb-big"><strong>${c}<i>/${GCL.length}</i></strong><span>회 완료</span></div><span class="n-bar sb-bar"><i data-w="${Math.round(c/GCL.length*100)}" style="width:0"></i></span>${sbNums([['평균 점수',c?Math.round(pts.reduce((a,b)=>a+b,0)/c)+'<i>점</i>':'-'],['최고 점수',c?Math.max(...pts)+'<i>점</i>':'-'],['남은 오답',uq+'<i>개</i>']])}${nx?`<button class="n-go" onclick="gcGo(${nx})"><span>제${nx}회 풀기</span>${NI(NP.ar,20,2.3)}</button>`:''}</div>`;
 const row=n=>{const d=gcDone(n),p=d?gcPts(n):0,lv=hngLv(p),dl=(f,t,nm)=>`<a class="gc-dl" href="pdf/hng/${f}.pdf" download="한능검_심화_제${n}회_${nm}.pdf" aria-label="제${n}회 ${nm} PDF 받기">${t}</a>`;
  return `<div class="sb-ur gc-r"><p>제${n}회${d?`<small>${p}점${lv?` · ${lv}급`:''}</small>`:''}</p>${dl(n,'문제지','문제지')}${dl('a'+n,'정답표','정답표')}<button${d?' class="sb-ok"':''} onclick="${d?`solPage(HNG,'g-${n}')`:`gcGo(${n})`}" aria-label="제${n}회 ${d?'해설 보기':'풀기'}">${d?'해설':'풀기'}</button></div>`};
 const h=sbSec('회차',GCL.map(row).join('')+'<p class="sb-foot">문제지와 정답표는 PDF로 받아져요.<br>문제 출처: 국사편찬위원회 한국사능력검정시험(심화). 해설은 풍산 학습에서 썼어요.</p>')
  +sbSec('오답노트',sbRow({on:uq?'gcWrong()':'',t:'기출문제 오답노트',s:wq.length?(uq?`남은 오답 ${uq}문제`:'오답을 모두 고쳤어요'):'아직 틀린 문제가 없어요',r:uq?`<strong class="sb-red">${uq}</strong>`:''}));
 show(nSub('기출문제',h,{cls:'sb-pg',left}));animBars()}
gcPage=H(gcPage,()=>'gc/'+HNG);
// 기출 그림은 눌러서 크게 본다
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('.qim');if(f&&/img\/hng\//.test((f.querySelector('img')||{}).src||''))f.classList.toggle('zm')});
