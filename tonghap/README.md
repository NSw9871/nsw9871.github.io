# 통합앱 (tonghap/)

이 폴더가 통합앱의 **유일한 원본**입니다 (2026-12-30부터).

- 원본 앱(korean-grammar, quiz-roboca)에서 `build_tonghap.py`로 다시 만들지 않습니다. 다시 만들면 통합앱에만 있는 수정이 사라집니다.
- 문법 문항: `grammar/data/lv*_*.js`
- 어휘 문항: `vocab/data/vkq_g7.js`·`vkq_g8.js`·`vkq_g9.js` (고친 뒤 `vocab/data/manifest.js`의 bytes·sha256도 맞춤)
- 한자: `vocab/data/hanja_data.js`, `vocab/hanja.js`
- 공용 틀: `index.html`, `shared/`
- 버전과 변경 기록: `shared/tonghap-version.js` 한 곳 (+0.001 문항·버그 / +0.010 기능 / +0.100 구조). 같은 화면 코드가 `grammar/`와 `vocab/`에 두 벌 있는 파일(skin.js, mg2.js, league.js 등)은 한쪽을 고치면 다른 쪽도 확인합니다.
- 그림·애니메이션은 제제이가 만들지 않습니다.
