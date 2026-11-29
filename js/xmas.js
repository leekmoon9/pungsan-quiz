// 크리스마스 꾸미기: 11/29~1/3 자동 적용. 눈 내리는 효과만 프로필에서 끄고 켤 수 있어요(기기별 저장)
(()=>{const d=new Date(),m=d.getMonth()+1,dd=d.getDate();window.XMS=(m==11&&dd>=29)||m==12||(m==1&&dd<=3);
 const snowOn=()=>{try{return localStorage.getItem('xs')!=='0'}catch(e){return true}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function snow(){const has=document.getElementById('xms');if(!snowOn()){if(has)has.remove();return}if(has)return;const s=document.createElement('div');s.id='xms';
  for(let i=0;i<26;i++){const f=document.createElement('i');f.style.cssText=`--x:${rnd(0,100).toFixed(1)}%;--s:${rnd(3,6.5).toFixed(1)}px;--d:${rnd(9,17).toFixed(1)}s;--l:-${rnd(0,16).toFixed(1)}s;--w:${rnd(-40,40).toFixed(0)}px;--y:${rnd(0,95).toFixed(0)}%`;s.appendChild(f)}document.body.appendChild(s)}
 window.xsOn=snowOn;window.xsToggle=function(){try{localStorage.setItem('xs',snowOn()?'0':'1')}catch(e){}snow();if(typeof profile=='function')profile()};
 if(!window.XMS)return;document.body.classList.add('xm');
 if(!document.getElementById('xmw')){const w=document.createElement('div');w.id='xmw';document.body.appendChild(w)}
 if(!document.getElementById('xmg')){const g=document.createElement('div');g.id='xmg';document.body.appendChild(g)}
 snow();
 const nt=()=>{const h=new Date().getHours();document.body.classList.toggle('xmn',h>=19||h<5)};nt();setInterval(nt,60000)})();
