(function () {
  'use strict';

  var KEY = 'kg_all_v1.v1.avatar.v1';
  /* v1.117: 캐릭터 13명 — 사람 8명(Nam 시트) + 동물 5마리. 하준과 새 11명은 그림 한 장 위에 색 덧그림(v1.146) */
  var CHAR_LIST = [
    { id: 'student', name: '서윤',      ic: '🙋‍♀️', free: true,  price: 0 },
    { id: 'hajun',   name: '하준',      ic: '🙋‍♂️', free: true,  price: 0 },
    { id: 'panda',   name: '팬더',      ic: '🐼',   free: true,  price: 0 },
    { id: 'tman',    name: '남 선생님', ic: '👨‍🏫', free: false, price: 150 },
    { id: 'twoman',  name: '여 선생님', ic: '👩‍🏫', free: false, price: 150 },
    { id: 'dad',     name: '아빠',      ic: '👨',   free: false, price: 150 },
    { id: 'mom',     name: '엄마',      ic: '👩',   free: false, price: 150 },
    { id: 'gpa',     name: '할아버지',  ic: '👴',   free: false, price: 180 },
    { id: 'gma',     name: '할머니',    ic: '👵',   free: false, price: 180 },
    { id: 'squirrel',name: '다람쥐',    ic: '🐿️', free: false, price: 220 },
    { id: 'dog',     name: '강아지',    ic: '🐶',   free: false, price: 220 },
    { id: 'cat',     name: '고양이',    ic: '🐱',   free: false, price: 220 },
    { id: 'quokka',  name: '쿼카',      ic: '🦘',   free: false, price: 220 }
  ];
  /* 예전 캐릭터(민지·도윤·소라·지후·연아·태민)로 저장된 모습은 서윤으로 */
  var OLD_CHARS = { minji:1, doyun:1, sora:1, jihu:1, yeona:1, taemin:1 };
  var CHAR_IDS = CHAR_LIST.map(function(c){ return c.id; });
  function isValidChar(id){ return CHAR_IDS.indexOf(id) >= 0; }
  var CH_DIR = '../shared/img/chars/';
  function charMeta(id){
    for(var i = 0; i < CHAR_LIST.length; i++) if(CHAR_LIST[i].id === id) return CHAR_LIST[i];
    return CHAR_LIST[0];
  }

  var LOOK_NAMES = ['기본', '밤색 · 호박빛 눈', '차콜 · 잿빛 눈', '애쉬 · 올리브빛 눈'];
  /* 서윤(SVG 캐릭터) 머리색·눈색 팔레트. 다른 12명은 VAR와 덧그림(_look·_outfit)을 쓴다 (v1.146) */
  var HAIR_PAL = [
    { top: '#4A3634', mid: '#3A2826', bot: '#2A1C1A', hi: '#785A56', eye: '#3B2C2A' },
    { top: '#8B5A2B', mid: '#6E421B', bot: '#4F2D12', hi: '#B9834E', eye: '#8C5A1B' },
    { top: '#4F5563', mid: '#3A3F4B', bot: '#272B35', hi: '#7F879A', eye: '#4F5B70' },
    { top: '#A99B87', mid: '#8C7E6A', bot: '#6D6150', hi: '#CFC3B0', eye: '#6D7A4F' }
  ];
  var outfits = ['기본색', '네이비', '세이지', '따뜻한 베이지'];
  /* v1.146: 다른 12명도 서윤처럼 16가지. 사람은 머리색 4 × 옷색 4, 동물은 털색 4 × 목도리 4.
     덧그림 shared/img/chars/<id>_look1~3.webp · <id>_outfit1~3.webp (원래 그림의 결은 두고 색만 바꾼 것), 목도리는 scarfSVG가 그린다 */
  var A1 = '밤색 · 호박빛 눈', A2 = '차콜 · 잿빛 눈', A3 = '애쉬 · 올리브빛 눈', A4 = '와인 · 자줏빛 눈', O1 = '네이비', O2 = '세이지', O3 = '따뜻한 베이지', O4 = '버건디';
  var SCARF_NAMES = ['목도리 없음', '빨강 목도리', '하늘 목도리', '노랑 목도리'];
  var VAR = {
    hajun:  { look:['기본',A1,A4,A3], outfit:['기본색',O4,O2,O3] },
    tman:   { look:['기본',A1,A4,A3], outfit:['기본색',O4,O2,O3] },
    twoman: { look:['기본',A1,A2,A3], outfit:['기본색',O1,O2,O4] },
    dad:    { look:['기본',A1,A2,A3], outfit:['기본색',O1,O4,O3] },
    mom:    { look:['기본',A1,A2,A3], outfit:['기본색',O1,O2,O3] },
    gpa:    { look:['기본',A1,A2,A3], outfit:['기본색',O1,O2,O3] },
    gma:    { look:['기본',A1,A2,A4], outfit:['기본색',O1,O2,O3] },
    cat:    { look:['기본','회색','초코','크림'], outfit:SCARF_NAMES },
    dog:    { look:['기본','초코','회색','검정'], outfit:SCARF_NAMES },
    panda:  { look:['기본','밤색','회청','라벤더'], outfit:SCARF_NAMES },
    quokka: { look:['기본','밤색','회색','초코'], outfit:SCARF_NAMES },
    squirrel:{ look:['기본','적갈','회색','초코'], outfit:SCARF_NAMES }
  };
  function lookNames(id){ return VAR[id] ? VAR[id].look : LOOK_NAMES; }
  function outfitNames(id){ return VAR[id] ? VAR[id].outfit : outfits; }
  function isAnimal(id){ return !!(geom[id] && geom[id].animal); }
  function lookTitle(id){ return isAnimal(id) ? '털색' : '외모'; }
  function outfitTitle(id){ return isAnimal(id) ? '목도리' : '옷'; }
  var accessories = ['둥근 안경','사각 안경','둥근 옅은 선글라스','사각 옅은 선글라스','둥근 검정 선글라스','사각 검정 선글라스','반짝이 안경','별가루']; /* 6·7은 움직이는 소품(초록 점) */

  /* M120: 캐릭터별 전용 액세서리 카탈로그 및 1:1 썸네일/SVG 렌더링 */
  var CHAR_ACCESSORIES = {
    student: [
      { name: '둥근 안경', ic: '👓', kind: 'g-0' },
      { name: '사각 안경', ic: '🤓', kind: 'g-1' },
      { name: '둥근 옅은 선글라스', ic: '🕶', kind: 'g-2' },
      { name: '사각 옅은 선글라스', ic: '🕶', kind: 'g-3' },
      { name: '둥근 검정 선글라스', ic: '🕶', kind: 'g-4' },
      { name: '사각 검정 선글라스', ic: '🕶', kind: 'g-5' },
      { name: '반짝이 안경', ic: '✨', kind: 'g-6' },
      { name: '별가루', ic: '🌟', kind: 'g-7' }
    ]
  };
  /* 그림 캐릭터 소품: 번호(extra 칸)는 상점 이름과 같게 — 0 둥근 안경, 2·3 둥근·사각 옅은 선글라스, 4 둥근 검정 선글라스, 7 별가루, 8 별 머리핀, 9 꽃 머리핀 */
  var IMG_ACC = [];
  IMG_ACC[0] = { name: '둥근 안경', ic: '👓', kind: 'i-glass' };
  IMG_ACC[2] = { name: '둥근 옅은 선글라스', ic: '🕶', kind: 'g-2' };
  IMG_ACC[3] = { name: '사각 옅은 선글라스', ic: '🕶', kind: 'g-3' };
  IMG_ACC[4] = { name: '둥근 검정 선글라스', ic: '🕶', kind: 'i-sun' };
  IMG_ACC[7] = { name: '별가루', ic: '🌟', kind: 'g-7' };
  IMG_ACC[8] = { name: '별 머리핀', ic: '⭐', kind: 'i-star' };
  IMG_ACC[9] = { name: '꽃 머리핀', ic: '🌸', kind: 'i-flower' };
  var EXTRA_MAX = 10;
  function accListFor(charId){
    var g = geom[charId];
    if(g && g.style === 'img'){
      if(!g.ownGlasses) return IMG_ACC;
      var l = IMG_ACC.slice(); delete l[0]; return l;
    }
    return CHAR_ACCESSORIES[charId] || CHAR_ACCESSORIES.student;
  }
  function extrasFor(charId){ var l = accListFor(charId), out = []; for(var i = 0; i < l.length; i++) if(l[i]) out.push(i); return out; }
  function isImg(charId){ var g = geom[charId]; return !!(g && g.style === 'img'); }


  /* v1.127 캐릭터별 소품 좌표 — 그림에서 실제 눈을 재서 하나씩 맞춤.
     eye = 왼눈·오른눈의 가운데(속눈썹까지 넣은 자리), lens = 렌즈 반지름(가로, 세로), 기울기는 두 눈을 잇는 선으로 저절로 정해진다.
     pin = [별 머리핀 x, y, 기울기, 크기], [꽃 머리핀 x, y, 기울기, 크기]. dust = 별가루 [x, y, 크기] 다섯 개 */
  var geom = {
    student: { w:251, h:300, eye:[[106,141],[176,135]], lens:[23,20], arm:[7,5], dust:[[191,20,13],[63,19,12],[159,15,9],[46,42,9],[208,43,8],[34,64,8]] },
    hajun:   { src:'img/poses/hajun_talk_face.webp', eye:[[106,139],[174,132]], lens:[23,20], arm:[7,5], pin:[[78,84,-14,1],[206,82,0,1]], dust:[[196,20,13],[76,19,12],[157,15,9],[51,34,9],[212,43,8],[47,58,8]] },
    tman:    { src:CH_DIR+'tman_face.webp',     eye:[[103,133],[163,128]], lens:[26,22], arm:[4,3], pin:[[80,84,-14,1],[192,78,0,1]], dust:[[185,20,13],[66,19,12],[156,15,9],[50,42,9],[201,44,8],[93,14,8]], ownGlasses:true },
    twoman:  { src:CH_DIR+'twoman_face.webp',   eye:[[102,136],[163,129]], lens:[22,19], arm:[6,4], pin:[[80,84,-14,1],[192,86,0,1]], dust:[[190,20,13],[74,19,12],[208,44,9],[57,42,9],[162,14,8],[43,63,8]] },
    dad:     { src:CH_DIR+'dad_face.webp',      eye:[[106,129],[170,122]], lens:[23,20], arm:[7,4], pin:[[78,72,-14,1],[196,70,0,1]], dust:[[199,20,13],[73,19,12],[213,46,9],[101,15,9],[222,69,8],[58,42,8]] },
    mom:     { src:CH_DIR+'mom_face.webp',      eye:[[109,132],[175,125]], lens:[23,20], arm:[7,4], pin:[[78,82,-14,1],[204,80,0,1]], dust:[[201,20,13],[80,19,12],[217,45,9],[62,41,9],[227,67,8],[49,62,8]] },
    gpa:     { src:CH_DIR+'gpa_face.webp',      eye:[[104,126],[164,121]], lens:[22,19], arm:[7,6], pin:[[78,62,-14,.95],[184,60,0,.95]], dust:[[175,20,13],[80,19,12],[146,15,9],[108,15,9],[197,38,8],[58,36,8]] },
    gma:     { src:CH_DIR+'gma_face.webp',      eye:[[110,139],[171,132]], lens:[22,19], arm:[7,5], pin:[[76,86,-14,1],[212,84,0,1]], dust:[[188,20,13],[84,19,12],[159,15,9],[62,38,9],[205,43,8],[111,14,8]] },
    panda:   { src:CH_DIR+'panda_face.webp',    eye:[[81,125],[159,126]],  lens:[27,26], arm:[0,0], pin:[[84,54,-14,1.05],[190,54,0,1.1]], dust:[[254,20,13],[34,19,12],[190,15,9],[95,15,9],[257,48,8],[29,46,8]], animal:true },
    squirrel:{ src:CH_DIR+'squirrel_face.webp', eye:[[57,131],[117,132]],  lens:[21,19], arm:[0,0], pin:[[56,62,-20,1],[148,60,0,1]], dust:[[131,20,13],[70,19,12],[188,15,9],[23,15,9],[96,27,8],[14,38,8]], animal:true },
    dog:     { src:CH_DIR+'dog_face.webp',      eye:[[80,123],[145,125]],  lens:[17,16], arm:[0,0], pin:[[92,48,-20,1],[172,56,0,1]], dust:[[226,20,13],[50,19,12],[188,15,9],[78,15,9],[244,42,8],[102,14,8]], animal:true },
    cat:     { src:CH_DIR+'cat_face.webp',      eye:[[98,124],[173,126]],  lens:[22,21], arm:[0,0], pin:[[106,62,-14,1],[182,62,0,1]], dust:[[256,20,13],[111,19,12],[203,15,9],[52,15,9],[147,26,8],[45,38,8]], animal:true },
    quokka:  { src:CH_DIR+'quokka_face.webp',   eye:[[95,112],[159,112]],  lens:[15,15], arm:[0,0], pin:[[94,62,-14,1],[174,62,0,1]], dust:[[235,20,13],[56,19,12],[175,15,9],[112,15,9],[141,19,8],[53,46,8]], animal:true }
  };
  Object.keys(geom).forEach(function(k){ var g = geom[k], L = g.eye[0], R = g.eye[1];
    if(k !== 'student'){ g.style = 'img'; g.w = 280; g.h = 280; }
    g.cx = (L[0] + R[0]) / 2; g.cy = (L[1] + R[1]) / 2;
    g.half = Math.sqrt(Math.pow(R[0] - L[0], 2) + Math.pow(R[1] - L[1], 2)) / 2;
    g.rot = Math.atan2(R[1] - L[1], R[0] - L[0]) * 180 / Math.PI; });
  var draft = null, session = null, host = null, opener = null, onSave = null, serial = 0;
  var curTab = 1, TABS = [['캐릭터','🙋'],['외모','🎨'],['옷','👕'],['소품','✨']];
  var hist = [], hi = -1, onlyOwned = false;

  function bounded(n, max, fallback) {
    return Number.isInteger(n) && n >= 0 && n < max ? n : fallback;
  }
  function clean(a) {
    if (!a || typeof a !== 'object' || (a.version !== 1 && a.version !== 2)) return null;
    var gender = OLD_CHARS[a.gender] ? 'student' : a.gender;
    if (!isValidChar(gender)) return null;
    var extras=Array.isArray(a.extra)?a.extra:[];
    if(a.version===1) extras=extras.filter(function(n){return n===1||n===2;}).map(function(n){return n-1;});
    var ok=extrasFor(gender);
    extras=extras.filter(function(n){return bounded(n,EXTRA_MAX,-1)!==-1 && ok.indexOf(n)>=0;}).slice(0,1);
    return {version:2,gender:gender,look:bounded(a.look,4,0),outfit:bounded(a.outfit,4,0),extra:extras};
  }
  /* 저장은 상점과 같은 길로 */
  function getRaw(){ return window.KGShop ? KGShop.get(KEY) : window.localStorage.getItem(KEY); }
  function putRaw(v){ try{ if(window.KGShop) KGShop.put(KEY,v); else window.localStorage.setItem(KEY,v); }catch(_){} }
  function read() {
    try {
      var raw=JSON.parse(getRaw()), profile=clean(raw);
      if(profile && raw.version===1){ putRaw(JSON.stringify(profile)); }
      return profile||session;
    } catch (_) { return session; }
  }

  /* v1.127: 서윤 머리색·눈색·옷은 미리 칠한 덧그림으로(예전 filter 방식은 앞머리가 덜 칠해지고 아이폰에서 안 보일 수 있었음) */
  function artLayer(a, g, base) {
    function over(n){ return '<image href="' + CH_DIR + n + '.webp' + (window.MG_VER || '') + '" width="' + g.w + '" height="' + g.h + '"/>'; }
    return base + (a.look ? over('student_look' + a.look) : '') + (a.outfit ? over('student_outfit' + a.outfit) : '');
  }

  function star(x,y,s){ var q=s*.22; return 'M'+x+' '+(y-s)+'L'+(x+q)+' '+(y-q)+'L'+(x+s)+' '+y+'L'+(x+q)+' '+(y+q)+'L'+x+' '+(y+s)+'L'+(x-q)+' '+(y+q)+'L'+(x-s)+' '+y+'L'+(x-q)+' '+(y-q)+'Z'; }
  function stardust(a,g){
    var ps = g.dust || [[g.cx-82,44,13],[g.cx+76,30,15],[g.cx-54,16,9],[g.cx+98,74,9],[g.cx-104,92,8]];
    return '<g fill="#FFC53D" stroke="#E0A100" stroke-width="1.2">'+ps.map(function(p){return '<path class="kgav-st" d="'+star(Math.max(16,Math.min(g.w-16,p[0])),Math.max(p[2]+1,p[1]),p[2])+'"/>';}).join('')+'</g>';
  }
  /* m121: 캐릭터 전용 머리핀 — 소품 목록의 kind로 그린다(이름·아이콘·그림 1:1) */
  function extraKind(a){
    var it=accListFor(a.gender)[a.extra[0]];
    return it ? it.kind : '';
  }
  function hairpinSVG(kind){
    if(kind==='h-ribbon') return '<g class="kgav-hairpin" data-kind="h-ribbon" transform="rotate(-16 82 86)" stroke="#9F1239" stroke-width="2.2" stroke-linejoin="round"><path d="M82 86 L60 72 Q54 86 60 100 Z" fill="#F43F5E"/><path d="M82 86 L104 72 Q110 86 104 100 Z" fill="#F43F5E"/><path d="M78 90 L70 110 L79 106 L83 113 L86 90 Z" fill="#FB7185"/><circle cx="82" cy="86" r="6.5" fill="#FDA4AF"/></g>';
    if(kind==='h-flower'){
      var p=''; for(var i=0;i<5;i++) p+='<ellipse cx="160" cy="85" rx="7.6" ry="10" transform="rotate('+(i*72)+' 160 96)"/>';
      return '<g class="kgav-hairpin" data-kind="h-flower"><g fill="#F9A8D4" stroke="#BE185D" stroke-width="1.8">'+p+'</g><circle cx="160" cy="96" r="5.6" fill="#FDE047" stroke="#CA8A04" stroke-width="1.4"/></g>';
    }
    return '';
  }
  /* 안경·선글라스: 두 눈 가운데를 (0,0)으로 두고 눈 기울기만큼 돌려 그린다. shape 둥근/사각, tint 0 투명·1 옅은 색(위가 조금 짙고 눈이 비침)·2 검정 */
  function glassesSVG(g, id, char, square, tint, glint){
    var d = Math.round(g.half * 10) / 10, w = g.lens[0], h = g.lens[1] - (square ? 2 : 0), color = tint ? '#34303e' : '#52444c', sw = 3.4;
    function lens(x){ return square ? '<rect x="' + (x - w) + '" y="' + (-h) + '" width="' + 2 * w + '" height="' + 2 * h + '" rx="8"/>' : '<ellipse cx="' + x + '" cy="0" rx="' + w + '" ry="' + h + '"/>'; }
    var by = -Math.round(h * .3), gap = d - w;
    var grad = tint === 2 ? '<defs><linearGradient id="' + id + 'lens" x1="0%" y1="0%" x2="25%" y2="100%"><stop stop-color="#32313b"/><stop offset=".52" stop-color="#16151c"/><stop offset="1" stop-color="#08080d"/></linearGradient></defs>' : '';
    if(tint === 1) grad = '<defs><linearGradient id="' + id + 'lens" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a3f63" stop-opacity=".36"/><stop offset="1" stop-color="#8a7f9e" stop-opacity=".1"/></linearGradient></defs>';
    return '<g class="kgav-eyewear" data-char="' + char + '" data-lens="' + tint + '" stroke-linecap="round" stroke-linejoin="round" transform="translate(' + g.cx + ' ' + g.cy + ') rotate(' + g.rot.toFixed(2) + ')">' + grad +
      '<g fill="' + (tint ? 'url(#' + id + 'lens)' : '#fff') + '" fill-opacity="' + (tint ? '1' : '.08') + '" stroke="' + color + '" stroke-width="' + sw + '">' + lens(-d) + lens(d) + '</g>' +
      '<g fill="none" stroke="' + color + '" stroke-width="' + sw + '"><path d="M' + (-gap - 1) + ' ' + by + 'Q0 ' + (by - Math.max(5, gap * .8)) + ' ' + (gap + 1) + ' ' + by + '"/>' +
        (g.arm[0] ? '<path d="M' + (-d - w) + ' ' + (by + 1) + 'l' + (-g.arm[0]) + ' -2"/>' : '') + (g.arm[1] ? '<path d="M' + (d + w) + ' ' + (by + 1) + 'l' + g.arm[1] + ' -2"/>' : '') + '</g>' +
      (glint ? '<g class="kgav-gl" fill="none" stroke="#fff" stroke-width="4"><path d="M' + (-d - 7) + ' 8l12-17M' + (d - 7) + ' 8l12-17"/></g><path fill="#FFC53D" class="kgav-st" d="' + star(d + w - 1, -h + 1, 9) + '"/>'
        : '<path class="kgav-right-glint" d="M' + (-d + w * .3) + ' ' + (-h * .56) + 'q5 1 8 5M' + (d + w * .3) + ' ' + (-h * .56) + 'q5 1 8 5" fill="none" stroke="' + (tint ? '#e3e1ee' : '#fff') + '" opacity="' + (tint === 1 ? '.4' : '.6') + '" stroke-width="2.3"/>') + '</g>';
  }
  function eyewear(a,g,id) {
    if(!a.extra.length) return '';
    var pin=hairpinSVG(extraKind(a)); if(pin) return pin;
    var n=a.extra[0]; if(n===7) return stardust(a,g);
    return n===6 ? glassesSVG(g,id,a.gender,false,0,true) : glassesSVG(g,id,a.gender,n%2===1,Math.floor(n/2),false);
  }

  /* v1.117: 그림 캐릭터 — 얼굴 그림 한 장 + 우리가 그린 소품(안경·선글라스·별핀·꽃핀) + 땀·눈물 */
  function imgAccSVG(a, g, id){
    if(!a.extra || !a.extra.length) return '';
    var n = a.extra[0], it = accListFor(a.gender)[n];
    if(!it) return '';
    var k = it.kind, p, pts = [], pe = '', i;
    if(k === 'i-glass' || k === 'i-sun') return glassesSVG(g, id, a.gender, false, k === 'i-sun' ? 2 : 0, false);
    if(k === 'g-2' || k === 'g-3') return glassesSVG(g, id, a.gender, k === 'g-3', 1, false);
    if(k === 'i-star'){
      p = g.pin[0];
      for(i = 0; i < 10; i++){ var an = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? 7.5 : 16; pts.push((Math.cos(an) * rr).toFixed(1) + ',' + (Math.sin(an) * rr).toFixed(1)); }
      return '<g class="kgav-hairpin kgav-iacc" data-kind="i-star" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ') scale(' + p[3] + ')"><defs><radialGradient id="' + id + 'st" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe89a"/><stop offset="1" stop-color="#e9b43c"/></radialGradient></defs><polygon points="' + pts.join(' ') + '" fill="url(#' + id + 'st)" stroke="#7a5418" stroke-width="2.4" stroke-linejoin="round"/></g>';
    }
    if(k === 'i-flower'){
      p = g.pin[1];
      for(i = 0; i < 5; i++) pe += '<ellipse cx="0" cy="-9.4" rx="6.4" ry="8" transform="rotate(' + i * 72 + ')"/>';
      return '<g class="kgav-hairpin kgav-iacc" data-kind="i-flower" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ') scale(' + p[3] + ')"><g fill="#f6b6c8" stroke="#a5546a" stroke-width="1.8">' + pe + '</g><circle r="5.2" fill="#ffd970" stroke="#a5546a" stroke-width="1.6"/></g>';
    }
    if(k === 'g-7') return stardust(a, g);
    return '';
  }
  /* v1.146 목도리(동물): 목 둘레 띠 + 앞으로 내린 자락. n = [왼쪽 x, 오른쪽 x, y, 처짐] */
  var SCARF_POS = { cat:[84,222,190,16], dog:[92,196,196,14], panda:[66,214,192,15], quokka:[74,206,183,15], squirrel:[42,158,197,14] };
  var SCARF_COL = [null, ['#cd4848','#561e1e','#df8a8a'], ['#5c96cd','#273f56','#95b9df'], ['#f0be46','#65501d','#f5d587']];
  function scarfSVG(id, i){
    var n = SCARF_POS[id], c = SCARF_COL[i]; if(!n || !c) return '';
    var x0 = n[0], x1 = n[1], y = n[2] - 3, m = (x0 + x1) / 2, q = y + n[3] * 1.6, tx = x0 + (x1 - x0) * .72, ty = n[2] + n[3] * .645;
    var band = 'M' + x0 + ' ' + y + 'Q' + m + ' ' + q + ' ' + x1 + ' ' + y;
    return '<g class="kgav-scarf" data-scarf="' + i + '" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
      '<path d="M' + (tx - 9) + ' ' + ty + 'L' + (tx + 10) + ' ' + (ty - 2) + 'L' + (tx + 15) + ' ' + (ty + 38) + 'L' + (tx - 7) + ' ' + (ty + 41) + 'Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="3"/>' +
      '<path d="M' + (tx - 5) + ' ' + (ty + 25) + 'l16-2M' + (tx - 5) + ' ' + (ty + 33) + 'l17-2" stroke="' + c[2] + '" stroke-width="2.6"/>' +
      '<path d="' + band + '" stroke="' + c[1] + '" stroke-width="20"/><path d="' + band + '" stroke="' + c[0] + '" stroke-width="14.6"/>' +
      '<path d="M' + (x0 + 8) + ' ' + (y - 1) + 'Q' + m + ' ' + (q - 4) + ' ' + (x1 - 8) + ' ' + (y - 1) + '" stroke="' + c[2] + '" stroke-width="2"/>' +
      '<rect x="' + (tx - 11) + '" y="' + (ty - 12) + '" width="22" height="21" rx="7" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2.6"/></g>';
  }
  function varLayer(a, g){
    function over(n){ return '<image href="' + CH_DIR + a.gender + '_' + n + '.webp' + (window.MG_VER || '') + '" width="280" height="280"/>'; }
    return (a.look ? over('look' + a.look) : '') + (a.outfit ? (g.animal ? scarfSVG(a.gender, a.outfit) : over('outfit' + a.outfit)) : '');
  }
  function drawImgChar(a, g, id, mood){
    var drop = '<path d="M0 1c2 5 5 8 5 12a5 5 0 0 1-10 0c0-4 3-7 5-12Z" fill="#72bdea" stroke="#4e91c7" stroke-width="1"/>';
    function dl(x, y, kind){ return '<g transform="translate(' + x + ' ' + y + ')"><g class="score-drop score-' + kind + '">' + drop + '</g></g>'; }
    var fx = '';
    if(mood === 'sad') fx = dl(g.eye[0][0] - 4, g.eye[0][1] + 15, 'tear') + dl(g.eye[1][0] + 4, g.eye[1][1] + 15, 'tear-late');
    else if(mood === 'plain' || mood === 'down') fx = dl(Math.min(262, g.eye[1][0] + 34), g.eye[1][1] - 16, 'sweat');
    return '<svg class="pose-art kgav-img" data-char="' + a.gender + '" viewBox="0 0 280 280" width="280" height="280" aria-hidden="true">' +
      '<image href="' + g.src + (window.MG_VER || '') + '" width="280" height="280"/>' + varLayer(a, g) + imgAccSVG(a, g, id) + fx + '</svg>';
  }
  function art(a,p) {
    var g=geom[a.gender] || geom.student, id='kgav'+(++serial);
    if (g.style === 'img') return drawImgChar(a, g, id, p || 'glad');
    if (typeof poseSVG !== 'function') return '';
    return poseSVG(a.gender,p,id).replace(/<image\b[^>]*\/>/,function(base){return artLayer(a,g,base);})
      .replace('</svg>',eyewear(a,g,id)+(p==='plain'?
        '<g transform="translate('+(a.gender==='student'?197:174)+' 128)"><g class="score-drop score-sweat"><path d="M0 1c2 5 5 8 5 12a5 5 0 0 1-10 0c0-4 3-7 5-12Z" fill="#72bdea" stroke="#4e91c7" stroke-width="1"/></g></g>':'')+'</svg>');
  }
  var labels = {joy:'매우 기쁜 표정',glad:'조금 기쁜 표정',plain:'잔잔한 표정, 천천히 흐르는 땀 한 방울',down:'땀 한 방울을 흘리는 표정',sad:'두 눈에서 눈물이 흐르는 표정'};
  function renderResult(pct) {
    var a=read();
    if(!a) return '';
    var p=pct===100?'joy':pct>=80?'glad':pct>=50?'plain':pct>=30?'down':'sad';
    return '<div class="score-portrait kgav-result" data-pose="'+p+'" role="img" aria-label="'+labels[p]+'">'+art(a,p)+'</div>';
  }
  function snapDraft(){ return JSON.stringify({gender:draft.gender, look:draft.look, outfit:draft.outfit, extra:(draft.extra||[]).slice()}); }
  function pushHist(){ try{ var k=snapDraft(); if(hist[hi]===k) return; hist=hist.slice(0,hi+1); hist.push(k); hi=hist.length-1; }catch(e){} }
  function applyHist(){ try{ var o=JSON.parse(hist[hi]); draft.gender=o.gender; draft.look=o.look; draft.outfit=o.outfit; draft.extra=o.extra||[]; }catch(e){} }
  function sameAsSaved(){
    var a=clean(draft), b=read();
    if(!a||!b) return false;
    return a.gender===b.gender && a.look===b.look && a.outfit===b.outfit && (a.extra||[]).join(',')===(b.extra||[]).join(',');
  }
  /* 상점(shop.js) 연동: 캐릭터 해금 포함 */
  function keyOf(k,i,gender){
    if(k==='gender') return 'char:'+CHAR_IDS[i];
    return k==='look'?'look:'+gender+':'+i:k==='outfit'&&gender!=='student'?'outfit:'+gender+':'+i:k+':'+i; /* 서윤 옷은 예전 열쇠(outfit:1) 그대로 */
  }
  function owned(k){ return !window.KGShop || KGShop.owns(k); }
  function missing(){
    var out=[]; if(!draft) return out;
    var ck = 'char:'+draft.gender;
    if(!charMeta(draft.gender).free && !owned(ck)) out.push(ck);
    [['look',draft.look],['outfit',draft.outfit],['extra',(draft.extra||[])[0]]].forEach(function(p){
      if(p[1]===undefined) return;
      var k=keyOf(p[0],p[1],draft.gender);
      if(!owned(k)) out.push(k);
    });
    return out;
  }
  var asking=false;
  function totalXP(){ try{ return parseInt(localStorage.getItem('kg_all_v1.v1.xp')||'0', 10)||0; }catch(e){ return 0; } }
  function renderEditor() {
    var a=draft||read()||{version:2,gender:'student',look:0,outfit:0,extra:[]};
    var st=a.gender==='student';
    var tab=Math.max(0, Math.min(3, curTab));
    var items;
    if(tab===0) items=CHAR_LIST.map(function(c,i){ return ['gender',i,c.name,'ch:'+c.id]; });
    else if(tab===1) items=lookNames(a.gender).map(function(n,i){ return ['look',i,n,st?'sw:g0-'+i:'lk:'+i]; });
    else if(tab===2) items=outfitNames(a.gender).map(function(n,i){ return ['outfit',i,n,st?'sw:o-'+i:'of:'+i]; });
    else { items=[['extra',0,'소품 없음','∅']]; var al=accListFor(a.gender); for(var ai=0; ai<al.length; ai++) if(al[ai]) items.push(['extra',ai+1,al[ai].name,al[ai].ic]); }
    function mini(o){ return '<span class="kgav-mini" style="width:56px;height:56px" aria-hidden="true">'+art(o,'glad')+'</span>'; }
    var cards=items.filter(function(it){
      if(!onlyOwned) return true;
      if(it[0]==='extra'&&!it[1]) return true;
      var sk0=keyOf(it[0],it[0]==='extra'?it[1]-1:it[1],a.gender);
      return owned(sk0);
    }).map(function(it){
      var key=it[0], idx=it[1], name=it[2], vis=it[3], on=false;
      if(key==='gender') on=(a.gender===CHAR_IDS[idx]);
      else if(key==='look') on=(a.look===idx);
      else if(key==='outfit') on=(a.outfit===idx);
      else on=(idx===0 ? (a.extra||[]).length===0 : (a.extra||[])[0]===idx-1);
      var icon = vis.indexOf('ch:')===0
        ? '<span class="kgav-mini" style="width:48px;height:56px" aria-hidden="true">'+art({version:2,gender:vis.slice(3),look:vis.slice(3)===a.gender?a.look:0,outfit:vis.slice(3)===a.gender?a.outfit:0,extra:[]},'glad')+'</span>'
        : vis.indexOf('lk:')===0 ? mini({version:2,gender:a.gender,look:idx,outfit:a.outfit,extra:[]})
        : vis.indexOf('of:')===0 ? mini({version:2,gender:a.gender,look:a.look,outfit:idx,extra:[]})
        : vis.indexOf('sw:')===0
        ? '<i class="kgav-sw big kgav-sw-'+vis.slice(3)+'" aria-hidden="true"></i>'
        : '<span class="kgav-ic" aria-hidden="true">'+vis+'</span>';
      var free=(key==='extra'&&!idx)||(key==='gender'&&CHAR_LIST[idx].free);
      var sk=free?'':keyOf(key,key==='extra'?idx-1:idx,a.gender);
      var own=free||owned(sk), mv=key==='extra'&&(idx===7||idx===8)&&!isImg(a.gender)||key==='extra'&&idx===8&&isImg(a.gender);
      return '<button type="button" role="option" aria-selected="'+on+'" class="kgav-card'+(key==='look'||key==='outfit'?' clr':'')+(on?' on':'')+(own?'':' lock')+'" data-av-act="avatar-'+key+'" data-choice="'+idx+'">'+
        (on?'<span class="kgav-chk" aria-hidden="true">✓</span>':'')+(mv?'<span class="kgav-dot" role="img" aria-label="움직임 있음"></span>':'')+
        '<span class="kgav-thumb">'+icon+'</span><span class="kgav-name">'+name+'</span><span class="kgav-own">'+(own?(on||!window.KGShop?'':KGShop.hanger+' ')+'보유중':'💎 '+KGShop.price(sk))+'</span></button>';
    }).join('');
    var tabs='<div class="kgav-tabs" role="tablist" aria-label="꾸미기 종류">'+TABS.map(function(t,i){
      if(isAnimal(a.gender)) t=i===1?['털색',t[1]]:i===2?['목도리','🧣']:t;
      return '<button type="button" role="tab" data-av-act="avatar-tab" data-choice="'+i+'" aria-selected="'+(i===tab)+'"><span class="kgav-tic" aria-hidden="true">'+t[1]+'</span><span class="kgav-ttx">'+t[0]+'</span></button>';
    }).join('')+'</div>';
    var filter = '<div class="kgav-filter"><span>보유한 아이템만 보기</span><button type="button" role="switch" aria-checked="'+onlyOwned+'" aria-label="보유한 아이템만 보기" class="kgav-tog'+(onlyOwned?' on':'')+'" data-av-act="avatar-only"><i></i></button></div>';
    var same = sameAsSaved(), miss = missing(), sum = miss.reduce(function(n,k){ return n+(window.KGShop?KGShop.price(k):0); },0), bal = window.KGShop ? KGShop.sync().dia : 0, short = sum>bal;
    var ctaTx = same?'현재 모습':sum?(short?'다이아 '+(sum-bal)+'개 더 필요해요':'💎 '+sum+'에 사서 적용하기'):'이 모습으로 적용하기';
    var lvl = Math.floor(totalXP()/100)+1;
    var noUndo = hi<=0, noRedo = hi>=hist.length-1;
    return '<dialog class="kgav-dialog kgav-studio" aria-labelledby="kgav-title">'+
      '<div class="kgav-top"><button type="button" class="kgav-back" data-av-act="avatar-close" aria-label="닫기">‹</button><h2 id="kgav-title">꾸미기</h2><span class="kgav-lv" aria-label="학습 수준">Lv.<b>'+lvl+'</b></span>'+(window.KGShop?'<button type="button" class="kgav-shop" data-av-act="avatar-shop" aria-label="상점과 컬렉션 열기, 다이아 '+bal+'개">🛍 상점 · 💎 '+bal.toLocaleString('ko-KR')+'</button>':'')+'</div>'+
      '<div class="kgav-stage"><span class="kgav-beam" aria-hidden="true"></span><span class="kgav-floor" aria-hidden="true"></span>'+
        '<div class="kgav-rail" role="group" aria-label="되돌리기·무작위">'+
          '<button type="button" data-av-act="avatar-undo" aria-label="되돌리기"'+(noUndo?' disabled':'')+'>↶</button>'+
          '<button type="button" data-av-act="avatar-redo" aria-label="다시 하기"'+(noRedo?' disabled':'')+'>↷</button>'+
          '<button type="button" data-av-act="avatar-rand" aria-label="무작위로 꾸미기">⤨</button>'+
        '</div>'+
        '<div class="kgav-preview" role="img" aria-label="선택한 캐릭터 미리 보기">'+art(a,'glad')+'</div>'+
      '</div>'+
      tabs +
      '<div class="kgav-scroll" tabindex="-1">'+ filter +'<div class="kgav-grid'+(onlyOwned?' only':'')+'" role="listbox" aria-label="'+(tab===1?lookTitle(a.gender):tab===2?outfitTitle(a.gender):TABS[tab][0])+' 아이템">'+cards+'</div></div>'+
      '<div class="kgav-footer"><button type="button" class="kgav-apply" data-av-act="avatar-save"'+(same||short?' disabled':'')+'>'+ctaTx+'</button></div>'+(asking&&miss.length?KGShop.ask(miss,'av'):'')+'</dialog>';
  }
  function close() {
    var dialog = host && host.querySelector('dialog');
    if(dialog && dialog.open) dialog.close();
    if(host) host.hidden=true;
    if(opener && opener.isConnected) opener.focus({preventScroll:true});
    opener=null; draft=null; onSave=null;
  }
  function refresh(t) {
    if(!host || host.hidden) return;
    var dialog = host.querySelector('dialog');
    var top = dialog && dialog.scrollTop;
    var act=t && t.getAttribute('data-av-act'), choice=t && t.getAttribute('data-choice');
    if(dialog && dialog.open) dialog.close();
    host.classList.toggle('again',!!dialog);
    var sc=dialog&&dialog.querySelector('.kgav-scroll'), st=sc&&act!=='avatar-tab'?sc.scrollTop:0;
    host.innerHTML=renderEditor();
    dialog=host.querySelector('dialog');
    if(typeof dialog.showModal==='function') dialog.showModal(); else dialog.setAttribute('open','');
    dialog.addEventListener('cancel',function(ev){ev.preventDefault(); if(asking){asking=false; refresh();} else close();});
    if(act){
      var b=Array.prototype.find.call(dialog.querySelectorAll('button'),function(n){return n.getAttribute('data-av-act')===act&&n.getAttribute('data-choice')===choice;});
      if(b) b.focus({preventScroll:true});
    }
    if(top) dialog.scrollTop=top;
    if(st) dialog.querySelector('.kgav-scroll').scrollTop=st;
    if(asking){ var yb=dialog.querySelector('[data-av="ask-yes"]'); if(yb) yb.focus({preventScroll:true}); }
  }
  function open(cb) {
    opener=document.activeElement;
    onSave=typeof cb==='function'?cb:null;
    draft=read()||{version:2,gender:'student',look:0,outfit:0,extra:[]};
    hist=[snapDraft()]; hi=0; onlyOwned=false;
    if(!host){
      host=document.createElement('div'); host.id='kgav-root'; document.body.appendChild(host);
      host.addEventListener('click',function(ev){
        var q=ev.target.closest('[data-av]');
        if(q){ ev.preventDefault(); asking=false; if(q.getAttribute('data-av')==='ask-yes'){ if(KGShop.buy(missing())){ var okd=clean(draft), cb0=onSave; session=okd; putRaw(JSON.stringify(okd)); refresh(); KGShop.say('사서 적용했어요!'); if(cb0) cb0(); else if(window.render) render(); return; } KGShop.say('다이아가 부족해요.'); } refresh(); return; }
        var b=ev.target.closest('[data-av-act]');
        if(b) {ev.preventDefault(); handleAction(b.getAttribute('data-av-act'),b);}
      });
    }
    host.classList.remove('again'); host.innerHTML=''; asking=false; host.hidden=false; refresh();
  }
  function handleAction(act,t) {
    if(act==='avatar-open'){open(); return true;}
    if(!draft || !/^avatar-(close|save|shop|gender|look|outfit|extra|tab|undo|redo|rand|only)$/.test(act||'')) return false;
    var n=t&&t.dataset?Number(t.dataset.choice):NaN;
    if(act==='avatar-tab'){ if(bounded(n,4,-1)!==-1) curTab=n; refresh(t); return true; }
    if(act==='avatar-undo'){ if(hi>0){ hi--; applyHist(); refresh(t); } return true; }
    if(act==='avatar-redo'){ if(hi<hist.length-1){ hi++; applyHist(); refresh(t); } return true; }
    if(act==='avatar-rand'){
      draft.look=Math.floor(Math.random()*4);
      draft.outfit=Math.floor(Math.random()*4);
      var ex=extrasFor(draft.gender), rr=Math.floor(Math.random()*(ex.length+1));
      draft.extra=rr?[ex[rr-1]]:[];
      pushHist(); refresh(t); return true;
    }
    if(act==='avatar-only'){ onlyOwned=!onlyOwned; refresh(t); return true; }
    if(act==='avatar-close'){close();return true;}
    if(act==='avatar-shop'){KGShop.open('char');return true;}
    if(act==='avatar-save'&&missing().length){asking=true;refresh();return true;}
    if(act==='avatar-save') {
      session=clean(draft);
      putRaw(JSON.stringify(session));
      var cb=onSave; close(); if(cb)cb(); return true;
    }
    if(act==='avatar-gender'&&bounded(n,CHAR_LIST.length,-1)!==-1) {
      var cid = CHAR_IDS[n];
      if(draft.gender!==cid){ draft.gender=cid;
        if(draft.extra && draft.extra.length && extrasFor(cid).indexOf(draft.extra[0])<0) draft.extra=[];
        draft.look=0; draft.outfit=0; } /* 색 이름과 산 것이 캐릭터마다 다르므로 기본부터 */
    } else if(act==='avatar-look'&&bounded(n,4,-1)!==-1) draft.look=n;
    else if(act==='avatar-outfit'&&bounded(n,4,-1)!==-1) draft.outfit=n;
    else if(act==='avatar-extra'&&bounded(n,EXTRA_MAX+1,-1)!==-1&&(!n||extrasFor(draft.gender).indexOf(n-1)>=0)) draft.extra=n?[n-1]:[];
    pushHist(); refresh(t);return true;
  }
  function artHTML(mood){ var a=read(); return a? art(a, mood||'glad') : ''; }
  function thumbHTML(w,mood,who,h){
    var a=clean(who)||read()||{version:2,gender:'student',look:0,outfit:0,extra:[]};
    return '<span class="kgav-mini"'+(w?' style="width:'+w+'px;height:'+(h||w)+'px"':'')+' aria-hidden="true">'+art(a,mood||'glad')+'</span>';
  }
  function wear(a){ var c=clean(a); if(!c) return false; session=c; putRaw(JSON.stringify(c)); if(draft){ draft=clean(c); pushHist(); } return true; }
  window.V2Avatar={
    CHARS:CHAR_LIST, GEOM:geom, HAIR_PAL:HAIR_PAL, extrasFor:extrasFor, isImg:isImg, accFor:accListFor, lookNames:lookNames, outfitNames:outfitNames, lookTitle:lookTitle, outfitTitle:outfitTitle,
    thumbHTML:thumbHTML, wear:wear, isOpen:function(){return !!(host&&!host.hidden&&draft);},
    reload:function(){refresh();}, open:open, renderEditor:renderEditor, handleAction:handleAction,
    hasSaved:function(){return !!read();}, renderResult:renderResult, artHTML:artHTML, art:art
  };
}());
