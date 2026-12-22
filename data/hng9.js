// ===== 한능검: 다 받은 뒤 과목으로 묶기 (항상 마지막에 불러온다) =====
CUR[HNG]=HNGD.U.map(([n,m],u)=>({n,m:m.map((nm,k)=>({n:nm,q:HNGD.P[u+'-'+k]||[]}))}));
// 모의고사: HNGD.M=[[문제 줄…50개], …], 더할 것에 pt(1~3점). 합계 100점
if(HNGD.M&&HNGD.M.length){MOCK[HNG]=HNGD.M.map((L,r)=>({n:(r+1)+'회',q:HNGD.q('m'+String(r+1).padStart(2,'0'),'',L).map(q=>Object.assign(q,{mk:1}))}));
 MOCK[HNG].spec={qn:50,min:80,pts:100,ft:'한능검 심화 형식 · 회차당 50문항 · 80분 · 100점 만점',ds:'실제 심화 시험과 같은 형식이에요. 문항마다 1~3점이고, 80점부터 1급, 70점부터 2급, 60점부터 3급이에요. 끝까지 다 푼 뒤에 한 번에 채점돼요. 중간에 나가면 기록되지 않아요.'}}
CUR[HNG].ok=1;
