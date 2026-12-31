/* 통합앱 공통 화면 조각 — 13과목 고르기 창, 홈의 어휘·한자 칸, 기록·초기화·버전 안내, 화면 사이 이동
   두 학습 엔진(grammar·vocab)이 함께 쓰고, 화면 전환은 바깥 틀(index.html의 TONGHAP_HOST)이 맡는다. */
(function () {
  'use strict';
  var NS = 'kg_all_v1.', C = window.TONGHAP_CORE;
  var m = document.querySelector('meta[name="tonghap-app"]'), APP = m ? m.getAttribute('content') : '';
  var HOST = null;
  try { if (window.parent !== window && window.parent.TONGHAP_HOST) HOST = window.parent.TONGHAP_HOST; } catch (e) {}

  var SUBJ = [
    ['pos', '품사', '품', '#F6A5A8', '#D9787C'], ['morph', '형태소', '형', '#F9C08A', '#DB9A5C'], ['syn', '문장성분', '문', '#9FD2F4', '#6EAED6'],
    ['phon', '음운', '음', '#C7B0F0', '#A084D3'], ['word', '단어', '단', '#A3E0BE', '#73BD94'], ['sent', '문장 구조', '구', '#95DCD6', '#63B9B2'],
    ['expr', '문장 표현', '표', '#F5A9CC', '#D67CA6'], ['mk', '중세 국어', '옛', '#D7BE9E', '#B39574'], ['norm', '맞춤법', '맞', '#F4DC86', '#D2B653'],
    ['g7', '7학년 어휘', '7', '#CBE69A', '#A2C46B'], ['g8', '8학년 어휘', '8', '#AFBCF3', '#8292D6'], ['g9', '9학년 어휘', '9', '#E2B4EA', '#C287CC'], ['hanja', '한자', '漢', '#9EC0D9', '#6F98B8']
  ].map(function (a, i) { return { id: a[0], name: a[1], icon: a[2], c: a[3], d: a[4], app: i < 9 ? 'grammar' : 'vocab' }; }); /* v1.101: 과목마다 다른 파스텔 색 (Nam) */
  var TOTAL = { g7: 76, g8: 61, g9: 44, hanja: 351 }; /* v1.136: 교재에 있는데 문제가 없던 낱말까지 넣은 퀴즈 수 */
  /* v1.101: 모든 길 맵이 같이 쓰는 '지금 단계' 테두리 — 단추 윗면과 같은 기울기로 겹쳐 두고,
     단추 가장자리에서 밖으로 커졌다가 다시 가장자리로 돌아온다. 색은 과목 파스텔 색 (Nam) */
  function ring(id, total, done, L, T, w, h, kind) {
    /* v1.110: 단추 전체(윗면+옆면)를 가운데에 두고 일정한 간격으로 둘러싼 고리. 끝낸 회차는 과목 색, 남은 회차는 연한 회색.
       고리는 단추와 같은 기울기로 겹쳐 두고 1.3배~1.5배 사이에서 커졌다 작아진다 (Nam) */
    var s = info(id), c = s ? s.c : '#9FD46E', d = s ? s.d : '#62B02A';
    var n = Math.max(1, total || 1), k = Math.max(0, Math.min(n, done || 0)), out = '', cx = 50, cy = 50, r = 46;
    /* v1.112: 회차가 하나뿐인 단계도 고리를 칸으로 나눠 보이게 (3칸, 끝내면 모두 채움). 안 끝낸 칸은 늘 회색 (Nam) */
    if (n === 1) { n = 3; k = k >= 1 ? 3 : 0; }
    {
      var gap = 16, step = 360 / n;
      for (var i = 0; i < n; i++) {
        var a0 = (-90 + i * step + gap / 2) * Math.PI / 180, a1 = (-90 + (i + 1) * step - gap / 2) * Math.PI / 180;
        var arc = 'M ' + (cx + r * Math.cos(a0)).toFixed(2) + ' ' + (cy + r * Math.sin(a0)).toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + ((step - gap) > 180 ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(2) + ' ' + (cy + r * Math.sin(a1)).toFixed(2) ;
        /* v1.113: 칸마다 짙은 테두리를 둘러 밝은 바탕에서도 끝낸 칸·남은 칸이 뚜렷하게 */
        out += '<path d="' + arc + '" fill="none" stroke="' + (i < k ? '#4A4E62' : '#787D90') + '" stroke-width="9.6" stroke-linecap="round"/><path d="' + arc + '" fill="none" stroke="' + (i < k ? d : '#E4E6EC') + '" stroke-width="6.4" stroke-linecap="round"/>';
      }
    }
    return '<span class="thu-ring' + (kind === 'still' ? ' thu-ring-st' : '') + '" aria-hidden="true" style="left:' + L + 'px;top:' + T + 'px;width:' + w + 'px;height:' + (h + 7) + 'px;--thu-rd:' + d + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' + out + '</svg></span>';
  }
  /* v1.112: 문제 화면이 아래로 내려간 채 시작되던 문제 (Nam).
     원인: 문제 화면 아래 여백이 고정된 아래 막대(남은 시간·확인 단추)보다 훨씬 커서(240px) 화면에 다 들어가는 문제도 위아래로 밀렸고,
     길 맵에서 내려 둔 위치·휴대폰 주소창 움직임에 따라 그만큼 내려간 채 보였다.
     고침: 아래 여백을 실제 아래 막대 높이에 맞추고, 문제를 처음 그릴 때는 사용자가 손대기 전까지 잠깐 맨 위를 지킨다. */
  var _touchT = 0;
  try { ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { _touchT = Date.now(); }, { passive: true, capture: true }); }); } catch (e) {}
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  function toTop() { try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {} }
  /* v1.113: 아래 막대 높이는 움직임(transform)에 흔들리지 않는 offsetHeight로 잰다.
     해설 창이 화면 절반보다 길 때도 빠뜨리지 않고, 시간 막대가 아직 안 떴을 때는 그 자리를 미리 비워 둔다 */
  var _fbsRO = null, _fbsEl = null;
  function quizPad() {
    var fx = document.querySelector('#sk .sk-fxb'), fb = document.querySelector('#sk .sk-fbs'), tm = document.querySelector('.skx-tmr'), p = 24;
    function low(el) { var c = window.getComputedStyle(el); return c.position === 'fixed' && c.display !== 'none' && c.visibility !== 'hidden' ? el.offsetHeight + Math.max(0, parseFloat(c.bottom) || 0) : 0; }
    if (fb) p = Math.max(p, low(fb) + 16);
    if (fx) p = Math.max(p, low(fx) + (window.last ? 0 : (tm ? tm.offsetHeight : 0) || 44) + 26);
    return Math.round(p);
  }
  function quizFit(first) {
    try {
      var ph = document.querySelector('#sk .sk-ph'); if (!ph) return;
      var set = function () { try { if (ph.isConnected) ph.style.setProperty('padding-bottom', quizPad() + 'px', 'important'); } catch (e) {} };
      set();
      var fb = document.querySelector('#sk .sk-fbs');
      if (fb !== _fbsEl) { /* 해설을 펼치거나 글꼴이 늦게 떠서 창 높이가 달라져도 따라간다 */
        if (_fbsRO) { _fbsRO.disconnect(); _fbsRO = null; } _fbsEl = fb;
        if (fb && window.ResizeObserver) { _fbsRO = new ResizeObserver(set); _fbsRO.observe(fb); }
      }
      ph.style.setProperty('overflow-anchor', 'none', 'important');
      if (first) {
        var t0 = Date.now();
        toTop();
        [0, 60, 160, 320, 600, 1000].forEach(function (ms) { setTimeout(function () { if (_touchT > t0) return; toTop(); }, ms); });
        try { requestAnimationFrame(function () { if (_touchT <= t0) toTop(); }); } catch (e) {}
      }
    } catch (e) {}
  }
  /* v1.115: 보물 상자를 열 때 나오는 보상 창 — 문법·어휘·한자가 같은 창을 쓴다. o = { gem, xp, title, onClose } */
  function chestFX(o) {
    o = o || {};
    var calm = document.documentElement.hasAttribute('data-calm'); try { calm = calm || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var old = document.getElementById('thu-cx'); if (old) old.remove();
    var got = [o.gem ? '다이아 +' + o.gem : '', o.xp ? 'XP +' + o.xp : ''].filter(Boolean).join(' · ');
    var ov = document.createElement('div'); ov.id = 'thu-cx'; ov.className = calm ? 'is-calm is-open' : '';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '보물 상자 보상');
    ov.innerHTML = '<div class="thu-cx-card"><div class="thu-cx-stage">' + chest(calm ? 'open' : 'ready') + '</div><b class="thu-cx-got">' + got + '</b><h2>' + (o.title || '보물 상자를 열었어요!') + '</h2><p>받은 보상은 바로 저장됐어요.</p><button type="button">확인</button></div>';
    document.body.appendChild(ov);
    var back = document.activeElement, bt = ov.querySelector('button');
    function close() { if (!ov.parentNode) return; ov.remove(); document.removeEventListener('keydown', key, true); try { if (o.onClose) o.onClose(); } catch (e) {} try { if (back && back.isConnected) back.focus({ preventScroll: true }); } catch (e) {} }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { e.preventDefault(); bt.focus(); } }
    document.addEventListener('keydown', key, true);
    ov.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === ov || e.target === bt) close(); });
    try { bt.focus({ preventScroll: true }); } catch (e) {}
    if (!calm) setTimeout(function () { ov.classList.add('is-shake'); setTimeout(function () { ov.classList.remove('is-shake'); ov.classList.add('is-open'); ov.querySelector('.thu-cx-stage').innerHTML = chest('open'); }, 420); }, 60);
  }
  /* v1.113: 길 위 보물 상자를 단추와 같은 질감으로 (Nam) — 납작한 우리 상자 그림: 아랫면 두께(진한 색), 윗면 흰 광택 두 줄.
     mode: ready(열 수 있음)·locked(잠김)·claimed(이미 엶) */
  /* v1.114: 길 옆 미니게임 자리(폭 76px). 앞뒤 단추(반지름 36px)와 가장 넓게 벌어지는 쪽을 고른다 */
  function mgPlace(a, b, MW, force) {
    var xs = [a, b].filter(Boolean).map(function (p) { return p.x; }), lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs), L = 38, R = MW - 38;
    var side = force || ((lo - L) >= (R - hi) ? -1 : 1);
    return { side: side, x: side < 0 ? Math.max(L, lo - 112) : Math.min(R, hi + 112) };
  }
  function chest(mode, cls) {
    var shine = mode === 'open', m = mode === 'openable' ? 'ready' : shine ? 'claimed' : (mode || 'locked'); /* open: 막 연 금빛 상자(보상 창), claimed: 길에 남는 빈 상자 */
    var C = m === 'locked' ? { lid: '#E4E5EE', body: '#D9DBE5', side: '#C3C6D3', band: '#C9CCD8', latch: '#AEB2C2', key: '#8E93A6', line: '#787D90' }
      /* v1.115: 이미 연 상자는 푸른빛으로 — 아직 안 연 금색 상자와 한눈에 구별되게 */
      : m === 'claimed' && !shine ? { lid: '#B7D0E8', body: '#8DB4D8', side: '#6A93BA', band: '#7FA8CE', latch: '#E8F1FA', key: '#6A93BA', line: '#2F5577' }
      : m === 'claimed' ? { lid: '#FBE3A6', body: '#F6D48A', side: '#DDB466', band: '#EEC877', latch: '#FFF4D6', key: '#D9A84A', line: '#94661C' }
      : { lid: '#FFCF55', body: '#F7BC3B', side: '#D9962A', band: '#E8A833', latch: '#FFF6DC', key: '#C98420', line: '#94611A' };
    var lidY = m === 'claimed' ? -3 : 0, lidR = m === 'claimed' ? ' rotate(14 58 24)' : '';
    var gloss = m === 'locked' ? '' : '<path d="M17 30 L27 22 L31 22 L21 30 Z M25 30 L35 22 L37 22 L27 30 Z" fill="#fff" opacity=".45"/>';
    return '<svg class="thu-chest is-' + m + (cls ? ' ' + cls : '') + '" viewBox="0 0 64 60" width="60" height="56" overflow="visible" aria-hidden="true" focusable="false">'
      /* 아랫면 두께 */
      + '<rect x="6" y="28" width="52" height="28" rx="9" fill="' + C.side + '" stroke="' + C.line + '" stroke-width="2.4"/>'
      /* 몸통 */
      + '<rect x="6" y="24" width="52" height="27" rx="9" fill="' + C.body + '"/>'
      + (m === 'claimed' ? '<rect x="12" y="25" width="40" height="7" rx="3.5" fill="' + (shine ? '#B07A1E' : '#2F5577') + '" opacity=".55"/><circle cx="24" cy="27" r="2.2" fill="#fff"/><circle cx="40" cy="26" r="1.6" fill="#fff"/>' : '')
      /* 띠는 뚜껑보다 아래에 그려 열린 뚜껑을 가리지 않는다 */
      + '<rect x="6" y="25" width="52" height="5" fill="' + C.band + '"/>'
      /* 뚜껑 (반달) */
      + '<g transform="translate(0 ' + lidY + ')' + lidR + '"><path d="M6 27 V22 C6 10 18 5 32 5 C46 5 58 10 58 22 V27 Z" fill="' + C.side + '" stroke="' + C.line + '" stroke-width="2.4" stroke-linejoin="round"/>'
      + '<path d="M6 24 V20 C6 9 18 4 32 4 C46 4 58 9 58 20 V24 Z" fill="' + C.lid + '"/>' + gloss.replace('M17 30', 'M15 20').replace('L27 22 L31 22 L21 30', 'L27 9 L32 9 L20 20').replace('M25 30', 'M23 20').replace('L35 22 L37 22 L27 30', 'L35 9 L38 9 L26 20') + '</g>'
      /* 잠금쇠 */
      + (m === 'claimed' ? '' : '<rect x="26" y="22" width="12" height="15" rx="4" fill="' + C.latch + '"/><circle cx="32" cy="28" r="2.4" fill="' + C.key + '"/><rect x="31" y="29" width="2" height="4" rx="1" fill="' + C.key + '"/>')
      + gloss.replace('M17 30', 'M14 48').replace('L27 22 L31 22 L21 30', 'L24 34 L28 34 L18 48').replace('M25 30', 'M21 48').replace('L35 22 L37 22 L27 30', 'L31 34 L33 34 L23 48')
      + '</svg>';
  }
  /* v1.110: 지금 과목의 색을 화면 전체 변수로 (말풍선 카드 등) */
  function paint(id) { var s = info(id); if (!s) return; try { var r = document.documentElement.style; r.setProperty('--thu-c', s.c); r.setProperty('--thu-d', s.d); } catch (e) {} }
  /* v1.101: 길 맵에서 깬 단계 색 = 홈 과목 색 */
  function col(id) { var s = info(id); return s ? [s.c, s.d] : null; }
  function info(id) { for (var i = 0; i < SUBJ.length; i++) if (SUBJ[i].id === id) return SUBJ[i]; return null; }
  function get(k, d) { try { var v = localStorage.getItem(NS + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(NS + k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function last() { var s = get('last.subject', 'pos'); return info(s) ? s : 'pos'; }
  function remember(id) { if (info(id) && last() !== id) set('last.subject', id); paint(id); }

  /* 어휘 학년·한자의 끝낸 단계 수 */
  function done(id) {
    var n = 0;
    if (id === 'hanja') { try { return Object.keys((C.getProgressSummary().hanja || {}).doneStages || {}).length || C.getProgressSummary().hanja.cleared || 0; } catch (e) { return 0; } }
    var g = +String(id).slice(1);
    /* v1.123: 퀴즈 번호는 g*1000 + 300 + 회*10 + 묶음(1~9) */
    for (var r = 1; r <= 30; r++) for (var k = 1; k <= 9; k++) if (parseInt(get('w.stage.' + (g * 1000 + 300 + r * 10 + k) + '.tier', '0'), 10) >= 1) n++;
    return Math.min(n, TOTAL[id] || n);
  }
  function doneVocab() { return done('g7') + done('g8') + done('g9') + done('hanja'); }
  function doneGrammar() { try { var p = C.getProgressSummary().grammar; return p[1] + p[2] + p[3] + p[4]; } catch (e) { return 0; } }
  function doneAll() { return doneGrammar() + doneVocab(); }

  /* ---------- 과목 고르기 창(모든 과목 공통) ---------- */
  var box = null;
  function closeBox() { if (box) { box.remove(); box = null; } }
  function openBox(html, label) {
    closeBox();
    box = document.createElement('div');
    box.className = 'skx-ov thu-ov';
    box.__skxClose = closeBox; /* 휴대폰의 뒤로 가기로도 닫힌다(back.js) */
    box.innerHTML = '<div class="thu-bg" data-thu="close"></div><section class="thu-sheet" role="dialog" aria-modal="true" aria-label="' + esc(label) + '"><i class="thu-grip"></i>' + html + '</section>';
    document.body.appendChild(box);
    var f = box.querySelector('[aria-current="true"]') || box.querySelector('button'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function btn(s, cur) { return '<button type="button" class="thu-subj" data-thu-go="' + s.id + '"' + (s.id === cur ? ' aria-current="true"' : '') + '><span style="background:' + s.c + '">' + esc(s.icon) + '</span><b>' + esc(s.name) + '</b></button>'; }
  function openSheet() {
    var cur = last();
    function part(t, f) { return '<h2>' + t + '</h2><div class="thu-grid">' + SUBJ.filter(f).map(function (s) { return btn(s, cur); }).join('') + '</div>'; }
    openBox('<h1>과목 고르기</h1>' + part('국어 문법', function (s) { return s.app === 'grammar'; }) + part('어휘·한자', function (s) { return s.app === 'vocab'; }).replace('thu-grid"', 'thu-grid two"'), '과목 고르기');
  }

  /* ---------- 홈 ---------- */
  function card(s, on) {
    return '<a data-thu-go="' + s.id + '" role="button" tabindex="0" class="sk-card sk-topic-card' + (on ? ' is-on' : '') + '"><span class="sk-topic-ic" style="background:' + s.c + '">' + esc(s.icon) + '</span><span class="sk-topic-nm">' + esc(s.name) + '</span><span class="sk-topic-ct">' + done(s.id) + '/' + TOTAL[s.id] + '단계' /* v1.136 Nam: 진도 단위는 모두 '단계' */ + '</span></a>';
  }
  function homeExtra() {
    var cur = last();
    return '<p class="sk-lbl thu-sec">어휘·한자</p><div class="sk-topic-grid thu-two">' + SUBJ.filter(function (s) { return s.app === 'vocab'; }).map(function (s) { return card(s, s.id === cur); }).join('') + '</div>';
  }
  /* 마지막에 공부한 과목이 어휘·한자이면 홈 맨 위 카드도 그 과목을 이어 준다 */
  function homeCont(play) {
    var s = info(last()); if (!s || s.app !== 'vocab') return '';
    var d = done(s.id), t = TOTAL[s.id], n = Math.min(t, d + 1);
    return '<a data-thu-go="' + s.id + '" role="button" tabindex="0" class="thu-cont"><i></i><span class="thu-cont-tag">' + (d ? '이어서 하기' : '여기서 시작') + '</span><p class="a">' + (s.id === 'hanja' ? '8급~1급 · 10자씩 한 단계' : '교재 회 순서') + '</p><p class="b">' + esc(s.name) + (d >= t ? ' 모두 끝!' : ' ' + n + '단계') + '</p><div><span><em style="width:' + Math.round(d * 100 / t) + '%"></em></span><b>' + d + '/' + t + '단계' /* v1.136 Nam: 진도 단위는 모두 '단계' */ + '</b></div><u>' + (play || '▶') + '</u></a>';
  }
  function gamesExtra() { return '<div class="sk-card thu-duel"><span><b>어휘로 겨루기</b><small>7·8·9학년 어휘로 친구와 대결해요</small></span><button type="button" data-thu="vocab-games">열기</button></div>'; }

  /* ---------- 기록 ---------- */
  function bar(name, pct, right, color, w) { return '<div style="display:flex;align-items:center;gap:10px"><span style="width:76px;font-size:13.5px;font-weight:700">' + esc(name) + '</span><span style="flex:1;height:10px;border-radius:99px;background:#ECEDF3;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;border-radius:99px;background:' + color + '"></i></span><span style="width:' + w + 'px;text-align:right;font-size:13px;font-weight:700">' + right + '</span></div>'; }
  function accRows(topics) { return SUBJ.filter(function (s) { return s.app === 'vocab'; }).map(function (s) { var a = topics && topics[s.id]; if (!a || !a[1]) return ''; var p = Math.round(a[0] * 100 / a[1]); return bar(s.name, p, p + '%', s.c, 38); }).join(''); }
  function progRows() { return SUBJ.filter(function (s) { return s.app === 'vocab'; }).map(function (s) { var d = done(s.id); return bar(s.name, Math.round(d * 100 / TOTAL[s.id]), d + '/' + TOTAL[s.id], s.c, 58); }).join(''); }

  /* ---------- 초기화·버전 ---------- */
  var RESETS = [['g1', '문법 기본'], ['g2', '문법 중급'], ['g3', '문법 고급'], ['g4', '문법 최고급'], ['w7', '7학년 어휘'], ['w8', '8학년 어휘'], ['w9', '9학년 어휘'], ['hj', '한자']];
  function settingsReset() {
    return '<p class="sk-lbl" style="padding:14px 22px 5px">학습 기록 초기화</p><div class="sk-card" style="margin:0 18px;border-radius:20px;padding:14px 16px"><p class="sk-sub" style="font-size:12.5px;line-height:1.5">고른 과목의 진도와 점수만 지워요. XP·다이아·꾸미기와 다른 과목은 그대로 남아요.</p><div class="thu-resets">' + RESETS.map(function (r) { return '<button type="button" data-thu-reset="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div><button type="button" class="thu-all" data-thu-reset="all">전체 초기화</button></div>';
  }
  function versionBlock() {
    return '<p class="sk-lbl" style="padding:14px 22px 5px">앱 정보</p><div class="sk-card" style="margin:0 18px;border-radius:20px;padding:4px 0">' +
      row('버전 ' + esc(window.TONGHAP_VERSION), '무엇이 바뀌었는지 볼 수 있어요', 'news', '업데이트 소식') +
      row('개인정보와 보호자 동의', '만 14세 미만 학생의 가입 방법', 'privacy', '보기') +
      row('작품과 자료 출처', '문제에 나오는 작품의 출처', 'credits', '보기') + '</div>';
  }
  function row(t, s, act, lab) { return '<div class="thu-row"><span><b>' + t + '</b><small>' + s + '</small></span><button type="button" data-thu="' + act + '">' + lab + '</button></div>'; }
  function homeVersion() { return '<button type="button" class="thu-ver" data-thu="news">통합앱 버전 ' + esc(window.TONGHAP_VERSION) + '</button>'; }
  function openNews() { openBox('<h1>업데이트 소식</h1>' + (window.TONGHAP_CHANGELOG || []).map(function (x) { return '<div class="thu-news"><b>' + esc(x.v) + ' · ' + esc(x.t) + '</b><small>' + esc(x.d) + '</small><ul>' + x.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>'; }).join(''), '업데이트 소식'); }
  function openDoc(title, file) {
    openBox('<h1>' + title + '</h1><div class="thu-doc">불러오는 중…</div>', title);
    var b = box; fetch('../shared/' + file + '?v=' + window.TONGHAP_VERSION).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { if (b === box) b.querySelector('.thu-doc').innerHTML = t; }).catch(function () { if (b === box) b.querySelector('.thu-doc').textContent = '내용을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'; });
  }
  function askReset(k, sure) {
    var all = k === 'all', nm = all ? '전체 기록' : (RESETS.filter(function (r) { return r[0] === k; })[0] || [])[1];
    openBox('<h1>' + (sure ? '정말 모두 지울까요?' : esc(nm) + '을(를) 지울까요?'.replace('을(를)', all || /[가-힣]/.test(nm) && (nm.charCodeAt(nm.length - 1) - 0xAC00) % 28 ? '을' : '를')) + '</h1><p class="thu-p">' + (all ? 'XP·다이아·꾸미기·리그와 모든 과목의 기록이 지워져요. 되돌릴 수 없어요.' : '진도와 점수가 지워져요. 되돌릴 수 없어요.') + '</p><div class="thu-two-btn"><button type="button" data-thu="close">취소</button><button type="button" class="red" data-thu-reset-ok="' + (all && !sure ? 'all1' : k) + '">' + (all && !sure ? '다음' : '지우기') + '</button></div>', '기록 지우기');
  }
  function doReset(k) {
    if (k === 'all1') return askReset('all', true);
    if (k === 'all') C.resetAll(); else if (k === 'hj') C.resetHanja(); else if (k.charAt(0) === 'g') C.resetGrammarLevel(+k.slice(1)); else C.resetVocabGrade(+k.slice(1));
    closeBox();
    if (HOST) HOST.reload('기록을 지웠어요'); else location.reload();
  }

  /* ---------- 화면 이동 ---------- */
  function realTab(to) { if (window.KGSkin && KGSkin.goTab) KGSkin.goTab(to); }
  function enter(id) {
    var s = info(id); if (!s) return; remember(id); closeBox();
    if (id === 'hanja') { if (window.KGHanja) { try { set('w.course', get('w.course', 'g7')); } catch (e) {} KGHanja.open(); } return; }
    if (window.KGHanja) KGHanja.close();
    if (window.KGSkin && KGSkin.topicGo) KGSkin.topicGo(id);
  }
  /* v1.119 (Nam): 앱을 다시 열면 직전 화면으로 — 마지막 탭이나 과목 길을 기억 */
  function screen(o) { try { set('th.screen', JSON.stringify(o)); } catch (e) {} }
  function go(id) { remember(id); screen({ subject: id }); closeBox(); if (HOST) HOST.go({ subject: id }); else enter(id); }
  function tab(to) { closeBox(); if (HOST) HOST.go({ tab: to }); else realTab(to); }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var g = t.closest('[data-thu-go]'), a = t.closest('[data-thu]'), r = t.closest('[data-thu-reset]'), ok = t.closest('[data-thu-reset-ok]');
    function stop() { e.preventDefault(); e.stopImmediatePropagation(); }
    if (g) { stop(); return go(g.getAttribute('data-thu-go')); }
    if (ok) { stop(); return doReset(ok.getAttribute('data-thu-reset-ok')); }
    if (r) { stop(); return askReset(r.getAttribute('data-thu-reset')); }
    if (a) {
      stop(); a = a.getAttribute('data-thu');
      if (a === 'close') closeBox(); else if (a === 'news') openNews(); else if (a === 'privacy') openDoc('개인정보와 보호자 동의', 'privacy.html'); else if (a === 'credits') openDoc('작품과 자료 출처', 'credits.html');
      else if (a === 'vocab-games') { if (HOST) HOST.go({ vocabGames: true }); }
      return;
    }
    if (t.closest('#sk [data-sk="topic-sheet"],.kgh-ov [data-thu-sheet]')) { stop(); return openSheet(); }
    var tb = t.closest('[data-sk="tab"]');
    if (tb) { var _to = tb.getAttribute('data-to'); if (_to) screen(_to === 'map' ? { subject: last() } : { tab: _to }); }
    if (tb && HOST) {
      var to = tb.getAttribute('data-to');
      if (APP === 'vocab' || to === 'map') { stop(); return tab(to); }
    }
    var tp = t.closest('#sk [data-sk="topic"]'); if (tp){ remember(tp.getAttribute('data-c')); screen({ subject: tp.getAttribute('data-c') }); }
    var st = t.closest('#sk [data-sk="stage"]'); if (st && APP === 'grammar') { try { remember(courseNow()); } catch (x) {} }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (box && e.key === 'Escape') { e.stopImmediatePropagation(); return closeBox(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('a[data-thu-go],a[data-sk="tab"]')) { e.preventDefault(); e.target.click(); }
  }, true);

  /* 한자 화면의 위 막대·아래 탭: 다른 과목의 학습 길과 같은 모양 */
  function hanjaTop(xp) {
    paint('hanja');
    return '<div class="thu-top"><button type="button" data-thu-sheet="1"><span style="background:' + ((info('hanja') || {}).c || '#5B4BE0') + '">漢</span><b>한자</b><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><span class="thu-xp">⭐ ' + xp + '</span></div>';
  }
  function hanjaMe(x, y, w) {
    var l = x < w / 2 ? Math.min(x + 76, w - 110) : Math.max(x - 162, 20), h = '';
    try { if (window.V2Avatar && V2Avatar.hasSaved()) h = V2Avatar.thumbHTML(78, 'glad', null, 98); else if (window.KGSkin && KGSkin.meImg) h = '<img src="' + KGSkin.meImg() + '" alt="" style="width:86px;height:auto;display:block">'; } catch (e) {}
    return h ? '<span class="thu-me" style="left:' + l + 'px;top:' + (y - 34) + 'px">' + h + '</span>' : '';
  }
  function hanjaTabs() { return window.KGSkin && KGSkin.tabsHTML ? '<div class="thu-tabs">' + KGSkin.tabsHTML(1) + '</div>' : ''; }

  /* 통합 상점에 없는 옛 동물 캐릭터를 산 기록은 낸 다이아를 돌려준다 */
  function refundOldChars() {
    try {
      var k = NS + 'v1.shop.v1', s = JSON.parse(localStorage.getItem(k) || 'null'); if (!s || !s.paid) return;
      var n = 0; ['rabbit', 'mole', 'fox'] /* v1.127: cat·squirrel·panda 는 새 캐릭터와 이름이 같아 뺌(산 캐릭터가 사라지던 오류) */.forEach(function (c) { var q = 'char:' + c; if (q in s.paid) { n += +s.paid[q] || 0; delete s.paid[q]; } if (Array.isArray(s.owned)) s.owned = s.owned.filter(function (o) { return o !== q; }); });
      if (n) { s.dia = (+s.dia || 0) + n; localStorage.setItem(k, JSON.stringify(s)); }
    } catch (e) {}
  }
  if (APP === 'grammar') refundOldChars();

  window.TONGHAP_UNI = { SUBJ: SUBJ, col: col, ring: ring, paint: paint, quizFit: quizFit, chest: chest, chestFX: chestFX, mgPlace: mgPlace, info: info, last: last, remember: remember, enter: enter, realTab: realTab, go: go, tab: tab, openSheet: openSheet, homeExtra: homeExtra, homeCont: homeCont, homeVersion: homeVersion, gamesExtra: gamesExtra, accRows: accRows, progRows: progRows, settingsReset: settingsReset, versionBlock: versionBlock, doneAll: doneAll, doneVocab: doneVocab, hanjaTop: hanjaTop, hanjaTabs: hanjaTabs, hanjaMe: hanjaMe, embedded: !!HOST, APP: APP };
  try { paint(last()); } catch (e) {}
  /* 앱 밖에서 과목 화면 주소를 바로 열어도 통합 화면으로 모은다 */
  if (window.parent === window && !/[?&]solo=1/.test(location.search)) location.replace('../index.html' + location.search);
})();
