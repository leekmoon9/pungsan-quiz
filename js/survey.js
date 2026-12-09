/* 설문조사 (v262)
 * - 업데이트 후 처음 접속할 때 한 번만, 건너뛸 수 없게 나와요. 제출하면 다시 안 나와요.
 * - 응답은 Supabase(survey 테이블)에 저장하고, 관리자는 엑셀(.xlsx)로 내려받아요.
 * - app.js의 전역(NICK, R, DB, whoP, save, ls, COMMON, SUBJ, selOK, ADMINMODE, AK, esc)을 그대로 써요.
 * - 서버(SQL)가 아직 준비되지 않았으면 설문을 띄우지 않아요(앱이 막히지 않게).
 */
(function () {
  'use strict';

  var SCH = ['풍산고', '미강고', '하남고', '기타 고등학교', '중학교'];
  var FEAT = ['필기', '어휘 문제', '기본 개념 문제', '실전 문제', '모의고사', '고난도 모의고사', '리더보드(랭킹)', '피드백'];
  var GAIN = ['예', '잘 모르겠으나 도움이 되었음', '아니요'];
  var RNG = ['10점 미만', '10~20점', '20~30점', '30~40점', '40~50점', '50점 이상'];
  var YN = ['예', '아니오'];
  var SCALE = ['매우 그렇다', '그렇다', '보통이다', '그렇지 않다', '전혀 그렇지 않다'];
  var FEAT_MAX = 2;

  var A = null;          // 현재 응답
  var SCREEN = 'intro';  // intro | form | done
  var PREVIEW = false;   // 관리자 미리보기 (저장 안 함)
  var busy = false, checking = false, nextTry = 0;

  var $ = function (id) { return document.getElementById(id); };
  var E = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var dn = function (n) { return String(n).replace('|', ' '); };
  var say = function (m) { try { soonMsg(m); } catch (e) {} };

  function fresh() {
    return { school: '', sat: 0, feat: [], etcOn: false, etc: '', gain: '', subj: {}, understand: '', motivation: '', rec: '', next: '', good: '', bad: '' };
  }
  function draftKey() { return 'svd:' + (typeof NICK !== 'undefined' ? NICK : ''); }
  function saveDraft() { try { ls(draftKey(), JSON.stringify(A)); } catch (e) {} }
  function loadDraft() {
    try {
      var d = JSON.parse(ls(draftKey()) || 'null');
      if (d && typeof d === 'object' && Array.isArray(d.feat)) return Object.assign(fresh(), d);
    } catch (e) {}
    return fresh();
  }

  function subjList() {
    var sel = (typeof R !== 'undefined' && R && Array.isArray(R._sel)) ? R._sel : [];
    var set = {};
    COMMON.concat(sel).forEach(function (n) { set[n] = 1; });
    return SUBJ.reduce(function (a, r) { return a.concat(r); }, []).map(function (x) { return x[0]; }).filter(function (n) { return set[n]; });
  }
  var showGain = function () { return A.gain === GAIN[0] || A.gain === GAIN[1]; };

  function missing() {
    var m = [];
    if (!A.school) m.push('1');
    if (!A.sat) m.push('2');
    if (!(A.feat.length || A.etcOn) || (A.etcOn && !A.etc.trim())) m.push('3');
    if (!A.gain) m.push('4');
    if (showGain() && Object.keys(A.subj).some(function (k) { return !A.subj[k]; })) m.push('4-1');
    if (!A.understand) m.push('5');
    if (!A.motivation) m.push('6');
    if (!A.rec) m.push('7');
    if (!A.next) m.push('8');
    return m;
  }
  function answered() {
    var n = 0;
    if (A.school) n++;
    if (A.sat) n++;
    if ((A.feat.length || A.etcOn) && !(A.etcOn && !A.etc.trim())) n++;
    if (A.gain) n++;
    if (A.understand) n++;
    if (A.motivation) n++;
    if (A.rec) n++;
    if (A.next) n++;
    return n;
  }

  /* ---------- 화면 ---------- */
  function css() {
    if ($('svcss')) return;
    var s = document.createElement('style');
    s.id = 'svcss';
    s.textContent = [
      '.ysvw{position:fixed;inset:0;z-index:1000;overflow-y:auto;overflow-anchor:none;-webkit-overflow-scrolling:touch;background:var(--bg);',
      'background-image:linear-gradient(rgba(122,106,80,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(122,106,80,.07) 1px,transparent 1px);background-size:24px 24px;',
      'color:var(--tx);padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}',
      '#toast{z-index:100000}',
      '.ysvc{max-width:560px;margin:0 auto;padding:18px 16px 40px}',
      '.ysvi{min-height:calc(100vh - 80px);display:flex;flex-direction:column;justify-content:center;text-align:center;gap:8px}',
      '.ysvi h1{word-break:keep-all;font-size:30px;line-height:1.3;margin:0}',
      '.ysvi p{margin:0;color:var(--mut);font-size:15px;line-height:1.6}',
      '.ysvi .ysvok{color:var(--tx);font-weight:600;font-size:16px;margin-top:10px}',
      '.ysvi .ysvb{margin-top:22px}',
      '.ysvh{position:sticky;top:0;z-index:2;margin:0 -16px 14px;padding:10px 16px;background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border-bottom:1px solid var(--bd)}',
      '.ysvh b{font-size:15px}.ysvh span{float:right;font-size:13px;color:var(--mut)}',
      '.ysvbar{height:5px;border-radius:9px;background:var(--bd);margin-top:8px;overflow:hidden}.ysvbar i{display:block;height:100%;background:#8fb8ec;transition:width .25s}',
      '.ysvs{font-size:13px;color:var(--mut);margin:18px 2px 8px;font-weight:600}',
      '.ysvq{word-break:keep-all;background:var(--card);border:1.5px solid var(--bd);border-radius:14px;padding:16px 14px 14px;margin:0 0 12px;box-shadow:0 2px 0 rgba(120,100,70,.10)}',
      '.ysvq h3{margin:0 0 10px;font-size:16px;line-height:1.5;display:flex;gap:8px;word-break:keep-all}',
      '.ysvn{flex:none;color:var(--ac)}',
      '.ysvq .ysvn2{font-size:13px;color:var(--mut);margin:-4px 0 10px}',
      '.ysvps{display:flex;flex-wrap:wrap;gap:8px}',
      '.ysvp{border:1.5px solid var(--bd);background:#fff;border-radius:99px;padding:8px 14px;font:inherit;font-size:15px;color:var(--tx);cursor:pointer}',
      '.ysvp.on{background:#2a2620;color:#fbf8f1;border-color:#2a2620}',
      '.ysvp.dis{opacity:.4}',
      '.ysvsc{display:flex;gap:8px}.ysvsc .ysvp{flex:1;padding:12px 0;border-radius:12px;font-weight:700;font-size:17px}',
      '.ysvcap{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-top:6px}',
      '.ysvq input[type=text],.ysvq textarea{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid var(--bd);border-radius:12px;background:#fff;color:var(--tx);font:inherit;font-size:16px;text-align:left}',
      '.ysvq input[type=text]{margin-top:10px}',
      '.ysvq textarea{min-height:96px;resize:vertical}',
      '.ysvsub{border-top:1px dashed var(--bd);margin-top:12px;padding-top:12px}',
      '.ysvsub b{display:block;font-size:14px;margin-bottom:8px}',
      '.ysvgift{word-break:keep-all;font-size:13px;color:var(--mut);line-height:1.55;margin:-4px 2px 12px}',
      '.ysvb{display:block;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:15px;font:inherit;font-weight:700;font-size:17px;cursor:pointer;',
      'background:color-mix(in srgb,#8fb8ec 85%,transparent);color:#1d2b3a;box-shadow:0 4px 12px rgba(91,127,168,.28)}',
      '.ysvb:disabled{opacity:.4;box-shadow:none;cursor:default}',
      '.ysvmiss{text-align:center;font-size:13px;color:var(--mut);margin:0 0 8px}',
      '.ysvpv{display:inline-block;margin:0 0 8px;padding:3px 10px;border-radius:99px;background:#e3b55a;color:#2a2620;font-size:12px;font-weight:700}'
    ].join('');
    document.head.appendChild(s);
  }

  function pill(act, val, label, on, cls) {
    return '<button type="button" class="ysvp' + (on ? ' on' : '') + (cls ? ' ' + cls : '') + '" data-a="' + act + '" data-v="' + E(val) + '">' + E(label) + '</button>';
  }
  function qbox(n, title, body, note) {
    return '<section class="ysvq"><h3><span class="ysvn">' + n + '.</span><span>' + title + '</span></h3>' + (note ? '<div class="ysvn2">' + note + '</div>' : '') + body + '</section>';
  }

  function introHTML() {
    return '<div class="ysvc"><div class="ysvi">' +
      (PREVIEW ? '<div><span class="ysvpv">미리보기 · 저장되지 않아요</span></div>' : '') +
      '<h1>풍산학습 만족도 설문조사</h1>' +
      '<p>1분만 투자해 주세요.</p>' +
      '<p class="ysvok">설문을 마치면 바로 앱을 이용할 수 있어요.</p>' +
      '<button type="button" class="ysvb" data-a="start">설문 시작하기</button></div></div>';
  }

  function formHTML() {
    var n = answered(), miss = missing(), ok = !miss.length;
    var h = '<div class="ysvc"><div class="ysvh"><b>설문조사</b><span>' + n + ' / 8 응답</span><div class="ysvbar"><i style="width:' + Math.round(n / 8 * 100) + '%"></i></div></div>';
    if (PREVIEW) h += '<div style="text-align:center"><span class="ysvpv">미리보기 · 저장되지 않아요</span></div>';
    h += '<div class="ysvs">객관식 (필수)</div>';

    h += qbox(1, '재학 중인 학교가 어디인가요?', '<div class="ysvps">' + SCH.map(function (s) { return pill('school', s, s, A.school === s); }).join('') + '</div>');

    h += qbox(2, '풍산 학습의 전체적인 만족도는 어떤가요?',
      '<div class="ysvsc">' + [1, 2, 3, 4, 5].map(function (i) { return pill('sat', String(i), i + '점', A.sat === i); }).join('') + '</div>' +
      '<div class="ysvcap"><span>매우 불만족</span><span>매우 만족</span></div>');

    var full = A.feat.length >= FEAT_MAX;
    h += qbox(3, '앱 기능 중 가장 마음에 들었던 기능은 무엇인가요?',
      '<div class="ysvps">' + FEAT.map(function (f) {
        var on = A.feat.indexOf(f) >= 0;
        return pill('feat', f, f, on, full && !on ? 'dis' : '');
      }).join('') + pill('etc', '기타', '기타', A.etcOn) + '</div>' +
      (A.etcOn ? '<input type="text" id="svetc" maxlength="60" placeholder="어떤 기능인가요? (단답)" value="' + E(A.etc) + '">' : ''),
      '기능은 최대 2개까지 고를 수 있어요 (' + A.feat.length + '/2). 기타는 개수에 포함되지 않아요.');

    h += qbox(4, '이 앱으로 공부하고 전반적인 성적 상승이 있었나요?',
      '<div class="ysvps">' + GAIN.map(function (g) { return pill('gain', g, g, A.gain === g); }).join('') + '</div>' +
      (showGain() ? gainHTML() : ''));

    h += qbox(5, '학습한 내용을 이전보다 쉽게 이해할 수 있었나요?', '<div class="ysvps">' + SCALE.map(function (v) { return pill('understand', v, v, A.understand === v); }).join('') + '</div>');
    h += qbox(6, '풍산 퀴즈를 사용한 후 스스로 공부하려는 의지가 높아졌나요?', '<div class="ysvps">' + SCALE.map(function (v) { return pill('motivation', v, v, A.motivation === v); }).join('') + '</div>');
    h += qbox(7, '이 앱을 다른 친구들에게 추천해 줄 의향이 있나요?', '<div class="ysvps">' + YN.map(function (v) { return pill('rec', v, v, A.rec === v); }).join('') + '</div>');
    h += qbox(8, '이 앱을 기말고사 이후에도 업데이트하면 이용할 의향이 있나요?', '<div class="ysvps">' + YN.map(function (v) { return pill('next', v, v, A.next === v); }).join('') + '</div>');

    h += '<div class="ysvs">서술형 (선택)</div>' +
      '<div class="ysvgift">성실히 작성해 주신 분들 중 5명을 선정해 간식 기프티콘을 드려요.<br>기프티콘은 개인 메시지로 보내 드려요.</div>' +
      qbox(1, '이 앱에서 좋았던 점, 도움이 되었던 점을 작성해 주세요.', '<textarea id="svgood" maxlength="1000" placeholder="자유롭게 적어 주세요">' + E(A.good) + '</textarea>') +
      qbox(2, '이 앱에서 아쉬운 점과 앞으로 업데이트했으면 하는 점을 작성해 주세요.', '<textarea id="svbad" maxlength="1000" placeholder="자유롭게 적어 주세요">' + E(A.bad) + '</textarea>');

    h += '<div class="ysvmiss" id="svmiss">' + (ok ? '' : '아직 답하지 않은 필수 문항: ' + miss.join(', ') + '번') + '</div>' +
      '<button type="button" class="ysvb" id="svgo" data-a="submit"' + (ok ? '' : ' disabled') + '>제출하기</button></div>';
    return h;
  }

  function gainHTML() {
    var L = subjList();
    var h = '<div class="ysvsub"><b>4-1. 과목별 성적 상승도를 입력해 주세요. (선택)</b>' +
      '<div class="ysvn2" style="margin:0 0 8px;font-size:13px;color:var(--mut)">성적이 오른 과목을 고르고, 오른 점수 구간을 골라 주세요.</div>' +
      '<div class="ysvps">' + L.map(function (s) { return pill('subj', s, dn(s), s in A.subj); }).join('') + '</div>';
    L.forEach(function (s) {
      if (!(s in A.subj)) return;
      h += '<div class="ysvsub"><b>' + E(dn(s)) + '</b><div class="ysvps">' +
        RNG.map(function (r) { return pill('rng:' + s, r, r, A.subj[s] === r); }).join('') + '</div></div>';
    });
    return h + '</div>';
  }

  function doneHTML() {
    return '<div class="ysvc"><div class="ysvi">' +
      '<h1>감사합니다.</h1>' +
      '<p class="ysvok" style="font-weight:500;line-height:1.7">풍산학습은 기말 이후에도 3학년 내신과<br>정시 대비 과목 업데이트가 있을 예정이니<br>함께 해주세요.</p>' +
      '<button type="button" class="ysvb" data-a="close">앱 시작하기</button></div></div>';
  }

  function paint(keepScroll) {
    var w = $('svw');
    if (!w) return;
    var top = w.scrollTop;
    w.innerHTML = SCREEN === 'intro' ? introHTML() : SCREEN === 'form' ? formHTML() : doneHTML();
    w.scrollTop = keepScroll ? top : 0;
  }

  /* ---------- 동작 ---------- */
  function onClick(e) {
    var b = e.target.closest ? e.target.closest('[data-a]') : null;
    if (!b || busy) return;
    var a = b.dataset.a, v = b.dataset.v;
    if (a === 'start') { SCREEN = 'form'; paint(false); return; }
    if (a === 'close') { close(); return; }
    if (a === 'submit') { submit(); return; }
    if (a === 'school') A.school = v;
    else if (a === 'sat') A.sat = +v;
    else if (a === 'feat') {
      var i = A.feat.indexOf(v);
      if (i >= 0) A.feat.splice(i, 1);
      else if (A.feat.length >= FEAT_MAX) { say('기능은 최대 2개까지 고를 수 있어요.'); return; }
      else A.feat.push(v);
    }
    else if (a === 'etc') { A.etcOn = !A.etcOn; if (!A.etcOn) A.etc = ''; }
    else if (a === 'gain') { A.gain = v; if (!showGain()) A.subj = {}; }
    else if (a === 'subj') { if (v in A.subj) delete A.subj[v]; else A.subj[v] = ''; }
    else if (a.indexOf('rng:') === 0) A.subj[a.slice(4)] = v;
    else if (a === 'understand') A.understand = v;
    else if (a === 'motivation') A.motivation = v;
    else if (a === 'rec') A.rec = v;
    else if (a === 'next') A.next = v;
    saveDraft();
    paint(true);
    if (a === 'etc' && A.etcOn) { var t = $('svetc'); if (t) t.focus(); }
  }

  function onInput(e) {
    var t = e.target;
    if (t.id === 'svetc') A.etc = t.value;
    else if (t.id === 'svgood') A.good = t.value;
    else if (t.id === 'svbad') A.bad = t.value;
    else return;
    saveDraft();
    if (t.id === 'svetc') refreshSubmit();
  }

  function refreshSubmit() {
    var miss = missing(), g = $('svgo'), m = $('svmiss');
    if (g) g.disabled = !!miss.length;
    if (m) m.textContent = miss.length ? '아직 답하지 않은 필수 문항: ' + miss.join(', ') + '번' : '';
    var span = document.querySelector('.ysvh span'), bar = document.querySelector('.ysvbar i'), n = answered();
    if (span) span.textContent = n + ' / 8 응답';
    if (bar) bar.style.width = Math.round(n / 8 * 100) + '%';
  }

  function payload() {
    var subj = {};
    if (showGain()) Object.keys(A.subj).forEach(function (k) { if (A.subj[k]) subj[k] = A.subj[k]; });
    return {
      v: 1, school: A.school, sat: A.sat, feat: A.feat.slice(), featEtc: A.etcOn ? A.etc.trim() : '',
      gain: A.gain, subj: subj, understand: A.understand, motivation: A.motivation, rec: A.rec, next: A.next, good: A.good.trim(), bad: A.bad.trim()
    };
  }

  function markDone() {
    try { R._sv = 1; ls('sv:' + NICK, '1'); ls(draftKey(), null); save(); } catch (e) {}
  }

  async function submit() {
    if (missing().length) return;
    if (PREVIEW) { SCREEN = 'done'; paint(false); return; }
    busy = true;
    var g = $('svgo');
    if (g) { g.disabled = true; g.textContent = '제출하는 중…'; }
    try {
      var r = await DB.rpc('survey_submit', Object.assign(whoP(), { p_answers: payload() }));
      if (r.error || (r.data !== 'ok' && r.data !== 'dup')) throw 0;
      markDone();
      SCREEN = 'done';
      paint(false);
    } catch (e) {
      say('제출하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.');
      if (g) { g.disabled = false; g.textContent = '제출하기'; }
    }
    busy = false;
  }

  function open(preview) {
    if ($('svw')) return;
    css();
    PREVIEW = !!preview;
    A = PREVIEW ? fresh() : loadDraft();
    SCREEN = 'intro';
    var w = document.createElement('div');
    w.id = 'svw';
    w.className = 'ysvw';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.addEventListener('click', onClick);
    w.addEventListener('input', onInput);
    document.body.appendChild(w);
    document.body.style.overflow = 'hidden';
    paint(false);
  }

  function close() {
    var w = $('svw');
    if (w) w.remove();
    document.body.style.overflow = '';
    PREVIEW = false;
  }

  /* ---------- 첫 접속 확인 ---------- */
  async function gate() {
    try {
      // 기존 이용자는 즉시 참여, 신규 가입자는 2026-12-12 00:00 KST부터 참여
      if (R && R._svNew && Date.now() < Date.parse('2026-12-11T15:00:00Z')) return;
      if (checking || $('svw') || Date.now() < nextTry) return;
      if (typeof NICK === 'undefined' || !NICK || typeof R === 'undefined' || !R || !DB) return;
      if (ADMINMODE || NICK === ADM_NICK) return;      // 관리자 계정은 건너뜀
      if (!selOK()) return;                            // 선택과목을 먼저 고른 뒤에
      if (R._sv || ls('sv:' + NICK)) return;
      if (document.hidden) return;
      checking = true;
      var r = await DB.rpc('survey_done', whoP());
      checking = false;
      if (r.error || typeof r.data !== 'boolean') { nextTry = Date.now() + 60000; return; } // 서버 준비 전이면 건너뜀
      if (r.data) { markDone(); return; }              // 다른 기기에서 이미 제출함
      open(false);
    } catch (e) { checking = false; nextTry = Date.now() + 60000; }
  }
  setInterval(gate, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(gate, 600); });

  /* ---------- 관리자: 엑셀(.xlsx) 내려받기 ---------- */
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return function (b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  })();

  function zip(files) {  // 압축 없이 묶는 가장 단순한 zip (xlsx는 이것으로 충분)
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    var u16 = function (v) { return [v & 255, (v >> 8) & 255]; };
    var u32 = function (v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; };
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = CRC(data);
      var lh = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(lh), name, data);
      cd.push([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off)), Array.from(name));
      off += lh.length + name.length + data.length;
    });
    var cdBytes = [].concat.apply([], cd);
    var end = [].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdBytes.length), u32(off), u16(0));
    return new Blob(parts.concat([new Uint8Array(cdBytes), new Uint8Array(end)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  var X = function (s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
  function col(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sheet(rows, widths) {
    var h = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' +
      widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>';
    rows.forEach(function (r, ri) {
      h += '<row r="' + (ri + 1) + '">';
      r.forEach(function (v, ci) {
        if (v === '' || v == null) return;
        var ref = col(ci) + (ri + 1), st = ri === 0 ? 1 : 2;
        h += typeof v === 'number'
          ? '<c r="' + ref + '" s="' + st + '"><v>' + v + '</v></c>'
          : '<c r="' + ref + '" s="' + st + '" t="inlineStr"><is><t xml:space="preserve">' + X(v) + '</t></is></c>';
      });
      h += '</row>';
    });
    return h + '</sheetData></worksheet>';
  }

  function xlsx(sheets) {  // sheets: [{name, rows, widths}]
    var files = [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        sheets.map(function (s, i) { return '<sheet name="' + X(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Malgun Gothic"/></font><font><b/><sz val="11"/><name val="Malgun Gothic"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF6"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ];
    sheets.forEach(function (s, i) { files.push(['xl/worksheets/sheet' + (i + 1) + '.xml', sheet(s.rows, s.widths)]); });
    return zip(files);
  }

  function kst(iso) {
    var d = new Date(new Date(iso).getTime() + 9 * 3600000);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
  }

  function buildRows(list) {
    var head = ['제출 시각', '닉네임', '학번', '1. 학교', '2. 만족도(점)', '3. 마음에 든 기능 1', '3. 마음에 든 기능 2', '3. 기타 기능', '4. 성적 상승', '4-1. 과목별 성적 상승도', '5. 이해도 향상', '6. 자기주도 학습 의지', '7. 추천 의향', '8. 기말 이후 이용 의향', '서술 1. 좋았던 점', '서술 2. 아쉬운 점·바라는 점'];
    var rows = [head];
    list.forEach(function (x) {
      var a = x.answers || {}, f = a.feat || [], sj = a.subj || {};
      rows.push([kst(x.created_at), x.nick || '', x.sid || '', a.school || '', a.sat || '', f[0] || '', f[1] || '', a.featEtc || '', a.gain || '',
        Object.keys(sj).map(function (k) { return dn(k) + ': ' + sj[k]; }).join(' / '), a.understand || '', a.motivation || '', a.rec || '', a.next || '', a.good || '', a.bad || '']);
    });
    return rows;
  }

  function buildSummary(list) {
    var rows = [['문항', '선택지', '응답 수', '비율(%)']], n = list.length;
    var add = function (title, opts, get) {
      opts.forEach(function (o) {
        var c = list.filter(function (x) { return get(x.answers || {}, o); }).length;
        rows.push([title, o, c, n ? Math.round(c / n * 1000) / 10 : 0]);
      });
    };
    rows.push(['전체 응답자', '', n, '']);
    add('1. 학교', SCH, function (a, o) { return a.school === o; });
    add('2. 만족도(점)', ['1', '2', '3', '4', '5'], function (a, o) { return String(a.sat) === o; });
    add('3. 마음에 든 기능', FEAT, function (a, o) { return (a.feat || []).indexOf(o) >= 0; });
    rows.push(['3. 마음에 든 기능', '기타', list.filter(function (x) { return x.answers && x.answers.featEtc; }).length, '']);
    add('4. 성적 상승', GAIN, function (a, o) { return a.gain === o; });
    add('5. 이해도 향상', SCALE, function (a, o) { return a.understand === o; });
    add('6. 자기주도 학습 의지', SCALE, function (a, o) { return a.motivation === o; });
    add('7. 추천 의향', YN, function (a, o) { return a.rec === o; });
    add('8. 기말 이후 이용 의향', YN, function (a, o) { return a.next === o; });
    var avg = list.length ? list.reduce(function (s, x) { return s + ((x.answers || {}).sat || 0); }, 0) / list.length : 0;
    rows.push(['2. 만족도 평균(점)', '', Math.round(avg * 100) / 100, '']);
    // 과목별 성적 상승 구간
    var subs = {};
    list.forEach(function (x) { var sj = (x.answers || {}).subj || {}; Object.keys(sj).forEach(function (k) { (subs[k] = subs[k] || {})[sj[k]] = ((subs[k] || {})[sj[k]] || 0) + 1; }); });
    Object.keys(subs).forEach(function (k) { RNG.forEach(function (r) { if (subs[k][r]) rows.push(['4-1. ' + dn(k), r, subs[k][r], '']); }); });
    return rows;
  }

  window.svExport = async function () {
    if (!DB || !AK()) { say('관리자 계정에서만 받을 수 있어요.'); return; }
    say('설문 결과를 불러오는 중…');
    try {
      var r = await DB.rpc('admin_survey', { p_key: AK() });
      if (r.error || !Array.isArray(r.data)) throw 0;
      var list = r.data;
      if (!list.length) { say('아직 제출된 설문이 없어요.'); return; }
      var blob = xlsx([
        { name: '응답', rows: buildRows(list), widths: [17, 14, 10, 13, 11, 16, 16, 16, 24, 40, 22, 24, 11, 14, 50, 50] },
        { name: '요약', rows: buildSummary(list), widths: [26, 28, 10, 10] }
      ]);
      var d = new Date(Date.now() + 9 * 3600000), p = function (n) { return String(n).padStart(2, '0'); };
      var name = '풍산학습_설문결과_' + d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + '.xlsx';
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      say(list.length + '명의 응답을 엑셀로 받았어요.');
    } catch (e) { say('받지 못했어요. 서버 설정(SQL)을 확인해 주세요.'); }
  };
  window.svPreview = function () { open(true); };
})();
