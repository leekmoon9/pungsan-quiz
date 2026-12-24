// 한능검 검사: node tools/check_hng.js   (형식, 개수, 유형 이름, 그림 파일, 필기 블록, 문제 수 표시)
const fs=require('fs'),path=require('path'),vm=require('vm');process.chdir(path.join(__dirname,'..'));
const rd=f=>fs.readFileSync(f,'utf8'),src=rd('js/hng.js'),files=['data/hng.js',...src.match(/HNG_U=\[(.+?)\]/)[1].match(/\w+/g).map(x=>`data/hng/${x}.js`),'data/hng/m.js','data/hng9.js'];
const c=vm.createContext({console});vm.runInContext("const HNG='한능검',CUR={},NOTE={},MOCK={},TIPS={};"+files.map(rd).join('\n')+';this.X={CUR,NOTE,MOCK,TIPS,HNGD}',c);
const {CUR,NOTE,MOCK,TIPS,HNGD}=c.X,H='한능검';let bad=0;const no=(...a)=>{bad++;console.log('✗',...a)};
const other=fs.readdirSync('data').filter(f=>!/^hng/.test(f)).map(f=>rd('data/'+f)).join('\n')+rd('js/data-passes.js');
for(const g in TIPS)if(["'"+g+"'",'"'+g+'"'].some(x=>other.includes(x)))no('다른 과목과 유형 이름이 겹침',g);
const ids=new Set(),seen=new Map();let N=0;const BL=['h','h2','p','ul','key','def','vs','flow','tbl','tip','img','tl','gal','who','qt','case'];
const one=(q,w)=>{if(ids.has(q.id))no('id 겹침',q.id);ids.add(q.id);
 const k=q.q.replace(/\s/g,'')+(q.img||'');if(seen.has(k))no('같은 문제',q.id,seen.get(k));seen.set(k,q.id);
 if(!TIPS[q.g])no('유형 설명 없음',q.id,q.g);if(!q.e||q.e.length<8)no('해설 없음',q.id);
 if(q.t=='mc'){if(q.o.length!=5||new Set(q.o).size!=5)no('선지 5개 아님',q.id);if(!(q.a>=0&&q.a<5))no('정답 번호',q.id);
  if(q.o.every(x=>/^[ㄱ-ㅎ](, [ㄱ-ㅎ])*$/.test(x))&&!/<보기>/.test(q.q))no('보기 없음',q.id);
  if(!/\?(\s*\(단[^)]*\))?$/.test(q.q.split('\n')[0]))no('첫 줄이 질문이 아님',q.id)}
 if(q.oe){const cb=q.t=='mc'&&q.o.every(x=>/^[ㄱ-ㅎ](, [ㄱ-ㅎ])*$/.test(x)),n=cb?new Set(q.o.join('').match(/[ㄱ-ㅎ]/g)).size:(q.o||[]).length;if(!Array.isArray(q.oe)||q.oe.length!=n||q.oe.some((x,i)=>!x&&(cb||i!=q.a)))no('선지별 해설 개수',q.id)}
 if(q.t=='sh'&&!q.q.includes('[빈칸]'))no('빈칸 없음',q.id);
 (q.e.match(/⟦(\d)⟧/g)||[]).forEach(t=>{if(q.t!='mc'||+t[1]>5||+t[1]-1==q.a)no('해설의 선지 번호',q.id,t)});
 if(q.img&&!fs.existsSync(q.img))no('그림 없음',q.id,q.img);if(/그림의/.test(q.q)&&!q.img)no('없는 그림을 가리킴',q.id);if(/\[표\]/.test(q.q)!=!!q.tb)no('표',q.id);if(/__/.test(q.q)!=/밑줄/.test(q.q))no('밑줄',q.id)};
CUR[H].forEach((U,u)=>U.m.forEach((M,k)=>{const b=M.q.filter(q=>!q.lv).length,x=(HNGD.R[u+'-'+k]||[]).length,n=(NOTE[H]||{})[u+'-'+k],R=HNGD.R[u+'-'+k]||[];if(!M.q.length&&!n)return;N+=M.q.length;
 const c={};M.q.forEach(q=>{c[q.t]=(c[q.t]||0)+1;one(q)});if(!HNGD.X)R.forEach(one);console.log(U.n,'/',M.n,'기본',b,'실전',x,JSON.stringify(c));if(b<30)no('기본 문제 수 부족',M.n);
 if(!n)return no('필기 없음',M.n);n.b.forEach(z=>{if(!BL.includes(z[0]))no('필기 블록',M.n,z[0]);if(z[0]=='tbl'&&z[2].some(r=>r.length!=z[1].length))no('표 칸 수',M.n);if(z[0]=='gal')z[1].forEach(g=>{if(!fs.existsSync(g[0]))no('그림 없음',g[0])});JSON.stringify(z).split('"').forEach(s=>{if((s.match(/==/g)||[]).length%2||(s.match(/\*\*/g)||[]).length%2)no('형광펜 짝',s.slice(0,40))})})}));
(MOCK[H]||[]).forEach(M=>{const s=M.q.reduce((a,q)=>a+(q.pt||0),0);if(M.q.length!=50||s!=100)no('모의고사',M.n,M.q.length+'문항',s+'점');M.q.forEach(q=>{one(q);if(q.t!='mc'||![1,2,3].includes(q.pt))no('모의고사 배점·형식',q.id)})});
const w=+src.match(/HNG_N=(\d+)/)[1];if(w!=N)no('js/hng.js의 HNG_N을',N,'으로 고치기');
console.log('문제',N,'모의고사',(MOCK[H]||[]).length+'회','잘못',bad);process.exit(bad?1:0);
