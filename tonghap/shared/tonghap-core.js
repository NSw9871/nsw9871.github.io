/* 통합앱 공용 코어 — kg_all_v1.* 네임스페이스, 1회 안전 마이그레이션, 과목별·전체 초기화 */
(function (global) {
  'use strict';

  var NS = 'kg_all_v1.';
  var MIGRATED_KEY = NS + 'migrated_v1';
  var META_KEY = NS + 'migration_meta';
  var OLD_GRAMMAR_PREFIX = 'kgrel_v1.';
  var OLD_VOCAB_PREFIX = 'vkq_v1.';

  /* 10단계 공부한 날 히트맵 범례 (0문제 포함 11칸: lk-h0 ~ lk-h10) */
  var HEAT_RANGES = [
    '0문제',
    '1~10문제',
    '11~20문제',
    '21~30문제',
    '31~40문제',
    '41~50문제',
    '51~60문제',
    '61~70문제',
    '71~80문제',
    '81~99문제',
    '100문제 이상'
  ];

  function safeStorage() {
    try {
      return global.localStorage;
    } catch (e) {
      return null;
    }
  }

  function lsGet(key, fallback) {
    var st = safeStorage();
    if (!st) return fallback;
    try {
      var v = st.getItem(key);
      return v === null || v === undefined ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function lsSet(key, value) {
    var st = safeStorage();
    if (!st) return false;
    try {
      st.setItem(key, String(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function lsDel(key) {
    var st = safeStorage();
    if (!st) return false;
    try {
      st.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  function lsKeys() {
    var st = safeStorage();
    if (!st) return [];
    var out = [];
    try {
      for (var i = 0; i < st.length; i++) {
        var k = st.key(i);
        if (k !== null && k !== undefined) out.push(k);
      }
    } catch (e) {}
    return out;
  }

  function parseJSON(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      var o = JSON.parse(raw);
      return o && typeof o === 'object' ? o : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function toInt(v, fb) {
    var n = parseInt(v, 10);
    return isFinite(n) ? n : (fb || 0);
  }

  function uniqueArray(arr) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var x = arr[i];
      if (x === null || x === undefined) continue;
      var k = String(x);
      if (!seen[k]) {
        seen[k] = true;
        out.push(x);
      }
    }
    return out;
  }

  function mergeShopObjects(a, b) {
    var sa = a && typeof a === 'object' ? a : {};
    var sb = b && typeof b === 'object' ? b : {};
    var diaA = toInt(sa.dia !== undefined ? sa.dia : (sa.gems !== undefined ? sa.gems : sa.diamonds), 0);
    var diaB = toInt(sb.dia !== undefined ? sb.dia : (sb.gems !== undefined ? sb.gems : sb.diamonds), 0);
    var claimedA = toInt(sa.claimedXp, 0);
    var claimedB = toInt(sb.claimedXp, 0);
    var owned = uniqueArray([].concat(Array.isArray(sa.owned) ? sa.owned : [], Array.isArray(sb.owned) ? sb.owned : []));
    var items = Object.assign({}, sa.items && typeof sa.items === 'object' ? sa.items : {}, sb.items && typeof sb.items === 'object' ? sb.items : {});
    var paid = Object.assign({}, sa.paid && typeof sa.paid === 'object' ? sa.paid : {}, sb.paid && typeof sb.paid === 'object' ? sb.paid : {});
    var s7 = Object.assign({}, sa.s7 && typeof sa.s7 === 'object' ? sa.s7 : {}, sb.s7 && typeof sb.s7 === 'object' ? sb.s7 : {});
    var merged = Object.assign({}, sb, sa, {
      v: Math.max(toInt(sa.v, 2), toInt(sb.v, 2), 2),
      dia: diaA + diaB,
      claimedXp: claimedA + claimedB,
      owned: owned,
      items: items,
      paid: paid,
      s7: s7
    });
    return merged;
  }

  function mergeHeatmapLogs(a, b) {
    var la = a && typeof a === 'object' ? a : {};
    var lb = b && typeof b === 'object' ? b : {};
    var out = {};
    var keys = uniqueArray(Object.keys(la).concat(Object.keys(lb)));
    for (var i = 0; i < keys.length; i++) {
      var d = keys[i];
      var va = la[d];
      var vb = lb[d];
      if (typeof va === 'number' || typeof vb === 'number') {
        out[d] = toInt(va, 0) + toInt(vb, 0);
      } else if (va && typeof va === 'object' || vb && typeof vb === 'object') {
        var qa = va && typeof va === 'object' ? toInt(va.q !== undefined ? va.q : va.n, 0) : toInt(va, 0);
        var qb = vb && typeof vb === 'object' ? toInt(vb.q !== undefined ? vb.q : vb.n, 0) : toInt(vb, 0);
        out[d] = Object.assign({}, vb && typeof vb === 'object' ? vb : {}, va && typeof va === 'object' ? va : {}, { q: qa + qb });
      }
    }
    return out;
  }

  function mergeLeagueObjects(a, b) {
    /* 실제 유저 데이터만 병합 — 가상/샘플/봇 항목은 항상 제외 */
    function cleanUsers(arr) {
      if (!Array.isArray(arr)) return [];
      var res = [];
      for (var i = 0; i < arr.length; i++) {
        var u = arr[i];
        if (!u || u.isBot || u.sample) continue;
        res.push(u);
      }
      return res;
    }
    var la = a && typeof a === 'object' ? a : {};
    var lb = b && typeof b === 'object' ? b : {};
    var merged = Object.assign({}, lb, la);
    if (Array.isArray(la.users) || Array.isArray(lb.users)) {
      var byId = {};
      var combined = cleanUsers(lb.users).concat(cleanUsers(la.users));
      for (var i = 0; i < combined.length; i++) {
        var u = combined[i];
        var uid = u.id || u.uid || u.name || ('u_' + i);
        if (!byId[uid] || toInt(u.xp, 0) >= toInt(byId[uid].xp, 0)) {
          byId[uid] = u;
        }
      }
      merged.users = Object.keys(byId).map(function (k) { return byId[k]; });
    }
    return merged;
  }

  function mapGrammarKey(oldKey) {
    var rest = oldKey.slice(OLD_GRAMMAR_PREFIX.length);
    if (rest.indexOf('v1.stage.') === 0) return NS + 'g.stage.' + rest.slice(9);
    if (rest.indexOf('v1.item.') === 0) return NS + 'g.item.' + rest.slice(8);
    if (rest.indexOf('v1.mg.') === 0) return NS + 'g.mg.' + rest.slice(6);
    if (rest.indexOf('v1.mg2.best.') === 0) return NS + 'g.mg2.best.' + rest.slice(12);
    if (rest.indexOf('v1.mg2.tier.') === 0) return NS + 'g.mg2.tier.' + rest.slice(12);
    if (rest.indexOf('v1.quizOrder.') === 0) return NS + 'g.quizOrder.' + rest.slice(13);
    if (rest === 'v1.course') return NS + 'g.course';
    if (rest === 'lastView') return NS + 'g.lastView';
    if (rest === 'claimedChests') return NS + 'g.claimedChests';
    if (rest === 'speakQuiz.v1') return NS + 'g.speakQuiz.v1';
    if (rest === 'storyQuiz.v1') return NS + 'g.storyQuiz.v1';
    if (rest === 'v1.winter.dailyQuest') return NS + 'g.winter.dailyQuest';
    if (rest === 'v1.migrate.v25special') return NS + 'g.migrate.v25special';
    if (rest.indexOf('v1.vocabPilot.prior.') === 0) return NS + 'g.vocabPilot.prior.' + rest.slice(20);
    if (rest === 'v1.vocabWidth') return NS + 'g.vocabWidth';
    if (rest === 'v1.scoreActor') return NS + 'g.scoreActor';
    return null; /* shared key handled separately */
  }

  function mapVocabKey(oldKey) {
    var rest = oldKey.slice(OLD_VOCAB_PREFIX.length);
    if (rest.indexOf('hanja.') === 0) return NS + rest;
    if (rest.indexOf('v1.stage.') === 0) return NS + 'w.stage.' + rest.slice(9);
    if (rest.indexOf('v1.item.') === 0) return NS + 'w.item.' + rest.slice(8);
    if (rest.indexOf('v1.mg.') === 0) return NS + 'w.mg.' + rest.slice(6);
    if (rest.indexOf('v1.mg2.best.') === 0) return NS + 'w.mg2.best.' + rest.slice(12);
    if (rest.indexOf('v1.mg2.tier.') === 0) return NS + 'w.mg2.tier.' + rest.slice(12);
    if (rest.indexOf('v1.quizOrder.') === 0) return NS + 'w.quizOrder.' + rest.slice(13);
    if (rest === 'v1.course') return NS + 'w.course';
    if (rest === 'lastView') return NS + 'w.lastView';
    if (rest === 'claimedChests') return NS + 'w.claimedChests';
    if (rest === 'v1.chests') return NS + 'w.chests';
    if (rest === 'v1.scores') return NS + 'w.scores';
    if (rest === 'v1.best') return NS + 'w.best';
    if (rest === 'v1.done') return NS + 'w.done';
    if (rest === 'v1.tiers') return NS + 'w.tiers';
    if (rest === 'v1.winter.dailyQuest') return NS + 'w.winter.dailyQuest';
    if (rest === 'v1.migrate.v25special') return NS + 'w.migrate.v25special';
    if (rest.indexOf('v1.vocabPilot.prior.') === 0) return NS + 'w.vocabPilot.prior.' + rest.slice(20);
    if (rest === 'v1.vocabWidth') return NS + 'w.vocabWidth';
    if (rest === 'v1.scoreActor') return NS + 'w.scoreActor';
    return null; /* shared key handled separately */
  }

  /* 1회 안전 마이그레이션 (원본 키 삭제 금지, kg_all_v1.migrated_v1로 중복 합산 방지) */
  function migrateOnce() {
    var st = safeStorage();
    if (!st) return { migrated: false, reason: 'no_storage' };
    if (lsGet(MIGRATED_KEY, '') === '1') {
      return { migrated: false, reason: 'already_migrated' };
    }

    var allKeys = lsKeys();
    var gKeys = allKeys.filter(function (k) { return k.indexOf(OLD_GRAMMAR_PREFIX) === 0; });
    var vKeys = allKeys.filter(function (k) { return k.indexOf(OLD_VOCAB_PREFIX) === 0; });

    var copiedGrammar = 0;
    var copiedVocab = 0;
    var copiedHanja = 0;

    /* 1) Subject-scoped keys copied losslessly without touching originals */
    for (var i = 0; i < gKeys.length; i++) {
      var gk = gKeys[i];
      var gDest = mapGrammarKey(gk);
      if (gDest && lsGet(gDest, null) === null) {
        lsSet(gDest, lsGet(gk, ''));
        copiedGrammar++;
      }
    }

    for (var j = 0; j < vKeys.length; j++) {
      var vk = vKeys[j];
      var vDest = mapVocabKey(vk);
      if (vDest && lsGet(vDest, null) === null) {
        lsSet(vDest, lsGet(vk, ''));
        if (vDest.indexOf(NS + 'hanja.') === 0) copiedHanja++;
        else copiedVocab++;
      }
    }

    /* 2) Shared global keys merged cleanly */
    var gXpRaw = lsGet(OLD_GRAMMAR_PREFIX + 'v1.xp', null);
    var vXpRaw = lsGet(OLD_VOCAB_PREFIX + 'v1.xp', null);
    var curXpRaw = lsGet(NS + 'v1.xp', null);
    if (gXpRaw !== null || vXpRaw !== null) {
      var mergedXp = toInt(curXpRaw, 0) + toInt(gXpRaw, 0) + toInt(vXpRaw, 0);
      lsSet(NS + 'v1.xp', String(mergedXp));
    }

    /* Shop & Diamonds */
    var gShop = parseJSON(lsGet(OLD_GRAMMAR_PREFIX + 'v1.shop.v1', ''), null);
    var vShop = parseJSON(lsGet(OLD_VOCAB_PREFIX + 'v1.shop.v1', ''), null);
    if (gShop || vShop) {
      var curShop = parseJSON(lsGet(NS + 'v1.shop.v1', ''), null);
      var mShop = mergeShopObjects(gShop, vShop);
      if (curShop) mShop = mergeShopObjects(curShop, mShop);
      lsSet(NS + 'v1.shop.v1', JSON.stringify(mShop));
    }

    /* Streak */
    var gStreakN = toInt(lsGet(OLD_GRAMMAR_PREFIX + 'v1.streak.n', '0'), 0);
    var vStreakN = toInt(lsGet(OLD_VOCAB_PREFIX + 'v1.streak.n', '0'), 0);
    var curStreakN = toInt(lsGet(NS + 'v1.streak.n', '0'), 0);
    var maxStreakN = Math.max(curStreakN, gStreakN, vStreakN);
    if (maxStreakN > 0) lsSet(NS + 'v1.streak.n', String(maxStreakN));

    var gBest = toInt(lsGet(OLD_GRAMMAR_PREFIX + 'v1.bestStreak', '0'), 0);
    var vBest = toInt(lsGet(OLD_VOCAB_PREFIX + 'v1.bestStreak', '0'), 0);
    var curBest = toInt(lsGet(NS + 'v1.bestStreak', '0'), 0);
    var maxBest = Math.max(curBest, gBest, vBest);
    if (maxBest > 0) lsSet(NS + 'v1.bestStreak', String(maxBest));

    var gLast = lsGet(OLD_GRAMMAR_PREFIX + 'v1.streak.last', '');
    var vLast = lsGet(OLD_VOCAB_PREFIX + 'v1.streak.last', '');
    var latestLast = gLast >= vLast ? gLast : vLast;
    if (latestLast && (!lsGet(NS + 'v1.streak.last', '') || latestLast > lsGet(NS + 'v1.streak.last', ''))) {
      lsSet(NS + 'v1.streak.last', latestLast);
    }

    /* Study Heatmap Log */
    var gLog = parseJSON(lsGet(OLD_GRAMMAR_PREFIX + 'v1.lk.log', ''), null);
    var vLog = parseJSON(lsGet(OLD_VOCAB_PREFIX + 'v1.lk.log', ''), null);
    if (gLog || vLog) {
      var curLog = parseJSON(lsGet(NS + 'v1.lk.log', ''), null);
      var mLog = mergeHeatmapLogs(gLog, vLog);
      if (curLog) mLog = mergeHeatmapLogs(curLog, mLog);
      lsSet(NS + 'v1.lk.log', JSON.stringify(mLog));
    }

    /* Avatar / Panda Studio / Theme */
    var gAvatar = parseJSON(lsGet(OLD_GRAMMAR_PREFIX + 'v1.avatar.v1', ''), null);
    var vAvatar = parseJSON(lsGet(OLD_VOCAB_PREFIX + 'v1.avatar.v1', ''), null);
    if (gAvatar || vAvatar) {
      lsSet(NS + 'v1.avatar.v1', JSON.stringify(Object.assign({}, vAvatar || {}, gAvatar || {})));
    }
    var gChar = lsGet(OLD_GRAMMAR_PREFIX + 'v1.avatar.char.v1', null);
    var vChar = lsGet(OLD_VOCAB_PREFIX + 'v1.avatar.char.v1', null);
    if ((gChar || vChar) && lsGet(NS + 'v1.avatar.char.v1', null) === null) {
      lsSet(NS + 'v1.avatar.char.v1', gChar !== null ? gChar : vChar);
    }
    var vPanda = lsGet(OLD_VOCAB_PREFIX + 'panda.look', null);
    var gPanda = lsGet(OLD_GRAMMAR_PREFIX + 'panda.look', null);
    if ((gPanda || vPanda) && lsGet(NS + 'panda.look', null) === null) {
      lsSet(NS + 'panda.look', gPanda !== null ? gPanda : vPanda);
    }
    var gTheme = lsGet(OLD_GRAMMAR_PREFIX + 'v1.theme.v1', null);
    var vTheme = lsGet(OLD_VOCAB_PREFIX + 'v1.theme.v1', null);
    if ((gTheme || vTheme) && lsGet(NS + 'v1.theme.v1', null) === null) {
      lsSet(NS + 'v1.theme.v1', gTheme !== null ? gTheme : vTheme);
    }

    /* League (real users only — zero bots) */
    var gLeague = parseJSON(lsGet(OLD_GRAMMAR_PREFIX + 'league.v1', ''), null);
    var vLeague = parseJSON(lsGet(OLD_VOCAB_PREFIX + 'league.v1', ''), null);
    if (gLeague || vLeague) {
      lsSet(NS + 'league.v1', JSON.stringify(mergeLeagueObjects(gLeague, vLeague)));
    }

    /* Sound / Vibration settings */
    var settingSuffixes = ['v1.sound', 'v1.rd.vib', 'v1.rd.vibLv', 'v1.rd.vibMs', 'v1.rd.sfxLv', 'v1.rd.off', 'v1.hearts', 'v1.heartTs', 'v1.freeUntil'];
    for (var s = 0; s < settingSuffixes.length; s++) {
      var suf = settingSuffixes[s];
      if (lsGet(NS + suf, null) === null) {
        var gv = lsGet(OLD_GRAMMAR_PREFIX + suf, null);
        var vv = lsGet(OLD_VOCAB_PREFIX + suf, null);
        if (gv !== null) lsSet(NS + suf, gv);
        else if (vv !== null) lsSet(NS + suf, vv);
      }
    }

    var meta = {
      at: new Date().toISOString(),
      sourceGrammarKeys: gKeys.length,
      sourceVocabKeys: vKeys.length,
      copiedGrammar: copiedGrammar,
      copiedVocab: copiedVocab,
      copiedHanja: copiedHanja,
      mergedXp: getXP()
    };
    lsSet(MIGRATED_KEY, '1');
    lsSet(META_KEY, JSON.stringify(meta));
    return Object.assign({ migrated: true }, meta);
  }

  function getXP() {
    return toInt(lsGet(NS + 'v1.xp', '0'), 0);
  }

  function getShop() {
    var s = parseJSON(lsGet(NS + 'v1.shop.v1', ''), {});
    if (s.dia === undefined) s.dia = 0;
    if (!Array.isArray(s.owned)) s.owned = [];
    if (!s.items || typeof s.items !== 'object') s.items = {};
    return s;
  }

  function getDia() {
    var s = getShop();
    return toInt(s.dia !== undefined ? s.dia : (s.gems !== undefined ? s.gems : s.diamonds), 0);
  }

  function getStreak() {
    return {
      n: toInt(lsGet(NS + 'v1.streak.n', '0'), 0),
      best: toInt(lsGet(NS + 'v1.bestStreak', '0'), 0),
      last: lsGet(NS + 'v1.streak.last', '')
    };
  }

  function getHeatmapLog() {
    return parseJSON(lsGet(NS + 'v1.lk.log', ''), {});
  }

  function getTodayKey(nowTs) {
    var d = nowTs ? new Date(nowTs) : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getTodayCount(nowTs) {
    var log = getHeatmapLog();
    var v = log[getTodayKey(nowTs)];
    if (typeof v === 'number') return toInt(v, 0);
    if (v && typeof v === 'object') return toInt(v.q !== undefined ? v.q : v.n, 0);
    return 0;
  }

  function heatLevel(q) {
    var n = toInt(q, 0);
    if (n <= 0) return 0;
    if (n <= 10) return 1;
    if (n <= 20) return 2;
    if (n <= 30) return 3;
    if (n <= 40) return 4;
    if (n <= 50) return 5;
    if (n <= 60) return 6;
    if (n <= 70) return 7;
    if (n <= 80) return 8;
    if (n <= 99) return 9;
    return 10;
  }

  function getSoundConfig() {
    return {
      sound: lsGet(NS + 'v1.sound', '1') !== '0',
      sfxLv: toInt(lsGet(NS + 'v1.rd.sfxLv', '2'), 2),
      vib: lsGet(NS + 'v1.rd.vib', '1') !== '0',
      vibLv: toInt(lsGet(NS + 'v1.rd.vibLv', '2'), 2),
      vibMs: toInt(lsGet(NS + 'v1.rd.vibMs', '300'), 300)
    };
  }

  function setSoundConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    if (cfg.sound !== undefined) lsSet(NS + 'v1.sound', cfg.sound ? '1' : '0');
    if (cfg.sfxLv !== undefined) lsSet(NS + 'v1.rd.sfxLv', String(cfg.sfxLv));
    if (cfg.vib !== undefined) lsSet(NS + 'v1.rd.vib', cfg.vib ? '1' : '0');
    if (cfg.vibLv !== undefined) lsSet(NS + 'v1.rd.vibLv', String(cfg.vibLv));
    if (cfg.vibMs !== undefined) lsSet(NS + 'v1.rd.vibMs', String(cfg.vibMs));
    emitChange('settings');
  }

  function getAvatar() {
    return parseJSON(lsGet(NS + 'v1.avatar.v1', ''), {});
  }

  function getLeagueInfo() {
    var obj = parseJSON(lsGet(NS + 'league.v1', ''), {});
    var rawUsers = Array.isArray(obj.users) ? obj.users : [];
    var realUsers = rawUsers.filter(function (u) { return u && !u.isBot && !u.sample; });
    return {
      raw: obj,
      users: realUsers,
      tier: obj.tier || '브론즈',
      name: obj.nick || obj.name || '나',
      xp: getXP()
    };
  }

  /* 과목별 진행률 요약 */
  function getProgressSummary() {
    var keys = lsKeys();
    var gDone = { 1: 0, 2: 0, 3: 0, 4: 0 };
    var wDone = { 7: 0, 8: 0, 9: 0 };
    var i, k, m, lv, g;

    for (i = 0; i < keys.length; i++) {
      k = keys[i];
      m = k.match(/^kg_all_v1\.g\.stage\.(\d+)\.tier$/);
      if (m) {
        lv = Math.floor(toInt(m[1], 0) / 1000);
        if (lv >= 1 && lv <= 4 && toInt(lsGet(k, '0'), 0) > 0) gDone[lv]++;
      }
      m = k.match(/^kg_all_v1\.w\.stage\.(\d+)\.tier$/);
      if (m) {
        g = Math.floor(toInt(m[1], 0) / 1000);
        if (g >= 7 && g <= 9 && toInt(lsGet(k, '0'), 0) > 0) wDone[g]++;
      }
    }

    var hanjaProg = parseJSON(lsGet(NS + 'hanja.progress', ''), {});
    var hanjaCleared = 0;
    if (hanjaProg && typeof hanjaProg === 'object') {
      Object.keys(hanjaProg).forEach(function (hk) {
        if (hk === 'levelTest' || hk === 'placement') return;
        var hv = hanjaProg[hk];
        if (hv && (hv.cleared || hv.done || toInt(hv.best, 0) >= 80)) hanjaCleared++;
      });
    }

    return {
      grammar: gDone,
      vocab: wDone,
      hanja: {
        cleared: hanjaCleared,
        hasLevelTest: !!(hanjaProg && hanjaProg.levelTest && hanjaProg.levelTest.done)
      }
    };
  }

  /* 과목별 개별 초기화 — 해당 급수/학년 키만 정확히 삭제 */
  function resetGrammarLevel(lv) {
    var level = toInt(lv, 0);
    if (level < 1 || level > 4) return { ok: false, removed: 0 };
    var keys = lsKeys();
    var removed = 0;
    var stageRe = new RegExp('^kg_all_v1\\.g\\.(?:stage|quizOrder)\\.' + level + '\\d{3}(?:\\.|$)');
    var itemRe = new RegExp('^kg_all_v1\\.g\\.item\\.(?:l' + level + '|lv' + level + '|' + level + '\\d{3})', 'i');
    var mgRe = new RegExp('^kg_all_v1\\.g\\.mg\\.(?:' + level + '\\b|l' + level + '\\b)', 'i');

    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (stageRe.test(k) || itemRe.test(k) || mgRe.test(k)) {
        if (lsDel(k)) removed++;
      }
    }

    /* claimedChests 배열에서 해당 급수 상자만 제거 */
    var chests = parseJSON(lsGet(NS + 'g.claimedChests', ''), null);
    if (Array.isArray(chests)) {
      var filtered = chests.filter(function (c) {
        return !new RegExp('^(?:' + level + '\\d{3}|l' + level + '_)', 'i').test(String(c));
      });
      if (filtered.length !== chests.length) {
        lsSet(NS + 'g.claimedChests', JSON.stringify(filtered));
      }
    }

    emitChange('reset_grammar_' + level);
    return { ok: true, target: 'grammar_' + level, removed: removed };
  }

  function resetVocabGrade(grade) {
    var g = toInt(grade, 0);
    if (g < 7 || g > 9) return { ok: false, removed: 0 };
    var keys = lsKeys();
    var removed = 0;
    var stageRe = new RegExp('^kg_all_v1\\.w\\.(?:stage|quizOrder)\\.' + g + '\\d{3}(?:\\.|$)');
    var itemRe = new RegExp('^kg_all_v1\\.w\\.item\\.(?:g' + g + '|' + g + '\\d{3})', 'i');
    var mgRe = new RegExp('^kg_all_v1\\.w\\.mg\\.(?:g' + g + '|' + g + ')\\.', 'i');

    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (stageRe.test(k) || itemRe.test(k) || mgRe.test(k)) {
        if (lsDel(k)) removed++;
      }
    }

    /* JSON 맵 형식 키에서 해당 학년(g7/g8/g9 또는 7xxx/8xxx/9xxx) 항목 제거 */
    var mapKeys = [NS + 'w.scores', NS + 'w.best', NS + 'w.done', NS + 'w.tiers', NS + 'w.chests'];
    var idRe = new RegExp('^(?:' + g + '\\d{3}|g' + g + '[_-])', 'i');
    for (var m = 0; m < mapKeys.length; m++) {
      var mk = mapKeys[m];
      var raw = lsGet(mk, null);
      if (raw === null) continue;
      var obj = parseJSON(raw, null);
      if (Array.isArray(obj)) {
        var nf = obj.filter(function (x) { return !idRe.test(String(x)); });
        if (nf.length !== obj.length) { lsSet(mk, JSON.stringify(nf)); removed++; }
      } else if (obj && typeof obj === 'object') {
        var changed = false;
        Object.keys(obj).forEach(function (ok) {
          if (idRe.test(ok)) { delete obj[ok]; changed = true; removed++; }
        });
        if (changed) lsSet(mk, JSON.stringify(obj));
      }
    }

    var chests = parseJSON(lsGet(NS + 'w.claimedChests', ''), null);
    if (Array.isArray(chests)) {
      var cf = chests.filter(function (c) { return !idRe.test(String(c)); });
      if (cf.length !== chests.length) lsSet(NS + 'w.claimedChests', JSON.stringify(cf));
    }

    emitChange('reset_vocab_' + g);
    return { ok: true, target: 'vocab_' + g, removed: removed };
  }

  function resetHanja() {
    var keys = lsKeys();
    var removed = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf(NS + 'hanja.') === 0) {
        if (lsDel(k)) removed++;
      }
    }
    emitChange('reset_hanja');
    return { ok: true, target: 'hanja', removed: removed };
  }

  /* 전체 초기화 — kg_all_v1.* 만 삭제 (원본 kgrel_v1.*, vkq_v1.* 절대 삭제 금지) */
  function resetAll() {
    var keys = lsKeys();
    var removed = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf(NS) === 0) {
        if (lsDel(k)) removed++;
      }
    }
    /* 재접속 시 구버전 데이터 자동 재합산 방지 */
    lsSet(MIGRATED_KEY, '1');
    emitChange('reset_all');
    return { ok: true, target: 'all', removed: removed };
  }

  function vibrate(ms) {
    var cfg = getSoundConfig();
    if (!cfg.vib) return;
    try {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(ms || cfg.vibMs || 40);
      }
    } catch (e) {}
  }

  function emitChange(reason) {
    try {
      if (typeof global.CustomEvent === 'function' && typeof global.dispatchEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('tonghap:updated', { detail: { reason: reason || 'update' } }));
      }
    } catch (e) {}
    try {
      if (global.parent && global.parent !== global && typeof global.parent.postMessage === 'function') {
        global.parent.postMessage({ type: 'tonghap:updated', reason: reason || 'update' }, '*');
      }
    } catch (e) {}
  }

  /* 1회 안전 마이그레이션 즉시 실행 */
  var lastMigration = migrateOnce();

  global.TONGHAP_CORE = {
    NS: NS,
    MIGRATED_KEY: MIGRATED_KEY,
    HEAT_RANGES: HEAT_RANGES,
    lastMigration: lastMigration,
    migrateOnce: migrateOnce,
    getXP: getXP,
    getShop: getShop,
    getDia: getDia,
    getStreak: getStreak,
    getHeatmapLog: getHeatmapLog,
    getTodayKey: getTodayKey,
    getTodayCount: getTodayCount,
    heatLevel: heatLevel,
    getSoundConfig: getSoundConfig,
    setSoundConfig: setSoundConfig,
    getAvatar: getAvatar,
    getLeagueInfo: getLeagueInfo,
    getProgressSummary: getProgressSummary,
    resetGrammarLevel: resetGrammarLevel,
    resetVocabGrade: resetVocabGrade,
    resetHanja: resetHanja,
    resetAll: resetAll,
    vibrate: vibrate,
    emitChange: emitChange
  };
})(typeof window !== 'undefined' ? window : globalThis);
