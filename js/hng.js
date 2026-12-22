// ===== 한능검: 학년·선택과목과 상관없이 홈에 따로 있는 칸 =====
// 데이터는 처음 열 때 받는다(앱이 켜지는 속도에 영향이 없게). 과목 화면·필기·문제는 다른 과목과 같은 화면을 쓴다
// 단원 파일: data/hng/{대단원}{중단원}.js. 내용을 고치면 HNG_V를 올린다
const HNG_V=2,HNG_U=['1','21','22','23','24','31','32','33','34','41','42','43','51','52','53','61','62','63','71','72','73','81','82','83','91','92','93'],HNG_FILES=[['data/hng.js'],HNG_U.map(x=>`data/hng/${x}.js`),['data/hng9.js']];
const hngOn=()=>HNG_OPEN||STAFF();
let HNGP=null;
function hngLoad(){if(HNGP)return HNGP;
 const add=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>{e.remove();no(new Error(s))};document.body.appendChild(e)});
 HNGP=HNG_FILES.reduce((p,L)=>p.then(()=>Promise.all(L.map(s=>add(s+'?v='+HNG_V)))),Promise.resolve()).catch(e=>{HNGP=null;delete CUR[HNG];throw e});return HNGP}
const hngReady=()=>!!(CUR[HNG]&&CUR[HNG].ok);
// 주소가 한능검 화면이면 true (예: subj/한능검, note/한능검/0/1, 풀던 문제)
function hngRoute(r){const [k,...x]=r.split('/');if(/^(subj|note|notes|prob|wrong|star|mock|sol)$/.test(k))return x[0]===HNG;
 if(k!='quiz'&&k!='result')return false;if(SS)return !!(SS.meta&&SS.meta.subj===HNG);try{return JSON.parse(sessionStorage.getItem(KEY+'ss')).meta.subj===HNG}catch(e){return false}}
async function hngGo(r){r=r||'subj/'+HNG;if(!hngOn())return subjects();
 if(!hngReady()){const from=CURR;try{await hngLoad()}catch(e){soonMsg('한능검을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');if(!CURR||CURR==='subjects')return;return subjects()}
  if(CURR!==from)return}
 r==='subj/'+HNG?subj(HNG):goR(r)}
// 80점 이상 1급, 70점 이상 2급, 60점 이상 3급
const hngLv=p=>p>=80?1:p>=70?2:p>=60?3:0;
const hngLvT=p=>{const v=hngLv(p);return v?`${v}급이에요!`:`3급까지 ${Math.ceil(60-p)}점 남았어요`};
// 홈 칸. 데이터를 받기 전에도 진행도를 보여 주려고 전체 문제 수를 적어 둔다(tools/check_hng.js가 맞는지 검사)
const HNG_N=840;
function hngSec(){if(!hngOn())return '';let c=0;for(const k in R)if(/^hg\d\d[bx]\d/.test(k))c++;const p=Math.min(100,Math.round(c/HNG_N*100));
 return `<div class="n-hng"><h3>한능검</h3><button onclick="hngGo()" aria-label="한국사능력검정시험 심화 ${p}%">${cvI(HNG)}<span class="hn-t"><b>한국사능력검정시험 심화</b><span class="n-pr"><span class="n-bar"><i data-w="${p}" style="width:0"></i></span><em>${p}%</em></span></span>${NI(NP.ch,20,2.3)}</button></div>`}
