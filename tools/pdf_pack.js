// 필기 PDF를 암호화해서 앱의 '필기 PDF 받기'에 넣음 (pdf/pN.bin + js/app.js의 PDFL·PDFV)
// 처음 한 번: node tools/pdf_pack.js key        관리자 키를 물어보고 PDF 열쇠를 저장소 밖(사용자 폴더의 .pungsan-pdf-key)에 저장
// 넣기:       node tools/pdf_pack.js <PDF 폴더>  폴더 안의 <과목>.pdf 를 모두 넣음. 처음 보는 과목은 목록에 새로 추가
// 열쇠는 화면에 찍지도, 커밋하지도 않는다
const fs=require('fs'),path=require('path'),os=require('os'),{webcrypto:W}=require('crypto'),ROOT=path.join(__dirname,'..'),KF=path.join(os.homedir(),'.pungsan-pdf-key'),APP=path.join(ROOT,'js/app.js'),bin=i=>path.join(ROOT,'pdf',`p${i}.bin`);
const imp=(k,u)=>W.subtle.importKey('raw',k,'AES-GCM',false,u),dec=async(k,u)=>Buffer.from(await W.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},await imp(k,['decrypt']),u.subarray(12)));
const die=m=>{console.log(m);process.exit(1)};
const ask=q=>new Promise(r=>{const i=process.stdin;if(!i.isTTY)die('터미널에서 직접 실행해 주세요.');process.stdout.write(q);i.setRawMode(true);i.resume();i.setEncoding('utf8');let s='';i.on('data',d=>{for(const c of d){if(c=='\r'||c=='\n'){i.setRawMode(false);i.pause();process.stdout.write('\n');return r(s.trim())}if(c=='\u0003')process.exit(1);if(c=='\b'||c=='\u007f')s=s.slice(0,-1);else if(c>=' ')s+=c}})});
// 관리자 링크를 통째로 붙여도, 따옴표가 섞여도 키만 뽑는다. 아무것도 안 치고 Enter면 복사해 둔 것을 읽는다
const clip=()=>{try{return require('child_process').execFileSync('powershell',['-NoProfile','-Command','Get-Clipboard -Raw'],{encoding:'utf8'})}catch(e){return ''}};
const clean=v=>{const t=String(v).replace(/\x1b?\[20[01]~/g,'').replace(/["'`\s\x00-\x1f]/g,''),m=t.match(/#[ks]=([A-Za-z0-9]{16,64})/);return m?m[1]:/^[A-Za-z0-9]{16,64}$/.test(t)?t:''};
const opens=async k=>{try{return (await dec(k,fs.readFileSync(bin(0)))).subarray(0,5).toString()=='%PDF-'}catch(e){return false}};
async function key(){const a=fs.readFileSync(APP,'utf8'),g=n=>(a.match(new RegExp(n+"\\s*=\\s*['\"]([^'\"]+)['\"]"))||[])[1],u=g('SB_URL'),s=g('SB_KEY');if(!u||!s)die('app.js에서 서버 주소를 찾지 못했어요.');
 console.log('관리자 링크(또는 키)를 복사한 뒤 여기서 Enter만 누르세요. 직접 붙여넣어도 돼요.');const typed=await ask('입력(화면에 안 보여요): '),ak=clean(typed||clip());
 if(!ak)die(typed?'넣은 값이 관리자 키 모양이 아니에요. 관리자 링크 전체를 복사해서 다시 해 주세요.':'복사해 둔 내용에 관리자 키가 없어요. 관리자 링크 전체를 복사한 뒤 다시 해 주세요.');const r=await fetch(u+'/rest/v1/rpc/staff_pdf_key',{method:'POST',headers:{apikey:s,Authorization:'Bearer '+s,'Content-Type':'application/json'},body:JSON.stringify({p_key:ak})}),d=r.ok?await r.json():null;
 if(typeof d!='string')die(r.ok?'서버가 이 키를 거절했어요. 지금 쓰는 관리자 링크가 맞는지 확인해 주세요.':'서버에 연결하지 못했어요('+r.status+'). 잠시 뒤 다시 해 주세요.');if(!await opens(Buffer.from(d,'base64')))die('받은 열쇠로 지금 PDF가 열리지 않아요.');fs.writeFileSync(KF,d,{mode:0o600});console.log('저장했어요. 이제 PDF를 넣을 수 있어요.')}
async function pack(dir){if(!fs.existsSync(KF))die('먼저 node tools/pdf_pack.js key 를 실행해 주세요.');const k=Buffer.from(fs.readFileSync(KF,'utf8').trim(),'base64');if(!await opens(k))die('저장된 열쇠로 지금 PDF가 열리지 않아요.');
 let a=fs.readFileSync(APP,'utf8');const m=a.match(/const PDFV=(\d+),PDFL=(\[\[.*?\]\]);/);if(!m)die('app.js에서 PDFL을 찾지 못했어요.');const L=JSON.parse(m[2].replace(/'/g,'"')),F=fs.readdirSync(dir).filter(f=>f.endsWith('.pdf'));if(!F.length)die('폴더에 PDF가 없어요.');
 const ek=await imp(k,['encrypt']);for(const f of F){const n=f.slice(0,-4).normalize('NFC'),d=fs.readFileSync(path.join(dir,f));if(d.subarray(0,5)!='%PDF-')die(f+': PDF가 아니에요.');let x=L.find(v=>v[1]==n);if(!x)L.push(x=[Math.max(-1,...L.map(v=>v[0]))+1,n,0]);
  const iv=W.getRandomValues(new Uint8Array(12)),out=Buffer.concat([iv,Buffer.from(await W.subtle.encrypt({name:'AES-GCM',iv},ek,d))]);if(!(await dec(k,out)).equals(d))die(f+': 암호화 확인 실패');fs.writeFileSync(bin(x[0]),out);x[2]=d.length;console.log(`${n} → p${x[0]}.bin ${(d.length/1048576).toFixed(1)}MB`)}
 const od=[...a.match(/const SUBJ=.*?;/)[0].matchAll(/\['([^']+)','\w'/g)].map(v=>v[1].replace(/[|\s]/g,'')),ix=n=>{const i=od.indexOf(n);return i<0?99:i};L.sort((p,q)=>ix(p[1])-ix(q[1]));
 a=a.replace(m[0],()=>`const PDFV=${+m[1]+1},PDFL=[${L.map(([i,n,z])=>`[${i},'${n}',${z}]`).join(',')}];`);fs.writeFileSync(APP,a);console.log(`${F.length}과목을 넣었어요. 배포할 때 sw.js·APPV·index.html 버전을 올려 주세요.`)}
const c=process.argv[2];c=='key'?key():c?pack(c):die('사용: node tools/pdf_pack.js key | <PDF 폴더>');
