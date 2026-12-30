(function () {
  'use strict';

  var KEY = 'kg_all_v1.v1.avatar.v1';
  /* v1.117: 캐릭터 13명 — 사람 8명(Nam 시트) + 동물 5마리. 새 11명·하준은 그림 한 장(표정 그림이 오면 바꿈) */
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
  var looks = Array(2).fill(LOOK_NAMES);
  var hairFilters = [
    ['', 'sepia(.48) saturate(1.25) brightness(.95)', 'saturate(.12) brightness(.76)', 'saturate(.56) hue-rotate(27deg) brightness(1.24)'],
    ['', 'sepia(.32) saturate(1.24) brightness(1.16)', 'saturate(.16) brightness(.72)', 'sepia(.42) saturate(.74) brightness(1.26)']
  ];
  /* 신규 6종 SVG 캐릭터 전용 머리색·눈색 팔레트 (모든 머리 파츠가 동일한 gradient/fill 공유 → 부분 미적용 0%) */
  var HAIR_PAL = [
    { top: '#4A3634', mid: '#3A2826', bot: '#2A1C1A', hi: '#785A56', eye: '#3B2C2A' },
    { top: '#8B5A2B', mid: '#6E421B', bot: '#4F2D12', hi: '#B9834E', eye: '#8C5A1B' },
    { top: '#4F5563', mid: '#3A3F4B', bot: '#272B35', hi: '#7F879A', eye: '#4F5B70' },
    { top: '#A99B87', mid: '#8C7E6A', bot: '#6D6150', hi: '#CFC3B0', eye: '#6D7A4F' }
  ];
  var OUTFIT_PAL = [
    ['#638477', '#769386', '#4C6D64'],
    ['#445976', '#5E7190', '#344963'],
    ['#77937D', '#8EA792', '#5B7867'],
    ['#A3866E', '#B69A80', '#866A55']
  ];
  var outfits = ['기본색', '네이비', '세이지', '따뜻한 베이지'];
  var accessories = ['둥근 안경','사각 안경','둥근 반투명 선글라스','사각 반투명 선글라스','둥근 검정 선글라스','사각 검정 선글라스','반짝이 안경','별가루']; /* 6·7은 움직이는 소품(초록 점) */

  /* M120: 캐릭터별 전용 액세서리 카탈로그 및 1:1 썸네일/SVG 렌더링 */
  var CHAR_ACCESSORIES = {
    student: [
      { name: '둥근 안경', ic: '👓', kind: 'g-0' },
      { name: '사각 안경', ic: '🤓', kind: 'g-1' },
      { name: '둥근 반투명 선글라스', ic: '🕶', kind: 'g-2' },
      { name: '사각 반투명 선글라스', ic: '🕶', kind: 'g-3' },
      { name: '둥근 검정 선글라스', ic: '🕶', kind: 'g-4' },
      { name: '사각 검정 선글라스', ic: '🕶', kind: 'g-5' },
      { name: '반짝이 안경', ic: '✨', kind: 'g-6' },
      { name: '별가루', ic: '🌟', kind: 'g-7' }
    ]
  };
  /* 그림 캐릭터 소품: 번호(extra 칸)는 상점 이름과 같게 — 0 둥근 안경, 4 둥근 검정 선글라스, 7 별가루, 8 별 머리핀, 9 꽃 머리핀 */
  var IMG_ACC = [];
  IMG_ACC[0] = { name: '둥근 안경', ic: '👓', kind: 'i-glass' };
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


  /* 캐릭터별 소품 좌표 (서윤은 예전 그림 위에, 나머지는 280×280 그림 위에) */
  var geom = {
    student: {
      w:251, h:300, cx:145, lx:109, rx:171, ey:140, lensW:21, lensH:17, hatX:123, earY:158, ex1:71, ex2:196,
      iris:[[109,143],[171,137]],
      /* 머리 전체(앞머리·옆머리·뒷머리 하단까지 확장, 구멍 제거) */
      hair:'M0 0H251V212H186L180 198Q208 176 208 144Q212 104 166 56Q162 96 122 120L84 116L76 144Q60 142 58 156Q54 180 90 186L98 202L74 214H0Z',
      cloth:'M0 216L77 205L111 207L125 222L140 226L158 222L165 211L190 207L251 222V300H0Z',
      clothing:['','hue-rotate(203deg) saturate(.66) brightness(.82)','hue-rotate(100deg) saturate(.55) brightness(1.12)','sepia(.50) saturate(.78) brightness(1.30)']
    },
    /* v1.117 그림 캐릭터(280×280 얼굴 그림). eye = 두 눈 가운데, pin = 왼쪽 별핀·오른쪽 꽃핀 자리 */
    hajun:   { style:'img', src:'img/poses/hajun_talk_face.webp', eye:[[105,138],[170,138]], pin:[[64,96],[196,92]] },
    tman:    { style:'img', src:CH_DIR+'tman_face.webp',     eye:[[108,128],[162,128]], pin:[[68,92],[192,90]], ownGlasses:true },
    twoman:  { style:'img', src:CH_DIR+'twoman_face.webp',   eye:[[108,135],[160,135]], pin:[[70,98],[190,96]] },
    dad:     { style:'img', src:CH_DIR+'dad_face.webp',      eye:[[108,125],[168,125]], pin:[[68,86],[196,84]] },
    mom:     { style:'img', src:CH_DIR+'mom_face.webp',      eye:[[113,133],[175,133]], pin:[[72,94],[196,90]] },
    gpa:     { style:'img', src:CH_DIR+'gpa_face.webp',      eye:[[105,110],[162,110]], pin:[[66,74],[196,72]] },
    gma:     { style:'img', src:CH_DIR+'gma_face.webp',      eye:[[112,122],[170,122]], pin:[[60,92],[206,88]] },
    panda:   { style:'img', src:CH_DIR+'panda_face.webp',    eye:[[85,128],[165,128]],  pin:[[52,78],[200,76]], animal:true },
    squirrel:{ style:'img', src:CH_DIR+'squirrel_face.webp', eye:[[57,133],[115,133]],  pin:[[34,72],[150,66]], animal:true },
    dog:     { style:'img', src:CH_DIR+'dog_face.webp',      eye:[[82,123],[137,123]],  pin:[[62,48],[158,44]], animal:true },
    cat:     { style:'img', src:CH_DIR+'cat_face.webp',      eye:[[98,125],[175,125]],  pin:[[76,72],[198,72]], animal:true },
    quokka:  { style:'img', src:CH_DIR+'quokka_face.webp',   eye:[[85,128],[162,128]],  pin:[[60,62],[186,60]], animal:true }
  };

  Object.keys(geom).forEach(function(k){ var g = geom[k]; if(g.style !== 'img') return;
    g.w = 280; g.h = 280; g.lx = g.eye[0][0]; g.rx = g.eye[1][0]; g.ey = Math.round((g.eye[0][1] + g.eye[1][1]) / 2); g.hatX = Math.round((g.lx + g.rx) / 2); });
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
    var img=isImg(gender);
    return {version:2,gender:gender,look:img?0:bounded(a.look,4,0),outfit:img?0:bounded(a.outfit,4,0),extra:extras};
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

  function artLayer(a, g, id, base) {
    var hairFilter = hairFilters[a.gender === 'student' ? 0 : 1][a.look];
    var colors = OUTFIT_PAL;
    var c = colors[a.outfit], hoodie = '';
    if(a.gender === 'hajun'){
      var outline='M8 281Q12 250 40 231Q61 217 82 208L88 198Q94 198 96 210L99 216Q118 231 142 213L148 199Q153 196 158 205L162 210Q186 221 204 238Q219 255 224 282Q193 296 120 296Q50 296 8 281Z';
      hoodie='<defs><clipPath id="'+id+'hood"><path d="'+outline+'"/></clipPath><pattern id="'+id+'hoodgrain" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 1l1 1m3 1 1 1M2 5h1" stroke="#fff9dd" stroke-width=".6" opacity=".15"/><path d="M6 1h1M1 3h1" stroke="#41342f" stroke-width=".6" opacity=".14"/></pattern></defs>'+
        '<g clip-path="url(#'+id+'hood)"><path d="'+outline+'" fill="'+c[0]+'"/>'+
        '<path d="'+outline+'" fill="url(#'+id+'hoodgrain)"/>'+
        '<path d="M80 214Q77 228 90 245Q106 251 120 263Q138 247 151 244Q161 231 161 213L151 200Q150 208 143 215Q118 236 98 219Q92 215 91 202Z" fill="'+c[1]+'" stroke="'+c[2]+'" stroke-width="2.1" stroke-linejoin="round"/>'+
        '<path d="M93 229Q108 240 120 250Q135 241 148 227M54 241q-10 15-11 43m131-43q10 17 12 44" fill="none" stroke="'+c[2]+'" stroke-width="1.7" stroke-linecap="round" opacity=".75"/>'+
        '<path d="M103 244q1 16-3 28m36-28q-1 17 3 28" fill="none" stroke="#e7dec8" stroke-width="2.5" stroke-linecap="round"/>'+
        '<path d="m100 272-.5 3m39.5-3 .5 3M87 288 99 278h42l12 10" fill="none" stroke="'+c[2]+'" stroke-width="1.7"/></g>'+
        '<path d="'+outline+'" fill="none" stroke="#5d5252" stroke-width="1.6" stroke-linejoin="round"/>';
    }
    var eye=['','#f3b46f','#acbadf','#b9c885'][a.look];
    var irises=eye?g.iris.map(function(pt){
      return '<ellipse cx="'+pt[0]+'" cy="'+pt[1]+'" rx="5.8" ry="7.7" fill="'+eye+'" fill-opacity=".28" style="mix-blend-mode:screen"/>';
    }).join(''):'';
    var headOnly = a.gender==='hajun' ? '<clipPath id="'+id+'head"><path d="M0 0H229V194H144Q141 197 141 207L143 213Q119 226 99 216L98 207Q98 198 94 194H0Z"/></clipPath>' : '';
    var hairLayer = '';
    if (hairFilter) {
      /* 전체 머리 영역에 단일 클립 + 명시적 크기 filter 적용 (부분 미적용 버그 방지) */
      hairLayer = '<g data-hair="1" clip-path="url(#'+id+'h)"><use href="#'+id+'b" style="filter:'+hairFilter+'"/></g>';
    }
    return '<defs><g id="'+id+'b">'+base+'</g><clipPath id="'+id+'h"><path clip-rule="evenodd" d="'+g.hair+'"/></clipPath><clipPath id="'+id+'c"><path d="'+g.cloth+'"/></clipPath>'+headOnly+'</defs><use href="#'+id+'b"'+(headOnly?' clip-path="url(#'+id+'head)"':'')+'/>'+
      hairLayer+
      irises+(a.gender==='hajun'?hoodie:a.outfit?'<g clip-path="url(#'+id+'c)"><use href="#'+id+'b" style="filter:'+g.clothing[a.outfit]+'"/></g>':'');
  }

  function star(x,y,s){ var q=s*.22; return 'M'+x+' '+(y-s)+'L'+(x+q)+' '+(y-q)+'L'+(x+s)+' '+y+'L'+(x+q)+' '+(y+q)+'L'+x+' '+(y+s)+'L'+(x-q)+' '+(y+q)+'L'+(x-s)+' '+y+'L'+(x-q)+' '+(y-q)+'Z'; }
  function stardust(a,g){
    var hx=g.hatX; return '<g fill="#FFC53D" stroke="#E0A100" stroke-width="1.2">'+[[hx-82,44,13],[hx+70,30,15],[hx-50,18,9],[hx+90,74,9],[hx-96,92,8]].map(function(p){return '<path class="kgav-st" d="'+star(Math.max(16,Math.min(g.w-16,p[0])),p[1],p[2])+'"/>';}).join('')+'</g>';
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
  function eyewear(a,g,id) {
    if(!a.extra.length) return '';
    var pin=hairpinSVG(extraKind(a)); if(pin) return pin;
    var n=a.extra[0], glint=n===6; if(n===7) return stardust(a,g); if(glint) n=0;
    var square=n%2===1, tint=Math.floor(n/2);
    var l=g.lx, r=g.rx, y=g.ey, w=g.lensW||21, h=square?(g.lensH||16)-1:(g.lensH||17)+1;
    var color=tint===0?'#52444c':'#34303e';
    function lens(x,y) {
      return square?'<rect x="'+(x-w)+'" y="'+(y-h)+'" width="'+(2*w)+'" height="'+(2*h)+'" rx="8"/>':
        '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"/>';
    }
    var shine=tint===2?'<defs><linearGradient id="'+id+'lens" x1="0%" y1="0%" x2="25%" y2="100%"><stop stop-color="#32313b"/><stop offset=".52" stop-color="#16151c"/><stop offset="1" stop-color="#08080d"/></linearGradient></defs>':'';
    return '<g class="kgav-eyewear" data-char="'+a.gender+'" data-lens="'+tint+'" stroke-linecap="round" stroke-linejoin="round">'+shine+
      '<g fill="none" stroke="'+color+'" stroke-width="3.6"><path d="M'+(l+w)+' '+(y-4)+'Q'+((l+r)/2)+' '+(y-8)+' '+(r-w)+' '+(y-4)+' M'+(l-w)+' '+(y-4)+'l-9-3 M'+(r+w)+' '+(y-4)+'l8-3"/></g>'+
      '<g fill="'+(tint===2?'url(#'+id+'lens)':tint===1?'#423c55':'#fff')+'" fill-opacity="'+(tint===2?'1':tint===1?'.31':'.04')+'" stroke="'+color+'" stroke-width="3.6">'+lens(l,y)+lens(r,y)+'</g>'+
      (glint?'<g class="kgav-gl" fill="none" stroke="#fff" stroke-width="4"><path d="M'+(l-7)+' '+(y+8)+'l12-17M'+(r-7)+' '+(y+8)+'l12-17"/></g><path fill="#FFC53D" class="kgav-st" d="'+star(r+w-1,y-h+1,9)+'"/>':'')+
      (tint?'<path class="kgav-right-glint" d="M'+(l+7)+' '+(y-10)+'q5 1 8 5 M'+(r+7)+' '+(y-10)+'q5 1 8 5" fill="none" stroke="#e3e1ee" opacity="'+(tint===2?'.55':'.37')+'" stroke-width="2.3"/>':'')+'</g>';
  }

  /* v1.117: 그림 캐릭터 — 얼굴 그림 한 장 + 우리가 그린 소품(안경·선글라스·별핀·꽃핀) + 땀·눈물 */
  var OL = '#4a3630';
  function imgAccSVG(a, g, id){
    if(!a.extra || !a.extra.length) return '';
    var n = a.extra[0], it = accListFor(a.gender)[n];
    if(!it) return '';
    var L = g.eye[0], R = g.eye[1], lx = L[0], ly = L[1], rx = R[0], ry = R[1], k = it.kind;
    var sc = Math.max(.8, Math.min(1.25, (rx - lx) / 60)), r = Math.round(19 * sc);
    if(k === 'i-glass'){
      return '<g class="kgav-eyewear kgav-iacc" data-kind="i-glass"><g fill="none" stroke="' + OL + '" stroke-width="3" stroke-linecap="round">' +
        '<circle cx="' + lx + '" cy="' + ly + '" r="' + r + '" fill="#fff" fill-opacity=".14"/><circle cx="' + rx + '" cy="' + ry + '" r="' + r + '" fill="#fff" fill-opacity=".14"/>' +
        '<path d="M' + (lx + r) + ' ' + (ly - 2) + 'Q' + ((lx + rx) / 2) + ' ' + (ly - 9) + ' ' + (rx - r) + ' ' + (ry - 2) + '"/>' +
        (g.animal ? '' : '<path d="M' + (lx - r) + ' ' + (ly - 3) + 'L' + (lx - r - 14) + ' ' + (ly - 6) + 'M' + (rx + r) + ' ' + (ry - 3) + 'L' + (rx + r + 14) + ' ' + (ry - 6) + '"/>') + '</g>' +
        '<path d="M' + (lx - 9) + ' ' + (ly - 9) + 'l6 -4M' + (rx - 9) + ' ' + (ry - 9) + 'l6 -4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g>';
    }
    if(k === 'i-sun'){
      var w = Math.round(21 * sc);
      var lens = function(x, y){ return '<path d="M' + (x - w) + ' ' + (y - 9) + 'Q' + x + ' ' + (y - 13) + ' ' + (x + w) + ' ' + (y - 9) + 'Q' + (x + w - 1) + ' ' + (y + 13) + ' ' + x + ' ' + (y + 14) + 'Q' + (x - w + 1) + ' ' + (y + 13) + ' ' + (x - w) + ' ' + (y - 9) + 'Z" fill="url(#' + id + 'sg)" stroke="' + OL + '" stroke-width="2.6"/>'; };
      return '<g class="kgav-eyewear kgav-iacc" data-kind="i-sun"><defs><linearGradient id="' + id + 'sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3640"/><stop offset="1" stop-color="#6c6270"/></linearGradient></defs>' +
        lens(lx, ly) + lens(rx, ry) + '<path d="M' + (lx + w) + ' ' + (ly - 7) + 'Q' + ((lx + rx) / 2) + ' ' + (ly - 12) + ' ' + (rx - w) + ' ' + (ry - 7) + '" fill="none" stroke="' + OL + '" stroke-width="2.6"/>' +
        '<path d="M' + (lx - 12) + ' ' + (ly - 5) + 'l8 -3M' + (rx - 12) + ' ' + (ry - 5) + 'l8 -3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></g>';
    }
    if(k === 'i-star'){
      var x = g.pin[0][0], y = g.pin[0][1], pts = [];
      for(var i = 0; i < 10; i++){ var an = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? 7 : 16; pts.push((x + Math.cos(an) * rr).toFixed(1) + ',' + (y + Math.sin(an) * rr).toFixed(1)); }
      return '<g class="kgav-hairpin kgav-iacc" data-kind="i-star"><defs><radialGradient id="' + id + 'st" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe89a"/><stop offset="1" stop-color="#e9b43c"/></radialGradient></defs><polygon points="' + pts.join(' ') + '" fill="url(#' + id + 'st)" stroke="#9a6a2a" stroke-width="2" stroke-linejoin="round"/></g>';
    }
    if(k === 'i-flower'){
      var fx = g.pin[1][0], fy = g.pin[1][1], pe = '';
      for(var j = 0; j < 5; j++){ var b = j * 72, px = (fx + Math.cos(b * Math.PI / 180) * 9).toFixed(1), py = (fy + Math.sin(b * Math.PI / 180) * 9).toFixed(1); pe += '<ellipse cx="' + px + '" cy="' + py + '" rx="7.5" ry="6" transform="rotate(' + b + ' ' + px + ' ' + py + ')"/>'; }
      return '<g class="kgav-hairpin kgav-iacc" data-kind="i-flower"><g fill="#f6b6c8" stroke="#a5546a" stroke-width="1.8">' + pe + '</g><circle cx="' + fx + '" cy="' + fy + '" r="5" fill="#ffd970" stroke="#a5546a" stroke-width="1.6"/></g>';
    }
    if(k === 'g-7') return stardust(a, g);
    return '';
  }
  function drawImgChar(a, g, id, mood){
    var drop = '<path d="M0 1c2 5 5 8 5 12a5 5 0 0 1-10 0c0-4 3-7 5-12Z" fill="#72bdea" stroke="#4e91c7" stroke-width="1"/>';
    function dl(x, y, kind){ return '<g transform="translate(' + x + ' ' + y + ')"><g class="score-drop score-' + kind + '">' + drop + '</g></g>'; }
    var fx = '';
    if(mood === 'sad') fx = dl(g.eye[0][0] - 4, g.eye[0][1] + 14, 'tear') + dl(g.eye[1][0] + 4, g.eye[1][1] + 14, 'tear-late');
    else if(mood === 'plain' || mood === 'down') fx = dl(Math.min(262, g.eye[1][0] + 34), g.eye[1][1] - 16, 'sweat');
    return '<svg class="pose-art kgav-img" data-char="' + a.gender + '" viewBox="0 0 280 280" width="280" height="280" aria-hidden="true">' +
      '<image href="' + g.src + (window.MG_VER || '') + '" width="280" height="280"/>' + imgAccSVG(a, g, id) + fx + '</svg>';
  }
  function art(a,p) {
    var g=geom[a.gender] || geom.student, id='kgav'+(++serial);
    if (g.style === 'img') return drawImgChar(a, g, id, p || 'glad');
    if (typeof poseSVG !== 'function') return '';
    return poseSVG(a.gender,p,id).replace(/<image\b[^>]*\/>/,function(base){return artLayer(a,g,id,base);})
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
    return k==='look'?'look:'+gender+':'+i:k+':'+i;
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
    var g=a.gender==='hajun'?1:0;
    var tab=Math.max(0, Math.min(3, curTab));
    var items;
    if(tab===0) items=CHAR_LIST.map(function(c,i){ return ['gender',i,c.name,'ch:'+c.id]; });
    else if(tab===1) items=looks[g].map(function(n,i){ return ['look',i,n,'sw:g'+g+'-'+i]; });
    else if(tab===2) items=outfits.map(function(n,i){ return ['outfit',i,n,'sw:o-'+i]; });
    else { items=[['extra',0,'소품 없음','∅']]; var al=accListFor(a.gender); for(var ai=0; ai<al.length; ai++) if(al[ai]) items.push(['extra',ai+1,al[ai].name,al[ai].ic]); }
    if(isImg(a.gender) && (tab===1 || tab===2)) items=items.slice(0,1); /* 그림 캐릭터는 머리색·옷 바꾸기 없음 */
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
        ? '<span class="kgav-mini" style="width:48px;height:56px" aria-hidden="true">'+art({version:2,gender:vis.slice(3),look:a.look,outfit:a.outfit,extra:[]},'glad')+'</span>'
        : vis.indexOf('sw:')===0
        ? '<i class="kgav-sw big kgav-sw-'+vis.slice(3)+'" aria-hidden="true"></i>'
        : '<span class="kgav-ic" aria-hidden="true">'+vis+'</span>';
      var free=(key==='extra'&&!idx)||(key==='gender'&&CHAR_LIST[idx].free);
      var sk=free?'':keyOf(key,key==='extra'?idx-1:idx,a.gender);
      var own=free||owned(sk), mv=key==='extra'&&(idx===7||idx===8)&&!isImg(a.gender)||key==='extra'&&idx===8&&isImg(a.gender);
      return '<button type="button" role="option" aria-selected="'+on+'" class="kgav-card'+(on?' on':'')+(own?'':' lock')+'" data-av-act="avatar-'+key+'" data-choice="'+idx+'">'+
        (on?'<span class="kgav-chk" aria-hidden="true">✓</span>':'')+(mv?'<span class="kgav-dot" role="img" aria-label="움직임 있음"></span>':'')+
        '<span class="kgav-thumb">'+icon+'</span><span class="kgav-name">'+name+'</span><span class="kgav-own">'+(own?(on||!window.KGShop?'':KGShop.hanger+' ')+'보유중':'💎 '+KGShop.price(sk))+'</span></button>';
    }).join('');
    var tabs='<div class="kgav-tabs" role="tablist" aria-label="꾸미기 종류">'+TABS.map(function(t,i){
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
      '<div class="kgav-scroll" tabindex="-1">'+ filter +'<div class="kgav-grid'+(onlyOwned?' only':'')+'" role="listbox" aria-label="'+TABS[tab][0]+' 아이템">'+cards+'</div></div>'+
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
      if(isImg(draft.gender)){ draft.look=0; draft.outfit=0; }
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
        if(isImg(cid)){ draft.look=0; draft.outfit=0; } }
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
    CHARS:CHAR_LIST, GEOM:geom, HAIR_PAL:HAIR_PAL, extrasFor:extrasFor, isImg:isImg, accFor:accListFor,
    thumbHTML:thumbHTML, wear:wear, isOpen:function(){return !!(host&&!host.hidden&&draft);},
    reload:function(){refresh();}, open:open, renderEditor:renderEditor, handleAction:handleAction,
    hasSaved:function(){return !!read();}, renderResult:renderResult, artHTML:artHTML, art:art
  };
}());
