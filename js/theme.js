// 크리스마스 테마의 눈(기기별로 끌 수 있음)과 예전 설정 옮기기. 테마 자체는 js/app.js의 THS, 모양은 css/theme.css
(()=>{const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 window.xtOn=()=>typeof thNow=='function'&&thNow()=='xmas';
 window.xsOn=()=>get('xs')!=='0';
 window.xsToggle=()=>{try{localStorage.setItem('xs',xsOn()?'0':'1')}catch(e){}snowUp()};
 window.snowUp=()=>{const has=document.getElementById('xms');if(!document.body.classList.contains('t-xmas')||!xsOn()){if(has)has.remove();return}if(has)return;
  const s=document.createElement('div');s.id='xms';
  for(let i=0;i<26;i++){const f=document.createElement('i');f.style.cssText=`--x:${rnd(0,100).toFixed(1)}%;--s:${rnd(3,7).toFixed(1)}px;--d:${rnd(9,17).toFixed(1)}s;--l:-${rnd(0,16).toFixed(1)}s;--w:${rnd(-40,40).toFixed(0)}px;--y:${rnd(0,95).toFixed(0)}%`;s.appendChild(f)}
  document.body.appendChild(s)};
 // v290까지 쓰던 '크리스마스 테마' 스위치를 켜 둔 기기는 새 크리스마스 테마로 바꿔 준다(한 번)
 window.xtOld=()=>{if(get('xt')!=='1')return false;try{localStorage.removeItem('xt')}catch(e){}return true};
})();
