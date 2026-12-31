/* === 퀴즈로보카 한국어문회 8급~1급(3,500자) 이어진 학습 길 + 급수 레벨 테스트(급수마다 10문제·하트 3개) === */
/* 네임스페이스: kg_all_v1.hanja.* 단독 격리 */
(function () {
  'use strict';
  var STORE_KEY = 'kg_all_v1.hanja.progress';
  var CHEST_KEY = 'kg_all_v1.hanja.chests';
  var MIGRATE_KEY = 'kg_all_v1.hanja.migrated_v1';
  var CHEST_REWARD = 25;
  var XS = [195, 255, 286, 255, 195, 135, 104, 135];
  var DATA = window.KGHanjaData || { manifest: {}, radicals: {}, grades: [] };
  var STAGE_SIZE = (DATA.manifest && DATA.manifest.stageSize) || 10;

  var S = {
    view: 'closed', // closed | map | quiz | diag | result | diagResult
    mode: 'stage',  // stage | diag
    gradeId: '8',
    stageIdx: 0,
    stageId: '',
    steps: [],
    idx: 0,
    combo: 0,
    maxCombo: 0,
    correct: 0,
    totalQ: 0,
    xpEarned: 0,
    bonusXP: 0,
    diaEarned: 0,
    startedAt: 0,
    endedAt: 0,
    redo: false,
    passed: false,
    pct: 0,
    picked: null,
    sel3: [],
    matchLeft: null,
    matchDone: {},
    matchErr: null,
    matchWrong: 0,
    fb: null,
    placedRes: null,
    el: null,
    scrollTarget: null,
    popClosedId: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function loadProg() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (!o || typeof o !== 'object') o = {};
      if (!o.doneStages || typeof o.doneStages !== 'object') o.doneStages = {};
      if (!o.skippedGrades || typeof o.skippedGrades !== 'object') o.skippedGrades = {};
      if (typeof o.xp !== 'number') o.xp = 0;
      return o;
    } catch (e) {
      return { doneStages: {}, skippedGrades: {}, xp: 0 };
    }
  }
  function saveProg(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function ensureProgShape(o) {
    if (!o || typeof o !== 'object') o = {};
    if (!o.doneStages || typeof o.doneStages !== 'object') o.doneStages = {};
    if (!o.bestScores || typeof o.bestScores !== 'object') o.bestScores = {};
    if (!o.skippedGrades || typeof o.skippedGrades !== 'object') o.skippedGrades = {};
    if (typeof o.xp !== 'number') o.xp = 0;
    return o;
  }
  function sharedTotalXP() {
    try {
      if (typeof window.totalXP === 'function') return window.totalXP();
    } catch (e) {}
    try {
      var raw = localStorage.getItem('kg_all_v1.v1.xp');
      var n = parseInt(raw, 10);
      if (!isNaN(n) && n >= 0) return n;
    } catch (e) {}
    return loadProg().xp || 0;
  }
  function grantSharedXP(delta) {
    var d = Math.round(Number(delta) || 0);
    if (d <= 0) return 0;
    var diaBefore = 0, diaAfter = 0;
    try { if (window.KGShop && typeof KGShop.sync === 'function') diaBefore = KGShop.sync().dia || 0; } catch (e) {}
    var usedMain = false;
    try {
      if (typeof window.addXP === 'function') {
        window.addXP(d);
        usedMain = true;
      }
    } catch (e) {}
    if (!usedMain) {
      try {
        var cur = parseInt(localStorage.getItem('kg_all_v1.v1.xp') || '0', 10) || 0;
        localStorage.setItem('kg_all_v1.v1.xp', String(cur + d));
      } catch (e) {}
      try {
        if (window.KGLeague && typeof KGLeague.addXP === 'function') KGLeague.addXP(d);
      } catch (e) {}
    }
    try { if (window.KGShop && typeof KGShop.sync === 'function') diaAfter = KGShop.sync().dia || 0; } catch (e) {}
    return Math.max(0, diaAfter - diaBefore);
  }
  function migrateLegacyHanjaXP() {
    try {
      if (localStorage.getItem(MIGRATE_KEY) === '1') return { migrated: false, amount: 0 };
      var p = ensureProgShape(loadProg());
      var legacyXp = Math.max(0, Math.round(Number(p.xp) || 0));
      localStorage.setItem(MIGRATE_KEY, '1');
      if (legacyXp > 0) {
        p.migratedXp = legacyXp;
        saveProg(p);
        grantSharedXP(legacyXp);
        return { migrated: true, amount: legacyXp };
      }
      return { migrated: false, amount: 0 };
    } catch (e) {
      return { migrated: false, amount: 0 };
    }
  }
  function nextHanjaStageInfo(gid, sidx) {
    var gIdx = -1;
    for (var i = 0; i < DATA.grades.length; i++) {
      if (String(DATA.grades[i].id) === String(gid)) { gIdx = i; break; }
    }
    if (gIdx < 0) return null;
    var curSts = stagesOfGrade(DATA.grades[gIdx]);
    if (sidx + 1 < curSts.length) {
      return { gid: String(DATA.grades[gIdx].id), sidx: sidx + 1, label: DATA.grades[gIdx].name + ' ' + (sidx + 2) + '단계' };
    }
    if (gIdx + 1 < DATA.grades.length) {
      var ng = DATA.grades[gIdx + 1];
      var nsts = stagesOfGrade(ng);
      if (nsts.length) return { gid: String(ng.id), sidx: 0, label: ng.name + ' 1단계' };
    }
    return null;
  }
  migrateLegacyHanjaXP();
  function vibOn() {
    try { return localStorage.getItem('kg_all_v1.v1.rd.vib') !== '0'; } catch (e) { return true; }
  }
  function vibMs() {
    try {
      if (window.KGVib && typeof KGVib.ms === 'function') return KGVib.ms();
      var v = parseInt(localStorage.getItem('kg_all_v1.v1.rd.vibMs') || '300', 10);
      return isNaN(v) ? 300 : v;
    } catch (e) { return 300; }
  }
  function buzz(kind) {
    try {
      if (vibOn() && navigator.vibrate) {
        var ms = vibMs();
        navigator.vibrate(kind === 'tap' ? Math.min(20, ms) : kind === 'card' ? Math.min(40, ms) : ms);
      }
    } catch (e) {}
  }
  function radicalSVGFor(it) {
    var entry = (it && DATA.radicals) ? DATA.radicals[it.radical] : null;
    if (typeof entry === 'string' && entry.indexOf('<svg') >= 0) {
      return { name: (it.radMean || it.radical), svg: entry };
    }
    if (entry && entry.svg) {
      var rawSvg = String(entry.svg);
      var wrapped = rawSvg.indexOf('<svg') >= 0 ? rawSvg : ('<svg viewBox="0 0 100 100" width="72" height="72" aria-hidden="true">' + rawSvg + '</svg>');
      return { name: entry.name || (it.radMean || it.radical), svg: wrapped };
    }
    var rad = (it && it.radical) ? String(it.radical) : '一';
    var nm = (it && it.radMean) ? String(it.radMean) : rad;
    return {
      name: nm,
      svg: '<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">' +
        '<rect x="6" y="6" width="68" height="68" rx="16" fill="#EEEBFF" stroke="#C4B5FD" stroke-width="2.5"/>' +
        '<text x="40" y="53" text-anchor="middle" font-size="40" font-weight="900" fill="#4E3CC9">' + esc(rad) + '</text>' +
      '</svg>'
    };
  }
  function loadChests() {
    try {
      var a = JSON.parse(localStorage.getItem(CHEST_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function isChestClaimed(cid) {
    return loadChests().indexOf(String(cid)) >= 0;
  }
  function claimChest(cid) {
    cid = String(cid);
    var a = loadChests();
    if (a.indexOf(cid) >= 0) return { ok: false };
    a.push(cid);
    try { localStorage.setItem(CHEST_KEY, JSON.stringify(a)); } catch (e) {}
    try { if (window.KGShop && KGShop.grantDia) KGShop.grantDia(CHEST_REWARD); } catch (e) {}
    try { window.KGSfx && KGSfx.play && KGSfx.play('right'); } catch (e) {}
    return { ok: true, reward: CHEST_REWARD };
  }
  function chestImgHTML(mode) {
    var m = mode || 'locked';
    if (window.TONGHAP_UNI && TONGHAP_UNI.chest) return TONGHAP_UNI.chest(m, 'kgh-chest-img is-' + m); /* v1.113 */
    var src = (m === 'claimed') ? 'img/treasure_chest_open.webp?v=1.100' : 'img/treasure_chest.webp?v=1.100';
    return '<img class="kgh-chest-img is-' + m + '" src="' + src + '" width="56" height="56" alt="" draggable="false" decoding="async">';
  }
  function toastMsg(msg) {
    try {
      var el = document.querySelector('.kgh-toast');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      el = document.createElement('div');
      el.className = 'kgh-toast';
      el.textContent = msg;
      document.body.appendChild(el);
      setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 2000);
    } catch (e) {}
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function gradeObj(gid) {
    for (var i = 0; i < DATA.grades.length; i++) {
      if (String(DATA.grades[i].id) === String(gid)) return DATA.grades[i];
    }
    return DATA.grades[0] || null;
  }
  function stagesOfGrade(g) {
    var out = [], items = (g && g.items) || [];
    for (var i = 0; i < items.length; i += STAGE_SIZE) {
      var chunk = items.slice(i, i + STAGE_SIZE);
      var sIdx = Math.floor(i / STAGE_SIZE);
      out.push({
        id: 'g' + g.id + '_s' + (sIdx + 1),
        gradeId: String(g.id),
        order: sIdx + 1,
        items: chunk
      });
    }
    return out;
  }
  function allPool(gid) {
    var gIdx = -1;
    for (var i = 0; i < DATA.grades.length; i++) {
      if (String(DATA.grades[i].id) === String(gid)) { gIdx = i; break; }
    }
    var pool = [];
    if (gIdx >= 0) {
      pool = pool.concat(DATA.grades[gIdx].items || []);
      if (pool.length < 12 && gIdx > 0) pool = pool.concat(DATA.grades[gIdx - 1].items || []);
      if (pool.length < 12 && gIdx < DATA.grades.length - 1) pool = pool.concat(DATA.grades[gIdx + 1].items || []);
    }
    return pool;
  }
  function pickDistractors(target, pool, count) {
    /* 같은 글자뿐 아니라 훈음이 같은 글자도 한 문항에 함께 나오지 않게 한다 */
    var seen = {};
    seen[target.ch] = true;
    seen[target.hun + '|' + target.eum] = true;
    var cands = shuffle(pool).filter(function (x) {
      if (!x || seen[x.ch] || seen[x.hun + '|' + x.eum] || sameMeaning(target, x)) return false;
      seen[x.ch] = true;
      seen[x.hun + '|' + x.eum] = true;
      return true;
    });
    return cands.slice(0, count);
  }
  function splitRingSVG(total, done, col) {
    var n = Math.max(1, total || 1), d = Math.max(0, Math.min(n, done || 0));
    var cx = 50, cy = 50, r = 43, out = '';
    if (n === 1) {
      var sc = d >= 1 ? (col || '#62B02A') : '#9FD46E';
      out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + sc + '" stroke-width="6.5"/>';
    } else {
      var gap = 12, step = 360 / n;
      for (var i = 0; i < n; i++) {
        var a0 = -90 + i * step + gap / 2, a1 = -90 + (i + 1) * step - gap / 2;
        var r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
        var x0 = (cx + r * Math.cos(r0)).toFixed(2), y0 = (cy + r * Math.sin(r0)).toFixed(2);
        var x1 = (cx + r * Math.cos(r1)).toFixed(2), y1 = (cy + r * Math.sin(r1)).toFixed(2);
        var lg = (a1 - a0) > 180 ? 1 : 0;
        var stroke = i < d ? (col || '#62B02A') : '#9FD46E';
        out += '<path d="M ' + x0 + ' ' + y0 + ' A ' + r + ' ' + r + ' 0 ' + lg + ' 1 ' + x1 + ' ' + y1 + '" fill="none" stroke="' + stroke + '" stroke-width="6.5" stroke-linecap="round"/>';
      }
    }
    return '<svg viewBox="0 0 100 100" width="100" height="100" preserveAspectRatio="none" aria-hidden="true">' + out + '</svg>';
  }
  function lightningSVG() {
    return '<svg viewBox="0 0 110 110" width="110" height="110" aria-hidden="true">' +
      '<path class="kgh-bolt-path" d="M 10 80 L 24 62 L 32 72 L 50 38 L 62 56 L 80 34 L 98 28" fill="none" stroke="#4CE8FF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.38"/>' +
      '<path class="kgh-bolt-path" d="M 10 80 L 24 62 L 32 72 L 50 38 L 62 56 L 80 34 L 98 28" fill="none" stroke="#7BF2FF" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="kgh-bolt-path" d="M 10 80 L 24 62 L 32 72 L 50 38 L 62 56 L 80 34 L 98 28" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="kgh-bolt-path kgh-bolt-tip" d="M 88 22 L 101 27 L 91 38" fill="none" stroke="#9BF7FF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  /* 단계 퀴즈 생성: 해당 단계의 모든 한자(최대 10자)가 최소 1회 이상 반드시 출제됨 */
  /* v1.139: 예시 낱말 문제 — 낱말 속 빈칸(□)에 들어갈 한자 고르기. 같은 음의 글자를 오답으로 먼저 써서 헷갈리게 한다 */
  function altLine(it) { /* v1.139: 음이 둘 이상인 글자의 다른 음 (배정한자표) — 채점에는 쓰지 않는다 */
    return it && it.alt ? '<p class="kgh-qsub kgh-alt">다른 음: ' + esc(it.alt) + '</p>' : '';
  }
  function splitWord(w) {
    var m = /^(.+?)\((.+)\)$/.exec(String(w || ''));
    return m ? { ko: m[1], hj: m[2] } : null;
  }
  var WORD_HJ = null; /* v1.139: 앱 안의 예시 낱말 한자 표기 모음 — 오답을 넣어도 다른 낱말이 되는 경우를 막는다 */
  function wordHJSet() {
    if (WORD_HJ) return WORD_HJ;
    WORD_HJ = {};
    DATA.grades.forEach(function (g) { (g.items || []).forEach(function (x) { var w = splitWord(x.word); if (w) WORD_HJ[w.hj] = true; }); });
    return WORD_HJ;
  }
  function wordDistractors(it, gid, hj, count, eum) {
    var seen = {}, out = [], words = wordHJSet();
    eum = eum || it.eum;
    for (var k = 0; k < hj.length; k++) seen[hj.charAt(k)] = true;
    seen[it.ch] = true; seen[it.hun + '|' + it.eum] = true;
    var cum = [];
    DATA.grades.forEach(function (g) { if (Number(g.id) >= Number(gid)) cum = cum.concat(g.items || []); });
    function ok(x) { return x && !seen[x.ch] && !seen[x.hun + '|' + x.eum] && !sameMeaning(it, x) && !words[hj.split(it.ch).join(x.ch)]; }
    function take(x) { seen[x.ch] = true; seen[x.hun + '|' + x.eum] = true; out.push(x); }
    shuffle(cum.filter(function (x) { return x.eum === eum; })).forEach(function (x) { if (out.length < 2 && ok(x)) take(x); });
    shuffle(allPool(gid)).forEach(function (x) { if (out.length < count && ok(x)) take(x); });
    shuffle(cum).forEach(function (x) { if (out.length < count && ok(x)) take(x); });
    return out.slice(0, count);
  }
  function buildWordStep(it, gid) {
    var w = splitWord(it.word);
    if (!w || w.hj.indexOf(it.ch) < 0) return null;
    var pos = w.hj.indexOf(it.ch), eum = (w.ko.length === w.hj.length && pos >= 0) ? w.ko.charAt(pos) : it.eum; /* 귀감(龜鑑)처럼 낱말 속 읽기를 따른다 */
    var dist = wordDistractors(it, gid, w.hj, 3, eum);
    if (dist.length < 3) return null;
    return {
      kind: 'mean', wordMode: true, item: it,
      prompt: w.ko + ' (' + w.hj.split(it.ch).join('□') + ')', /* v1.139 검수 80: 같은 한자가 두 번 나오는 낱말(급급·망망대해)도 모두 가린다 */
      opts: shuffle([it].concat(dist)).map(function (x) { return { label: x.ch, ch: x.ch }; }),
      answer: it.ch
    };
  }
  function buildStageSteps(st) {
    var items = st.items;
    var pool = allPool(st.gradeId);
    var steps = [];
    // 1. 부수 개념 카드 (첫 1자 — 모든 급수/한자 100% 표시, SVG 미보유 시 기본 부수 카드 자동 생성)
    var first = items[0];
    if (first) {
      steps.push({ kind: 'morph', item: first, rad: radicalSVGFor(first) });
    }
    // 2. 모든 한자를 최소 1회 이상 출제 (mean 훈음 고르기 + grid6 한자 찾기 + match 4쌍)
    items.forEach(function (it, idx) {
      if (idx < 6 || items.length <= 4) {
        var dist = pickDistractors(it, pool, 3);
        var opts = shuffle([it].concat(dist)).map(function (x) {
          return { label: x.hun + ' ' + x.eum, ch: x.ch };
        });
        steps.push({ kind: 'mean', item: it, opts: opts, answer: it.ch });
      }
    });
    // 2-1. v1.139: 예시 낱말이 있는 글자 가운데 훈·음 문제에 안 나온 것부터 3개까지 '낱말 속 한자' 문제
    var wq = items.filter(function (it, idx) { return idx >= 6 && it.word; }).concat(items.filter(function (it, idx) { return idx < 6 && it.word; }));
    var wn = 0;
    wq.forEach(function (it) { if (wn >= 3) return; var ws = buildWordStep(it, st.gradeId); if (ws) { steps.push(ws); wn++; } });
    // 3. grid6: 3정답 + 3오답 (중복 없음)
    if (items.length >= 3) {
      var targets = items.slice(Math.max(0, items.length - 6), Math.max(3, items.length - 3)).slice(0, 3);
      if (targets.length < 3) targets = items.slice(0, 3);
      var seen = {};
      targets.forEach(function (t) { seen[t.ch] = true; seen[t.hun + '|' + t.eum] = true; });
      var d3 = shuffle(pool).filter(function (x) { if (!x || seen[x.ch] || seen[x.hun + '|' + x.eum]) return false; seen[x.ch] = true; seen[x.hun + '|' + x.eum] = true; return true; }).slice(0, 3);
      if (d3.length === 3) {
        steps.push({
          kind: 'grid6',
          targets: targets,
          prompt: targets.map(function (t) { return t.hun + ' ' + t.eum; }).join(', '),
          cells: shuffle(targets.concat(d3))
        });
      }
    }
    // 4. match: 마지막 4자 짝 맞추기 (모든 한자 출제 보장)
    if (items.length >= 4) {
      var mp = items.slice(items.length - 4);
      steps.push({
        kind: 'match',
        pairs: mp,
        right: shuffle(mp.slice())
      });
    } else {
      items.forEach(function (it) {
        var d2 = pickDistractors(it, pool, 3);
        steps.push({
          kind: 'mean',
          item: it,
          opts: shuffle([it].concat(d2)).map(function (x) { return { label: x.hun + ' ' + x.eum, ch: x.ch }; }),
          answer: it.ch
        });
      });
    }
    return steps;
  }

  /* v1.102: 레벨 테스트 오답을 헷갈리는 것으로 — 급수가 높아질수록 헷갈리는 오답 1→2→3개 (선생님 12-25 원칙)
     헷갈리는 오답: 부수가 같거나 음이 같거나 훈에 같은 말이 들어 있는 글자. 훈·음이 같은 글자는 절대 넣지 않는다(정답이 둘이 되지 않게). */
  function nearPoolOf(gid) {
    var gIdx = -1;
    for (var i = 0; i < DATA.grades.length; i++) if (String(DATA.grades[i].id) === String(gid)) { gIdx = i; break; }
    var out = [];
    for (var j = gIdx - 1; j <= gIdx + 1; j++) {
      if (j < 0 || j >= DATA.grades.length) continue;
      (DATA.grades[j].items || []).forEach(function (x) { out.push({ x: x, same: j === gIdx }); });
    }
    return out;
  }
  /* '밝을/환할'처럼 뜻이 여럿인 글자는 낱말로 나눠 견준다 */
  function hunWords(x) { return String((x && x.hun) || '').split(/[\/,]/).map(function (w) { return w.replace(/\s/g, ''); }).filter(Boolean); }
  /* 음이 같고 뜻도 하나라도 같으면 둘 다 답이 될 수 있으므로 한 문제에 함께 내지 않는다 */
  function sameMeaning(a, b) { if (!a || !b || a.eum !== b.eum) return false; var h = hunWords(a); return hunWords(b).some(function (w) { return h.indexOf(w) >= 0; }); }
  function confuseScore(t, x, charMode) {
    var s = 0;
    var sameRad = t.radical && x.radical && t.radical === x.radical && t.radical !== t.ch && x.radical !== x.ch;
    var sameEum = t.eum === x.eum;
    var hunShare = false;
    var th = hunWords(t); hunWords(x).forEach(function (w) { if (w.length > 1 && th.indexOf(w) >= 0) hunShare = true; }); /* 글자 하나가 아니라 뜻 낱말이 같을 때만 */
    if (charMode) { if (sameEum) s += 4; if (sameRad) s += 3; }
    else { if (sameRad) s += 4; if (sameEum) s += 3; if (hunShare) s += 1; }
    if (s > 0 && Math.abs((t.totalStrokes || 0) - (x.totalStrokes || 0)) <= 2) s += 1;
    return s;
  }
  function pickConfusable(target, gid, charMode, nNear) {
    var seen = {};
    seen[target.ch] = true;
    seen[target.hun + '|' + target.eum] = true;
    var cands = shuffle(nearPoolOf(gid)).map(function (o) {
      return { x: o.x, sc: confuseScore(target, o.x, charMode) + (o.same ? 0.5 : 0) };
    }).filter(function (o) { return o.x && o.sc >= 3; });
    cands.sort(function (a, b) { return b.sc - a.sc; });
    var near = [];
    cands.forEach(function (o) {
      if (near.length >= nNear) return;
      var x = o.x;
      if (seen[x.ch] || seen[x.hun + '|' + x.eum] || sameMeaning(target, x)) return;
      seen[x.ch] = true; seen[x.hun + '|' + x.eum] = true;
      near.push(x);
    });
    var rest = shuffle(allPool(gid)).filter(function (x) {
      if (!x || seen[x.ch] || seen[x.hun + '|' + x.eum]) return false;
      if (sameMeaning(target, x)) return false;
      seen[x.ch] = true; seen[x.hun + '|' + x.eum] = true;
      return true;
    });
    /* 나머지 자리는 덜 헷갈리는 글자부터 채워, 쉬운 급수가 뜻밖에 어려워지지 않게 한다 */
    var easy = rest.filter(function (x) { return confuseScore(target, x, charMode) < 3; });
    return near.concat(easy, rest.filter(function (x) { return easy.indexOf(x) < 0; })).slice(0, 3);
  }

  /* v1.138 Nam(12-31): 급수 레벨 테스트 — 8급부터 급수마다 10문제, 하트 3개.
     네 번째로 틀리는 순간 끝나고, 그때 풀던 급수의 한 급수 아래부터 시작한다.
     문제는 급수마다 헷갈리기 쉬운 어려운 글자 가운데 최근 테스트에서 안 본 글자부터 고르고,
     보기 셋은 모두 부수·음·획수가 비슷한 헷갈리는 글자로 채운다(훈·음이 같은 글자는 넣지 않음). */
  var DIAG_PER = 10, DIAG_HEARTS = 3, DIAG_RELOCK = 5;
  var DIAG_ORDER = ['8', '7', '6', '5', '4', '3', '2', '1'];
  var DIAG_HARD = {};
  function diagHardPool(g) {
    if (DIAG_HARD[g.id]) return DIAG_HARD[g.id];
    var items = (g.items || []).slice(), byR = {}, byE = {};
    items.forEach(function (x) { byR[x.radical] = (byR[x.radical] || 0) + 1; byE[x.eum] = (byE[x.eum] || 0) + 1; });
    function score(x) {
      var r = Math.min((byR[x.radical] || 1) - 1, 4), e = Math.min((byE[x.eum] || 1) - 1, 4);
      return (x.totalStrokes || 0) + 2 * r + 2 * e;
    }
    items.sort(function (a, b) { return score(b) - score(a); });
    var k = Math.min(items.length, Math.min(160, Math.max(30, Math.round(items.length * 0.4))));
    DIAG_HARD[g.id] = items.slice(0, k);
    return DIAG_HARD[g.id];
  }
  function buildDiagnosticSteps(prog) {
    var steps = [], seenAll = (prog && prog.diagSeen && typeof prog.diagSeen === 'object') ? prog.diagSeen : {}, nextSeen = {}, base = {}, plen = {};
    DIAG_ORDER.forEach(function (gid) {
      var g = gradeObj(gid);
      if (!g) return;
      var pool = diagHardPool(g), seen = Array.isArray(seenAll[gid]) ? seenAll[gid] : [];
      var fresh = shuffle(pool.filter(function (x) { return seen.indexOf(x.ch) < 0; }));
      var picks = fresh.slice(0, DIAG_PER), keep = seen;
      if (picks.length < DIAG_PER) { /* 어려운 글자를 한 바퀴 다 봤으면 처음부터 다시 돈다 */
        keep = [];
        picks = picks.concat(shuffle(pool.filter(function (x) { return picks.indexOf(x) < 0; })).slice(0, DIAG_PER - picks.length));
      }
      nextSeen[gid] = keep.concat(picks.map(function (x) { return x.ch; })).slice(-pool.length);
      base[gid] = keep.slice(); plen[gid] = pool.length;
      picks.forEach(function (it, idx) {
        var isCharMode = (idx % 2 === 1);
        var dist = pickConfusable(it, gid, isCharMode, 3);
        steps.push({
          kind: 'diag',
          gradeId: gid,
          gradeNo: idx + 1,
          item: it,
          charMode: isCharMode,
          opts: shuffle([it].concat(dist)).map(function (x) { return { label: isCharMode ? x.ch : (x.hun + ' ' + x.eum), ch: x.ch }; }),
          answer: it.ch
        });
      });
    });
    S.diagSeenNext = nextSeen; /* 다 풀었을 때의 모습(시험용) */
    S.diagSeenBase = base; S.diagPoolLen = plen; S.diagShown = {};
    return steps;
  }
  function diagStartGrade() {
    if (!S.diagEndGrade) return '1';
    var i = DIAG_ORDER.indexOf(String(S.diagEndGrade));
    return i <= 0 ? '8' : DIAG_ORDER[i - 1];
  }
  function diagLockLeft(prog) {
    var L = prog && prog.diagLock;
    if (!L || typeof L !== 'object') return 0;
    return Math.max(0, (typeof L.need === 'number' ? L.need : DIAG_RELOCK) - (L.done || 0)); /* v1.138: need 0이면 바로 열림 */
  }


  function ensureEl() {
    if (S.el && S.el.isConnected) return S.el;
    var el = document.createElement('div');
    el.className = 'kgh-ov';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '퀴즈로보카 한자 학습 길');
    document.body.appendChild(el);
    S.el = el;
    return el;
  }

  /* v1.101: 단계 잠금 — 끝낸 단계, 진단으로 건너뛴 급수, 아직 안 끝낸 첫 단계만 열림 */
  function firstOpenId(prog) {
    var first = null;
    DATA.grades.forEach(function (g) {
      if (first || prog.skippedGrades[g.id]) return;
      stagesOfGrade(g).forEach(function (st) { if (!first && !prog.doneStages[st.id]) first = st.id; });
    });
    return first;
  }
  function isOpenStage(prog, g, st) {
    if (prog.doneStages[st.id] || prog.skippedGrades[g.id]) return true;
    var f = firstOpenId(prog);
    return !f || st.id === f;
  }

  function renderMap() {
    var prog = loadProg();
    var totalStages = 0, doneStages = 0;
    var firstUnfinished = null;
    DATA.grades.forEach(function (g) {
      var sts = stagesOfGrade(g);
      totalStages += sts.length;
      sts.forEach(function (st) {
        if (prog.doneStages[st.id]) doneStages++;
        else if (!firstUnfinished && !prog.skippedGrades[g.id]) firstUnfinished = st.id;
      });
    });
    if (!firstUnfinished && DATA.grades.length) {
      var fsts = stagesOfGrade(DATA.grades[0]);
      if (fsts.length) firstUnfinished = fsts[0].id;
    }
    var totChars = (DATA.manifest && DATA.manifest.totalChars) || 3500;
    var placedText = prog.placedGrade ? (' · 최근 진단: ' + prog.placedGrade + '급부터') : '';
    var lockLeft = diagLockLeft(prog);

    var h = TONGHAP_UNI.hanjaTop(sharedTotalXP().toLocaleString('ko-KR'));

    h += '<div class="kgh-body" id="kgh-map-body"><div class="kgh-wrap">';
    h += '<div class="kgh-diag-card">' +
      '<div class="kgh-diag-info">' +
      '<p class="kgh-diag-t">나의 급수 레벨 테스트</p>' +
      '<p class="kgh-diag-s">8급부터 급수마다 10문제 · 하트 3개' + esc(placedText) + (lockLeft ? esc(' · ' + lockLeft + '단계 더 끝내면 다시 볼 수 있어요') : '') + '</p>' +
      '</div>' +
      '<button type="button" class="kgh-diag-btn" data-kgh-act="start-diag"' + (lockLeft ? ' aria-disabled="true" style="opacity:.55"' : '') + '>' + (lockLeft ? '🔒 ' + (DIAG_RELOCK - lockLeft) + '/' + DIAG_RELOCK : '테스트') + '</button>' +
      '</div>';

    h += '<div class="kgh-chips" role="tablist" aria-label="급수 빠른 이동">';
    DATA.grades.forEach(function (g) {
      var cls = 'kgh-chip' + (String(prog.placedGrade) === String(g.id) ? ' is-placed' : '');
      h += '<button type="button" class="' + cls + '" data-kgh-act="jump" data-gid="' + g.id + '">' + esc(g.name) + '</button>';
    });
    h += '</div>';

    h += '<p style="text-align:center;font-size:12px;color:#686C7E;font-weight:700;margin:0 0 4px">전체 ' + totalStages + '단계 중 ' + doneStages + '단계 완료 · 10자 = 1단계</p>';

    var MW = Math.max(300, Math.min(390, (window.innerWidth || 390) - 8));
    var KX = MW / 390;
    var pts = [], marks = [], y = 44, pxi = 0;
    DATA.grades.forEach(function (g) {
      var sts = stagesOfGrade(g);
      var gDone = sts.filter(function (st) { return !!prog.doneStages[st.id]; }).length;
      var skipped = !!prog.skippedGrades[g.id];
      marks.push({ gid: g.id, name: g.name, color: g.color, gDone: gDone, total: sts.length, skipped: skipped, y: y });
      y += 58;
      var prevChestCid = null;
      sts.forEach(function (st, i) {
        var x = Math.round(XS[pxi % XS.length] * KX); pxi++;
        var blockedByChest = !!(prevChestCid && !isChestClaimed(prevChestCid));
        pts.push({ x: x, y: y + 33, st: st, g: g, sidx: i, skipped: skipped, chestLockCid: blockedByChest ? prevChestCid : null });
        y += 100; /* v1.101: 단추 사이 간격 2배 (Nam) */
        if ((i + 1) % 5 === 0 && i < sts.length - 1) {
          var nextX = Math.round(XS[pxi % XS.length] * KX);
          var cxChest = Math.round((x + nextX) / 2);
          var cyChest = y + 33; /* v1.113: 상자도 단추와 같은 간격 */
          var cid = 'hchest_g' + g.id + '_' + (i + 1);
          pts.push({ chest: true, cid: cid, prevId: st.id, x: cxChest, y: cyChest });
          prevChestCid = cid;
          y += 100;
        }
      });
      y += 16;
    });

    var H = y + 60;
    var d = '';
    if (pts.length) {
      d = 'M ' + pts[0].x + ' ' + (pts[0].y - 50) + ' L ' + pts[0].x + ' ' + pts[0].y;
      for (var ri = 1; ri < pts.length; ri++) {
        var pa = pts[ri - 1], pb = pts[ri], my = (pa.y + pb.y) / 2;
        d += ' C ' + pa.x + ' ' + my + ' ' + pb.x + ' ' + my + ' ' + pb.x + ' ' + pb.y;
      }
      d += ' C ' + pts[pts.length - 1].x + ' ' + (pts[pts.length - 1].y + 60) + ' ' + Math.round(70 * KX) + ' ' + (H - 20) + ' ' + Math.round(50 * KX) + ' ' + (H + 40);
    }

    var nodes = '<svg width="' + MW + '" height="' + H + '" viewBox="0 0 ' + MW + ' ' + H + '" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="' + d + '" fill="none" stroke="#E6E3FA" stroke-width="22" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 14"/></svg>';

    var signs = marks.map(function (mk) {
      return '<div class="kgh-lvsign" id="kgh-sec-' + mk.gid + '" style="top:' + mk.y + 'px;background:#6B5BEF"><i aria-hidden="true"></i><b>' + esc(mk.name) + (mk.skipped ? ' · 진단 완료' : '') + '</b><span class="kgh-lvs-prog">' + mk.gDone + '/' + mk.total + '</span></div>';
    }).join('');

    pts.forEach(function (p) {
      if (p.chest) {
        var cClaimed = isChestClaimed(p.cid);
        var cOpen = !cClaimed && !!prog.doneStages[p.prevId];
        var cMode = cClaimed ? 'claimed' : (cOpen ? 'openable' : 'locked');
        var cAct = cClaimed ? 'chest-claimed' : (cOpen ? 'chest-claim' : 'chest-locked');
        var cAria = cClaimed ? '보물 상자 수령 완료' : (cOpen ? '보물 상자 열기 · 다이아 ' + CHEST_REWARD + '개 받기' : '잠긴 보물 상자 · 앞 단계 완료 필요');
        nodes += '<button type="button" class="kgh-chest is-' + cMode + '" data-kgh-act="' + cAct + '" data-cid="' + esc(p.cid) + '" aria-label="' + cAria + '" style="left:' + (p.x - 32) + 'px;top:' + (p.y - 30) + 'px">' +
          chestImgHTML(cMode) + (cClaimed ? '<span class="kgh-chest-badge" aria-hidden="true">✓</span>' : '') + '</button>';
        return;
      }
      var st = p.st, g = p.g;
      var isDone = !!prog.doneStages[st.id];
      var isCur = (st.id === firstUnfinished);
      var chLock = !!p.chestLockCid && !isDone;
      var Lx = p.x - 36, Tp = p.y - 36;
      var labelTxt = st.order + '단계 (' + st.items.length + '자)';

      var HDC = (window.TONGHAP_UNI && TONGHAP_UNI.col && TONGHAP_UNI.col('hanja')) || ['#FFC531', '#E0A100']; /* v1.101: 한자 과목 색 */
      if (isDone) {
        // 클리어 시 테두리(링)가 사라지지 않고 완료 색(#E0A100)으로 가득 채워 표시 (보카 기둥 포함 균일 간격 동일)
        /* v1.101: 끝낸 단계의 고정 테두리는 다른 길에 없어서 뺌 (모든 길 같은 모양) */
        nodes += '<button type="button" class="kgh-node is-done" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + p.sidx + '" aria-label="' + esc(g.name + ' ' + labelTxt + ' 완료') + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:' + HDC[0] + ';box-shadow:0 7px 0 ' + HDC[1] + ';color:#2B2E40">✓</button>';
      } else if (isCur) {
        nodes += (window.TONGHAP_UNI && TONGHAP_UNI.ring) ? TONGHAP_UNI.ring('hanja', 1, 0, Lx, Tp, 72, 72, 'v') : '';
        nodes += TONGHAP_UNI.hanjaMe(p.x, p.y, MW);
        nodes += '<span class="kgh-bolt-wrap" style="left:' + p.x + 'px;top:' + p.y + 'px">' + lightningSVG() + '</span>';
        nodes += '<button type="button" class="kgh-node is-now" data-kgh-act="toggle-pop" data-gid="' + g.id + '" data-sidx="' + p.sidx + '" data-sid="' + esc(st.id) + '" aria-label="' + esc(g.name + ' ' + labelTxt) + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:' + HDC[0] + ';box-shadow:0 7px 0 ' + HDC[1] + ';color:#fff">' + st.order + '</button>';
        var popClosed = (S.popClosedId === String(st.id));
        var arrowLeft = Math.max(20, Math.min(MW - 84, p.x - 34));
        nodes += '<div class="kgh-pop-pos" style="left:24px;right:24px;top:' + (p.y + 72) + 'px;display:' + (popClosed ? 'none' : 'block') + '">' +
          '<div class="kgh-pop' + (popClosed ? ' is-closed' : ' is-open') + '" style="--kgh-pop-origin:' + (arrowLeft + 10) + 'px -14px">' +
          '<span class="kgh-pop-arrow" style="left:' + arrowLeft + 'px"></span>' +
          '<div><span class="kgh-pop-tag">' + esc(g.name + ' · ' + st.order + '단계') + '</span>' +
          '<p class="kgh-pop-title">' + esc(st.items.slice(0, 4).map(function (it) { return it.ch; }).join(' ')) + (st.items.length > 4 ? ' …' : '') + '</p>' +
          '<p class="kgh-pop-sub">' + st.items.length + '자 학습 · 훈음·한자·짝 맞추기</p></div>' +
          '<button type="button" class="kgh-pop-start" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + p.sidx + '">시작</button>' +
          '</div></div>';
      } else if (!p.skipped && !isOpenStage(prog, g, st)) {
        /* v1.101: 다른 과목처럼 앞 단계를 끝내야 다음 단계가 열림 (Nam) */
        nodes += '<button type="button" class="kgh-node is-lock" data-kgh-act="seq-lock-msg" aria-label="' + esc(g.name + ' ' + labelTxt + ' 잠김') + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:#E4E5EE;box-shadow:0 7px 0 #CFD1DD;color:#9EA2B3">🔒</button>';
      } else if (chLock) {
        nodes += '<button type="button" class="kgh-node is-lock" data-kgh-act="chest-lock-msg" aria-label="' + esc(g.name + ' ' + labelTxt + ' 보물상자 개봉 후 열림') + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:#E4E5EE;box-shadow:0 7px 0 #CFD1DD;color:#9EA2B3">🔒</button>';
      } else {
        nodes += '<button type="button" class="kgh-node' + (p.skipped ? ' is-skip' : '') + '" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + p.sidx + '" aria-label="' + esc(g.name + ' ' + labelTxt) + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:' + (p.skipped ? '#C7D2FE' : '#6B5BEF') + ';box-shadow:0 7px 0 ' + (p.skipped ? '#93A3F8' : '#4F3FD0') + (p.skipped ? ';color:#312E81' : '') + '">' + st.order + '</button>';
      }
    });

    h += '<div class="kgh-mapwrap" style="width:' + MW + 'px;height:' + H + 'px">' + signs + nodes + '</div>';
    h += '</div></div>' + TONGHAP_UNI.hanjaTabs();
    return h;
  }

  function renderQuiz() {
    var st = S.steps[S.idx];
    var pct = S.steps.length ? Math.round(((S.idx + (S.fb ? 1 : 0)) / S.steps.length) * 100) : 0;
    if (S.mode === 'diag' && st) pct = Math.round(((st.gradeNo - (S.fb ? 0 : 1)) / DIAG_PER) * 100);
    var title = S.mode === 'diag' ? (st.gradeId + '급 레벨 테스트 (' + st.gradeNo + '/' + DIAG_PER + ')') : (S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계 (' + (S.idx + 1) + '/' + S.steps.length + ')');
    var heartsLeft = Math.max(0, DIAG_HEARTS - (S.wrong || 0));
    var pill = S.mode === 'diag'
      ? '<span class="kgh-hdr-pill" aria-label="남은 하트 ' + heartsLeft + '개">' + (new Array(heartsLeft + 1).join('♥')) + (new Array(DIAG_HEARTS - heartsLeft + 1).join('♡')) + '</span>'
      : '<span class="kgh-hdr-pill">연속 ' + S.combo + '</span>';
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">' + esc(title) + '</div>' + pill +
      '</div>';

    h += '<div class="kgh-body"><div class="kgh-qwrap">';
    h += '<div class="kgh-prog-bar"><div class="kgh-prog-fill" style="width:' + pct + '%"></div></div>';

    if (st.kind === 'morph') {
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">부수 개념 · ' + esc(st.rad.name) + '</span>' +
        '<div class="kgh-rad-box">' + st.rad.svg + '</div>' +
        '<div class="kgh-big-ch">' + esc(st.item.ch) + '</div>' +
        '<p class="kgh-qtitle">' + esc(st.item.hun + ' ' + st.item.eum) + '</p>' + altLine(st.item) +
        '<p class="kgh-qsub">부수: ' + esc(st.item.radical + ' (' + st.item.radMean + ')') + ' · 총 ' + (st.item.totalStrokes || '-') + '획</p>' +
        '</div>';
    } else if (st.kind === 'mean' || st.kind === 'diag') {
      var askChar = (st.kind === 'diag' && st.charMode) || !!st.wordMode;
      var wordLine = (S.fb ? altLine(st.item) : '') + ((S.fb && st.item.word) ? '<p class="kgh-qsub kgh-wordex">예시 낱말: ' + esc(st.item.word) + (st.item.wordMean ? ' · ' + esc(st.item.wordMean) : '') + '</p>' : '');
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">' + (st.kind === 'diag' ? ('진단 · ' + st.gradeId + '급 수준') : (st.wordMode ? '낱말 속 한자' : '훈·음 고르기')) + '</span>' +
        (st.wordMode
          ? '<p class="kgh-qtitle" style="font-size:26px;margin:16px 0 6px">' + esc(S.fb ? st.item.word : st.prompt) + '</p><p class="kgh-qsub">' + (S.fb ? esc(st.item.ch + ' · ' + st.item.hun + ' ' + st.item.eum) : '□에 들어갈 한자를 고르세요.') + '</p>' + (S.fb ? altLine(st.item) : '') + (st.item.wordMean ? '<p class="kgh-qsub kgh-wordex">뜻: ' + esc(st.item.wordMean) + '</p>' : '')
          : askChar
          ? '<p class="kgh-qtitle" style="font-size:24px;margin:18px 0">' + esc(st.item.hun + ' ' + st.item.eum) + '</p><p class="kgh-qsub">알맞은 한자를 고르세요.</p>' + (S.fb ? altLine(st.item) : '') /* 검수 98 P3: 훈·음→한자 진단도 풀이 뒤 다른 음 */
          : '<div class="kgh-big-ch">' + esc(st.item.ch) + '</div>' + (st.kind !== 'diag' || S.fb ? '<p class="kgh-rad-chip">부수: ' + esc(st.item.radical || '-') + (S.fb && st.item.radMean ? ' (' + esc(st.item.radMean) + ')' : '') + ' · 총 ' + (st.item.totalStrokes || '-') + '획</p>' : '') + '<p class="kgh-qsub">알맞은 훈·음을 고르세요.</p>' + (st.kind === 'mean' ? wordLine : (S.fb ? altLine(st.item) : '')) /* 검수 85 P3: 진단도 풀이 뒤 다른 음 */) +
        '</div><div class="kgh-opts' + (st.kind === 'mean' ? ' is-grid2' : '') + '">';
      st.opts.forEach(function (o, oi) {
        var cls = 'kgh-opt';
        if (S.fb) {
          if (o.ch === st.answer) cls += ' is-ok';
          else if (S.picked === oi) cls += ' is-no';
        } else if (S.picked === oi) {
          cls += ' is-sel';
        }
        h += '<button type="button" class="' + cls + '" data-kgh-act="pick-opt" data-oi="' + oi + '"' + (S.fb ? ' disabled' : '') + (askChar ? ' style="font-size:24px;text-align:center"' : '') + '>' + esc(o.label) + '</button>';
      });
      h += '</div>';
    } else if (st.kind === 'grid6') {
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">한자 찾기 (3개 선택)</span>' +
        '<p class="kgh-qtitle">' + esc(st.prompt) + '</p>' +
        '<p class="kgh-qsub">해당하는 한자 3개를 모두 고르세요.</p>' +
        '</div><div class="kgh-grid6">';
      var tSet = {};
      st.targets.forEach(function (t) { tSet[t.ch] = true; });
      st.cells.forEach(function (c, ci) {
        var cls = 'kgh-cell';
        var selected = S.sel3.indexOf(ci) >= 0;
        if (S.fb) {
          if (tSet[c.ch]) cls += ' is-ok';
          else if (selected) cls += ' is-no';
        } else if (selected) {
          cls += ' is-sel';
        }
        h += '<button type="button" class="' + cls + '" data-kgh-act="toggle-g6" data-ci="' + ci + '"' + (S.fb ? ' disabled' : '') + '>' + esc(c.ch) + '</button>';
      });
      h += '</div>';
    } else if (st.kind === 'match') {
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">4쌍 짝 맞추기</span>' +
        '<p class="kgh-qtitle">한자와 알맞은 훈·음을 짝지어 보세요</p>' +
        '</div><div class="kgh-match-grid">';
      for (var mi = 0; mi < st.pairs.length; mi++) {
        var lp = st.pairs[mi];
        var rp = st.right[mi];
        var lDone = !!S.matchDone[lp.ch];
        var rDone = !!S.matchDone[rp.ch];
        var lCls = 'kgh-mcell is-ch' + (lDone ? ' is-done' : (S.matchLeft === lp.ch ? ' is-sel' : ''));
        var rCls = 'kgh-mcell is-hm' + (rDone ? ' is-done' : (S.matchErr === rp.ch ? ' is-err' : ''));
        h += '<button type="button" class="' + lCls + '" data-kgh-act="match-l" data-ch="' + esc(lp.ch) + '"' + (lDone ? ' disabled' : '') + '>' + esc(lp.ch) + '</button>';
        h += '<button type="button" class="' + rCls + '" data-kgh-act="match-r" data-ch="' + esc(rp.ch) + '"' + (rDone ? ' disabled' : '') + '>' + esc(rp.hun + ' ' + rp.eum) + '</button>';
      }
      h += '</div>';
    }

    h += '</div></div>';

    var barCls = 'kgh-cta-bar' + (S.fb ? (S.fb.ok ? ' is-ok' : ' is-no') : '');
    var btnLbl = '확인';
    var dis = false;
    if (st.kind === 'morph') btnLbl = '다음으로';
    else if (S.fb) btnLbl = (S.idx >= S.steps.length - 1 || (S.mode === 'diag' && S.diagEnded)) ? '결과 보기' : '계속하기';
    else if (st.kind === 'mean' || st.kind === 'diag') dis = (S.picked === null);
    else if (st.kind === 'grid6') dis = (S.sel3.length !== 3);
    else if (st.kind === 'match') { var allM = Object.keys(S.matchDone).length >= st.pairs.length; dis = !allM; btnLbl = allM ? ((S.idx >= S.steps.length - 1) ? '결과 보기' : '계속하기') : '계속하기'; }

    h += '<div class="' + barCls + '">' +
      (S.fb ? '<p class="kgh-fb-msg">' + esc(S.fb.msg) + '</p>' : '') +
      '<button type="button" class="kgh-cta" data-kgh-act="submit-step"' + (dis ? ' disabled' : '') + '>' + btnLbl + '</button>' +
      '</div>';
    return h;
  }

  function renderResult() {
    var pct = S.pct;
    var stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    var title = pct === 100 ? '완벽해요!' : pct >= 90 ? '아주 좋아요!' : pct >= 80 ? '잘했어요!' : pct >= 50 ? '조금만 더!' : '다시 해 봐요';
    var secs = Math.max(0, Math.floor(((S.endedAt || Date.now()) - (S.startedAt || Date.now())) / 1000));
    var mm = Math.floor(secs / 60);
    var ss = secs % 60;
    var timeStr = mm + ':' + (ss < 10 ? '0' : '') + ss;
    var totalEarned = (S.xpEarned || 0) + (S.bonusXP || 0);
    var nx = nextHanjaStageInfo(S.gradeId, S.stageIdx);
    var starRow = [0, 1, 2].map(function (i) {
      var filled = i < stars;
      return '<span class="kgh-rstar' + (filled ? ' is-on' : '') + '" aria-hidden="true">' + (filled ? '★' : '☆') + '</span>';
    }).join('');
    var ruleMsg = S.redo
      ? '통과한 단계를 다시 풀어 XP는 20%만 받았어요.'
      : (S.passed ? '80점을 넘어서 통과했어요! 보카와 XP·리그·다이아가 함께 적립돼요.' : '80점 이상이면 통과해서 다음 단계가 열려요.');
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">' + esc(S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계 결과') + '</div>' +
      '<span class="kgh-hdr-pill">★ ' + sharedTotalXP().toLocaleString('ko-KR') + ' XP</span>' +
      '</div>';
    h += '<div class="kgh-body"><div class="kgh-res-wrap">' +
      '<div class="kgh-rhero' + (pct >= 70 ? ' is-win' : '') + '">' +
        '<img class="kgh-res-mascot" src="../grammar/img/mg/panda.webp" alt="판다 마스코트" onerror="this.style.display=\'none\'"/>' +
        '<span class="kgh-res-score">' + pct + '점</span>' +
      '</div>' +
      '<div class="kgh-rstars" role="img" aria-label="별 ' + stars + '개">' + starRow + '</div>' +
      '<h1 class="kgh-rtitle">' + title + '</h1>' +
      '<p class="kgh-rsub">' + esc(S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계 · 정답 ' + S.correct + '/' + S.totalQ) + '</p>' +
      (S.maxCombo >= 2 ? '<p class="kgh-rstreak">🔥 ' + S.maxCombo + '번 연속 정답</p>' : '') +
      '<div class="kgh-rstats">' +
        '<div class="kgh-rstat"><span class="kgh-rs-ic" style="background:#FFF4D6;color:#9D6700">⚡</span><p class="kgh-rs-lbl">얻은 XP</p><p class="kgh-rs-val" style="color:#9D6700">+' + totalEarned + '</p></div>' +
        '<div class="kgh-rstat"><span class="kgh-rs-ic" style="background:#E4F1FB;color:#1E6FA8">🎯</span><p class="kgh-rs-lbl">정답률</p><p class="kgh-rs-val" style="color:#1E6FA8">' + pct + '%</p></div>' +
        '<div class="kgh-rstat"><span class="kgh-rs-ic" style="background:#E7F8F0;color:#0B7A51">⏱</span><p class="kgh-rs-lbl">걸린 시간</p><p class="kgh-rs-val" style="color:#0B7A51">' + timeStr + '</p></div>' +
      '</div>' +
      (S.bonusXP ? '<p class="kgh-rsub" style="margin-top:8px">문항 +' + S.xpEarned + ' · 완료 보너스 +' + S.bonusXP + ' XP</p>' : '') +
      (S.diaEarned > 0 ? '<p class="kgh-rdia">💎 다이아 +' + S.diaEarned + '</p>' : '') +
      '<p class="kgh-rrule">' + ruleMsg + '</p>' +
      '<div class="kgh-rbtns">' +
        (S.passed && nx
          ? '<button type="button" class="kgh-cta" data-kgh-act="next-stage" data-gid="' + esc(nx.gid) + '" data-sidx="' + nx.sidx + '">다음 단계로 · ' + esc(nx.label) + '</button>'
          : (!S.passed ? '<button type="button" class="kgh-cta" data-kgh-act="retry-stage">다시 도전하기</button>' : '')) +
        '<button type="button" class="kgh-cta kgh-cta-ghost" data-kgh-act="to-map">학습 길로 돌아가기</button>' +
      '</div>' +
      '</div></div>';
    return h;
  }

  function renderDiagResult() {
    var rec = diagStartGrade();
    var tried = S.diagByGrade || {};
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">급수 레벨 테스트 결과</div>' +
      '</div>';
    h += '<div class="kgh-body"><div class="kgh-wrap"><div class="kgh-qcard">' +
      '<span class="kgh-tag">급수 레벨 테스트 결과</span>' +
      '<p class="kgh-qtitle" style="font-size:22px;margin:10px 0">' + (S.diagEndGrade ? esc(S.diagEndGrade + '급 문제에서 하트를 모두 썼어요') : '1급까지 모두 풀었어요!') + '</p>' +
      '<p class="kgh-qtitle" style="color:#4E3CC9">추천 시작 급수: <b>' + esc(rec) + '급</b></p>' +
      '<p class="kgh-qsub">' + (rec === '8' ? '8급 1단계부터 차례로 공부해요.' : '시작 버튼을 누르면 ' + esc(rec) + '급보다 쉬운 급수는 "진단 완료"로 표시되고, 언제든 골라서 공부할 수 있어요.') + ' 레벨 테스트는 한자 ' + DIAG_RELOCK + '단계를 더 끝내면 다시 볼 수 있어요.</p>' +
      '<button type="button" class="kgh-cta" style="margin-top:16px" data-kgh-act="apply-placement" data-gid="' + esc(rec) + '">' + esc(rec) + '급부터 시작하기</button>' +
      '<table class="kgh-rule-tbl"><thead><tr><th>급수</th><th>맞힌 문제</th></tr></thead><tbody>';
    DIAG_ORDER.forEach(function (gid) {
      var t = tried[gid];
      if (!t) return;
      h += '<tr class="' + (gid === rec ? 'is-me' : '') + '"><td>' + gid + '급</td><td>' + t.ok + ' / ' + t.n + '</td></tr>';
    });
    h += '</tbody></table></div></div></div>';
    return h;
  }

  function render() {
    if (S.view === 'closed') {
      if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
      S.el = null;
      return;
    }
    var el = ensureEl();
    if (S.view === 'map') el.innerHTML = renderMap();
    else if (S.view === 'quiz' || S.view === 'diag') el.innerHTML = renderQuiz();
    else if (S.view === 'result') el.innerHTML = renderResult();
    else if (S.view === 'diagResult') el.innerHTML = renderDiagResult();

    if (S.view === 'map' && S.scrollTarget) {
      var tid = S.scrollTarget;
      S.scrollTarget = null;
      setTimeout(function () {
        var node = el.querySelector('#' + tid);
        if (node && node.scrollIntoView) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  function startStage(gid, sidx) {
    var g = gradeObj(gid);
    var sts = stagesOfGrade(g);
    var st = sts[sidx];
    if (!st) return;
    S.mode = 'stage';
    S.gradeId = String(gid);
    S.stageIdx = sidx;
    S.stageId = st.id;
    S.steps = buildStageSteps(st);
    S.idx = 0; S.combo = 0; S.maxCombo = 0; S.correct = 0;
    S.totalQ = S.steps.filter(function (x) { return x.kind !== 'morph'; }).length;
    S.xpEarned = 0; S.bonusXP = 0; S.diaEarned = 0; S.startedAt = Date.now(); S.endedAt = 0; S.redo = false; S.passed = false; S.pct = 0; S.picked = null; S.sel3 = []; S.matchLeft = null; S.matchDone = {}; S.matchErr = null; S.matchWrong = 0; S.fb = null;
    S.view = 'quiz';
    render();
  }

  function startDiag() {
    S.mode = 'diag';
    S.steps = buildDiagnosticSteps(loadProg());
    S.wrong = 0; S.diagEnded = false; S.diagEndGrade = null; S.diagByGrade = {}; S.diagCounted = false;
    S.idx = 0; S.combo = 0; S.maxCombo = 0; S.correct = 0; S.totalQ = S.steps.length;
    S.xpEarned = 0; S.picked = null; S.sel3 = []; S.fb = null;
    S.view = 'diag';
    render();
  }

  function handleAction(act, btn) {
    if (act === 'close') { S.view = 'closed'; render(); try { if (typeof window.skDraw === 'function') window.skDraw(); } catch (e) {} return; }
    if (act === 'to-map') { S.view = 'map'; render(); return; }
    if (act === 'start-diag') {
      var dp = loadProg();
      var dLeft = diagLockLeft(dp);
      if (dLeft) { toastMsg('레벨 테스트는 한자 ' + dLeft + '단계를 더 끝내면 다시 볼 수 있어요.'); return; }
      if (dp.diagCompleted || Object.keys(dp.doneStages || {}).length > 0) {
        if (!confirm('레벨 테스트를 끝까지 완료하면 진행 상황이 새 레벨에 맞게 초기화됩니다. 중도 취소하면 기존 진행은 그대로 보존됩니다. 계속할까요?')) return;
      }
      startDiag();
      return;
    }
    if (act === 'jump') {
      var jg = btn.getAttribute('data-gid');
      var sec = S.el && S.el.querySelector('#kgh-sec-' + jg);
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'toggle-pop') {
      var sid = btn.getAttribute('data-sid');
      if (S.popClosedId === sid) S.popClosedId = null;
      else S.popClosedId = sid;
      render();
      return;
    }
    if (act === 'chest-claim') {
      var cid = btn.getAttribute('data-cid');
      var res = claimChest(cid);
      render();
      if (!res.ok) toastMsg('이미 받은 보물 상자예요.');
      else if (window.TONGHAP_UNI && TONGHAP_UNI.chestFX) TONGHAP_UNI.chestFX({ gem: res.reward });
      else toastMsg('보물 상자 오픈! 다이아 +' + res.reward + '개');
      return;
    }
    if (act === 'chest-claimed') { toastMsg('이미 받은 보물 상자예요.'); return; }
    if (act === 'chest-locked') { toastMsg('앞 단계를 완료하면 열 수 있어요!'); return; }
    if (act === 'seq-lock-msg') { toastMsg('앞 단계를 끝내면 열려요!'); return; }
    if (act === 'chest-lock-msg') { toastMsg('앞의 보물 상자를 열어야 다음 단계가 열려요!'); return; }
    if (act === 'next-stage') {
      startStage(btn.getAttribute('data-gid'), parseInt(btn.getAttribute('data-sidx'), 10) || 0);
      return;
    }
    if (act === 'retry-stage') {
      startStage(S.gradeId, S.stageIdx);
      return;
    }
    if (act === 'open-stage') {
      var og = gradeObj(btn.getAttribute('data-gid')), osi = parseInt(btn.getAttribute('data-sidx'), 10) || 0;
      var ost = og ? stagesOfGrade(og)[osi] : null, opr = loadProg();
      if (og && ost && !opr.skippedGrades[og.id] && !isOpenStage(opr, og, ost)) { toastMsg('앞 단계를 끝내면 열려요!'); return; }
      startStage(btn.getAttribute('data-gid'), parseInt(btn.getAttribute('data-sidx'), 10) || 0);
      return;
    }
    if (act === 'apply-placement') {
      var targetG = btn.getAttribute('data-gid') || '8';
      var order = ['8', '7', '6', '5', '4', '3', '2', '1'];
      var prog = loadProg();
      prog.placedGrade = targetG;
      prog.lastScore = S.correct;
      prog.diagCompleted = true;
      prog.diagPrompted = true;
      prog.lastTotal = S.idx + 1;
      prog.doneStages = {};
      prog.lastAt = Date.now();
      prog.skippedGrades = {};
      var tPos = order.indexOf(String(targetG));
      for (var i = 0; i < tPos; i++) prog.skippedGrades[order[i]] = true;
      saveProg(prog);
      S.scrollTarget = 'kgh-sec-' + targetG;
      S.view = 'map';
      render();
      return;
    }
    if (act === 'pick-opt') {
      if (S.fb) return;
      S.picked = parseInt(btn.getAttribute('data-oi'), 10);
      render();
      return;
    }
    if (act === 'toggle-g6') {
      if (S.fb) return;
      var ci = parseInt(btn.getAttribute('data-ci'), 10);
      var pos = S.sel3.indexOf(ci);
      if (pos >= 0) S.sel3.splice(pos, 1);
      else if (S.sel3.length < 3) S.sel3.push(ci);
      render();
      return;
    }
    if (act === 'match-l') {
      S.matchLeft = btn.getAttribute('data-ch');
      S.matchErr = null;
      render();
      return;
    }
    if (act === 'match-r') {
      var rch = btn.getAttribute('data-ch');
      if (!S.matchLeft) return;
      /* 훈음이 같은 두 글자는 어느 쪽을 골라도 맞게 한다 */
      if (S.matchLeft !== rch) {
        var mst = S.steps[S.idx], ri = -1, li = -1;
        mst.right.forEach(function (x, k) { if (x.ch === rch) ri = k; if (x.ch === S.matchLeft) li = k; });
        if (ri >= 0 && li >= 0 && !S.matchDone[rch] && mst.right[ri].hun === mst.right[li].hun && mst.right[ri].eum === mst.right[li].eum) {
          var tmp = mst.right[ri]; mst.right[ri] = mst.right[li]; mst.right[li] = tmp; rch = S.matchLeft;
        }
      }
      if (S.matchLeft === rch) {
        S.matchDone[rch] = true;
        S.matchLeft = null;
        S.matchErr = null;
        if (Object.keys(S.matchDone).length >= S.steps[S.idx].pairs.length) {
          S.combo++;
          if (S.combo > S.maxCombo) S.maxCombo = S.combo;
          S.correct++;
          S.fb = { ok: true, msg: '모두 정확하게 맞혔어요!' };
        }
      } else {
        S.matchErr = rch;
        S.matchWrong++;
        S.combo = 0;
      }
      render();
      return;
    }
    if (act === 'submit-step') {
      var st = S.steps[S.idx];
      if (!st) return;
      if (st.kind === 'morph' || S.fb) {
        if (S.idx >= S.steps.length - 1 || (S.mode === 'diag' && S.diagEnded)) {
          if (S.mode === 'diag') {
            S.view = 'diagResult';
          } else {
            var p = ensureProgShape(loadProg());
            S.endedAt = Date.now();
            S.pct = S.totalQ ? Math.round((S.correct / S.totalQ) * 100) : 100;
            S.passed = (S.pct >= 80);
            S.redo = !!p.doneStages[S.stageId];
            var prevBest = p.bestScores[S.stageId] || 0;
            if (S.pct > prevBest) p.bestScores[S.stageId] = S.pct;
            var rawGain = 10 + S.correct * 3;
            if (S.redo) {
              S.xpEarned = Math.max(1, Math.round(rawGain * 0.2));
              S.bonusXP = 0;
            } else {
              S.xpEarned = rawGain;
              S.bonusXP = S.passed ? 20 : 0;
              if (S.passed) p.doneStages[S.stageId] = true;
              if (S.passed && p.diagLock && diagLockLeft(p) > 0) p.diagLock.done = (p.diagLock.done || 0) + 1; /* v1.138: 레벨 테스트 뒤 새로 끝낸 단계 수 */
            }
            saveProg(p);
            S.diaEarned = grantSharedXP(S.xpEarned + S.bonusXP);
            S.view = 'result';
          }
          render();
          return;
        }
        S.idx++;
        S.picked = null; S.sel3 = []; S.matchLeft = null; S.matchDone = {}; S.matchErr = null; S.fb = null;
        render();
        return;
      }
      if (st.kind === 'mean' || st.kind === 'diag') {
        var chosen = st.opts[S.picked];
        var ok = !!(chosen && chosen.ch === st.answer);
        if (ok) { S.correct++; S.combo++; if (S.combo > S.maxCombo) S.maxCombo = S.combo; }
        else { S.combo = 0; }
        S.fb = {
          ok: ok,
          msg: ok ? '정답이에요! (' + st.item.ch + ' · ' + st.item.hun + ' ' + st.item.eum + ')' : '정답: ' + st.item.ch + ' · ' + st.item.hun + ' ' + st.item.eum
        };
        if (st.kind === 'diag') {
          if (!S.diagCounted) { /* 한 문제라도 풀면 테스트를 본 것으로 치고, 다시 보려면 한자 5단계를 더 끝내야 한다 */
            S.diagCounted = true;
            var lp = ensureProgShape(loadProg());
            lp.diagLock = { at: Date.now(), need: DIAG_RELOCK, done: 0 };
            saveProg(lp);
          }
          (function () { /* v1.138: 실제로 본 글자만 '본 글자'로 남긴다 (안 푼 급수는 다음 테스트에 그대로 남게) */
            var gid = st.gradeId, sh = S.diagShown || (S.diagShown = {});
            (sh[gid] || (sh[gid] = [])).push(st.item.ch);
            var sp = ensureProgShape(loadProg());
            if (!sp.diagSeen || typeof sp.diagSeen !== 'object') sp.diagSeen = {};
            var b = (S.diagSeenBase && S.diagSeenBase[gid]) || [], n = (S.diagPoolLen && S.diagPoolLen[gid]) || 999;
            sp.diagSeen[gid] = b.concat(sh[gid]).slice(-n);
            saveProg(sp);
          })();
          var tg = S.diagByGrade[st.gradeId] || (S.diagByGrade[st.gradeId] = { ok: 0, n: 0 });
          tg.n++; if (ok) tg.ok++;
          if (!ok) {
            S.wrong = (S.wrong || 0) + 1;
            if (S.wrong > DIAG_HEARTS) { S.diagEnded = true; S.diagEndGrade = st.gradeId; S.fb.msg += ' · 하트를 모두 써서 테스트가 끝났어요.'; }
          }
        }
        render();
        return;
      }
      if (st.kind === 'grid6') {
        var tSet = {};
        st.targets.forEach(function (t) { tSet[t.ch] = true; });
        var allOk = S.sel3.length === 3 && S.sel3.every(function (idx) { return !!tSet[st.cells[idx].ch]; });
        if (allOk) { S.correct++; S.combo++; if (S.combo > S.maxCombo) S.maxCombo = S.combo; }
        else { S.combo = 0; }
        S.fb = {
          ok: allOk,
          msg: allOk ? '3개 모두 정확해요!' : '정답: ' + st.targets.map(function (t) { return t.ch; }).join(', ')
        };
        render();
      }
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.kgh-ov button, [data-kgh-open]') : null;
    if (b && !b.disabled) buzz('tap');
  }, true);

  document.addEventListener('click', function (e) {
    var openBtn = e.target && e.target.closest ? e.target.closest('[data-kgh-open]') : null;
    if (openBtn) {
      e.preventDefault();
      S.view = 'map';
      var prog = loadProg();
      if (prog.placedGrade) S.scrollTarget = 'kgh-sec-' + prog.placedGrade;
      render();
      return;
    }
    var actBtn = e.target && e.target.closest ? e.target.closest('[data-kgh-act]') : null;
    if (actBtn && S.el && S.el.contains(actBtn)) {
      e.preventDefault();
      handleAction(actBtn.getAttribute('data-kgh-act'), actBtn);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.view !== 'closed') {
      S.view = 'closed';
      render();
    }
  });

  window.KGHanja = {
    open: function () { S.view = 'map'; var p = loadProg(); if (p.placedGrade) S.scrollTarget = 'kgh-sec-' + p.placedGrade; render(); },
    close: function () { S.view = 'closed'; render(); },
    buildDiagnosticSteps: buildDiagnosticSteps,
    buildStageSteps: buildStageSteps,
    stagesOfGrade: stagesOfGrade,
    sharedTotalXP: sharedTotalXP,
    migrateLegacyHanjaXP: migrateLegacyHanjaXP,
    radicalSVGFor: radicalSVGFor,
    buzz: buzz
  };

  /* v1.112: 한자 길에도 '내 위치' 단추 — 지금 단계 단추가 화면 밖이면 위·아래 화살표로 띄우고, 누르면 그 단추로 이동 (문법·어휘 길과 같게) */
  (function () {
    var raf = 0;
    function btnOf(ov) {
      var b = ov.querySelector('.kgh-mypos');
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'kgh-mypos'; b.hidden = true;
        b.innerHTML = '<span class="kgh-mypos-a" aria-hidden="true">↓</span><span>내 위치</span>';
        b.addEventListener('click', function () {
          var nd = ov.querySelector('.kgh-mapwrap .kgh-node.is-now'), body = ov.querySelector('.kgh-body');
          if (!nd || !body) return;
          var top = nd.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - body.clientHeight * 0.42;
          try { body.scrollTo({ top: Math.max(0, top), behavior: document.documentElement.hasAttribute('data-calm') ? 'auto' : 'smooth' }); } catch (e) { body.scrollTop = Math.max(0, top); }
        });
        ov.appendChild(b);
      }
      return b;
    }
    function upd() {
      raf = 0;
      var ov = document.querySelector('.kgh-ov'); if (!ov) return;
      var body = ov.querySelector('.kgh-body'), nd = ov.querySelector('.kgh-mapwrap .kgh-node.is-now'), b = btnOf(ov);
      if (!body || !nd) { b.hidden = true; return; }
      var r = nd.getBoundingClientRect(), br = body.getBoundingClientRect();
      var above = r.bottom < br.top + 20, below = r.top > br.bottom - 40;
      if (!above && !below) { b.hidden = true; return; }
      var a = b.querySelector('.kgh-mypos-a'), want = above ? '↑' : '↓'; if (a.textContent !== want) a.textContent = want;
      b.hidden = false;
    }
    function soon() { if (!raf) raf = (window.requestAnimationFrame || function (f) { return setTimeout(f, 80); })(upd); }
    document.addEventListener('scroll', soon, true);
    window.addEventListener('resize', soon);
    /* 한자 길이 떠 있는 동안에만 돈다 */
    var iv = 0;
    function watch() { var on = !!document.querySelector('.kgh-ov'); if (on && !iv) { iv = setInterval(soon, 1200); soon(); } else if (!on && iv) { clearInterval(iv); iv = 0; } }
    new MutationObserver(watch).observe(document.body, { childList: true }); watch();
  })();
})();
