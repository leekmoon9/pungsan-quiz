// 단어 학습 로직 검사: node --test tools/words_test.js
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const C=require('../js/words-core.js');
const src=fs.readFileSync(path.join(__dirname,'../data/zh.js'),'utf8');
const VOC=eval(src.split('\n').find(l=>l.startsWith('const ZVOC=')).slice(11).replace(/;\s*$/,''));
// 앱의 병음 음절 나누기를 그대로 가져온다
const split=eval(src.slice(src.indexOf('const VW='),src.indexOf('const tn='))+';p=>String(p).split(/\\s+/).flatMap(seg).filter(x=>VW.test(x))');
const ALL=C.list(VOC);
let s=7;const rng=()=>(s=(s*16807)%2147483647)/2147483647;
const norm=x=>x.toLowerCase().replace(/[\s!?.,'’]/g,'');

test('단어 목록',()=>{assert.equal(ALL.length,137);assert.equal(C.list(VOC,1).length,44);assert.equal(C.list(VOC,1,0).length,12);assert.equal(ALL[0].id,'1-0-0')});

test('성조 바꾸기',()=>{assert.equal(C.retone('hǎo',4),'hào');assert.equal(C.retone('jiǔ',2),'jiú');assert.equal(C.retone('guì',1),'guī');
 assert.equal(C.retone('dōu',3),'dǒu');assert.equal(C.retone('xué',0),'xue');assert.equal(C.retone('lǜ',3),'lǚ');assert.equal(C.retone('Hǎo',1),'Hāo')});

test('모든 단어 × 모든 방식: 정답 하나, 헷갈리는 보기 없음',()=>{
 for(const type of C.TYPES)for(const w of ALL){
  const q=C.question(w,type,ALL,rng,split);
  if(!q){assert.ok(['build','tone'].includes(type),type+' '+w.hz);continue}
  if(type=='build'){assert.ok(q.answer.length>=2,w.hz);const t=q.tiles.slice();for(const a of q.answer){const i=t.indexOf(a);assert.ok(i>=0,w.hz);t.splice(i,1)}continue}
  assert.equal(q.options.length,4,type+' '+w.hz);
  assert.equal(q.options.filter(o=>o.ok).length,1,type+' '+w.hz);
  assert.equal(new Set(q.options.map(o=>o.t)).size,4,type+' '+w.hz);
  for(const o of q.options)if(!o.ok&&o.w){assert.notEqual(o.w.ko,w.ko,type+' '+w.hz);assert.notEqual(o.w.hz,w.hz);
   if(type!='ko2hz')assert.notEqual(norm(o.w.py),norm(w.py),type+' '+w.hz+'/'+o.w.hz)}
 }});

test('시험은 모든 단어를 한 번 이상 내고 짝 맞추기를 넣는다',()=>{
 for(const [l,si] of [[1,0],[2,3],[3]]){const ws=C.list(VOC,l,si),qs=C.test(ws,C.list(VOC,l),rng,split);
  const solo=qs.filter(q=>q.type!='match').map(q=>q.word.id);assert.deepEqual([...solo].sort(),ws.map(w=>w.id).sort());
  const m=qs.find(q=>q.type=='match');assert.equal(m.pairs.length,4);assert.equal(new Set(m.pairs.map(p=>p.ko)).size,4);assert.equal(new Set(m.pairs.map(p=>p.hz)).size,4)}});

test('결과 반영: 처음에 맞힌 단어만 외움, 최고 점수 유지',()=>{
 const ws=C.list(VOC,1,0);let wd=C.apply(undefined,'zh',ws.map((w,i)=>({word:w,first:i<9})));
 assert.equal(wd.zh['1-0'].b,75);assert.equal(C.count(wd,'zh'),9);
 wd=C.apply(wd,'zh',ws.map((w,i)=>({word:w,first:i>=9})));assert.equal(wd.zh['1-0'].b,75);assert.equal(C.count(wd,'zh'),12)});

test('일부 단어만 다시 풀면 점수는 그대로, 외운 단어만 늘어난다',()=>{
 const ws=C.list(VOC,1,0);let wd=C.apply(undefined,'zh',ws.map((w,i)=>({word:w,first:i<6})));
 wd=C.apply(wd,'zh',[{word:ws[7],first:true}],{partial:true});assert.equal(wd.zh['1-0'].b,50);assert.equal(C.count(wd,'zh'),7)});

test('두 기기 기록 합치기는 줄어들지 않는다',()=>{
 const a={zh:{'1-0':{b:50,m:3}}},b={zh:{'1-0':{b:100,m:4},'2-1':{b:20,m:1}}};
 assert.deepEqual(C.merge(a,b),{zh:{'1-0':{b:100,m:7},'2-1':{b:20,m:1}}});assert.deepEqual(C.merge(undefined,a),a);assert.equal(C.merge(undefined,undefined),undefined)});

test('도장',()=>{assert.equal(C.stamp(undefined),'未');assert.equal(C.stamp({b:0,m:0}),'加油');assert.equal(C.stamp({b:79,m:1}),'加油');assert.equal(C.stamp({b:80,m:1}),'不错');assert.equal(C.stamp({b:100,m:1}),'很好')});

// ---- 검토에서 나온 문제: 앱처럼 '같은 과'만 보기로 쓰고 여러 번 만들어 본다 ----
const CONFUSE=[['有点儿','(一)点儿'],['高兴','开心'],['不错','行'],['非常','太','真'],['努力','加油'],['想','愿意'],['打','弹'],['画','画儿']];
const each=(types,fn)=>{for(let r=0;r<60;r++)for(const w of ALL)for(const type of types){const q=C.question(w,type,C.list(VOC,w.l),rng,split);if(q)fn(q,w,type)}};

test('뜻이 비슷한 단어는 오답 보기로 나오지 않는다',()=>{each(['hz2ko','py2ko','ko2hz','au2hz','au2ko'],(q,w,type)=>{
 for(const o of q.options)if(!o.ok)for(const g of CONFUSE)assert.ok(!(g.includes(w.hz)&&g.includes(o.w.hz)),type+' '+w.hz+' / '+o.w.hz)})});

test('같은 소리 단어의 뜻은 오답 보기로 나오지 않는다',()=>{each(['py2ko','au2ko'],(q,w)=>{
 const homo=C.list(VOC,w.l).filter(x=>norm(x.py)==norm(w.py)).map(x=>x.ko);
 for(const o of q.options)if(!o.ok)assert.ok(!homo.includes(o.t),w.hz+' 보기에 '+o.t)})});

test('짝 맞추기에 비슷한 단어가 함께 나오지 않는다',()=>{for(let r=0;r<400;r++)for(const l of [1,2,3]){
 const m=C.test(C.list(VOC,l),C.list(VOC,l),rng,split).find(q=>q.type=='match');
 for(const g of CONFUSE)assert.ok(m.pairs.filter(p=>g.includes(p.hz)).length<2,m.pairs.map(p=>p.hz).join())}});

test('성조 문제: 실제로도 맞는 읽기는 오답으로 내지 않는다',()=>{
 const ban={'不见':['bùjiàn'],'不错':['bùcuò'],'不用':['bùyòng'],'一起':['yīqǐ'],'一定':['yīdìng'],'好久':['háojiǔ']};
 let hit=0;each(['tone'],(q,w)=>{if(!ban[w.hz])return;hit++;for(const o of q.options)assert.ok(!ban[w.hz].includes(o.t),w.hz+' '+o.t)});assert.ok(hit>100)});

test('괄호가 있는 병음은 조각과 보기에 괄호가 섞이지 않는다',()=>{each(['build'],q=>{for(const t of q.tiles)assert.ok(!/[()]/.test(t),t)});
 const w=ALL.find(x=>x.hz=='(一)点儿'),q=C.question(w,'build',C.list(VOC,3),rng,split);assert.deepEqual(q.answer,['yì','diǎnr'])});
