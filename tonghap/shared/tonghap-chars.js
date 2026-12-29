/* 통합앱 12종 캐릭터 및 캐릭터별 전용 액세서리(개별 좌표 SVG 오버레이) 시스템
 * - 공용 저장 키:
 *   - kg_all_v1.char.selected    (기본값: 'panda')
 *   - kg_all_v1.char.accessories ({ [charId]: { head?, eye?, neck?, prop?, pin? } })
 */
(function (global) {
  'use strict';

  var NS = 'kg_all_v1.';
  var KEY_SELECTED = NS + 'char.selected';
  var KEY_ACC = NS + 'char.accessories';
  var DEFAULT_CHAR = 'panda';

  /* 각 캐릭터 실루엣 실측 좌표(0..100 기준) 포함 카탈로그 */
  var CATALOG = [
    /* 사람 7종 */
    { id: 'boy_hoodie',     group: 'human',  name: '남학생',      sub: '후드',          file: 'boy_hoodie.webp',     cx: 49, topY: 14, eyeY: 50, neckY: 78, pinX: 66, pinY: 28, propX: 78, propY: 82 },
    { id: 'man_glasses',    group: 'human',  name: '안경 청년',   sub: '조끼',          file: 'man_glasses.webp',    cx: 49, topY: 14, eyeY: 50, neckY: 77, pinX: 66, pinY: 28, propX: 78, propY: 82 },
    { id: 'woman_ponytail', group: 'human',  name: '묶은 머리',   sub: '가디건',        file: 'woman_ponytail.webp', cx: 50, topY: 14, eyeY: 50, neckY: 77, pinX: 66, pinY: 29, propX: 78, propY: 82 },
    { id: 'man_olive',      group: 'human',  name: '중년 남성',   sub: '올리브 니트',   file: 'man_olive.webp',      cx: 48, topY: 14, eyeY: 50, neckY: 77, pinX: 65, pinY: 28, propX: 77, propY: 82 },
    { id: 'woman_bob',      group: 'human',  name: '단발 여성',   sub: '핑크 니트',     file: 'woman_bob.webp',      cx: 50, topY: 14, eyeY: 51, neckY: 77, pinX: 67, pinY: 31, propX: 78, propY: 83 },
    { id: 'grandpa',        group: 'human',  name: '할아버지',    sub: '클래식 조끼',   file: 'grandpa.webp',        cx: 48, topY: 14, eyeY: 51, neckY: 78, pinX: 65, pinY: 29, propX: 77, propY: 83 },
    { id: 'grandma',        group: 'human',  name: '할머니',      sub: '따뜻한 가디건', file: 'grandma.webp',        cx: 49, topY: 14, eyeY: 51, neckY: 78, pinX: 67, pinY: 30, propX: 79, propY: 83 },
    /* 동물 5종 */
    { id: 'panda',          group: 'animal', name: '팬더',        sub: '기본 마스코트', file: 'panda.webp',          cx: 50, topY: 14, eyeY: 48, neckY: 74, pinX: 68, pinY: 27, propX: 79, propY: 80 },
    { id: 'dog',            group: 'animal', name: '강아지',      sub: '말티푸',        file: 'dog.webp',            cx: 50, topY: 14, eyeY: 48, neckY: 75, pinX: 68, pinY: 27, propX: 80, propY: 80 },
    { id: 'cat',            group: 'animal', name: '고양이',      sub: '삼색이',        file: 'cat.webp',            cx: 50, topY: 14, eyeY: 50, neckY: 76, pinX: 67, pinY: 29, propX: 79, propY: 82 },
    { id: 'quokka',         group: 'animal', name: '쿼카',        sub: '미소 여행자',   file: 'quokka.webp',         cx: 50, topY: 14, eyeY: 49, neckY: 76, pinX: 67, pinY: 27, propX: 79, propY: 82 },
    { id: 'mole',           group: 'animal', name: '두더지',      sub: '꼬마 탐험가',   file: 'mole.webp',           cx: 50, topY: 14, eyeY: 49, neckY: 73, pinX: 65, pinY: 27, propX: 79, propY: 79 }
  ];

  var BY_ID = {};
  CATALOG.forEach(function (c) { BY_ID[c.id] = c; });

  /* SVG 공통 파츠 빌더 (캐릭터 좌표계 0..100에 맞춰 개별 배치) */
  function at(x, y, s, inner) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + inner + '</g>';
  }

  /* 캐릭터 12종별 전용 액세서리 세트 (총 50종, 각 캐릭터 특성에 맞춘 콘셉트 & 좌표 정렬) */
  var ACCESSORIES = {
    boy_hoodie: [
      { id: 'cap',        slot: 'head', name: '캡모자',        icon: '🧢', svg: function (c) { return at(c.cx, c.topY + 6, 1.05, '<path d="M-24 2 Q-22 -14 0 -14 Q22 -14 24 2 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.8"/><path d="M-2 2 L28 3 Q26 8 -2 6 Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.5"/><circle cx="0" cy="-14" r="2.2" fill="#93c5fd"/>'); } },
      { id: 'headphones', slot: 'head', name: '무선 헤드폰',   icon: '🎧', svg: function (c) { return at(c.cx, c.eyeY - 12, 1.04, '<path d="M-26 6 Q-26 -24 0 -24 Q26 -24 26 6" fill="none" stroke="#1e293b" stroke-width="4.2" stroke-linecap="round"/><rect x="-30" y="2" width="9" height="16" rx="4" fill="#38bdf8" stroke="#0f172a" stroke-width="1.6"/><rect x="21" y="2" width="9" height="16" rx="4" fill="#38bdf8" stroke="#0f172a" stroke-width="1.6"/>'); } },
      { id: 'soccer',     slot: 'prop', name: '축구공 배지',   icon: '⚽', svg: function (c) { return at(c.cx + 14, c.neckY + 9, 0.9, '<circle cx="0" cy="0" r="8" fill="#fff" stroke="#1e293b" stroke-width="1.5"/><polygon points="0,-3.5 3.3,-1.1 2,2.8 -2,2.8 -3.3,-1.1" fill="#1e293b"/>'); } },
      { id: 'backpack',   slot: 'neck', name: '백팩 스트랩',   icon: '🎒', svg: function (c) { return at(c.cx, c.neckY + 12, 1.0, '<path d="M-20 -6 L-15 16" stroke="#f97316" stroke-width="5.2" stroke-linecap="round"/><path d="M20 -6 L15 16" stroke="#f97316" stroke-width="5.2" stroke-linecap="round"/><rect x="-17" y="4" width="4" height="3" rx="1" fill="#fbbf24"/><rect x="13" y="4" width="4" height="3" rx="1" fill="#fbbf24"/>'); } }
    ],
    man_glasses: [
      { id: 'browline', slot: 'eye',  name: '하금테 안경',   icon: '👓', svg: function (c) { return at(c.cx, c.eyeY, 1.0, '<path d="M-19 -4 Q-10 -8 -2 -3 M2 -3 Q10 -8 19 -4" stroke="#111827" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="-18" y="-4" width="14" height="9" rx="3.5" fill="rgba(255,255,255,0.12)" stroke="#374151" stroke-width="1.3"/><rect x="4" y="-4" width="14" height="9" rx="3.5" fill="rgba(255,255,255,0.12)" stroke="#374151" stroke-width="1.3"/><line x1="-4" y1="0" x2="4" y2="0" stroke="#111827" stroke-width="1.6"/>'); } },
      { id: 'bowtie',   slot: 'neck', name: '나비넥타이',    icon: '🎀', svg: function (c) { return at(c.cx, c.neckY + 1, 0.92, '<polygon points="-11,-5 0,0 -11,5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2"/><polygon points="11,-5 0,0 11,5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2"/><circle cx="0" cy="0" r="3" fill="#b91c1c"/>'); } },
      { id: 'pen',      slot: 'pin',  name: '만년필 포켓',   icon: '🖋️', svg: function (c) { return at(c.cx + 12, c.neckY + 10, 0.9, '<rect x="-6" y="0" width="12" height="10" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.1"/><rect x="-1.5" y="-9" width="3" height="12" rx="1" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="0.9"/><circle cx="0" cy="-9" r="1.5" fill="#fbbf24"/>'); } },
      { id: 'book',     slot: 'prop', name: '미니 책 소품',  icon: '📘', svg: function (c) { return at(c.propX, c.propY, 0.95, '<rect x="-9" y="-11" width="18" height="22" rx="2.5" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.5"/><rect x="-6" y="-8" width="12" height="4" rx="1" fill="#dbeafe"/><line x1="-5" y1="0" x2="5" y2="0" stroke="#bfdbfe" stroke-width="1.4"/><line x1="-5" y1="4" x2="3" y2="4" stroke="#bfdbfe" stroke-width="1.4"/>'); } }
    ],
    woman_ponytail: [
      { id: 'pearl_pin',        slot: 'pin',  name: '진주 머리핀',   icon: '✨', svg: function (c) { return at(c.pinX - 3, c.pinY + 1, 0.95, '<line x1="-7" y1="-2" x2="7" y2="2" stroke="#d97706" stroke-width="2" stroke-linecap="round"/><circle cx="-4" cy="-1" r="2.7" fill="#fff" stroke="#cbd5e1" stroke-width="0.8"/><circle cx="1" cy="0.3" r="3" fill="#fff" stroke="#cbd5e1" stroke-width="0.8"/><circle cx="6" cy="1.7" r="2.4" fill="#fff" stroke="#cbd5e1" stroke-width="0.8"/>'); } },
      { id: 'ribbon_scrunchie', slot: 'head', name: '리본 스크런치', icon: '🎀', svg: function (c) { return at(c.cx + 15, c.topY + 45, 0.9, '<path d="M0 0 Q-10 -8 -14 0 Q-10 8 0 0 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.2"/><path d="M0 0 Q10 -8 14 0 Q10 8 0 0 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.2"/><circle cx="0" cy="0" r="3.2" fill="#fbcfe8" stroke="#be185d" stroke-width="1.1"/>'); } },
      { id: 'flower_brooch',    slot: 'neck', name: '꽃 브로치',     icon: '🌸', svg: function (c) { return at(c.cx - 12, c.neckY + 9, 0.85, '<circle cx="0" cy="-5" r="4" fill="#fda4af"/><circle cx="5" cy="0" r="4" fill="#fda4af"/><circle cx="0" cy="5" r="4" fill="#fda4af"/><circle cx="-5" cy="0" r="4" fill="#fda4af"/><circle cx="0" cy="0" r="3" fill="#fef08a"/>'); } },
      { id: 'teacup',           slot: 'prop', name: '작은 찻잔',     icon: '☕', svg: function (c) { return at(c.propX, c.propY + 2, 0.95, '<path d="M-8 -5 H8 V2 Q8 9 0 9 Q-8 9 -8 2 Z" fill="#fff" stroke="#64748b" stroke-width="1.4"/><path d="M8 -3 Q13 -3 13 1 Q13 5 8 5" fill="none" stroke="#64748b" stroke-width="1.4"/><path d="M-3 -8 Q-4 -12 -2 -14 M2 -8 Q1 -12 3 -14" fill="none" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>'); } }
    ],
    man_olive: [
      { id: 'sunglasses', slot: 'eye',  name: '선글라스',      icon: '🕶️', svg: function (c) { return at(c.cx, c.eyeY, 1.0, '<rect x="-19" y="-5" width="15" height="9" rx="3" fill="#0f172a" stroke="#020617" stroke-width="1.4"/><rect x="4" y="-5" width="15" height="9" rx="3" fill="#0f172a" stroke="#020617" stroke-width="1.4"/><line x1="-4" y1="-2" x2="4" y2="-2" stroke="#0f172a" stroke-width="2"/><line x1="-15" y1="-2" x2="-10" y2="2" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>'); } },
      { id: 'camp_hat',   slot: 'head', name: '캠핑 모자',     icon: '👒', svg: function (c) { return at(c.cx, c.topY + 5, 1.05, '<ellipse cx="0" cy="4" rx="30" ry="6.5" fill="#6b705c" stroke="#3f4238" stroke-width="1.6"/><path d="M-19 3 Q-17 -13 0 -13 Q17 -13 19 3 Z" fill="#a5a58d" stroke="#3f4238" stroke-width="1.6"/><rect x="-19" y="-1" width="38" height="3.5" fill="#cb997e"/>'); } },
      { id: 'scarf',      slot: 'neck', name: '스카프',        icon: '🧣', svg: function (c) { return at(c.cx, c.neckY + 4, 1.0, '<path d="M-18 -2 Q0 7 18 -2 L20 6 Q0 15 -20 6 Z" fill="#d97706" stroke="#92400e" stroke-width="1.4"/><path d="M6 6 L10 20 L18 19 L14 5 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.3"/>'); } },
      { id: 'mug',        slot: 'prop', name: '머그 소품',     icon: '☕', svg: function (c) { return at(c.propX, c.propY, 0.95, '<rect x="-8" y="-8" width="16" height="17" rx="3" fill="#475569" stroke="#1e293b" stroke-width="1.4"/><path d="M8 -4 Q14 -4 14 1 Q14 6 8 6" fill="none" stroke="#1e293b" stroke-width="1.6"/><line x1="-5" y1="-3" x2="5" y2="-3" stroke="#94a3b8" stroke-width="1.4"/>'); } }
    ],
    woman_bob: [
      { id: 'flower_band',  slot: 'head', name: '플라워 머리띠', icon: '🌼', svg: function (c) { return at(c.cx, c.topY + 12, 1.0, '<path d="M-24 6 Q0 -14 24 6" fill="none" stroke="#f9a8d4" stroke-width="3.6" stroke-linecap="round"/><circle cx="-11" cy="-2" r="4.5" fill="#fef08a" stroke="#eab308" stroke-width="0.9"/><circle cx="0" cy="-6" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="0.9"/><circle cx="11" cy="-2" r="4.5" fill="#bbf7d0" stroke="#22c55e" stroke-width="0.9"/><circle cx="0" cy="-6" r="2" fill="#facc15"/>'); } },
      { id: 'pearl_ear',    slot: 'eye',  name: '미니 귀걸이',   icon: '💎', svg: function (c) { return at(c.cx, c.eyeY + 10, 1.0, '<circle cx="-19" cy="0" r="3.2" fill="#fff" stroke="#f472b6" stroke-width="1.1"/><circle cx="19" cy="0" r="3.2" fill="#fff" stroke="#f472b6" stroke-width="1.1"/>'); } },
      { id: 'pastel_scarf', slot: 'neck', name: '파스텔 스카프', icon: '🧣', svg: function (c) { return at(c.cx, c.neckY + 5, 1.0, '<path d="M-19 -2 Q0 7 19 -2 L21 5 Q0 14 -21 5 Z" fill="#c4b5fd" stroke="#7c3aed" stroke-width="1.3"/><path d="M-12 6 L-15 19 L-6 20 L-3 7 Z" fill="#ddd6fe" stroke="#7c3aed" stroke-width="1.2"/>'); } },
      { id: 'star_pin',     slot: 'pin',  name: '하트/별 핀',    icon: '⭐', svg: function (c) { return at(c.pinX - 3, c.pinY, 0.95, '<polygon points="0,-7 2.2,-2.2 7.4,-1.5 3.6,2.1 4.6,7.2 0,4.7 -4.6,7.2 -3.6,2.1 -7.4,-1.5 -2.2,-2.2" fill="#fde047" stroke="#ca8a04" stroke-width="1.1"/>'); } }
    ],
    grandpa: [
      { id: 'beret',           slot: 'head', name: '베레모',        icon: '🎩', svg: function (c) { return at(c.cx, c.topY + 4, 1.05, '<ellipse cx="2" cy="-2" rx="23" ry="9" fill="#57534e" stroke="#292524" stroke-width="1.6" transform="rotate(-8 2 -2)"/><line x1="-1" y1="-10" x2="1" y2="-15" stroke="#292524" stroke-width="2" stroke-linecap="round"/>'); } },
      { id: 'reading_glasses', slot: 'eye',  name: '돋보기 안경',   icon: '👓', svg: function (c) { return at(c.cx, c.eyeY + 1, 1.0, '<circle cx="-11" cy="0" r="7" fill="rgba(255,255,255,0.16)" stroke="#b45309" stroke-width="2"/><circle cx="11" cy="0" r="7" fill="rgba(255,255,255,0.16)" stroke="#b45309" stroke-width="2"/><line x1="-4" y1="0" x2="4" y2="0" stroke="#b45309" stroke-width="1.8"/>'); } },
      { id: 'warm_scarf',      slot: 'neck', name: '따뜻한 목도리', icon: '🧣', svg: function (c) { return at(c.cx, c.neckY + 5, 1.0, '<path d="M-20 -2 Q0 7 20 -2 L21 6 Q0 15 -21 6 Z" fill="#991b1b" stroke="#450a0a" stroke-width="1.4"/><line x1="-10" y1="1" x2="-8" y2="9" stroke="#fecaca" stroke-width="1.4"/><line x1="0" y1="3" x2="0" y2="11" stroke="#fecaca" stroke-width="1.4"/><line x1="10" y1="1" x2="8" y2="9" stroke="#fecaca" stroke-width="1.4"/>'); } },
      { id: 'teacup_cane',     slot: 'prop', name: '찻잔 소품',     icon: '🍵', svg: function (c) { return at(c.propX, c.propY + 1, 0.95, '<rect x="-7" y="-6" width="14" height="14" rx="4" fill="#d9f99d" stroke="#3f6212" stroke-width="1.4"/><path d="M-4 -9 Q-5 -13 -3 -15 M2 -9 Q1 -13 3 -15" fill="none" stroke="#a3e635" stroke-width="1.3" stroke-linecap="round"/>'); } }
    ],
    grandma: [
      { id: 'sun_hat',      slot: 'head', name: '꽃무늬 햇빛 모자', icon: '👒', svg: function (c) { return at(c.cx, c.topY + 4, 1.05, '<ellipse cx="0" cy="4" rx="31" ry="7" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/><path d="M-19 3 Q-17 -13 0 -13 Q17 -13 19 3 Z" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/><circle cx="-11" cy="0" r="3.5" fill="#fb7185"/><circle cx="-6" cy="-1" r="2.2" fill="#facc15"/>'); } },
      { id: 'knit_shawl',   slot: 'neck', name: '뜨개 숄',          icon: '🧶', svg: function (c) { return at(c.cx, c.neckY + 7, 1.0, '<path d="M-24 -3 Q0 12 24 -3 L26 8 Q0 23 -26 8 Z" fill="#f9a8d4" stroke="#9d174d" stroke-width="1.4"/><path d="M-16 4 Q0 15 16 4" fill="none" stroke="#fce7f3" stroke-width="1.5" stroke-dasharray="3 2"/>'); } },
      { id: 'pearl_brooch', slot: 'pin',  name: '진주 브로치',      icon: '💠', svg: function (c) { return at(c.cx, c.neckY + 9, 0.9, '<circle cx="0" cy="0" r="5" fill="#fde047" stroke="#a16207" stroke-width="1.1"/><circle cx="0" cy="0" r="3" fill="#fff" stroke="#cbd5e1" stroke-width="0.8"/>'); } },
      { id: 'bouquet',      slot: 'prop', name: '꽃다발 소품',      icon: '💐', svg: function (c) { return at(c.propX, c.propY, 0.95, '<polygon points="-6,2 6,2 0,14" fill="#fed7aa" stroke="#c2410c" stroke-width="1.1"/><circle cx="-4" cy="-2" r="4" fill="#fb7185"/><circle cx="4" cy="-2" r="4" fill="#c084fc"/><circle cx="0" cy="-6" r="4.2" fill="#fde047"/>'); } }
    ],
    panda: [
      { id: 'bamboo',       slot: 'prop', name: '대나무 잎·줄기', icon: '🎋', svg: function (c) { return at(c.propX + 1, c.propY - 2, 1.0, '<line x1="0" y1="14" x2="-4" y2="-16" stroke="#16a34a" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="-10" cy="-9" rx="7" ry="3" fill="#4ade80" stroke="#15803d" stroke-width="1.1" transform="rotate(-28 -10 -9)"/><ellipse cx="3" cy="-4" rx="6.5" ry="2.8" fill="#4ade80" stroke="#15803d" stroke-width="1.1" transform="rotate(24 3 -4)"/>'); } },
      { id: 'shoot_hat',    slot: 'head', name: '죽순 모자',       icon: '🌱', svg: function (c) { return at(c.cx, c.topY + 4, 1.0, '<path d="M-12 6 L0 -14 L12 6 Z" fill="#a3e635" stroke="#4d7c0f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-7 1 Q0 -3 7 1" fill="none" stroke="#4d7c0f" stroke-width="1.3"/><path d="M-10 5 Q0 1 10 5" fill="none" stroke="#4d7c0f" stroke-width="1.3"/>'); } },
      { id: 'red_ribbon',   slot: 'pin',  name: '빨간 리본',       icon: '🎀', svg: function (c) { return at(c.pinX - 2, c.pinY - 10, 0.95, '<polygon points="-10,-5 0,0 -10,5" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/><polygon points="10,-5 0,0 10,5" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/><circle cx="0" cy="0" r="3" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>'); } },
      { id: 'round_shades', slot: 'eye',  name: '둥근 선글라스',   icon: '🕶️', svg: function (c) { return at(c.cx, c.eyeY, 1.05, '<circle cx="-12" cy="0" r="8.2" fill="#0f172a" stroke="#020617" stroke-width="1.6"/><circle cx="12" cy="0" r="8.2" fill="#0f172a" stroke="#020617" stroke-width="1.6"/><line x1="-4" y1="0" x2="4" y2="0" stroke="#0f172a" stroke-width="2.2"/><path d="M-16 -3 L-11 2" stroke="rgba(255,255,255,0.4)" stroke-width="1.6" stroke-linecap="round"/>'); } },
      { id: 'mini_scarf',   slot: 'neck', name: '미니 스카프',     icon: '🧣', svg: function (c) { return at(c.cx, c.neckY + 3, 1.0, '<path d="M-21 -2 Q0 8 21 -2 L22 5 Q0 15 -22 5 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.4"/><path d="M9 5 L12 19 L19 18 L15 4 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.2"/>'); } }
    ],
    dog: [
      { id: 'bone_pin',    slot: 'pin',  name: '뼈다귀 핀',       icon: '🦴', svg: function (c) { return at(c.pinX - 3, c.pinY - 6, 0.9, '<rect x="-7" y="-2.5" width="14" height="5" rx="2" fill="#fff" stroke="#64748b" stroke-width="1.2"/><circle cx="-7" cy="-2.5" r="2.8" fill="#fff" stroke="#64748b" stroke-width="1"/><circle cx="-7" cy="2.5" r="2.8" fill="#fff" stroke="#64748b" stroke-width="1"/><circle cx="7" cy="-2.5" r="2.8" fill="#fff" stroke="#64748b" stroke-width="1"/><circle cx="7" cy="2.5" r="2.8" fill="#fff" stroke="#64748b" stroke-width="1"/>'); } },
      { id: 'bell_collar', slot: 'neck', name: '방울 목걸이',     icon: '🔔', svg: function (c) { return at(c.cx, c.neckY + 2, 1.0, '<path d="M-19 -2 Q0 7 19 -2" fill="none" stroke="#ef4444" stroke-width="4.2" stroke-linecap="round"/><circle cx="0" cy="6" r="5" fill="#facc15" stroke="#a16207" stroke-width="1.3"/><line x1="-2.5" y1="6" x2="2.5" y2="6" stroke="#a16207" stroke-width="1.1"/>'); } },
      { id: 'tennis',      slot: 'prop', name: '테니스공',        icon: '🎾', svg: function (c) { return at(c.propX, c.propY + 2, 0.95, '<circle cx="0" cy="0" r="8" fill="#bef264" stroke="#4d7c0f" stroke-width="1.4"/><path d="M-6 -5 Q0 0 -6 5 M6 -5 Q0 0 6 5" fill="none" stroke="#fff" stroke-width="1.4"/>'); } },
      { id: 'rain_hood',   slot: 'head', name: '레인코트 후드',   icon: '🌧️', svg: function (c) { return at(c.cx, c.topY + 4, 1.05, '<path d="M-24 10 Q-26 -14 0 -14 Q26 -14 24 10 Q14 2 0 2 Q-14 2 -24 10 Z" fill="#facc15" stroke="#a16207" stroke-width="1.6"/>'); } },
      { id: 'bib',         slot: 'neck', name: '강아지 턱받이',   icon: '🧷', svg: function (c) { return at(c.cx, c.neckY + 8, 0.95, '<path d="M-14 -4 Q0 0 14 -4 Q15 10 0 14 Q-15 10 -14 -4 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.4"/><circle cx="0" cy="5" r="2.6" fill="#fef08a"/>'); } }
    ],
    cat: [
      { id: 'bell_neck',  slot: 'neck', name: '방울 목줄',      icon: '🔔', svg: function (c) { return at(c.cx, c.neckY + 2, 1.0, '<path d="M-18 -2 Q0 6 18 -2" fill="none" stroke="#fb7185" stroke-width="3.8" stroke-linecap="round"/><circle cx="0" cy="5" r="4.8" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/>'); } },
      { id: 'yarn',       slot: 'prop', name: '털실 뭉치',      icon: '🧶', svg: function (c) { return at(c.propX, c.propY + 2, 0.95, '<circle cx="0" cy="0" r="8" fill="#f472b6" stroke="#9d174d" stroke-width="1.4"/><path d="M-6 -2 Q0 -7 6 -1 M-5 4 Q0 -1 5 5" fill="none" stroke="#fbcfe8" stroke-width="1.4"/><path d="M7 4 Q13 8 10 13" fill="none" stroke="#9d174d" stroke-width="1.4" stroke-linecap="round"/>'); } },
      { id: 'fish_pin',   slot: 'pin',  name: '물고기 핀',      icon: '🐟', svg: function (c) { return at(c.pinX - 3, c.pinY - 6, 0.9, '<ellipse cx="-2" cy="0" rx="7" ry="4" fill="#38bdf8" stroke="#0369a1" stroke-width="1.2"/><polygon points="4,0 10,-4 10,4" fill="#38bdf8" stroke="#0369a1" stroke-width="1.1"/><circle cx="-5" cy="-1" r="1" fill="#0f172a"/>'); } },
      { id: 'crown',      slot: 'head', name: '왕관 미니 모자', icon: '👑', svg: function (c) { return at(c.cx, c.topY + 4, 1.0, '<polygon points="-13,6 -15,-7 -6,-1 0,-11 6,-1 15,-7 13,6" fill="#facc15" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/><circle cx="0" cy="-1" r="2" fill="#ef4444"/>'); } },
      { id: 'cat_bowtie', slot: 'neck', name: '나비넥타이',     icon: '🎀', svg: function (c) { return at(c.cx, c.neckY + 3, 0.9, '<polygon points="-10,-4.5 0,0 -10,4.5" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.2"/><polygon points="10,-4.5 0,0 10,4.5" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.2"/><circle cx="0" cy="0" r="2.8" fill="#ddd6fe"/>'); } }
    ],
    quokka: [
      { id: 'flower_crown',  slot: 'head', name: '꽃 화관',        icon: '🌸', svg: function (c) { return at(c.cx, c.topY + 6, 1.0, '<path d="M-20 4 Q0 -4 20 4" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round"/><circle cx="-13" cy="1" r="4" fill="#fb7185"/><circle cx="-4" cy="-2" r="4.2" fill="#fef08a"/><circle cx="5" cy="-2" r="4.2" fill="#fbcfe8"/><circle cx="14" cy="1" r="4" fill="#93c5fd"/><circle cx="-4" cy="-2" r="1.6" fill="#f59e0b"/>'); } },
      { id: 'eucalyptus',    slot: 'prop', name: '유칼립투스',     icon: '🌿', svg: function (c) { return at(c.propX, c.propY - 1, 0.95, '<path d="M0 13 Q-3 0 -2 -14" fill="none" stroke="#15803d" stroke-width="2.2" stroke-linecap="round"/><circle cx="-6" cy="-4" r="3.8" fill="#86efac" stroke="#15803d" stroke-width="1"/><circle cx="4" cy="-7" r="3.8" fill="#86efac" stroke="#15803d" stroke-width="1"/><circle cx="-5" cy="4" r="3.5" fill="#86efac" stroke="#15803d" stroke-width="1"/>'); } },
      { id: 'sunflower_pin', slot: 'pin',  name: '해바라기 핀',    icon: '🌻', svg: function (c) { return at(c.pinX - 3, c.pinY - 6, 0.95, '<circle cx="0" cy="0" r="7.5" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/><circle cx="0" cy="0" r="4" fill="#78350f"/>'); } },
      { id: 'mini_shades',   slot: 'eye',  name: '미니 선글라스',  icon: '🕶️', svg: function (c) { return at(c.cx, c.eyeY, 1.0, '<rect x="-17" y="-4.5" width="13" height="8" rx="3" fill="#0f172a"/><rect x="4" y="-4.5" width="13" height="8" rx="3" fill="#0f172a"/><line x1="-4" y1="-1" x2="4" y2="-1" stroke="#0f172a" stroke-width="2"/>'); } },
      { id: 'travel_strap',  slot: 'neck', name: '여행 배낭 끈',   icon: '🎒', svg: function (c) { return at(c.cx, c.neckY + 10, 1.0, '<path d="M-19 -5 L-13 15" stroke="#0ea5e9" stroke-width="4.8" stroke-linecap="round"/><path d="M19 -5 L13 15" stroke="#0ea5e9" stroke-width="4.8" stroke-linecap="round"/>'); } }
    ],
    mole: [
      { id: 'miner_helmet', slot: 'head', name: '광부 헬멧',      icon: '⛑️', svg: function (c) { return at(c.cx, c.topY + 6, 1.0, '<path d="M-21 5 Q-20 -13 0 -13 Q20 -13 21 5 Z" fill="#facc15" stroke="#a16207" stroke-width="1.6"/><rect x="-24" y="4" width="48" height="4" rx="2" fill="#eab308" stroke="#a16207" stroke-width="1.2"/><circle cx="0" cy="-4" r="5" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.4"/><circle cx="0" cy="-4" r="2.2" fill="#fff"/>'); } },
      { id: 'shovel',       slot: 'prop', name: '작은 삽',        icon: '⛏️', svg: function (c) { return at(c.propX, c.propY - 2, 0.95, '<line x1="-2" y1="12" x2="-2" y2="-11" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><path d="M-7 -11 H3 L1 -1 Q-2 3 -5 -1 Z" fill="#94a3b8" stroke="#475569" stroke-width="1.3"/><rect x="-6" y="10" width="8" height="3" rx="1" fill="#78350f"/>'); } },
      { id: 'bandana',      slot: 'neck', name: '작업 반다나',    icon: '🧣', svg: function (c) { return at(c.cx, c.neckY + 5, 1.0, '<path d="M-19 -3 Q0 4 19 -3 L0 13 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.3"/><circle cx="-4" cy="2" r="1.4" fill="#fff"/><circle cx="4" cy="2" r="1.4" fill="#fff"/><circle cx="0" cy="7" r="1.4" fill="#fff"/>'); } },
      { id: 'magnifier',    slot: 'eye',  name: '돋보기 안경',    icon: '👓', svg: function (c) { return at(c.cx, c.eyeY, 1.0, '<circle cx="-11" cy="0" r="6.8" fill="rgba(255,255,255,0.2)" stroke="#334155" stroke-width="2"/><circle cx="11" cy="0" r="6.8" fill="rgba(255,255,255,0.2)" stroke="#334155" stroke-width="2"/><line x1="-4" y1="0" x2="4" y2="0" stroke="#334155" stroke-width="1.8"/>'); } }
    ]
  };

  function safeLS() {
    try { return global.localStorage; } catch (e) { return null; }
  }

  function lsGet(k, fb) {
    var s = safeLS();
    if (!s) return fb;
    try {
      var v = s.getItem(k);
      return v === null || v === undefined ? fb : v;
    } catch (e) { return fb; }
  }

  function lsSet(k, v) {
    var s = safeLS();
    if (!s) return false;
    try { s.setItem(k, String(v)); return true; } catch (e) { return false; }
  }

  function getSelectedId() {
    var raw = lsGet(KEY_SELECTED, DEFAULT_CHAR);
    return BY_ID[raw] ? raw : DEFAULT_CHAR;
  }

  function setSelectedId(id) {
    var valid = BY_ID[id] ? id : DEFAULT_CHAR;
    lsSet(KEY_SELECTED, valid);
    try {
      if (global.TONGHAP_CORE && global.TONGHAP_CORE.emitChange) {
        global.TONGHAP_CORE.emitChange('char_selected:' + valid);
      }
    } catch (e) {}
    return valid;
  }

  function getChar(id) {
    return BY_ID[id] || BY_ID[DEFAULT_CHAR];
  }

  function getSelected() {
    return getChar(getSelectedId());
  }

  function getAccessoriesFor(charId) {
    var cid = BY_ID[charId] ? charId : getSelectedId();
    return ACCESSORIES[cid] || [];
  }

  function readAllEquipped() {
    var raw = lsGet(KEY_ACC, '');
    if (!raw) return {};
    try {
      var o = JSON.parse(raw);
      return o && typeof o === 'object' ? o : {};
    } catch (e) { return {}; }
  }

  function getEquipped(charId) {
    var cid = BY_ID[charId] ? charId : getSelectedId();
    var all = readAllEquipped();
    var eq = all[cid];
    return eq && typeof eq === 'object' ? Object.assign({}, eq) : {};
  }

  function toggleAccessory(charId, accId) {
    var cid = BY_ID[charId] ? charId : getSelectedId();
    var list = ACCESSORIES[cid] || [];
    var item = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === accId) { item = list[i]; break; }
    }
    if (!item) return getEquipped(cid);
    var all = readAllEquipped();
    var cur = all[cid] && typeof all[cid] === 'object' ? Object.assign({}, all[cid]) : {};
    if (cur[item.slot] === item.id) delete cur[item.slot];
    else cur[item.slot] = item.id;
    all[cid] = cur;
    lsSet(KEY_ACC, JSON.stringify(all));
    try {
      if (global.TONGHAP_CORE && global.TONGHAP_CORE.emitChange) {
        global.TONGHAP_CORE.emitChange('char_acc:' + cid);
      }
    } catch (e) {}
    return cur;
  }

  function clearAccessories(charId) {
    var cid = BY_ID[charId] ? charId : getSelectedId();
    var all = readAllEquipped();
    all[cid] = {};
    lsSet(KEY_ACC, JSON.stringify(all));
    try {
      if (global.TONGHAP_CORE && global.TONGHAP_CORE.emitChange) {
        global.TONGHAP_CORE.emitChange('char_acc_clear:' + cid);
      }
    } catch (e) {}
    return {};
  }

  function getAvatarPath(charId, prefix) {
    var c = getChar(charId || getSelectedId());
    var p = prefix !== undefined ? prefix : './shared/img/chars/';
    return p + c.file;
  }

  function buildOverlaySVG(charId) {
    var c = getChar(charId || getSelectedId());
    var eq = getEquipped(c.id);
    var list = ACCESSORIES[c.id] || [];
    var layerOrder = ['neck', 'eye', 'head', 'pin', 'prop'];
    var parts = [];
    for (var li = 0; li < layerOrder.length; li++) {
      var slot = layerOrder[li];
      var accId = eq[slot];
      if (!accId) continue;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === accId && list[i].slot === slot && typeof list[i].svg === 'function') {
          parts.push(list[i].svg(c));
          break;
        }
      }
    }
    if (!parts.length) return '';
    return '<svg class="th-char-overlay" viewBox="0 0 100 100" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  function renderAvatarHTML(charId, opts) {
    var o = opts || {};
    var c = getChar(charId || getSelectedId());
    var prefix = o.prefix !== undefined ? o.prefix : './shared/img/chars/';
    var cls = 'th-char-avatar' + (o.className ? ' ' + o.className : '') + (o.animate ? ' th-panda-anim' : '');
    var overlay = o.withAccessories === false ? '' : buildOverlaySVG(c.id);
    return '<span class="' + cls + '" data-char-id="' + c.id + '">' +
      '<img src="' + prefix + c.file + '" alt="' + c.name + '">' +
      overlay +
      '</span>';
  }

  global.TONGHAP_CHARS = {
    KEY_SELECTED: KEY_SELECTED,
    KEY_ACC: KEY_ACC,
    DEFAULT_CHAR: DEFAULT_CHAR,
    CATALOG: CATALOG,
    ACCESSORIES: ACCESSORIES,
    getSelectedId: getSelectedId,
    setSelectedId: setSelectedId,
    getChar: getChar,
    getSelected: getSelected,
    getAccessoriesFor: getAccessoriesFor,
    getEquipped: getEquipped,
    toggleAccessory: toggleAccessory,
    clearAccessories: clearAccessories,
    getAvatarPath: getAvatarPath,
    buildOverlaySVG: buildOverlaySVG,
    renderAvatarHTML: renderAvatarHTML
  };
})(typeof window !== 'undefined' ? window : globalThis);
