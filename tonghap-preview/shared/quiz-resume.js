/* v1.149 (Nam 2027-01-01): 퀴즈를 풀다가 다른 앱에 다녀와서 휴대폰이 탭을 닫아 버려도, 마지막으로 푼 때부터 2시간 안에는 풀던 문제부터 이어 푼다(Nam: "2시간으로 해줘").
   - 문제를 풀 때마다(화면을 그릴 때마다)와 화면을 벗어날 때 지금 회차(run)·채점 상태(last)·남은 시간을 이 폰에만 저장한다.
   - 키는 th.resume.g / th.resume.v — kg_all_v1.로 시작하지 않아 계정에 올라가지 않는다.
   - 다시 열면 마지막 저장에서 2시간이 안 지났고, 같은 계정(또는 둘 다 손님)일 때만 되살린다. 2시간이 지났거나 로그아웃·가입으로 주인이 바뀌었으면 버린다.
   - 퀴즈를 끝내거나 나가서 다른 화면이 되면 지운다.
   - v1.149p6 (검수 134): 문항 묶음(run.items)은 회차가 바뀔 때 한 번만 따로 저장(th.resume.X.items)하고, 화면마다는 나머지 상태만 저장한다.
     저장이 실패하면 옛 기록이 남지 않게 지운다. 앱이 닫혀 있던 시간은 문제 시간에 넣지 않는다(타이머와 qT0 모두 저장할 때까지 흐른 시간만 이어 감). */
(function(){
  if(typeof window.render !== 'function' || typeof window.ensureStage !== 'function') return;
  var NS = /\/grammar\//.test(location.pathname) ? 'g' : 'v', KEY = 'th.resume.' + NS, IKEY = KEY + '.items';
  var lastItemsRun = null;
  var booted = false, restoring = false, KEEP = 2 * 3600 * 1000;
  function owner(){ try{ return localStorage.getItem('kgacct_rel1.owner') || ''; }catch(e){ return ''; } }
  function clear(){ try{ localStorage.removeItem(KEY); localStorage.removeItem(IKEY); }catch(e){} lastItemsRun = null; }
  function save(){
    try{
      var r = window.run;
      if(!r || !window.state || state.view !== 'quiz' || r.stageId == null) return;
      var tm = null; try{ if(window.KGTimer && KGTimer.snap) tm = KGTimer.snap(); }catch(e0){}
      var now = Date.now(), tag = String(r.stageId) + '.' + r.round + '.' + r.startedAt;
      if(lastItemsRun !== r){ localStorage.setItem(IKEY, JSON.stringify({ tag: tag, items: r.items || {} })); lastItemsRun = r; }
      var lite = {}; for(var k in r){ if(Object.prototype.hasOwnProperty.call(r, k) && k !== 'items') lite[k] = r[k]; }
      localStorage.setItem(KEY, JSON.stringify({ v: 2, ts: now, owner: owner(), tag: tag, run: lite, last: window.last || null,
        ctx: state.resultCtx || null, topic: state.topic, level: state.level, tm: tm, qEl: Math.max(0, now - (r.qT0 || now)) }));
    }catch(e){ clear(); } /* 검수 134 [P2-3]: 용량이 모자라 저장에 실패하면 옛 기록이 되살아나지 않게 지움 */
  }
  var orig = window.render;
  var wrapR = function(){
    var out = orig.apply(this, arguments);
    try{ if(booted && !restoring){ if(window.state && state.view === 'quiz' && window.run) save(); else clear(); } }catch(e){}
    return out;
  };
  /* 검수 134 [P3-2]: 다른 스크립트(redesign.js·look.js)가 render에 붙여 둔 표시(__rd·__lkAfter·__rdMotion 등)를 그대로 옮겨, 다시 감싸거나 움직임이 꺼지지 않게 */
  try{ for(var fk in orig){ if(Object.prototype.hasOwnProperty.call(orig, fk)) wrapR[fk] = orig[fk]; } }catch(e){}
  window.render = wrapR;
  document.addEventListener('visibilitychange', function(){ if(document.hidden && booted && !restoring) save(); });
  window.addEventListener('pagehide', function(){ if(booted && !restoring) save(); });
  function restore(){
    var rec = null;
    try{ rec = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){ clear(); booted = true; return; } /* 검수 134 [P2-2] */
    if(!rec || rec.v !== 2 || !rec.run || rec.run.stageId == null){ if(rec) clear(); else { try{ localStorage.removeItem(IKEY); }catch(e0){} } booted = true; return; }
    var itm = null; try{ itm = JSON.parse(localStorage.getItem(IKEY) || 'null'); }catch(e5){ itm = null; }
    if(!itm || itm.tag !== rec.tag){ clear(); booted = true; return; }
    rec.run.items = itm.items || {};
    var ri = rec.run.i;
    if(!Array.isArray(rec.run.ids) || !rec.run.ids.length || typeof ri !== 'number' || !isFinite(ri) || ri < 0 || Math.floor(ri) !== ri || ri >= rec.run.ids.length){ clear(); booted = true; return; } /* 검수 134 [P2-1] */
    var age = Date.now() - (rec.ts || 0);
    if(!(age >= 0 && age <= KEEP) || (rec.owner || '') !== owner()){ clear(); booted = true; return; }
    if(window.run && window.state && state.view === 'quiz'){ booted = true; return; }
    var m = window.STAGE_BY_ID && STAGE_BY_ID[rec.run.stageId];
    if(!m){ clear(); booted = true; return; }
    restoring = true;
    var v0 = window.state ? state.view : '', r0 = window.run;
    ensureStage(rec.run.stageId, function(err, st){
      restoring = false; booted = true;
      if(err || !st){ clear(); return; }
      /* 검수 134 [P3-1]: 문항을 불러오는 사이에 학생이 다른 퀴즈를 시작했거나 화면을 옮겼으면 덮어쓰지 않음 */
      if(window.run !== r0 || !window.state || state.view !== v0){ if(!(window.state && state.view === 'quiz' && window.run)) clear(); return; }
      run = rec.run; last = rec.last || null;
      var qe = (typeof rec.qEl === 'number' && isFinite(rec.qEl) && rec.qEl >= 0) ? rec.qEl : 0;
      run.qT0 = Date.now() - qe;
      state.sheet = null; state.view = 'quiz';
      state.resultCtx = rec.ctx || { level: m.level, topic: m.topic };
      if(rec.topic) state.topic = rec.topic;
      if(rec.level) state.level = rec.level;
      try{ if(rec.tm && window.KGTimer && KGTimer.restore) KGTimer.restore(rec.tm); }catch(e1){}
      try{ if(typeof radioStopAudio === 'function') radioStopAudio(); }catch(e2){}
      if(m.sp === 'radio' && typeof loadAudioPack === 'function'){ try{ loadAudioPack(run.stageId, function(){ keepScroll = false; render(); }); }catch(e3){} }
      keepScroll = false; render();
      try{ if(typeof toast === 'function') toast('풀던 문제부터 이어서 풀어요'); }catch(e4){}
    });
  }
  function go(){ try{ restore(); }catch(e){ restoring = false; booted = true; } }
  if(document.readyState === 'complete') setTimeout(go, 0); else window.addEventListener('load', function(){ setTimeout(go, 0); });
})();
