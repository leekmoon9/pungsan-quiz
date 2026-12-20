// 크리스마스 꾸미기: 기본은 꺼짐. 프로필에서 켜고 끌 수 있어요(기기별 저장). 켜면 눈 내리는 효과만 따로 끌 수도 있어요
(()=>{const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const themeOn=()=>get('xt')==='1';
 const snowOn=()=>get('xs')!=='0';
 const rnd=(a,b)=>a+Math.random()*(b-a);
 let tm=0;
 function snow(){const has=document.getElementById('xms');if(!themeOn()||!snowOn()){if(has)has.remove();return}if(has)return;const s=document.createElement('div');s.id='xms';
  for(let i=0;i<26;i++){const f=document.createElement('i');f.style.cssText=`--x:${rnd(0,100).toFixed(1)}%;--s:${rnd(3,6.5).toFixed(1)}px;--d:${rnd(9,17).toFixed(1)}s;--l:-${rnd(0,16).toFixed(1)}s;--w:${rnd(-40,40).toFixed(0)}px;--y:${rnd(0,95).toFixed(0)}%`;s.appendChild(f)}document.body.appendChild(s)}
 const nt=()=>{const h=new Date().getHours();document.body.classList.toggle('xmn',h>=19||h<5)};
 function apply(){const b=document.body,on=themeOn();
  if(!on){b.classList.remove('xm','xmn');['xmw','xmg','xms'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()});if(tm){clearInterval(tm);tm=0}return}
  b.classList.add('xm');
  if(!document.getElementById('xmw')){const w=document.createElement('div');w.id='xmw';b.appendChild(w)}
  if(!document.getElementById('xmg')){const g=document.createElement('div');g.id='xmg';b.appendChild(g)}
  snow();nt();if(!tm)tm=setInterval(nt,60000)}
 window.xtOn=themeOn;window.xsOn=snowOn;
 window.xtToggle=function(){try{localStorage.setItem('xt',themeOn()?'0':'1')}catch(e){}apply();if(typeof trBtn=='function')trBtn();if(typeof profile=='function')profile()};
 window.xsToggle=function(){try{localStorage.setItem('xs',snowOn()?'0':'1')}catch(e){}snow();if(typeof profile=='function')profile()};
 apply()})();
