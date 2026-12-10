// 단어 학습 로직(화면 없음). 브라우저에서는 window.WDC, 검사에서는 require.
(()=>{
const TYPES=['hz2ko','py2ko','ko2hz','au2hz','au2ko','tone','build'];
const norm=p=>String(p).toLowerCase().replace(/[\s!?.,'’]/g,'');
const shuffle=(a,rng)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function list(voc,l,si){const r=[];voc.forEach(L=>{if(l&&L.l!=l)return;L.secs.forEach((s,i)=>{if(si!=null&&i!=si)return;s.w.forEach(([hz,py,ko],wi)=>r.push({id:L.l+'-'+i+'-'+wi,hz,py,ko,l:L.l,si:i,wi}))})});return r}

// ---- 성조 ----
const MARK={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
const plain=s=>[...s].map(c=>{const low=c.toLowerCase();for(const v in MARK)if(MARK[v].includes(low))return c==low?v:v.toUpperCase();return c}).join('');
// 성조 표시 위치: a·e가 있으면 거기, ou는 o, 그 밖에는 마지막 모음
function retone(syl,t){const p=plain(syl),low=p.toLowerCase();if(!t)return p;
 let i=low.search(/[ae]/);if(i<0)i=low.indexOf('ou');if(i<0)for(let k=low.length-1;k>=0;k--)if('iouü'.includes(low[k])){i=k;break}
 if(i<0)return p;const m=MARK[low[i]][t-1];return p.slice(0,i)+(p[i]==low[i]?m:m.toUpperCase())+p.slice(i+1)}

// 원래 병음의 띄어쓰기·문장부호는 두고 음절만 바꿔 끼운다
const rebuild=(py,syls,next)=>{let out='',rest=py;syls.forEach((s,i)=>{const at=rest.indexOf(s);if(at<0)return;out+=rest.slice(0,at)+next[i];rest=rest.slice(at+s.length)});return out+rest};

// 뜻이 겹쳐서 둘 다 정답이 될 수 있는 단어 묶음. 서로의 보기·짝으로 내지 않는다.
const CONFUSE=[['有点儿','(一)点儿'],['高兴','开心'],['不错','行'],['非常','太','真'],['努力','加油'],['想','愿意'],['打','弹'],['画','画儿']];
const close_=(a,b)=>CONFUSE.some(g=>g.includes(a.hz)&&g.includes(b.hz));
// 병음 음절. (yì)처럼 괄호가 있으면 뗀다
const syl=(split,py)=>split(py).map(s=>s.replace(/[()]/g,'')).filter(Boolean);

// ---- 보기 뽑기: 같은 과를 우선, 뜻·한자·소리가 같거나 뜻이 겹치는 단어는 제외 ----
function others(w,pool,n,rng,sameSound){
 const homo=sameSound?[]:pool.filter(x=>norm(x.py)==norm(w.py)).map(x=>x.ko); // 药 yào의 보기에 要 yào의 뜻이 나오지 않게
 const ok=o=>o.id!=w.id&&o.ko!=w.ko&&o.hz!=w.hz&&!close_(w,o)&&!homo.includes(o.ko)&&(sameSound||norm(o.py)!=norm(w.py));
 const near=shuffle(pool.filter(o=>o.l==w.l&&ok(o)),rng),far=shuffle(pool.filter(o=>o.l!=w.l&&ok(o)),rng),got=[];
 for(const o of near.concat(far)){if(got.some(g=>g.ko==o.ko||g.hz==o.hz||norm(g.py)==norm(o.py)))continue;got.push(o);if(got.length==n)break}
 return got}

function toneQ(w,rng,split){const syls=syl(split,w.py);if(!syls.length||syls.length>4)return null;
 const toneOf=s=>{for(const c of s.toLowerCase())for(const v in MARK){const i=MARK[v].indexOf(c);if(i>=0)return i+1}return 0};
 const base=syls.map(toneOf);if(base.every(t=>!t))return null; // 경성뿐인 단어는 성조 문제를 내지 않는다
 // 실제로도 맞는 읽기(不·一의 원래 성조, 3성+3성의 2성 발음)는 오답으로 내지 않는다
 const hz=[...w.hz].filter(c=>/\p{Script=Han}/u.test(c)),also=base.map((t,i)=>{const r=[];if(hz.length==syls.length){if(hz[i]=='不')r.push(4);if(hz[i]=='一')r.push(1)}if(t==3&&base[i+1]==3)r.push(2);return r});
 const alsoOK=next=>next.every((s,i)=>s==syls[i]||also[i].includes(toneOf(s)));
 const seen=new Set([w.py]),wrong=[];
 for(let k=0;k<200&&wrong.length<3;k++){const next=syls.map((s,i)=>base[i]&&rng()<.7?retone(s,1+Math.floor(rng()*4)):s),t=rebuild(w.py,syls,next);if(!alsoOK(next)&&!seen.has(t)){seen.add(t);wrong.push(t)}}
 if(wrong.length<3)return null;
 return {type:'tone',word:w,bare:rebuild(w.py,syls,syls.map(plain)),options:shuffle([{t:w.py,ok:true},...wrong.map(t=>({t,ok:false}))],rng)}}

function question(w,type,pool,rng,split){
 if(type=='tone')return toneQ(w,rng,split);
 if(type=='build'){const answer=syl(split,w.py);if(answer.length<2||answer.length>5)return null;
  const extra=shuffle([...new Set(pool.flatMap(o=>syl(split,o.py)))].filter(s=>!answer.includes(s)),rng).slice(0,answer.length>3?2:3);
  return {type,word:w,answer,tiles:shuffle(answer.concat(extra),rng)}}
 const wrong=others(w,pool,3,rng,type=='ko2hz');if(wrong.length<3)return null;
 const key=type=='ko2hz'||type=='au2hz'?'hz':'ko';
 return {type,word:w,options:shuffle([{t:w[key],ok:true,w},...wrong.map(o=>({t:o[key],ok:false,w:o}))],rng)}}

function matchQ(words,rng){const got=[];for(const w of shuffle(words,rng)){if(got.some(g=>g.ko==w.ko||g.hz==w.hz||close_(g,w)))continue;got.push(w);if(got.length==4)break}
 return got.length==4?{type:'match',pairs:got}:null}

// 시험지: 단어마다 한 문제(방식을 돌려 가며) + 중간에 짝 맞추기 한 번
function test(words,pool,rng,split){
 const order=shuffle(['hz2ko','au2hz','ko2hz','tone','au2ko','build','py2ko'],rng);
 const qs=shuffle(words,rng).map((w,i)=>{for(let k=0;k<order.length;k++){const q=question(w,order[(i+k)%order.length],pool,rng,split);if(q)return q}return null}).filter(Boolean);
 const m=matchQ(words,rng);if(m)qs.splice(Math.ceil(qs.length/2),0,m);return qs}

// ---- 기록: {언어:{'과-구간':{b:최고점, m:외운 단어 비트}}} ----
function merge(a,b){if(!a)return b;if(!b)return a;const o={};
 for(const src of [a,b])for(const lang in src){const L=o[lang]||(o[lang]={});for(const k in src[lang]){const x=src[lang][k],y=L[k];L[k]=y?{b:Math.max(x.b,y.b),m:x.m|y.m}:{b:x.b,m:x.m}}}
 return o}
function apply(wd,lang,results,opt){const o=merge({},wd||{})||{},L=o[lang]||(o[lang]={}),by={};
 results.forEach(r=>(by[r.word.l+'-'+r.word.si]=by[r.word.l+'-'+r.word.si]||[]).push(r));
 for(const k in by){const rs=by[k],cur=L[k]||{b:0,m:0};let m=cur.m;rs.forEach(r=>{if(r.first)m|=1<<r.word.wi});
  const pct=Math.round(rs.filter(r=>r.first).length/rs.length*100);L[k]={b:opt&&opt.partial?cur.b:Math.max(cur.b,pct),m}}
 return o}
const bits=m=>{let n=0;for(;m;m&=m-1)n++;return n};
const count=(wd,lang,prefix)=>Object.entries((wd&&wd[lang])||{}).reduce((a,[k,v])=>a+(!prefix||k.startsWith(prefix)?bits(v.m):0),0);
const stamp=rec=>!rec?'未':rec.b>=100?'很好':rec.b>=80?'不错':'加油';

const API={TYPES,list,retone,question,test,merge,apply,count,bits,stamp,shuffle};
if(typeof module!='undefined')module.exports=API;else window.WDC=API;
})();
