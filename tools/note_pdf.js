// 필기를 A4 PDF로 출력 (앱의 지금 필기 디자인 그대로: 베이지, 모눈 제목 자리, 흰 본문)
// 색: 앱 기본색(beige). THEME=navy 처럼 앱 색 이름을 주면 바뀜
// 로컬 서버 없이 저장소 파일을 바로 읽는다. 글꼴 때문에 인터넷은 필요하다
// 사용: node tools/note_pdf.js <저장할 폴더> [과목 ...]   과목을 안 쓰면 필기가 있는 과목 전부 (예: node tools/note_pdf.js ../pdf-out 정치 경제)
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path'),fs=require('fs');
const [dir,...want]=process.argv.slice(2);if(!dir){console.log('저장할 폴더를 적어 주세요.');process.exit(1)}
const ROOT=path.join(__dirname,'..'),URL0='http://note.localhost/',JOBS=+process.env.JOBS||1;fs.mkdirSync(dir,{recursive:true});

const CSS=`
@page{size:A4;margin:15mm 15mm 17mm;@bottom-right{content:counter(page);font:700 9pt "Wanted Sans Variable","Malgun Gothic";color:#3a3f4a}}
@page cover{margin:0;@bottom-right{content:none}}
html,body{background:#fff!important;margin:0!important;padding:0!important;height:auto!important;overflow:visible!important}
body::before,body::after{display:none!important}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pdoc{display:block!important;max-width:none!important;width:auto!important;padding:0!important;margin:0!important;min-height:0!important;font-size:13.2px!important;text-rendering:geometricPrecision;word-spacing:.05em}
.pdoc :is(button,.jmini){display:none!important}
.gd{background:var(--gv) -1px -1px/26px 26px,var(--gh) -1px -1px/26px 26px,var(--bg)}
/* 표지 */
.pcv{page:cover;break-after:page;box-sizing:border-box;width:210mm;height:296.8mm;padding:15mm 0 0;display:flex;flex-direction:column;overflow:hidden}
.pct{flex:none;display:flex;align-items:flex-end;gap:9mm;padding:0 17mm 10mm}
.pct img{display:block;width:43mm;height:auto;border-radius:10px;box-shadow:0 0 0 1px rgba(30,34,52,.08)}
.pct small{display:block;font-size:15px;font-weight:700;color:var(--ac)}.pct h1{margin:5px 0 0!important;font-size:46px;line-height:1.14;font-weight:800;letter-spacing:-.05em;word-break:keep-all}
.pcs{flex:1;padding:9mm 17mm 0;border-radius:34px 34px 0 0;background:#fff}
.pcu{break-inside:avoid}.pcu+.pcu{margin-top:16px}.pcu h2{margin:0 0 5px!important;font-size:16px;font-weight:800;letter-spacing:-.03em;color:var(--ac)}
.pcu a{display:flex;align-items:baseline;gap:12px;padding:6px 0;border-top:1px solid var(--nl);color:var(--ink);text-decoration:none;font-size:13.6px;font-weight:600;line-height:1.4}.pcu a span{flex:1;min-width:0}.pcu a b{flex:none;font-weight:700;color:var(--sub);font-variant-numeric:tabular-nums}
.pcs.many{columns:2;column-gap:11mm;column-fill:balance}.pcs.many .pcu{break-inside:auto}.pcs.many .pcu h2{break-after:avoid}.pcs.many .pcu a{break-inside:avoid;font-size:12.4px;padding:5px 0}
/* 단원 머리 */
.pmid{display:block}.phd{margin:0 0 20px;padding:17px 22px 19px;border-radius:22px}
.phd small{display:block;font-size:12.5px;font-weight:700;color:var(--ac)}.phd h2{margin:3px 0 0!important;font-size:24px;line-height:1.28;font-weight:800;letter-spacing:-.045em}
/* 본문: 앱 필기 모양은 그대로, 크기만 종이에 맞춤 */
.pdoc .nb{font-size:13.2px!important;line-height:1.66}
.pdoc .nb .nh{font-size:17.5px}.pdoc .nb .nh>b{font-size:23px}.pdoc .nb .nhs{font-size:15.5px}.pdoc .nb .nh2,.pdoc .nb .ndef b:first-child{font-size:14.2px}
.pdoc .nb :is(.nkey,.ntip)>span,.pdoc .nb .nvs>div>b{font-size:13.2px}.pdoc .nb .nex{font-size:12px}
.pdoc .nb .nkey{padding:10px 14px 12px}.pdoc .nb .ntip{padding:10px 14px 12px}.pdoc .nb :is(.nkey,.ntip){border-radius:13px}
.pdoc .nb .ntb{font-size:12.4px!important;line-height:1.55;width:100%!important}.pdoc .nb .ntw{overflow:visible!important}.pdoc .nb .ntb :is(th,td){padding:7px 8px}
.pdoc .nb .ntb tbody tr:first-child th{color:var(--ac)!important}.pdoc .nb .ntb tbody tr:first-child>*{border-top:1px solid var(--t3)!important}.pdoc .nb .ntb tbody tr:nth-child(2)>*{border-top:1px solid var(--nl)!important}
.pdoc .nb .nfl>span{font-size:12.6px}.pdoc .nb .tly{font-size:12.4px}.pdoc .nb .tlt b{font-size:13.2px}.pdoc .nb :is(.tlt small,figcaption){font-size:12px}
.pdoc .no-bk+.no-bk{margin-top:11px}.pdoc .no-bk+.k-h{margin-top:22px}.pdoc .no-bk+:is(.k-hs,.k-h2){margin-top:17px}.pdoc .k-h+.no-bk{margin-top:9px}.pdoc :is(.k-hs,.k-h2)+.no-bk{margin-top:6px}.pdoc .nbs+.nbs{margin-top:24px;padding-top:18px}
.pdoc .nb .nim img{max-width:380px;max-height:78mm;width:auto}.pdoc .nb .nfg svg{max-width:310px}
.pdoc .vcd{padding:9px 0}.pdoc .vch b{font-size:14.2px}.pdoc .vch i,.pdoc .vcd em{font-size:12px}.pdoc .vcd p{font-size:12.6px;margin-top:3px}
/* 어휘 정리는 두 단 */
.pdoc .voc{columns:2;column-gap:9mm}.pdoc .voc .k-h{column-span:all;margin-bottom:9px}.pdoc .voc .k-h+.no-bk{margin-top:0}.pdoc .voc .k-v{break-inside:avoid}
/* 쪽 나누기 */
.pdoc :is(.k-h,.k-hs,.k-h2){break-after:avoid}.pdoc :is(tr,li,figure,.nkey,.ntip,.ndef,.nvs>div,.nfl,.tli,.ngc,.nwc,.ncs,.nqt,.vcd,.nh,.nh2,.jln,.zln,.jei,.zei,.jsw,.zsw,.jpat,.zpat,.zid,.zpc){break-inside:avoid}.pdoc thead{display:table-header-group}.pdoc p{orphans:2;widows:2}
.pdoc .keep{break-inside:avoid}
`;

// 과목 하나를 문서로 바꿈. 목차 쪽 번호는 한 번 출력해 본 뒤 채움
function build([n,css,th]){
 window.noSplit=z=>[z];const nm=n.split('|').join(' '),U=CUR[n],L=[];
 U.forEach((x,u)=>x.m.forEach((M,k)=>{const o=noteOf(n,u,k);if(!o||o.demo)return;const S=nbSecs(o.b);if(o.v&&o.v.length)S.push({voc:1,b:[[999,'h','<h3 class="nh"><span>어휘 정리</span></h3>'],...noVoc(o.v)]});const [lab,t]=noName(n,x,M,0);L.push({u,k,lab:lab==nm?nm+' · '+x.n:lab,t,S})}));
 const many=L.length>17,lh=u=>L.filter(x=>x.u==u);
 let h=`<section class="pcv gd"><div class="pct"><img src="${COVER[n]}" alt=""><div><small>풍산학습 필기</small><h1>${esc(nm)}</h1></div></div><div class="pcs${many?' many':''}">${U.map((x,u)=>lh(u).length?`<div class="pcu"><h2>${esc(x.n)}</h2>${lh(u).map(m=>`<a href="#m${m.u}-${m.k}"><span>${esc(m.t)}</span><b>00</b></a>`).join('')}</div>`:'').join('')}</div></section>`;
 let pg='';L.forEach(m=>{const id=`m${m.u}-${m.k}`;pg+=`@page ${id}{@bottom-left{content:${JSON.stringify(m.lab+'  '+m.t).replace(/</g,'')};font:600 8.5pt "Wanted Sans Variable","Malgun Gothic";color:#565c66}}#${id}{page:${id}}`;
  h+=`<section class="pmid" id="${id}"><div class="phd gd"><small>${esc(m.lab)}</small><h2>${esc(m.t)}</h2></div><article class="nb">${m.S.map(s=>`<section class="nbs${s.voc?' voc':''}">${s.b.map(noBk).join('')}</section>`).join('')}</article></section>`});
 for(const ss of document.styleSheets){try{for(let i=ss.cssRules.length-1;i>=0;i--){const r=ss.cssRules[i];if(r.media&&/print/.test(r.media.mediaText))ss.deleteRule(i)}}catch(e){}}
 document.documentElement.removeAttribute('style');document.body.removeAttribute('style');document.body.className='n t-'+th;document.body.innerHTML=`<main class="n-pg no pdoc">${h}</main>`;
 const st=document.createElement('style');st.textContent=css+pg;document.head.appendChild(st);
 document.querySelectorAll('img').forEach(i=>i.loading='eager');
 // 표 첫 줄은 쪽이 넘어가도 다시 나오게
 document.querySelectorAll('.nb .ntb').forEach(t=>{const r=t.rows[0];if(!r||t.tHead||t.rows.length<3)return;t.createTHead().appendChild(r)});
 // 글꼴에 없는 첨자·벡터 화살표 보정
 const m=(a,b)=>Object.fromEntries([...a].map((c,i)=>[c,b[i]])),SUB=m('₀₁₂₃₄₅₆₇₈₉ₐₓₛₙᵧ₊₋','0123456789axsny+−'),SUP=m('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵐᴺ','0123456789+−nmN'),cv=(s,M)=>[...s].map(c=>M[c]).join('');
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),T=[];while(w.nextNode())if(!w.currentNode.parentNode.closest('svg,style'))T.push(w.currentNode);
 T.forEach(t=>{const e=esc(t.data),x=e.replace(/(.)⃗/gu,'<span class="vec">$1</span>').replace(/[₀-₉ₐₓₛₙᵧ₊₋]+/gu,s=>'<sub>'+cv(s,SUB)+'</sub>').replace(/[⁰¹²³⁴-⁹⁺⁻ⁿᵐᴺ]+/gu,s=>'<sup>'+cv(s,SUP)+'</sup>');if(x!=e){const f=document.createElement('span');f.innerHTML=x;t.replaceWith(...f.childNodes)}});
 const s2=document.createElement('style');s2.textContent=`.vec{position:relative;display:inline-block}.vec::after{content:'→';position:absolute;left:0;right:0;top:-.72em;font-size:.62em;line-height:1;text-align:center}.pdoc :is(sub,sup){font-size:.72em;line-height:0}`;document.head.appendChild(s2);
 // 그림 속 벡터 화살표는 글꼴에 없어서 직접 그림
 document.querySelectorAll('svg text').forEach(t=>{const s=t.textContent;if(!s.includes('\u20d7'))return;const at=[];let o='';for(const c of s)c=='\u20d7'?at.push(o.length-1):o+=c;t.textContent=o;const z=parseFloat(getComputedStyle(t).fontSize),f=getComputedStyle(t).fill;at.forEach(i=>{const a=t.getStartPositionOfChar(i),b=t.getEndPositionOfChar(i),y=a.y-z*.86,e=b.x+z*.06,h=z*.13,p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${a.x} ${y}H${e}M${e-h} ${y-h}L${e} ${y}L${e-h} ${y+h}`);p.setAttribute('style',`fill:none;stroke:${f};stroke-width:${z*.07}`);if(t.getAttribute('transform'))p.setAttribute('transform',t.getAttribute('transform'));t.after(p)})});
 // 한 쪽의 1/3보다 낮은 블록은 쪽 사이에서 잘리지 않게
 document.querySelectorAll('.pdoc .no-bk').forEach(e=>{if(e.offsetHeight<340)e.classList.add('keep')});
 return L.map(x=>x.u+'-'+x.k)}

const fonts=async p=>{await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));const bad=[...document.images].filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src'));if(bad.length)throw Error('이미지 없음: '+bad.join(', '));if(!document.fonts.check('700 16px "Wanted Sans Variable"','가'))throw Error('글꼴을 불러오지 못했어요')})};
const open=async b=>{const p=await(await b.newContext({viewport:{width:794,height:1123},serviceWorkers:'block'})).newPage();p.setDefaultTimeout(15000);await p.route(URL0+'**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));return r.fulfill({path:f.endsWith(path.sep)?f+'index.html':f}).catch(()=>r.abort())});await p.route('**/supabase-js**',r=>r.fulfill({contentType:'text/javascript',body:'window.supabase={createClient:()=>({rpc:async()=>({data:{status:"ok",data:{}}})})}'}));await p.route('**/capture-guard.js*',r=>r.fulfill({contentType:'text/javascript',body:''}));await p.goto(URL0,{waitUntil:'load'});await p.waitForFunction(()=>typeof CUR=='object'&&typeof nbSecs=='function'&&Object.keys(NOTE).length>5,null,{polling:100});return p};

(async()=>{const b=await chromium.launch();
 const p0=await open(b),all=await p0.evaluate(async()=>(await hngLoad(),[...SUBJ.flat().map(x=>x[0]),HNG]).filter(n=>Object.values(NOTE[n]||{}).some(o=>!o.demo)));await p0.context().close();
 const key=s=>s.replace(/[|\s]/g,''),list=want.length?want.map(w=>all.find(n=>key(n)==key(w))||(()=>{throw Error('필기가 없는 과목: '+w)})()):all;let bad=0;
 const one=async n=>{const fin=path.join(dir,key(n)+'.pdf'),out=fin+'.part',p=await open(b);let pages=null;
  try{if(n=='한능검')await p.evaluate(()=>hngLoad());const ids=await p.evaluate(build,[n,CSS,process.env.THEME||'beige']);await fonts(p);await p.emulateMedia({media:'print'});
   for(let t=0;t<2;t++){if(t)await p.evaluate(g=>{for(const k in g)document.querySelector(`.pcu a[href="#m${k}"] b`).textContent=g[k]},pages);await p.pdf({path:out,preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});
    const d=execFileSync('pdfinfo',['-dests',out],{encoding:'utf8'}),got={};for(const m of d.matchAll(/^\s*(\d+)\s.*"m(\d+-\d+)"/gm))got[m[2]]=+m[1];
    const miss=ids.filter(i=>!got[i]);if(miss.length)throw Error('쪽 번호를 못 찾은 단원: '+miss.join(', '));if(t&&JSON.stringify(got)!=JSON.stringify(pages))throw Error('목차 쪽 번호가 맞지 않아요');pages=got}
   const np=+execFileSync('pdfinfo',[out],{encoding:'utf8'}).match(/Pages:\s+(\d+)/)[1];fs.renameSync(out,fin);console.log(`${key(n)}: ${Object.keys(pages).length}단원 ${np}쪽 ${(fs.statSync(fin).size/1048576).toFixed(1)}MB`)}
  catch(e){bad++;console.log(key(n)+' 실패: '+e.message)}await p.context().close()};
 const q=[...list];await Promise.all(Array.from({length:JOBS},async()=>{while(q.length){const n=q.shift();await one(n).catch(e=>{bad++;console.log(key(n)+' 실패: '+e.message)})}}));await b.close();if(bad)process.exit(1)})();
