// ===== 필기 화면: 1 쭉 내려 읽기 / 2 한 장씩 넘기기 / 3 교과서와 나란히 + 형광펜·빨간펜 =====
// app.js보다 먼저 불러온다(app.js가 noteView를 뒤로가기 기록에 등록하므로). app.js의 함수는 실행할 때만 쓴다.
let NBP={key:'',i:0,g:0},NCZ=false,NO=null,NOT=0;
const NIC={hl:'<path d="M9 14 15.500 4.500l4 2.800L13 16.500zM9 14l-2 4 1.800 1.300L13 16.500M4.500 20.500h15"/>',pen:'<path d="M4.500 19.500l1-4.200L16 4.800a1.800 1.800 0 0 1 2.500 0l.7.7a1.800 1.800 0 0 1 0 2.500L8.700 18.500z"/><path d="m14 7 3 3"/>',
 er:'<path d="M9 19.500 3.800 14.300a1.500 1.500 0 0 1 0-2.100l7.900-7.900a1.500 1.500 0 0 1 2.100 0l5.900 5.900a1.500 1.500 0 0 1 0 2.100L12.500 19.500zM8 8l7.700 7.700M12.500 19.500H20"/>',un:'<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',
 bk:'<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>',cz:'<path d="M4 4l16 16M9.500 5.700A9.800 9.800 0 0 1 12 5.400c5 0 8.300 4 9.500 6.600a13 13 0 0 1-3 3.900M6.300 7.500A13.500 13.500 0 0 0 2.500 12c1.200 2.600 4.500 6.600 9.500 6.600 1.600 0 3-.4 4.200-1M10 10a2.900 2.900 0 0 0 4 4"/>'};
const noNib=(c,w)=>`<svg viewBox="0 0 30 40" aria-hidden="true"><path fill="#fff" stroke="#c4c9d4" stroke-width="1.300" d="M7 40V${w?19:18}h16V40z"/>${w?`<path fill="#dfe3ea" d="M8.500 19 11 11h8l2.500 8z"/><path fill="${c}" d="M11 11V5l8-2.500V11z"/>`:`<path fill="#eef0f4" stroke="#c4c9d4" stroke-width="1.300" d="M7 18 13 6h4l6 12z"/><path fill="${c}" d="M12.400 7 15 1.500 17.600 7z"/>`}<path fill="${c}" d="M7 24h16v4H7z"/></svg>`;
const noPgN=(s,i)=>{const m=String(s).match(/(\d+)\.\w+$/);return m?+m[1]:i+1},noPgK=s=>String(s).split('/').pop();

const NBI=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
// 과목 색에서 흰 종이 위 글자로 쓸 수 있는 진한 색 만들기 (대비 6:1 이상)
const nbInk=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),mx=Math.max(...v),mn=Math.min(...v),d=mx-mn;let H=0,l=(mx+mn)/2;const S0=d?d/(1-Math.abs(2*l-1)):0;if(d)H=mx==v[0]?((v[1]-v[2])/d+6)%6:mx==v[1]?(v[2]-v[0])/d+2:(v[0]-v[1])/d+4;const s=Math.min(.5,S0);
 const rgb=l=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+H*2)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return [f(0),f(8),f(4)]},L=q=>q.map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)).reduce((t,x,i)=>t+x*[.2126,.7152,.0722][i],0);
 while(l>.12&&1.05/(L(rgb(l))+.05)<6)l-=.01;return '#'+rgb(l).map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
// ---------- 본문 나누기 ----------
// 번호 있는 제목마다 한 단락. 번호 없는 제목은 앞 단락의 소제목으로 묶고, 번호가 하나도 없으면 제목마다 한 단락. 첫 제목 앞의 글은 첫 단락에 붙임
// 반환: [{t 제목, no 번호, b:[[원래 블록 번호, 종류, html]]}] — 블록 번호는 형광펜·필기가 붙는 자리라서 바꾸면 안 된다
function nbSecs(b){const P=h=>{const m=String(h).match(/^\s*(?:(\d{1,2})[.)]?\s+|([①-⑳])\s*)(.+)$/);return m?[m[1]?+m[1]:m[2].charCodeAt(0)-9311,m[3]]:[0,String(h)]};
 const H=b.filter(x=>x[0]=='h').map(x=>P(x[1])[0]),any=H.some(x=>x),ns=H.filter(x=>x),inc=any&&ns.every((x,i)=>!i||x>ns[i-1]),S=[];let pre=[],c=null,q=0;
 b.forEach((x,i)=>{if(x[0]=='h'){const [no,t]=P(x[1]);if(no||!any||!c){q++;const N=any&&!no?'':String(inc?no:q);c={t,no:N,b:[...pre,[i,'h',`<h3 class="nh">${N?`<b>${N}</b>`:''}<span>${ntIn(t)}</span></h3>`]]};pre=[];S.push(c);return}c.b.push([i,'hs',`<h3 class="nh nhs"><span>${ntIn(t)}</span></h3>`]);return}
  const z=[i,x[0],ntBlock(x).replace('<span>★ 시험 포인트</span>','<span>시험 포인트</span>')];const L=noSplit(z,x);c?c.b.push(...L):pre.push(...L)});
 if(!S.length)S.push({t:'',no:'',b:pre});return S}
// 긴 표(영어 문장별 해석)는 몇 줄씩 나눠 책 쪽을 넘길 수 있게 함. 칸 너비는 글 길이로 정해 나눠도 줄이 맞음. 번호: 첫 묶음은 그대로, 다음부터 3000+블록*50+순서
function noSplit(z,x){const rl=r=>r.reduce((a,c)=>a+String(c||'').length,0)+14*r.length;if(x[0]!='tbl'||x[2].length<4||x[2].reduce((a,r)=>a+rl(r),0)<900)return [z];const n=x[1].length,W=x[1].map((h,c)=>Math.max(4,Math.min(26,x[2].reduce((a,r)=>a+String(r[c]||'').length,0)/x[2].length))),t=W.reduce((a,b)=>a+b,0),cg='<colgroup>'+W.map(w=>`<col style="width:${Math.round(w/t*100)}%">`).join('')+'</colgroup>',o=[];
 for(let i=0,p=0;i<x[2].length;p++){let e=i,L=0;while(e<x[2].length&&(e==i||L+rl(x[2][e])<=430))L+=rl(x[2][e++]);if(e==x[2].length-1)e++;o.push([p?3000+z[0]*50+p:z[0],p?'tbl k-tm':'tbl',ntBlock(['tbl',x[1],x[2].slice(i,e)]).replace(/<table class="ntb">/,'<table class="ntb fx">'+cg)]);i=e}return o}
const noBk=([i,k,h])=>`<div class="no-bk k-${k}" data-b="${i}">${h}</div>`;
const noVoc=v=>v.map((x,i)=>[1000+i,'v',`<div class="vcd"><div class="vch"><b>${esc(x[0])}</b><i>${esc(x[1])}</i></div><p class="vcm">${esc(x[2])}</p>${x[4]?`<p class="vcg"><em>지문</em>${esc(x[4])}</p>`:''}<p class="vcx"><em>예문</em>${esc(x[3])}</p></div>`]);
// '경제 3-2' + '경제 성장과 한국 경제'
function noName(n,U,M,ps){const nm=n.split('|').join(' '),t=String(ps?U.n:M.n),d=t.match(/^\s*(\d+-\d+)\s+(.+)$/),e=t.match(/^\s*(\d{1,2})[.)]?\s+(.+)$/),r=(String(U.n||'').match(/^\s*([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+(?:-\d+)?)/)||[])[1];
 return d?[nm+' '+d[1],d[2]]:e&&!ps?[nm+(r?' '+r+'-'+(+e[1]):' '+(+e[1])),e[2]]:[nm,t]}

// ---------- 화면 ----------
function noteView(n,u,k){u=+u;k=+k;const U=CUR[n]&&CUR[n][u],M=U&&U.m[k];if(!M||!NEWS(n))return subjects();
 if(noteOf(n,u,k)){R._ln=R._ln||{};R._ln[n]=[u,k];R._lw=n;save()}
 const o=noteOf(n,u,k)||(STAFF()?NOTE_DEMO:null);if(!o)return subj(n);
 const ps=PASSG(n),nx=nextNote(n,u,k),pg=o.pg&&o.pg.length?o.pg:null,pt=!pg&&o.pt&&o.pt.length?o.pt:null,S=nbSecs(o.b);if(o.v&&o.v.length)S.push({t:'어휘 정리',no:'',b:[[999,'h','<h3 class="nh"><span>어휘 정리</span></h3>'],...noVoc(o.v)]});
 const key=n+'/'+u+'-'+k,mode=nmNow()==3&&!pg&&!pt?1:nmNow(),[lab,ttl]=noName(n,U,M,ps),multi=S.length>1,czN=!o.demo&&/<mark>|class="ntr"/.test(S.map(s=>s.b.map(x=>x[2]).join('')).join(''));
 if(NBP.key!=key)NBP={key,i:0,g:0};if(NBP.i>=S.length)NBP.i=0;
 NO={n,u,k,key,o,S,mode,ps,pg,pt,pen:0,tool:'h',un:[],d:ndGet(key),demo:!!o.demo};noCut(NO.d,mode);
 const nav=multi?(mode==2?`<nav class="no-ix" aria-label="단락">${S.map((x,i)=>`<button data-i="${i}" onclick="noGo(${i})" aria-label="${escA(x.t)}">${x.no||(x.t=='어휘 정리'?'어휘':i+1)}</button>`).join('')}</nav>`
  :`<nav class="no-c" aria-label="단락">${S.map((x,i)=>`<button data-i="${i}" onclick="noGo(${i})">${x.no?`<b>${x.no}</b>`:''}<span>${ntIn(x.t)}</span></button>`).join('')}</nav>`):'';
 const src=pg||pt?`<button class="no-bt" onclick="tbOpen('${n}',${u},${k})">${NI(NIC.bk,21,2)}<span>${mode==3?'원문 크게':TBW(n)=='지문'?'지문 보기':'교과서 원문'}</span></button>`:'';
 const bar=`<div class="no-b" style="--k:${(src?1:0)+(czN?1:0)}">${src}${czN?`<button class="no-bt" id="czb" onclick="czTog()" aria-pressed="${NCZ}">${NI(NIC.cz,21,2)}<span>${NCZ?'빈칸 끄기':'빈칸 암기'}</span></button>`:''}${o.demo?'':`<button class="no-pb" onclick="noPen(1)" aria-label="직접 쓰기"><i class="pv">${NI(NIC.hl,25,2)}</i><i class="lv">${NI(NIC.pen,24,2)}<span>필기하기</span></i></button>`}</div>`;
 const foot=`<div class="no-ft ntf"><button class="n-go" onclick="socGo('${n}',${u},${ps?'undefined':k},{note:1})">${ps?'이 지문 문제 풀기':'문제 풀기'}</button>${!ps&&k==U.m.length-1&&!o.demo?`<button class="no-nx" onclick="endUnit('${n}',${u})">${uLab(U,u)} 학습 끝내기</button>`:nx?`<button class="no-nx" onclick="noteView('${n}',${nx[0]},${nx[1]})">${ps?'다음 지문':'다음 단원'}${NI(NP.ar,19,2.3)}</button>`:''}</div>`;
 const secs=S.map((x,i)=>`<section class="nbs" data-s="${i}">${x.b.map(noBk).join('')}</section>`).join(''),demo=o.demo?'<p class="prn">디자인 미리보기예요. 관리자에게만 보이고, 교과서를 받으면 실제 필기로 바뀌어요.</p>':'';
 const hd=(two)=>`<header class="no-h">${nBack()}<span class="no-lb">${esc(lab)}${two?` <b>${esc(ttl)}</b>`:''}</span>`;
 let h;
 if(mode==2)h=`<div class="n-pg n-sub no no2 n-fix">${hd(1)}${bar}</header>${nav}<div class="no-book nb" onclick="czTap(event)">${demo}<div class="no-src" hidden>${secs}${foot}</div></div>${noDock()}</div>`;
 else if(mode==3)h=`<div class="n-pg n-sub no no3 n-fix">${hd(1)}${pg?`<button class="no-pn" onclick="noPgM()" aria-haspopup="true"><span></span>${NI(NP.dn,16,2.4)}</button>`:''}${bar}</header><div class="no-tb"><div class="no-ts">${noSrc()}</div>${pg&&pg.length>1?`<div class="no-pgr"><button aria-label="앞쪽" onclick="noPg(-1)">${NI(NP.bk,20,2.4)}</button><b></b><button aria-label="다음 쪽" onclick="noPg(1)">${NI(NP.ch,20,2.4)}</button></div>`:''}</div><div class="no-pane"><div class="no-gr" aria-hidden="true"><i></i></div>${nav}<section class="n-sh"><div class="no-fx" data-w="520"><article class="nb" onclick="czTap(event)">${demo}${secs}</article>${foot}</div></section></div>${noDock()}</div>`;
 else h=`<div class="n-pg n-sub no no1"><div class="no-l">${hd(0)}</header><h1 class="no-tt">${esc(ttl)}</h1>${nav}${bar}</div><div class="n-bd"><section class="n-sh"><div class="no-fx" data-w="664"><article class="nb" onclick="czTap(event)">${demo}${secs}</article>${foot}</div></section></div>${noDock()}</div>`;
 show(h,'nt|'+n+'|'+u+'|'+k);const r=document.querySelector('.no');NO.r=r;NO.ls=LS();NO.H=r.querySelectorAll('.no-bk');NO.by={};NO.H.forEach(e=>NO.by[e.dataset.b]=e);
 if(!multi)r.classList.add('no-one');if(!src&&!czN)r.classList.add('no-nb');
 czSet();ndFix();noDraw();noLay();noBind(r);zmNote();noSpy();ntEnd(n,u,k);ndPull(key);
 try{document.fonts.ready.then(()=>NO&&NO.r===r&&noLay())}catch(e){}r.querySelectorAll('.nb img,.no-ts img').forEach(im=>{if(!im.complete)im.addEventListener('load',noLaySoon)})}
const noDock=()=>`<div class="no-d" role="toolbar" aria-label="필기 도구"><button class="tl rp" data-t="r" onclick="noTool('r')" aria-label="빨간펜">${noNib('#df2f28',0)}</button><button class="tl" data-t="h" onclick="noTool('h')" aria-label="형광펜">${noNib('#6fdcc0',1)}</button><button class="er" data-t="e" onclick="noTool('e')" aria-label="지우개">${NI(NIC.er,25,1.9)}</button><button class="un" onclick="noUndo()" aria-label="되돌리기">${NI(NIC.un,24,2)}</button><button class="dn" onclick="noPen(0)">완료</button></div>`;
const noSrc=()=>`<p class="no-cp">학습용으로만 보여 드리는 원문이에요. 캡처해서 퍼뜨리면 저작권법에 따라 처벌받을 수 있어요.</p>`+(NO.pg?NO.pg.map((s,i)=>`<figure class="no-pgi" data-p="${escA(noPgK(s))}" data-i="${i}"><img src="${esc(s)}" alt="교과서 ${noPgN(s,i)}쪽" loading="${i<2?'eager':'lazy'}" draggable="false"></figure>`).join(''):`<div class="no-fx no-pt" data-w="520"><div class="olx">${ptH(NO.pt)}</div></div>`);

// ---------- 자리 잡기 ----------
// 한 장씩에서 표 하나가 한 쪽보다 길면 72%까지 줄이고, 그래도 길면 그 쪽만 아래로 밀어 본다
// 가로: 글 너비를 늘 같은 값(data-w)으로 두고 화면에 맞춰 확대·축소만 한다. 그래야 줄이 똑같이 끊겨 빨간펜 필기가 제자리에 있다
function noLay(){if(!NO||!NO.r||!document.body.contains(NO.r))return;const W=LS();
 if(NO.pt&&NO.mode==3){let i=0;NO.r.querySelectorAll('.olx>*').forEach(e=>{if(!e.classList.contains('no-bk')){e.classList.add('no-bk');e.dataset.b=2000+i;NO.by[2000+i]=e}i++});if(!NO.ptd){NO.ptd=1;ndFix();noDraw()}}
 if(NO.mode==2)noPages(W);
 NO.r.querySelectorAll('.no-fx').forEach(f=>noFit(f,W));
 const t=NO.r.querySelector('.no-ts');if(t&&!t._x&&NO.pg&&!W&&t.scrollWidth>t.clientWidth+4){t._x=1;t.scrollLeft=(t.scrollWidth-t.clientWidth)*.12}
 noPgSync()}
function noFit(f,W){const p=f.parentElement,c=getComputedStyle(p),av=p.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),w=+f.dataset.w;
 if(!W||av<50){f.style.cssText='';return}let s=Math.min(1.4,av/w);f.style.width=w+'px';if(p.classList.contains('no-pg')&&p.offsetParent){const h=f.offsetHeight,H=p.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom);if(h*s>H)s=Math.max(H/h,s*.72);p.classList.toggle('lg',h*s>H+2)}f.style.transform=`scale(${s})`;f.style.transformOrigin='0 0';f.style.marginLeft=Math.max(0,(av-w*s)/2)+'px';f.style.marginBottom=(f.offsetHeight*(s-1))+'px'}
const noLaySoon=()=>{clearTimeout(NOT);NOT=setTimeout(noLay,120)};
addEventListener('resize',()=>{if(!NO||!NO.r||!document.body.contains(NO.r))return;if(LS()!==NO.ls){NO.ls=LS();if(NO.pen)noPen(0);noTool('h')}noLaySoon()});
// 한 장씩: 세로는 한 단락이 한 장, 가로는 높이에 맞춰 나눠 펼친 두 쪽에 담음 (단락은 늘 새 쪽에서 시작)
const NPW=490;
function noPages(W){const bk=NO.r.querySelector('.no-book'),B=NO.S.map((s,i)=>[...s.b.map(x=>NO.by[x[0]])]),ft=NO.r.querySelector('.no-ft');let P=[];
 const sig=W+'|'+bk.clientWidth+'|'+bk.clientHeight+'|'+(document.fonts?document.fonts.status:'')+[...bk.querySelectorAll('img')].filter(i=>i.complete).length;if(NO.sig==sig)return;NO.sig=sig;
 bk.querySelectorAll('.no-pg,.no-ms').forEach(e=>{e.querySelectorAll('.no-bk,.no-ft').forEach(x=>x.remove());e.remove()});
 if(!W)P=B.map((b,s)=>({s,b:s==B.length-1?[...b,ft]:b}));
 else{const ms=document.createElement('div');ms.className='no-ms';ms.style.width=NPW+'px';bk.append(ms);const pw=bk.clientWidth/2-82,sc=Math.min(1.4,pw/NPW),Hv=(bk.clientHeight-38-70)/sc,stick=e=>e.matches('.k-h,.k-hs,.k-h2');
  B.forEach((b,s)=>{const L=s==B.length-1?[...b,ft]:b;ms.replaceChildren(...L);const T=L.map(e=>e.offsetTop),E=L.map(e=>e.offsetTop+e.offsetHeight);let i=0;
   while(i<L.length){const a=i;while(i<L.length&&(i==a||E[i]-T[a]<=Hv))i++;while(i<L.length&&i-a>1&&stick(L[i-1]))i--;P.push({s,b:L.slice(a,i)})}});ms.remove()}
 NO.P=P;P.forEach((p,i)=>{const d=document.createElement('div');d.className='no-pg'+(i%2?' rt':' lt');d.dataset.g=i;const f=document.createElement('div');f.className='no-fx';f.dataset.w=NPW;f.append(...p.b);d.append(f);
  if(P.length>1){const nv=document.createElement('div');nv.className='no-pv';nv.innerHTML=W?(i%2?`<button onclick="noTurn(1)" ${i>=P.length-1?'disabled':''} aria-label="다음 장">${i+1}${NI(NP.ch,22,2.3)}</button>`:`<button onclick="noTurn(-1)" ${i?'':'disabled'} aria-label="앞 장">${NI(NP.bk,22,2.3)}${i+1}</button>`):`${i?`<button onclick="noTurn(-1)">${NI(NP.bk,20,2.3)}이전</button>`:'<i></i>'}${i<P.length-1?`<button onclick="noTurn(1)">다음${NI(NP.ch,20,2.3)}</button>`:''}`;d.append(nv)}bk.append(d)});
 NO.r.classList.toggle('odd',!!W&&P.length%2==1);
 let g=NBP.g||0;if(!P[g]||P[g].s!=NBP.i)g=Math.max(0,P.findIndex(p=>p.s==NBP.i));noShow(g)}
function noShow(g,dir){const W=LS();if(W)g-=g%2;NBP.g=g;const on=[];NO.r.querySelectorAll('.no-pg').forEach((e,i)=>{const v=i==g||W&&i==g+1;e.hidden=!v;if(v){on.push(NO.P[i].s);if(dir){e.scrollTop=0;if(!RDM())e.animate([{opacity:.25,transform:`translateX(${dir*22}px)`},{opacity:1,transform:'none'}],{duration:200,easing:'cubic-bezier(.23,1,.32,1)'})}}});
 NBP.i=on[0];if(W)NO.r.querySelectorAll('.no-pg:not([hidden]) .no-fx').forEach(f=>noFit(f,true));NO.r.querySelectorAll('.no-ix button').forEach((b,i)=>{b.classList.toggle('on',on.includes(i));if(on.includes(i))b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});czBar()}
function noTurn(d){if(!NO||NO.mode!=2)return;const st=LS()?2:1,g=NBP.g+d*st;if(g<0||g>=NO.P.length)return;noShow(g,d)}
addEventListener('keydown',e=>{if(!NO||NO.mode!=2||!NO.r||!document.body.contains(NO.r)||document.querySelector('.mdw,.tbv')||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='ArrowRight')noTurn(1);else if(e.key=='ArrowLeft')noTurn(-1)});
const noScr=()=>NO.mode==3||LS()?NO.r.querySelector('.n-sh'):null;
function noGo(i){if(NO.mode==2){const g=NO.P.findIndex(p=>p.s==i),d=g-NBP.g;if(!(LS()&&(d==1&&NBP.g%2==0))&&d)noShow(g,Math.sign(d));return}
 const e=NO.r.querySelectorAll('.nbs')[i],s=noScr(),sm=RDM()?'auto':'smooth';if(s){s.scrollTo({top:i?s.scrollTop+e.getBoundingClientRect().top-s.getBoundingClientRect().top-22:0,behavior:sm});return}
 const c=NO.r.querySelector('.no-c');window.scrollTo({top:i?scrollY+e.getBoundingClientRect().top-(c?c.getBoundingClientRect().height:0)-68:0,behavior:sm})}
// 지금 읽는 단락 표시
function noSpy(){if(!NO||NO.mode==2||!NO.r||!document.body.contains(NO.r))return;const s=noScr(),top=s?s.getBoundingClientRect().top+90:180;let k=0;const L=NO.r.querySelectorAll('.nbs');L.forEach((e,i)=>{if(e.getBoundingClientRect().top<=top)k=i});
 if(s?s.scrollTop+s.clientHeight>=s.scrollHeight-4&&s.scrollTop>4:innerHeight+scrollY>=document.documentElement.scrollHeight-4&&scrollY>4)k=L.length-1;
 if(!s)NO.r.classList.toggle('sc',scrollY>70);const c=NO.r.querySelector('.no-c');if(!c||NO.sp===k)return;NO.sp=k;[...c.children].forEach((b,j)=>{b.classList.toggle('on',j==k);if(j==k){b.setAttribute('aria-current','true');const lr=c.scrollWidth>c.clientWidth+2;c.scrollTo(lr?{left:b.offsetLeft-18,behavior:RDM()?'auto':'smooth'}:{top:b.offsetTop-c.clientHeight/2+28})}else b.removeAttribute('aria-current')})}
let NSF=0;document.addEventListener('scroll',e=>{if(!NO||!NO.r||NSF)return;NSF=requestAnimationFrame(()=>{NSF=0;if(!NO||!NO.r)return;if(e.target.classList&&e.target.classList.contains('no-ts'))noPgSync();else noSpy()})},{passive:true,capture:true});

// ---------- 3번: 교과서 쪽 ----------
const noFigs=()=>[...NO.r.querySelectorAll('.no-pgi')];
function noPgAt(){const t=NO.r.querySelector('.no-ts');if(!t)return 0;const y=t.getBoundingClientRect().top+t.clientHeight*.4;let k=0;noFigs().forEach((f,i)=>{if(f.getBoundingClientRect().top<=y)k=i});return k}
function noPgSync(){if(!NO||NO.mode!=3||!NO.pg)return;const i=noPgAt(),t=noPgN(NO.pg[i],i)+'쪽';NO.r.querySelectorAll('.no-pn span,.no-pgr b').forEach(e=>{if(e.textContent!=t)e.textContent=t});const b=NO.r.querySelectorAll('.no-pgr button');if(b[0]){b[0].disabled=!i;b[1].disabled=i==NO.pg.length-1}}
function noPgTo(i){const t=NO.r.querySelector('.no-ts'),f=noFigs()[i];if(f)t.scrollTo({top:t.scrollTop+f.getBoundingClientRect().top-t.getBoundingClientRect().top,left:t.scrollLeft,behavior:'auto'});noPgSync()}
function noPg(d){const i=noPgAt()+d;if(i>=0&&i<NO.pg.length)noPgTo(i)}
function noPgM(){const o=document.querySelector('.no-pm');if(o)return o.remove();const c=noPgAt(),m=document.createElement('div');m.className='no-pm';m.innerHTML=NO.pg.map((s,i)=>`<button class="${i==c?'on':''}" data-i="${i}">${noPgN(s,i)}쪽</button>`).join('');NO.r.append(m);
 const cl=e=>{const b=e.target.closest&&e.target.closest('.no-pm button');if(b)noPgTo(+b.dataset.i);if(!b&&e.target.closest&&e.target.closest('.no-pm'))return;m.remove();document.removeEventListener('click',cl,true);if(!b&&e.target.closest&&e.target.closest('.no-pn')){e.stopPropagation();e.preventDefault()}};setTimeout(()=>document.addEventListener('click',cl,true))}

// ---------- 저장: 이 기기에 바로, 서버에는 잠깐 뒤에 ----------
// 다 지운 필기도 빈 채로 올린다(서버가 null이면 '모름'이라 이 기기 것을 지우지 않는다)
// {h:[[블록,시작,끝,글]], i:[[블록,굵기,획]], g:{쪽파일:[[1빨강|0형광,굵기,획]]}, m:빨간펜을 쓴 보기 방식, u:시각, q:아직 못 올림}
const NDC={};let NDT={},NDW=0;const ndL=k=>'nt:'+NICK+':'+k,ndA=()=>({p_nick:NICK,p_pin:PIN||'',p_key:SUBMODE?SK():ADMINMODE?AK():''});
const ndE=()=>({h:[],i:[],g:{},m:0,u:0}),ndOk=d=>d&&Array.isArray(d.h)&&Array.isArray(d.i)?Object.assign(ndE(),d):null;
function ndGet(k){const c=NICK+':'+k;if(NDC[c])return NDC[c];let d=null;try{d=ndOk(JSON.parse(ls(ndL(k))||'null'))}catch(e){}return NDC[c]=d||ndE()}
const ndN=d=>d.i.length+Object.values(d.g).reduce((a,x)=>a+x.filter(s=>s[0]).length,0),ndMt=d=>!d.h.length&&!d.i.length&&!Object.values(d.g).some(x=>x.length);
function ndLs(k){const d=ndGet(k);ls(ndL(k),ndMt(d)&&!d.q?null:JSON.stringify(d))}
function ndPut(k){const d=ndGet(k);d.u=Date.now();d.q=1;ndLs(k);clearTimeout(NDT[k]);NDT[k]=setTimeout(()=>ndPush(k),1500)}
async function ndPush(k){clearTimeout(NDT[k]);delete NDT[k];const d=ndGet(k),u=d.u,who=NICK;if(!d.q||!DB||!NICK)return;try{const {data,error}=await DB.rpc('pad_save',Object.assign(ndA(),{p_qid:'nt:'+k,p_data:{h:d.h,i:d.i,g:d.g,m:d.m,u:d.u}}));if(error||NICK!==who)return;
  if(data===true){if(d.u===u){delete d.q;ndLs(k)}}else if(data===false&&!NDW&&JSON.stringify(d).length>250000){NDW=1;soonMsg('이 단원 필기가 너무 많아서 이 기기에만 저장돼요.')}}catch(e){}}
async function ndPull(k){const d=ndGet(k),who=NICK;if(!DB||!NICK)return;if(d.q&&!NDT[k])NDT[k]=setTimeout(()=>ndPush(k),400);try{const {data,error}=await DB.rpc('pad_get',Object.assign(ndA(),{p_qid:'nt:'+k}));if(error||NICK!==who||d.q)return;const s=ndOk(data);
  if(!s||s.u<=d.u)return;Object.keys(d).forEach(x=>delete d[x]);Object.assign(d,s);ndLs(k);
  if(NO&&NO.key==k&&NO.r&&document.body.contains(NO.r)){if(noCut(d,NO.mode))ndPut(k);NO.un=[];ndFix();noDraw()}}catch(e){}}
// 다른 보기 방식에서 쓴 빨간펜은 자리가 맞지 않으므로 지움
function noCut(d,m){if(!ndN(d)||d.m===m)return false;ndCut(d);return true}
function ndCut(d){d.i=[];for(const p in d.g){d.g[p]=d.g[p].filter(s=>!s[0]);if(!d.g[p].length)delete d.g[p]}d.m=0}
function ndCnt(){const c=ndN(NO.d),o=(R._ni&&R._ni[NO.key])||0;if(c==o)return;R._ni=R._ni||{};if(c)R._ni[NO.key]=c;else delete R._ni[NO.key];save()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)Object.keys(NDT).forEach(ndPush)});addEventListener('online',()=>{if(NO)ndPush(NO.key)});
// 보기 방식 바꾸기: 형광펜은 남기고 빨간펜은 지움 (먼저 물어봄). 바꿨으면 true
async function nmSet(v){v=+v;if(v==nmNow())return true;const L=Object.entries(R._ni||{}).filter(x=>x[1]>0),c=L.reduce((a,x)=>a+x[1],0);
 if(c&&!await new Promise(res=>{const w=document.createElement('div');w.className='mdw';w.innerHTML=`<div class="mdc no-wn"><h3>필기가 지워져요</h3><p>빨간펜으로 쓴 필기 <b>${c}곳</b>이 모두 사라져요. 형광펜은 그대로 남아요.</p><div class="row" style="margin:0"><button class="b g" data-v="0">취소</button><button class="b rd" data-v="1">지우고 바꾸기</button></div></div>`;w.onclick=e=>{const x=e.target.dataset&&e.target.dataset.v;if(x===undefined&&e.target!==w)return;w.remove();res(x==='1')};document.body.appendChild(w)}))return false;
 L.forEach(([k])=>{const d=ndGet(k);if(ndN(d)){ndCut(d);ndPut(k)}});R._ni={};R._nm=v;save();return true}

// ---------- 그리기 ----------
// 필기 내용이 나중에 고쳐지면 글자 위치가 밀리므로, 저장해 둔 글을 찾아 다시 맞춤
function ndFix(){const T=b=>NO.by[b]?NO.by[b].textContent:null;NO.hx=NO.d.h.filter(h=>{const [b,s,e,t]=h,x=T(b);if(x!=null&&x.slice(s,e).slice(0,60)===t)return true;if(b>=2000&&x==null)return false;if(!t||t.length<4)return false;
  const L=[b,...Object.keys(NO.by)];for(const c of L){const y=T(c),i=y==null?-1:y.indexOf(t);if(i>=0){h[0]=+c;h[1]=i;h[2]=Math.min(y.length,i+(e-s));return true}}return false})}
function noDraw(){const B=new Set(NO.d.h.map(h=>h[0]));for(const b in NO.by){if(B.has(+b)||NO.by[b].querySelector('.no-hl'))noHl(+b)}noInk()}
function noHl(b,ex){const el=NO.by[b];if(!el)return;el.querySelectorAll('.no-hl').forEach(x=>{const p=x.parentNode;while(x.firstChild)p.insertBefore(x.firstChild,x);x.remove();p.normalize()});
 const L=NO.d.h.filter(h=>h[0]==b).map(h=>[h[1],h[2]]);if(ex)L.push(ex);if(!L.length)return;const w=document.createTreeWalker(el,4),N=[];let o=0,t;while(t=w.nextNode()){N.push([t,o]);o+=t.length}
 for(const [t0,a] of N){if(t0.parentElement.closest('svg'))continue;const z=a+t0.length;let cs=L.map(([s,e])=>[Math.max(s,a)-a,Math.min(e,z)-a]).filter(x=>x[1]>x[0]).sort((x,y)=>x[0]-y[0]),m=[];cs.forEach(c=>{const l=m[m.length-1];if(l&&c[0]<=l[1])l[1]=Math.max(l[1],c[1]);else m.push(c)});
  for(let i=m.length-1;i>=0;i--){const [s,e]=m[i],h=t0.splitText(s);if(e-s<h.length)h.splitText(e-s);if(!h.data.trim())continue;const sp=document.createElement('span');sp.className='no-hl';h.parentNode.insertBefore(sp,h);sp.append(h)}}}
const noDec=s=>{const v=s.split(' ').map(Number),p=[v[0]/2,v[1]/2];for(let i=2;i<v.length;i+=2)p.push(p[i-2]+v[i]/2,p[i-1]+v[i+1]/2);return p},noEnc=p=>{const q=p.map(x=>Math.round(x*2)),o=[q[0],q[1]];for(let i=2;i<q.length;i+=2)o.push(q[i]-q[i-2],q[i+1]-q[i-1]);return o.join(' ')};
const noPath=p=>{const r=x=>Math.round(x*10)/10;if(p.length<5)return `M${r(p[0])} ${r(p[1])}L${r(p[2]===undefined?p[0]+.1:p[2])} ${r(p[3]===undefined?p[1]:p[3])}`;let d=`M${r(p[0])} ${r(p[1])}`;for(let i=2;i<p.length-2;i+=2)d+=`Q${r(p[i])} ${r(p[i+1])} ${r((p[i]+p[i+2])/2)} ${r((p[i+1]+p[i+3])/2)}`;return d+`L${r(p[p.length-2])} ${r(p[p.length-1])}`};
// 획을 줄여 저장(모양은 그대로): 직선에 가까운 점을 뺌
function noThin(p,t){const n=p.length/2;if(n<3)return p;const K=new Uint8Array(n);K[0]=K[n-1]=1;const st=[[0,n-1]];while(st.length){const [a,b]=st.pop(),x=p[a*2],y=p[a*2+1],dx=p[b*2]-x,dy=p[b*2+1]-y,l=Math.hypot(dx,dy)||1e-6;let m=t,k=-1;for(let i=a+1;i<b;i++){const d=Math.hypot(dx,dy)<1e-3?Math.hypot(p[i*2]-x,p[i*2+1]-y):Math.abs(dy*(p[i*2]-x)-dx*(p[i*2+1]-y))/l;if(d>m){m=d;k=i}}if(k>0){K[k]=1;st.push([a,k],[k,b])}}const o=[];for(let i=0;i<n;i++)if(K[i])o.push(p[i*2],p[i*2+1]);return o}
const SVN='http://www.w3.org/2000/svg';
function noSvg(el,pg){let s=[...el.children].find(x=>x.classList.contains('no-ik'));if(!s){s=document.createElementNS(SVN,'svg');s.setAttribute('class','no-ik'+(pg?' pg':''));if(pg)s.setAttribute('viewBox','0 0 1000 1000');el.append(s)}return s}
function noPth(s,c,w,d,id){const p=document.createElementNS(SVN,'path');p.setAttribute('class',c?'r':'h');p.setAttribute('stroke-width',w);p.setAttribute('d',d);if(id!=null)p.dataset.i=id;s.append(p);return p}
function noInk(){NO.r.querySelectorAll('.no-ik').forEach(e=>e.remove());NO.d.i.forEach((s,i)=>{const e=NO.by[s[0]];if(e)noPth(noSvg(e),1,s[1],noPath(noDec(s[2])),i)});
 const G=NO.d.g;for(const p in G)noFigs().filter(f=>f.dataset.p==p).forEach(f=>{const s=noSvg(f,1);G[p].forEach((x,i)=>noPth(s,x[0],x[1],noPath(noDec(x[2])),i))})}
// 원문 크게 보기에도 내가 표시한 것을 겹쳐 보여 줌
function noOver(w,n,u,k){const d=ndGet(n+'/'+u+'-'+k);w.querySelectorAll('figure img').forEach(im=>{const g=d.g[noPgK(im.getAttribute('src'))];if(!g||!g.length)return;const f=document.createElement('span');f.className='no-ov';im.before(f);f.append(im);const s=noSvg(f,1);g.forEach(x=>noPth(s,x[0],x[1],noPath(noDec(x[2]))))})}

// ---------- 칸별 확대: 교과서와 필기를 따로 키움 (한 장씩 넘기기는 화면 전체 확대 그대로) ----------
// 글자 크기는 두고 그림처럼 키운다(transform). 줄이 다시 끊기지 않아 형광펜·빨간펜이 제자리에 남는다
// el 손가락을 받는 칸 / inner 키우는 것 / wrap 커진 만큼 자리를 잡는 감싸개 / pages 교과서 이미지(두 방향 모두 el 이 스크롤) / v 글의 세로 스크롤(null 이면 창)
const ZMAX=2.5;let ZB=[];
function zmAdd(el,inner,o){if(!el||!inner)return;const wrap=document.createElement('div');wrap.className='zmw';inner.before(wrap);wrap.append(inner);
 const b={el,inner,wrap,z:1,w:0,sw:0,cw:el.clientWidth,pages:!!o.pages,v:o.v||(()=>el),host:o.host,at:o.at};ZB=ZB.filter(x=>x.el.isConnected);ZB.push(b);
 if(window.ResizeObserver)new ResizeObserver(()=>{if(b.z>1)zmSet(b,b.z)}).observe(inner);
 let g=null,ids=new Set();
 // 닿을 때의 번호로 따라감: 형광펜을 다시 그리면 손가락이 닿았던 조각이 화면에서 빠지기 때문
 const pts=e=>{if(e.type=='touchstart'){const live=new Set([...e.touches].map(t=>t.identifier));ids=new Set([...ids].filter(i=>live.has(i)));[...e.changedTouches].forEach(t=>ids.add(t.identifier))}const T=[...e.touches].filter(t=>ids.has(t.identifier));return T.some(t=>t.touchType=='stylus')?[]:T};
 const busy=()=>NO&&NO.pen&&el.closest('.no')&&(NO.g||Date.now()-(NO.penT||0)<350);
 const two=T=>[Math.hypot(T[0].clientX-T[1].clientX,T[0].clientY-T[1].clientY)||1,(T[0].clientX+T[1].clientX)/2,(T[0].clientY+T[1].clientY)/2];
 el.addEventListener('touchstart',e=>{const T=pts(e);if(T.length!=2||busy()){g=null;return}if(e.cancelable)e.preventDefault();const [d,x,y]=two(T);g={d,x,y,z:b.z,live:0,a:zmAt(b,x,y)}},{passive:false});
 el.addEventListener('touchmove',e=>{if(!g||!e.cancelable)return;const T=pts(e);if(T.length<2)return;e.preventDefault();const [d,x,y]=two(T);
  // 두 손가락으로 밀기만 할 때 배율이 흔들리지 않게, 간격이 어느 정도 달라져야 확대를 시작
  if(!g.live&&Math.abs(d-g.d)>14){g.live=1;g.d+=d>g.d?14:-14;g.z=b.z}
  const k=NO&&NO.pen&&el.closest('.no')?.5:1;zmSet(b,g.live?g.z*d/g.d:b.z);zmTo(b,g.a,g.x+(x-g.x)*k,g.y+(y-g.y)*k)},{passive:false});
 const end=e=>{if(pts(e).length<2)g=null};el.addEventListener('touchend',end,{passive:true});el.addEventListener('touchcancel',end,{passive:true});
 el.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();const a=zmAt(b,e.clientX,e.clientY);zmSet(b,b.z*Math.exp(-Math.max(-40,Math.min(40,e.deltaY))*.008),1);zmTo(b,a,e.clientX,e.clientY)},{passive:false})}
// 손가락 아래가 어디인지(그 조각 안의 비율) 기억해 두었다가, 키운 뒤 같은 곳이 손가락 아래에 오게 스크롤
function zmAt(b,x,y){let e=b.inner;if(b.pages){let m=1e9;b.inner.querySelectorAll('figure').forEach(f=>{const r=f.getBoundingClientRect(),d=(y<r.top?r.top-y:y>r.bottom?y-r.bottom:0)*3+(x<r.left?r.left-x:x>r.right?x-r.right:0);if(d<m){m=d;e=f}})}
 const r=e.getBoundingClientRect();return {e,u:(x-r.left)/(r.width||1),v:(y-r.top)/(r.height||1)}}
function zmTo(b,a,x,y){const r=a.e.getBoundingClientRect(),dx=r.left+a.u*r.width-x,dy=r.top+a.v*r.height-y,h=b.pages?b.el:b.wrap,v=b.pages?b.el:b.v(),f=h.offsetWidth?h.getBoundingClientRect().width/h.offsetWidth:1;
 h.scrollLeft+=dx/(f||1);if(v)v.scrollTop+=dy;else scrollBy(0,dy)}
// free: 휠처럼 조금씩 바뀌는 값은 처음 크기 근처에 붙이지 않음
function zmSet(b,z,free){z=Math.max(1,Math.min(ZMAX,z));if(z<(free?1.005:1.06))z=1;const {inner:I,wrap:W}=b;
 if(z==1){W.style.cssText='';I.style.cssText='';b.w=0}
 else{if(!b.w){b.w=I.offsetWidth;b.sw=Math.max(I.scrollWidth,b.w)}
  I.style.cssText=`display:flow-root;width:${b.w}px;transform:scale(${z});transform-origin:0 0`;
  W.style.height=I.offsetHeight*z+'px';
  if(b.pages){W.style.width=b.sw*z+'px';W.style.overflow='hidden'}else{W.style.overflowX='auto';W.style.overflowY='hidden'}}
 b.z=z;b.el.classList.toggle('zmon',z>1);const f=W.closest('.no-fx');if(f)noFit(f,LS());zmBtn(b)}
function zmBtn(b){if(b.z==1){if(b.btn)b.btn.remove();b.btn=null;return}
 if(!b.btn){b.btn=document.createElement('button');b.btn.className='zmb '+b.at;b.btn.onclick=()=>{const v=b.pages?b.el:b.v(),r=(v||b.el).getBoundingClientRect(),x=r.left+r.width/2,y=v?r.top+r.height/2:innerHeight/2,a=zmAt(b,x,y);zmSet(b,1);zmTo(b,a,x,y);b.wrap.scrollLeft=0};b.host.append(b.btn)}
 if(b.at=='zm-n')b.btn.style.top=b.el.offsetTop+6+'px';
 b.btn.textContent=`${b.z.toFixed(1)}배 · 원래대로`}
function zmNote(){const r=NO.r;if(NO.mode==2)return;const sh=r.querySelector('.n-sh'),a=sh.querySelector('article.nb');
 zmAdd(sh,a,{v:noScr,host:NO.mode==3?r.querySelector('.no-pane'):r,at:NO.mode==3?'zm-n':'zm-1'});
 if(NO.mode!=3)return;const ts=r.querySelector('.no-ts'),host=r.querySelector('.no-tb');
 if(NO.pg){const d=document.createElement('div');d.append(...ts.querySelectorAll(':scope>.no-pgi'));ts.append(d);zmAdd(ts,d,{pages:1,host,at:'zm-t'})}
 else zmAdd(ts,ts.querySelector('.olx'),{host,at:'zm-t'})}
// '원문 크게' 화면: 필기 화면에서 전체 확대를 막았으므로 여기서도 직접 키움
function zmTbv(w){if(!document.body.classList.contains('nzl'))return;const s=w.querySelector('.tbs'),x=s.querySelector('.olx');let d=x;
 if(!d){d=document.createElement('div');d.append(...s.children);s.append(d)}
 zmAdd(s,d,{pages:!x,host:w,at:'zm-v'});const b=ZB[ZB.length-1];w.querySelector('.tbz').addEventListener('click',()=>zmSet(b,1))}
// 화면을 돌리거나 칸 너비가 바뀌면 원래 크기로 (옛 너비로 잡아 둔 줄이 남지 않게)
addEventListener('resize',()=>{ZB=ZB.filter(b=>b.el.isConnected);ZB.forEach(b=>{if(b.el.clientWidth!=b.cw){b.cw=b.el.clientWidth;if(b.z>1)zmSet(b,1)}})});

// ---------- 펜 ----------
const noPenIn=()=>{try{return localStorage.getItem('pungsan-padpen')==='1'}catch(e){return false}};let NPI=null;
function noPen(on){if(!NO||NO.demo)return;NO.pen=on?1:0;if(on){if(NCZ)czTog();NO.un=NO.un||[];noTool(LS()?NO.tool:NO.tool=='r'?'h':NO.tool);if(!ls('nohint2')){ls('nohint2','1');soonMsg(LS()?'한 손가락이나 펜으로 쓰고, 두 손가락으로 화면을 움직여요.':'한 손가락으로 칠하고, 두 손가락으로 화면을 움직여요.')}}else ndCnt();
 NO.r.classList.toggle('pen',!!on);noTool(NO.tool)}
function noTool(t){if(!NO||!NO.r)return;NO.tool=t;NO.r.querySelectorAll('.no-d [data-t]').forEach(b=>{b.classList.toggle('on',b.dataset.t==t);b.setAttribute('aria-pressed',b.dataset.t==t)});['r','h','e'].forEach(x=>NO.r.classList.toggle('t'+x,NO.pen&&x==t));noUnB()}
const noSnap=()=>JSON.stringify([NO.d.h,NO.d.i,NO.d.g,NO.d.m]);
function noPushU(s){NO.un.push(s);if(NO.un.length>50)NO.un.shift();noUnB()}
function noUnB(){const b=NO.r.querySelector('.no-d .un');if(b)b.disabled=!NO.un.length}
function noUndo(){if(!NO.un.length||NO.g)return;[NO.d.h,NO.d.i,NO.d.g,NO.d.m]=JSON.parse(NO.un.pop());noDraw();ndPut(NO.key);noUnB()}
// 글자마다 화면 위치를 재서, 손가락에 가장 가까운 글자를 찾음 (글자 선택 기능은 기기마다 달라 쓰지 않음)
function noChars(b){const C=NO.g.ch;if(C[b])return C[b];const o=[],w=document.createTreeWalker(NO.by[b],4),r=document.createRange();let p=0,t;while(t=w.nextNode()){if(!t.parentElement.closest('svg'))for(let i=0;i<t.length;i++){if(/\s/.test(t.data[i]))continue;r.setStart(t,i);r.setEnd(t,i+1);const q=r.getBoundingClientRect();if(q.width)o.push([p+i,q.left,q.top,q.right,q.bottom])}p+=t.length}return C[b]=o}
function noNear(b,x,y){let m=1e9,k=-1;for(const c of noChars(b)){const dx=x<c[1]?c[1]-x:x>c[3]?x-c[3]:0,dy=y<c[2]?c[2]-y:y>c[4]?y-c[4]:0,d=dx+dy*6;if(d<m){m=d;k=c[0]}}return k}
const noVis=r=>[...r.querySelectorAll('.no-bk')].filter(e=>e.offsetParent&&!e.closest('[hidden]'));
function noBlk(x,y,sf){let m=1e9,k=null;for(const e of noVis(sf)){const r=e.getBoundingClientRect(),dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,dx=x<r.left?r.left-x:x>r.right?x-r.right:0,d=dy*3+dx;if(d<m){m=d;k=e}}return k}
// 쓰는 동안: 한 손가락과 펜은 쓰기, 두 손가락만 스크롤. 펜을 대고 있을 때 닿은 손(손바닥)과, 한창 쓰는 중에 늦게 닿은 손가락은 무시함
function noBind(r){let P=new Map(),pan=null,raf=0,penT=0;const live=()=>NO&&NO.r===r&&NO.pen;
 const surf=t=>t.closest&&!t.closest('button,a,.no-ft,.no-d,.no-pv,.no-pm')&&t.closest('.no-ts,.n-sh,.no-pg');
 const scr=sf=>{const e=sf.closest('.no-ts,.n-sh,.no-pg');return e&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)?e:null};
 const cancel=()=>{const g=NO.g;if(!g)return;NO.g=null;if(g.p)g.p.remove();if(g.t=='h'&&!g.f)g.bs.forEach(b=>noHl(b));if(g.t=='e'&&g.c){[NO.d.h,NO.d.i,NO.d.g,NO.d.m]=JSON.parse(g.sn);noDraw()}};
 const pt=(g,x,y)=>{const q=g.el.getBoundingClientRect(),k=g.f?1000/q.width:g.el.offsetWidth/q.width;return [(x-q.left)*k,(y-q.top)*k]};
 const add=(x,y)=>{const g=NO.g;if(!g)return;g.mv=Math.max(g.mv,Math.hypot(x-g.x,y-g.y));
  if(g.t=='e')return erase(g,x,y);if(g.t=='h'&&!g.f){g.lx=x;g.ly=y;return}
  const q=pt(g,x,y),n=g.a.length;if(n<2||Math.hypot(q[0]-g.a[n-2],q[1]-g.a[n-1])>(g.f?1.6:.9))g.a.push(...q)};
 const paint=()=>{raf=0;const g=NO&&NO.g;if(!g)return;if(g.p)return g.p.setAttribute('d',noPath(g.a));if(g.t!='h'||g.f||g.mv<5)return;
  const e=noBlk(g.lx,g.ly,g.sf);if(!e)return;const L=noVis(g.sf),A=L.indexOf(NO.by[g.b0]),B=L.indexOf(e);if(A<0||B<0)return;const c1=noNear(+e.dataset.b,g.lx,g.ly);if(g.c0<0||c1<0)return;
  const R0={};for(let i=Math.min(A,B);i<=Math.max(A,B);i++){const b=+L[i].dataset.b,C=noChars(b);if(!C.length)continue;let s=C[0][0],z=C[C.length-1][0];if(A==B){s=Math.min(g.c0,c1);z=Math.max(g.c0,c1)}else if(i==A){if(A<B)s=g.c0;else z=g.c0}else if(i==B){if(A<B)z=c1;else s=c1}R0[b]=[s,z+1]}
  g.bs.forEach(b=>{if(!R0[b])noHl(b)});g.bs=new Set(Object.keys(R0).map(Number));g.R=R0;for(const b in R0)noHl(+b,R0[b])};
 const erase=(g,x,y)=>{const D=NO.d;let ch=0;const hl=document.elementFromPoint(x,y),h=hl&&hl.closest&&hl.closest('.no-hl');
  if(h){const el=h.closest('.no-bk'),b=+el.dataset.b,k=(g.ch={},noNear(b,x,y)),n=D.h.length;D.h=D.h.filter(v=>!(v[0]==b&&k>=v[1]&&k<v[2]));if(D.h.length<n){ch=1;noHl(b)}}
  const hit=(p,X,Y,r)=>{for(let i=0;i<p.length;i+=2){const a=p[i],c=p[i+1],d=i+3<p.length?p[i+2]:a,e=i+3<p.length?p[i+3]:c,l=(d-a)**2+(e-c)**2,t=l?Math.max(0,Math.min(1,((X-a)*(d-a)+(Y-c)*(e-c))/l)):0;if(Math.hypot(a+t*(d-a)-X,c+t*(e-c)-Y)<r)return true}return false};
  if(LS()&&D.i.length){const n=D.i.length,Q={};D.i=D.i.filter(s=>{const el=NO.by[s[0]];if(!el||!el.offsetParent)return true;const q=Q[s[0]]||(Q[s[0]]=el.getBoundingClientRect()),k=el.offsetWidth/q.width;return !hit(noDec(s[2]),(x-q.left)*k,(y-q.top)*k,9)});if(D.i.length<n)ch=1}
  const f=hl&&hl.closest&&hl.closest('.no-pgi');if(f){const p=f.dataset.p,G=D.g[p];if(G){const q=f.getBoundingClientRect(),k=1000/q.width,n=G.length;D.g[p]=G.filter(s=>s[0]&&!LS()||!hit(noDec(s[2]),(x-q.left)*k,(y-q.top)*k,s[0]?11*Math.max(1,k):Math.max(14,s[1]/2)));if(D.g[p].length<n)ch=1;if(!D.g[p].length)delete D.g[p]}}
  if(ch){g.c=1;noInk()}};
 r.addEventListener('pointerdown',e=>{if(!live()||e.button>0)return;const sf=surf(e.target);if(!sf)return;const W=LS();
  if(e.pointerType=='pen'){if(!noPenIn()){try{localStorage.setItem('pungsan-padpen','1')}catch(x){}}}
  if(e.pointerType=='touch'){const g=NO.g;if(g&&(g.tp!='touch'||g.mv>14&&Date.now()-g.at>200))return;
   if(!P.size&&Date.now()-penT<350)return;P.set(e.pointerId,[e.clientX,e.clientY]);
   if(P.size==2){cancel();pan={el:scr(sf),sf};return}if(P.size>2)return}
  else if(e.pointerType=='pen'){P.clear();pan=null;if(NO.g&&NO.g.tp=='touch')cancel()}
  if(NO.g)return;const t=NO.tool,f=e.target.closest('.no-pgi'),x=e.clientX,y=e.clientY,g={id:e.pointerId,t,f,sf,x,y,mv:0,a:[],ch:{},bs:new Set(),sn:noSnap(),tp:e.pointerType,at:Date.now()};
  if(t!='e'){if(f)g.el=f;else{g.el=noBlk(x,y,sf);if(!g.el)return}if(t=='r'&&!W)return}
  NO.g=g;if(t=='h'&&!f){g.b0=+g.el.dataset.b;g.c0=noNear(g.b0,x,y);g.lx=x;g.ly=y}else if(t!='e'){g.w=t=='r'?(f?4:2.4):27;g.p=noPth(noSvg(g.el,f),t=='r',g.w,'')}
  add(x,y);try{r.setPointerCapture(e.pointerId)}catch(x){}if(e.pointerType=='mouse')e.preventDefault()});
 r.addEventListener('pointermove',e=>{if(!live())return;if(e.pointerType=='touch'&&P.has(e.pointerId)){const o=P.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(pan){if(NO.mode!=2)return;const k=.5,s=pan.el;if(s)s.scrollBy(-dx*k,-dy*k);else if(!LS()&&NO.mode==1)scrollBy(0,-dy*k);return}}
  const g=NO.g;if(!g||g.id!==e.pointerId)return;(e.getCoalescedEvents?e.getCoalescedEvents():[]).concat([e]).forEach(v=>add(v.clientX,v.clientY));if(!raf)raf=requestAnimationFrame(paint)});
 const up=e=>{if(e.pointerType=='pen')NO&&(NO.penT=penT=Date.now());if(e.pointerType=='touch'){const h=P.delete(e.pointerId);if(pan&&h){if(!P.size)pan=null;return}}const g=NO&&NO.r===r&&NO.g;if(!g||g.id!==e.pointerId)return;if(e.type=='pointercancel'&&g.mv<8)return cancel();
  if(raf){cancelAnimationFrame(raf)}paint();NO.g=null;const D=NO.d;
  if(g.t=='e'){if(g.c){noPushU(g.sn);ndPut(NO.key)}return}
  if(g.t=='h'&&!g.f){if(!g.R)return;for(const b in g.R){let [s,z]=g.R[b];D.h=D.h.filter(v=>{if(v[0]!=b||v[2]<s||v[1]>z)return true;s=Math.min(s,v[1]);z=Math.max(z,v[2]);return false});D.h.push([+b,s,z,NO.by[b].textContent.slice(s,z).slice(0,60)]);noHl(+b)}noPushU(g.sn);ndPut(NO.key);return}
  g.p.remove();if(g.t=='h'&&g.mv<8)return;const a=noThin(g.a,g.f?.9:.45),s=[g.t=='r'?1:0,g.w,noEnc(a)];if(g.f)(D.g[g.f.dataset.p]=D.g[g.f.dataset.p]||[]).push(s);else D.i.push([+g.el.dataset.b,g.w,s[2]]);if(s[0])D.m=NO.mode;
  const L=g.f?D.g[g.f.dataset.p]:D.i;noPth(noSvg(g.el,g.f),s[0],g.w,noPath(noDec(s[2])),L.length-1);noPushU(g.sn);ndPut(NO.key)};
 r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
 r.addEventListener('selectstart',e=>{if(live())e.preventDefault()});r.addEventListener('dragstart',e=>e.preventDefault());r.addEventListener('contextmenu',e=>{if(live()||e.target.closest('.no-tb'))e.preventDefault()});
 // 쓰는 동안에는 브라우저 스크롤과 왼쪽 가장자리 뒤로가기가 끼어들지 않게 막음
 const st=e=>{if(!live()||!surf(e.target))return;if(e.cancelable)e.preventDefault();e.stopPropagation()};r.addEventListener('touchstart',st,{passive:false});r.addEventListener('touchmove',st,{passive:false});
 // 2번: 옆으로 밀어 넘기기
 let s0=null;r.addEventListener('touchstart',e=>{const t=e.touches[0];s0=NO.mode==2&&!NO.pen&&e.touches.length==1&&t.clientX>28&&e.target.closest('.no-book')&&!e.target.closest('.ntw')&&!(window.visualViewport&&visualViewport.scale>1.05)?[t.clientX,t.clientY,Date.now()]:null},{passive:true});
 r.addEventListener('touchend',e=>{if(!s0||NO.mode!=2)return;const t=e.changedTouches[0],dx=t.clientX-s0[0],dy=t.clientY-s0[1];if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.6&&Date.now()-s0[2]<900)noTurn(dx<0?1:-1);s0=null},{passive:true});
 // 3번 세로: 손잡이로 교과서와 필기 높이 나누기
 const gr=r.querySelector('.no-gr');if(gr){const v=+ls('nogr');if(v>=.15&&v<=.8)r.style.setProperty('--tp',v);let a=null;gr.addEventListener('pointerdown',e=>{a=e.pointerId;gr.setPointerCapture(a);e.preventDefault()});gr.addEventListener('pointermove',e=>{if(a!==e.pointerId)return;const q=r.getBoundingClientRect(),v=Math.max(.15,Math.min(.8,(e.clientY-q.top)/q.height));r.style.setProperty('--tp',v);NO.tp=v});const en=e=>{if(a===e.pointerId){a=null;if(NO.tp)ls('nogr',NO.tp.toFixed(3));noPgSync()}};gr.addEventListener('pointerup',en);gr.addEventListener('pointercancel',en)}}

// ---------- 빈칸 암기: 노란 형광펜·빨간 글씨를 가리고 눌러서 확인 ----------
const czEls=()=>NO&&NO.r?[...NO.r.querySelectorAll('.nb mark,.nb .ntr')].filter(e=>!e.parentElement.closest('mark,.ntr')&&!e.closest('[hidden]')):[];
function czSet(){const on=NCZ&&!!document.getElementById('czb');NO.r.querySelectorAll('.nb').forEach(a=>a.classList.toggle('cz',on));czBar()}
function czBar(){const old=document.getElementById('czi');if(old)old.remove();if(!NO||!NO.r||!NO.r.querySelector('.nb.cz'))return;const L=czEls(),d=L.filter(e=>e.classList.contains('rv')).length;if(!L.length)return;
 const w=document.createElement('div');w.id='czi';w.className='no-ci';w.innerHTML=`<b>${d} / ${L.length}</b><button onclick="czAll(${d<L.length?1:0})">${d<L.length?'모두 보기':'다시 가리기'}</button>`;NO.r.appendChild(w)}
function czTog(){NCZ=!NCZ;const b=document.getElementById('czb');if(!b)return;if(NCZ&&NO.pen)noPen(0);NO.r.querySelectorAll('.rv').forEach(e=>e.classList.remove('rv'));b.setAttribute('aria-pressed',NCZ);b.querySelector('span').textContent=NCZ?'빈칸 끄기':'빈칸 암기';czSet();if(NCZ&&!ls('czhint')){ls('czhint','1');soonMsg('가려진 곳을 눌러서 확인해 보세요.')}}
function czTap(ev){const a=ev.currentTarget;if(!a.classList.contains('cz'))return;let e=ev.target.closest('mark,.ntr');if(!e||!a.contains(e))return;while(e.parentElement.closest('mark,.ntr'))e=e.parentElement.closest('mark,.ntr');
 const on=!e.classList.contains('rv');e.classList.toggle('rv',on);e.querySelectorAll('mark,.ntr').forEach(x=>x.classList.toggle('rv',on));czBar()}
function czAll(on){czEls().forEach(e=>{e.classList.toggle('rv',!!on);e.querySelectorAll('mark,.ntr').forEach(x=>x.classList.toggle('rv',!!on))});czBar()}
// 필기를 끝까지 내려 봤을 때만 '본 필기'로 셈
function ntEnd(n,u,k){if(!noteOf(n,u,k)||(R._nv&&R._nv[n]&&R._nv[n][u+'-'+k]))return;const f=NO.r.querySelector('.ntf');if(!f||!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();if(!document.body.contains(f))return;R._nv=R._nv||{};R._nv[n]=R._nv[n]||{};R._nv[n][u+'-'+k]=1;save()},{threshold:.6});setTimeout(()=>io.observe(f),400)}
