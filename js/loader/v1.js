/* 사내 서비스 공통 자산 로더 v1 — 서비스 base.html 에 공통 CSS/JS 태그를 하나씩 적는 대신 이 파일이 대신 적는다
 *
 * 왜: 공통 파일을 고칠 때마다 서비스 20여 곳의 `?v=` 를 올리고 재배포해야 했다. 이제 아래 VERSION 한 곳만 올리면
 *     모든 서비스가 다음 로드(Pages 캐시 약 10분 뒤)부터 새 파일을 받는다. 서비스 재배포 없음
 *
 * 사용 — 다섯 부분을 지금 태그가 있던 자리에 한 줄씩, 모두 defer·async 없이(파싱 중에 그 자리에 태그를 적어 순서·깜박임 방지를 유지)
 *   <head>
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="base"></script>
 *     ...서비스 기본 CSS·extra_css...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="theme"></script>
 *     ...서비스 테마 보정(theme.css)...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="ui"></script>
 *     ...서비스 다크 보정(dark.css)...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="pref"></script>
 *   </head>
 *   <body> ... 본문 ...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="body"></script>
 *     ...서비스 JS(utils.js 등)...
 *   </body>
 *   쓰지 않는 부분은 빼도 된다(예: 공통 테마를 쓰지 않는 서비스는 theme 줄 없음)
 *
 * 부분
 *   base  : Bootstrap·아이콘 CSS, 서비스 드롭다운 CSS
 *   theme : 공통 본문 테마
 *   ui    : 터미널·코드 글꼴(mono)·토스트·확인창·부품·페이징·nav·움직임(motion) CSS
 *   pref  : 사용자 글꼴·테마 CSS(맨 마지막), nav·pref JS(첫 그리기 전 실행), 사용 팁(? 버튼)·로그인 카드(auth v2)·비밀번호 변경 CSS·JS
 *   body  : Bootstrap JS, 토스트·확인창·부품·페이징·움직임(motion) JS
 *   화면 일부에서만 쓰는 것(엑셀·코드블록·실시간 로그·intro·security·로그인 화면 auth v1)은 범위 밖 — 쓰는 템플릿이 직접 넣는다
 *
 * ★ 깨질 수 있는 변경(파일 이름·순서 변경, 부분 구성 변경)은 v2 를 새로 만들고 서비스별로 옮긴다. v1 은 하위 호환 수정만
 * ★ document.write 는 파싱 중 동기 실행에서만 동작한다 — defer·async·동적 삽입으로 부르면 아무것도 적지 않고 콘솔 경고만 남긴다
 */
(function () {
    'use strict';

    // 공통 파일을 고쳤으면 이 값만 올린다(날짜+영문 한 글자). 모든 파일 주소 뒤에 ?v= 로 붙어 브라우저 캐시를 갱신한다
    var VERSION = '20270103c';
    var BASE = 'https://yklovett.github.io/common/';
    var CDN = 'https://cdn.jsdelivr.net/npm/';

    var PARTS = {
        base: [
            CDN + 'bootstrap@5.3.3/dist/css/bootstrap.min.css',
            CDN + 'bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
            BASE + 'css/dropdown.css'
        ],
        theme: [
            BASE + 'css/theme/v1.css'
        ],
        ui: [
            BASE + 'css/mono/v1.css',
            BASE + 'css/toast/v1.css',
            BASE + 'css/confirm/v1.css',
            BASE + 'css/ui/v1.css',
            BASE + 'css/pager/v1.css',
            BASE + 'css/nav/v1.css',
            BASE + 'css/motion/v1.css'
        ],
        pref: [
            BASE + 'css/pref/v1.css',
            BASE + 'js/nav/v1.js',
            BASE + 'js/pref/v1.js',
            BASE + 'css/pet/v1.css',
            BASE + 'js/pet/v1.js',
            BASE + 'css/help/v1.css',
            BASE + 'js/help/v1.js',
            BASE + 'css/auth/v2.css',
            BASE + 'js/auth/v2.js',
            BASE + 'css/password/v1.css',
            BASE + 'js/password/v1.js'
        ],
        body: [
            CDN + 'bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
            BASE + 'js/toast/v1.js',
            BASE + 'js/confirm/v1.js',
            BASE + 'js/ui/v1.js',
            BASE + 'js/pager/v1.js',
            BASE + 'js/motion/v1.js'
        ]
    };

    var me = document.currentScript;
    var part = me && me.getAttribute('data-part');
    var list = PARTS[part];
    if (!list) {
        console.warn('[tw-loader] data-part 는 base·theme·ui·pref·body 중 하나여야 합니다:', part);
        return;
    }
    if (!me || me.async || me.defer || document.readyState !== 'loading') {
        console.warn('[tw-loader] defer·async 없이 파싱 중에 불러야 합니다(data-part=' + part + ')');
        return;
    }

    // 휴대폰(터치): 입력칸을 누를 때 iOS 가 화면을 확대하지 않게 viewport 에 maximum-scale=1(2026-12-25).
    // 입력칸 글자를 16px 로 키우지 않고 주변 글자와 같은 크기로 두기 위함. 손가락 확대는 iOS 에서 그대로 됨
    if (part === 'base' && isTouch()) {
        var vp = document.querySelector('meta[name="viewport"]');
        if (vp && !/maximum-scale/.test(vp.content)) vp.content = vp.content + ', maximum-scale=1';
    }
    function isTouch() { return window.matchMedia && window.matchMedia('(pointer: coarse)').matches; }

    var html = list.map(function (url) {
        // 공통 파일에만 버전을 붙인다(CDN 은 주소에 판이 들어 있음)
        var src = url.indexOf(BASE) === 0 ? url + '?v=' + VERSION : url;
        return /\.css$/.test(url)
            ? '<link rel="stylesheet" href="' + src + '">'
            : '<script src="' + src + '"><\/script>';
    }).join('');
    document.write(html);
})();
