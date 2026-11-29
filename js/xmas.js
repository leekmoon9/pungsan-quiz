// 크리스마스 꾸미기: 11/29~1/3 자동 켜짐, 프로필에서 끄고 켤 수 있어요(기기별 저장)
(()=>{const d=new Date(),m=d.getMonth()+1,dd=d.getDate();window.XMS=(m==11&&dd>=29)||m==12||(m==1&&dd<=3);
 const get=()=>{try{const v=localStorage.getItem('xm');return v===null?window.XMS:v=='1'}catch(e){return window.XMS}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function build(){if(document.getElementById('xms'))return;const g=document.createElement('div');g.id='xmg';const s=document.createElement('div');s.id='xms';
  for(let i=0;i<26;i++){const f=document.createElement('i');f.style.cssText=`--x:${rnd(0,100).toFixed(1)}%;--s:${rnd(3,6.5).toFixed(1)}px;--d:${rnd(9,17).toFixed(1)}s;--l:-${rnd(0,16).toFixed(1)}s;--w:${rnd(-40,40).toFixed(0)}px;--y:${rnd(0,95).toFixed(0)}%`;s.appendChild(f)}
  document.body.appendChild(g);document.body.appendChild(s)}
 function apply(){const on=get();document.body.classList.toggle('xm',on);if(on)build();else{['xmg','xms'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()})}}
 window.xmOn=get;window.xmToggle=function(){try{localStorage.setItem('xm',get()?'0':'1')}catch(e){}apply();if(typeof profile=='function')profile()};
 apply()})();
