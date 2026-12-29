/* 통합앱 셸 컨트롤러 — 허브 UI, 12종 캐릭터·전용 액세서리, 10단계 히트맵, 실사용자 전용 리그, 설정·초기화 */
(function () {
  'use strict';

  var C = window.TONGHAP_CORE;
  var TC = window.TONGHAP_CHARS;
  if (!C) return;

  var toastTimer = null;
  var pendingReset = null;

  var SLOT_LABELS = {
    head: '머리',
    eye: '눈/귀',
    neck: '목/어깨',
    pin: '핀/배지',
    prop: '소품'
  };

  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    var el = $('th-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2200);
  }

  function bounceAvatar(container) {
    if (!container) return;
    var el = container.querySelector('.th-panda-anim') || container;
    C.vibrate(25);
    el.classList.remove('is-bounce');
    void el.offsetWidth;
    el.classList.add('is-bounce');
    setTimeout(function () { el.classList.remove('is-bounce'); }, 480);
  }

  function renderHeaderAvatar() {
    var box = $('th-header-avatar');
    if (!box || !TC) return;
    box.innerHTML = TC.renderAvatarHTML(TC.getSelectedId(), { animate: true, prefix: './shared/img/chars/' });
  }

  function renderKPIs() {
    var st = C.getStreak();
    $('kpi-xp').textContent = C.getXP().toLocaleString() + ' XP';
    $('kpi-dia').textContent = C.getDia().toLocaleString();
    $('kpi-streak').textContent = st.n + '일';
    $('kpi-today').textContent = C.getTodayCount() + '문제';

    var prog = C.getProgressSummary();
    var gSum = prog.grammar[1] + prog.grammar[2] + prog.grammar[3] + prog.grammar[4];
    var wSum = prog.vocab[7] + prog.vocab[8] + prog.vocab[9];
    $('prog-grammar').textContent = gSum + ' / 552';
    $('prog-vocab').textContent = wSum + ' / 133';
    $('prog-hanja').textContent = prog.hanja.cleared + '개 완료' + (prog.hanja.hasLevelTest ? ' · 급수배정됨' : '');

    [1, 2, 3, 4].forEach(function (lv) {
      var el = $('g-sub-' + lv);
      if (el) el.textContent = prog.grammar[lv] + '/138';
    });
    [7, 8, 9].forEach(function (g) {
      var el = $('w-sub-' + g);
      if (el) el.textContent = prog.vocab[g] + '/' + (g === 9 ? 43 : 45);
    });
  }

  function renderMigrationBanner() {
    var m = C.lastMigration;
    var box = $('th-migration-notice');
    if (!box) return;
    if (m && m.migrated && (m.sourceGrammarKeys > 0 || m.sourceVocabKeys > 0)) {
      $('th-migration-text').textContent =
        '기존 기록(문법 ' + m.sourceGrammarKeys + '건 · 어휘/한자 ' + m.sourceVocabKeys + '건)을 안전하게 병합했어요. 원본 키는 유지됩니다.';
      box.style.display = 'flex';
    } else {
      box.style.display = 'none';
    }
  }

  function renderHeatmap() {
    var grid = $('th-heat-grid');
    var legend = $('th-heat-legend');
    var tip = $('th-heat-tip');
    if (!grid || !legend) return;

    var log = C.getHeatmapLog();
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    var totalDays = 18 * 7;
    var start = new Date(now.getTime() - (totalDays - 1) * 86400000);
    var html = '';
    var activeDays = 0;

    for (var i = 0; i < totalDays; i++) {
      var d = new Date(start.getTime() + i * 86400000);
      var key = C.getTodayKey(d.getTime());
      var raw = log[key];
      var q = 0;
      if (typeof raw === 'number') q = raw;
      else if (raw && typeof raw === 'object') q = parseInt(raw.q !== undefined ? raw.q : raw.n, 10) || 0;
      if (q > 0) activeDays++;
      var lv = C.heatLevel(q);
      html += '<button type="button" class="th-heat-cell th-h' + lv + '" data-hd="' + key + '" data-hq="' + q + '" title="' + key + ': ' + q + '문제" aria-label="' + key + ' ' + q + '문제"></button>';
    }
    grid.innerHTML = html;

    var lhtml = '<span>적음</span>';
    for (var j = 0; j < C.HEAT_RANGES.length; j++) {
      lhtml += '<i class="th-h' + j + '" title="' + C.HEAT_RANGES[j] + '"></i>';
    }
    lhtml += '<span>많음</span>';
    legend.innerHTML = lhtml;

    var st = C.getStreak();
    $('th-heat-summary').textContent = '최근 18주 중 ' + activeDays + '일 학습 · 최장 연속 ' + st.best + '일';
    if (tip) tip.textContent = '칸을 누르면 날짜별 문제 수를 볼 수 있어요.';
  }

  function renderLeague() {
    var box = $('th-league-list');
    if (!box) return;
    var lg = C.getLeagueInfo();
    $('th-league-tier').textContent = lg.tier + ' 리그';

    var rows = lg.users.slice();
    if (!rows.length) {
      rows.push({ name: lg.name, xp: lg.xp, isMe: true });
    }
    rows.sort(function (a, b) { return (parseInt(b.xp, 10) || 0) - (parseInt(a.xp, 10) || 0); });

    var html = '';
    rows.forEach(function (u, idx) {
      var meClass = u.isMe ? ' is-me' : '';
      var av = (u.isMe && TC)
        ? '<span class="th-league-avatar">' + TC.renderAvatarHTML(TC.getSelectedId(), { animate: false, prefix: './shared/img/chars/' }) + '</span>'
        : '<span class="th-league-avatar" style="font-size:15px;">👤</span>';
      html += '<div class="th-league-row' + meClass + '">' +
        '<div class="th-league-user">' + av + '<span><strong>' + (idx + 1) + '위</strong> · ' + escapeHtml(u.name || '학습자') + '</span></div>' +
        '<div><strong>' + (parseInt(u.xp, 10) || 0).toLocaleString() + ' XP</strong></div>' +
        '</div>';
    });
    box.innerHTML = html;
  }

  function renderStudio() {
    var shop = C.getShop();
    $('th-studio-dia').textContent = C.getDia().toLocaleString() + ' 다이아';
    $('th-studio-owned').textContent = (Array.isArray(shop.owned) ? shop.owned.length : 0) + '개 보유';
    if (!TC) return;

    var selId = TC.getSelectedId();
    var selChar = TC.getSelected();
    var hero = $('th-studio-avatar');
    if (hero) {
      hero.innerHTML = TC.renderAvatarHTML(selId, { animate: true, prefix: './shared/img/chars/' });
    }
    var nm = $('th-studio-char-name');
    if (nm) nm.textContent = selChar.name + ' · ' + selChar.sub;

    /* 사람 7종 / 동물 5종 선택 그리드 */
    var humanGrid = $('th-char-grid-human');
    var animalGrid = $('th-char-grid-animal');
    function makeCard(c) {
      var cls = 'th-char-card' + (c.id === selId ? ' is-selected' : '');
      return '<button type="button" class="' + cls + '" data-select-char="' + c.id + '">' +
        '<span class="th-char-thumb">' + TC.renderAvatarHTML(c.id, { animate: false, prefix: './shared/img/chars/' }) + '</span>' +
        '<span class="th-char-name">' + escapeHtml(c.name) + '</span>' +
        '<span class="th-char-sub">' + escapeHtml(c.sub) + '</span>' +
        '</button>';
    }
    if (humanGrid) {
      humanGrid.innerHTML = TC.CATALOG.filter(function (c) { return c.group === 'human'; }).map(makeCard).join('');
    }
    if (animalGrid) {
      animalGrid.innerHTML = TC.CATALOG.filter(function (c) { return c.group === 'animal'; }).map(makeCard).join('');
    }

    /* 현재 선택 캐릭터 전용 액세서리 세트 */
    var accTitle = $('th-acc-title');
    if (accTitle) accTitle.textContent = selChar.name + ' 전용 액세서리';
    var accGrid = $('th-acc-grid');
    if (accGrid) {
      var eq = TC.getEquipped(selId);
      var list = TC.getAccessoriesFor(selId);
      accGrid.innerHTML = list.map(function (item) {
        var on = eq[item.slot] === item.id;
        return '<button type="button" class="th-acc-btn' + (on ? ' is-on' : '') + '" data-toggle-acc="' + item.id + '">' +
          '<span class="acc-ico">' + item.icon + '</span>' +
          '<span>' + escapeHtml(item.name) + '</span>' +
          '<span class="acc-slot">' + (SLOT_LABELS[item.slot] || item.slot) + (on ? ' · 착용중' : '') + '</span>' +
          '</button>';
      }).join('');
    }
  }

  function renderSettings() {
    var cfg = C.getSoundConfig();
    $('toggle-sound').checked = cfg.sound;
    $('toggle-vib').checked = cfg.vib;
    $('range-vibms').value = String(cfg.vibMs || 300);
    $('val-vibms').textContent = (cfg.vibMs || 300) + 'ms';
    if (TC) {
      var sc = TC.getSelected();
      var el = $('th-settings-char');
      if (el) el.textContent = sc.name + ' (' + (sc.group === 'human' ? '사람' : '동물') + ')';
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function refreshAll() {
    renderHeaderAvatar();
    renderKPIs();
    renderHeatmap();
    renderLeague();
    renderStudio();
    renderSettings();
  }

  function switchTab(tabId) {
    C.vibrate(15);
    document.querySelectorAll('.th-panel').forEach(function (p) {
      p.classList.toggle('is-active', p.id === 'panel-' + tabId);
    });
    document.querySelectorAll('.th-nav button').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tabId);
    });
    if (tabId === 'heatmap') renderHeatmap();
    if (tabId === 'league') renderLeague();
    if (tabId === 'studio') renderStudio();
    if (tabId === 'settings') renderSettings();
  }

  function openSubApp(url) {
    C.vibrate(25);
    var wrap = $('th-frame-wrap');
    var frame = $('th-sub-frame');
    if (!wrap || !frame) {
      window.location.href = url;
      return;
    }
    frame.src = url;
    wrap.classList.add('is-open');
    document.body.classList.add('th-in-frame');
  }

  function closeSubApp() {
    var wrap = $('th-frame-wrap');
    var frame = $('th-sub-frame');
    if (wrap) wrap.classList.remove('is-open');
    if (frame) frame.src = 'about:blank';
    document.body.classList.remove('th-in-frame');
    refreshAll();
  }

  function openModal(opts) {
    pendingReset = opts;
    $('th-modal-title').textContent = opts.title;
    $('th-modal-desc').textContent = opts.desc;
    $('th-modal-ok').textContent = opts.okLabel || '초기화';
    $('th-modal-bg').classList.add('is-open');
  }

  function closeModal() {
    $('th-modal-bg').classList.remove('is-open');
    pendingReset = null;
  }

  function confirmModal() {
    if (!pendingReset) return;
    var act = pendingReset;
    if (act.step === 1 && act.doubleConfirm) {
      openModal({
        step: 2,
        doubleConfirm: false,
        title: '정말 전체 초기화할까요?',
        desc: '통합앱(kg_all_v1.*)의 모든 XP·다이아·연속 학습·히트맵·캐릭터 설정·문법·어휘·한자 기록이 삭제됩니다. 기존 원본(kgrel_v1.*, vkq_v1.*) 키는 삭제되지 않습니다.',
        okLabel: '영구 삭제',
        run: act.run
      });
      return;
    }
    closeModal();
    if (typeof act.run === 'function') {
      var res = act.run();
      refreshAll();
      showToast(act.doneMsg + ' (' + (res && res.removed !== undefined ? res.removed + '개 정리' : '완료') + ')');
    }
  }

  function bindEvents() {
    document.querySelectorAll('.th-nav button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    document.querySelectorAll('[data-launch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openSubApp(btn.getAttribute('data-launch'));
      });
    });

    var headerAv = $('th-header-avatar');
    if (headerAv) headerAv.addEventListener('click', function () { bounceAvatar(headerAv); });

    var studioAv = $('th-studio-avatar');
    if (studioAv) studioAv.addEventListener('click', function () { bounceAvatar(studioAv); });

    /* 12종 캐릭터 선택 및 전용 액세서리 토글 (이벤트 위임) */
    document.body.addEventListener('click', function (e) {
      if (!TC) return;
      var cBtn = e.target && e.target.closest ? e.target.closest('[data-select-char]') : null;
      if (cBtn) {
        var cid = cBtn.getAttribute('data-select-char');
        TC.setSelectedId(cid);
        renderHeaderAvatar();
        renderStudio();
        renderLeague();
        renderSettings();
        bounceAvatar($('th-studio-avatar'));
        showToast(TC.getChar(cid).name + ' 캐릭터로 변경했어요');
        return;
      }
      var aBtn = e.target && e.target.closest ? e.target.closest('[data-toggle-acc]') : null;
      if (aBtn) {
        var aid = aBtn.getAttribute('data-toggle-acc');
        var selId = TC.getSelectedId();
        TC.toggleAccessory(selId, aid);
        renderHeaderAvatar();
        renderStudio();
        renderLeague();
        bounceAvatar($('th-studio-avatar'));
        return;
      }
    });

    var clearAccBtn = $('btn-clear-acc');
    if (clearAccBtn && TC) {
      clearAccBtn.addEventListener('click', function () {
        TC.clearAccessories(TC.getSelectedId());
        renderHeaderAvatar();
        renderStudio();
        renderLeague();
        showToast('액세서리를 모두 벗었어요');
      });
    }

    var goCharBtn = $('btn-open-char-tab');
    if (goCharBtn) {
      goCharBtn.addEventListener('click', function () { switchTab('studio'); });
    }

    var grid = $('th-heat-grid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var cell = e.target && e.target.closest ? e.target.closest('.th-heat-cell') : null;
        if (!cell) return;
        grid.querySelectorAll('.is-sel').forEach(function (x) { x.classList.remove('is-sel'); });
        cell.classList.add('is-sel');
        var hd = cell.getAttribute('data-hd');
        var hq = parseInt(cell.getAttribute('data-hq'), 10) || 0;
        $('th-heat-tip').textContent = hd + ' · ' + hq + '문제 (' + C.HEAT_RANGES[C.heatLevel(hq)] + ')';
        C.vibrate(10);
      });
    }

    $('th-migration-close').addEventListener('click', function () {
      $('th-migration-notice').style.display = 'none';
    });

    $('toggle-sound').addEventListener('change', function (e) {
      C.setSoundConfig({ sound: !!e.target.checked });
      showToast(e.target.checked ? '사운드 켬' : '사운드 끔');
    });
    $('toggle-vib').addEventListener('change', function (e) {
      C.setSoundConfig({ vib: !!e.target.checked });
      if (e.target.checked) C.vibrate(30);
      showToast(e.target.checked ? '진동 켬' : '진동 끔');
    });
    $('range-vibms').addEventListener('change', function (e) {
      var ms = parseInt(e.target.value, 10) || 300;
      $('val-vibms').textContent = ms + 'ms';
      C.setSoundConfig({ vibMs: ms });
      C.vibrate(ms);
    });

    document.querySelectorAll('[data-reset-grammar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lv = parseInt(btn.getAttribute('data-reset-grammar'), 10);
        openModal({
          step: 1,
          title: '국어 문법 ' + lv + '급 초기화',
          desc: '문법 ' + lv + '급 학습 진행도와 문제 이력만 삭제됩니다. 다른 급수·어휘·한자·공용 XP는 유지됩니다.',
          okLabel: lv + '급 초기화',
          doneMsg: '문법 ' + lv + '급 초기화 완료',
          run: function () { return C.resetGrammarLevel(lv); }
        });
      });
    });

    document.querySelectorAll('[data-reset-vocab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var g = parseInt(btn.getAttribute('data-reset-vocab'), 10);
        openModal({
          step: 1,
          title: '어휘 ' + g + '학년 초기화',
          desc: '어휘 ' + g + '학년 학습 진행도와 점수만 삭제됩니다. 다른 학년·문법·한자·공용 XP는 유지됩니다.',
          okLabel: g + '학년 초기화',
          doneMsg: '어휘 ' + g + '학년 초기화 완료',
          run: function () { return C.resetVocabGrade(g); }
        });
      });
    });

    $('btn-reset-hanja').addEventListener('click', function () {
      openModal({
        step: 1,
        title: '한자 초기화',
        desc: '한자 급수 진행도·보물상자·레벨 테스트 기록(kg_all_v1.hanja.*)만 삭제됩니다. 문법·어휘·공용 XP는 유지됩니다.',
        okLabel: '한자 초기화',
        doneMsg: '한자 초기화 완료',
        run: function () { return C.resetHanja(); }
      });
    });

    $('btn-reset-all').addEventListener('click', function () {
      openModal({
        step: 1,
        doubleConfirm: true,
        title: '전체 초기화 (1/2단계)',
        desc: '통합앱 전체 기록(kg_all_v1.*)을 초기화하려고 합니다. 다음 화면에서 한 번 더 확인합니다.',
        okLabel: '계속',
        doneMsg: '전체 초기화 완료',
        run: function () { return C.resetAll(); }
      });
    });

    $('th-modal-cancel').addEventListener('click', closeModal);
    $('th-modal-ok').addEventListener('click', confirmModal);
    $('th-modal-bg').addEventListener('click', function (e) {
      if (e.target === $('th-modal-bg')) closeModal();
    });

    window.addEventListener('message', function (e) {
      if (!e || !e.data) return;
      if (e.data.type === 'tonghap:home') closeSubApp();
      else if (e.data.type === 'tonghap:updated') refreshAll();
    });
    window.addEventListener('storage', function (e) {
      if (e && e.key && e.key.indexOf(C.NS) === 0) refreshAll();
    });
  }

  function init() {
    renderMigrationBanner();
    refreshAll();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
