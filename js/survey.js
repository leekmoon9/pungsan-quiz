/* 설문조사 (v301에서 새로 만듦: 만족도·효율 평가와 다음에 고칠 것)
 * - 프로필의 「설문조사」 버튼을 누른 사람만 참여해요. 언제든 닫을 수 있고, 제출은 한 번만 돼요.
 * - 응답은 Supabase(survey2 테이블)에 저장해요. 이전 설문(survey 테이블)은 더 받지 않고, 결과만 같은 엑셀에 함께 내려받아요.
 * - app.js의 전역(NICK, R, DB, whoP, save, ls, ADMINMODE, AK, soonMsg)을 그대로 써요.
 */
(function () {
  'use strict';

  var FREQ = ['거의 매일', '시험 직전 며칠', '몇 번만', '거의 안 썼어요'];
  var SAT = ['매우 불만족', '매우 만족'];
  var EFF = ['전혀 아니었어요', '확실히 그랬어요'];
  var BEST = ['필기', '문제', '모의고사', '단어', '교과서 원문', '한능검'];
  var LEVEL = ['훨씬 쉬웠어요', '조금 쉬웠어요', '비슷했어요', '조금 어려웠어요', '훨씬 어려웠어요', '모르겠어요'];
  var BAD = ['문제 오류·해설 부족', '필기 읽기', '화면·버튼', '느림·오류', '원하는 과목 없음', '없어요'];
  var NONE = BAD[BAD.length - 1];
  var REC = ['꼭 할 거예요', '아마 할 거예요', '안 할 것 같아요'];
  var BAD_MAX = 2;
  var NQ = 7;            // 필수 문항 수
  // 이전 설문(v262~v300)의 선택지: 엑셀 요약에만 씀
  var OLD_SCH = ['풍산고', '미강고', '하남고', '기타 고등학교', '중학교'];
  var OLD_FEAT = ['필기', '어휘 문제', '기본 개념 문제', '실전 문제', '모의고사', '고난도 모의고사', '리더보드(랭킹)', '피드백'];
  var OLD_GAIN = ['예', '잘 모르겠으나 도움이 되었음', '아니요'];
  var OLD_RNG = ['10점 미만', '10~20점', '20~30점', '30~40점', '40~50점', '50점 이상'];
  var OLD_YN = ['예', '아니오'];
  var OLD_SCALE = ['매우 그렇다', '그렇다', '보통이다', '그렇지 않다', '전혀 그렇지 않다'];

  var A = null;          // 현재 응답
  var SCREEN = 'intro';  // intro | form | done
  var PREVIEW = false;   // 관리자 미리보기 (저장 안 함)
  var busy = false, checking = false;

  var $ = function (id) { return document.getElementById(id); };
  var E = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var dn = function (n) { return String(n).replace('|', ' '); };
  var say = function (m) { try { soonMsg(m); } catch (e) {} };

  function fresh() {
    return { freq: '', sat: 0, eff: 0, best: '', level: '', bad: [], rec: '', change: '' };
  }
  function draftKey() { return 'svd2:' + (typeof NICK !== 'undefined' ? NICK : ''); }
  function saveDraft() { try { ls(draftKey(), JSON.stringify(A)); } catch (e) {} }
  function loadDraft() {
    try {
      var d = JSON.parse(ls(draftKey()) || 'null');
      if (d && typeof d === 'object' && Array.isArray(d.bad)) return Object.assign(fresh(), d);
    } catch (e) {}
    return fresh();
  }

  function missing() {
    var m = [];
    [A.freq, A.sat, A.eff, A.best, A.level, A.bad.length, A.rec].forEach(function (v, i) { if (!v) m.push(String(i + 1)); });
    return m;
  }
  function answered() { return NQ - missing().length; }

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
      '.ysvb{display:block;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:15px;font:inherit;font-weight:700;font-size:17px;cursor:pointer;',
      'background:color-mix(in srgb,#8fb8ec 85%,transparent);color:#1d2b3a;box-shadow:0 4px 12px rgba(91,127,168,.28)}',
      '.ysvb:disabled{opacity:.4;box-shadow:none;cursor:default}',
      '.ysvmiss{text-align:center;font-size:13px;color:var(--mut);margin:0 0 8px}',
      '.ysvx{display:block;margin:6px auto 0;border:0;background:none;padding:10px 16px;font:inherit;font-size:14px;color:var(--mut);cursor:pointer}',
      '.ysvh .ysvx{float:right;margin:-8px -10px -8px 4px;padding:8px 10px}',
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
      '<button type="button" class="ysvb" data-a="start">설문 시작하기</button>' +
      '<button type="button" class="ysvx" data-a="close">나중에 할게요</button></div></div>';
  }

  function pills(act, list, cur) { return '<div class="ysvps">' + list.map(function (v) { return pill(act, v, v, cur === v); }).join('') + '</div>'; }
  function five(act, cur, ends) {
    return '<div class="ysvsc">' + [1, 2, 3, 4, 5].map(function (i) { return pill(act, String(i), i + '점', cur === i); }).join('') + '</div>' +
      '<div class="ysvcap"><span>' + ends[0] + '</span><span>' + ends[1] + '</span></div>';
  }

  function formHTML() {
    var n = answered(), miss = missing(), ok = !miss.length;
    var h = '<div class="ysvc"><div class="ysvh"><button type="button" class="ysvx" data-a="close">닫기</button><b>설문조사</b><span>' + n + ' / ' + NQ + ' 응답</span><div class="ysvbar"><i style="width:' + Math.round(n / NQ * 100) + '%"></i></div></div>';
    if (PREVIEW) h += '<div style="text-align:center"><span class="ysvpv">미리보기 · 저장되지 않아요</span></div>';

    h += qbox(1, '시험 준비할 때 풍산 학습을 얼마나 썼나요?', pills('freq', FREQ, A.freq));
    h += qbox(2, '풍산 학습에 전체적으로 얼마나 만족하나요?', five('sat', A.sat, SAT));
    h += qbox(3, '다른 방법으로 공부할 때보다 효율이 좋았나요?', five('eff', A.eff, EFF));
    h += qbox(4, '가장 도움이 된 것 하나를 골라 주세요.', pills('best', BEST, A.best));
    h += qbox(5, '앱의 문제는 실제 시험과 비교해 어땠나요?', pills('level', LEVEL, A.level));

    var full = A.bad.length >= BAD_MAX;
    h += qbox(6, '불편했던 점을 골라 주세요.',
      '<div class="ysvps">' + BAD.map(function (v) {
        var on = A.bad.indexOf(v) >= 0;
        return pill('bad', v, v, on, full && !on && v !== NONE ? 'dis' : '');
      }).join('') + '</div>', '2개까지 고를 수 있어요.');

    h += qbox(7, '친구에게 풍산 학습을 추천할 건가요?', pills('rec', REC, A.rec));

    h += '<div class="ysvs">선택</div>' +
      qbox(8, '딱 하나만 바꾼다면 무엇을 바꾸고 싶나요?', '<textarea id="svchange" maxlength="1000" placeholder="자유롭게 적어 주세요">' + E(A.change) + '</textarea>');

    h += '<div class="ysvmiss" id="svmiss">' + (ok ? '' : '아직 답하지 않은 필수 문항: ' + miss.join(', ') + '번') + '</div>' +
      '<button type="button" class="ysvb" id="svgo" data-a="submit"' + (ok ? '' : ' disabled') + '>제출하기</button></div>';
    return h;
  }

  function doneHTML() {
    return '<div class="ysvc"><div class="ysvi">' +
      '<h1>감사합니다.</h1>' +
      '<p class="ysvok" style="font-weight:500;line-height:1.7">답해 주신 내용으로<br>더 나아질게요.</p>' +
      '<button type="button" class="ysvb" data-a="close">닫기</button></div></div>';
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
    if (a === 'freq') A.freq = v;
    else if (a === 'sat') A.sat = +v;
    else if (a === 'eff') A.eff = +v;
    else if (a === 'best') A.best = v;
    else if (a === 'level') A.level = v;
    else if (a === 'rec') A.rec = v;
    else if (a === 'bad') {
      var i = A.bad.indexOf(v);
      if (i >= 0) A.bad.splice(i, 1);
      else if (v === NONE) A.bad = [NONE];
      else {
        A.bad = A.bad.filter(function (x) { return x !== NONE; });
        if (A.bad.length >= BAD_MAX) { say('2개까지 고를 수 있어요.'); return; }
        A.bad.push(v);
      }
    }
    saveDraft();
    paint(true);
  }

  function onInput(e) {
    if (e.target.id !== 'svchange') return;
    A.change = e.target.value;
    saveDraft();
  }

  function payload() {
    return {
      v: 2, school: (R && R._school) || '', grade: (R && R._grade) || 0,   // 프로필에서 자동으로 붙임
      freq: A.freq, sat: A.sat, eff: A.eff, best: A.best, level: A.level, bad: A.bad.slice(), rec: A.rec, change: A.change.trim()
    };
  }

  function markDone() {
    try { R._sv2 = 1; ls('sv2:' + NICK, '1'); ls(draftKey(), null); save(); } catch (e) {}
  }

  async function submit() {
    if (missing().length) return;
    if (PREVIEW) { SCREEN = 'done'; paint(false); return; }
    busy = true;
    var g = $('svgo');
    if (g) { g.disabled = true; g.textContent = '제출하는 중…'; }
    try {
      var r = await DB.rpc('survey2_submit', Object.assign(whoP(), { p_answers: payload() }));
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
    var redraw = !PREVIEW;
    var w = $('svw');
    if (w) w.remove();
    document.body.style.overflow = '';
    PREVIEW = false;
    if (redraw && typeof CURR !== 'undefined' && CURR === 'profile') profile();
  }

  /* ---------- 프로필 「설문조사」 버튼 ---------- */
  function done() { return !!(R && R._sv2) || !!ls('sv2:' + NICK); }
  window.svDone = done;
  window.svClose = close;
  window.svOpen = async function () {
    if (checking || $('svw')) return;
    if (done()) { say('이미 참여했어요. 감사합니다.'); return; }
    if (!DB) { say('서버에 연결되지 않았어요.'); return; }
    checking = true;
    try {
      var r = await DB.rpc('survey2_done', whoP());
      if (r.error || typeof r.data !== 'boolean') throw 0;
      if (r.data) { markDone(); say('이미 참여했어요. 감사합니다.'); if (CURR === 'profile') profile(); }  // 다른 기기에서 제출함
      else if (CURR === 'profile') open(false);
    } catch (e) { say('설문을 열지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); }
    checking = false;
  };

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

  function oldRows(list) {
    var head = ['제출 시각', '닉네임', '학번', '1. 학교', '2. 만족도(점)', '3. 마음에 든 기능 1', '3. 마음에 든 기능 2', '3. 기타 기능', '4. 성적 상승', '4-1. 과목별 성적 상승도', '5. 이해도 향상', '6. 자기주도 학습 의지', '7. 추천 의향', '8. 기말 이후 이용 의향', '서술 1. 좋았던 점', '서술 2. 아쉬운 점·바라는 점'];
    var rows = [head];
    list.forEach(function (x) {
      var a = x.answers || {}, f = a.feat || [], sj = a.subj || {};
      rows.push([kst(x.created_at), x.nick || '', x.sid || '', a.school || '', a.sat || '', f[0] || '', f[1] || '', a.featEtc || '', a.gain || '',
        Object.keys(sj).map(function (k) { return dn(k) + ': ' + sj[k]; }).join(' / '), a.understand || '', a.motivation || '', a.rec || '', a.next || '', a.good || '', a.bad || '']);
    });
    return rows;
  }

  function newRows(list) {
    var rows = [['제출 시각', '닉네임', '학번', '학교', '학년', '1. 사용 빈도', '2. 만족도(점)', '3. 효율(점)', '4. 도움 된 것', '5. 시험 대비 난이도', '6. 불편한 점', '7. 추천', '8. 바꾸고 싶은 것']];
    list.forEach(function (x) {
      var a = x.answers || {};
      rows.push([kst(x.created_at), x.nick || '', x.sid || '', a.school || '', a.grade || '', a.freq || '', a.sat || '', a.eff || '', a.best || '', a.level || '', (a.bad || []).join(' / '), a.rec || '', a.change || '']);
    });
    return rows;
  }

  function counter(list, rows) {
    var n = list.length;
    return function (title, opts, get) {
      opts.forEach(function (o) {
        var c = list.filter(function (x) { return get(x.answers || {}, o); }).length;
        rows.push([title, o, c, n ? Math.round(c / n * 1000) / 10 : 0]);
      });
    };
  }
  var avgOf = function (list, k) { return list.length ? Math.round(list.reduce(function (s, x) { return s + ((x.answers || {})[k] || 0); }, 0) / list.length * 100) / 100 : 0; };

  function newSummary(list) {
    var rows = [['문항', '선택지', '응답 수', '비율(%)'], ['전체 응답자', '', list.length, '']], add = counter(list, rows);
    var is = function (k) { return function (a, o) { return String(a[k]) === o; }; };
    add('1. 사용 빈도', FREQ, is('freq'));
    add('2. 만족도(점)', ['1', '2', '3', '4', '5'], is('sat'));
    rows.push(['2. 만족도 평균(점)', '', avgOf(list, 'sat'), '']);
    add('3. 효율(점)', ['1', '2', '3', '4', '5'], is('eff'));
    rows.push(['3. 효율 평균(점)', '', avgOf(list, 'eff'), '']);
    add('4. 도움 된 것', BEST, is('best'));
    add('5. 시험 대비 난이도', LEVEL, is('level'));
    add('6. 불편한 점', BAD, function (a, o) { return (a.bad || []).indexOf(o) >= 0; });
    add('7. 추천', REC, is('rec'));
    return rows;
  }

  function oldSummary(list) {
    var rows = [['문항', '선택지', '응답 수', '비율(%)']], n = list.length, add = counter(list, rows);
    rows.push(['전체 응답자', '', n, '']);
    add('1. 학교', OLD_SCH, function (a, o) { return a.school === o; });
    add('2. 만족도(점)', ['1', '2', '3', '4', '5'], function (a, o) { return String(a.sat) === o; });
    add('3. 마음에 든 기능', OLD_FEAT, function (a, o) { return (a.feat || []).indexOf(o) >= 0; });
    rows.push(['3. 마음에 든 기능', '기타', list.filter(function (x) { return x.answers && x.answers.featEtc; }).length, '']);
    add('4. 성적 상승', OLD_GAIN, function (a, o) { return a.gain === o; });
    add('5. 이해도 향상', OLD_SCALE, function (a, o) { return a.understand === o; });
    add('6. 자기주도 학습 의지', OLD_SCALE, function (a, o) { return a.motivation === o; });
    add('7. 추천 의향', OLD_YN, function (a, o) { return a.rec === o; });
    add('8. 기말 이후 이용 의향', OLD_YN, function (a, o) { return a.next === o; });
    var avg = list.length ? list.reduce(function (s, x) { return s + ((x.answers || {}).sat || 0); }, 0) / list.length : 0;
    rows.push(['2. 만족도 평균(점)', '', Math.round(avg * 100) / 100, '']);
    // 과목별 성적 상승 구간
    var subs = {};
    list.forEach(function (x) { var sj = (x.answers || {}).subj || {}; Object.keys(sj).forEach(function (k) { (subs[k] = subs[k] || {})[sj[k]] = ((subs[k] || {})[sj[k]] || 0) + 1; }); });
    Object.keys(subs).forEach(function (k) { OLD_RNG.forEach(function (r) { if (subs[k][r]) rows.push(['4-1. ' + dn(k), r, subs[k][r], '']); }); });
    return rows;
  }

  window.svExport = async function () {
    if (!DB || !AK()) { say('관리자 계정에서만 받을 수 있어요.'); return; }
    say('설문 결과를 불러오는 중…');
    try {
      // 새 설문과 이전 설문을 한 파일에 (이전 결과는 계속 남겨 둠)
      var rs = await Promise.all([DB.rpc('admin_survey2', { p_key: AK() }), DB.rpc('admin_survey', { p_key: AK() })]);
      if (rs.some(function (r) { return r.error || !Array.isArray(r.data); })) throw 0;
      var list = rs[0].data, old = rs[1].data;
      if (!list.length && !old.length) { say('아직 제출된 설문이 없어요.'); return; }
      var sheets = [];
      if (list.length) sheets.push({ name: '응답', rows: newRows(list), widths: [17, 14, 10, 13, 6, 16, 13, 11, 14, 18, 34, 16, 50] },
        { name: '요약', rows: newSummary(list), widths: [26, 28, 10, 10] });
      if (old.length) sheets.push({ name: '이전 설문 응답', rows: oldRows(old), widths: [17, 14, 10, 13, 11, 16, 16, 16, 24, 40, 22, 24, 11, 14, 50, 50] },
        { name: '이전 설문 요약', rows: oldSummary(old), widths: [26, 28, 10, 10] });
      var blob = xlsx(sheets);
      var d = new Date(Date.now() + 9 * 3600000), p = function (n) { return String(n).padStart(2, '0'); };
      var name = '풍산학습_설문결과_' + d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + '.xlsx';
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      say('새 설문 ' + list.length + '명, 이전 설문 ' + old.length + '명의 응답을 받았어요.');
    } catch (e) { say('받지 못했어요. 서버 설정(SQL)을 확인해 주세요.'); }
  };
  window.svPreview = function () { open(true); };
})();
