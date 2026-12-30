/* 통합앱 바깥 틀 — 학습 화면 두 개(문법, 어휘·한자)를 한 앱처럼 이어 준다.
   홈·게임·기록·리그·나·설정은 문법 쪽 한 벌만 쓰고, 어휘·한자 쪽은 학습 길과 문제 풀이만 맡는다. */
(function () {
  'use strict';
  var F = { grammar: document.getElementById('f-grammar'), vocab: document.getElementById('f-vocab') };
  var wait = document.getElementById('wait'), msg = document.getElementById('msg'), ready = {}, q = {}, now = '', wT = 0, mT = 0;
  var VOC = { g7: 1, g8: 1, g9: 1, hanja: 1 };
  function w(a) { return F[a].contentWindow; }
  function U(a) { try { return w(a).TONGHAP_UNI || null; } catch (e) { return null; } }
  function say(t) { msg.textContent = t; msg.classList.add('on'); clearTimeout(mT); mT = setTimeout(function () { msg.classList.remove('on'); }, 2200); }
  function spin(on) {
    clearTimeout(wT); wait.hidden = !on; wait.querySelector('button').hidden = true; wait.querySelector('span').textContent = '불러오는 중이에요';
    if (on) wT = setTimeout(function () { wait.querySelector('span').textContent = '인터넷 연결이 느려요'; wait.querySelector('button').hidden = false; }, 15000);
  }
  wait.querySelector('button').onclick = function () { location.reload(); };
  function load(a) {
    if (F[a].getAttribute('src')) return;
    F[a].addEventListener('load', function () {
      var n = 0; (function poll() {
        var ok = false; try { ok = !!(U(a) && w(a).KGSkin && w(a).KGSkin.goTab); } catch (e) {}
        if (ok) { ready[a] = true; var f = q[a]; q[a] = null; if (f) f(); return; }
        if (n++ < 200) setTimeout(poll, 50);
      })();
    });
    F[a].src = './' + a + '/index.html?v=' + (window.TONGHAP_BUILD || window.TONGHAP_VERSION || ''); /* v1.101: 새 버전을 올리면 바로 보이게 */
  }
  /* act는 화면을 보이기 전에 실행해서 옛 화면이 잠깐 비치지 않게 한다 */
  function show(a, act) {
    function run() {
      try { act && act(U(a)); } catch (e) { console.error(e); }
      if (now !== a) { ['grammar', 'vocab'].forEach(function (k) { F[k].classList.toggle('on', k === a); }); now = a; try { w(a).focus(); } catch (e) {} }
      spin(false);
      try { document.documentElement.setAttribute('data-theme', w(a).document.documentElement.getAttribute('data-theme') || 'light'); } catch (e) {}
    }
    if (ready[a]) return run();
    q[a] = run; spin(true); if (now) F[now].classList.remove('on'); now = ''; load(a);
  }
  function lastSubj() { try { return localStorage.getItem('kg_all_v1.last.subject') || 'pos'; } catch (e) { return 'pos'; } }
  function go(o) {
    if (o.vocabGames) return show('vocab', function (u) { try { w('vocab').KGHanja.close(); } catch (e) {} u.realTab('games'); });
    if (o.subject) return show(VOC[o.subject] ? 'vocab' : 'grammar', function (u) { u.enter(o.subject); });
    var t = o.tab || 'home';
    if (t === 'map') { var s = lastSubj(); return VOC[s] ? go({ subject: s }) : show('grammar', function (u) { u.realTab('map'); }); }
    show('grammar', function (u) { u.realTab(t); });
  }
  window.TONGHAP_HOST = {
    go: go,
    current: function () { return now; },
    reload: function (t) { ready = {}; q = {}; now = ''; ['grammar', 'vocab'].forEach(function (k) { F[k].classList.remove('on'); }); if (t) try { sessionStorage.setItem('th.msg', t); } catch (e) {} location.reload(); }
  };
  try { var t0 = sessionStorage.getItem('th.msg'); if (t0) { sessionStorage.removeItem('th.msg'); setTimeout(function () { say(t0); }, 900); } } catch (e) {}
  var C = window.TONGHAP_CORE, mg = C && C.lastMigration;
  if (mg && mg.migrated && (mg.sourceGrammarKeys > 0 || mg.sourceVocabKeys > 0)) setTimeout(function () { say('문법 앱과 어휘 앱에서 쓰던 기록을 가져왔어요'); }, 1200);

  /* 시작: 주소로 과목을 지정할 수 있다 (?subject=g7, 예전 주소 ?grade=g7·?mode=hanja·?open=league 도 그대로 받는다) */
  var p = new URLSearchParams(location.search), s = p.get('subject') || p.get('grade') || (/^hanja/.test(p.get('mode') || '') ? 'hanja' : ''), o = p.get('open');
  spin(true);
  if (s && /^(pos|morph|syn|phon|word|sent|expr|mk|norm|g7|g8|g9|hanja)$/.test(s)) go({ subject: s });
  else if (o) go({ tab: o === 'league' ? 'league' : o === 'avatar' ? 'me' : 'home' });
  else { /* v1.119 (Nam): 주소에 지정이 없으면 직전에 있던 화면으로 */
    var sv = null; try { sv = JSON.parse(localStorage.getItem('kg_all_v1.th.screen') || 'null'); } catch (e) {}
    if (sv && sv.subject && /^(pos|morph|syn|phon|word|sent|expr|mk|norm|g7|g8|g9|hanja)$/.test(sv.subject)) go({ subject: sv.subject });
    else if (sv && /^(home|games|record|league|me|settings)$/.test(sv.tab || '')) go({ tab: sv.tab });
    else go({ tab: 'home' });
  }
  setTimeout(function () { load('grammar'); }, 200);
  setTimeout(function () { load('vocab'); }, 2500); /* 과목을 바꿀 때 기다리지 않게 미리 불러 둔다 */
})();
