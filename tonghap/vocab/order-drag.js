/* 카드 배열: 카드를 누른 채로 끌어서 옮기기
   - 놓인 카드를 끌면 손가락을 따라오고, 다른 카드는 비켜 주며, 놓은 자리에 들어간다.
   - 아래 카드 묶음의 카드를 끌어 원하는 자리에 바로 넣을 수도 있다.
   - 놓인 카드를 아래 카드 묶음으로 끌어 놓으면 빠진다.
   - 누르기만 하면 지금처럼 동작한다(놓인 카드는 빠지고, 아래 카드는 맨 뒤에 들어감).
   채점·문항 데이터는 건드리지 않고 run.draft.placed 순서만 바꾼다. */
(function(){
  var MOVE = 8, HOLD = 260, S = null, lastDrop = 0, holdT = 0;
  /* v1.136: 끌던 카드 그림이 화면에 남지 않게 — 끌기가 끝나거나, 다시 누르거나, 화면이 바뀌면 모두 지운다 */
  function killGhosts(){
    var gs = document.querySelectorAll(".od-ghost"); for(var i = 0; i < gs.length; i++) gs[i].remove();
    var ls = document.querySelectorAll(".od-lifted"); for(var j = 0; j < ls.length; j++) ls[j].classList.remove("od-lifted");
    var ov = document.querySelectorAll(".od-over"); for(var k = 0; k < ov.length; k++) ov[k].classList.remove("od-over");
    var hs = document.querySelectorAll(".od-hole"); for(var h = 0; h < hs.length; h++) hs[h].remove(); /* 58회차: 빈 점선 칸도 지움 */
    var os = document.querySelectorAll(".od-src"); for(var o = 0; o < os.length; o++){ var oe = os[o]; oe.classList.remove("od-src"); oe.style.display = ""; if(oe.hasAttribute("data-od-act")){ oe.setAttribute("data-act", oe.getAttribute("data-od-act")); oe.removeAttribute("data-od-act"); } } /* v1.148: 숨겨 둔 원래 카드 되살림 */
    document.documentElement.classList.remove("od-dragging");
  }
  function clearHold(){ if(holdT){ clearTimeout(holdT); holdT = 0; } }
  /* v1.146 (Nam): 끌던 카드가 화면에 멈춘 채 다음 문제에서도 남던 것 — 손을 뗀 신호를 못 받아 S.drag가 켜진 채 남은 경우도 지운다 */
  function abandon(){ clearHold(); if(S && S.drag){ S.over = "abandon"; S.overPool = false; try{ end(); }catch(e){} } S = null; killGhosts(); }
  setInterval(function(){
    if((!S || !S.drag) && document.querySelector(".od-ghost")){ killGhosts(); return; }
    if(S && S.drag){
      var it = null; try{ it = window.currentItem && currentItem(); }catch(e){}
      /* 문제가 바뀌었거나, 카드 순서 문제가 아니거나, 칸이 다시 그려졌거나, 8초 넘게 손가락 신호가 없으면 끝난 것으로 본다 */
      if(!orderOn() || it !== S.item || (S.tray && !S.tray.isConnected) || Date.now() - (S.t || 0) > 8000) abandon(); /* v1.147: 손가락을 가만히 대고 고민해도 끊기지 않게 4초→8초 */
    }
  }, 300);
  window.addEventListener("blur", function(){ clearHold(); if(S && S.drag){ S.over = "abandon"; S.overPool = false; try{ end(); }catch(e){} } S = null; killGhosts(); });
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ clearHold(); S = null; killGhosts(); } });
  /* v1.136: 새 화면(#sk)이 켜져 있으면 숨은 옛 화면(#app 안 #quizScreen)의 칸이 아니라 #sk 칸을 써야 한다.
     전에는 문서 순서상 숨은 옛 칸을 먼저 집어서, 끌어도 자리가 바뀌지 않고 끌던 그림만 남았다 */
  function skOn(){ return document.documentElement.hasAttribute("data-sk") && !!document.querySelector("#sk .sk-tray"); }
  function tray(){ return skOn() ? document.querySelector("#sk .sk-tray") : document.querySelector("#quizScreen .tray"); }
  function poolBox(){ return skOn() ? document.querySelector("#sk .sk-chips") : document.querySelector("#quizScreen .chips"); }
  function orderOn(){ var it = window.currentItem && currentItem(); return it && it.type === "order" && run && run.draft && Array.isArray(run.draft.placed); }
  function slots(tr){ return Array.prototype.slice.call(tr.querySelectorAll('[data-act="oplace"], .od-hole')); }
  function insertIndex(tr, x, y){
    var list = slots(tr).filter(function(el){ return !el.classList.contains("od-hole"); });
    for(var i = 0; i < list.length; i++){
      var r = list[i].getBoundingClientRect();
      var rowMid = r.top + r.height / 2;
      if(y < r.top - 4) return i;
      if(y <= r.bottom + 4 && x < r.left + r.width / 2) return i;
    }
    return list.length;
  }
  function placeHole(tr, idx){
    var list = slots(tr).filter(function(el){ return !el.classList.contains("od-hole"); });
    var before = list[idx] || null;
    var first = {}; slots(tr).forEach(function(el){ first[el.getAttribute("data-k")] = el.getBoundingClientRect(); });
    if(before) tr.insertBefore(S.hole, before); else { var gap = tr.querySelector(":scope > span:not([data-act])"); tr.insertBefore(S.hole, gap || null); }
    slots(tr).forEach(function(el){
      var k = el.getAttribute("data-k"), a = first[k]; if(!a || el === S.hole) return;
      var b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if(!dx && !dy) return;
      el.style.transition = "none"; el.style.transform = "translate(" + dx + "px," + dy + "px)";
      requestAnimationFrame(function(){ el.style.transition = "transform .18s ease"; el.style.transform = ""; });
    });
  }
  function start(e){
    var tr = tray(), src = S.el;
    if(!orderOn() || !tr || !src || !src.isConnected){ S = null; killGhosts(); return false; }
    killGhosts();
    S.drag = true; S.t = Date.now(); try{ S.item = currentItem(); }catch(e){} S.tray = tr;
    var r = src.getBoundingClientRect();
    S.dx = e.clientX - r.left; S.dy = e.clientY - r.top;
    var g = src.cloneNode(true);
    g.className = src.className + " od-ghost"; g.removeAttribute("data-act"); var _sr = r; g.style.width = Math.ceil(_sr.width) + "px"; g.style.minWidth = Math.ceil(_sr.width) + "px"; g.style.height = "auto"; g.style.minHeight = Math.ceil(_sr.height) + "px"; g.style.maxWidth = Math.ceil(_sr.width) + "px"; g.style.whiteSpace = "normal"; g.style.wordBreak = "keep-all"; g.style.overflowWrap = "anywhere"; g.style.boxSizing = "border-box"; g.style.overflow = "hidden"; try{ var _cs = getComputedStyle(src); ["fontFamily","fontSize","fontWeight","letterSpacing","lineHeight","paddingLeft","paddingRight","paddingTop","paddingBottom"].forEach(function(p){ g.style[p] = _cs[p]; }); }catch(_e){} /* v1.146 (Nam): 몸 밖으로 옮긴 복제 카드가 다른 글꼴로 커져 글자가 카드 밖으로 넘치던 것 */
    document.body.appendChild(g); S.ghost = g;
    S.hole = document.createElement("div"); S.hole.className = "od-hole";
    S.hole.style.width = r.width + "px"; S.hole.style.height = r.height + "px";
    slots(tr).forEach(function(el, i){ el.setAttribute("data-k", "k" + i); });
    if(S.kind === "placed"){
      /* v1.148 (Nam): 위 칸 카드를 길게 눌러 끌 때 원래 카드를 문서에서 빼면, 휴대폰이 그 손가락의 움직임을 더 보내지 않아 카드가 따라오지 않았다.
         원래 카드는 그 자리에 숨겨 두고(칸 계산에서는 빠지게 data-act를 잠시 떼어 둠) 그 앞에 빈 칸을 넣는다 */
      src.parentNode.insertBefore(S.hole, src);
      src.setAttribute("data-od-act", src.getAttribute("data-act") || ""); src.removeAttribute("data-act");
      src.classList.add("od-src"); src.style.display = "none";
    }
    else { src.classList.add("od-lifted"); S.hole.style.display = "none"; }
    S.hole.setAttribute("data-k", "hole");
    document.documentElement.classList.add("od-dragging");
    if(S.held && navigator.vibrate){ try{ navigator.vibrate(12); }catch(_){} }
    move(e);
    return true;
  }
  function move(e){
    if(S) S.t = Date.now();
    S.ghost.style.transform = "translate(" + (e.clientX - S.dx) + "px," + (e.clientY - S.dy) + "px) rotate(-2deg) scale(1.06)";
    var tr = tray(); if(!tr || !S.hole){ S.over = "out"; if(S.ghost) S.ghost.style.opacity = "0"; return; }
    if(S.ghost && S.ghost.style.opacity === "0") S.ghost.style.opacity = "";
    var tb = tr.getBoundingClientRect();
    var inTray = e.clientX > tb.left - 20 && e.clientX < tb.right + 20 && e.clientY > tb.top - 24 && e.clientY < tb.bottom + 24;
    var full = S.kind === "pool" && run.draft.placed.length >= currentItem().answer.length;
    if(inTray && !full){
      S.hole.style.display = "";
      placeHole(tr, insertIndex(tr, e.clientX, e.clientY));
      S.over = "tray";
    } else {
      if(S.kind === "pool") S.hole.style.display = "none";
      S.over = "out";
    }
    tr.classList.toggle("od-over", S.over === "tray");
  }
  function end(){
    var tr = tray(), d = run && run.draft;
    var idx = -1;
    if(!d){ killGhosts(); return; }
    if(S.over === "tray" && tr){ idx = slots(tr).indexOf(S.hole); }
    killGhosts();
    var changed = false;
    if(S.held && !S.moved && S.over !== "abandon"){
      /* v1.147 (Nam): 카드를 조금 길게 눌렀다가 움직이지 않고 떼면, 끌기가 아니라 누르기처럼 옮긴다(놓인 카드는 빠지고, 아래 카드는 맨 뒤에 들어감) */
      if(S.kind === "placed"){ if(S.p >= 0 && S.p < d.placed.length){ d.placed.splice(S.p, 1); changed = true; } }
      else if(d.placed.indexOf(S.ci) < 0 && d.placed.length < currentItem().answer.length){ d.placed.push(S.ci); changed = true; }
      idx = -2;
    }
    if(idx === -2){}
    else if(S.kind === "placed"){
      var ci = d.placed[S.p];
      if(idx >= 0){ d.placed.splice(S.p, 1); d.placed.splice(idx, 0, ci); changed = true; }
      else if(S.overPool){ d.placed.splice(S.p, 1); changed = true; }
    } else if(idx >= 0 && d.placed.indexOf(S.ci) < 0 && d.placed.length < currentItem().answer.length){
      d.placed.splice(idx, 0, S.ci); changed = true;
    }
    lastDrop = Date.now();
    if(changed && window.soundTick) soundTick();
    keepScroll = true; render();
  }
  document.addEventListener("pointerdown", function(e){
    if(e.button > 0 || !orderOn()) return;
    var el = e.target.closest && e.target.closest('#quizScreen [data-act="oplace"], #quizScreen [data-act="ocard"], #sk [data-act="oplace"], #sk [data-act="ocard"]');
    if(!el) return;
    if(S && S.id !== e.pointerId && (S.drag || holdT)){ if(S.drag && Date.now() - (S.t || 0) > 700) abandon(); else return; } /* 59회차: 누르는 중에 다른 손가락이 닿아도 처음 카드를 지킴. v1.146: 멈춘 끌기는 새로 누르면 끝냄 */
    clearHold(); killGhosts();
    S = { el: el, x: e.clientX, y: e.clientY, id: e.pointerId, drag: false,
          kind: el.getAttribute("data-act") === "oplace" ? "placed" : "pool",
          p: parseInt(el.getAttribute("data-p"), 10), ci: parseInt(el.getAttribute("data-i"), 10) };
    var s0 = S, px = e.clientX, py = e.clientY;
    holdT = setTimeout(function(){ holdT = 0; if(S === s0 && !S.drag){ S.held = true; start({ clientX: px, clientY: py }); } }, HOLD);
  }, true);
  /* 길게 누를 때 뜨는 메뉴·글자 고르기 막기 */
  document.addEventListener("contextmenu", function(e){ if(e.target.closest && e.target.closest('[data-act="oplace"], [data-act="ocard"], .od-ghost')) e.preventDefault(); }, true);
  document.addEventListener("pointermove", function(e){
    if(!S || e.pointerId !== S.id) return;
    if(!S.drag){
      if(Math.abs(e.clientX - S.x) + Math.abs(e.clientY - S.y) < MOVE) return;
      clearHold();
      S.moved = true;
      if(start(e) === false) return;
    }
    if(!S.moved && Math.abs(e.clientX - S.x) + Math.abs(e.clientY - S.y) >= MOVE) S.moved = true;
    S.pm = Date.now();
    e.preventDefault();
    var pool = poolBox();
    if(pool){ var pr = pool.getBoundingClientRect(); S.overPool = e.clientY > pr.top - 10 && e.clientY < pr.bottom + 10; }
    move(e);
  }, { capture: true, passive: false });
  function up(e){
    if(!S){ clearHold(); killGhosts(); return; }
    if(e.pointerId !== S.id) return; /* 58회차: 같은 손가락만 처리. 59회차: 다른 손가락을 떼도 길게 누르기 타이머는 그대로 */
    clearHold();
    var was = S.drag;
    if(was){ try{ end(); }catch(err){ killGhosts(); } }
    S = null;
    if(was) lastDrop = Date.now();
  }
  document.addEventListener("pointerup", up, true);
  /* v1.146: 손가락 신호가 pointer로 안 오는 휴대폰을 위해 touch 끝·취소, 포인터 놓침도 같이 받는다 */
  document.addEventListener("touchend", function(e){ if(S && S.drag && (!e.touches || e.touches.length === 0)){ var was = true; clearHold(); try{ end(); }catch(err){ killGhosts(); } S = null; lastDrop = Date.now(); } }, true);
  /* v1.148: pointermove가 끊기는 휴대폰에서도 끌던 카드가 손가락을 따라오게 touchmove로 받는다(pointermove가 오고 있으면 쓰지 않음) */
  document.addEventListener("touchmove", function(e){
    if(!S || !S.drag || !e.touches || !e.touches.length) return;
    if(Date.now() - (S.pm || 0) < 120) return;
    var t = e.touches[0], pt = { clientX: t.clientX, clientY: t.clientY };
    if(!S.moved && Math.abs(pt.clientX - S.x) + Math.abs(pt.clientY - S.y) >= MOVE) S.moved = true;
    if(e.cancelable) e.preventDefault();
    var pool = poolBox();
    if(pool){ var pr = pool.getBoundingClientRect(); S.overPool = pt.clientY > pr.top - 10 && pt.clientY < pr.bottom + 10; }
    move(pt);
  }, { capture: true, passive: false });
  document.addEventListener("touchcancel", function(){ if(S && S.drag) abandon(); }, true);
  /* v1.147 (Nam): 놓인 카드를 길게 누르면 그 카드가 빈 칸으로 바뀌며 포인터 잡기가 풀리는데, 그때 0.45초 안에 손가락을 움직이지 않으면 끌기를 끊어 버려서 카드를 옮길 수 없었다. 그 처리를 뺀다(손을 떼면 pointerup·touchend, 취소는 pointercancel·touchcancel, 그 밖은 8초 감시가 맡음) */
  document.addEventListener("pointercancel", function(e){ if(S && e.pointerId !== S.id) return; clearHold(); if(S && S.drag){ S.over = "abandon"; S.overPool = false; try{ end(); }catch(err){} } S = null; killGhosts(); }, true);
  /* 끈 뒤에 따라오는 클릭은 막아서, 놓자마자 카드가 빠지지 않게 */
  document.addEventListener("click", function(e){
    if(Date.now() - lastDrop < 450 && e.target.closest && e.target.closest('[data-act="oplace"], [data-act="ocard"]')){ e.stopPropagation(); e.preventDefault(); }
  }, true);
})();
