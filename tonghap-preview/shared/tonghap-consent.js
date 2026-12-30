/* 가입 전 나이 확인 — 만 14세 미만은 보호자 동의서를 낸 뒤 선생님에게 받은 확인 번호가 있어야 가입·순위표 등록이 된다.
   번호 원본은 앱에 넣지 않고 SHA-256 값만 넣는다(tools/make_consent_codes.py). 번호가 없어도 학습은 모두 할 수 있다. */
(function () {
  'use strict';
  var SALT = 'tonghap-consent-v1:', passed = false;
  window.TONGHAP_CONSENT_HTML = function (act) {
    return '<fieldset class="thc" data-thc="' + act + '"><legend>나이를 골라 주세요</legend><label><input type="radio" name="thc-age" value="14"> 만 14세 이상이에요</label><label><input type="radio" name="thc-age" value="u"> 만 14세 미만이에요</label>' +
      '<div class="thc-u" hidden><p>보호자의 동의가 있어야 해요. 보호자가 동의서를 써서 선생님께 내면 확인 번호를 받을 수 있어요. 가입하지 않아도 공부는 모두 할 수 있어요.</p><input type="text" class="kgo-in" data-thc-code maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="보호자 동의 확인 번호" aria-label="보호자 동의 확인 번호"></div>' +
      '<label class="thc-c"><input type="checkbox" data-thc-ok> <span>별명·비밀번호와 학습 기록을 저장하는 데 동의해요</span></label><button type="button" class="thc-l" data-thu="privacy">무엇을 저장하는지 보기</button><p class="thc-e" role="alert"></p></fieldset>';
  };
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  document.addEventListener('change', function (e) { if (e.target && e.target.name === 'thc-age') { var f = e.target.closest('.thc'); f.querySelector('.thc-u').hidden = e.target.value !== 'u'; f.querySelector('.thc-e').textContent = ''; } });
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-kgo="signup"],[data-kgo="guest"]') : null;
    if (!b) return;
    var f = document.querySelector('.thc[data-thc="' + b.getAttribute('data-kgo') + '"]'); if (!f) return;
    if (passed) { passed = false; return; }
    function no(t) { f.querySelector('.thc-e').textContent = t; }
    function yes() { passed = true; no(''); b.click(); }
    e.preventDefault(); e.stopImmediatePropagation();
    var a = f.querySelector('input[name="thc-age"]:checked');
    if (!a) return no('나이를 먼저 골라 주세요.');
    if (!f.querySelector('[data-thc-ok]').checked) return no('저장하는 내용을 보고 동의에 표시해 주세요.');
    if (a.value === '14') return yes();
    var c = f.querySelector('[data-thc-code]').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!c) return no('확인 번호를 적어 주세요. 아직 없으면 선생님께 동의서를 받아 보호자께 보여 드리세요.');
    if (!(window.crypto && crypto.subtle)) return no('이 브라우저에서는 확인할 수 없어요. 크롬이나 사파리에서 다시 해 주세요.');
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + c)).then(function (h) { if ((window.TONGHAP_CONSENT_CODES || []).indexOf(hex(h)) >= 0) yes(); else no('확인 번호가 맞지 않아요. 선생님께 받은 번호를 다시 봐 주세요.'); });
  }, true);
})();
