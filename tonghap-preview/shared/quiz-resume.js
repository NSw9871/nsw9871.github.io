/* v1.149 (Nam 2027-01-01): 퀴즈를 풀다가 다른 앱에 다녀와서 휴대폰이 탭을 닫아 버려도, 마지막으로 푼 때부터 2시간 안에는 풀던 문제부터 이어 푼다(Nam: "2시간으로 해줘").
   - 문제를 풀 때마다(화면을 그릴 때마다)와 화면을 벗어날 때 지금 회차(run)·채점 상태(last)·남은 시간을 이 폰에만 저장한다.
   - 키는 th.resume.g / th.resume.v — kg_all_v1.로 시작하지 않아 계정에 올라가지 않는다.
   - 다시 열면 마지막 저장에서 2시간이 안 지났고, 같은 계정(또는 둘 다 손님)일 때만 되살린다. 2시간이 지났거나 로그아웃·가입으로 주인이 바뀌었으면 버린다.
   - 퀴즈를 끝내거나 나가서 다른 화면이 되면 지운다. */
(function(){
  if(typeof window.render !== 'function' || typeof window.ensureStage !== 'function') return;
  var NS = /\/grammar\//.test(location.pathname) ? 'g' : 'v', KEY = 'th.resume.' + NS;
  var booted = false, restoring = false, KEEP = 2 * 3600 * 1000;
  function owner(){ try{ return localStorage.getItem('kgacct_rel1.owner') || ''; }catch(e){ return ''; } }
  function clear(){ try{ localStorage.removeItem(KEY); }catch(e){} }
  function save(){
    try{
      var r = window.run;
      if(!r || !window.state || state.view !== 'quiz' || r.stageId == null) return;
      var tm = null; try{ if(window.KGTimer && KGTimer.snap) tm = KGTimer.snap(); }catch(e0){}
      var now = Date.now();
      localStorage.setItem(KEY, JSON.stringify({ v: 1, ts: now, owner: owner(), run: r, last: window.last || null,
        ctx: state.resultCtx || null, topic: state.topic, level: state.level, tm: tm, qEl: now - (r.qT0 || now) }));
    }catch(e){}
  }
  var orig = window.render;
  window.render = function(){
    var out = orig.apply(this, arguments);
    try{ if(booted && !restoring){ if(window.state && state.view === 'quiz' && window.run) save(); else clear(); } }catch(e){}
    return out;
  };
  document.addEventListener('visibilitychange', function(){ if(document.hidden && booted && !restoring) save(); });
  window.addEventListener('pagehide', function(){ if(booted && !restoring) save(); });
  function restore(){
    var rec = null;
    try{ rec = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){}
    if(!rec || rec.v !== 1 || !rec.run || rec.run.stageId == null){ if(rec) clear(); booted = true; return; }
    var age = Date.now() - (rec.ts || 0);
    if(!(age >= 0 && age <= KEEP) || (rec.owner || '') !== owner()){ clear(); booted = true; return; }
    if(window.run && window.state && state.view === 'quiz'){ booted = true; return; }
    var m = window.STAGE_BY_ID && STAGE_BY_ID[rec.run.stageId];
    if(!m){ clear(); booted = true; return; }
    restoring = true;
    ensureStage(rec.run.stageId, function(err, st){
      restoring = false; booted = true;
      if(err || !st || !Array.isArray(rec.run.ids) || !rec.run.ids.length || rec.run.i >= rec.run.ids.length){ clear(); return; }
      run = rec.run; last = rec.last || null;
      run.qT0 = Date.now() - Math.max(0, rec.qEl || 0);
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
