/* 통합앱 v1.114 — 7·8·9학년 어휘 길 티켓 (Nam 12-30)
   - 처음 통과한 퀴즈(단계의 한 회차, 80점 이상) 1장, 이미 통과한 퀴즈를 다시 통과하면 1/5장.
   - 티켓 1장으로 길의 잠긴 단계 하나를 연다(수준·보물상자 잠금도 넘음). 연 단계의 다음 칸은 평소처럼 그 단계를 통과하면 열림.
   - 저장: localStorage 'kg_all_v1.w.ticket.v1' = { f: 1/5장 단위 개수, open: [연 단계 id], s: 확인 값 }.
     확인 값이 맞지 않으면(저장 값을 손으로 바꾼 경우) 티켓과 연 칸을 0으로 되돌린다. 코드를 읽으면 뚫을 수 있는 가벼운 막음이다. */
(function(){
  var KEY = 'kg_all_v1.w.ticket.v1', SALT = 'kg-tk-1114:';
  function fnv(s){ var h = 0x811c9dc5; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return (h >>> 0).toString(36); }
  function sig(o){ return fnv(SALT + (o.f | 0) + '|' + o.open.join(',') + '|' + fnv(String(o.f * 7 + 3))); }
  function read(){
    var o = null; try{ o = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){}
    if(!o || typeof o !== 'object') return { f: 0, open: [] };
    var v = { f: Math.max(0, Math.min(5000, parseInt(o.f, 10) || 0)), open: Array.isArray(o.open) ? o.open.map(String).slice(0, 2000) : [] };
    if(o.s !== sig(v)){ v = { f: 0, open: [] }; write(v); }
    return v;
  }
  function write(v){ try{ localStorage.setItem(KEY, JSON.stringify({ f: v.f, open: v.open, s: sig(v) })); }catch(e){} }
  function isCourseStage(id){ var g = Math.floor((+id || 0) / 1000); return g >= 7 && g <= 9; }
  function isCourse(c){ return c === 'g7' || c === 'g8' || c === 'g9'; }
  function fifths(){ return read().f; }
  function opened(id){ return read().open.indexOf(String(id)) >= 0; }
  function label(f){
    f = f | 0; var w = Math.floor(f / 5), r = f % 5;
    var fr = r ? '<span class="tk-frac" aria-hidden="true"><sup>' + r + '</sup>&frasl;<sub>5</sub></span>' : '';
    return (w || !r ? '<b class="tk-whole">' + w + '</b>' : '') + fr;
  }
  function spoken(f){ var w = Math.floor(f / 5), r = f % 5; return (w ? w + '장' : (r ? '' : '0장')) + (r ? (w ? ' ' : '') + '5분의 ' + r + '장' : ''); }
  function plain(f){ var w = Math.floor(f / 5), r = f % 5; return (w || !r ? w : '') + (r ? (w ? ' ' : '') + r + '/5' : '') + '장'; }
  function svg(w){
    w = w || 30;
    return '<svg class="tk-svg" width="' + w + '" height="' + Math.round(w * 0.72) + '" viewBox="0 0 40 29" aria-hidden="true">' +
      '<path d="M4 6.5a3 3 0 0 1 3-3h26a3 3 0 0 1 3 3v3.2a4.3 4.3 0 0 0 0 8.6v3.2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-3.2a4.3 4.3 0 0 0 0-8.6z" transform="translate(0 2.6)" fill="#E07B1F"/>' +
      '<path d="M4 6.5a3 3 0 0 1 3-3h26a3 3 0 0 1 3 3v3.2a4.3 4.3 0 0 0 0 8.6v3.2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-3.2a4.3 4.3 0 0 0 0-8.6z" fill="#FFA548" stroke="#A8500F" stroke-width="1.5"/>' +
      '<path d="M8 6.4h17" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M27 5v17" stroke="#C9661A" stroke-width="1.6" stroke-dasharray="2.2 2.2"/>' +
      '<path d="M15.5 8.6l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fff"/>' +
      '<circle cx="31.6" cy="13.5" r="1.7" fill="#fff" fill-opacity=".8"/></svg>';
  }
  function pillHTML(){
    var f = fifths();
    return '<button type="button" data-sk="tk-info" class="sk-card tk-pill" aria-label="티켓 ' + spoken(f) + ' · 눌러서 설명 보기">' + svg(28) + '<span class="tk-num">' + label(f) + '</span></button>';
  }
  function say(m){ try{ toast(m); }catch(e){} }
  /* 퀴즈를 통과했을 때 finishRun이 부른다. wasPassed: 그 회차를 이미 통과한 적이 있었는가 */
  function award(stageId, wasPassed){
    if(!isCourseStage(stageId)) return 0;
    var v = read(), g = wasPassed ? 1 : 5;
    v.f = Math.min(5000, v.f + g); write(v);
    setTimeout(function(){ say((g === 5 ? '티켓 1장을 받았어요' : '티켓 1/5장을 받았어요') + ' · 지금 ' + plain(v.f)); }, 900);
    return g;
  }
  function spend(id){
    var v = read(); id = String(id);
    if(v.f < 5 || v.open.indexOf(id) >= 0) return false;
    v.f -= 5; v.open.push(id); write(v); return true;
  }
  /* 학년 기록을 지울 때 그 학년에서 연 칸만 지운다 */
  function forget(c){
    if(!isCourse(c)) return;
    var v = read(), g = +String(c).slice(1), n = v.open.length;
    v.open = v.open.filter(function(id){ return Math.floor(+id / 1000) !== g; });
    if(v.open.length !== n) write(v);
  }
  var box = null;
  function close(){ if(box){ box.remove(); box = null; } }
  function modal(html){
    close();
    box = document.createElement('div'); box.className = 'tk-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="tk-card">' + html + '</div>';
    box.addEventListener('click', function(e){
      var b = e.target.closest('[data-tk]');
      if(e.target === box || (b && b.getAttribute('data-tk') === 'no')){ close(); return; }
      if(b && b.getAttribute('data-tk') === 'yes'){
        var id = b.getAttribute('data-id');
        if(spend(id)){ close(); try{ window.KGSfx && KGSfx.play && KGSfx.play('unlock'); }catch(x){} say('티켓으로 열었어요! 남은 티켓 ' + plain(fifths())); try{ window.render(); }catch(x){} }
        else { close(); say('티켓이 모자라요'); }
      }
    });
    document.body.appendChild(box);
    try{ var f0 = box.querySelector('[data-tk="yes"],[data-tk="no"]'); f0 && f0.focus(); }catch(e){}
  }
  var HOW = '처음 통과한 퀴즈(80점 이상) 하나마다 1장, 이미 통과한 퀴즈를 다시 통과하면 1/5장을 받아요. 1/5장을 다섯 번 모으면 1장이 돼요.';
  function info(){
    var f = fifths();
    modal('<div class="tk-big">' + svg(64) + '</div><h2>내 티켓 ' + E(plain(f)) + '</h2><p>' + HOW + '</p><p>티켓 1장으로 길의 잠긴 칸 하나를 바로 열 수 있어요. 잠긴 칸을 눌러 보세요.</p><button type="button" class="tk-b tk-b-pri" data-tk="no">알겠어요</button>');
  }
  function E(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* 잠긴 칸을 눌렀을 때 */
  function ask(id, name, why){
    var f = fifths();
    if(f < 5){
      modal('<div class="tk-big">' + svg(64) + '</div><h2>' + E(why || '아직 잠겨 있어요') + '</h2><p>티켓이 있으면 바로 열 수 있어요. 지금 ' + E(plain(f)) + '이 있어요.</p><p class="tk-sub">' + HOW + '</p><button type="button" class="tk-b tk-b-pri" data-tk="no">알겠어요</button>');
      return;
    }
    modal('<div class="tk-big">' + svg(64) + '</div><h2>티켓 1장으로 열까요?</h2><p><b>' + E(name) + '</b> 칸이 열려요. 다음 칸은 이 칸을 통과하면 열려요.</p><p class="tk-sub">지금 ' + E(plain(f)) + ' → 쓰고 나면 ' + E(plain(f - 5)) + '</p><div class="tk-row"><button type="button" class="tk-b" data-tk="no">그만두기</button><button type="button" class="tk-b tk-b-pri" data-tk="yes" data-id="' + E(id) + '">티켓으로 열기</button></div>');
  }
  document.addEventListener('keydown', function(e){ if(box && e.key === 'Escape') close(); });
  window.KGTicket = { isCourse: isCourse, isCourseStage: isCourseStage, fifths: fifths, opened: opened, award: award, spend: spend, forget: forget, pillHTML: pillHTML, info: info, ask: ask, plain: plain, svg: svg };
})();
