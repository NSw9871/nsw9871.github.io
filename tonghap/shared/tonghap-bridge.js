/* 통합앱 서브엔진 브리지 — 실시간 저장소 동기화, 홈 복귀 버튼, 딥링크 진입, 12종 캐릭터·전용 액세서리 반영 */
(function () {
  'use strict';

  var NS = 'kg_all_v1.';
  var metaApp = document.querySelector('meta[name="tonghap-app"]');
  var appType = metaApp ? metaApp.getAttribute('content') : 'sub';

  /* 1. localStorage 변경 감지 -> 통합앱 셸에 즉시 반영 */
  try {
    var origSet = localStorage.setItem.bind(localStorage);
    var origRem = localStorage.removeItem.bind(localStorage);
    var timer = null;
    function notifyParent() {
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        try {
          if (window.TONGHAP_CORE && window.TONGHAP_CORE.emitChange) {
            window.TONGHAP_CORE.emitChange('storage:' + appType);
          }
        } catch (e) {}
      }, 60);
    }
    localStorage.setItem = function (k, v) {
      origSet(k, v);
      if (typeof k === 'string' && k.indexOf(NS) === 0) notifyParent();
    };
    localStorage.removeItem = function (k) {
      origRem(k);
      if (typeof k === 'string' && k.indexOf(NS) === 0) notifyParent();
    };
  } catch (e) {}

  /* 2. 선택 캐릭터 및 전용 액세서리 오버레이 실시간 적용 (홈/지도/퀴즈 말풍선/마무리/리그) */
  function injectAvatarCSS() {
    if (document.getElementById('th-bridge-avatar-css')) return;
    var st = document.createElement('style');
    st.id = 'th-bridge-avatar-css';
    st.textContent = [
      '.th-char-overlay{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:2;}',
      '.th-b-wrap{position:relative;display:inline-flex;align-items:center;justify-content:center;transform-origin:center bottom;}',
      '.th-b-wrap>img{width:100%;height:100%;object-fit:contain;display:block;}',
      '@keyframes thPandaBreatheB{0%,100%{transform:scale(1,1) translateY(0);}50%{transform:scale(1.03,0.97) translateY(1px);}}',
      '@keyframes thPandaTiltB{0%,100%{transform:rotate(0deg);}25%{transform:rotate(-4deg);}75%{transform:rotate(4deg);}}',
      '.th-b-anim{animation:thPandaBreatheB 2.8s ease-in-out infinite,thPandaTiltB 5.6s ease-in-out infinite;will-change:transform;}'
    ].join('');
    document.head.appendChild(st);
  }

  function applySelectedCharacter() {
    var TC = window.TONGHAP_CHARS;
    if (!TC) return;
    injectAvatarCSS();
    var c = TC.getSelected();
    var targetSrc = '../shared/img/chars/' + c.file;
    var svgHtml = TC.buildOverlaySVG(c.id);

    /* 앱 내 팬더/아바타 이미지 선택자(홈·지도·퀴즈 말풍선·마무리·리그 프로필) */
    var imgs = document.querySelectorAll(
      'img[src*="img/mg/panda.webp"], img[src*="shared/img/chars/"], .sk-mascot img, .qz-avatar img, .done-mascot img, .lg-me-av img, .av-preview img'
    );
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.getAttribute('data-th-lock') === '1') continue;
      if (img.getAttribute('src') !== targetSrc) {
        img.setAttribute('src', targetSrc);
        img.setAttribute('alt', c.name);
      }
      var parent = img.parentElement;
      if (!parent) continue;
      if (parent.classList && !parent.classList.contains('th-b-wrap') && getComputedStyle(parent).position === 'static') {
        parent.style.position = 'relative';
      }
      var oldOv = parent.querySelector('.th-char-overlay[data-th-ov="1"]');
      if (svgHtml) {
        if (!oldOv) {
          var tmp = document.createElement('div');
          tmp.innerHTML = svgHtml;
          var svgEl = tmp.firstChild;
          if (svgEl) {
            svgEl.setAttribute('data-th-ov', '1');
            parent.appendChild(svgEl);
          }
        } else if (oldOv.outerHTML !== svgHtml.replace('class="th-char-overlay"', 'class="th-char-overlay" data-th-ov="1"')) {
          oldOv.remove();
          var tmp2 = document.createElement('div');
          tmp2.innerHTML = svgHtml;
          var svgEl2 = tmp2.firstChild;
          if (svgEl2) {
            svgEl2.setAttribute('data-th-ov', '1');
            parent.appendChild(svgEl2);
          }
        }
      } else if (oldOv) {
        oldOv.remove();
      }
    }
  }

  /* 3. 플로팅 '통합앱 홈' 복귀 버튼 */
  function injectHomePill() {
    if (document.getElementById('tonghap-home-pill')) return;
    var btn = document.createElement('button');
    btn.id = 'tonghap-home-pill';
    btn.type = 'button';
    btn.setAttribute('aria-label', '통합앱 홈으로 이동');
    btn.innerHTML = '<span style="font-size:14px;line-height:1;">←</span><span>통합앱</span>';
    btn.style.cssText = [
      'position:fixed',
      'left:10px',
      'bottom:calc(74px + env(safe-area-inset-bottom, 0px))',
      'z-index:9990',
      'display:inline-flex',
      'align-items:center',
      'gap:5px',
      'padding:7px 12px',
      'border:1.5px solid rgba(30,41,59,0.14)',
      'border-radius:999px',
      'background:rgba(255,255,255,0.92)',
      'backdrop-filter:blur(8px)',
      '-webkit-backdrop-filter:blur(8px)',
      'color:#1e293b',
      'font-size:12px',
      'font-weight:700',
      'box-shadow:0 4px 12px rgba(15,23,42,0.14)',
      'cursor:pointer',
      'touch-action:manipulation',
      'line-height:1'
    ].join(';');

    btn.addEventListener('click', function () {
      try {
        if (window.TONGHAP_CORE && window.TONGHAP_CORE.vibrate) window.TONGHAP_CORE.vibrate(25);
      } catch (e) {}
      if (window.parent && window.parent !== window) {
        try {
          window.parent.postMessage({ type: 'tonghap:home' }, '*');
          return;
        } catch (e) {}
      }
      window.location.href = '../index.html';
    });

    document.body.appendChild(btn);
  }

  /* 4. URL 파라미터 기반 딥링크 자동 진입 */
  function applyDeepLink() {
    var qs;
    try { qs = new URLSearchParams(window.location.search || ''); } catch (e) { return; }

    var lv = qs.get('lv');
    var grade = qs.get('grade');
    var mode = qs.get('mode');
    var open = qs.get('open');

    if (appType === 'grammar' && lv) {
      var n = parseInt(lv, 10);
      if (n >= 1 && n <= 4) {
        setTimeout(function () {
          var seg = document.querySelector('#sk [data-sk="lv"][data-lv="' + n + '"]');
          if (!seg) {
            var hTab = document.querySelector('#sk .sk-tabs a[data-to="home"]');
            if (hTab && typeof hTab.click === 'function') hTab.click();
            setTimeout(function () {
              seg = document.querySelector('#sk [data-sk="lv"][data-lv="' + n + '"]');
              if (seg && typeof seg.click === 'function') seg.click();
            }, 350);
            return;
          }
          if (typeof seg.click === 'function') seg.click();
        }, 450);
      }
    }

    if (appType === 'vocab') {
      if (grade && (grade === 'g7' || grade === 'g8' || grade === 'g9')) {
        try { localStorage.setItem(NS + 'w.course', grade); } catch (e) {}
        setTimeout(function () {
          var card = document.querySelector('#sk [data-sk="topic"][data-c="' + grade + '"]');
          if (!card) {
            var hTab = document.querySelector('#sk .sk-tabs a[data-to="home"]');
            if (hTab && typeof hTab.click === 'function') hTab.click();
            setTimeout(function () {
              card = document.querySelector('#sk [data-sk="topic"][data-c="' + grade + '"]');
              if (card && typeof card.click === 'function') card.click();
            }, 350);
            return;
          }
          if (typeof card.click === 'function') card.click();
        }, 450);
      }
      if (mode === 'hanja' || mode === 'hanja-test') {
        setTimeout(function () {
          if (window.KGHanja && typeof window.KGHanja.open === 'function') {
            window.KGHanja.open();
            if (mode === 'hanja-test') {
              setTimeout(function () {
                var d = document.querySelector('.kgh-ov [data-kgh-act="start-diag"]');
                if (d && typeof d.click === 'function') d.click();
              }, 300);
            }
          } else if (window.HanjaQuiz && typeof window.HanjaQuiz.open === 'function') {
            window.HanjaQuiz.open();
            if (mode === 'hanja-test' && typeof window.HanjaQuiz.startLevelTest === 'function') {
              setTimeout(function () { window.HanjaQuiz.startLevelTest(); }, 250);
            }
          } else {
            var hBtn = document.querySelector('[data-sk="hanja-open"], [data-hanja-open], .hanja-entry-btn, #btnHanja');
            if (hBtn && typeof hBtn.click === 'function') hBtn.click();
          }
        }, 650);
      }
    }

    if (open === 'shop') {
      setTimeout(function () {
        if (window.KGShop && typeof window.KGShop.open === 'function') window.KGShop.open();
      }, 500);
    } else if (open === 'avatar') {
      setTimeout(function () {
        if (window.KGAvatar && typeof window.KGAvatar.open === 'function') window.KGAvatar.open();
        else {
          var aTab = document.querySelector('#sk .sk-tabs a[data-to="me"]');
          if (aTab && typeof aTab.click === 'function') aTab.click();
          else { var aBtn = document.querySelector('#sk [data-act="avatar-open"]'); if (aBtn && typeof aBtn.click === 'function') aBtn.click(); }
        }
      }, 500);
    } else if (open === 'league') {
      setTimeout(function () {
        if (window.KGLeague && typeof window.KGLeague.open === 'function') window.KGLeague.open();
        else { var lTab = document.querySelector('#sk .sk-tabs a[data-to="league"]'); if (lTab && typeof lTab.click === 'function') lTab.click(); }
      }, 500);
    }
  }

  var obsTimer = null;
  function observeDOM() {
    if (!window.MutationObserver) return;
    var obs = new MutationObserver(function () {
      if (obsTimer) return;
      obsTimer = setTimeout(function () {
        obsTimer = null;
        applySelectedCharacter();
      }, 150);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    injectHomePill();
    applySelectedCharacter();
    observeDOM();
    applyDeepLink();
    window.addEventListener('storage', function (e) {
      if (e && e.key && e.key.indexOf(NS + 'char.') === 0) applySelectedCharacter();
    });
    window.addEventListener('tonghap:updated', function () {
      applySelectedCharacter();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
